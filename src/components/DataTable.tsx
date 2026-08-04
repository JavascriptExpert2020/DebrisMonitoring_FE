import { DataGrid, type DataGridProps } from '@mui/x-data-grid';
import { Box } from '@mui/material';

export function DataTable(props: DataGridProps) {
  return (
    <Box sx={{ bgcolor: 'background.paper', borderRadius: 1 }}>
      <DataGrid
        autoHeight
        density="comfortable"
        disableRowSelectionOnClick
        pageSizeOptions={[10, 25, 50]}
        initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
        {...props}
      />
    </Box>
  );
}
