'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Card, CardContent } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { AlertTriangle, Loader2, RefreshCw, Camera } from 'lucide-react';
import { Button } from './ui/button';

interface QrCodeScannerProps {
  onScanSuccess: (decodedText: string) => void;
  onScanError?: (errorMessage: string) => void;
}

function getErrorMessage(err: any): string {
  if (!err) return 'Unknown error occurred. Please refresh and try again.';
  const errorName = err.name || '';
  const errorMessage = err.message || String(err);
  console.error('[QR Scanner] Error:', { name: errorName, message: errorMessage });
  if (errorName === 'NotAllowedError' || errorMessage.includes('Permission denied')) {
    return 'Camera permission denied. Please enable camera access in your browser settings and refresh the page.';
  }
  if (errorName === 'NotFoundError' || errorMessage.includes('not found')) {
    return 'No camera found. Please ensure your device has a working camera and try again.';
  }
  if (errorName === 'NotReadableError' || errorMessage.includes('in use')) {
    return 'Camera is in use by another app. Please close other apps using the camera and try again.';
  }
  if (errorName === 'SecurityError' || errorMessage.includes('HTTPS')) {
    return 'Camera requires HTTPS. Please access this page over a secure connection.';
  }
  return 'Camera error: ' + errorMessage + '. Please try refreshing the page.';
}

export function QrCodeScanner({ onScanSuccess, onScanError }: QrCodeScannerProps) {
  const [cameraActive, setCameraActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [cameras, setCameras] = useState<{ id: string; label: string }[]>([]);
  const [selectedCamera, setSelectedCamera] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const isInitializingRef = useRef(false);

  const stopScanner = useCallback(async () => {
    if (scannerRef.current) {
      try {
        const state = scannerRef.current.getState();
        if (state === 2) {
          await scannerRef.current.stop();
        }
      } catch (err) {
        console.error('[QR Scanner] Error stopping scanner:', err);
      }
    }
    setCameraActive(false);
  }, []);

  const startScanner = useCallback(async (cameraId?: string) => {
    if (isInitializingRef.current) {
      console.log('[QR Scanner] Already initializing, skipping...');
      return;
    }
    isInitializingRef.current = true;
    setLoading(true);
    setError(null);
    try {
      await stopScanner();
      let attempts = 0;
      while (!document.getElementById('qr-reader') && attempts < 20) {
        await new Promise(resolve => setTimeout(resolve, 50));
        attempts++;
      }
      const qrReaderElement = document.getElementById('qr-reader');
      if (!qrReaderElement) {
        throw new Error('QR reader element not found');
      }
      if (!scannerRef.current) {
        scannerRef.current = new Html5Qrcode('qr-reader');
      }
      console.log('[QR Scanner] Getting available cameras...');
      const devices = await Html5Qrcode.getCameras();
      console.log('[QR Scanner] Found cameras:', devices);
      if (!devices || devices.length === 0) {
        throw new Error('No cameras found on this device');
      }
      setCameras(devices);
      let targetCameraId = cameraId;
      if (!targetCameraId) {
        const backCamera = devices.find(d => 
          d.label.toLowerCase().includes('back') || 
          d.label.toLowerCase().includes('rear') ||
          d.label.toLowerCase().includes('environment')
        );
        targetCameraId = backCamera?.id || devices[0].id;
      }
      setSelectedCamera(targetCameraId);
      console.log('[QR Scanner] Using camera:', targetCameraId);
      await scannerRef.current.start(
        targetCameraId,
        { fps: 10, qrbox: { width: 250, height: 250 } },
        (decodedText) => {
          console.log('[QR Scanner] Scanned:', decodedText);
          onScanSuccess(decodedText);
        },
        (errorMessage) => {
          if (onScanError) {
            onScanError(errorMessage);
          }
        }
      );
      console.log('[QR Scanner] Camera started successfully');
      setCameraActive(true);
      setLoading(false);
    } catch (err: any) {
      console.error('[QR Scanner] Failed to start:', err);
      setError(getErrorMessage(err));
      setLoading(false);
    } finally {
      isInitializingRef.current = false;
    }
  }, [onScanSuccess, onScanError, stopScanner]);

  const switchCamera = useCallback(async (cameraId: string) => {
    await stopScanner();
    await startScanner(cameraId);
  }, [stopScanner, startScanner]);

  const retry = useCallback(() => {
    setError(null);
    setLoading(true);
    startScanner();
  }, [startScanner]);

  useEffect(() => {
    startScanner();
    return () => {
      stopScanner();
      if (scannerRef.current) {
        try {
          scannerRef.current.clear();
        } catch (err) {
          console.error('[QR Scanner] Error clearing scanner:', err);
        }
        scannerRef.current = null;
      }
    };
  }, []);

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center gap-4 py-12 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm font-medium">Initializing camera...</p>
            <p className="text-xs text-muted-foreground">Please allow camera access when prompted</p>
          </div>
          <div id="qr-reader" style={{ display: 'none' }}></div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <div className="w-full space-y-4">
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="whitespace-pre-line">{error}</AlertDescription>
        </Alert>
        <Button onClick={retry} variant="outline" className="w-full gap-2">
          <RefreshCw className="h-4 w-4" />
          Retry
        </Button>
        <div id="qr-reader" style={{ display: 'none' }}></div>
      </div>
    );
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="relative w-full overflow-hidden rounded-lg bg-black">
          <div id="qr-reader" className="w-full" style={{ minHeight: '300px' }}></div>
          {cameraActive && (
            <div className="absolute top-2 right-2 flex items-center gap-2 rounded-full bg-green-500 px-3 py-1 text-xs text-white">
              <div className="h-2 w-2 rounded-full bg-white animate-pulse"></div>
              Camera Active
            </div>
          )}
        </div>
        {cameras.length > 1 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {cameras.map((camera) => (
              <Button
                key={camera.id}
                variant={selectedCamera === camera.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => switchCamera(camera.id)}
                className="gap-2"
              >
                <Camera className="h-4 w-4" />
                {camera.label || 'Camera ' + (cameras.indexOf(camera) + 1)}
              </Button>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
