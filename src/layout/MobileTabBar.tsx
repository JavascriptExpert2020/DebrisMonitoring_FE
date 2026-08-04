import { useLocation, useNavigate } from 'react-router-dom';
import { BottomNavigation, BottomNavigationAction, Paper } from '@mui/material';
import { mobileTabs } from './mobileNavConfig';
import { useAuth } from '../auth/AuthContext';
import { hasPermission } from '../lib/roles';

export function MobileTabBar() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  if (!user) return null;

  const visibleTabs = mobileTabs.filter((tab) => !tab.permission || hasPermission(user.role, tab.permission));
  const currentTab =
    visibleTabs.find((tab) => tab.path === location.pathname)?.path ?? visibleTabs[0]?.path;

  return (
    <Paper
      elevation={8}
      sx={{
        position: 'sticky',
        bottom: 0,
        left: 0,
        right: 0,
        borderTop: 1,
        borderColor: 'divider',
        overflowX: 'auto',
      }}
    >
      <BottomNavigation
        value={currentTab}
        onChange={(_e, value: string) => navigate(value)}
        showLabels
        sx={{ minWidth: 'fit-content', width: '100%' }}
      >
        {visibleTabs.map((tab) => (
          <BottomNavigationAction
            key={tab.path}
            label={tab.label}
            value={tab.path}
            icon={tab.icon}
            sx={{ minWidth: 64, px: 1 }}
          />
        ))}
      </BottomNavigation>
    </Paper>
  );
}
