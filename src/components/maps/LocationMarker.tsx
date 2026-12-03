"use client";

import React, { useEffect, useMemo, useRef } from "react";
import L from "leaflet";
import { Marker, Popup, useMap, Circle } from "react-leaflet";

interface LocationMarkerProps {
  latitude: number;
  longitude: number;
  address?: string | null;
  shouldPan?: boolean;
  onDragEnd?: (lat: number, lng: number) => void;
  accuracy?: number | null;
}

export function LocationMarker({
  latitude,
  longitude,
  address,
  shouldPan = true,
  onDragEnd,
  accuracy,
}: LocationMarkerProps) {
  const map = useMap();
  const markerRef = useRef<L.Marker | null>(null);

  // Smoothly center the map on marker when coordinates change
  useEffect(() => {
    if (
      shouldPan &&
      typeof latitude === "number" &&
      typeof longitude === "number"
    ) {
      if (accuracy && accuracy > 300) {
        map.fitBounds(L.latLng(latitude, longitude).toBounds(accuracy * 2), { padding: [35, 35], maxZoom: 16 });
      } else {
        map.flyTo([latitude, longitude], Math.max(map.getZoom(), 16), { duration: 0.8 });
      }
    }
  }, [latitude, longitude, accuracy, shouldPan, map]);

  // Clean Leaflet marker icon using SVG
  const icon = useMemo(() => {
    return L.divIcon({
      className: "civic-location-marker",
      html: `
        <div class="animate-marker-drop" style="position: relative; width: 38px; height: 38px; display: flex; align-items: center; justify-content: center; cursor: grab;">
          <svg viewBox="0 0 24 24" width="38" height="38" fill="#16a34a" style="filter: drop-shadow(0 4px 8px rgba(0,0,0,0.4));">
            <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
          </svg>
          <div style="position: absolute; top: 10px; width: 6px; height: 6px; background: #ffffff; border-radius: 50%;"></div>
        </div>
      `,
      iconSize: [38, 38],
      iconAnchor: [19, 38],
      popupAnchor: [0, -38],
    });
  }, []);

  const eventHandlers = useMemo(
    () => ({
      dragend() {
        const marker = markerRef.current;
        if (marker && onDragEnd) {
          const latLng = marker.getLatLng();
          onDragEnd(latLng.lat, latLng.lng);
        }
      },
    }),
    [onDragEnd]
  );

  return (
    <>
      {/* Accuracy radius circle if available and large */}
      {accuracy && accuracy > 30 && (
        <Circle
          center={[latitude, longitude]}
          radius={Math.min(accuracy, 2000)}
          pathOptions={{
            color: "#16a34a",
            fillColor: "#22c55e",
            fillOpacity: 0.12,
            weight: 1.5,
            dashArray: "4 4",
          }}
        />
      )}

      <Marker
        ref={markerRef}
        position={[latitude, longitude]}
        icon={icon}
        draggable={Boolean(onDragEnd)}
        eventHandlers={eventHandlers}
      >
        <Popup autoPan={false}>
          <div className="p-1 font-sans text-xs min-w-[160px] max-w-[220px]">
            <strong className="text-text font-bold block mb-0.5">
              Selected Location
            </strong>
            {address ? (
              <p className="text-text-muted text-xs leading-snug">{address}</p>
            ) : (
              <span className="text-text-subtle text-xs font-mono">
                {latitude.toFixed(5)}, {longitude.toFixed(5)}
              </span>
            )}
            {onDragEnd && (
              <div className="mt-1.5 pt-1 border-t border-slate-100 text-xs text-brand-700 dark:text-brand-300 font-medium">
                💡 Drag this pin to adjust your exact spot
              </div>
            )}
          </div>
        </Popup>
      </Marker>
    </>
  );
}

export default LocationMarker;
