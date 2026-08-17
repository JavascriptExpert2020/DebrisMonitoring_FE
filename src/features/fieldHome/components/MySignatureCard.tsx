import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Box, Button, Card, CardContent, Stack, Typography } from '@mui/material';
import { SignaturePad } from '../../../components/SignaturePad';
import { ErrorAlert } from '../../../components/ErrorAlert';
import { useAuth } from '../../../auth/AuthContext';
import { updateUser } from '../../setup/api';

/** Draw once, reuse everywhere — every field form offers this saved signature as a one-tap fill. */
export function MySignatureCard() {
  const { user, refreshUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);

  const saveMutation = useMutation({
    mutationFn: (signatureDataUrl: string) => updateUser(user!.id, { signatureDataUrl }),
    onSuccess: (updated) => {
      refreshUser({ signatureDataUrl: updated.signatureDataUrl });
      setEditing(false);
      setDraft(null);
    },
  });

  if (!user) return null;

  if (!editing) {
    return (
      <Card variant="outlined">
        <CardContent>
          <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
            <Stack spacing={0.5}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                My Signature
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {user.signatureDataUrl
                  ? 'Saved — reused automatically on every form.'
                  : 'Not saved yet — draw it once and every form offers it as a one-tap fill.'}
              </Typography>
            </Stack>
            <Button variant="outlined" onClick={() => setEditing(true)}>
              {user.signatureDataUrl ? 'Update' : 'Draw'}
            </Button>
          </Stack>
          {user.signatureDataUrl && (
            <Box
              sx={{
                mt: 1.5,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                p: 1,
                bgcolor: 'background.paper',
              }}
            >
              <img src={user.signatureDataUrl} alt="Saved signature" style={{ height: 60 }} />
            </Box>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card variant="outlined">
      <CardContent>
        <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
          Draw your signature
        </Typography>
        <SignaturePad label="Signature" onChange={setDraft} />
        <ErrorAlert error={saveMutation.error} sx={{ mt: 1.5 }} />
        <Stack direction="row" spacing={1.5} sx={{ mt: 1.5 }}>
          <Button
            variant="contained"
            disabled={!draft || saveMutation.isPending}
            onClick={() => draft && saveMutation.mutate(draft)}
          >
            Save Signature
          </Button>
          <Button onClick={() => setEditing(false)}>Cancel</Button>
        </Stack>
      </CardContent>
    </Card>
  );
}
