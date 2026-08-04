import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { Alert, Box } from '@mui/material';
import { useAuth } from './AuthContext';
import { hasPermission, type Permission } from '../lib/roles';

interface RequireRoleProps {
  /**
   * Omit to only require the user be signed in (any role), e.g. the field
   * Home tab. An array means "any of these" — e.g. a ticket detail page that
   * office viewers reach via `tickets:view` but a field role reaches via
   * whichever permission created it, since their own success screens link
   * straight to it (and Amend needs them to get there).
   */
  permission?: Permission | Permission[];
  children: ReactNode;
}

/**
 * Route guard: redirects unauthenticated users to /login, and renders a
 * blocked message for authenticated users whose role lacks the permission.
 * Nav items are filtered with the same `hasPermission` check so a role never
 * even sees a link it can't use — this is the last line of defense.
 */
export function RequireRole({ permission, children }: RequireRoleProps) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const permissions = permission ? (Array.isArray(permission) ? permission : [permission]) : [];
  const allowed = permissions.length === 0 || permissions.some((p) => hasPermission(user.role, p));

  if (!allowed) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="warning">
          Your role ({user.role}) does not have access to this section.
        </Alert>
      </Box>
    );
  }

  return <>{children}</>;
}
