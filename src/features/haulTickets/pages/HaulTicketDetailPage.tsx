import { useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Button,
  Card,
  CardContent,
  Divider,
  Grid,
  Link,
  Slider,
  Stack,
  Typography,
} from '@mui/material';
import { PageHeader } from '../../../components/PageHeader';
import { EmptyState } from '../../../components/EmptyState';
import { QueryErrorState } from '../../../components/QueryErrorState';
import { PhotoGallery } from '../../../components/PhotoGallery';
import { ReviewStatusChip } from '../../../components/ReviewStatusChip';
import { QrCodeDisplay } from '../../../components/QrCodeDisplay';
import { PrintButton } from '../../../components/PrintButton';
import { queryKeys } from '../../../lib/queryKeys';
import { amendDisposalSection, amendLoadSection, amendMeasureSection, getHaulTicket } from '../api';
import { getDebrisTypes, getSites } from '../../setup/api';
import { getTruck } from '../../trucks/api';
import { TicketStatusBadge } from '../components/TicketStatusBadge';
import { LocationMap } from '../components/LocationMap';
import { AmendSectionDialog } from '../components/AmendSectionDialog';
import { RecordHistoryTimeline } from '../../review/components/RecordHistoryTimeline';
import { ApprovalActionBar } from '../../review/components/ApprovalActionBar';
import { getReviewHistory } from '../../review/api';
import { useAuth } from '../../../auth/AuthContext';
import { hasPermission } from '../../../lib/roles';
import { TruckPhaseBadge } from '../../trucks/components/TruckPhaseBadge';
import type { TruckPhase } from '../../trucks/lastActivity';
import { DEFAULT_FULL_PERCENT } from '../../../lib/constants';
import type { Photo } from '../../../types/domain';

