export interface LocationState {
  latitude: number | null;
  longitude: number | null;
  address: string | null;
}

export interface MapCoordinates {
  lat: number;
  lng: number;
}

export interface GeocodeResult {
  address: string | null;
  displayName?: string;
  error?: string;
}

export type MapIssueStatus = "Pending" | "In Progress" | "Resolved";
export type MapIssueSeverity = "Low" | "Medium" | "High";

export interface MapIssue {
  id: string;
  category: string;
  latitude: number;
  longitude: number;
  status: MapIssueStatus;
  severity: MapIssueSeverity;
  title: string;
  location: string;
  reportedAt: string;
  mapX: number;
  mapY: number;
}

