import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import { Box, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import type { LatLngBoundsExpression } from 'leaflet';
import { queryKeys } from '../../../lib/queryKeys';
import { getHaulTickets } from '../../haulTickets/api';
import { getHtsTickets } from '../../htsTickets/api';
import { createPinIcon } from '../../../lib/mapPinIcon';
import { ErrorAlert } from '../../../components/ErrorAlert';
import { useAuth } from '../../../auth/AuthContext';
import { getAccessibleProjectIds, projectScopeKey } from '../../../lib/projectScope';

const loadPin = createPinIcon('#1F5C8B');
const htsPin = createPinIcon('#B4622B');

/** Multi-marker overview of recent field activity — haul ticket load points and HTS hazard points. */
export function DashboardMap() {
  const { user } = useAuth();
  const accessibleProjectIds = getAccessibleProjectIds(user);
  const scopeKey = projectScopeKey(user);

  const { data: haulTickets = [], isError: haulError, error: haulErrorObj } = useQuery({
    queryKey: queryKeys.haulTickets,
    queryFn: getHaulTickets,
  });
  const { data: htsTickets = [], isError: htsError, error: htsErrorObj } = useQuery({
    queryKey: queryKeys.htsTickets,
    queryFn: getHtsTickets,
  });

  if (haulError || htsError) {
    return <ErrorAlert error={haulErrorObj ?? htsErrorObj} />;
  }

  const inScope = (projectId: string) => !accessibleProjectIds || accessibleProjectIds.includes(projectId);

  const loadPoints = haulTickets
    .filter((t) => inScope(t.projectId) && t.loadSection)
    .map((t) => ({ id: t.id, label: t.paperTicketBarcode, location: t.loadSection!.location }));

  const htsPoints = htsTickets
    .filter((t) => inScope(t.projectId))
    .map((t) => ({ id: t.id, label: t.paperTicketBarcode, location: t.location }));

  const allPoints = [...loadPoints, ...htsPoints];

  if (allPoints.length === 0) {
    return (
      <Box
        sx={{
          height: 320,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 1,
        }}
      >
        <Typography variant="body2" color="text.secondary">
          No located records yet.
        </Typography>
      </Box>
    );
  }

  const bounds: LatLngBoundsExpression = allPoints.map((p) => [p.location.lat, p.location.lng]);

  return (
    <Stack spacing={1}>
      <Box sx={{ height: 360, borderRadius: 1, overflow: 'hidden' }}>
        <MapContainer
          key={scopeKey}
          bounds={bounds}
          boundsOptions={{ padding: [24, 24] }}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={false}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {loadPoints.map((p) => (
            <Marker key={`load-${p.id}`} position={[p.location.lat, p.location.lng]} icon={loadPin}>
              <Popup>Haul Ticket {p.label}</Popup>
            </Marker>
          ))}
          {htsPoints.map((p) => (
            <Marker key={`hts-${p.id}`} position={[p.location.lat, p.location.lng]} icon={htsPin}>
              <Popup>HTS Ticket {p.label}</Popup>
            </Marker>
          ))}
        </MapContainer>
      </Box>
      <Stack direction="row" spacing={2}>
        <Typography variant="caption" color="text.secondary">
          ● Haul ticket loads ({loadPoints.length})
        </Typography>
        <Typography variant="caption" color="text.secondary">
          ● HTS hazards ({htsPoints.length})
        </Typography>
      </Stack>
    </Stack>
  );
}
