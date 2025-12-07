'use client';

import { useEffect, useState } from 'react';
import { Html5QrcodeScanner, QrcodeError, QrcodeSuccessCallback } from 'html5-qrcode';
import { Card, CardContent } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { AlertTriangle, Loader2 } from 'lucide-react';

interface QrCodeScannerProps {
  onScanSuccess: QrcodeSuccessCallback;
  onScanError?: (errorMessage: string, error: QrcodeError) => void;
}

export function QrCodeScanner({ onScanSuccess, onScanError }: QrCodeScannerProps) {
  const [scanner, setScanner] = useState<Html5QrcodeScanner | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initScanner = async () => {
      try {
        setLoading(true);
        setError(null);

        // Request camera permissions
        try {
          await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        } catch (permissionError) {
          console.error('[QR Scanner] Camera permission denied:', permissionError);
          setError('Camera permission denied. Please enable camera access to scan QR codes.');
          setLoading(false);
          return;
        }

        const qrScanner = new Html5QrcodeScanner(
          'qr-reader',
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            rememberLastUsedCamera: true,
            supportedScanTypes: [],
            useBarkoderIfAvailable: false,
          },
          false
        );

        qrScanner.render(
          (decodedText) => {
            console.log('[QR Scanner] Scan successful:', decodedText);
            onScanSuccess(decodedText);
          },
          (errorMessage, error) => {
            // Suppress repeated error messages
            console.debug('[QR Scanner] Scan error:', errorMessage);
            if (onScanError) {
              onScanError(errorMessage, error);
            }
          }
        );

        setCameraActive(true);
        setScanner(qrScanner);
        setLoading(false);
      } catch (err) {
        console.error('[QR Scanner] Initialization error:', err);
        setError('Failed to initialize camera. Please check your browser permissions.');
        setLoading(false);
      }
    };

    initScanner();

    return () => {
      if (scanner && scanner.getState() === 2) { // 2 is SCANNING
        scanner.stop().catch((err) => {
          console.error('[QR Scanner] Error stopping scanner:', err);
        });
        setCameraActive(false);
      }
    };
  }, [onScanSuccess, onScanError]);

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center gap-4 py-12 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm font-medium">Initializing camera...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="relative">
          <div id="qr-reader" className="w-full"></div>
          {cameraActive && (
            <div className="absolute top-2 right-2 flex items-center gap-2 rounded-full bg-green-500 px-3 py-1 text-xs text-white">
              <div className="h-2 w-2 rounded-full bg-white animate-pulse"></div>
              Camera Active
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
