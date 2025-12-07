"use client";
import { useState } from "react";
import { useAuth } from "@/lib/hooks/use-auth";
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
  User,
  Car,
  Palette,
  Ticket,
  LogIn,
  LogOut,
} from "lucide-react";
import { format } from "date-fns";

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

async function fetchDriverAndLogScan(
  driverId: string,
  adminEmail: string,
  entryExit: "entering" | "leaving"
): Promise<{ driver: Driver | null; success: boolean }> {
  const response = await fetch("/api/scan", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      driverId,
      verifiedBy: adminEmail,
      entryExit,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    return { driver: null, success: false };
  }

  return { driver: data.driver, success: true };
}

export default function ScanPage() {
  const { user } = useAuth();
  const [status, setStatus] = useState<ScanStatus>("idle");
  const [scannedDriver, setScannedDriver] = useState<Driver | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [tempDriverId, setTempDriverId] = useState<string>("");
  const [isLoggingEntryExit, setIsLoggingEntryExit] = useState(false);

  const handleScanSuccess = async (decodedText: string) => {
    setStatus("loading");
    setScannedDriver(null);
    setTempDriverId(decodedText);

    try {
      if (!user?.email) {
        throw new Error("Admin user not found.");
      }

      // First, just verify the driver exists without logging yet
      const response = await fetch("/api/scan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          driverId: decodedText,
          verifiedBy: user.email,
          entryExit: "unknown", // Temporary, will be updated after user selection
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.driver) {
        setStatus("not_found");
        return;
      }

      setScannedDriver(data.driver);
      // Show dialog to ask if entering or leaving
      setStatus("selecting_entry_exit");
    } catch (error: any) {
      setStatus("error");
      setErrorMessage(error.message || "An unexpected error occurred.");
    }
  };

  const handleEntryExitSelection = async (
    entryExit: "entering" | "leaving"
  ) => {
    setIsLoggingEntryExit(true);
    try {
      if (!user?.email) {
        throw new Error("Admin user not found.");
      }

      // Now log the scan with the entry/exit status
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

      if (!response.ok) {
        throw new Error("Failed to log scan");
      }

      setStatus("success");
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
          <>
            <Dialog open={true}>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Confirm Vehicle Status</DialogTitle>
                  <DialogDescription>
                    Is the vehicle entering or leaving the campus?
                  </DialogDescription>
                </DialogHeader>
                <div className="flex items-center gap-4 py-4">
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
                    disabled={isLoggingEntryExit}
                    className="gap-2"
                  >
                    {isLoggingEntryExit && (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    )}
                    <LogIn className="h-4 w-4" />
                    Entering
                  </Button>
                  <Button
                    variant="default"
                    onClick={() => handleEntryExitSelection("leaving")}
                    disabled={isLoggingEntryExit}
                    className="gap-2"
                  >
                    {isLoggingEntryExit && (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    )}
                    <LogOut className="h-4 w-4" />
                    Leaving
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </>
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

export default function ScanPage() {
  const { user } = useAuth();
  const [status, setStatus] = useState<ScanStatus>("idle");
  const [scannedDriver, setScannedDriver] = useState<Driver | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  const handleScanSuccess = async (decodedText: string) => {
    setStatus("loading");
    setScannedDriver(null);

    try {
      if (!user?.email) {
        throw new Error("Admin user not found.");
      }
      const { driver } = await fetchDriverAndLogScan(decodedText, user.email);
      if (driver) {
        setScannedDriver(driver);
        setStatus("success");
      } else {
        setStatus("not_found");
      }
    } catch (error: any) {
      setStatus("error");
      setErrorMessage(error.message || "An unexpected error occurred.");
    }
  };

  const resetScanner = () => {
    setStatus("idle");
    setScannedDriver(null);
    setErrorMessage("");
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
      case "success":
        if (!scannedDriver) return null;
        return (
          <Card className="w-full">
            <CardHeader className="bg-green-100 dark:bg-green-900/20">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-6 w-6 text-green-600" />
                <CardTitle className="text-green-800 dark:text-green-300">
                  Verification Successful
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
