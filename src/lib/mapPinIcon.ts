import L from 'leaflet';

// Inline SVG pin avoids depending on Leaflet's default marker image assets,
// which don't resolve correctly through Vite's bundler without extra config.
export function createPinIcon(color: string) {
  return L.divIcon({
    className: '',
    html: `<svg width="28" height="28" viewBox="0 0 24 24" fill="${color}" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 2C7.6 2 4 5.6 4 10c0 5.4 7 11.5 7.3 11.8a1 1 0 0 0 1.4 0C13 21.5 20 15.4 20 10c0-4.4-3.6-8-8-8zm0 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6z"/>
    </svg>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
  });
}

export const defaultPinIcon = createPinIcon('#B4622B');
export const draggablePinIcon = createPinIcon('#1F5C8B');
