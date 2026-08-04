import { delay } from '../../lib/fakeApi';
import { projectsFixture } from '../../mocks/fixtures/projects';
import { debrisTypesFixture } from '../../mocks/fixtures/debrisTypes';
import { sitesFixture } from '../../mocks/fixtures/sites';
import { usersFixture } from '../../mocks/fixtures/users';
import type { AppUser, Contract, DebrisType, Project, Site } from './types';

// In-memory session store standing in for a real backend — mutations persist
// for the life of the tab, reset on reload.
const projects: Project[] = [...projectsFixture];
const debrisTypes: DebrisType[] = [...debrisTypesFixture];
const sites: Site[] = [...sitesFixture];
const users: AppUser[] = [...usersFixture];

let idCounter = 1000;
function nextId(prefix: string) {
  idCounter += 1;
  return `${prefix}-${idCounter}`;
}

export async function getProjects(): Promise<Project[]> {
  return delay([...projects]);
}

export async function getProject(id: string): Promise<Project | undefined> {
  return delay(projects.find((p) => p.id === id));
}

export async function createProject(input: Omit<Project, 'id' | 'createdAt'>): Promise<Project> {
  const project: Project = { ...input, id: nextId('project'), createdAt: new Date().toISOString() };
  projects.push(project);
  return delay(project);
}

export async function addContract(
  projectId: string,
  input: Omit<Contract, 'id' | 'awardedAt'>,
): Promise<Project> {
  const project = projects.find((p) => p.id === projectId);
  if (!project) throw new Error(`Project ${projectId} not found`);
  const contract: Contract = { ...input, id: nextId('contract'), awardedAt: new Date().toISOString() };
  project.contracts.push(contract);
  return delay(project);
}

export async function getDebrisTypes(): Promise<DebrisType[]> {
  return delay([...debrisTypes]);
}

export async function createDebrisType(input: Omit<DebrisType, 'id'>): Promise<DebrisType> {
  const debrisType: DebrisType = { ...input, id: nextId('debris') };
  debrisTypes.push(debrisType);
  return delay(debrisType);
}

export async function updateDebrisType(
  id: string,
  patch: Partial<Omit<DebrisType, 'id'>>,
): Promise<DebrisType> {
  const existing = debrisTypes.find((d) => d.id === id);
  if (!existing) throw new Error(`Debris type ${id} not found`);
  Object.assign(existing, patch);
  return delay(existing);
}

export async function getSites(): Promise<Site[]> {
  return delay([...sites]);
}

export async function createSite(input: Omit<Site, 'id'>): Promise<Site> {
  const site: Site = { ...input, id: nextId('site') };
  sites.push(site);
  return delay(site);
}

export async function getUsers(): Promise<AppUser[]> {
  return delay([...users]);
}

export async function createUser(input: Omit<AppUser, 'id'>): Promise<AppUser> {
  const user: AppUser = { ...input, id: nextId('user') };
  users.push(user);
  return delay(user);
}

export async function updateUser(id: string, patch: Partial<Omit<AppUser, 'id'>>): Promise<AppUser> {
  const existing = users.find((u) => u.id === id);
  if (!existing) throw new Error(`User ${id} not found`);
  Object.assign(existing, patch);
  return delay(existing);
}
