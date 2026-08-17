import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import type { GridColDef } from '@mui/x-data-grid';
import { PageHeader } from '../../../components/PageHeader';
import { DataTable } from '../../../components/DataTable';
import { QueryErrorState } from '../../../components/QueryErrorState';
import { ReviewStatusChip } from '../../../components/ReviewStatusChip';
import { queryKeys } from '../../../lib/queryKeys';
import { getHaulTickets } from '../api';
import { getProjects } from '../../setup/api';
import { TicketStatusBadge } from '../components/TicketStatusBadge';
import type { TicketReviewStatus } from '../types';
import type { HaulTicketStatus } from '../../../types/domain';
import { useAuth } from '../../../auth/AuthContext';
import { canAccessProject } from '../../../lib/projectScope';

export function HaulTicketsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    data: allTickets = [],
    isLoading,
    isError: ticketsError,
    error: ticketsErrorObj,
    refetch: refetchTickets,
  } = useQuery({
    queryKey: queryKeys.haulTickets,
    queryFn: getHaulTickets,
  });
  const { data: projects = [] } = useQuery({ queryKey: queryKeys.projects, queryFn: getProjects });
  const tickets = user ? allTickets.filter((t) => canAccessProject(user, t.projectId)) : [];

  const columns: GridColDef[] = [
    { field: 'paperTicketBarcode', headerName: 'Ticket #', width: 150 },
    {
      field: 'projectId',
      headerName: 'Project',
      flex: 1,
      minWidth: 220,
      valueGetter: (value: string) => projects.find((p) => p.id === value)?.name ?? value,
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 190,
      renderCell: (params) => <TicketStatusBadge status={params.value as HaulTicketStatus} />,
    },
    {
      field: 'reviewStatus',
      headerName: 'Review',
      width: 130,
      renderCell: (params) => <ReviewStatusChip status={params.value as TicketReviewStatus} />,
    },
    {
      field: 'computedQuantityCyd',
      headerName: 'Quantity',
      width: 120,
      valueFormatter: (value?: number) => (value !== undefined ? `${value} cyd` : '—'),
    },
  ];

  return (
    <>
      <PageHeader
        title="Haul Tickets"
        description="Every truckload — roadside load, dump-site measure, and disposal, joined into one record."
      />
      {ticketsError ? (
        <QueryErrorState error={ticketsErrorObj} onRetry={() => refetchTickets()} />
      ) : (
        <DataTable
          rows={tickets}
          columns={columns}
          loading={isLoading}
          getRowId={(row) => row.id}
          onRowClick={(params) => navigate(`/haul-tickets/${params.id}`)}
          sx={{ cursor: 'pointer' }}
        />
      )}
    </>
  );
}
