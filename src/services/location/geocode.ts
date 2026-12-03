/**
 * Geocoding & Reverse Geocoding Services using OpenStreetMap Nominatim
 * Strictly complies with Nominatim usage policies:
 * - Proper User-Agent identification
 * - Only triggered on explicit location clicks/confirmations or debounced search
 * - Safe error handling: never throws, returns fallback if geocoding fails
 */

export interface GeocodeSearchResult {
  placeId: number;
  displayName: string;
  lat: number;
  lng: number;
  type?: string;
}

/**
 * Forward Geocoding: Search for an address, colony, landmark, or city
 */
export async function searchLocationNominatim(
  query: string
): Promise<GeocodeSearchResult[]> {
  if (!query || query.trim().length < 2) return [];

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
      query.trim()
    )}&limit=5&addressdetails=1`;

    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
        "User-Agent": "CivicFix-App/1.0 (contact@civicfix.gov)",
      },
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      return [];
    }

    const data = await response.json();
    if (!Array.isArray(data)) return [];

    interface RawNominatimItem {
      place_id: number | string;
      display_name: string;
      lat: string;
      lon: string;
      type: string;
    }

    return (data as RawNominatimItem[]).map((item) => ({
      placeId: Number(item.place_id),
      displayName: item.display_name,
      lat: parseFloat(item.lat),
      lng: parseFloat(item.lon),
      type: item.type,
    }));
  } catch {
    return [];
  }
}

/**
 * Reverse Geocoding: Convert coordinates to human-readable address
 */
export async function reverseGeocodeNominatim(
  latitude: number,
  longitude: number
): Promise<string | null> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`;

    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
        "User-Agent": "CivicFix-App/1.0 (contact@civicfix.gov)",
      },
      signal: AbortSignal.timeout(4500),
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    if (!data) return null;

    // Prefer a concise, human-readable address from components if available
    const addr = data.address;
    if (addr) {
      const parts: string[] = [];
      const streetOrRoad =
        addr.road || addr.pedestrian || addr.suburb || addr.neighbourhood;
      if (streetOrRoad) parts.push(streetOrRoad);

      const area = addr.city_district || addr.suburb || addr.commercial;
      if (area && !parts.includes(area)) parts.push(area);

      const city = addr.city || addr.town || addr.village || addr.county;
      if (city && !parts.includes(city)) parts.push(city);

      const state = addr.state;
      if (state && !parts.includes(state)) parts.push(state);

      if (parts.length > 0) {
        return parts.join(", ");
      }
    }

    return data.display_name || null;
  } catch {
    return null;
  }
}
