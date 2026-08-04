import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Box,
  Chip,
  IconButton,
  Switch,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import CloudOffOutlinedIcon from '@mui/icons-material/CloudOffOutlined';
import DesktopWindowsOutlinedIcon from '@mui/icons-material/DesktopWindowsOutlined';
import { useAuth } from '../auth/AuthContext';
import { hasPermission } from '../lib/roles';
import { useOfflineSim } from '../lib/offlineSim';
import { mobileTabs } from './mobileNavConfig';
import { MobileTabBar } from './MobileTabBar';

/**
 * The field app's own shell — deliberately presented as a phone, not a
 * desktop dashboard, per the doc's device split (field roles only ever see
 * this, never the office Sidebar/DashboardLayout). On an actual phone
 * viewport the frame chrome drops away and this just fills the screen.
 */
export function MobileAppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { isOffline, queueCount, setOfflineMode } = useOfflineSim();

  const visibleTabs = user ? mobileTabs.filter((t) => !t.permission || hasPermission(user.role, t.permission)) : [];
  const currentTitle = visibleTabs.find((t) => t.path === location.pathname)?.label ?? 'Beacon Monitoring';

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: { xs: 'background.default', sm: '#20241f' },
        display: 'flex',
        alignItems: { xs: 'stretch', sm: 'center' },
        justifyContent: 'center',
        p: { xs: 0, sm: 3 },
      }}
    >
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          maxWidth: { xs: '100%', sm: 430 },
          height: { xs: '100vh', sm: 'min(900px, 94vh)' },
          bgcolor: 'background.default',
          borderRadius: { xs: 0, sm: 6 },
          border: { xs: 'none', sm: '10px solid #1b1e1a' },
          boxShadow: { xs: 'none', sm: '0 40px 80px rgba(0,0,0,0.45)' },
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Box
          sx={{
            display: { xs: 'none', sm: 'block' },
            position: 'absolute',
            top: 0,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 120,
            height: 22,
            bgcolor: '#1b1e1a',
            borderBottomLeftRadius: 14,
            borderBottomRightRadius: 14,
            zIndex: 2,
          }}
        />

        <AppBar position="static" color="inherit" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Toolbar variant="dense" sx={{ gap: 1 }}>
            <Typography variant="subtitle1" sx={{ flexGrow: 1, fontWeight: 700 }}>
              {currentTitle}
            </Typography>
            <Tooltip title="Simulate losing signal — submissions queue on the device and send automatically once you're back online">
              <Switch
                size="small"
                checked={isOffline}
                onChange={(e) => setOfflineMode(e.target.checked)}
              />
            </Tooltip>
            <Typography variant="caption" color="text.secondary">
              Offline
            </Typography>
            {user && hasPermission(user.role, 'dashboard:view') && (
              <Tooltip title="Exit to office dashboard">
                <IconButton onClick={() => navigate('/')} size="small">
                  <DesktopWindowsOutlinedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
            <Tooltip title="Sign out">
              <IconButton onClick={handleLogout} size="small">
                <LogoutOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Toolbar>
          {queueCount > 0 && (
            <Box sx={{ px: 1.5, pb: 1 }}>
              <Chip
                icon={<CloudOffOutlinedIcon />}
                color="warning"
                size="small"
                label={`${queueCount} record${queueCount === 1 ? '' : 's'} waiting to send`}
              />
            </Box>
          )}
        </AppBar>

        <Box sx={{ flex: 1, overflowY: 'auto', p: 2, pb: 3 }}>
          <Outlet />
        </Box>

        <MobileTabBar />
      </Box>
    </Box>
  );
}
