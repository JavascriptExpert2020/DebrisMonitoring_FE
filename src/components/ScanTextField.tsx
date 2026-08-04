import { useState } from 'react';
import { IconButton, InputAdornment, TextField } from '@mui/material';
import QrCodeScannerOutlinedIcon from '@mui/icons-material/QrCodeScannerOutlined';
import { QrScannerDialog } from './QrScannerDialog';

interface ScanTextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  helperText?: string;
  disabled?: boolean;
  scannerTitle?: string;
}

/** A text field with a camera icon that opens the QR scanner and fills the value in. */
export function ScanTextField({
  label,
  value,
  onChange,
  helperText,
  disabled,
  scannerTitle,
}: ScanTextFieldProps) {
  const [scannerOpen, setScannerOpen] = useState(false);

  return (
    <>
      <TextField
        label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        helperText={helperText}
        disabled={disabled}
        fullWidth
        slotProps={{
          input: {
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  onClick={() => setScannerOpen(true)}
                  disabled={disabled}
                  edge="end"
                  size="small"
                >
                  <QrCodeScannerOutlinedIcon fontSize="small" />
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
      />
      <QrScannerDialog
        open={scannerOpen}
        title={scannerTitle ?? `Scan ${label}`}
        onClose={() => setScannerOpen(false)}
        onScan={(scanned) => {
          onChange(scanned);
          setScannerOpen(false);
        }}
      />
    </>
  );
}
