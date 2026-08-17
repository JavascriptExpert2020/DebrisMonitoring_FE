import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import type { GridColDef } from '@mui/x-data-grid';
import { PageHeader } from '../../../components/PageHeader';
import { DataTable } from '../../../components/DataTable';
import { QueryErrorState } from '../../../components/QueryErrorState';
import { ReviewStatusChip } from '../../../components/ReviewStatusChip';
import { StatusChip } from '../../../components/StatusChip';
import { queryKeys } from '../../../lib/queryKeys';
import { getHtsTickets } from '../api';
import { getProjects } from '../../setup/api';
import type { TicketReviewStatus } from '../../haulTickets/types';
import { useAuth } from '../../../auth/AuthContext';
import { canAccessProject } from '../../../lib/projectScope';

export function HtsTicketsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    data: allTickets = [],
    isLoading,
    isError: ticketsError,
    error: ticketsErrorObj,
    refetch: refetchTickets,
  } = useQuery({
    queryKey: queryKeys.htsTickets,
    queryFn: getHtsTickets,
  });
  const { data: projects = [] } = useQuery({ queryKey: queryKeys.projects, queryFn: getProjects });
  const tickets = user ? allTickets.filter((t) => canAccessProject(user, t.projectId)) : [];

  const columns: GridColDef[] = [
    { field: 'paperTicketBarcode', headerName: 'Ticket #', width: 150 },
    { field: 'type', headerName: 'Type', width: 140, renderCell: (p) => <StatusChip label={p.value} color="secondary" /> },
    {
      field: 'projectId',
      headerName: 'Project',
      flex: 1,
      minWidth: 220,
      valueGetter: (value: string) => projects.find((p) => p.id === value)?.name ?? value,
    },
    { field: 'sizeBracket', headerName: 'Size', width: 110 },
    {
      field: 'reviewStatus',
      headerName: 'Review',
      width: 130,
      renderCell: (params) => <ReviewStatusChip status={params.value as TicketReviewStatus} />,
    },
  ];

  return (
    <>
      <PageHeader
        title="HTS Tickets"
        description="Hazardous trees, limbs, and stumps — documented before a crew cuts, so the claim can prove the danger was real."
      />
      {ticketsError ? (
        <QueryErrorState error={ticketsErrorObj} onRetry={() => refetchTickets()} />
      ) : (
        <DataTable
          rows={tickets}
          columns={columns}
          loading={isLoading}
          getRowId={(row) => row.id}
          onRowClick={(params) => navigate(`/hts-tickets/${params.id}`)}
          sx={{ cursor: 'pointer' }}
        />
      )}
    </>
  );
}
