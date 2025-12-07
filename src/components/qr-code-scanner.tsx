'use client';'use client';



import { useEffect, useState, useRef, useCallback } from 'react';import { useEffect, useState } from 'react';

import { Html5Qrcode } from 'html5-qrcode';import { Html5QrcodeScanner } from 'html5-qrcode';

import { Card, CardContent } from './ui/card';import { Card, CardContent } from './ui/card';

import { Alert, AlertDescription } from './ui/alert';import { Alert, AlertDescription } from './ui/alert';

import { AlertTriangle, Loader2, RefreshCw, Camera } from 'lucide-react';import { AlertTriangle, Loader2, RefreshCw } from 'lucide-react';

import { Button } from './ui/button';import { Button } from './ui/button';



interface QrCodeScannerProps {interface QrCodeScannerProps {

  onScanSuccess: (decodedText: string) => void;  onScanSuccess: (decodedText: string) => void;

  onScanError?: (errorMessage: string) => void;  onScanError?: (errorMessage: string) => void;

}}



function getErrorMessage(err: any): string {function getErrorMessage(err: any): string {

  if (!err) return 'Unknown error occurred. Please refresh and try again.';  if (!err) return 'Unknown error occurred. Please refresh and try again.';

    

  const errorName = err.name || '';  const errorName = err.name || '';

  const errorMessage = err.message || String(err);  const errorMessage = err.message || '';

    

  console.error('[QR Scanner] Error:', { name: errorName, message: errorMessage });  console.error('[QR Scanner] Full error object:', {

      name: errorName,

  if (errorName === 'NotAllowedError' || errorMessage.includes('Permission denied')) {    message: errorMessage,

    return 'Camera permission denied. Please enable camera access in your browser settings and refresh the page.';    toString: err.toString(),

  }    type: typeof err,

  if (errorName === 'NotFoundError' || errorMessage.includes('not found')) {  });

    return 'No camera found. Please ensure your device has a working camera and try again.';  

  }  if (errorName === 'NotAllowedError') {

  if (errorName === 'NotReadableError' || errorMessage.includes('in use')) {    return 'Camera permission denied. Please enable camera access:\n1. Tap the camera icon in your address bar\n2. Select "Allow" for camera access\n3. Refresh the page';

    return 'Camera is in use by another app. Please close other apps using the camera and try again.';  }

  }  if (errorName === 'NotFoundError') {

  if (errorName === 'SecurityError' || errorMessage.includes('HTTPS')) {    return 'No camera device found. Please ensure your device has a working camera.';

    return 'Camera requires HTTPS. Please access this page over a secure connection.';  }

  }  if (errorName === 'NotReadableError') {

      return 'Camera is in use by another app. Please close other apps using the camera and try again.';

  return `Camera error: ${errorMessage}. Please try refreshing the page.`;  }

}  if (errorName === 'SecurityError') {

    return 'This page must be accessed over HTTPS to use the camera. Please use a secure connection.';

export function QrCodeScanner({ onScanSuccess, onScanError }: QrCodeScannerProps) {  }

  const [cameraActive, setCameraActive] = useState(false);  if (errorMessage.includes('Permission denied') || errorMessage.includes('permission')) {

  const [error, setError] = useState<string | null>(null);    return 'Camera permission denied. Please enable camera access in your browser settings.';

  const [loading, setLoading] = useState(true);  }

  const [cameras, setCameras] = useState<{ id: string; label: string }[]>([]);  if (errorMessage.includes('HTTPS')) {

  const [selectedCamera, setSelectedCamera] = useState<string | null>(null);    return 'HTTPS is required to access the camera. This page must be loaded over a secure connection.';

  const scannerRef = useRef<Html5Qrcode | null>(null);  }

  const isInitializingRef = useRef(false);  if (errorMessage.includes('html5-qrcode') || errorMessage.includes('render')) {

    return `Camera initialization failed: ${errorMessage}. Please ensure camera is not in use by another app and try again.`;

  const stopScanner = useCallback(async () => {  }

    if (scannerRef.current) {  

      try {  return `Camera error: ${errorMessage || 'Unknown error'}. Please try refreshing the page or using a different browser.`;

        const state = scannerRef.current.getState();}

        if (state === 2) { // SCANNING

          await scannerRef.current.stop();export function QrCodeScanner({ onScanSuccess, onScanError }: QrCodeScannerProps) {

        }  const [scanner, setScanner] = useState<Html5QrcodeScanner | null>(null);

      } catch (err) {  const [cameraActive, setCameraActive] = useState(false);

        console.error('[QR Scanner] Error stopping scanner:', err);  const [error, setError] = useState<string | null>(null);

      }  const [loading, setLoading] = useState(true);

    }  const [retryCount, setRetryCount] = useState(0);

    setCameraActive(false);

  }, []);  const resetScanner = async () => {

    // Clean up existing scanner

  const startScanner = useCallback(async (cameraId?: string) => {    if (scanner) {

    if (isInitializingRef.current) {      try {

      console.log('[QR Scanner] Already initializing, skipping...');        scanner.pause();

      return;      } catch (err) {

    }        console.error('[QR Scanner] Error pausing scanner:', err);

          }

    isInitializingRef.current = true;      setScanner(null);

    setLoading(true);    }

    setError(null);    

        setCameraActive(false);

    try {    setError(null);

      // Stop any existing scanner first    setLoading(true);

      await stopScanner();    setRetryCount(prev => prev + 1);

        };

      // Wait for DOM element

      let attempts = 0;  useEffect(() => {

      while (!document.getElementById('qr-reader') && attempts < 20) {    let isMounted = true;

        await new Promise(resolve => setTimeout(resolve, 50));    let qrScanner: Html5QrcodeScanner | null = null;

        attempts++;

      }    const initScanner = async () => {

            try {

      const qrReaderElement = document.getElementById('qr-reader');        // Clear any previous errors

      if (!qrReaderElement) {        setError(null);

        throw new Error('QR reader element not found');        setLoading(true);

      }

        // Check if browser supports mediaDevices

      // Create scanner if needed        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {

      if (!scannerRef.current) {          if (isMounted) {

        scannerRef.current = new Html5Qrcode('qr-reader');            setError('Your browser does not support camera access. Please use Chrome, Firefox, Safari, or Edge.');

      }            setLoading(false);

          }

      console.log('[QR Scanner] Getting available cameras...');          return;

              }

      // Get available cameras

      const devices = await Html5Qrcode.getCameras();        // Wait for the DOM element to be available before initializing scanner

      console.log('[QR Scanner] Found cameras:', devices);        let qrReaderElement = document.getElementById('qr-reader');

              let retries = 0;

      if (!devices || devices.length === 0) {        while (!qrReaderElement && retries < 20) {

        throw new Error('No cameras found on this device');          await new Promise(resolve => setTimeout(resolve, 50));

      }          qrReaderElement = document.getElementById('qr-reader');

                retries++;

      setCameras(devices);        }

      

      // Choose camera: prefer back camera, fallback to first available        if (!qrReaderElement) {

      let targetCameraId = cameraId;          throw new Error('Failed to find qr-reader element in DOM after 1 second');

      if (!targetCameraId) {        }

        // Try to find back camera

        const backCamera = devices.find(d =>         console.log('[QR Scanner] Found qr-reader element, initializing scanner');

          d.label.toLowerCase().includes('back') || 

          d.label.toLowerCase().includes('rear') ||        // Create scanner with minimal config for mobile compatibility

          d.label.toLowerCase().includes('environment')        const config: any = {

        );          fps: 10,

        targetCameraId = backCamera?.id || devices[0].id;          qrbox: { width: 250, height: 250 },

      }          rememberLastUsedCamera: true,

                supportedScanTypes: [],

      setSelectedCamera(targetCameraId);        };

      console.log('[QR Scanner] Using camera:', targetCameraId);

              qrScanner = new Html5QrcodeScanner(

      // Start scanning          'qr-reader',

      await scannerRef.current.start(          config,

        targetCameraId,          false

        {        );

          fps: 10,

          qrbox: { width: 250, height: 250 },        // Add success callback

        },        const onSuccess = (decodedText: string) => {

        (decodedText) => {          console.log('[QR Scanner] Scan successful:', decodedText);

          console.log('[QR Scanner] Scanned:', decodedText);          if (isMounted) {

          onScanSuccess(decodedText);            onScanSuccess(decodedText);

        },          }

        (errorMessage) => {        };

          // This is called for every frame that doesn't contain a QR code

          // Only log occasionally to avoid spam        // Add error callback - but don't treat it as a fatal error

          if (onScanError) {        const onError = (errorMessage: string) => {

            onScanError(errorMessage);          // Only log, don't show UI error for scanning errors

          }          console.debug('[QR Scanner] Scan attempt:', errorMessage);

        }          if (onScanError) {

      );            onScanError(errorMessage);

                }

      console.log('[QR Scanner] Camera started successfully');        };

      setCameraActive(true);

      setLoading(false);        // Render the scanner with better error handling

              try {

    } catch (err: any) {          console.log('[QR Scanner] Starting render...');

      console.error('[QR Scanner] Failed to start:', err);          

      setError(getErrorMessage(err));          await qrScanner.render(onSuccess, onError);

      setLoading(false);          console.log('[QR Scanner] Successfully rendered');

    } finally {          

      isInitializingRef.current = false;          // Find and click the "Request Camera Permissions" button if it exists

    }          const cameraPermButton = document.getElementById('html5-qrcode-button-camera-permission');

  }, [onScanSuccess, onScanError, stopScanner]);          if (cameraPermButton) {

            console.log('[QR Scanner] Found camera permission button, clicking it...');

  const switchCamera = useCallback(async (cameraId: string) => {            cameraPermButton.click();

    await stopScanner();            // Wait a bit for the permission dialog to appear and be handled

    await startScanner(cameraId);            await new Promise(resolve => setTimeout(resolve, 500));

  }, [stopScanner, startScanner]);          }

          

  const retry = useCallback(() => {          // Poll for video element creation (html5-qrcode creates it asynchronously)

    setError(null);          let videoElement = null;

    setLoading(true);          let videoCheckRetries = 0;

    startScanner();          const qrReaderDiv = document.getElementById('qr-reader');

  }, [startScanner]);          

          while (!videoElement && videoCheckRetries < 50) {

  useEffect(() => {            await new Promise(resolve => setTimeout(resolve, 50));

    startScanner();            videoElement = qrReaderDiv?.querySelector('video');

                

    return () => {            // Log what's actually in the div

      stopScanner();            if (videoCheckRetries === 0 || videoCheckRetries === 10 || videoCheckRetries === 25 || videoCheckRetries === 49) {

      if (scannerRef.current) {              console.log(`[QR Scanner] Poll attempt ${videoCheckRetries}: video found=${!!videoElement}, div innerHTML length=${qrReaderDiv?.innerHTML.length}`);

        try {            }

          scannerRef.current.clear();            videoCheckRetries++;

        } catch (err) {          }

          console.error('[QR Scanner] Error clearing scanner:', err);          

        }          console.log('[QR Scanner] Video element found after', videoCheckRetries * 50, 'ms:', !!videoElement);

        scannerRef.current = null;          if (videoElement) {

      }            console.log('[QR Scanner] Video element src:', videoElement.src);

    };            console.log('[QR Scanner] Video element srcObject:', videoElement.srcObject);

  }, []);            console.log('[QR Scanner] Video readyState:', videoElement.readyState);

            console.log('[QR Scanner] Video networkState:', videoElement.networkState);

  if (loading) {          } else {

    return (            // If no video element, log what's actually in the div

      <Card>            console.warn('[QR Scanner] No video element found. qr-reader div HTML:', qrReaderDiv?.innerHTML);

        <CardContent className="pt-6">          }

          <div className="flex flex-col items-center justify-center gap-4 py-12 text-center">          

            <Loader2 className="h-8 w-8 animate-spin text-primary" />          console.log('[QR Scanner] Setting camera active and stopping loading');

            <p className="text-sm font-medium">Initializing camera...</p>          

            <p className="text-xs text-muted-foreground">Please allow camera access when prompted</p>          if (isMounted) {

          </div>            setCameraActive(true);

          <div id="qr-reader" style={{ display: 'none' }}></div>            setScanner(qrScanner);

        </CardContent>            setLoading(false);

      </Card>            console.log('[QR Scanner] Camera should now be active');

    );          }

  }        } catch (renderErr: any) {

          console.error('[QR Scanner] Render failed:', renderErr);

  if (error) {          console.error('[QR Scanner] Render error details:', {

    return (            name: renderErr?.name,

      <div className="w-full space-y-4">            message: renderErr?.message,

        <Alert variant="destructive">            toString: renderErr?.toString?.(),

          <AlertTriangle className="h-4 w-4" />          });

          <AlertDescription className="whitespace-pre-line">{error}</AlertDescription>          throw renderErr;

        </Alert>        }

        <Button       } catch (err: any) {

          onClick={retry}        console.error('[QR Scanner] Initialization error:', err);

          variant="outline"        console.error('[QR Scanner] Error details:', {

          className="w-full gap-2"          name: err?.name,

        >          message: err?.message,

          <RefreshCw className="h-4 w-4" />          code: err?.code,

          Retry          toString: err?.toString?.(),

        </Button>        });

        <div id="qr-reader" style={{ display: 'none' }}></div>        if (isMounted) {

      </div>          const errorMessage = getErrorMessage(err);

    );          setError(errorMessage);

  }          setLoading(false);

        }

  return (      }

    <Card>    };

      <CardContent className="pt-6">

        <div className="relative w-full overflow-hidden rounded-lg bg-black">    initScanner();

          <div 

            id="qr-reader"     return () => {

            className="w-full"      isMounted = false;

            style={{ minHeight: '300px' }}      if (qrScanner) {

          ></div>        try {

          {cameraActive && (          qrScanner.pause();

            <div className="absolute top-2 right-2 flex items-center gap-2 rounded-full bg-green-500 px-3 py-1 text-xs text-white">          setCameraActive(false);

              <div className="h-2 w-2 rounded-full bg-white animate-pulse"></div>        } catch (err) {

              Camera Active          console.error('[QR Scanner] Error pausing scanner on cleanup:', err);

            </div>        }

          )}      }

        </div>    };

          }, [retryCount]);

        {/* Camera switcher if multiple cameras available */}

        {cameras.length > 1 && (  if (loading) {

          <div className="mt-4 flex flex-wrap gap-2">    return (

            {cameras.map((camera) => (      <Card>

              <Button        <CardContent className="pt-6">

                key={camera.id}          <div className="flex flex-col items-center justify-center gap-4 py-12 text-center">

                variant={selectedCamera === camera.id ? "default" : "outline"}            <Loader2 className="h-8 w-8 animate-spin text-primary" />

                size="sm"            <p className="text-sm font-medium">Initializing camera...</p>

                onClick={() => switchCamera(camera.id)}          </div>

                className="gap-2"          {/* Keep qr-reader element in DOM even during loading so scanner can initialize */}

              >          <div id="qr-reader" className="hidden"></div>

                <Camera className="h-4 w-4" />        </CardContent>

                {camera.label || `Camera ${cameras.indexOf(camera) + 1}`}      </Card>

              </Button>    );

            ))}  }

          </div>

        )}  if (error) {

      </CardContent>    return (

    </Card>      <div className="w-full space-y-4">

  );        <Alert variant="destructive">

}          <AlertTriangle className="h-4 w-4" />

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
