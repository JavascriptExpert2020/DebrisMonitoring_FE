import type { ReactNode } from 'react';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import AssignmentTurnedInOutlinedIcon from '@mui/icons-material/AssignmentTurnedInOutlined';
import NoteAddOutlinedIcon from '@mui/icons-material/NoteAddOutlined';
import StraightenOutlinedIcon from '@mui/icons-material/StraightenOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import ContentCutOutlinedIcon from '@mui/icons-material/ContentCutOutlined';
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';
import type { Permission } from '../lib/roles';

export interface MobileTab {
  label: string;
  path: string;
  icon: ReactNode;
  /** undefined = always visible (the Home tab). */
  permission?: Permission;
}

export const mobileTabs: MobileTab[] = [
  { label: 'Home', path: '/field', icon: <HomeOutlinedIcon /> },
  {
    label: 'Certify',
    path: '/field/certify-truck',
    icon: <AssignmentTurnedInOutlinedIcon />,
    permission: 'trucks:certify',
  },
  {
    label: 'Haul: Load',
    path: '/field/haul/load',
    icon: <NoteAddOutlinedIcon />,
    permission: 'tickets:createLoad',
  },
  {
    label: 'Haul: Measure',
    path: '/field/haul/measure',
    icon: <StraightenOutlinedIcon />,
    permission: 'tickets:createMeasure',
  },
  {
    label: 'Haul: Disposal',
    path: '/field/haul/disposal',
    icon: <DeleteOutlineOutlinedIcon />,
    permission: 'tickets:createDisposal',
  },
  {
    label: 'HTS',
    path: '/field/hts/new',
    icon: <ContentCutOutlinedIcon />,
    permission: 'hts:create',
  },
  {
    label: 'History',
    path: '/field/history',
    icon: <HistoryOutlinedIcon />,
  },
];
