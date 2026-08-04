import { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

interface QrScannerDialogProps {
  open: boolean;
  title?: string;
  onClose: () => void;
  onScan: (value: string) => void;
}

/**
 * Camera-based QR scanner (jsQR + getUserMedia) with a manual-entry fallback
 * so a denied/unavailable camera never dead-ends the flow. Point it at a QR
 * code shown by QrCodeDisplay — e.g. on another screen or a printed ticket.
 */
export function QrScannerDialog({ open, title = 'Scan QR Code', onClose, onScan }: QrScannerDialogProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const frameRef = useRef<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [manualValue, setManualValue] = useState('');

  useEffect(() => {
    if (!open) return undefined;

    let cancelled = false;
    setError(null);

    function tick() {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height);
          if (code?.data) {
            onScan(code.data);
            return;
          }
        }
      }
      frameRef.current = requestAnimationFrame(tick);
    }

    async function start() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        tick();
      } catch {
        setError('Camera unavailable — enter the code below instead.');
      }
    }

    void start();

    return () => {
      cancelled = true;
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [open, onScan]);

  const handleManualSubmit = () => {
    if (manualValue.trim()) {
      onScan(manualValue.trim());
      setManualValue('');
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ alignItems: 'center' }}>
          <Box
            sx={{
              width: '100%',
              aspectRatio: '1 / 1',
              borderRadius: 2,
              overflow: 'hidden',
              bgcolor: 'black',
              position: 'relative',
            }}
          >
            <video
              ref={videoRef}
              muted
              playsInline
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <Box
              sx={{
                position: 'absolute',
                inset: '15%',
                border: '3px solid rgba(255,255,255,0.8)',
                borderRadius: 2,
                pointerEvents: 'none',
              }}
            />
          </Box>
          <canvas ref={canvasRef} style={{ display: 'none' }} />
          {error && (
            <Typography variant="body2" color="warning.main" sx={{ textAlign: 'center' }}>
              {error}
            </Typography>
          )}
          <Stack direction="row" spacing={1} sx={{ width: '100%' }}>
            <TextField
              label="Or enter code manually"
              size="small"
              fullWidth
              value={manualValue}
              onChange={(e) => setManualValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleManualSubmit()}
            />
            <Button variant="outlined" onClick={handleManualSubmit} disabled={!manualValue.trim()}>
              Use
            </Button>
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
      </DialogActions>
    </Dialog>
  );
}
