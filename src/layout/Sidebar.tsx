import { List, ListItemButton, ListItemIcon, ListItemText, Toolbar, Typography } from '@mui/material';
import { NavLink } from 'react-router-dom';
import { navItems } from './navConfig';
import { useAuth } from '../auth/AuthContext';
import { hasPermission } from '../lib/roles';

export const SIDEBAR_WIDTH = 240;

function NavList({ items }: { items: typeof navItems }) {
  return (
    <List sx={{ px: 1 }}>
      {items.map((item) => (
        <ListItemButton
          key={item.path}
          component={NavLink}
          to={item.path}
          end={item.path === '/'}
          sx={{
            borderRadius: 1,
            mb: 0.5,
            '&.active': {
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              '& .MuiListItemIcon-root': { color: 'primary.contrastText' },
            },
          }}
        >
          <ListItemIcon sx={{ minWidth: 36 }}>{item.icon}</ListItemIcon>
          <ListItemText primary={item.label} />
        </ListItemButton>
      ))}
    </List>
  );
}

export function Sidebar() {
  const { user } = useAuth();
  if (!user) return null;

  const visibleItems = navItems.filter((item) => hasPermission(user.role, item.permission));
  const officeItems = visibleItems.filter((item) => item.group === 'office');
  const fieldItems = visibleItems.filter((item) => item.group === 'field');

  return (
    <>
      <Toolbar />
      <NavList items={officeItems} />
      {fieldItems.length > 0 && (
        <>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ px: 2.5, pt: 1, display: 'block', fontWeight: 700, letterSpacing: 0.5 }}
          >
            FIELD ENTRY
          </Typography>
          <NavList items={fieldItems} />
        </>
      )}
    </>
  );
}
