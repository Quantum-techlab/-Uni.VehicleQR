'use client';

import { useEffect, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { Card, CardContent } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { AlertTriangle, Loader2 } from 'lucide-react';

interface QrCodeScannerProps {
  onScanSuccess: (decodedText: string) => void;
  onScanError?: (errorMessage: string) => void;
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

        // Request camera permissions explicitly
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
              facingMode: 'environment',
              width: { ideal: 1280 },
              height: { ideal: 720 }
            } 
          });
          // Stop the stream - we just needed permission
          stream.getTracks().forEach(track => track.stop());
          console.log('[QR Scanner] Camera permission granted');
        } catch (permissionError: any) {
          console.error('[QR Scanner] Camera permission denied:', permissionError);
          const errorMsg = permissionError.name === 'NotAllowedError' 
            ? 'Camera permission denied. Please enable camera access in your browser settings.'
            : permissionError.name === 'NotFoundError'
            ? 'No camera device found. Please connect a camera.'
            : `Camera error: ${permissionError.message}`;
          setError(errorMsg);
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
          } as any,
          false
        );

        qrScanner.render(
          (decodedText: string) => {
            console.log('[QR Scanner] Scan successful:', decodedText);
            onScanSuccess(decodedText);
          },
          (errorMessage: string) => {
            // Suppress repeated error messages
            console.debug('[QR Scanner] Scan error:', errorMessage);
            if (onScanError) {
              onScanError(errorMessage);
            }
          }
        );

        setCameraActive(true);
        setScanner(qrScanner);
        setLoading(false);
      } catch (err: any) {
        console.error('[QR Scanner] Initialization error:', err);
        setError(`Failed to initialize camera: ${err.message || 'Unknown error'}. Please refresh the page and ensure camera permissions are granted.`);
        setLoading(false);
      }
    };

    initScanner();

    return () => {
      if (scanner) {
        try {
          scanner.pause();
          setCameraActive(false);
        } catch (err) {
          console.error('[QR Scanner] Error pausing scanner:', err);
        }
      }
    };
  }, [scanner]);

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
