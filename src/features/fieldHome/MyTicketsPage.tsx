import { Link as RouterLink } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, Link, Stack, Typography } from '@mui/material';
import { PageHeader } from '../../components/PageHeader';
import { EmptyState } from '../../components/EmptyState';
import { QueryErrorState } from '../../components/QueryErrorState';
import { StatusChip } from '../../components/StatusChip';
import { queryKeys } from '../../lib/queryKeys';
import { useAuth } from '../../auth/AuthContext';
import { getHaulTickets } from '../haulTickets/api';
import { getHtsTickets } from '../htsTickets/api';
import { getTrucks } from '../trucks/api';

function isToday(isoTimestamp: string) {
  return isoTimestamp.slice(0, 10) === new Date().toISOString().slice(0, 10);
}

export function MyTicketsPage() {
  const { user } = useAuth();

  const {
    data: haulTickets = [],
    isLoading: haulLoading,
    isError: haulError,
    error: haulErrorObj,
    refetch: refetchHaul,
  } = useQuery({
    queryKey: queryKeys.haulTickets,
    queryFn: getHaulTickets,
    enabled: user?.role === 'FieldMonitor' || user?.role === 'TowerMonitor',
  });
  const {
    data: htsTickets = [],
    isLoading: htsLoading,
    isError: htsError,
    error: htsErrorObj,
    refetch: refetchHts,
  } = useQuery({
    queryKey: queryKeys.htsTickets,
    queryFn: getHtsTickets,
    enabled: user?.role === 'HtsMonitor',
  });
  const {
    data: trucks = [],
    isLoading: trucksLoading,
    isError: trucksError,
    error: trucksErrorObj,
    refetch: refetchTrucks,
  } = useQuery({
    queryKey: queryKeys.trucks,
    queryFn: getTrucks,
    enabled: user?.role === 'TruckCertifier',
  });

  if (!user) return null;

  if (haulError || htsError || trucksError) {
    return (
      <QueryErrorState
        error={haulErrorObj ?? htsErrorObj ?? trucksErrorObj}
        onRetry={() => {
          void refetchHaul();
          void refetchHts();
          void refetchTrucks();
        }}
      />
    );
  }

  if (user.role === 'FieldMonitor') {
    const mine = haulTickets
      .filter((t) => t.loadSection?.monitor === user.name)
      .sort((a, b) => (b.loadSection?.timestamp ?? '').localeCompare(a.loadSection?.timestamp ?? ''));
    return (
      <Stack spacing={2}>
        <PageHeader title="My Loads" description="Every load ticket you've started, most recent first." />
        {!haulLoading && mine.length === 0 ? (
          <EmptyState title="No loads yet" description="Tickets you start will show up here." />
        ) : (
          mine.map((t) => (
            <Card key={t.id} variant="outlined">
              <CardContent>
                <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                  <Link component={RouterLink} to={`/haul-tickets/${t.id}`} variant="subtitle2">
                    {t.paperTicketBarcode}
                  </Link>
                  <StatusChip label={t.status} color="info" />
                </Stack>
                <Typography variant="caption" color="text.secondary">
                  {t.loadSection && new Date(t.loadSection.timestamp).toLocaleString()}
                </Typography>
              </CardContent>
            </Card>
          ))
        )}
      </Stack>
    );
  }

  if (user.role === 'TowerMonitor') {
    const mine = haulTickets
      .filter((t) => t.measureSection?.monitor === user.name || t.disposalSection?.monitor === user.name)
      .sort((a, b) => {
        const aTime = a.disposalSection?.timestamp ?? a.measureSection?.timestamp ?? '';
        const bTime = b.disposalSection?.timestamp ?? b.measureSection?.timestamp ?? '';
        return bTime.localeCompare(aTime);
      });
    return (
      <Stack spacing={2}>
        <PageHeader
          title="My Measures & Disposals"
          description="Every ticket you've measured or closed out, most recent first."
        />
        {!haulLoading && mine.length === 0 ? (
          <EmptyState title="Nothing yet" description="Tickets you measure or dispose will show up here." />
        ) : (
          mine.map((t) => (
            <Card key={t.id} variant="outlined">
              <CardContent>
                <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                  <Link component={RouterLink} to={`/haul-tickets/${t.id}`} variant="subtitle2">
                    {t.paperTicketBarcode}
                  </Link>
                  <StatusChip label={t.status} color="info" />
                </Stack>
                <Typography variant="caption" color="text.secondary">
                  {t.measureSection && `Measured ${new Date(t.measureSection.timestamp).toLocaleString()}`}
                  {t.disposalSection && ` · Disposed ${new Date(t.disposalSection.timestamp).toLocaleString()}`}
                </Typography>
              </CardContent>
            </Card>
          ))
        )}
      </Stack>
    );
  }

  if (user.role === 'HtsMonitor') {
    const mineToday = htsTickets
      .filter((t) => t.monitor === user.name && isToday(t.timestamp))
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
    return (
      <Stack spacing={2}>
        <PageHeader title="My HTS Tickets Today" description="Hazardous trees, limbs, and stumps you've documented today." />
        {!htsLoading && mineToday.length === 0 ? (
          <EmptyState title="Nothing documented today" description="HTS tickets you create today will show up here." />
        ) : (
          mineToday.map((t) => (
            <Card key={t.id} variant="outlined">
              <CardContent>
                <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                  <Link component={RouterLink} to={`/hts-tickets/${t.id}`} variant="subtitle2">
                    {t.paperTicketBarcode}
                  </Link>
                  <StatusChip label={t.type} color="secondary" />
                </Stack>
                <Typography variant="caption" color="text.secondary">
                  {new Date(t.timestamp).toLocaleString()} — {t.sizeBracket}
                </Typography>
              </CardContent>
            </Card>
          ))
        )}
      </Stack>
    );
  }

  if (user.role === 'TruckCertifier') {
    const mine = trucks
      .filter((t) => t.certifiedBy === user.name)
      .sort((a, b) => b.certifiedAt.localeCompare(a.certifiedAt));
    return (
      <Stack spacing={2}>
        <PageHeader title="My Certified Trucks" description="Every truck you've certified, most recent first." />
        {!trucksLoading && mine.length === 0 ? (
          <EmptyState title="No trucks yet" description="Trucks you certify will show up here." />
        ) : (
          mine.map((t) => (
            <Card key={t.id} variant="outlined">
              <CardContent>
                <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                  <Link component={RouterLink} to={`/trucks/${t.id}`} variant="subtitle2">
                    {t.barcode}
                  </Link>
                  <StatusChip label={`${t.certifiedCapacityCyd} cyd`} color="info" />
                </Stack>
                <Typography variant="caption" color="text.secondary">
                  {t.contractor} — {new Date(t.certifiedAt).toLocaleString()}
                </Typography>
              </CardContent>
            </Card>
          ))
        )}
      </Stack>
    );
  }

  return (
    <Stack spacing={2}>
      <PageHeader
        title="My Tickets"
        description="This view is for field roles. Use the office Trucks, Haul Tickets, and HTS Tickets pages for full visibility."
      />
    </Stack>
  );
}
