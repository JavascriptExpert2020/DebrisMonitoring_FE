import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { PageHeader } from '../../../components/PageHeader';
import { EmptyState } from '../../../components/EmptyState';
import { QueryErrorState } from '../../../components/QueryErrorState';
import { ErrorAlert } from '../../../components/ErrorAlert';
import { PhotoGallery } from '../../../components/PhotoGallery';
import { PhotoCapture } from '../../../components/PhotoCapture';
import { ReviewStatusChip } from '../../../components/ReviewStatusChip';
import { StatusChip } from '../../../components/StatusChip';
import { QrCodeDisplay } from '../../../components/QrCodeDisplay';
import { PrintButton } from '../../../components/PrintButton';
import { queryKeys } from '../../../lib/queryKeys';
import { addStumpFill, amendHtsTicket, getHtsTicket } from '../api';
import { getDebrisTypes } from '../../setup/api';
import { getSizeBracketLabel } from '../sizeBracket';
import { LocationMap } from '../../haulTickets/components/LocationMap';
import { RecordHistoryTimeline } from '../../review/components/RecordHistoryTimeline';
import { ApprovalActionBar } from '../../review/components/ApprovalActionBar';
import { getReviewHistory } from '../../review/api';
import { useAuth } from '../../../auth/AuthContext';
import { hasPermission } from '../../../lib/roles';
import type { Photo } from '../../../types/domain';

