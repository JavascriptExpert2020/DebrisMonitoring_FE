import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  Button,
  Card,
  CardContent,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import { PageHeader } from '../../../components/PageHeader';
import { ErrorAlert } from '../../../components/ErrorAlert';
import { queryKeys } from '../../../lib/queryKeys';
import { getProjects } from '../../setup/api';
import { generateReimbursementExport } from '../api';

export function ReimbursementExportPage() {
  const { data: projects = [] } = useQuery({ queryKey: queryKeys.projects, queryFn: getProjects });
  const [projectId, setProjectId] = useState('');

  const generateMutation = useMutation({ mutationFn: generateReimbursementExport });

  const handleDownload = () => {
    const pkg = generateMutation.data;
    if (!pkg) return;
    const blob = new Blob([JSON.stringify(pkg, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `reimbursement-evidence-${pkg.summary.projectId}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <PageHeader
        title="Reimbursement Export"
        description="One package containing the records, truck certifications, locations, photographs, and full history — the complete evidence file."
      />
      <Card sx={{ maxWidth: 480 }}>
        <CardContent>
          <Stack spacing={2}>
            <TextField
              select
              label="Project"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              fullWidth
            >
              {projects.map((p) => (
                <MenuItem key={p.id} value={p.id}>
                  {p.name}
                </MenuItem>
              ))}
            </TextField>
            <Button
              variant="contained"
              disabled={!projectId || generateMutation.isPending}
              onClick={() => generateMutation.mutate(projectId)}
            >
              Generate Export
            </Button>
            <ErrorAlert error={generateMutation.error} />

            {generateMutation.data && (
              <Stack spacing={1} sx={{ pt: 1, borderTop: 1, borderColor: 'divider' }}>
                <Typography variant="body2">
                  Haul tickets: {generateMutation.data.summary.haulTicketCount}
                </Typography>
                <Typography variant="body2">
                  HTS tickets: {generateMutation.data.summary.htsTicketCount}
                </Typography>
                <Typography variant="body2">
                  Truck certifications: {generateMutation.data.summary.truckCertificationCount}
                </Typography>
                <Typography variant="body2">
                  Review history entries: {generateMutation.data.reviewHistory.length}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Generated {new Date(generateMutation.data.summary.generatedAt).toLocaleString()}
                </Typography>
                <Button
                  variant="outlined"
                  startIcon={<DownloadOutlinedIcon />}
                  onClick={handleDownload}
                  sx={{ mt: 1 }}
                >
                  Download Full Evidence Package (JSON)
                </Button>
              </Stack>
            )}
          </Stack>
        </CardContent>
      </Card>
    </>
  );
}
