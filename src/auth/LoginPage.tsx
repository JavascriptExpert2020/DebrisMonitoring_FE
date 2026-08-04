import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useAuth } from './AuthContext';
import { ALL_ROLES, type Role } from '../types/domain';
import { getDefaultRoute } from '../lib/roles';
import { getUsers } from '../features/setup/api';
import { queryKeys } from '../lib/queryKeys';
import logo from '../assets/logo.png';

const ROLE_LABELS: Record<Role, string> = {
  Administrator: 'Administrator',
  ProjectManager: 'Project Manager',
  ClientViewer: 'Client Viewer',
  TruckCertifier: 'Truck Certifier',
  FieldMonitor: 'Field Monitor',
  TowerMonitor: 'Tower Monitor',
  HtsMonitor: 'HTS Monitor',
};

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { data: users = [] } = useQuery({ queryKey: queryKeys.users, queryFn: getUsers });

  const [role, setRole] = useState<Role>('ProjectManager');
  const [userId, setUserId] = useState('');

  const roleUsers = users.filter((u) => u.role === role && u.active);

  useEffect(() => {
    if (!roleUsers.find((u) => u.id === userId)) {
      setUserId(roleUsers[0]?.id ?? '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, users]);

  const selectedUser = roleUsers.find((u) => u.id === userId);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedUser) return;
    login({
      id: selectedUser.id,
      name: selectedUser.name,
      role: selectedUser.role,
      projectIds: selectedUser.projectIds,
      signatureDataUrl: selectedUser.signatureDataUrl,
    });
    navigate(getDefaultRoute(role), { replace: true });
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
      }}
    >
      <Card sx={{ width: 400 }} elevation={3}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
            <Box component="img" src={logo} alt="Beacon Monitoring Group" sx={{ width: 160 }} />
          </Box>
          <Typography variant="h5" align="center" gutterBottom>
            Beacon Monitoring
          </Typography>
          <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 3 }}>
            Pick your role, then sign in as yourself — your assigned project(s) and saved
            signature come along with your account.
          </Typography>
          <Box component="form" onSubmit={handleSubmit}>
            <Stack spacing={2}>
              <TextField
                select
                label="Role"
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
                fullWidth
              >
                {ALL_ROLES.map((r) => (
                  <MenuItem key={r} value={r}>
                    {ROLE_LABELS[r]}
                  </MenuItem>
                ))}
              </TextField>

              {roleUsers.length === 0 ? (
                <Alert severity="warning">
                  No {ROLE_LABELS[role]} users yet — create one in Setup → Users &amp; Roles first
                  (sign in as Administrator to do that).
                </Alert>
              ) : (
                <TextField
                  select
                  label="Sign in as"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  fullWidth
                >
                  {roleUsers.map((u) => (
                    <MenuItem key={u.id} value={u.id}>
                      {u.name}
                    </MenuItem>
                  ))}
                </TextField>
              )}

              <Button type="submit" variant="contained" size="large" disabled={!selectedUser}>
                Sign in
              </Button>
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
