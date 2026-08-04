import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { getDefaultRoute } from '../lib/roles';

/** Sends an unmatched path to wherever this user's role actually lands — office dashboard or field home. */
export function DefaultRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={getDefaultRoute(user.role)} replace />;
}
