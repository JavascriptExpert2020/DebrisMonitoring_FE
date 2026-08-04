import { Outlet, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Box,
  Drawer,
  FormControlLabel,
  IconButton,
  Switch,
  Toolbar,
  Typography,
  Chip,
  Tooltip,
} from '@mui/material';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import CloudOffOutlinedIcon from '@mui/icons-material/CloudOffOutlined';
import { Sidebar, SIDEBAR_WIDTH } from './Sidebar';
import { useAuth } from '../auth/AuthContext';
import { useOfflineSim } from '../lib/offlineSim';
import { isFieldOnlyRole } from '../lib/roles';
import logo from '../assets/logo.png';

/**
 * A field-only role can legitimately land on a ticket/truck detail page from
 * here (their own success screen links to it, or Amend needs it) even
 * though their whole app is otherwise the mobile shell. Rather than show
 * them an empty office sidebar, drop the sidebar and give them a Back arrow
 * to their mobile Home instead.
 */
export function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { isOffline, queueCount, setOfflineMode } = useOfflineSim();
  const fieldOnly = Boolean(user && isFieldOnlyRole(user.role));

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppBar
        position="fixed"
        color="inherit"
        elevation={0}
        className="no-print"
        sx={{ borderBottom: 1, borderColor: 'divider', zIndex: (t) => t.zIndex.drawer + 1 }}
      >
        <Toolbar sx={{ gap: 2 }}>
          {fieldOnly ? (
            <Tooltip title="Back to Mobile App">
              <IconButton onClick={() => navigate('/field')} size="small">
                <ArrowBackOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          ) : (
            <Box component="img" src={logo} alt="Beacon Monitoring Group" sx={{ height: 36 }} />
          )}
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700 }}>
            Beacon Monitoring
          </Typography>
          <Tooltip title="Simulate the field app losing signal — submissions queue locally and send automatically once toggled back on">
            <FormControlLabel
              sx={{ mr: 0 }}
              control={
                <Switch
                  size="small"
                  checked={isOffline}
                  onChange={(e) => setOfflineMode(e.target.checked)}
                />
              }
              label={
                <Typography variant="body2" color="text.secondary">
                  Offline
                </Typography>
              }
            />
          </Tooltip>
          {queueCount > 0 && (
            <Chip
              icon={<CloudOffOutlinedIcon />}
              color="warning"
              size="small"
              label={`${queueCount} record${queueCount === 1 ? '' : 's'} waiting to send`}
            />
          )}
          {user && <Chip label={user.role} size="small" />}
          <Typography variant="body2" color="text.secondary">
            {user?.name}
          </Typography>
          <Tooltip title="Sign out">
            <IconButton onClick={handleLogout} size="small">
              <LogoutOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>
      {!fieldOnly && (
        <Drawer
          variant="permanent"
          className="no-print"
          sx={{
            width: SIDEBAR_WIDTH,
            flexShrink: 0,
            [`& .MuiDrawer-paper`]: { width: SIDEBAR_WIDTH, boxSizing: 'border-box' },
          }}
        >
          <Sidebar />
        </Drawer>
      )}
      <Box component="main" sx={{ flexGrow: 1, p: 3, mt: 8 }}>
        <Outlet />
      </Box>
    </Box>
  );
}
