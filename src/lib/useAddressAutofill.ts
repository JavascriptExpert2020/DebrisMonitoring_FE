import { useEffect, useRef } from 'react';
import { reverseGeocode } from './geocode';

/**
 * Fills the address field from GPS once a location is captured (or the pin
 * is dragged), but never overwrites text the user typed themselves.
 */
export function useAddressAutofill(lat: number, lng: number, setAddress: (value: string) => void) {
  const userEdited = useRef(false);
  const lastLookedUp = useRef<string | null>(null);

  useEffect(() => {
    if (lat === 0 && lng === 0) return;
    const key = `${lat},${lng}`;
    if (lastLookedUp.current === key) return;
    lastLookedUp.current = key;

    let cancelled = false;
    reverseGeocode(lat, lng).then((result) => {
      if (!cancelled && result && !userEdited.current) {
        setAddress(result);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [lat, lng, setAddress]);

  return {
    markUserEdited: () => {
      userEdited.current = true;
    },
  };
}
