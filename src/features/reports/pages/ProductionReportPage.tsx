import { useQuery } from '@tanstack/react-query';
import { Button, Card, CardContent, Grid, Stack, Typography } from '@mui/material';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import type { GridColDef } from '@mui/x-data-grid';
import { PageHeader } from '../../../components/PageHeader';
import { DataTable } from '../../../components/DataTable';
import { PrintButton } from '../../../components/PrintButton';
import { QueryErrorState } from '../../../components/QueryErrorState';
import { queryKeys } from '../../../lib/queryKeys';
import { getProductionReport } from '../api';
import { useAuth } from '../../../auth/AuthContext';
import { projectScopeKey } from '../../../lib/projectScope';
import { downloadCsv } from '../../../lib/csvExport';

function StatTile({ label, value }: { label: string; value: string | number }) {
  return (
    <Card variant="outlined" sx={{ height: '100%' }}>
      <CardContent>
        <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
          {label}
        </Typography>
        <Typography variant="h4" sx={{ fontWeight: 700, mt: 0.5 }}>
          {value}
        </Typography>
      </CardContent>
    </Card>
  );
}

export function ProductionReportPage() {
  const { user } = useAuth();
  const {
    data: report,
    isLoading,
    isError: reportError,
    error: reportErrorObj,
    refetch: refetchReport,
  } = useQuery({
    queryKey: queryKeys.productionReport(projectScopeKey(user)),
    queryFn: getProductionReport,
  });

  const byDebrisTypeColumns: GridColDef[] = [
    { field: 'debrisTypeName', headerName: 'Debris Type', flex: 1, minWidth: 220 },
    { field: 'loadCount', headerName: 'Loads', width: 120 },
    {
      field: 'totalQuantityCyd',
      headerName: 'Total Quantity',
      width: 160,
      valueFormatter: (value: number) => `${value.toFixed(1)} cyd`,
    },
  ];

  const byDayColumns: GridColDef[] = [
    {
      field: 'date',
      headerName: 'Day',
      flex: 1,
      minWidth: 160,
      valueFormatter: (value: string) => new Date(value).toLocaleDateString(),
    },
    { field: 'loadCount', headerName: 'Loads', width: 120 },
    {
      field: 'totalQuantityCyd',
      headerName: 'Total Quantity',
      width: 160,
      valueFormatter: (value: number) => `${value.toFixed(1)} cyd`,
    },
  ];

  if (reportError) {
    return <QueryErrorState error={reportErrorObj} onRetry={() => refetchReport()} />;
  }

  return (
    <>
      <PageHeader
        title="Production Report"
        description="Loads and cubic yards by debris type, active trucks and monitors, and daily totals."
        actions={<PrintButton />}
      />
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 6, md: 3 }}>
          <StatTile label="Active Trucks" value={report?.activeTrucks.length ?? 0} />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <StatTile label="Active Monitors" value={report?.activeMonitors.length ?? 0} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card variant="outlined" sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
                Monitors on this project
              </Typography>
              <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', mt: 0.5 }}>
                {report?.activeMonitors.length ? (
                  report.activeMonitors.map((name) => (
                    <Typography key={name} variant="body2">
                      {name}
                      {name !== report.activeMonitors[report.activeMonitors.length - 1] ? ',' : ''}
                    </Typography>
                  ))
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    None yet
                  </Typography>
                )}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
          By debris type
        </Typography>
        <Button
          className="no-print"
          size="small"
          startIcon={<FileDownloadOutlinedIcon />}
          disabled={!report?.byDebrisType.length}
          onClick={() => downloadCsv('production-by-debris-type.csv', report?.byDebrisType ?? [])}
        >
          Export CSV
        </Button>
      </Stack>
      <DataTable
        rows={report?.byDebrisType ?? []}
        columns={byDebrisTypeColumns}
        loading={isLoading}
        getRowId={(row) => row.debrisTypeId}
        hideFooterPagination
        initialState={{ pagination: { paginationModel: { pageSize: 100 } } }}
        sx={{ mb: 3 }}
      />

      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
          Daily totals
        </Typography>
        <Button
          className="no-print"
          size="small"
          startIcon={<FileDownloadOutlinedIcon />}
          disabled={!report?.byDay.length}
          onClick={() => downloadCsv('production-by-day.csv', report?.byDay ?? [])}
        >
          Export CSV
        </Button>
      </Stack>
      <DataTable
        rows={report?.byDay ?? []}
        columns={byDayColumns}
        loading={isLoading}
        getRowId={(row) => row.date}
        hideFooterPagination
        initialState={{ pagination: { paginationModel: { pageSize: 100 } } }}
      />
    </>
  );
}
