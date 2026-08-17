import { Link as RouterLink, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, Divider, Grid, Link, Stack, Typography } from '@mui/material';
import { PageHeader } from '../../../components/PageHeader';
import { EmptyState } from '../../../components/EmptyState';
import { QueryErrorState } from '../../../components/QueryErrorState';
import { PhotoGallery } from '../../../components/PhotoGallery';
import { QrCodeDisplay } from '../../../components/QrCodeDisplay';
import { PrintButton } from '../../../components/PrintButton';
import { queryKeys } from '../../../lib/queryKeys';
import { getTruck } from '../api';
import { getHaulTickets } from '../../haulTickets/api';
import { getTruckScanHistory } from '../lastActivity';
import { TruckPhaseBadge } from '../components/TruckPhaseBadge';
import { LocationMap } from '../../haulTickets/components/LocationMap';

export function TruckDetailPage() {
  const { truckId = '' } = useParams();
  const {
    data: truck,
    isLoading,
    isError: truckError,
    error: truckErrorObj,
    refetch: refetchTruck,
  } = useQuery({
    queryKey: queryKeys.truck(truckId),
    queryFn: () => getTruck(truckId),
  });
  const { data: haulTickets = [] } = useQuery({
    queryKey: queryKeys.haulTickets,
    queryFn: getHaulTickets,
  });

  if (isLoading) return null;
  if (truckError) {
    return <QueryErrorState error={truckErrorObj} onRetry={() => refetchTruck()} />;
  }
  if (!truck) {
    return <EmptyState title="Truck not found" description="It may not have been certified yet." />;
  }

  const scanHistory = getTruckScanHistory(truck.id, haulTickets);

  return (
    <>
      <PageHeader title={truck.barcode} description={truck.contractor} actions={<PrintButton />} />
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
            Scan History
          </Typography>
          {scanHistory.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              This truck hasn't been scanned on a haul ticket yet.
            </Typography>
          ) : (
            <Stack divider={<Divider />} spacing={2}>
              {scanHistory.map((event, index) => (
                <Stack key={`${event.haulTicketId}-${event.phase}`} spacing={1.5}>
                  <Stack direction="row" spacing={2} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
                    <TruckPhaseBadge phase={event.phase} />
                    <Typography variant="body2" color="text.secondary">
                      {new Date(event.timestamp).toLocaleString()}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {event.monitor}
                    </Typography>
                    <Link component={RouterLink} to={`/haul-tickets/${event.haulTicketId}`} variant="body2">
                      Ticket {event.paperTicketBarcode}
                    </Link>
                    {index === 0 && (
                      <Typography variant="caption" color="primary.main" sx={{ fontWeight: 600 }}>
                        MOST RECENT
                      </Typography>
                    )}
                  </Stack>
                  {event.location && <LocationMap location={event.location} height={160} />}
                </Stack>
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 5 }}>
          <Card sx={{ mb: 2 }}>
            <CardContent sx={{ display: 'flex', justifyContent: 'center' }}>
              <QrCodeDisplay value={truck.barcode} label={`Scan to identify ${truck.barcode}`} />
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                Certification
              </Typography>
              <Stack spacing={1}>
                <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">
                    Truck type
                  </Typography>
                  <Typography variant="body2">{truck.truckType}</Typography>
                </Stack>
                <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">
                    Bed dimensions
                  </Typography>
                  <Typography variant="body2">
                    {truck.bedLengthFt}′ × {truck.bedWidthFt}′ × {truck.bedDepthFt}′
                    {truck.isIrregularBed ? ' (odd-shaped)' : ''}
                  </Typography>
                </Stack>
                {truck.isIrregularBed && truck.bedShapeNotes && (
                  <Typography variant="caption" color="text.secondary">
                    {truck.bedShapeNotes}
                  </Typography>
                )}
                <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">
                    Certified capacity
                  </Typography>
                  <Typography variant="body2">{truck.certifiedCapacityCyd} cyd</Typography>
                </Stack>
                <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">
                    Certified by
                  </Typography>
                  <Typography variant="body2">{truck.certifiedBy}</Typography>
                </Stack>
                <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                  <Typography variant="body2" color="text.secondary">
                    Certified on
                  </Typography>
                  <Typography variant="body2">
                    {new Date(truck.certifiedAt).toLocaleString()}
                  </Typography>
                </Stack>
                {truck.reductions.map((r) => (
                  <Stack key={r.reason} direction="row" sx={{ justifyContent: 'space-between' }}>
                    <Typography variant="body2" color="text.secondary">
                      Reduction — {r.reason}
                    </Typography>
                    <Typography variant="body2">-{r.percent}%</Typography>
                  </Stack>
                ))}
              </Stack>
            </CardContent>
          </Card>
          {truck.location && (
            <Card sx={{ mt: 2 }}>
              <CardContent>
                <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                  Certification Location
                </Typography>
                <LocationMap location={truck.location} height={160} />
              </CardContent>
            </Card>
          )}
        </Grid>
        <Grid size={{ xs: 12, md: 7 }}>
          <Card>
            <CardContent>
              <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                Certification Photos
              </Typography>
              <PhotoGallery photos={truck.photos} />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </>
  );
}
