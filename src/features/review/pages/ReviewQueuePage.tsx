import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Box,
  Button,
  Divider,
  Drawer,
  Stack,
  Typography,
} from '@mui/material';
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import type { GridColDef } from '@mui/x-data-grid';
import { PageHeader } from '../../../components/PageHeader';
import { DataTable } from '../../../components/DataTable';
import { EmptyState } from '../../../components/EmptyState';
import { QueryErrorState } from '../../../components/QueryErrorState';
import { StatusChip } from '../../../components/StatusChip';
import { queryKeys } from '../../../lib/queryKeys';
import { getReviewQueue } from '../api';
import { getProjects } from '../../setup/api';
import { RecordHistoryTimeline } from '../components/RecordHistoryTimeline';
import { ApprovalActionBar } from '../components/ApprovalActionBar';
import type { ReviewQueueItem } from '../types';
import { useAuth } from '../../../auth/AuthContext';
import { canAccessProject } from '../../../lib/projectScope';

export function ReviewQueuePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selected, setSelected] = useState<ReviewQueueItem | null>(null);

  const {
    data: allQueue = [],
    isLoading,
    isError: queueError,
    error: queueErrorObj,
    refetch: refetchQueue,
  } = useQuery({
    queryKey: queryKeys.reviewQueue,
    queryFn: getReviewQueue,
  });
  const { data: projects = [] } = useQuery({ queryKey: queryKeys.projects, queryFn: getProjects });
  const queue = user ? allQueue.filter((item) => canAccessProject(user, item.projectId)) : [];

  const columns: GridColDef[] = [
    { field: 'paperTicketBarcode', headerName: 'Ticket #', width: 150 },
    {
      field: 'recordType',
      headerName: 'Type',
      width: 130,
      renderCell: (params) => (
        <StatusChip
          label={params.value === 'HaulTicket' ? 'Haul Ticket' : 'HTS Ticket'}
          color={params.value === 'HaulTicket' ? 'primary' : 'secondary'}
        />
      ),
    },
    {
      field: 'projectId',
      headerName: 'Project',
      flex: 1,
      minWidth: 200,
      valueGetter: (value: string) => projects.find((p) => p.id === value)?.name ?? value,
    },
    { field: 'summary', headerName: 'Summary', flex: 1, minWidth: 220 },
    {
      field: 'submittedAt',
      headerName: 'Submitted',
      width: 170,
      valueFormatter: (value: string) => (value ? new Date(value).toLocaleString() : '—'),
    },
  ];

  return (
    <>
      <PageHeader
        title="Review Queue"
        description="Every record produced in the field, waiting on a decision — approve, reject, ask for a correction, flag, or close."
      />
      {queueError ? (
        <QueryErrorState error={queueErrorObj} onRetry={() => refetchQueue()} />
      ) : !isLoading && queue.length === 0 ? (
        <EmptyState title="Queue is empty" description="All submitted records have been reviewed." />
      ) : (
        <DataTable
          rows={queue}
          columns={columns}
          loading={isLoading}
          getRowId={(row) => row.recordId}
          onRowClick={(params) => setSelected(params.row as ReviewQueueItem)}
          sx={{ cursor: 'pointer' }}
        />
      )}

      <Drawer
        anchor="right"
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        sx={{ zIndex: (theme) => theme.zIndex.drawer + 2 }}
      >
        <Box sx={{ width: 420, p: 3 }}>
          {selected && (
            <Stack spacing={2}>
              <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                  <Typography variant="h6">{selected.paperTicketBarcode}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {selected.summary}
                  </Typography>
                </Box>
                <Button
                  size="small"
                  endIcon={<OpenInNewOutlinedIcon />}
                  onClick={() =>
                    navigate(
                      selected.recordType === 'HaulTicket'
                        ? `/haul-tickets/${selected.recordId}`
                        : `/hts-tickets/${selected.recordId}`,
                    )
                  }
                >
                  Full record
                </Button>
              </Stack>

              <Divider />

              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                History
              </Typography>
              <RecordHistoryTimeline recordId={selected.recordId} />

              <Divider />

              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                Take Action
              </Typography>
              <ApprovalActionBar
                recordId={selected.recordId}
                recordType={selected.recordType}
                onActionComplete={() => setSelected(null)}
              />
            </Stack>
          )}
        </Box>
      </Drawer>
    </>
  );
}
