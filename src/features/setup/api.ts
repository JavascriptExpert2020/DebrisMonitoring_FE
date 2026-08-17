import { apiClient } from '../../lib/apiClient';
import { isNotFoundError } from '../../lib/errorMessage';
import type { AppUser, Contract, DebrisType, Project, Site } from './types';

export async function getProjects(): Promise<Project[]> {
  const { data } = await apiClient.get<{ projects: Project[] }>('/projects');
  return data.projects;
}

export async function getProject(id: string): Promise<Project | undefined> {
  try {
    const { data } = await apiClient.get<{ project: Project }>(`/projects/${id}`);
    return data.project;
  } catch (error) {
    if (isNotFoundError(error)) return undefined;
    throw error;
  }
}

export async function createProject(input: Omit<Project, 'id' | 'createdAt'>): Promise<Project> {
  const { data } = await apiClient.post<{ project: Project }>('/projects', input);
  return data.project;
}

export async function addContract(
  projectId: string,
  input: Omit<Contract, 'id' | 'awardedAt'>,
): Promise<Project> {
  const { data } = await apiClient.post<{ project: Project }>(`/projects/${projectId}/contracts`, input);
  return data.project;
}

export async function getDebrisTypes(): Promise<DebrisType[]> {
  const { data } = await apiClient.get<{ debrisTypes: DebrisType[] }>('/debris-types');
  return data.debrisTypes;
}

export async function createDebrisType(input: Omit<DebrisType, 'id'>): Promise<DebrisType> {
  const { data } = await apiClient.post<{ debrisType: DebrisType }>('/debris-types', input);
  return data.debrisType;
}

export async function updateDebrisType(
  id: string,
  patch: Partial<Omit<DebrisType, 'id'>>,
): Promise<DebrisType> {
  const { data } = await apiClient.patch<{ debrisType: DebrisType }>(`/debris-types/${id}`, patch);
  return data.debrisType;
}

export async function getSites(): Promise<Site[]> {
  const { data } = await apiClient.get<{ sites: Site[] }>('/sites');
  return data.sites;
}

export async function createSite(input: Omit<Site, 'id'>): Promise<Site> {
  const { data } = await apiClient.post<{ site: Site }>('/sites', input);
  return data.site;
}

export async function getUsers(): Promise<AppUser[]> {
  const { data } = await apiClient.get<{ users: AppUser[] }>('/users');
  return data.users;
}

export async function createUser(input: Omit<AppUser, 'id'>): Promise<AppUser> {
  const { data } = await apiClient.post<{ user: AppUser }>('/users', input);
  return data.user;
}

export async function updateUser(id: string, patch: Partial<Omit<AppUser, 'id'>>): Promise<AppUser> {
  const { data } = await apiClient.patch<{ user: AppUser }>(`/users/${id}`, patch);
  return data.user;
}
