import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet';
import type { LeafletMouseEvent } from 'leaflet';
import { Box, Typography } from '@mui/material';
import { draggablePinIcon } from '../lib/mapPinIcon';

interface LocationPickerProps {
  lat: number;
  lng: number;
  onChange: (lat: number, lng: number) => void;
  defaultCenter: { lat: number; lng: number };
  defaultZoom?: number;
  height?: number;
}

function ClickHandler({ onSelect }: { onSelect: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e: LeafletMouseEvent) {
      onSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

/** Click (or drag the pin) to set a location — replaces manual lat/lng entry. */
export function LocationPicker({
  lat,
  lng,
  onChange,
  defaultCenter,
  defaultZoom = 11,
  height = 260,
}: LocationPickerProps) {
  const hasPin = lat !== 0 || lng !== 0;
  const center: [number, number] = hasPin ? [lat, lng] : [defaultCenter.lat, defaultCenter.lng];

  return (
    <Box>
      <Box
        sx={{
          height,
          borderRadius: 1,
          overflow: 'hidden',
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
        <MapContainer
          center={center}
          zoom={hasPin ? defaultZoom : 6}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {hasPin && (
            <Marker
              position={[lat, lng]}
              icon={draggablePinIcon}
              draggable
              eventHandlers={{
                dragend: (e) => {
                  const position = e.target.getLatLng();
                  onChange(position.lat, position.lng);
                },
              }}
            />
          )}
          <ClickHandler onSelect={onChange} />
        </MapContainer>
      </Box>
      <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
        {hasPin
          ? `Pinned at ${lat.toFixed(5)}, ${lng.toFixed(5)} — click elsewhere or drag the pin to adjust.`
          : 'Click the map to drop a pin at the site location.'}
      </Typography>
    </Box>
  );
}
