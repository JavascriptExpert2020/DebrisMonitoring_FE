import { Alert, Button, Card, CardContent, Stack } from '@mui/material';
import { PageHeader } from './PageHeader';

interface QueuedOfflineNoticeProps {
  title: string;
  onDone: () => void;
}

/** Shown instead of the normal success screen when a field submission was queued offline. */
export function QueuedOfflineNotice({ title, onDone }: QueuedOfflineNoticeProps) {
  return (
    <>
      <PageHeader title={title} description="Saved on this device." />
      <Card sx={{ maxWidth: 480 }}>
        <CardContent>
          <Alert severity="info" sx={{ mb: 2 }}>
            No signal — this record is saved on the device and will send on its own the moment
            you switch "Offline" back off. No need to wait or retry.
          </Alert>
          <Stack direction="row" spacing={2}>
            <Button variant="text" onClick={onDone}>
              Start another
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </>
  );
}