export function HtsTicketDetailPage() {
  const { ticketId = '' } = useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const canReview = Boolean(user && hasPermission(user.role, 'review:act'));
  const canAddStumpFill = Boolean(user && hasPermission(user.role, 'hts:create'));
  const canAmend = Boolean(user && hasPermission(user.role, 'hts:create'));
  const [fillDialogOpen, setFillDialogOpen] = useState(false);
  const [fillPhoto, setFillPhoto] = useState<Photo[]>([]);
  const [dirtVolume, setDirtVolume] = useState('');
  const [amendDialogOpen, setAmendDialogOpen] = useState(false);
  const [amendHazardPhoto, setAmendHazardPhoto] = useState<Photo[]>([]);
  const [amendThreatPhoto, setAmendThreatPhoto] = useState<Photo[]>([]);
  const [amendSizePhoto, setAmendSizePhoto] = useState<Photo[]>([]);
  const [amendDiameter, setAmendDiameter] = useState('');
  const [amendDebrisTypeId, setAmendDebrisTypeId] = useState('');

  const {
    data: ticket,
    isLoading,
    isError: ticketError,
    error: ticketErrorObj,
    refetch: refetchTicket,
  } = useQuery({
    queryKey: queryKeys.htsTicket(ticketId),
    queryFn: () => getHtsTicket(ticketId),
  });
  const { data: debrisTypes = [] } = useQuery({ queryKey: queryKeys.debrisTypes, queryFn: getDebrisTypes });
  const { data: history = [] } = useQuery({
    queryKey: queryKeys.reviewHistory(ticketId),
    queryFn: () => getReviewHistory(ticketId),
  });

  const addStumpFillMutation = useMutation({
    mutationFn: () => addStumpFill(ticketId, { photo: fillPhoto[0], dirtVolumeCyd: Number(dirtVolume) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.htsTicket(ticketId) });
      setFillDialogOpen(false);
      setFillPhoto([]);
      setDirtVolume('');
    },
  });

  const amendMutation = useMutation({
    mutationFn: () =>
      amendHtsTicket(ticketId, {
        hazardPhoto: amendHazardPhoto[0],
        threatPhoto: amendThreatPhoto[0],
        sizePhoto: amendSizePhoto[0],
        diameterInches: Number(amendDiameter),
        location: ticket!.location,
        debrisTypeId: amendDebrisTypeId,
        monitor: user?.name ?? 'Unknown',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.htsTicket(ticketId) });
      setAmendDialogOpen(false);
    },
  });

  if (isLoading) return null;
  if (ticketError) {
    return <QueryErrorState error={ticketErrorObj} onRetry={() => refetchTicket()} />;
  }
  if (!ticket) {
    return <EmptyState title="Ticket not found" />;
  }

  const latestReviewEntry = history[history.length - 1];
  const needsCorrection = ticket.reviewStatus === 'Pending' && latestReviewEntry?.action === 'Correction';
  const projectDebrisTypes = debrisTypes.filter((d) => d.projectId === ticket.projectId);

  const openAmendDialog = () => {
    setAmendHazardPhoto([ticket.hazardPhoto]);
    setAmendThreatPhoto([ticket.threatPhoto]);
    setAmendSizePhoto([ticket.sizePhoto]);
    setAmendDiameter(String(ticket.diameterInches));
    setAmendDebrisTypeId(ticket.debrisTypeId);
    setAmendDialogOpen(true);
  };

  return (
    <>
      <PageHeader
        title={`Ticket ${ticket.paperTicketBarcode}`}
        description={`${ticket.type} — ${ticket.diameterInches}" diameter (${ticket.sizeBracket})`}
        actions={
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <StatusChip label={ticket.type} color="secondary" />
            <ReviewStatusChip status={ticket.reviewStatus} />
            <PrintButton />
          </Stack>
        }
      />
      {needsCorrection && (
        <Card sx={{ mb: 2, borderColor: 'warning.main' }} variant="outlined">
          <CardContent>
            <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="body2">
                A manager requested a correction:{' '}
                <em>{latestReviewEntry?.note ?? 'no note provided'}</em>. The original stays on
                file as a previous version once amended.
              </Typography>
              {canAmend && (
                <Button size="small" onClick={openAmendDialog} sx={{ whiteSpace: 'nowrap' }}>
                  Amend Ticket
                </Button>
              )}
            </Stack>
          </CardContent>
        </Card>
      )}
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Stack spacing={2}>
            <Card>
              <CardContent>
                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                  The Hazard
                </Typography>
                <PhotoGallery photos={[ticket.hazardPhoto]} />
              </CardContent>
            </Card>
            <Card>
              <CardContent>
                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                  What It Threatens
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  The heart of the claim — without this, the work may not qualify for payment.
                </Typography>
                <PhotoGallery photos={[ticket.threatPhoto]} />
              </CardContent>
            </Card>
            <Card>
              <CardContent>
                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                  Size Measurement
                </Typography>
                <PhotoGallery photos={[ticket.sizePhoto]} />
              </CardContent>
            </Card>
            {(ticket.previousVersions?.length ?? 0) > 0 && (
              <Typography variant="caption" color="text.secondary">
                {ticket.previousVersions?.length} previous version(s) of this ticket on file —
                superseded, not deleted.
              </Typography>
            )}
            {ticket.type === 'Stump' && (
              <Card>
                <CardContent>
                  <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                      Stump Fill
                    </Typography>
                    {!ticket.stumpFill && canAddStumpFill && (
                      <Button size="small" onClick={() => setFillDialogOpen(true)}>
                        Add Stump Fill
                      </Button>
                    )}
                  </Stack>
                  {ticket.stumpFill ? (
                    <>
                      <Typography variant="body2" sx={{ my: 1 }}>
                        Dirt used to fill hole: {ticket.stumpFill.dirtVolumeCyd} cyd
                      </Typography>
                      <PhotoGallery photos={[ticket.stumpFill.photo]} />
                    </>
                  ) : (
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      Not yet completed — added after the stump is pulled and the hole filled.
                    </Typography>
                  )}
                </CardContent>
              </Card>
            )}
            <Card>
              <CardContent>
                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                  Location
                </Typography>
                <LocationMap location={ticket.location} />
              </CardContent>
            </Card>
          </Stack>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Stack spacing={2}>
            <Card>
              <CardContent sx={{ display: 'flex', justifyContent: 'center' }}>
                <QrCodeDisplay value={ticket.paperTicketBarcode} label="Paper ticket" />
              </CardContent>
            </Card>
            <Card>
              <CardContent>
                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                  Review History
                </Typography>
                {canReview ? (
                  <>
                    <RecordHistoryTimeline recordId={ticket.id} />
                    <Divider sx={{ my: 2 }} />
                    <ApprovalActionBar recordId={ticket.id} recordType="HtsTicket" />
                  </>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    Visible to project managers and administrators.
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Stack>
        </Grid>
      </Grid>

      <Dialog open={fillDialogOpen} onClose={() => setFillDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Add Stump Fill</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <ErrorAlert error={addStumpFillMutation.error} />
            <PhotoCapture label="Hole filled and leveled" photos={fillPhoto} onChange={setFillPhoto} />
            <TextField
              label="Dirt used (cyd)"
              type="number"
              value={dirtVolume}
              onChange={(e) => setDirtVolume(e.target.value)}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFillDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            disabled={!fillPhoto[0] || !dirtVolume || addStumpFillMutation.isPending}
            onClick={() => addStumpFillMutation.mutate()}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={amendDialogOpen} onClose={() => setAmendDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Amend Ticket</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <ErrorAlert error={amendMutation.error} />
            <PhotoCapture label="Photo of the hazard" photos={amendHazardPhoto} onChange={setAmendHazardPhoto} />
            <PhotoCapture
              label="Photo of what it threatens"
              photos={amendThreatPhoto}
              onChange={setAmendThreatPhoto}
            />
            <PhotoCapture
              label="Photo showing the size measurement"
              photos={amendSizePhoto}
              onChange={setAmendSizePhoto}
            />
            <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
              <TextField
                label="Diameter (in)"
                type="number"
                value={amendDiameter}
                onChange={(e) => setAmendDiameter(e.target.value)}
                fullWidth
              />
              {amendDiameter && (
                <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                  Bracket: {getSizeBracketLabel(Number(amendDiameter))}
                </Typography>
              )}
            </Stack>
            <TextField
              select
              label="Debris type"
              value={amendDebrisTypeId}
              onChange={(e) => setAmendDebrisTypeId(e.target.value)}
              fullWidth
            >
              {projectDebrisTypes.map((d) => (
                <MenuItem key={d.id} value={d.id}>
                  {d.name}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAmendDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            disabled={
              !amendHazardPhoto[0] ||
              !amendThreatPhoto[0] ||
              !amendSizePhoto[0] ||
              !amendDiameter ||
              !amendDebrisTypeId ||
              amendMutation.isPending
            }
            onClick={() => amendMutation.mutate()}
          >
            Resubmit
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
