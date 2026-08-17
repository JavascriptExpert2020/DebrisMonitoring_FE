import type { ReactNode } from 'react';
import { useState } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack } from '@mui/material';
import { PhotoCapture } from '../../../components/PhotoCapture';
import { SignaturePad } from '../../../components/SignaturePad';
import { ErrorAlert } from '../../../components/ErrorAlert';
import { useAuth } from '../../../auth/AuthContext';
import type { Photo } from '../../../types/domain';

interface AmendSectionDialogProps {
  open: boolean;
  title: string;
  extraFields?: ReactNode;
  initialPhotos: Photo[];
  submitting: boolean;
  error?: unknown;
  onClose: () => void;
  onSubmit: (photos: Photo[], signature: string) => void;
}

/** Shared shell for re-capturing a section's photos + signature after a manager requests a Correction. */
export function AmendSectionDialog({
  open,
  title,
  extraFields,
  initialPhotos,
  submitting,
  error,
  onClose,
  onSubmit,
}: AmendSectionDialogProps) {
  const { user } = useAuth();
  const [photos, setPhotos] = useState<Photo[]>(initialPhotos);
  const [signature, setSignature] = useState<string | null>(null);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={{ mt: 1 }}>
          <ErrorAlert error={error} />
          {extraFields}
          <PhotoCapture label="Photos" multiple photos={photos} onChange={setPhotos} />
          <SignaturePad label="Signature" onChange={setSignature} savedValue={user?.signatureDataUrl} />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          variant="contained"
          disabled={photos.length === 0 || !signature || submitting}
          onClick={() => signature && onSubmit(photos, signature)}
        >
          Resubmit
        </Button>
      </DialogActions>
    </Dialog>
  );
}