export function HaulTicketDetailPage() {
  const { ticketId = '' } = useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const canReview = Boolean(user && hasPermission(user.role, 'review:act'));
  const canAmendLoad = Boolean(user && hasPermission(user.role, 'tickets:createLoad'));
  const canAmendMeasure = Boolean(user && hasPermission(user.role, 'tickets:createMeasure'));
  const canAmendDisposal = Boolean(user && hasPermission(user.role, 'tickets:createDisposal'));

  const [amending, setAmending] = useState<'load' | 'measure' | 'disposal' | null>(null);
  const [amendFullPercent, setAmendFullPercent] = useState<number>(DEFAULT_FULL_PERCENT);

  const {
    data: ticket,
    isLoading,
    isError: ticketError,
    error: ticketErrorObj,
    refetch: refetchTicket,
  } = useQuery({
    queryKey: queryKeys.haulTicket(ticketId),
    queryFn: () => getHaulTicket(ticketId),
  });
  const { data: debrisTypes = [] } = useQuery({ queryKey: queryKeys.debrisTypes, queryFn: getDebrisTypes });
  const { data: sites = [] } = useQuery({ queryKey: queryKeys.sites, queryFn: getSites });
  const { data: truck } = useQuery({
    queryKey: queryKeys.truck(ticket?.loadSection?.truckId ?? ''),
    queryFn: () => getTruck(ticket!.loadSection!.truckId),
    enabled: Boolean(ticket?.loadSection?.truckId),
  });
  const { data: history = [] } = useQuery({
    queryKey: queryKeys.reviewHistory(ticketId),
    queryFn: () => getReviewHistory(ticketId),
  });

  const invalidateTicket = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.haulTicket(ticketId) });
    queryClient.invalidateQueries({ queryKey: queryKeys.haulTickets });
  };

  const amendLoadMutation = useMutation({
    mutationFn: (vars: { photos: Photo[]; signature: string }) =>
      amendLoadSection(ticketId, {
        monitor: user?.name ?? 'Unknown',
        truckId: ticket!.loadSection!.truckId,
        debrisTypeId: ticket!.loadSection!.debrisTypeId,
        location: ticket!.loadSection!.location,
        photos: vars.photos,
        signature: vars.signature,
      }),
    onSuccess: () => {
      invalidateTicket();
      setAmending(null);
    },
  });

  const amendMeasureMutation = useMutation({
    mutationFn: (vars: { photos: Photo[]; signature: string }) =>
      amendMeasureSection(ticketId, {
        monitor: user?.name ?? 'Unknown',
        fullPercent: amendFullPercent,
        location: ticket!.measureSection!.location,
        dumpSiteId: ticket!.measureSection!.dumpSiteId,
        photos: vars.photos,
        signature: vars.signature,
      }),
    onSuccess: () => {
      invalidateTicket();
      setAmending(null);
    },
  });

  const amendDisposalMutation = useMutation({
    mutationFn: (vars: { photos: Photo[]; signature: string }) =>
      amendDisposalSection(ticketId, {
        monitor: user?.name ?? 'Unknown',
        photos: vars.photos,
        signature: vars.signature,
      }),
    onSuccess: () => {
      invalidateTicket();
      setAmending(null);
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

  const debrisTypeName = ticket.loadSection
    ? debrisTypes.find((d) => d.id === ticket.loadSection?.debrisTypeId)?.name
    : undefined;

  const scanEvents: { phase: TruckPhase; timestamp: string; monitor: string }[] = [
    ticket.loadSection && {
      phase: 'Load' as const,
      timestamp: ticket.loadSection.timestamp,
      monitor: ticket.loadSection.monitor,
    },
    ticket.measureSection && {
      phase: 'Measure' as const,
      timestamp: ticket.measureSection.timestamp,
      monitor: ticket.measureSection.monitor,
    },
    ticket.disposalSection && {
      phase: 'Disposal' as const,
      timestamp: ticket.disposalSection.timestamp,
      monitor: ticket.disposalSection.monitor,
    },
  ].filter((event): event is { phase: TruckPhase; timestamp: string; monitor: string } => Boolean(event));

  const versionsFor = (section: 'load' | 'measure' | 'disposal') =>
    (ticket.previousVersions ?? []).filter((v) => v.section === section);

  return (
    <>
      <PageHeader
        title={`Ticket ${ticket.paperTicketBarcode}`}
        description={
          ticket.computedQuantityCyd !== undefined
            ? `${ticket.computedQuantityCyd} cyd hauled`
            : 'Awaiting completion'
        }
        actions={
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <TicketStatusBadge status={ticket.status} />
            <ReviewStatusChip status={ticket.reviewStatus} />
            <PrintButton />
          </Stack>
        }
      />
      {needsCorrection && (
        <Card sx={{ mb: 2, borderColor: 'warning.main' }} variant="outlined">
          <CardContent>
            <Typography variant="body2">
              A manager requested a correction on this ticket:{' '}
              <em>{latestReviewEntry?.note ?? 'no note provided'}</em>. Whoever recorded the affected
              section can amend it below — the original stays on file as a previous version.
            </Typography>
          </CardContent>
        </Card>
      )}
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Stack spacing={2}>
            <Card>
              <CardContent>
                <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                    1. Load — Roadside
                  </Typography>
                  {ticket.loadSection && needsCorrection && canAmendLoad && (
                    <Button size="small" onClick={() => setAmending('load')}>
                      Amend
                    </Button>
                  )}
                </Stack>
                {ticket.loadSection ? (
                  <Stack spacing={1.5}>
                    <Stack direction="row" spacing={4} sx={{ flexWrap: 'wrap' }}>
                      <Typography variant="body2">
                        <strong>Truck:</strong>{' '}
                        {truck ? (
                          <Link component={RouterLink} to={`/trucks/${truck.id}`}>
                            {truck.barcode}
                          </Link>
                        ) : (
                          ticket.loadSection.truckId
                        )}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Debris type:</strong> {debrisTypeName}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Monitor:</strong> {ticket.loadSection.monitor}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Time:</strong> {new Date(ticket.loadSection.timestamp).toLocaleString()}
                      </Typography>
                    </Stack>
                    <LocationMap location={ticket.loadSection.location} />
                    <PhotoGallery photos={ticket.loadSection.photos} />
                    {versionsFor('load').length > 0 && (
                      <Typography variant="caption" color="text.secondary">
                        {versionsFor('load').length} previous version(s) on file — superseded, not
                        deleted.
                      </Typography>
                    )}
                  </Stack>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    Not yet received — waiting for the roadside monitor's half to sync.
                  </Typography>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                    2. Measure — Dump Site
                  </Typography>
                  {ticket.measureSection && needsCorrection && canAmendMeasure && (
                    <Button
                      size="small"
                      onClick={() => {
                        setAmendFullPercent(ticket.measureSection?.fullPercent ?? DEFAULT_FULL_PERCENT);
                        setAmending('measure');
                      }}
                    >
                      Amend
                    </Button>
                  )}
                </Stack>
                {ticket.measureSection ? (
                  <Stack spacing={1.5}>
                    <Stack direction="row" spacing={4} sx={{ flexWrap: 'wrap' }}>
                      <Typography variant="body2">
                        <strong>Truck:</strong>{' '}
                        {truck ? (
                          <Link component={RouterLink} to={`/trucks/${truck.id}`}>
                            {truck.barcode}
                          </Link>
                        ) : (
                          (ticket.loadSection?.truckId ?? '—')
                        )}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Full:</strong> {ticket.measureSection.fullPercent}%
                      </Typography>
                      <Typography variant="body2">
                        <strong>Dump site:</strong>{' '}
                        {sites.find((s) => s.id === ticket.measureSection?.dumpSiteId)?.name ?? '—'}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Monitor:</strong> {ticket.measureSection.monitor}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Time:</strong>{' '}
                        {new Date(ticket.measureSection.timestamp).toLocaleString()}
                      </Typography>
                    </Stack>
                    {ticket.measureSection.location && (
                      <LocationMap location={ticket.measureSection.location} />
                    )}
                    <PhotoGallery photos={ticket.measureSection.photos} />
                    {versionsFor('measure').length > 0 && (
                      <Typography variant="caption" color="text.secondary">
                        {versionsFor('measure').length} previous version(s) on file — superseded,
                        not deleted.
                      </Typography>
                    )}
                  </Stack>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    Not yet received — waiting for the tower monitor's half to sync.
                  </Typography>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                    3. Disposal — Leaving the Dump Site
                  </Typography>
                  {ticket.disposalSection && needsCorrection && canAmendDisposal && (
                    <Button size="small" onClick={() => setAmending('disposal')}>
                      Amend
                    </Button>
                  )}
                </Stack>
                {ticket.disposalSection ? (
                  <Stack spacing={1.5}>
                    <Stack direction="row" spacing={4} sx={{ flexWrap: 'wrap' }}>
                      <Typography variant="body2">
                        <strong>Monitor:</strong> {ticket.disposalSection.monitor}
                      </Typography>
                      <Typography variant="body2">
                        <strong>Time:</strong>{' '}
                        {new Date(ticket.disposalSection.timestamp).toLocaleString()}
                      </Typography>
                    </Stack>
                    <PhotoGallery photos={ticket.disposalSection.photos} />
                    {versionsFor('disposal').length > 0 && (
                      <Typography variant="caption" color="text.secondary">
                        {versionsFor('disposal').length} previous version(s) on file — superseded,
                        not deleted.
                      </Typography>
                    )}
                  </Stack>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    Truck has not yet left the dump site empty.
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Stack spacing={2}>
            <Card>
              <CardContent sx={{ display: 'flex', justifyContent: 'center' }}>
                <QrCodeDisplay value={ticket.paperTicketBarcode} label="Scan at Measure/Disposal" />
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                  Scan Timeline
                </Typography>
                {scanEvents.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    No scans received yet.
                  </Typography>
                ) : (
                  <Stack spacing={1.5}>
                    {scanEvents.map((event) => (
                      <Stack key={event.phase} direction="row" spacing={1.5} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                        <TruckPhaseBadge phase={event.phase} />
                        <Typography variant="body2" color="text.secondary">
                          {new Date(event.timestamp).toLocaleString()}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          — {event.monitor}
                        </Typography>
                      </Stack>
                    ))}
                  </Stack>
                )}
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
                    <ApprovalActionBar recordId={ticket.id} recordType="HaulTicket" />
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

      {ticket.loadSection && (
        <AmendSectionDialog
          open={amending === 'load'}
          title="Amend Load Section"
          initialPhotos={ticket.loadSection.photos}
          submitting={amendLoadMutation.isPending}
          error={amendLoadMutation.error}
          onClose={() => setAmending(null)}
          onSubmit={(photos, signature) => amendLoadMutation.mutate({ photos, signature })}
        />
      )}
      {ticket.measureSection && (
        <AmendSectionDialog
          open={amending === 'measure'}
          title="Amend Measure Section"
          initialPhotos={ticket.measureSection.photos}
          submitting={amendMeasureMutation.isPending}
          error={amendMeasureMutation.error}
          onClose={() => setAmending(null)}
          onSubmit={(photos, signature) => amendMeasureMutation.mutate({ photos, signature })}
          extraFields={
            <Stack spacing={0.5}>
              <Typography variant="body2">How full is the truck? {amendFullPercent}%</Typography>
              <Slider
                value={amendFullPercent}
                onChange={(_e, value) => setAmendFullPercent(value as number)}
                min={0}
                max={100}
                step={5}
                marks
                valueLabelDisplay="auto"
              />
            </Stack>
          }
        />
      )}
      {ticket.disposalSection && (
        <AmendSectionDialog
          open={amending === 'disposal'}
          title="Amend Disposal Section"
          initialPhotos={ticket.disposalSection.photos}
          submitting={amendDisposalMutation.isPending}
          error={amendDisposalMutation.error}
          onClose={() => setAmending(null)}
          onSubmit={(photos, signature) => amendDisposalMutation.mutate({ photos, signature })}
        />
      )}
    </>
  );
}
