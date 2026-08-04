import type { ReactNode } from 'react';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import ParkOutlinedIcon from '@mui/icons-material/ParkOutlined';
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined';
import RuleOutlinedIcon from '@mui/icons-material/RuleOutlined';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import AssignmentTurnedInOutlinedIcon from '@mui/icons-material/AssignmentTurnedInOutlined';
import NoteAddOutlinedIcon from '@mui/icons-material/NoteAddOutlined';
import StraightenOutlinedIcon from '@mui/icons-material/StraightenOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import ContentCutOutlinedIcon from '@mui/icons-material/ContentCutOutlined';
import type { Permission } from '../lib/roles';

export interface NavItem {
  label: string;
  path: string;
  icon: ReactNode;
  permission: Permission;
  group: 'office' | 'field';
}

export const navItems: NavItem[] = [
  {
    label: 'Dashboard',
    path: '/',
    icon: <DashboardOutlinedIcon />,
    permission: 'dashboard:view',
    group: 'office',
  },
  {
    label: 'Setup',
    path: '/setup',
    icon: <SettingsOutlinedIcon />,
    permission: 'setup:view',
    group: 'office',
  },
  {
    label: 'Trucks',
    path: '/trucks',
    icon: <LocalShippingOutlinedIcon />,
    permission: 'trucks:view',
    group: 'office',
  },
  {
    label: 'Haul Tickets',
    path: '/haul-tickets',
    icon: <ReceiptLongOutlinedIcon />,
    permission: 'tickets:view',
    group: 'office',
  },
  {
    label: 'HTS Tickets',
    path: '/hts-tickets',
    icon: <ParkOutlinedIcon />,
    permission: 'tickets:view',
    group: 'office',
  },
  {
    label: 'Review Queue',
    path: '/review',
    icon: <FactCheckOutlinedIcon />,
    permission: 'review:act',
    group: 'office',
  },
  {
    label: 'Reconciliation',
    path: '/reconciliation',
    icon: <RuleOutlinedIcon />,
    permission: 'reconciliation:act',
    group: 'office',
  },
  {
    label: 'Reports',
    path: '/reports',
    icon: <AssessmentOutlinedIcon />,
    permission: 'reports:view',
    group: 'office',
  },
  // Field Entry — the mobile app's field-capture workflows, brought into the web app.
  {
    label: 'Certify Truck',
    path: '/field/certify-truck',
    icon: <AssignmentTurnedInOutlinedIcon />,
    permission: 'trucks:certify',
    group: 'field',
  },
  {
    label: 'New Load Ticket',
    path: '/field/haul/load',
    icon: <NoteAddOutlinedIcon />,
    permission: 'tickets:createLoad',
    group: 'field',
  },
  {
    label: 'Measure Ticket',
    path: '/field/haul/measure',
    icon: <StraightenOutlinedIcon />,
    permission: 'tickets:createMeasure',
    group: 'field',
  },
  {
    label: 'Disposal',
    path: '/field/haul/disposal',
    icon: <DeleteOutlineOutlinedIcon />,
    permission: 'tickets:createDisposal',
    group: 'field',
  },
  {
    label: 'New HTS Ticket',
    path: '/field/hts/new',
    icon: <ContentCutOutlinedIcon />,
    permission: 'hts:create',
    group: 'field',
  },
];
