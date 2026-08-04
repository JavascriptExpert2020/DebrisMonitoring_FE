import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import { Box, Typography } from '@mui/material';
import type { GeoLocation } from '../../../types/domain';
import { defaultPinIcon } from '../../../lib/mapPinIcon';

interface LocationMapProps {
  location: GeoLocation;
  height?: number;
}

export function LocationMap({ location, height = 220 }: LocationMapProps) {
  return (
    <Box sx={{ height, borderRadius: 1, overflow: 'hidden' }}>
      <MapContainer
        center={[location.lat, location.lng]}
        zoom={16}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={[location.lat, location.lng]} icon={defaultPinIcon}>
          <Popup>
            <Typography variant="body2">{location.address ?? 'Recorded location'}</Typography>
          </Popup>
        </Marker>
      </MapContainer>
    </Box>
  );
}
