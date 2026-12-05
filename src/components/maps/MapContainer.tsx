"use client";

import React, { useEffect } from "react";
import "leaflet/dist/leaflet.css";
import {
  MapContainer as LeafletMap,
  TileLayer,
  useMapEvents,
  useMap,
} from "react-leaflet";
import {
  DEFAULT_MAP_LATITUDE,
  DEFAULT_MAP_LONGITUDE,
  DEFAULT_MAP_ZOOM,
  OSM_TILE_URL,
  OSM_ATTRIBUTION,
} from "@/lib/constants/map";
import { LocationMarker } from "./LocationMarker";
import { cn } from "@/lib/utils";

interface MapContainerProps {
  latitude: number | null;
  longitude: number | null;
  address?: string | null;
  onSelectLocation: (lat: number, lng: number) => void;
  className?: string;
  zoom?: number;
  accuracy?: number | null;
}

function ResetOverview({ hasLocation }: { hasLocation: boolean }) {
  const map = useMap();
  useEffect(() => {
    if (!hasLocation) {
      map.setView([DEFAULT_MAP_LATITUDE, DEFAULT_MAP_LONGITUDE], DEFAULT_MAP_ZOOM);
    }
  }, [hasLocation, map]);
  return null;
}

/**
 * Click handler subcomponent inside React Leaflet context
 */
function MapClickHandler({
  onSelectLocation,
}: {
  onSelectLocation: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      onSelectLocation(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export function MapContainer({
  latitude,
  longitude,
  address,
  onSelectLocation,
  className,
  zoom = DEFAULT_MAP_ZOOM,
  accuracy,
}: MapContainerProps) {
  const centerLat = latitude ?? DEFAULT_MAP_LATITUDE;
  const centerLng = longitude ?? DEFAULT_MAP_LONGITUDE;

  return (
    <div
      className={cn(
        "relative w-full h-[320px] sm:h-[400px] rounded-2xl overflow-hidden border border-line shadow-rest bg-surface-muted",
        className
      )}
    >
      <LeafletMap
        center={[centerLat, centerLng]}
        zoom={zoom}
        scrollWheelZoom={false}
        attributionControl={false}
        className="w-full h-full z-0"
      >
        <TileLayer
          url={OSM_TILE_URL}
          attribution={OSM_ATTRIBUTION}
          maxZoom={19}
        />

        <MapClickHandler onSelectLocation={onSelectLocation} />
        <ResetOverview hasLocation={latitude !== null && longitude !== null} />

        {latitude !== null && longitude !== null && (
          <LocationMarker
            latitude={latitude}
            longitude={longitude}
            address={address}
            shouldPan={true}
            onDragEnd={onSelectLocation}
            accuracy={accuracy}
          />
        )}
      </LeafletMap>
    </div>
  );
}

export default MapContainer;
