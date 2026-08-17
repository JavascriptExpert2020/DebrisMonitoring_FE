import { useQuery } from '@tanstack/react-query';
import { Button, Stack } from '@mui/material';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import type { GridColDef } from '@mui/x-data-grid';
import { PageHeader } from '../../../components/PageHeader';
import { DataTable } from '../../../components/DataTable';
import { PrintButton } from '../../../components/PrintButton';
import { QueryErrorState } from '../../../components/QueryErrorState';
import { queryKeys } from '../../../lib/queryKeys';
import { getInvoiceReport } from '../api';
import { useAuth } from '../../../auth/AuthContext';
import { projectScopeKey } from '../../../lib/projectScope';
import { downloadCsv } from '../../../lib/csvExport';

export function InvoiceReportPage() {
  const { user } = useAuth();
  const {
    data: rows = [],
    isLoading,
    isError: rowsError,
    error: rowsErrorObj,
    refetch: refetchRows,
  } = useQuery({
    queryKey: queryKeys.invoiceReport(projectScopeKey(user)),
    queryFn: getInvoiceReport,
  });

  if (rowsError) {
    return <QueryErrorState error={rowsErrorObj} onRetry={() => refetchRows()} />;
  }

  const columns: GridColDef[] = [
    { field: 'contractor', headerName: 'Contractor', flex: 1, minWidth: 220 },
    { field: 'debrisTypeName', headerName: 'Debris Type', flex: 1, minWidth: 200 },
    {
      field: 'quantity',
      headerName: 'Quantity',
      width: 130,
      valueFormatter: (value: number) => value.toFixed(1),
    },
    {
      field: 'unitRate',
      headerName: 'Rate',
      width: 110,
      valueFormatter: (value: number) => `$${value.toFixed(2)}`,
    },
    {
      field: 'total',
      headerName: 'Total',
      width: 140,
      valueFormatter: (value: number) => `$${value.toFixed(2)}`,
    },
  ];

  return (
    <>
      <PageHeader
        title="Invoice Figures"
        description="Quantities multiplied by the agreed rates, broken down by contractor and debris type."
        actions={
          <Stack direction="row" spacing={1}>
            <Button
              className="no-print"
              size="small"
              startIcon={<FileDownloadOutlinedIcon />}
              disabled={!rows.length}
              onClick={() => downloadCsv('invoice-figures.csv', rows)}
            >
              Export CSV
            </Button>
            <PrintButton />
          </Stack>
        }
      />
      <DataTable
        rows={rows.map((r, i) => ({ id: i, ...r }))}
        columns={columns}
        loading={isLoading}
        hideFooterPagination
        initialState={{ pagination: { paginationModel: { pageSize: 100 } } }}
      />
    </>
  );
}
