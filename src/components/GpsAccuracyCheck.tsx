import { useCallback, useState } from 'react';
import { Button, Card, CardContent, Chip, Stack, Typography } from '@mui/material';

type Verdict = 'good' | 'fair' | 'poor';

interface CheckState {
  status: 'idle' | 'checking' | 'done' | 'error';
  accuracyMeters?: number;
  error?: string;
}

function getVerdict(accuracyMeters: number): Verdict {
  if (accuracyMeters <= 15) return 'good';
  if (accuracyMeters <= 50) return 'fair';
  return 'poor';
}

const VERDICT_LABEL: Record<Verdict, string> = {
  good: 'Good — safe to record locations',
  fair: 'Fair — usable, but double-check pins that matter',
  poor: 'Poor — locations may be off by a lot right now',
};

const VERDICT_COLOR: Record<Verdict, 'success' | 'warning' | 'error'> = {
  good: 'success',
  fair: 'warning',
  poor: 'error',
};

/**
 * "Start of day" GPS check — confirms the device's location signal is good
 * enough to trust before the crew heads out and starts recording tickets.
 */
export function GpsAccuracyCheck() {
  const [state, setState] = useState<CheckState>({ status: 'idle' });

  const runCheck = useCallback(() => {
    if (!navigator.geolocation) {
      setState({ status: 'error', error: 'Geolocation is not available on this device.' });
      return;
    }
    setState({ status: 'checking' });
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setState({ status: 'done', accuracyMeters: position.coords.accuracy });
      },
      (error) => {
        setState({ status: 'error', error: error.message });
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }, []);

  const verdict = state.status === 'done' && state.accuracyMeters !== undefined
    ? getVerdict(state.accuracyMeters)
    : null;

  return (
    <Card variant="outlined">
      <CardContent>
        <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
          <Stack spacing={0.5}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              GPS Accuracy Check
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {state.status === 'idle' && 'Run this before heading out to confirm location signal is good.'}
              {state.status === 'checking' && 'Checking…'}
              {state.status === 'error' && (state.error ?? 'Could not get a location.')}
              {state.status === 'done' &&
                state.accuracyMeters !== undefined &&
                `Accurate to within ${Math.round(state.accuracyMeters)} m.`}
            </Typography>
          </Stack>
          <Button variant="outlined" onClick={runCheck} disabled={state.status === 'checking'}>
            {state.status === 'idle' ? 'Check Now' : 'Recheck'}
          </Button>
        </Stack>
        {verdict && (
          <Chip
            sx={{ mt: 1.5 }}
            label={VERDICT_LABEL[verdict]}
            color={VERDICT_COLOR[verdict]}
            size="small"
          />
        )}
      </CardContent>
    </Card>
  );
}
