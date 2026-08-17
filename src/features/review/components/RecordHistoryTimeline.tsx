import { useQuery } from '@tanstack/react-query';
import { Box, Stack, Typography } from '@mui/material';
import { queryKeys } from '../../../lib/queryKeys';
import { getReviewHistory } from '../api';
import { ErrorAlert } from '../../../components/ErrorAlert';
import type { ReviewAction } from '../../../types/domain';

const ACTION_COLOR: Record<ReviewAction, string> = {
  Approve: 'success.main',
  Reject: 'error.main',
  Correction: 'warning.main',
  Flag: 'warning.main',
  Close: 'text.disabled',
};

export function RecordHistoryTimeline({ recordId }: { recordId: string }) {
  const {
    data: history = [],
    isError,
    error,
  } = useQuery({
    queryKey: queryKeys.reviewHistory(recordId),
    queryFn: () => getReviewHistory(recordId),
  });

  if (isError) {
    return <ErrorAlert error={error} />;
  }

  if (history.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        No review actions yet — this record hasn't been opened by a manager.
      </Typography>
    );
  }

  return (
    <Stack spacing={2}>
      {history.map((entry) => (
        <Stack key={entry.id} direction="row" spacing={1.5}>
          <Box
            sx={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              bgcolor: ACTION_COLOR[entry.action],
              mt: 0.7,
              flexShrink: 0,
            }}
          />
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {entry.action} — {entry.actor}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {new Date(entry.timestamp).toLocaleString()}
            </Typography>
            {entry.note && (
              <Typography variant="body2" sx={{ mt: 0.5 }}>
                {entry.note}
              </Typography>
            )}
          </Box>
        </Stack>
      ))}
    </Stack>
  );
}
