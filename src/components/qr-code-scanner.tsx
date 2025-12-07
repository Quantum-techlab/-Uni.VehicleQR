'use client';

import { useEffect, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { Card, CardContent } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { AlertTriangle, Loader2, RefreshCw } from 'lucide-react';
import { Button } from './ui/button';

interface QrCodeScannerProps {
  onScanSuccess: (decodedText: string) => void;
  onScanError?: (errorMessage: string) => void;
}

function getErrorMessage(err: any): string {
  if (!err) return 'Unknown error occurred. Please refresh and try again.';
  
  const errorName = err.name || '';
  const errorMessage = err.message || '';
  
  console.error('[QR Scanner] Full error object:', {
    name: errorName,
    message: errorMessage,
    toString: err.toString(),
    type: typeof err,
  });
  
  if (errorName === 'NotAllowedError') {
    return 'Camera permission denied. Please enable camera access:\n1. Tap the camera icon in your address bar\n2. Select "Allow" for camera access\n3. Refresh the page';
  }
  if (errorName === 'NotFoundError') {
    return 'No camera device found. Please ensure your device has a working camera.';
  }
  if (errorName === 'NotReadableError') {
    return 'Camera is in use by another app. Please close other apps using the camera and try again.';
  }
  if (errorName === 'SecurityError') {
    return 'This page must be accessed over HTTPS to use the camera. Please use a secure connection.';
  }
  if (errorMessage.includes('Permission denied') || errorMessage.includes('permission')) {
    return 'Camera permission denied. Please enable camera access in your browser settings.';
  }
  if (errorMessage.includes('HTTPS')) {
    return 'HTTPS is required to access the camera. This page must be loaded over a secure connection.';
  }
  if (errorMessage.includes('html5-qrcode') || errorMessage.includes('render')) {
    return `Camera initialization failed: ${errorMessage}. Please ensure camera is not in use by another app and try again.`;
  }
  
  return `Camera error: ${errorMessage || 'Unknown error'}. Please try refreshing the page or using a different browser.`;
}

export function QrCodeScanner({ onScanSuccess, onScanError }: QrCodeScannerProps) {
  const [scanner, setScanner] = useState<Html5QrcodeScanner | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [retryCount, setRetryCount] = useState(0);

  const resetScanner = async () => {
    // Clean up existing scanner
    if (scanner) {
      try {
        scanner.pause();
      } catch (err) {
        console.error('[QR Scanner] Error pausing scanner:', err);
      }
      setScanner(null);
    }
    
    setCameraActive(false);
    setError(null);
    setLoading(true);
    setRetryCount(prev => prev + 1);
  };

  useEffect(() => {
    let isMounted = true;
    let qrScanner: Html5QrcodeScanner | null = null;

    const initScanner = async () => {
      try {
        // Clear any previous errors
        setError(null);
        setLoading(true);

        // Check if browser supports mediaDevices
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          if (isMounted) {
            setError('Your browser does not support camera access. Please use Chrome, Firefox, Safari, or Edge.');
            setLoading(false);
          }
          return;
        }

        // Wait for the DOM element to be available before initializing scanner
        let qrReaderElement = document.getElementById('qr-reader');
        let retries = 0;
        while (!qrReaderElement && retries < 20) {
          await new Promise(resolve => setTimeout(resolve, 50));
          qrReaderElement = document.getElementById('qr-reader');
          retries++;
        }

        if (!qrReaderElement) {
          throw new Error('Failed to find qr-reader element in DOM after 1 second');
        }

        console.log('[QR Scanner] Found qr-reader element, initializing scanner');

        // Create scanner with minimal config for mobile compatibility
        const config: any = {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          rememberLastUsedCamera: true,
          supportedScanTypes: [],
        };

        qrScanner = new Html5QrcodeScanner(
          'qr-reader',
          config,
          false
        );

        // Add success callback
        const onSuccess = (decodedText: string) => {
          console.log('[QR Scanner] Scan successful:', decodedText);
          if (isMounted) {
            onScanSuccess(decodedText);
          }
        };

        // Add error callback - but don't treat it as a fatal error
        const onError = (errorMessage: string) => {
          // Only log, don't show UI error for scanning errors
          console.debug('[QR Scanner] Scan attempt:', errorMessage);
          if (onScanError) {
            onScanError(errorMessage);
          }
        };

        // Render the scanner with better error handling
        try {
          console.log('[QR Scanner] Starting render...');
          
          await qrScanner.render(onSuccess, onError);
          console.log('[QR Scanner] Successfully rendered');
          
          // Find and click the "Request Camera Permissions" button if it exists
          const cameraPermButton = document.getElementById('html5-qrcode-button-camera-permission');
          if (cameraPermButton) {
            console.log('[QR Scanner] Found camera permission button, clicking it...');
            cameraPermButton.click();
            // Wait a bit for the permission dialog to appear and be handled
            await new Promise(resolve => setTimeout(resolve, 500));
          }
          
          // Poll for video element creation (html5-qrcode creates it asynchronously)
          let videoElement = null;
          let videoCheckRetries = 0;
          const qrReaderDiv = document.getElementById('qr-reader');
          
          while (!videoElement && videoCheckRetries < 50) {
            await new Promise(resolve => setTimeout(resolve, 50));
            videoElement = qrReaderDiv?.querySelector('video');
            
            // Log what's actually in the div
            if (videoCheckRetries === 0 || videoCheckRetries === 10 || videoCheckRetries === 25 || videoCheckRetries === 49) {
              console.log(`[QR Scanner] Poll attempt ${videoCheckRetries}: video found=${!!videoElement}, div innerHTML length=${qrReaderDiv?.innerHTML.length}`);
            }
            videoCheckRetries++;
          }
          
          console.log('[QR Scanner] Video element found after', videoCheckRetries * 50, 'ms:', !!videoElement);
          if (videoElement) {
            console.log('[QR Scanner] Video element src:', videoElement.src);
            console.log('[QR Scanner] Video element srcObject:', videoElement.srcObject);
            console.log('[QR Scanner] Video readyState:', videoElement.readyState);
            console.log('[QR Scanner] Video networkState:', videoElement.networkState);
          } else {
            // If no video element, log what's actually in the div
            console.warn('[QR Scanner] No video element found. qr-reader div HTML:', qrReaderDiv?.innerHTML);
          }
          
          console.log('[QR Scanner] Setting camera active and stopping loading');
          
          if (isMounted) {
            setCameraActive(true);
            setScanner(qrScanner);
            setLoading(false);
            console.log('[QR Scanner] Camera should now be active');
          }
        } catch (renderErr: any) {
          console.error('[QR Scanner] Render failed:', renderErr);
          console.error('[QR Scanner] Render error details:', {
            name: renderErr?.name,
            message: renderErr?.message,
            toString: renderErr?.toString?.(),
          });
          throw renderErr;
        }
      } catch (err: any) {
        console.error('[QR Scanner] Initialization error:', err);
        console.error('[QR Scanner] Error details:', {
          name: err?.name,
          message: err?.message,
          code: err?.code,
          toString: err?.toString?.(),
        });
        if (isMounted) {
          const errorMessage = getErrorMessage(err);
          setError(errorMessage);
          setLoading(false);
        }
      }
    };

    initScanner();

    return () => {
      isMounted = false;
      if (qrScanner) {
        try {
          qrScanner.pause();
          setCameraActive(false);
        } catch (err) {
          console.error('[QR Scanner] Error pausing scanner on cleanup:', err);
        }
      }
    };
  }, [retryCount]);

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center gap-4 py-12 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm font-medium">Initializing camera...</p>
          </div>
          {/* Keep qr-reader element in DOM even during loading so scanner can initialize */}
          <div id="qr-reader" className="hidden"></div>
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
        <Button 
          onClick={resetScanner}
          variant="outline"
          className="w-full gap-2"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </Button>
        {/* Keep qr-reader element in DOM hidden for retry */}
        <div id="qr-reader" className="hidden"></div>
      </div>
    );
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="relative w-full overflow-hidden rounded-lg bg-black">
          <div 
            id="qr-reader" 
            className="w-full"
            style={{ minHeight: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          ></div>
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
