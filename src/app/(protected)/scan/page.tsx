"use client";

import { useState } from "react";
import { useAuthUser } from "@/lib/hooks/use-auth";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Loader2,
  AlertTriangle,
  CheckCircle,
  Car,
  Palette,
  Ticket,
  LogIn,
  LogOut,
} from "lucide-react";

type Driver = {
  id: string;
  full_name: string;
  nin: string;
  phone_number: string;
  email: string;
  address: string;
  vehicle_registration_number: string;
  vehicle_type: string;
  vehicle_color: string;
  vehicle_model: string;
  passport_photo_url: string;
  qr_code_url: string;
  registration_date: string;
};

type ScanStatus =
  | "idle"
  | "scanning"
  | "loading"
  | "success"
  | "error"
  | "not_found"
  | "selecting_entry_exit";

export default function ScanPage() {
  const { user } = useAuthUser();
  const [status, setStatus] = useState<ScanStatus>("idle");
  const [scannedDriver, setScannedDriver] = useState<Driver | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [tempDriverId, setTempDriverId] = useState<string>("");
  const [isLoggingEntryExit, setIsLoggingEntryExit] = useState(false);
  const [selectedAction, setSelectedAction] = useState<
    "entering" | "leaving" | null
  >(null);

  const handleScanSuccess = async (decodedText: string) => {
    setStatus("loading");
    setScannedDriver(null);
    setTempDriverId(decodedText);

    try {
      if (!user?.email) {
        throw new Error("Admin user not found.");
      }

      // Only fetch driver info - do NOT log yet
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
    // Prevent double-clicks
    if (isLoggingEntryExit || selectedAction) return;

    setSelectedAction(entryExit);
    setIsLoggingEntryExit(true);
    try {
      if (!user?.email) {
        throw new Error("Admin user not found.");
      }

      const response = await fetch("/api/scan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          driverId: tempDriverId,
          verifiedBy: user.email,
          entryExit,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 403) {
          // Blacklisted, suspended, or permit expired
          setStatus("error");
          if (data.error.includes("blacklisted")) {
            setErrorMessage(
              `❌ Driver is BLACKLISTED\n\nReason: ${data.blacklistReason || "No reason provided"}\n\nThis driver is not permitted to access the campus.`,
            );
          } else if (data.error.includes("suspended")) {
            setErrorMessage(
              `⚠️ Driver is SUSPENDED\n\nReason: ${data.suspensionReason || "No reason provided"}\n\nTemporary access restriction in place.`,
            );
          } else if (data.error.includes("permit")) {
            setErrorMessage(
              `📋 Driver's permit has EXPIRED\n\nExpired Date: ${new Date(data.expiredDate).toLocaleDateString()}\n\nPlease renew the permit before granting access.`,
            );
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
                  Is the vehicle entering or leaving the campus?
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
        if (!scannedDriver) return null;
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
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={scannedDriver.passport_photo_url} />
                  <AvatarFallback>
                    {scannedDriver.full_name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-xl font-bold">
                    {scannedDriver.full_name}
                  </h3>
                  <p className="text-muted-foreground">{scannedDriver.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Car className="h-4 w-4 text-muted-foreground" />
                  <span>{scannedDriver.vehicle_model}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Palette className="h-4 w-4 text-muted-foreground" />
                  <span>{scannedDriver.vehicle_color}</span>
                </div>
                <div className="flex items-center gap-2 col-span-2">
                  <Ticket className="h-4 w-4 text-muted-foreground" />
                  <span className="font-mono text-base font-bold">
                    {scannedDriver.vehicle_registration_number}
                  </span>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={resetScanner} className="w-full">
                Scan Another Vehicle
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
                Position the vehicle's QR code in front of the camera.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <QrCodeScanner
                onScanSuccess={handleScanSuccess}
                onScanError={(error) => console.warn(error)}
              />
            </CardContent>
          </Card>
        );
    }
  };

  return <div className="mx-auto w-full max-w-lg">{renderResult()}</div>;
}
