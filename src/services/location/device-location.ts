/** Request a device position without assuming the device has a GPS receiver. */
export async function getDeviceLocation(): Promise<GeolocationPosition> {
  if (typeof window === "undefined" || !window.isSecureContext) {
    throw new Error("Location needs a secure connection. Open CivicFix using HTTPS or localhost, or select a location on the map.");
  }
  if (!navigator.geolocation) {
    throw new Error("This browser cannot provide your location. Search an address or select a location on the map.");
  }

  const request = (options: PositionOptions) =>
    new Promise<GeolocationPosition>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, options);
    });

  try {
    const first = await request({ enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
    if (first.coords.accuracy <= 300) return first;
    // Retry once when an imprecise network estimate arrives first.
    try {
      const refined = await request({ enableHighAccuracy: true, timeout: 10000, maximumAge: 0 });
      return refined.coords.accuracy < first.coords.accuracy ? refined : first;
    } catch {
      return first;
    }
  } catch (error) {
    // Never retry a denial or an unexpected error. The fallback allows a fresh
    // network-based position when a fresh high-accuracy fix is unavailable.
    const code = (error as GeolocationPositionError)?.code;
    if (code !== 2 && code !== 3) throw error;
    return request({ enableHighAccuracy: false, timeout: 12000, maximumAge: 0 });
  }
}

export function locationErrorMessage(error: unknown): string {
  const code = (error as GeolocationPositionError)?.code;
  if (code === 1) return "Location access is blocked. Allow Location in this site's browser settings and enable Location services in your laptop settings, then try again. You can also search an address or place the pin manually.";
  if (code === 2) return "Your device could not determine its location. Check your connection and system Location services, or select the location manually.";
  if (code === 3) return "Location detection timed out. Try again, search an address, or select the location manually.";
  return error instanceof Error ? error.message : "Could not detect your location. Please select it manually.";
}
