import { Alert, AlertTitle, Button, Stack } from '@mui/material';
import { getErrorMessage } from '../lib/errorMessage';

interface QueryErrorStateProps {
  error: unknown;
  onRetry?: () => void;
}

/** Page-level "failed to load" block for a primary list/detail query — pairs with query.isError. */
export function QueryErrorState({ error, onRetry }: QueryErrorStateProps) {
  return (
    <Stack spacing={2} sx={{ my: 2 }}>
      <Alert severity="error" action={onRetry && <Button color="inherit" size="small" onClick={onRetry}>Retry</Button>}>
        <AlertTitle>Couldn't load this page</AlertTitle>
        {getErrorMessage(error)}
      </Alert>
    </Stack>
  );
}
