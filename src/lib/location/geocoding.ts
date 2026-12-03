/**
 * Server-side Reverse Geocoding Utility
 * Converts latitude and longitude coordinates into a human-readable address.
 * Never throws: falls back safely to coordinate format if external API fails.
 */
export async function reverseGeocode(
  latitude: number,
  longitude: number
): Promise<string> {
  const fallbackAddress = `Location (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`;

  try {
    const apiKey = process.env.GEOCODING_API_KEY;

    if (apiKey && apiKey.trim()) {
      // If Google Maps / Google Geocoding API key is provided
      const googleUrl = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${apiKey}`;
      const res = await fetch(googleUrl, { signal: AbortSignal.timeout(3000) });
      if (res.ok) {
        const data = await res.json();
        if (data.results && data.results[0]?.formatted_address) {
          return data.results[0].formatted_address;
        }
      }
    }

    // Free OpenStreetMap Nominatim reverse geocoding fallback
    const osmUrl = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`;
    const res = await fetch(osmUrl, {
      headers: {
        "User-Agent": "CivicFix-App/1.0",
      },
      signal: AbortSignal.timeout(3000),
    });

    if (res.ok) {
      const data = await res.json();
      if (data?.display_name) {
        return data.display_name;
      }
    }
  } catch {
    // Graceful fallback: Do not prevent complaint submission
  }

  return fallbackAddress;
}
