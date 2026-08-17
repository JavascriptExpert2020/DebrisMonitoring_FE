import { Alert, type AlertProps } from '@mui/material';
import { getErrorMessage } from '../lib/errorMessage';

interface ErrorAlertProps {
  error: unknown;
  sx?: AlertProps['sx'];
}

/** Renders nothing when there's no error — drop this right after a mutation/query call with `error={mutation.error}`. */
export function ErrorAlert({ error, sx }: ErrorAlertProps) {
  if (!error) return null;
  return (
    <Alert severity="error" sx={sx}>
      {getErrorMessage(error)}
    </Alert>
  );
}
