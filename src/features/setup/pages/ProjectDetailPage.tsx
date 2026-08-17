import { useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Link,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PageHeader } from '../../../components/PageHeader';
import { StatusChip } from '../../../components/StatusChip';
import { EmptyState } from '../../../components/EmptyState';
import { ErrorAlert } from '../../../components/ErrorAlert';
import { QueryErrorState } from '../../../components/QueryErrorState';
import { queryKeys } from '../../../lib/queryKeys';
import { addContract, getDebrisTypes, getProject, getSites, getUsers } from '../api';
import { useAuth } from '../../../auth/AuthContext';
import { hasPermission } from '../../../lib/roles';
import { getTrucks } from '../../trucks/api';
import { getHaulTickets } from '../../haulTickets/api';
import { getTruckLastActivity } from '../../trucks/lastActivity';
import { TruckPhaseBadge } from '../../trucks/components/TruckPhaseBadge';

const contractSchema = z.object({
  contractNumber: z.string().min(3, 'Contract number is required'),
  contractor: z.string().min(2, 'Contractor is required'),
});

type ContractFormValues = z.infer<typeof contractSchema>;

export function ProjectDetailPage() {
  const { projectId = '' } = useParams();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const canEdit = Boolean(user && hasPermission(user.role, 'setup:edit'));
  const [contractDialogOpen, setContractDialogOpen] = useState(false);

  const {
    data: project,
    isLoading,
    isError: projectError,
    error: projectErrorObj,
    refetch: refetchProject,
  } = useQuery({
    queryKey: queryKeys.project(projectId),
    queryFn: () => getProject(projectId),
  });

  const { data: sites = [] } = useQuery({ queryKey: queryKeys.sites, queryFn: getSites });
  const { data: users = [] } = useQuery({ queryKey: queryKeys.users, queryFn: getUsers });
  const { data: debrisTypes = [] } = useQuery({
    queryKey: queryKeys.debrisTypes,
    queryFn: getDebrisTypes,
  });
  const { data: trucks = [] } = useQuery({ queryKey: queryKeys.trucks, queryFn: getTrucks });
  const { data: haulTickets = [] } = useQuery({
    queryKey: queryKeys.haulTickets,
    queryFn: getHaulTickets,
  });

  const { control, handleSubmit, reset } = useForm<ContractFormValues>({
    resolver: zodResolver(contractSchema),
    defaultValues: { contractNumber: '', contractor: '' },
  });

  const addContractMutation = useMutation({
    mutationFn: (values: ContractFormValues) => addContract(projectId, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.project(projectId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.projects });
      setContractDialogOpen(false);
      reset();
    },
  });

  const projectSites = sites.filter((s) => s.projectId === projectId);
  const projectDebrisTypes = debrisTypes.filter((d) => d.projectId === projectId);
  const projectManagers = project
    ? users.filter((u) => project.projectManagerIds.includes(u.id))
    : [];
  const projectTrucks = trucks.filter((t) => t.projectId === projectId);

  if (isLoading) return null;
  if (projectError) {
    return <QueryErrorState error={projectErrorObj} onRetry={() => refetchProject()} />;
  }
  if (!project) {
    return <EmptyState title="Project not found" description="It may have been removed." />;
  }

  return (
    <>
      <PageHeader
        title={project.name}
        description={project.region}
        actions={<StatusChip label={project.status} color={project.status === 'Active' ? 'success' : 'default'} />}
      />
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                Project Manager(s)
              </Typography>
              {projectManagers.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  Unassigned — add one from the Projects list.
                </Typography>
              ) : (
                <Stack spacing={1}>
                  {projectManagers.map((pm) => (
                    <Stack key={pm.id} direction="row" sx={{ justifyContent: 'space-between' }}>
                      <Typography variant="body2">{pm.name}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {pm.email}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  Contracts
                </Typography>
                {canEdit && (
                  <Button size="small" startIcon={<AddIcon />} onClick={() => setContractDialogOpen(true)}>
                    Add Contract
                  </Button>
                )}
              </Stack>
              <Stack spacing={1.5}>
                {project.contracts.map((contract) => (
                  <Stack key={contract.id} direction="row" sx={{ justifyContent: 'space-between' }}>
                    <Typography variant="body2">{contract.contractNumber}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {contract.contractor}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                Sites
              </Typography>
              {projectSites.length === 0 && (
                <Typography variant="body2" color="text.secondary">
                  No sites configured yet.
                </Typography>
              )}
              <Stack spacing={1.5}>
                {projectSites.map((site) => (
                  <Stack key={site.id} direction="row" sx={{ justifyContent: 'space-between' }}>
                    <Typography variant="body2">{site.name}</Typography>
                    <StatusChip
                      label={site.type === 'WorkZone' ? 'Work Zone' : 'Dump Site'}
                      color={site.type === 'WorkZone' ? 'info' : 'secondary'}
                    />
                  </Stack>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                Debris Types & Pricing
              </Typography>
              {projectDebrisTypes.length === 0 && (
                <Typography variant="body2" color="text.secondary">
                  No debris types priced yet.
                </Typography>
              )}
              <Stack spacing={1.5}>
                {projectDebrisTypes.map((debrisType) => (
                  <Stack key={debrisType.id} direction="row" sx={{ justifyContent: 'space-between' }}>
                    <Typography variant="body2">{debrisType.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      ${debrisType.unitRate.toFixed(2)} / {debrisType.unit}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 600 }}>
                Trucks
              </Typography>
              {projectTrucks.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No trucks certified for this project yet.
                </Typography>
              ) : (
                <Stack spacing={1.5}>
                  {projectTrucks.map((truck) => {
                    const activity = getTruckLastActivity(truck.id, haulTickets);
                    return (
                      <Stack
                        key={truck.id}
                        direction="row"
                        sx={{ justifyContent: 'space-between', alignItems: 'center' }}
                      >
                        <Link component={RouterLink} to={`/trucks/${truck.id}`} variant="body2">
                          {truck.barcode}
                        </Link>
                        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                          <Typography variant="body2" color="text.secondary">
                            {truck.certifiedCapacityCyd} cyd
                          </Typography>
                          {activity && <TruckPhaseBadge phase={activity.phase} />}
                        </Stack>
                      </Stack>
                    );
                  })}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Dialog open={contractDialogOpen} onClose={() => setContractDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Add Contract — {project.name}</DialogTitle>
        <form onSubmit={handleSubmit((values) => addContractMutation.mutate(values))}>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <ErrorAlert error={addContractMutation.error} />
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
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setContractDialogOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={addContractMutation.isPending}>
              Add
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
}
