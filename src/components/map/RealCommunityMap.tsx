"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  MapContainer,
  TileLayer,
  Circle,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import {
  Navigation,
  RotateCcw,
  Layers,
  MapPin,
  ExternalLink,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import { MapIssue } from "@/types/location";
import { MapLegend } from "./map-legend";
import { cn } from "@/lib/utils";
import { DEFAULT_MAP_CENTER, DEFAULT_MAP_ZOOM } from "@/lib/constants/map";
import { getDeviceLocation, locationErrorMessage } from "@/services/location/device-location";
import { toast } from "sonner";

interface RealCommunityMapProps {
  issues: MapIssue[];
  selectedIssue: MapIssue | null;
  onSelectIssue: (issue: MapIssue | null) => void;
  onClearFilters?: () => void;
  className?: string;
}

// Tile layers
const STREET_TILES = {
  url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
};

const SATELLITE_TILES = {
  url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community',
};

// Helper subcomponent to control map movements
function MapController({
  selectedIssue,
  userLocation,
  accuracy,
  resetCenter,
}: {
  selectedIssue: MapIssue | null;
  userLocation: [number, number] | null;
  accuracy: number | null;
  resetCenter: [number, number] | null;
}) {
  const map = useMap();
  const prevSelectedId = useRef<string | null>(null);

  useEffect(() => {
    if (selectedIssue && selectedIssue.id !== prevSelectedId.current) {
      prevSelectedId.current = selectedIssue.id;
      if (selectedIssue.latitude && selectedIssue.longitude) {
        map.flyTo([selectedIssue.latitude, selectedIssue.longitude], 16, {
          duration: 1.2,
        });
      }
    }
  }, [selectedIssue, map]);

  useEffect(() => {
    if (userLocation) {
      if (accuracy && accuracy > 300) {
        map.fitBounds(L.latLng(userLocation).toBounds(accuracy * 2), { padding: [35, 35], maxZoom: 16 });
      } else {
        map.flyTo(userLocation, 16, { duration: 1.2 });
      }
    }
  }, [userLocation, accuracy, map]);

  useEffect(() => {
    if (resetCenter) {
      prevSelectedId.current = null;
      map.flyTo(resetCenter, DEFAULT_MAP_ZOOM);
    }
  }, [resetCenter, map]);

  return null;
}

// Generate colored HTML marker icon based on issue status & category
function createIssueDivIcon(issue: MapIssue, isSelected: boolean) {
  let color = "#f59e0b"; // Pending = Amber
  if (issue.status === "In Progress") color = "#2563eb"; // Blue
  if (issue.status === "Resolved") color = "#16a34a"; // Green

  const isHighPriority = issue.severity === "High";
  const size = isSelected ? 42 : 32;

  const html = `
    <div class="animate-marker-drop" style="
      position: relative;
      width: ${size}px;
      height: ${size}px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: transform 0.2s ease;
    ">
      ${
        isHighPriority
          ? `<span class="animate-priority-ring" style="
              position: absolute;
              inset: -5px;
              border-radius: 50%;
              border: 2px solid #ef4444;
              pointer-events: none;
            "></span>`
          : ""
      }
      <div style="
        width: ${size}px;
        height: ${size}px;
        background-color: ${color};
        border: 3px solid #ffffff;
        border-radius: 50%;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35);
        display: flex;
        align-items: center;
        justify-content: center;
        color: #ffffff;
        ${isSelected ? "outline: 3px solid #0f172a; outline-offset: 2px;" : ""}
      ">
        <div style="
          width: 8px;
          height: 8px;
          background: #ffffff;
          border-radius: 50%;
        "></div>
      </div>
      <div style="
        position: absolute;
        bottom: -6px;
        left: 50%;
        transform: translateX(-50%);
        width: 0;
        height: 0;
        border-left: 6px solid transparent;
        border-right: 6px solid transparent;
        border-top: 8px solid ${color};
      "></div>
    </div>
  `;

  return L.divIcon({
    html,
    className: "custom-issue-marker",
    iconSize: [size, size + 6],
    iconAnchor: [size / 2, size + 6],
    popupAnchor: [0, -(size + 8)],
  });
}

export function RealCommunityMap({
  issues,
  selectedIssue,
  onSelectIssue,
  className,
}: RealCommunityMapProps) {
  const [mapType, setMapType] = useState<"streets" | "satellite">("streets");
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [resetCenter, setResetCenter] = useState<[number, number] | null>(null);
  const locationRequest = useRef(0);
  useEffect(() => () => { locationRequest.current++; }, []);

  // Report overview, not the device position.
  const defaultCenter = useMemo<[number, number]>(() => {
    if (issues.length > 0 && issues[0].latitude && issues[0].longitude) {
      return [issues[0].latitude, issues[0].longitude];
    }
    return DEFAULT_MAP_CENTER;
  }, [issues]);

  const handleLocateMe = async () => {
    const request = ++locationRequest.current;
    setIsLocating(true);
    setLocationError(null);
    try {
      const pos = await getDeviceLocation();
      if (request !== locationRequest.current) return;
      setUserLocation([pos.coords.latitude, pos.coords.longitude]);
      setAccuracy(pos.coords.accuracy);
      if (pos.coords.accuracy > 300) toast.info("Approximate location found. The circle shows the estimated accuracy.");
      else toast.info("Device location estimate received. Check that the map matches your area.");
    } catch (error) {
      if (request !== locationRequest.current) return;
      setLocationError(locationErrorMessage(error));
    } finally {
      if (request === locationRequest.current) setIsLocating(false);
    }
  };

  const handleReset = () => {
    locationRequest.current++;
    setIsLocating(false);
    setLocationError(null);
    onSelectIssue(null);
    setUserLocation(null);
    setAccuracy(null);
    setResetCenter([...defaultCenter]);
  };

  return (
    <div
      className={cn(
        "relative w-full h-[360px] sm:h-[480px] lg:h-[600px] rounded-2xl border border-line overflow-hidden shadow-2xs bg-surface-muted",
        className
      )}
    >
      <MapContainer
        center={defaultCenter}
        zoom={issues.length > 0 ? 13 : DEFAULT_MAP_ZOOM}
        scrollWheelZoom={true}
        attributionControl={false}
        className="w-full h-full z-0"
      >
        <TileLayer
          url={mapType === "streets" ? STREET_TILES.url : SATELLITE_TILES.url}
          attribution={mapType === "streets" ? STREET_TILES.attribution : SATELLITE_TILES.attribution}
          maxZoom={19}
        />

        <MapController
          selectedIssue={selectedIssue}
          userLocation={userLocation}
          accuracy={accuracy}
          resetCenter={resetCenter}
        />

        {userLocation && accuracy !== null && accuracy > 0 && (
          <Circle center={userLocation} radius={accuracy} pathOptions={{ color: "#2563eb", fillOpacity: 0.08, weight: 1 }} />
        )}
        {/* Device location marker */}
        {userLocation && (
          <Marker
            position={userLocation}
            icon={L.divIcon({
              className: "user-gps-pulse",
              html: `
                <div style="position: relative; width: 22px; height: 22px; display: flex; align-items: center; justify-content: center;">
                  <span style="position: absolute; width: 24px; height: 24px; border-radius: 50%; background: #3b82f6; opacity: 0.4; animation: ping 1.5s cubic-bezier(0,0,0.2,1) infinite;"></span>
                  <span style="width: 14px; height: 14px; border-radius: 50%; background: #2563eb; border: 2.5px solid #ffffff; box-shadow: 0 2px 6px rgba(0,0,0,0.3);"></span>
                </div>
              `,
              iconSize: [22, 22],
              iconAnchor: [11, 11],
            })}
          >
            <Popup>
              <div className="text-xs p-1 font-sans">
                <strong className="text-text block mb-0.5">Device location estimate</strong>
                <span className="text-text-muted">Device estimate: within about {Math.round(accuracy ?? 0)} metres</span>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Render all real civic issue markers */}
        {issues.map((issue) => {
          if (!issue.latitude || !issue.longitude) return null;
          const isSelected = selectedIssue?.id === issue.id;

          return (
            <Marker
              key={issue.id}
              position={[issue.latitude, issue.longitude]}
              icon={createIssueDivIcon(issue, isSelected)}
              eventHandlers={{
                click: () => onSelectIssue(issue),
              }}
            >
              <Popup className="civic-map-popup">
                <div className="p-3 max-w-[260px] font-sans space-y-2 select-text">
                  <div className="flex items-center justify-between gap-2 border-b border-border pb-1.5">
                    <span className="text-xs font-bold text-primary uppercase tracking-wider">
                      {issue.category}
                    </span>
                    <span
                      className={cn(
                        "px-1.5 py-0.5 rounded text-xs font-semibold uppercase",
                        issue.status === "Pending" && "bg-status-pending-bg text-status-pending-fg border border-status-pending-border",
                        issue.status === "In Progress" && "bg-status-progress-bg text-status-progress-fg border border-status-progress-border",
                        issue.status === "Resolved" && "bg-status-resolved-bg text-status-resolved-fg border border-status-resolved-border"
                      )}
                    >
                      {issue.status}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-text leading-snug line-clamp-2">
                      {issue.title}
                    </h4>
                    <p className="text-xs text-text-muted flex items-center gap-1 mt-1 truncate">
                      <MapPin className="w-3 h-3 text-muted-foreground shrink-0" />
                      <span className="truncate">{issue.location}</span>
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-xs text-text-muted pt-1">
                    <span>Severity: <strong className="font-semibold text-foreground">{issue.severity}</strong></span>
                    <span>{issue.reportedAt}</span>
                  </div>

                  <div className="pt-1.5 border-t border-border flex items-center justify-between gap-2">
                    <Link
                      href={`/complaints/${issue.id}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                    >
                      <span>Full Details</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>

                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${issue.latitude},${issue.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-text-muted hover:text-text inline-flex items-center gap-0.5"
                    >
                      <span>Maps</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Floating Map Controls Toolbar */}
      <div className="absolute top-3.5 right-3.5 z-20 flex flex-col gap-2">
        {/* Street / Satellite Toggle */}
        <button
          type="button"
          onClick={() => setMapType((prev) => (prev === "streets" ? "satellite" : "streets"))}
          aria-label="Toggle satellite view"
          title={mapType === "streets" ? "Switch to Satellite" : "Switch to Streets"}
          className="frosted-panel glass-overlay h-9 px-3 rounded-xl border border-line hover:bg-surface-muted/80 text-text text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors duration-300 active:scale-95"
        >
          <Layers className="w-4 h-4 text-brand-600" />
          <span className="capitalize">{mapType === "streets" ? "Satellite" : "Street"}</span>
        </button>

        {/* Locate Me (GPS) */}
        <button
          type="button"
          onClick={handleLocateMe}
          disabled={isLocating}
          aria-label="Find my current location"
          title="Find my current location"
          className="frosted-panel glass-overlay h-9 w-9 rounded-xl border border-line hover:bg-surface-muted/80 text-text flex items-center justify-center cursor-pointer transition-colors duration-300 active:scale-95 disabled:opacity-50"
        >
          <Navigation className={cn("w-4 h-4 text-brand-600", isLocating && "animate-spin")} />
        </button>

        {/* Reset View */}
        <button
          type="button"
          onClick={handleReset}
          aria-label="Reset map view"
          title="Reset View"
          className="frosted-panel glass-overlay h-9 w-9 rounded-xl border border-line hover:bg-surface-muted/80 text-text flex items-center justify-center cursor-pointer transition-colors duration-300 active:scale-95"
        >
          <RotateCcw className="w-4 h-4 text-text-muted" />
        </button>
      </div>

      {/* Empty Issues Banner if 0 complaints */}
      {issues.length === 0 && (
        <div className="frosted-panel glass-overlay absolute top-3.5 left-3.5 z-20 border border-line rounded-xl py-2 px-3.5 text-xs text-text flex items-center gap-2">
          <MapPin className="w-3.5 h-3.5 text-brand-600" />
          <span>No complaints reported on the map yet.</span>
        </div>
      )}

      {locationError && (
        <div role="alert" className="absolute inset-x-3 bottom-14 z-30 rounded-xl border border-status-urgent-border bg-status-urgent-bg p-3 text-sm text-status-urgent-fg">
          {locationError}
        </div>
      )}
      {/* Bottom Map Legend */}
      <div className="absolute bottom-3 left-3 z-20">
        <MapLegend />
      </div>
    </div>
  );
}

export default RealCommunityMap;

