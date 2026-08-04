import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './AuthContext';
import { RequireRole } from './RequireRole';
import type { AuthUser } from './AuthContext';

const STORAGE_KEY = 'debris-monitoring:auth-user';

function setStoredUser(user: AuthUser | null) {
  if (user) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}

function renderGuarded(permission: Parameters<typeof RequireRole>[0]['permission']) {
  return render(
    <MemoryRouter initialEntries={['/protected']}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<div>Login Page</div>} />
          <Route
            path="/protected"
            element={
              <RequireRole permission={permission}>
                <div>Protected Content</div>
              </RequireRole>
            }
          />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('RequireRole', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('redirects to /login when no user is signed in', () => {
    setStoredUser(null);
    renderGuarded('trucks:view');
    expect(screen.getByText('Login Page')).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('renders children when the signed-in role has the permission', () => {
    setStoredUser({ id: 'u1', name: 'Priya', role: 'ProjectManager', projectIds: ['project-1'] });
    renderGuarded('review:act');
    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });

  it('blocks access when the signed-in role lacks the permission', () => {
    setStoredUser({ id: 'u2', name: 'Auditor', role: 'ClientViewer', projectIds: ['project-1'] });
    renderGuarded('setup:edit');
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
    expect(screen.getByText(/does not have access/i)).toBeInTheDocument();
  });
});
