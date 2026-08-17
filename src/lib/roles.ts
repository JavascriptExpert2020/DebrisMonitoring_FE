import type { Role } from '../types/domain';

export type Permission =
  | 'dashboard:view'
  | 'setup:view'
  | 'setup:edit'
  | 'trucks:view'
  | 'trucks:certify'
  | 'tickets:view'
  | 'tickets:createLoad'
  | 'tickets:createMeasure'
  | 'tickets:createDisposal'
  | 'hts:create'
  | 'review:act'
  | 'reconciliation:act'
  | 'reports:view'
  | 'reports:export';

const FIELD_ENTRY_PERMISSIONS: Permission[] = [
  'trucks:certify',
  'tickets:createLoad',
  'tickets:createMeasure',
  'tickets:createDisposal',
  'hts:create',
];

const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  Administrator: [
    'dashboard:view',
    'setup:view',
    'setup:edit',
    'trucks:view',
    'tickets:view',
    'review:act',
    'reconciliation:act',
    'reports:view',
    'reports:export',
    ...FIELD_ENTRY_PERMISSIONS,
  ],
  ProjectManager: [
    'dashboard:view',
    'trucks:view',
    'tickets:view',
    'review:act',
    'reconciliation:act',
    'reports:view',
    'reports:export',
    // "Project Manager should be able to create tickets and certify trucks...
    // in case he needs to relieve the duties" (client review 7/29) — same
    // Field Entry access Administrator already has, reached the same way.
    ...FIELD_ENTRY_PERMISSIONS,
  ],
  ClientViewer: ['dashboard:view', 'trucks:view', 'tickets:view', 'reports:view'],
  // Pure field roles get *only* their field-capture permission, plus the
  // view permission their own field "History" screen needs (MyTicketsPage) —
  // their whole session is the mobile app, not the office dashboard (doc's
  // device split), but they still need to read back what they've submitted.
  TruckCertifier: ['trucks:certify', 'trucks:view'],
  FieldMonitor: ['tickets:createLoad', 'tickets:view'],
  TowerMonitor: ['tickets:createMeasure', 'tickets:createDisposal', 'tickets:view'],
  HtsMonitor: ['hts:create', 'tickets:view'],
};

const FIELD_ONLY_ROLES: Role[] = ['TruckCertifier', 'FieldMonitor', 'TowerMonitor', 'HtsMonitor'];

export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function canAccessWebDashboard(role: Role): boolean {
  return ROLE_PERMISSIONS[role].length > 0;
}

/** True for roles whose entire experience is the mobile app shell, not the office dashboard. */
export function isFieldOnlyRole(role: Role): boolean {
  return FIELD_ONLY_ROLES.includes(role);
}

/** Where a role should land immediately after signing in. */
export function getDefaultRoute(role: Role): string {
  switch (role) {
    case 'TruckCertifier':
      return '/field/certify-truck';
    case 'FieldMonitor':
      return '/field/haul/load';
    case 'TowerMonitor':
      return '/field/haul/measure';
    case 'HtsMonitor':
      return '/field/hts/new';
    default:
      return '/';
  }
}
