"use client";

import React, { useState, useRef, useCallback, useMemo } from "react";
import { MockComplaint } from "@/types/complaint.types";
import { AdminMapMarker } from "./AdminMapMarker";
import { AdminMapPopup } from "./AdminMapPopup";
import { MapControls } from "./MapControls";
import { MapLegend } from "./MapLegend";
import { MapIssueCount } from "./MapIssueCount";
import { cn } from "@/lib/utils";

interface AdminMapProps {
  complaints: MockComplaint[];
  totalComplaintsCount?: number;
  selectedComplaint: MockComplaint | null;
  onSelectComplaint: (complaint: MockComplaint | null) => void;
  className?: string;
}

// Bounding box for mapping coordinates in Pilani/City region
const MIN_LAT = 28.3450;
const MAX_LAT = 28.3800;
const MIN_LNG = 75.5800;
const MAX_LNG = 75.6300;

interface PositionedComplaint {
  complaint: MockComplaint;
  mapX: number; // 0-100 percentage
  mapY: number; // 0-100 percentage
}

interface ClusterGroup {
  id: string;
  mapX: number;
  mapY: number;
  items: PositionedComplaint[];
}

export function AdminMap({
  complaints,
  totalComplaintsCount,
  selectedComplaint,
  onSelectComplaint,
  className,
}: AdminMapProps) {
  const [zoom, setZoom] = useState(1);
  const [manualPan, setManualPan] = useState<{ selectedId: string | null; x: number; y: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const mapContainerRef = useRef<HTMLDivElement>(null);

  // Convert complaints with lat/lng to percentage coordinates
  const positionedComplaints: PositionedComplaint[] = useMemo(() => {
    return complaints.map((c) => {
      let lat = c.coordinates?.lat;
      let lng = c.coordinates?.lng;

      // Fallback deterministic coordinates if missing
      if (!lat || !lng) {
        const hash = c.id.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
        lat = MIN_LAT + (hash % 100) * 0.0003;
        lng = MIN_LNG + ((hash * 7) % 100) * 0.00045;
      }

      // Normalized percentage mapping (clamped between 8% and 92%)
      const xPct = Math.min(
        92,
        Math.max(8, ((lng - MIN_LNG) / (MAX_LNG - MIN_LNG)) * 84 + 8)
      );
      const yPct = Math.min(
        92,
        Math.max(8, (1 - (lat - MIN_LAT) / (MAX_LAT - MIN_LAT)) * 84 + 8)
      );

      return {
        complaint: c,
        mapX: xPct,
        mapY: yPct,
      };
    });
  }, [complaints]);

  // Clustering calculation (Section 12):
  // When zoom <= 1.25, cluster items within 6% distance of each other
  const { clusters, unclustered } = useMemo(() => {
    if (zoom > 1.25) {
      return { clusters: [] as ClusterGroup[], unclustered: positionedComplaints };
    }

    const clusterRadius = 6.5; // percentage distance threshold
    const visited = new Set<string>();
    const clusterList: ClusterGroup[] = [];
    const singleList: PositionedComplaint[] = [];

    for (let i = 0; i < positionedComplaints.length; i++) {
      const current = positionedComplaints[i];
      if (visited.has(current.complaint.id)) continue;

      const group: PositionedComplaint[] = [current];
      visited.add(current.complaint.id);

      for (let j = i + 1; j < positionedComplaints.length; j++) {
        const neighbor = positionedComplaints[j];
        if (visited.has(neighbor.complaint.id)) continue;

        const dx = current.mapX - neighbor.mapX;
        const dy = current.mapY - neighbor.mapY;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist <= clusterRadius) {
          group.push(neighbor);
          visited.add(neighbor.complaint.id);
        }
      }

      if (group.length > 1) {
        const avgX = group.reduce((acc, p) => acc + p.mapX, 0) / group.length;
        const avgY = group.reduce((acc, p) => acc + p.mapY, 0) / group.length;
        clusterList.push({
          id: `cluster-${current.complaint.id}-${group.length}`,
          mapX: avgX,
          mapY: avgY,
          items: group,
        });
      } else {
        singleList.push(current);
      }
    }

    return { clusters: clusterList, unclustered: singleList };
  }, [positionedComplaints, zoom]);

  const selectedId = selectedComplaint?.id ?? null;

  const pan = useMemo(() => {
    if (manualPan && manualPan.selectedId === selectedId) {
      return { x: manualPan.x, y: manualPan.y };
    }
    if (selectedComplaint) {
      const found = positionedComplaints.find((p) => p.complaint.id === selectedComplaint.id);
      if (found) {
        const targetX = (50 - found.mapX) * 4;
        const targetY = (50 - found.mapY) * 3;
        return {
          x: Math.max(-180, Math.min(180, targetX)),
          y: Math.max(-140, Math.min(140, targetY)),
        };
      }
    }
    return { x: 0, y: 0 };
  }, [manualPan, selectedId, selectedComplaint, positionedComplaints]);

  // Zoom controls
  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 0.25, 2.2));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 0.25, 0.75));
  const handleResetView = () => {
    setZoom(1);
    setManualPan({ selectedId: null, x: 0, y: 0 });
    onSelectComplaint(null);
  };

  const handleFitAll = () => {
    setZoom(1);
    setManualPan({ selectedId, x: 0, y: 0 });
  };

  // Mouse pan/drag handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isDragging) return;
      setManualPan({
        selectedId,
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    },
    [isDragging, dragStart, selectedId]
  );

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Handle clicking a cluster -> zoom in to expand
  const handleClusterClick = (cluster: ClusterGroup) => {
    setZoom((prev) => Math.min(prev + 0.5, 1.8));
    const targetX = (50 - cluster.mapX) * 4;
    const targetY = (50 - cluster.mapY) * 3;
    setManualPan({ selectedId, x: targetX, y: targetY });
  };

  return (
    <div
      ref={mapContainerRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      className={cn(
        "relative w-full h-[480px] sm:h-[580px] lg:h-[660px] rounded-2xl overflow-hidden border border-line shadow-rest select-none bg-surface-muted transition-colors",
        isDragging ? "cursor-grabbing" : "cursor-grab",
        className
      )}
      role="region"
      aria-label="Interactive Community Issue Map"
    >
      {/* Scalable & Pannable Vector Map Canvas */}
      <div
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: "center center",
          transition: isDragging ? "none" : "transform 0.25s ease-out",
        }}
        className="absolute inset-0 w-full h-full"
      >
        {/* Base Cartographic SVG Grid Layer */}
        <svg
          className="absolute inset-0 w-full h-full"
          preserveAspectRatio="none"
          viewBox="0 0 1000 600"
        >
          {/* Base Landmass */}
          <rect width="1000" height="600" fill="var(--surface-muted)" />

          {/* Urban Green Parks */}
          <rect
            x="680"
            y="180"
            width="240"
            height="160"
            rx="20"
            fill="var(--brand-100)"
            stroke="var(--brand-200)"
            strokeWidth="2"
          />
          <text x="730" y="270" fill="var(--primary)" fontSize="13" fontWeight="700">
            Central Park & Grounds
          </text>

          <rect
            x="100"
            y="70"
            width="180"
            height="130"
            rx="16"
            fill="var(--brand-100)"
            stroke="var(--brand-200)"
            strokeWidth="2"
          />
          <text x="140" y="140" fill="var(--primary)" fontSize="12" fontWeight="600">
            Station Green
          </text>

          {/* Waterway / Canal */}
          <path
            d="M 0 450 C 250 410 400 480 650 430 T 1000 460"
            stroke="#BAE6FD"
            strokeWidth="36"
            fill="none"
          />
          <path
            d="M 0 450 C 250 410 400 480 650 430 T 1000 460"
            stroke="#7DD3FC"
            strokeWidth="6"
            fill="none"
          />
          <text x="450" y="445" fill="#0284C7" fontSize="11" fontWeight="600" fontStyle="italic">
            Pilani Canal Corridor
          </text>

          {/* Secondary Street Grid */}
          <line x1="80" y1="0" x2="80" y2="600" stroke="var(--surface-raised)" strokeWidth="8" />
          <line x1="220" y1="0" x2="220" y2="600" stroke="var(--surface-raised)" strokeWidth="8" />
          <line x1="380" y1="0" x2="380" y2="600" stroke="var(--surface-raised)" strokeWidth="8" />
          <line x1="540" y1="0" x2="540" y2="600" stroke="var(--surface-raised)" strokeWidth="8" />
          <line x1="720" y1="0" x2="720" y2="600" stroke="var(--surface-raised)" strokeWidth="8" />
          <line x1="880" y1="0" x2="880" y2="600" stroke="var(--surface-raised)" strokeWidth="8" />

          <line x1="0" y1="90" x2="1000" y2="90" stroke="var(--surface-raised)" strokeWidth="8" />
          <line x1="0" y1="220" x2="1000" y2="220" stroke="var(--surface-raised)" strokeWidth="8" />
          <line x1="0" y1="360" x2="1000" y2="360" stroke="var(--surface-raised)" strokeWidth="8" />
          <line x1="0" y1="510" x2="1000" y2="510" stroke="var(--surface-raised)" strokeWidth="8" />

          {/* Major Arterial Roads */}
          <path
            d="M 0 280 L 1000 280"
            stroke="var(--surface-raised)"
            strokeWidth="18"
            strokeLinecap="round"
          />
          <path
            d="M 0 280 L 1000 280"
            stroke="#F59E0B"
            strokeWidth="3"
            strokeDasharray="14 10"
          />

          <path
            d="M 480 0 L 480 600"
            stroke="var(--surface-raised)"
            strokeWidth="18"
            strokeLinecap="round"
          />
          <path
            d="M 480 0 L 480 600"
            stroke="#F59E0B"
            strokeWidth="3"
            strokeDasharray="14 10"
          />

          {/* Landmark Place Names */}
          <text x="495" y="270" fill="var(--text)" fontSize="13" fontWeight="800">
            City Center Circle
          </text>
          <text x="95" y="270" fill="var(--text-muted)" fontSize="11" fontWeight="700">
            Sector 4 Market
          </text>
          <text x="50" y="50" fill="var(--text-muted)" fontSize="11" fontWeight="600">
            Railway Station Link
          </text>
          <text x="750" y="100" fill="var(--text-muted)" fontSize="11" fontWeight="600">
            North Bypass Ave
          </text>
        </svg>

        {/* Cluster Markers */}
        {clusters.map((cluster) => (
          <AdminMapMarker
            key={cluster.id}
            clusterCount={cluster.items.length}
            mapX={cluster.mapX}
            mapY={cluster.mapY}
            onClick={(e) => {
              e.stopPropagation();
              handleClusterClick(cluster);
            }}
          />
        ))}

        {/* Individual Issue Markers */}
        {unclustered.map(({ complaint, mapX, mapY }) => (
          <AdminMapMarker
            key={complaint.id}
            complaint={complaint}
            isSelected={selectedComplaint?.id === complaint.id}
            mapX={mapX}
            mapY={mapY}
            onClick={(e) => {
              e.stopPropagation();
              onSelectComplaint(complaint);
            }}
          />
        ))}
      </div>

      {/* Floating Header: Issue Count */}
      <div className="absolute top-3.5 left-3.5 z-30">
        <MapIssueCount
          count={complaints.length}
          totalCount={totalComplaintsCount}
        />
      </div>

      {/* Floating Map Controls: Zoom & Fit */}
      <div className="absolute top-3.5 right-3.5 z-30">
        <MapControls
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          onResetView={handleResetView}
          onFitAll={handleFitAll}
          canZoomIn={zoom < 2.2}
          canZoomOut={zoom > 0.75}
        />
      </div>

      {/* Floating Bottom: Legend */}
      <div className="absolute bottom-3.5 left-3.5 z-30 hidden sm:block">
        <MapLegend />
      </div>

      {/* Active Marker Detail Popup */}
      {selectedComplaint && (
        <div className="absolute bottom-4 right-4 z-40 max-w-sm">
          <AdminMapPopup
            complaint={selectedComplaint}
            onClose={() => onSelectComplaint(null)}
          />
        </div>
      )}
    </div>
  );
}

export default AdminMap;
