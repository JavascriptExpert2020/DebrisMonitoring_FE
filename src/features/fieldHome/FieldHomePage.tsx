import { useNavigate } from 'react-router-dom';
import { Card, CardActionArea, CardContent, Stack, Typography } from '@mui/material';
import ChevronRightOutlinedIcon from '@mui/icons-material/ChevronRightOutlined';
import { useAuth } from '../../auth/AuthContext';
import { hasPermission } from '../../lib/roles';
import type { Permission } from '../../lib/roles';
import { MySignatureCard } from './components/MySignatureCard';
import { GpsAccuracyCheck } from '../../components/GpsAccuracyCheck';

interface ActionCard {
  permission: Permission;
  path: string;
  title: string;
  description: string;
}

const ACTIONS: ActionCard[] = [
  {
    permission: 'trucks:certify',
    path: '/field/certify-truck',
    title: 'Certify a Truck',
    description: 'Measure the bed, photograph it, and issue a barcode.',
  },
  {
    permission: 'tickets:createLoad',
    path: '/field/haul/load',
    title: 'Haul Ticket — Part 1: Load',
    description: 'Roadside — scan the truck and start a haul ticket.',
  },
  {
    permission: 'tickets:createMeasure',
    path: '/field/haul/measure',
    title: 'Haul Ticket — Part 2: Measure',
    description: 'Dump site — scan the same paper ticket and record fullness.',
  },
  {
    permission: 'tickets:createDisposal',
    path: '/field/haul/disposal',
    title: 'Haul Ticket — Part 3: Disposal',
    description: 'Leaving the dump site — confirm the bed is empty.',
  },
  {
    permission: 'hts:create',
    path: '/field/hts/new',
    title: 'New HTS Ticket',
    description: 'Document a hazardous tree, limb, or stump before the cut.',
  },
];

export function FieldHomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;

  const actions = ACTIONS.filter((a) => hasPermission(user.role, a.permission));

  return (
    <Stack spacing={2.5}>
      <Stack spacing={0.5}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          Hi, {user.name}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {user.role} — pick up where you left off.
        </Typography>
      </Stack>

      <GpsAccuracyCheck />

      <MySignatureCard />

      <Stack spacing={1.5}>
        {actions.map((action) => (
          <Card key={action.path} variant="outlined">
            <CardActionArea onClick={() => navigate(action.path)}>
              <CardContent>
                <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                  <Stack spacing={0.25} sx={{ pr: 1 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                      {action.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {action.description}
                    </Typography>
                  </Stack>
                  <ChevronRightOutlinedIcon color="action" />
                </Stack>
              </CardContent>
            </CardActionArea>
          </Card>
        ))}
      </Stack>
    </Stack>
  );
}
