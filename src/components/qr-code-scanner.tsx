'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Card, CardContent } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { AlertTriangle, Loader2, RefreshCw, SwitchCamera } from 'lucide-react';
import { Button } from './ui/button';

interface QrCodeScannerProps {
  onScanSuccess: (decodedText: string) => void;
  onScanError?: (errorMessage: string) => void;
}

export function QrCodeScanner({ onScanSuccess, onScanError }: QrCodeScannerProps) {
  const [cameraActive, setCameraActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const isInitializingRef = useRef(false);

  const stopScanner = useCallback(async () => {
    if (scannerRef.current) {
      try {
        const state = scannerRef.current.getState();
        if (state === 2) {
          await scannerRef.current.stop();
          console.log('[QR Scanner] Scanner stopped');
        }
      } catch (err) {
        console.error('[QR Scanner] Error stopping:', err);
      }
    }
    setCameraActive(false);
  }, []);

  const startScanner = useCallback(async (facing: 'environment' | 'user' = 'environment') => {
    if (isInitializingRef.current) {
      console.log('[QR Scanner] Already initializing...');
      return;
    }
    isInitializingRef.current = true;
    setLoading(true);
    setError(null);

    try {
      await stopScanner();
      
      // Wait for DOM
      let attempts = 0;
      while (!document.getElementById('qr-reader') && attempts < 30) {
        await new Promise(r => setTimeout(r, 100));
        attempts++;
      }
      
      if (!document.getElementById('qr-reader')) {
        throw new Error('Scanner element not found');
      }

      // Clear and recreate scanner for iOS compatibility
      if (scannerRef.current) {
        try { scannerRef.current.clear(); } catch (e) {}
      }
      scannerRef.current = new Html5Qrcode('qr-reader');

      console.log('[QR Scanner] Starting with facingMode:', facing);

      // Use facingMode constraint instead of camera ID for iOS
      await scannerRef.current.start(
        { facingMode: facing },
        { fps: 10, qrbox: { width: 250, height: 250 }, aspectRatio: 1 },
        (text) => {
          console.log('[QR Scanner] Scanned:', text);
          onScanSuccess(text);
        },
        () => {}
      );

      console.log('[QR Scanner] Camera started!');
      setCameraActive(true);
      setFacingMode(facing);
      setLoading(false);

    } catch (err: any) {
      console.error('[QR Scanner] Start failed:', err);
      let msg = 'Camera error. ';
      if (err.name === 'NotAllowedError') {
        msg = 'Camera access denied. Please allow camera access in Settings > Safari > Camera.';
      } else if (err.name === 'NotFoundError' || err.message?.includes('not found')) {
        msg = 'No camera found. Please ensure camera is available.';
      } else if (err.name === 'NotReadableError') {
        msg = 'Camera is busy. Please close other apps using the camera.';
      } else {
        msg += err.message || 'Unknown error';
      }
      setError(msg);
      setLoading(false);
    } finally {
      isInitializingRef.current = false;
    }
  }, [stopScanner, onScanSuccess]);

  const switchCamera = useCallback(async () => {
    const newFacing = facingMode === 'environment' ? 'user' : 'environment';
    await startScanner(newFacing);
  }, [facingMode, startScanner]);

  const retry = useCallback(() => {
    startScanner(facingMode);
  }, [startScanner, facingMode]);

  useEffect(() => {
    startScanner('environment');
    return () => {
      stopScanner();
      if (scannerRef.current) {
        try { scannerRef.current.clear(); } catch (e) {}
        scannerRef.current = null;
      }
    };
  }, []);

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center gap-4 py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm font-medium">Starting camera...</p>
            <p className="text-xs text-muted-foreground">Please allow camera access</p>
          </div>
          <div id="qr-reader" className="w-full" style={{ minHeight: '300px' }}></div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <div className="w-full space-y-4">
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
        <Button onClick={retry} variant="outline" className="w-full gap-2">
          <RefreshCw className="h-4 w-4" />
          Try Again
        </Button>
        <div id="qr-reader" style={{ display: 'none' }}></div>
      </div>
    );
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="relative w-full overflow-hidden rounded-lg bg-black" style={{ minHeight: '350px' }}>
          <div id="qr-reader" className="w-full"></div>
          {cameraActive && (
            <div className="absolute top-2 right-2 flex items-center gap-2 rounded-full bg-green-500 px-3 py-1 text-xs text-white">
              <div className="h-2 w-2 rounded-full bg-white animate-pulse"></div>
              {facingMode === 'environment' ? 'Back Camera' : 'Front Camera'}
            </div>
          )}
        </div>
        <div className="mt-4">
          <Button onClick={switchCamera} variant="outline" className="w-full gap-2">
            <SwitchCamera className="h-4 w-4" />
            Switch to {facingMode === 'environment' ? 'Front' : 'Back'} Camera
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
