import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button, Stack, TextField } from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import EditNoteOutlinedIcon from '@mui/icons-material/EditNoteOutlined';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { submitReviewAction } from '../api';
import { useAuth } from '../../../auth/AuthContext';
import { queryKeys } from '../../../lib/queryKeys';
import type { ReviewAction, ReviewableRecordType } from '../../../types/domain';

interface ApprovalActionBarProps {
  recordId: string;
  recordType: ReviewableRecordType;
  onActionComplete?: () => void;
}

export function ApprovalActionBar({ recordId, recordType, onActionComplete }: ApprovalActionBarProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [note, setNote] = useState('');

  const mutation = useMutation({
    mutationFn: (action: ReviewAction) =>
      submitReviewAction({ recordId, recordType, action, actor: user?.name ?? 'Unknown', note: note || undefined }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.reviewQueue });
      queryClient.invalidateQueries({ queryKey: queryKeys.reviewHistory(recordId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.haulTickets });
      queryClient.invalidateQueries({ queryKey: queryKeys.htsTickets });
      setNote('');
      onActionComplete?.();
    },
  });

  return (
    <Stack spacing={1.5}>
      <TextField
        label="Note (optional)"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        multiline
        minRows={2}
        fullWidth
        size="small"
      />
      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
        <Button
          size="small"
          color="success"
          variant="contained"
          startIcon={<CheckCircleOutlineIcon />}
          disabled={mutation.isPending}
          onClick={() => mutation.mutate('Approve')}
        >
          Approve
        </Button>
        <Button
          size="small"
          color="error"
          variant="outlined"
          startIcon={<CancelOutlinedIcon />}
          disabled={mutation.isPending}
          onClick={() => mutation.mutate('Reject')}
        >
          Reject
        </Button>
        <Button
          size="small"
          color="warning"
          variant="outlined"
          startIcon={<EditNoteOutlinedIcon />}
          disabled={mutation.isPending}
          onClick={() => mutation.mutate('Correction')}
        >
          Request Correction
        </Button>
        <Button
          size="small"
          color="warning"
          variant="outlined"
          startIcon={<FlagOutlinedIcon />}
          disabled={mutation.isPending}
          onClick={() => mutation.mutate('Flag')}
        >
          Flag
        </Button>
        <Button
          size="small"
          variant="outlined"
          startIcon={<LockOutlinedIcon />}
          disabled={mutation.isPending}
          onClick={() => mutation.mutate('Close')}
        >
          Close
        </Button>
      </Stack>
    </Stack>
  );
}
