/**
 * CivicFix Map Configuration Constants
 * Easy to configure through environment variables or defaults.
 */

// Broad overview only; never treated as the device or report location.
export const DEFAULT_MAP_LATITUDE =
  Number(process.env.NEXT_PUBLIC_DEFAULT_MAP_LATITUDE) || 22.5;

export const DEFAULT_MAP_LONGITUDE =
  Number(process.env.NEXT_PUBLIC_DEFAULT_MAP_LONGITUDE) || 79;

export const DEFAULT_MAP_ZOOM =
  Number(process.env.NEXT_PUBLIC_DEFAULT_MAP_ZOOM) || 5;

export const DEFAULT_MAP_CENTER: [number, number] = [
  DEFAULT_MAP_LATITUDE,
  DEFAULT_MAP_LONGITUDE,
];

// Standard OpenStreetMap tiles & attribution
export const OSM_TILE_URL =
  "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

export const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors';
