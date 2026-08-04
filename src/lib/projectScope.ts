import type { Role } from '../types/domain';

interface ScopedUser {
  role: Role;
  projectIds: string[];
}

/** Administrator always sees every project; everyone else is limited to their assignment. */
export function canAccessProject(user: ScopedUser, projectId: string): boolean {
  if (user.role === 'Administrator') return true;
  return user.projectIds.includes(projectId);
}

export function getAccessibleProjects<T extends { id: string }>(user: ScopedUser, projects: T[]): T[] {
  if (user.role === 'Administrator') return projects;
  return projects.filter((p) => user.projectIds.includes(p.id));
}

/** undefined = unrestricted (Administrator); otherwise the exact project IDs to filter to. */
export function getAccessibleProjectIds(user: ScopedUser | null): string[] | undefined {
  if (!user || user.role === 'Administrator') return undefined;
  return user.projectIds;
}

/** Stable string for use in a React Query key so scoped queries refetch when the user's access changes. */
export function projectScopeKey(user: ScopedUser | null): string {
  if (!user) return 'none';
  if (user.role === 'Administrator') return 'all';
  return [...user.projectIds].sort().join(',');
}
