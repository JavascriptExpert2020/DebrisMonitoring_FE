import { useEffect, useState } from 'react';
import { Box, Skeleton, Typography } from '@mui/material';
import { generateQrDataUrl } from '../lib/qr';

interface QrCodeDisplayProps {
  value: string;
  label?: string;
  size?: number;
}

/** The on-screen equivalent of a printed barcode sticker / paper ticket — scannable with QrScannerDialog. */
export function QrCodeDisplay({ value, label, size = 140 }: QrCodeDisplayProps) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    generateQrDataUrl(value).then((url) => {
      if (!cancelled) setDataUrl(url);
    });
    return () => {
      cancelled = true;
    };
  }, [value]);

  return (
    <Box sx={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
      {dataUrl ? (
        <Box
          component="img"
          src={dataUrl}
          alt={`QR code for ${value}`}
          sx={{ width: size, height: size, borderRadius: 1, border: '1px solid', borderColor: 'divider' }}
        />
      ) : (
        <Skeleton variant="rounded" width={size} height={size} />
      )}
      <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
        {label ?? value}
      </Typography>
    </Box>
  );
}
