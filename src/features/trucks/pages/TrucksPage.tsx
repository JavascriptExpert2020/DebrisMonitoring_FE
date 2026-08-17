import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import type { GridColDef } from '@mui/x-data-grid';
import { PageHeader } from '../../../components/PageHeader';
import { DataTable } from '../../../components/DataTable';
import { QueryErrorState } from '../../../components/QueryErrorState';
import { queryKeys } from '../../../lib/queryKeys';
import { getTrucks } from '../api';
import { getHaulTickets } from '../../haulTickets/api';
import { getTruckLastActivity } from '../lastActivity';
import { TruckPhaseBadge } from '../components/TruckPhaseBadge';
import { useAuth } from '../../../auth/AuthContext';
import { canAccessProject } from '../../../lib/projectScope';

export function TrucksPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    data: allTrucks = [],
    isLoading,
    isError: trucksError,
    error: trucksErrorObj,
    refetch: refetchTrucks,
  } = useQuery({ queryKey: queryKeys.trucks, queryFn: getTrucks });
  const { data: haulTickets = [] } = useQuery({
    queryKey: queryKeys.haulTickets,
    queryFn: getHaulTickets,
  });
  const trucks = user ? allTrucks.filter((t) => canAccessProject(user, t.projectId)) : [];

  const columns: GridColDef[] = [
    { field: 'barcode', headerName: 'Barcode', width: 160 },
    { field: 'contractor', headerName: 'Contractor', flex: 1, minWidth: 220 },
    {
      field: 'certifiedCapacityCyd',
      headerName: 'Certified Capacity',
      width: 170,
      valueFormatter: (value: number) => `${value} cyd`,
    },
    {
      field: 'lastActivity',
      headerName: 'Last Scanned At',
      width: 190,
      renderCell: (params) => {
        const activity = getTruckLastActivity(params.row.id, haulTickets);
        return activity ? <TruckPhaseBadge phase={activity.phase} /> : '—';
      },
    },
    {
      field: 'reductions',
      headerName: 'Reductions',
      flex: 1,
      minWidth: 200,
      valueGetter: (value: { reason: string; percent: number }[]) =>
        value.length ? value.map((r) => `${r.reason} (-${r.percent}%)`).join(', ') : '—',
    },
    {
      field: 'certifiedAt',
      headerName: 'Certified',
      width: 130,
      valueFormatter: (value: string) => new Date(value).toLocaleDateString(),
    },
  ];

  return (
    <>
      <PageHeader
        title="Trucks"
        description="Every certified truck — the capacity here is the number every one of its loads is measured against."
      />
      {trucksError ? (
        <QueryErrorState error={trucksErrorObj} onRetry={() => refetchTrucks()} />
      ) : (
        <DataTable
          rows={trucks}
          columns={columns}
          loading={isLoading}
          onRowClick={(params) => navigate(`/trucks/${params.id}`)}
          sx={{ cursor: 'pointer' }}
        />
      )}
    </>
  );
}
