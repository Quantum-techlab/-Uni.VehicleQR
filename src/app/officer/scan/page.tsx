"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabaseClient } from "@/lib/supabase-client";
import { QrCodeScanner } from "@/components/qr-code-scanner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Loader2,
  AlertTriangle,
  CheckCircle,
  LogIn,
  LogOut,
  LogOut as SignOut,
} from "lucide-react";

type Driver = {
  id: string;
  full_name: string;
  phone_number: string;
  vehicle_registration_number: string;
  vehicle_model: string;
  vehicle_color: string;
  passport_photo_url: string;
  status: string;
  blacklist_reason?: string;
};

type ScanStatus =
  | "idle"
  | "scanning"
  | "loading"
  | "success"
  | "error"
  | "not_found"
  | "selecting_entry_exit";

type OfficerSession = {
  officer: {
    id: string;
    email: string;
    fullName: string;
    station?: string;
  };
  token: string;
};

export default function OfficerScanPage() {
  const router = useRouter();
  const [status, setStatus] = useState<ScanStatus>("idle");
  const [scannedDriver, setScannedDriver] = useState<Driver | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [tempDriverId, setTempDriverId] = useState<string>("");
  const [isLoggingEntryExit, setIsLoggingEntryExit] = useState(false);
  const [selectedAction, setSelectedAction] = useState<
    "entering" | "leaving" | null
  >(null);
  const [officer, setOfficer] = useState<OfficerSession["officer"] | null>(
    null,
  );

  useEffect(() => {
    // Check if officer is logged in via Supabase Auth
    const checkAuth = async () => {
      const {
        data: { session },
      } = await supabaseClient.auth.getSession();

      if (!session) {
        router.push("/login");
        return;
      }

      // Verify user is an officer
      const response = await fetch("/api/officers/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: session.user.email }),
      });

      if (!response.ok) {
        await supabaseClient.auth.signOut();
        router.push("/login");
        return;
      }

      // Get officer details
      const officerRes = await fetch(
        `/api/officers?email=${encodeURIComponent(session.user.email)}`,
      );
      if (officerRes.ok) {
        const data = await officerRes.json();
        const officerData = data.officers[0];
        setOfficer({
          id: officerData.id,
          email: officerData.email,
          fullName: officerData.fullName,
          station: officerData.station,
        });
      } else {
        // Fallback to using auth email
        setOfficer({
          id: session.user.id,
          email: session.user.email || "",
          fullName: session.user.email?.split("@")[0] || "Officer",
          station: undefined,
        });
      }
    };

    checkAuth();
  }, [router]);

  const handleScanSuccess = async (decodedText: string) => {
    setStatus("loading");
    setScannedDriver(null);
    setTempDriverId(decodedText);

    try {
      const response = await fetch(
        `/api/drivers/lookup?id=${encodeURIComponent(decodedText)}`,
      );

      const data = await response.json();

      if (!response.ok || !data.driver) {
        setStatus("not_found");
        return;
      }

      setScannedDriver(data.driver);
      setStatus("selecting_entry_exit");
    } catch (error: any) {
      setStatus("error");
      setErrorMessage(error.message || "An unexpected error occurred.");
    }
  };

  const handleEntryExitSelection = async (
    entryExit: "entering" | "leaving",
  ) => {
    if (isLoggingEntryExit || selectedAction) return;

    setSelectedAction(entryExit);
    setIsLoggingEntryExit(true);

    try {
      if (!officer) {
        throw new Error("Officer session not found.");
      }

      const response = await fetch("/api/scan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          driverId: tempDriverId,
          verifiedBy: officer.email,
          entryExit,
          officerId: officer.id,
          officerName: officer.fullName,
          officerStation: officer.station,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 403) {
          setStatus("error");
          if (data.error.includes("blacklisted")) {
            setErrorMessage(
              `❌ Driver is BLACKLISTED\n\nReason: ${data.blacklistReason || "No reason provided"}`,
            );
          } else if (data.error.includes("suspended")) {
            setErrorMessage(
              `⚠️ Driver is SUSPENDED\n\nReason: ${data.suspensionReason || "No reason provided"}`,
            );
          } else if (data.error.includes("permit")) {
            setErrorMessage(`📋 Driver's permit has EXPIRED`);
          }
        } else if (response.status === 400) {
          setStatus("error");
          if (data.error?.includes("cannot leave without entering")) {
            setErrorMessage(
              `🚫 ENTRY VALIDATION FAILED\n\nThis shuttle must enter before it can leave.\n\nReason: ${data.reason || "No entry record found"}`,
            );
          } else {
            throw new Error(data.error || "Failed to log scan");
          }
        } else {
          throw new Error(data.error || "Failed to log scan");
        }
      } else {
        setStatus("success");
      }
    } catch (error: any) {
      setStatus("error");
      setErrorMessage(error.message || "Failed to log scan");
    } finally {
      setIsLoggingEntryExit(false);
    }
  };

  const resetScanner = () => {
    setStatus("idle");
    setScannedDriver(null);
    setErrorMessage("");
    setTempDriverId("");
    setSelectedAction(null);
  };

  const handleLogout = async () => {
    await supabaseClient.auth.signOut();
    router.push("/login");
  };

  if (!officer) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const renderResult = () => {
    switch (status) {
      case "loading":
        return (
          <div className="flex flex-col items-center justify-center gap-4 text-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="font-semibold">Verifying QR Code...</p>
          </div>
        );

      case "selecting_entry_exit":
        if (!scannedDriver) return null;
        return (
          <Dialog open={true}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Confirm Vehicle Status</DialogTitle>
                <DialogDescription>
                  Is the vehicle entering or leaving?
                </DialogDescription>
              </DialogHeader>
              <div className="flex flex-col items-center gap-4 py-4">
                <Avatar className="h-32 w-32">
                  <AvatarImage src={scannedDriver.passport_photo_url} />
                  <AvatarFallback>
                    {scannedDriver.full_name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="text-center">
                  <h3 className="text-lg font-bold">
                    {scannedDriver.full_name}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {scannedDriver.vehicle_registration_number}
                  </p>
                  <p className="text-sm font-semibold mt-2">
                    {scannedDriver.phone_number}
                  </p>
                </div>
                <Button
                  variant="outline"
                  className="w-full gap-2"
                  onClick={() =>
                    (window.location.href = `tel:${scannedDriver.phone_number}`)
                  }
                >
                  <span>📞</span>
                  Call Driver
                </Button>
              </div>
              <DialogFooter className="flex gap-2 sm:justify-end">
                <Button
                  variant="outline"
                  onClick={resetScanner}
                  disabled={isLoggingEntryExit}
                >
                  Cancel
                </Button>
                <Button
                  variant="default"
                  onClick={() => handleEntryExitSelection("entering")}
                  disabled={isLoggingEntryExit || selectedAction !== null}
                  className="gap-2"
                >
                  {selectedAction === "entering" && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  <LogIn className="h-4 w-4" />
                  Entering
                </Button>
                <Button
                  variant="default"
                  onClick={() => handleEntryExitSelection("leaving")}
                  disabled={isLoggingEntryExit || selectedAction !== null}
                  className="gap-2"
                >
                  {selectedAction === "leaving" && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  <LogOut className="h-4 w-4" />
                  Leaving
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        );

      case "success":
        return (
          <Card className="w-full">
            <CardHeader className="bg-green-100 dark:bg-green-900/20">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-6 w-6 text-green-600" />
                <CardTitle className="text-green-800 dark:text-green-300">
                  Scan Logged Successfully
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              {scannedDriver && (
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16">
                    <AvatarImage src={scannedDriver.passport_photo_url} />
                    <AvatarFallback>
                      {scannedDriver.full_name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-bold">{scannedDriver.full_name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {scannedDriver.vehicle_registration_number}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
            <CardFooter>
              <Button onClick={resetScanner} className="w-full">
                Scan Next Vehicle
              </Button>
            </CardFooter>
          </Card>
        );

      case "not_found":
      case "error":
        return (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>
              {status === "not_found" ? "Driver Not Found" : "Scan Error"}
            </AlertTitle>
            <AlertDescription>
              {status === "not_found"
                ? "No driver record was found for this QR code."
                : errorMessage}
            </AlertDescription>
            <Button
              onClick={resetScanner}
              variant="destructive"
              className="mt-4 w-full"
            >
              Try Again
            </Button>
          </Alert>
        );

      default:
        return (
          <Card>
            <CardHeader>
              <CardTitle>Scan Vehicle QR Code</CardTitle>
              <CardDescription>
                Point your camera at the vehicle's QR code
              </CardDescription>
            </CardHeader>
            <CardContent>
              <QrCodeScanner
                onScanSuccess={handleScanSuccess}
                onScanError={(error) => {
                  setStatus("error");
                  setErrorMessage(error);
                }}
              />
            </CardContent>
          </Card>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-maroon-light to-white p-4">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-maroon">VehiclePass</h1>
            <p className="text-muted-foreground">
              Officer: {officer.fullName}
              {officer.station && ` • ${officer.station}`}
            </p>
          </div>
          <Button variant="outline" onClick={handleLogout} className="gap-2">
            <SignOut className="h-4 w-4" />
            Logout
          </Button>
        </div>

        {/* Main Content */}
        {renderResult()}

        {/* Quick Links */}
        {status === "idle" && (
          <div className="flex gap-4 justify-center">
            <Button
              variant="outline"
              onClick={() => router.push("/officer/scans")}
            >
              View My Scans
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
