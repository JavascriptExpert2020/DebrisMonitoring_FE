import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { GridColDef } from '@mui/x-data-grid';
import { PageHeader } from '../../../components/PageHeader';
import { DataTable } from '../../../components/DataTable';
import { EmptyState } from '../../../components/EmptyState';
import { ErrorAlert } from '../../../components/ErrorAlert';
import { QueryErrorState } from '../../../components/QueryErrorState';
import { queryKeys } from '../../../lib/queryKeys';
import { createDebrisType, getDebrisTypes, getProjects } from '../api';
import { DEBRIS_CATEGORIES } from '../../../lib/constants';
import { useAuth } from '../../../auth/AuthContext';
import { hasPermission } from '../../../lib/roles';

const debrisTypeSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  category: z.enum(DEBRIS_CATEGORIES),
  unit: z.enum(['cubic yard', 'tree', 'linear foot']),
  unitRate: z.coerce.number().positive('Rate must be greater than 0'),
});

type DebrisTypeFormValues = z.infer<typeof debrisTypeSchema>;

export function DebrisTypesPage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const canEdit = Boolean(user && hasPermission(user.role, 'setup:edit'));
  const [dialogOpen, setDialogOpen] = useState(false);
  const [projectId, setProjectId] = useState('');

  const { data: projects = [] } = useQuery({ queryKey: queryKeys.projects, queryFn: getProjects });
  const {
    data: debrisTypes = [],
    isLoading,
    isError: debrisTypesError,
    error: debrisTypesErrorObj,
    refetch: refetchDebrisTypes,
  } = useQuery({
    queryKey: queryKeys.debrisTypes,
    queryFn: getDebrisTypes,
  });

  useEffect(() => {
    if (!projectId && projects.length > 0) setProjectId(projects[0].id);
  }, [projectId, projects]);

  const visibleDebrisTypes = debrisTypes.filter((d) => d.projectId === projectId);

  const { control, handleSubmit, reset } = useForm<
    z.input<typeof debrisTypeSchema>,
    unknown,
    DebrisTypeFormValues
  >({
    resolver: zodResolver(debrisTypeSchema),
    defaultValues: { name: '', category: 'Vegetative', unit: 'cubic yard', unitRate: 0 },
  });

  const createMutation = useMutation({
    mutationFn: (values: DebrisTypeFormValues) => createDebrisType({ ...values, projectId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.debrisTypes });
      setDialogOpen(false);
      reset();
    },
  });

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Debris Type', flex: 1, minWidth: 200 },
    { field: 'category', headerName: 'Category', flex: 1, minWidth: 180 },
    { field: 'unit', headerName: 'Unit', width: 120 },
    {
      field: 'unitRate',
      headerName: 'Rate',
      width: 140,
      valueFormatter: (value: number) => `$${value.toFixed(2)}`,
    },
  ];

  return (
    <>
      <PageHeader
        title="Debris Types & Pricing"
        description="The reference table every invoice is built from — priced per project, since the same debris category can pay a different rate on a different contract."
        actions={
          <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
            <TextField
              select
              size="small"
              label="Project"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              sx={{ minWidth: 260 }}
            >
              {projects.map((p) => (
                <MenuItem key={p.id} value={p.id}>
                  {p.name}
                </MenuItem>
              ))}
            </TextField>
            {canEdit && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                disabled={!projectId}
                onClick={() => setDialogOpen(true)}
              >
                New Debris Type
              </Button>
            )}
          </Stack>
        }
      />
      {debrisTypesError ? (
        <QueryErrorState error={debrisTypesErrorObj} onRetry={() => refetchDebrisTypes()} />
      ) : !isLoading && projectId && visibleDebrisTypes.length === 0 ? (
        <EmptyState
          title="No debris types priced yet"
          description="Add the debris types this project pays for and the rate for each."
        />
      ) : (
        <DataTable rows={visibleDebrisTypes} columns={columns} loading={isLoading} />
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>New Debris Type — {projects.find((p) => p.id === projectId)?.name}</DialogTitle>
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
                    label="Name"
                    fullWidth
                    error={Boolean(fieldState.error)}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
              <Controller
                name="category"
                control={control}
                render={({ field }) => (
                  <TextField {...field} select label="Category" fullWidth>
                    {DEBRIS_CATEGORIES.map((c) => (
                      <MenuItem key={c} value={c}>
                        {c}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
              <Controller
                name="unit"
                control={control}
                render={({ field }) => (
                  <TextField {...field} select label="Unit" fullWidth>
                    <MenuItem value="cubic yard">Cubic yard</MenuItem>
                    <MenuItem value="tree">Tree</MenuItem>
                    <MenuItem value="linear foot">Linear foot</MenuItem>
                  </TextField>
                )}
              />
              <Controller
                name="unitRate"
                control={control}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    label="Rate ($)"
                    type="number"
                    fullWidth
                    error={Boolean(fieldState.error)}
                    helperText={fieldState.error?.message}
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
