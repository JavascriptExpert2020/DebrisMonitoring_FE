import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Autocomplete,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { GridColDef } from '@mui/x-data-grid';
import { PageHeader } from '../../../components/PageHeader';
import { DataTable } from '../../../components/DataTable';
import { StatusChip } from '../../../components/StatusChip';
import { ErrorAlert } from '../../../components/ErrorAlert';
import { QueryErrorState } from '../../../components/QueryErrorState';
import { queryKeys } from '../../../lib/queryKeys';
import { createProject, getProjects, getUsers } from '../api';
import { useAuth } from '../../../auth/AuthContext';
import { hasPermission } from '../../../lib/roles';

const projectSchema = z.object({
  name: z.string().min(3, 'Project name is required'),
  region: z.string().min(2, 'Region is required'),
  contractNumber: z.string().min(3, 'Contract number is required'),
  contractor: z.string().min(2, 'Contractor is required'),
  projectManagerIds: z.array(z.string()).min(1, 'Assign at least one project manager'),
});

type ProjectFormValues = z.infer<typeof projectSchema>;

export function ProjectsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const canEdit = Boolean(user && hasPermission(user.role, 'setup:edit'));
  const [dialogOpen, setDialogOpen] = useState(false);

  const {
    data: projects = [],
    isLoading,
    isError: projectsError,
    error: projectsErrorObj,
    refetch: refetchProjects,
  } = useQuery({
    queryKey: queryKeys.projects,
    queryFn: getProjects,
  });
  const { data: users = [] } = useQuery({ queryKey: queryKeys.users, queryFn: getUsers });
  const projectManagers = users.filter((u) => u.role === 'ProjectManager');

  const { control, handleSubmit, reset } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: '',
      region: '',
      contractNumber: '',
      contractor: '',
      projectManagerIds: [],
    },
  });

  const createMutation = useMutation({
    mutationFn: (values: ProjectFormValues) =>
      createProject({
        name: values.name,
        region: values.region,
        status: 'Active',
        projectManagerIds: values.projectManagerIds,
        contracts: [
          {
            id: `contract-${Date.now()}`,
            contractNumber: values.contractNumber,
            contractor: values.contractor,
            awardedAt: new Date().toISOString(),
          },
        ],
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects });
      setDialogOpen(false);
      reset();
    },
  });

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Project', flex: 1.5, minWidth: 220 },
    { field: 'region', headerName: 'Region', flex: 1, minWidth: 160 },
    {
      field: 'status',
      headerName: 'Status',
      width: 130,
      renderCell: (params) => (
        <StatusChip
          label={params.value}
          color={params.value === 'Active' ? 'success' : 'default'}
        />
      ),
    },
    {
      field: 'contracts',
      headerName: 'Contracts',
      width: 120,
      valueGetter: (_value, row) => row.contracts.length,
    },
    {
      field: 'projectManagerIds',
      headerName: 'Project Manager(s)',
      flex: 1,
      minWidth: 200,
      valueGetter: (value: string[]) =>
        value.length
          ? value.map((id) => users.find((u) => u.id === id)?.name ?? id).join(', ')
          : 'Unassigned',
    },
  ];

  return (
    <>
      <PageHeader
        title="Projects"
        description="Missions set up under this account — each one owns its own contracts, sites, and pricing."
        actions={
          canEdit && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
              New Project
            </Button>
          )
        }
      />
      {projectsError ? (
        <QueryErrorState error={projectsErrorObj} onRetry={() => refetchProjects()} />
      ) : (
        <DataTable
          rows={projects}
          columns={columns}
          loading={isLoading}
          onRowClick={(params) => navigate(`/setup/projects/${params.id}`)}
          sx={{ cursor: 'pointer' }}
        />
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>New Project</DialogTitle>
        <form onSubmit={handleSubmit((values) => createMutation.mutate(values))}>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <ErrorAlert error={createMutation.error} />
              <Controller
                name="name"
                control={control}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    label="Project name"
                    fullWidth
                    error={Boolean(fieldState.error)}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
              <Controller
                name="region"
                control={control}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    label="Region"
                    fullWidth
                    error={Boolean(fieldState.error)}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
              <Controller
                name="contractNumber"
                control={control}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    label="Contract number"
                    fullWidth
                    error={Boolean(fieldState.error)}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
              <Controller
                name="contractor"
                control={control}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    label="Contractor"
                    fullWidth
                    error={Boolean(fieldState.error)}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
              <Controller
                name="projectManagerIds"
                control={control}
                render={({ field, fieldState }) => (
                  <Autocomplete
                    multiple
                    options={projectManagers.map((pm) => pm.id)}
                    getOptionLabel={(id) => projectManagers.find((pm) => pm.id === id)?.name ?? id}
                    value={field.value}
                    onChange={(_e, value) => field.onChange(value)}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Project Manager(s)"
                        error={Boolean(fieldState.error)}
                        helperText={
                          fieldState.error?.message ??
                          'Only users with the Project Manager role appear here.'
                        }
                      />
                    )}
                  />
                )}
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={createMutation.isPending}>
              Create
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
}
