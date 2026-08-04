import { useEffect, useState } from 'react';

interface CurrentLocationState {
  location: { lat: number; lng: number } | null;
  loading: boolean;
  error: string | null;
}

/**
 * Attempts to auto-capture the browser's current position, mirroring the
 * doc's "the app quietly records the exact location" — the caller seeds a
 * `LocationPicker` with the result but the monitor can still click/drag to
 * correct it if permission is denied or accuracy is off.
 */
export function useCurrentLocation(): CurrentLocationState {
  const [state, setState] = useState<CurrentLocationState>({
    location: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    if (!navigator.geolocation) {
      setState({ location: null, loading: false, error: 'Geolocation is not available in this browser.' });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setState({
          location: { lat: position.coords.latitude, lng: position.coords.longitude },
          loading: false,
          error: null,
        });
      },
      (error) => {
        setState({ location: null, loading: false, error: error.message });
      },
      { enableHighAccuracy: true, timeout: 8000 },
    );
  }, []);

  return state;
}
