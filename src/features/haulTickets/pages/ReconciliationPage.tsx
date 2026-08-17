import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Autocomplete, Button, Card, CardContent, Stack, TextField, Typography } from '@mui/material';
import LinkOutlinedIcon from '@mui/icons-material/LinkOutlined';
import { PageHeader } from '../../../components/PageHeader';
import { EmptyState } from '../../../components/EmptyState';
import { StatusChip } from '../../../components/StatusChip';
import { ErrorAlert } from '../../../components/ErrorAlert';
import { QueryErrorState } from '../../../components/QueryErrorState';
import { queryKeys } from '../../../lib/queryKeys';
import {
  addReconciliationCandidate,
  getHaulTickets,
  getReconciliationItems,
  joinReconciliationTickets,
} from '../api';
import { useAuth } from '../../../auth/AuthContext';
import { canAccessProject } from '../../../lib/projectScope';
import type { HaulTicket, ReconciliationItem } from '../types';

/** Two tickets can be merged if neither has a section the other already has. */
function canMerge(a: HaulTicket, b: HaulTicket): boolean {
  const bothHaveLoad = Boolean(a.loadSection) && Boolean(b.loadSection);
  const bothHaveMeasure = Boolean(a.measureSection) && Boolean(b.measureSection);
  const bothHaveDisposal = Boolean(a.disposalSection) && Boolean(b.disposalSection);
  return !bothHaveLoad && !bothHaveMeasure && !bothHaveDisposal;
}

interface ReconciliationItemCardProps {
  item: ReconciliationItem;
  tickets: HaulTicket[];
  onAttach: (ticketId: string) => void;
  onJoin: () => void;
  attaching: boolean;
  joining: boolean;
}

function ReconciliationItemCard({ item, tickets, onAttach, onJoin, attaching, joining }: ReconciliationItemCardProps) {
  const [candidateId, setCandidateId] = useState<string | null>(null);
  const linkedTickets = item.haulTicketIds
    .map((id) => tickets.find((t) => t.id === id))
    .filter((t): t is HaulTicket => Boolean(t));
  const anchor = linkedTickets[0];

  const candidates = anchor
    ? tickets.filter(
        (t) =>
          t.id !== anchor.id &&
          t.projectId === anchor.projectId &&
          !item.haulTicketIds.includes(t.id) &&
          canMerge(anchor, t),
      )
    : [];

  const canJoin = item.haulTicketIds.length >= 2;

  return (
    <Card>
      <CardContent>
        <Stack spacing={1.5}>
          <Typography variant="body2">{item.reason}</Typography>
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
            {linkedTickets.map((ticket) => (
              <StatusChip key={ticket.id} label={ticket.paperTicketBarcode} color="warning" />
            ))}
          </Stack>

          {canJoin ? (
            <Button
              variant="contained"
              startIcon={<LinkOutlinedIcon />}
              disabled={joining}
              onClick={onJoin}
              sx={{ alignSelf: 'flex-start' }}
            >
              Join Records
            </Button>
          ) : (
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
              <Autocomplete
                size="small"
                sx={{ width: 320 }}
                options={candidates}
                getOptionLabel={(t) => t.paperTicketBarcode}
                value={candidates.find((t) => t.id === candidateId) ?? null}
                onChange={(_e, value) => setCandidateId(value?.id ?? null)}
                renderInput={(params) => <TextField {...params} label="Find matching ticket" />}
                noOptionsText="No unmatched tickets to compare against"
              />
              <Button
                variant="outlined"
                disabled={!candidateId || attaching}
                onClick={() => candidateId && onAttach(candidateId)}
              >
                Attach
              </Button>
            </Stack>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}

export function ReconciliationPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const {
    data: allItems = [],
    isLoading,
    isError: itemsError,
    error: itemsErrorObj,
    refetch: refetchItems,
  } = useQuery({
    queryKey: queryKeys.reconciliationItems,
    queryFn: getReconciliationItems,
  });
  const { data: allTickets = [] } = useQuery({ queryKey: queryKeys.haulTickets, queryFn: getHaulTickets });

  const tickets = user ? allTickets.filter((t) => canAccessProject(user, t.projectId)) : [];
  const accessibleTicketIds = new Set(tickets.map((t) => t.id));
  const items = allItems.filter((item) => item.haulTicketIds.some((id) => accessibleTicketIds.has(id)));

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.reconciliationItems });
    queryClient.invalidateQueries({ queryKey: queryKeys.haulTickets });
  };

  const attachMutation = useMutation({
    mutationFn: ({ itemId, ticketId }: { itemId: string; ticketId: string }) =>
      addReconciliationCandidate(itemId, ticketId),
    onSuccess: invalidate,
  });

  const joinMutation = useMutation({
    mutationFn: (itemId: string) => joinReconciliationTickets(itemId),
    onSuccess: invalidate,
  });

  const openItems = items.filter((i) => i.status === 'Open');
  const resolvedItems = items.filter((i) => i.status === 'Resolved');

  return (
    <>
      <PageHeader
        title="Reconciliation"
        description="Ticket halves that never matched — usually a mistyped barcode. This is a safety net, not a routine task."
      />
      <ErrorAlert error={attachMutation.error ?? joinMutation.error} sx={{ mb: 2 }} />
      {itemsError ? (
        <QueryErrorState error={itemsErrorObj} onRetry={() => refetchItems()} />
      ) : isLoading ? null : openItems.length === 0 ? (
        <EmptyState title="Nothing to reconcile" description="Every ticket has found its match." />
      ) : (
        <Stack spacing={2}>
          {openItems.map((item) => (
            <ReconciliationItemCard
              key={item.id}
              item={item}
              tickets={tickets}
              attaching={attachMutation.isPending}
              joining={joinMutation.isPending}
              onAttach={(ticketId) => attachMutation.mutate({ itemId: item.id, ticketId })}
              onJoin={() => joinMutation.mutate(item.id)}
            />
          ))}
        </Stack>
      )}

      {resolvedItems.length > 0 && (
        <>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 4, mb: 1 }}>
            Resolved
          </Typography>
          <Stack spacing={1}>
            {resolvedItems.map((item) => (
              <Typography key={item.id} variant="body2" color="text.secondary">
                {item.reason} — joined by {item.resolvedBy} on{' '}
                {item.resolvedAt && new Date(item.resolvedAt).toLocaleString()}
              </Typography>
            ))}
          </Stack>
        </>
      )}
    </>
  );
}
