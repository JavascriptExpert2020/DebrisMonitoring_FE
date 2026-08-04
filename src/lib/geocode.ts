/**
 * Reverse geocoding via OpenStreetMap's Nominatim — free, no API key. Best
 * effort only: on any failure (offline, rate limit, no match) callers get
 * `null` and fall back to manual address entry.
 */
export async function reverseGeocode(lat: number, lng: number): Promise<string | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=0`,
      { headers: { Accept: 'application/json' } },
    );
    if (!res.ok) return null;
    const data: unknown = await res.json();
    if (data && typeof data === 'object' && 'display_name' in data) {
      const name = (data as { display_name: unknown }).display_name;
      return typeof name === 'string' ? name : null;
    }
    return null;
  } catch {
    return null;
  }
}
