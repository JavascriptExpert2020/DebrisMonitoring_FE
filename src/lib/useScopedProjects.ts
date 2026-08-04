import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../auth/AuthContext';
import { queryKeys } from './queryKeys';
import { getProjects } from '../features/setup/api';
import { getAccessibleProjects } from './projectScope';
import type { Project } from '../features/setup/types';

/** Projects the signed-in user can work, plus whether it's exactly one (field forms auto-set that one). */
export function useScopedProjects(): { projects: Project[]; isLoading: boolean; isSingleProject: boolean } {
  const { user } = useAuth();
  const { data: allProjects = [], isLoading } = useQuery({ queryKey: queryKeys.projects, queryFn: getProjects });
  const projects = user ? getAccessibleProjects(user, allProjects) : [];
  return { projects, isLoading, isSingleProject: projects.length === 1 };
}
