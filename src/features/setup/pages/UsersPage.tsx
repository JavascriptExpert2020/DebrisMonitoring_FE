import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Autocomplete,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { GridColDef } from '@mui/x-data-grid';
import { PageHeader } from '../../../components/PageHeader';
import { DataTable } from '../../../components/DataTable';
import { StatusChip } from '../../../components/StatusChip';
import { ErrorAlert } from '../../../components/ErrorAlert';
import { QueryErrorState } from '../../../components/QueryErrorState';
import { queryKeys } from '../../../lib/queryKeys';
import { createUser, getProjects, getUsers, updateUser } from '../api';
import { useAuth } from '../../../auth/AuthContext';
import { hasPermission } from '../../../lib/roles';
import { ALL_ROLES, type Role } from '../../../types/domain';

// Doc: every role except Administrator (all projects) and Project Manager
// (one or more, "in case he needs to relieve the duties") is "assigned to
// one project only in the project set up."
const SINGLE_PROJECT_ROLES: Role[] = [
  'TruckCertifier',
  'FieldMonitor',
  'TowerMonitor',
  'HtsMonitor',
  'ClientViewer',
];

const userSchema = z
  .object({
    name: z.string().min(2, 'Name is required'),
    email: z.string().email('Enter a valid email'),
    role: z.enum(ALL_ROLES as [Role, ...Role[]]),
    projectIds: z.array(z.string()),
  })
  .superRefine((data, ctx) => {
    if (data.role === 'Administrator') return;
    if (SINGLE_PROJECT_ROLES.includes(data.role) && data.projectIds.length !== 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['projectIds'],
        message: 'Assign exactly one project for this role.',
      });
    }
    if (data.role === 'ProjectManager' && data.projectIds.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['projectIds'],
        message: 'Assign at least one project.',
      });
    }
  });

type UserFormValues = z.infer<typeof userSchema>;

export function UsersPage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const canEdit = Boolean(user && hasPermission(user.role, 'setup:edit'));
  const [dialogOpen, setDialogOpen] = useState(false);

  const {
    data: users = [],
    isLoading,
    isError: usersError,
    error: usersErrorObj,
    refetch: refetchUsers,
  } = useQuery({
    queryKey: queryKeys.users,
    queryFn: getUsers,
  });
  const { data: projects = [] } = useQuery({ queryKey: queryKeys.projects, queryFn: getProjects });

  const { control, handleSubmit, reset, watch } = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: { name: '', email: '', role: 'ProjectManager', projectIds: [] },
  });
  const watchedRole = watch('role');

  const createMutation = useMutation({
    mutationFn: (values: UserFormValues) => createUser({ ...values, active: true }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users });
      setDialogOpen(false);
      reset();
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) => updateUser(id, { active }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.users }),
  });

  const columns: GridColDef[] = [
    {
      field: 'name',
      headerName: 'Name',
      flex: 1,
      minWidth: 180,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', height: '60px', minWidth: 0, width: '100%' }}>
          <Typography variant="body2" noWrap>
            {params.value}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'email',
      headerName: 'Email',
      flex: 1.3,
      minWidth: 220,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', height: '60px', minWidth: 0, width: '100%' }}>
          <Typography variant="body2" noWrap>
            {params.value}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'role',
      headerName: 'Role',
      width: 170,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', height: '60px' }}>
          <StatusChip label={params.value} color="info" />
        </Box>
      ),
    },
    {
      field: 'projectIds',
      headerName: 'Projects',
      flex: 1,
      minWidth: 200,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', height: '60px' }}>
          {params.row.role === 'Administrator' ? (
            <Typography variant="body2" color="text.secondary">
              All projects
            </Typography>
          ) : (params.value as string[]).length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              None assigned
            </Typography>
          ) : (
            <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap' }}>
              {(params.value as string[]).map((id) => (
                <StatusChip
                  key={id}
                  label={projects.find((p) => p.id === id)?.name ?? id}
                  color="default"
                />
              ))}
            </Stack>
          )}
        </Box>
      ),
    },
    {
      field: 'active',
      headerName: 'Active',
      width: 110,
      renderCell: (params) => (
        <Box sx={{ display: 'flex', alignItems: 'center', height: '60px' }}>
          <Switch
            checked={params.value}
            disabled={!canEdit}
            onChange={(e) =>
              toggleActiveMutation.mutate({ id: params.row.id, active: e.target.checked })
            }
          />
        </Box>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Users & Roles"
        description="Everyone with access — each person only sees the tools that belong to their role."
        actions={
          canEdit && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialogOpen(true)}>
              New User
            </Button>
          )
        }
      />
      <ErrorAlert error={toggleActiveMutation.error} sx={{ mb: 2 }} />
      {usersError ? (
        <QueryErrorState error={usersErrorObj} onRetry={() => refetchUsers()} />
      ) : (
        <DataTable rows={users} columns={columns} loading={isLoading} />
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>New User</DialogTitle>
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
                name="email"
                control={control}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    label="Email"
                    fullWidth
                    error={Boolean(fieldState.error)}
                    helperText={fieldState.error?.message}
                  />
                )}
              />
              <Controller
                name="role"
                control={control}
                render={({ field }) => (
                  <TextField {...field} select label="Role" fullWidth>
                    {ALL_ROLES.map((r) => (
                      <MenuItem key={r} value={r}>
                        {r}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
              {watchedRole === 'Administrator' ? (
                <Typography variant="body2" color="text.secondary">
                  Administrators always have access to every project — no assignment needed.
                </Typography>
              ) : SINGLE_PROJECT_ROLES.includes(watchedRole) ? (
                <Controller
                  name="projectIds"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Autocomplete
                      options={projects.map((p) => p.id)}
                      getOptionLabel={(id) => projects.find((p) => p.id === id)?.name ?? id}
                      value={field.value[0] ?? null}
                      onChange={(_e, value) => field.onChange(value ? [value] : [])}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Assigned project"
                          placeholder="Select one project"
                          error={Boolean(fieldState.error)}
                          helperText={
                            fieldState.error?.message ?? 'This role is limited to a single project.'
                          }
                        />
                      )}
                    />
                  )}
                />
              ) : (
                <Controller
                  name="projectIds"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Autocomplete
                      multiple
                      options={projects.map((p) => p.id)}
                      getOptionLabel={(id) => projects.find((p) => p.id === id)?.name ?? id}
                      value={field.value}
                      onChange={(_e, value) => field.onChange(value)}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Assigned projects"
                          placeholder="Select projects"
                          error={Boolean(fieldState.error)}
                          helperText={fieldState.error?.message}
                        />
                      )}
                    />
                  )}
                />
              )}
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
