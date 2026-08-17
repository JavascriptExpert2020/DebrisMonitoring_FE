import { useState } from 'react';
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
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { GridColDef } from '@mui/x-data-grid';
import { PageHeader } from '../../../components/PageHeader';
import { DataTable } from '../../../components/DataTable';
import { StatusChip } from '../../../components/StatusChip';
import { LocationPicker } from '../../../components/LocationPicker';
import { ErrorAlert } from '../../../components/ErrorAlert';
import { QueryErrorState } from '../../../components/QueryErrorState';
import { queryKeys } from '../../../lib/queryKeys';
import { createSite, getProjects, getSites } from '../api';
import { useAuth } from '../../../auth/AuthContext';
import { hasPermission } from '../../../lib/roles';
import type { Site } from '../types';

const siteSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  type: z.enum(['WorkZone', 'DumpSite']),
  projectId: z.string().min(1, 'Project is required'),
  address: z.string().min(2, 'Address is required'),
  lat: z.number(),
  lng: z.number(),
});

type SiteFormValues = z.infer<typeof siteSchema>;

const US_CENTER = { lat: 39.8283, lng: -98.5795 };

function getDefaultMapCenter(projectId: string, sites: Site[]) {
  const projectSites = sites.filter((s) => s.projectId === projectId);
  if (projectSites.length === 0) return US_CENTER;
  return {
    lat: projectSites.reduce((sum, s) => sum + s.location.lat, 0) / projectSites.length,
    lng: projectSites.reduce((sum, s) => sum + s.location.lng, 0) / projectSites.length,
  };
}

export function SitesPage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const canEdit = Boolean(user && hasPermission(user.role, 'setup:edit'));
  const [dialogOpen, setDialogOpen] = useState(false);

  const {
    data: sites = [],
    isLoading,
    isError: sitesError,
    error: sitesErrorObj,
    refetch: refetchSites,
  } = useQuery({ queryKey: queryKeys.sites, queryFn: getSites });
  const { data: projects = [] } = useQuery({ queryKey: queryKeys.projects, queryFn: getProjects });

  const { control, handleSubmit, reset, setValue } = useForm<SiteFormValues>({
    resolver: zodResolver(siteSchema),
    defaultValues: { name: '', type: 'WorkZone', projectId: '', address: '', lat: 0, lng: 0 },
  });

  const projectId = useWatch({ control, name: 'projectId' });
  const lat = useWatch({ control, name: 'lat' });
  const lng = useWatch({ control, name: 'lng' });

  const createMutation = useMutation({
    mutationFn: (values: SiteFormValues) =>
      createSite({
        name: values.name,
        type: values.type,
        projectId: values.projectId,
        location: { lat: values.lat, lng: values.lng, address: values.address },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sites });
      setDialogOpen(false);
      reset();
    },
  });

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Site', flex: 1, minWidth: 220 },
    {
      field: 'type',
      headerName: 'Type',
      width: 140,
      renderCell: (params) => (
        <StatusChip
          label={params.value === 'WorkZone' ? 'Work Zone' : 'Dump Site'}
          color={params.value === 'WorkZone' ? 'info' : 'secondary'}
        />
      ),
    },
    {
      field: 'projectId',
      headerName: 'Project',
      flex: 1,
      minWidth: 220,
      valueGetter: (value: string) => projects.find((p) => p.id === value)?.name ?? value,
    },
    {
      field: 'location',
      headerName: 'Address',
      flex: 1.5,
      minWidth: 260,
      valueGetter: (value: { address?: string }) => value?.address ?? '',
    },
  ];

  return (
    <>
      <PageHeader
        title="Sites & Zones"
        description="Work zones (where debris is collected) and dump sites (where it's measured and disposed)."
        actions={
          canEdit && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
              New Site
            </Button>
          )
        }
      />
      {sitesError ? (
        <QueryErrorState error={sitesErrorObj} onRetry={() => refetchSites()} />
      ) : (
        <DataTable rows={sites} columns={columns} loading={isLoading} />
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>New Site</DialogTitle>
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
                    label="Site name"
                    fullWidth
                    error={Boolean(fieldState.error)}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
              <Controller
                name="type"
                control={control}
                render={({ field }) => (
                  <TextField {...field} select label="Type" fullWidth>
                    <MenuItem value="WorkZone">Work Zone</MenuItem>
                    <MenuItem value="DumpSite">Dump Site</MenuItem>
                  </TextField>
                )}
              />
              <Controller
                name="projectId"
                control={control}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    select
                    label="Project"
                    fullWidth
                    error={Boolean(fieldState.error)}
                    helperText={fieldState.error?.message}
                  >
                    {projects.map((p) => (
                      <MenuItem key={p.id} value={p.id}>
                        {p.name}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
              <Controller
                name="address"
                control={control}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    label="Address"
                    fullWidth
                    error={Boolean(fieldState.error)}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
              <LocationPicker
                key={projectId}
                lat={lat}
                lng={lng}
                defaultCenter={getDefaultMapCenter(projectId, sites)}
                onChange={(newLat, newLng) => {
                  setValue('lat', newLat, { shouldValidate: true });
                  setValue('lng', newLng, { shouldValidate: true });
                }}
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
