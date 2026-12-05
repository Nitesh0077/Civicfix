"use client";

import React, { useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { ExternalLink, Navigation } from "lucide-react";
import { cn } from "@/lib/utils";

interface RealMiniMapProps {
  latitude: number;
  longitude: number;
  address?: string;
  className?: string;
}

// Custom mini map pin
const miniMapPin = L.divIcon({
  className: "custom-mini-map-pin",
  html: `
    <div style="
      position: relative;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
    ">
      <div style="
        width: 30px;
        height: 30px;
        background-color: #16a34a;
        border: 2.5px solid #ffffff;
        border-radius: 50%;
        box-shadow: 0 4px 10px rgba(0, 0, 0, 0.35);
        display: flex;
        align-items: center;
        justify-content: center;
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
        bottom: -5px;
        left: 50%;
        transform: translateX(-50%);
        width: 0;
        height: 0;
        border-left: 5px solid transparent;
        border-right: 5px solid transparent;
        border-top: 6px solid #16a34a;
      "></div>
    </div>
  `,
  iconSize: [32, 38],
  iconAnchor: [16, 38],
  popupAnchor: [0, -38],
});

function RecenterMap({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], 15);
  }, [lat, lng, map]);
  return null;
}

export default function RealMiniMap({
  latitude,
  longitude,
  address,
  className,
}: RealMiniMapProps) {
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;

  return (
    <div className={cn("relative w-full h-44 sm:h-52 rounded-xl overflow-hidden border border-line bg-muted group", className)}>
      <MapContainer
        center={[latitude, longitude]}
        zoom={15}
        scrollWheelZoom={false}
        dragging={true}
        attributionControl={false}
        className="w-full h-full z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />
        <RecenterMap lat={latitude} lng={longitude} />
        <Marker position={[latitude, longitude]} icon={miniMapPin}>
          {address && (
            <Popup>
              <div className="text-xs font-sans p-1">
                <strong className="text-text block mb-0.5">Complaint Location</strong>
                <p className="text-muted-foreground line-clamp-2">{address}</p>
              </div>
            </Popup>
          )}
        </Marker>
      </MapContainer>

      {/* Floating button to open in Google Maps */}
      <a
        href={googleMapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute top-2.5 right-2.5 z-10 px-2.5 py-1.5 rounded-lg bg-surface/95 backdrop-blur-xs border border-line shadow-sm text-xs font-semibold text-text hover:bg-surface-muted transition-colors flex items-center gap-1.5"
        title="Open in Google Maps"
      >
        <Navigation className="w-3 h-3 text-primary" />
        <span>Directions</span>
        <ExternalLink className="w-2.5 h-2.5 text-muted-foreground" />
      </a>
    </div>
  );
}

