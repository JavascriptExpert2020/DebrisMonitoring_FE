import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, Grid, Stack, Typography } from '@mui/material';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import ParkOutlinedIcon from '@mui/icons-material/ParkOutlined';
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined';
import RuleOutlinedIcon from '@mui/icons-material/RuleOutlined';
import { PageHeader } from '../../../components/PageHeader';
import { QueryErrorState } from '../../../components/QueryErrorState';
import { queryKeys } from '../../../lib/queryKeys';
import { getDashboardSummary } from '../api';
import { DashboardMap } from '../components/DashboardMap';
import { useAuth } from '../../../auth/AuthContext';
import { projectScopeKey } from '../../../lib/projectScope';

const TILES = [
  {
    key: 'certifiedTrucks' as const,
    label: 'Certified Trucks',
    icon: <LocalShippingOutlinedIcon fontSize="large" color="primary" />,
    path: '/trucks',
  },
  {
    key: 'haulTicketsInProgress' as const,
    label: 'Haul Tickets In Progress',
    icon: <ReceiptLongOutlinedIcon fontSize="large" color="primary" />,
    path: '/haul-tickets',
  },
  {
    key: 'htsTicketsLogged' as const,
    label: 'HTS Tickets Logged',
    icon: <ParkOutlinedIcon fontSize="large" color="primary" />,
    path: '/hts-tickets',
  },
  {
    key: 'pendingReview' as const,
    label: 'Pending Review',
    icon: <FactCheckOutlinedIcon fontSize="large" color="primary" />,
    path: '/review',
  },
  {
    key: 'openReconciliation' as const,
    label: 'Open Reconciliation',
    icon: <RuleOutlinedIcon fontSize="large" color="error" />,
    path: '/reconciliation',
  },
];

export function DashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    data: summary,
    isLoading,
    isError: summaryError,
    error: summaryErrorObj,
    refetch: refetchSummary,
  } = useQuery({
    queryKey: queryKeys.dashboardSummary(projectScopeKey(user)),
    queryFn: getDashboardSummary,
  });

  return (
    <>
      <PageHeader
        title="Operations Dashboard"
        description="Live counts across every project — where the work stands right now."
      />
      {summaryError && <QueryErrorState error={summaryErrorObj} onRetry={() => refetchSummary()} />}
      <Grid container spacing={2}>
        {TILES.map((tile) => (
          <Grid key={tile.key} size={{ xs: 12, sm: 6, md: 4 }}>
            <Card
              onClick={() => navigate(tile.path)}
              sx={{ cursor: 'pointer', '&:hover': { borderColor: 'primary.main' } }}
            >
              <CardContent>
                <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                  {tile.icon}
                  <Stack>
                    <Typography variant="h4" sx={{ fontWeight: 700 }}>
                      {isLoading || !summary ? '—' : summary[tile.key]}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {tile.label}
                    </Typography>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Typography variant="subtitle2" sx={{ mt: 3, mb: 1, fontWeight: 600 }}>
        Field Activity Map
      </Typography>
      <DashboardMap />
    </>
  );
}
