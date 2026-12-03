"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import {
  Navigation,
  MapPin,
  Loader2,
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  Search,
  X,
  HelpCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDebounce } from "@/hooks/use-debounce";
import type { LocationState } from "@/types/location";
import {
  reverseGeocodeNominatim,
  searchLocationNominatim,
  GeocodeSearchResult,
} from "@/services/location/geocode";
import { getDeviceLocation, locationErrorMessage } from "@/services/location/device-location";
import { cn } from "@/lib/utils";

const DynamicMap = dynamic(() => import("./MapContainer"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[320px] sm:h-[400px] rounded-2xl bg-surface-muted border border-line flex flex-col items-center justify-center gap-2 text-text-muted">
      <Loader2 className="w-5 h-5 animate-spin text-brand-600" />
      <span className="text-xs">Loading interactive map...</span>
    </div>
  ),
});

interface LocationPickerProps {
  value: LocationState;
  onChange: (location: LocationState) => void;
  className?: string;
}

export function LocationPicker({
  value,
  onChange,
  className,
}: LocationPickerProps) {
  const selectionVersion = useRef(0);
  const geocodeVersion = useRef(0);
  useEffect(() => () => { selectionVersion.current++; geocodeVersion.current++; }, []);

  const [isLocating, setIsLocating] = useState(false);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [candidate, setCandidate] = useState<{ latitude: number; longitude: number; accuracy: number; address: string | null } | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebounce(searchQuery, 350);
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<GeocodeSearchResult[]>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const latitude = value.latitude;
  const longitude = value.longitude;
  const address = value.address;
  const hasLocation = latitude !== null && longitude !== null;
  const visibleSearchResults =
    debouncedSearchQuery && debouncedSearchQuery.trim().length >= 2
      ? searchResults
      : [];

  // Close search results when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setShowSearchResults(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced address search
  useEffect(() => {
    const trimmed = debouncedSearchQuery?.trim() || "";
    if (trimmed.length < 2) {
      return;
    }

    let isMounted = true;
    const timer = window.setTimeout(() => {
      if (!isMounted) return;
      setIsSearching(true);

      searchLocationNominatim(trimmed)
        .then((results) => {
          if (isMounted) {
            setSearchResults(results);
            setShowSearchResults(true);
          }
        })
        .catch(() => {
          if (isMounted) setSearchResults([]);
        })
        .finally(() => {
          if (isMounted) setIsSearching(false);
        });
    }, 0);

    return () => {
      isMounted = false;
      window.clearTimeout(timer);
    };
  }, [debouncedSearchQuery]);

  // Reverse geocoding
  const fetchAddress = useCallback(
    async (lat: number, lng: number) => {
      const version = ++geocodeVersion.current;
      setIsGeocoding(true);
      try {
        const resolvedAddress = await reverseGeocodeNominatim(lat, lng);
        if (version !== geocodeVersion.current) return;
        onChange({
          latitude: lat,
          longitude: lng,
          address: resolvedAddress || null,
        });
      } catch {
        if (version !== geocodeVersion.current) return;
        onChange({
          latitude: lat,
          longitude: lng,
          address: null,
        });
      } finally {
        if (version === geocodeVersion.current) setIsGeocoding(false);
      }
    },
    [onChange]
  );

  const handleSelectSearchResult = (result: GeocodeSearchResult) => {
    selectionVersion.current++;
    setCandidate(null);
    geocodeVersion.current++;
    setIsLocating(false);
    setIsGeocoding(false);
    setLocationError(null);
    setPermissionDenied(false);
    setShowSearchResults(false);
    setSearchQuery(result.displayName.split(",")[0]);

    onChange({
      latitude: result.lat,
      longitude: result.lng,
      address: result.displayName,
    });
    setAccuracy(null);
    toast.success("Location set from search!");
  };

  const handleMapSelect = useCallback(
    (lat: number, lng: number) => {
      selectionVersion.current++;
      setCandidate(null);
      setIsLocating(false);
      setAccuracy(null);
      setLocationError(null);
      setPermissionDenied(false);
      onChange({
        latitude: lat,
        longitude: lng,
        address: null,
      });
      fetchAddress(lat, lng);
    },
    [onChange, fetchAddress]
  );

  const handleUseMyLocation = useCallback(async () => {
    const version = ++selectionVersion.current;
    geocodeVersion.current++;
    setIsGeocoding(false);
    setLocationError(null);
    setPermissionDenied(false);
    setIsLocating(true);
    setCandidate(null);
    setAccuracy(null);
    onChange({ latitude: null, longitude: null, address: null });
    try {
      const position = await getDeviceLocation();
      if (version !== selectionVersion.current) return;
      const { latitude: lat, longitude: lng, accuracy: radius } = position.coords;
      setCandidate({ latitude: lat, longitude: lng, accuracy: radius, address: null });
      const candidateAddress = await reverseGeocodeNominatim(lat, lng);
      if (version !== selectionVersion.current) return;
      setCandidate({ latitude: lat, longitude: lng, accuracy: radius, address: candidateAddress });
    } catch (error) {
      if (version !== selectionVersion.current) return;
      setPermissionDenied((error as GeolocationPositionError)?.code === 1);
      setLocationError(locationErrorMessage(error));
    } finally {
      if (version === selectionVersion.current) setIsLocating(false);
    }
  }, [onChange]);

  return (
    <div className={cn("space-y-4", className)}>
      {/* 1. Header */}
      <div>
        <h2 className="text-base sm:text-lg font-bold text-text">
          Pinpoint Location
        </h2>
        <p className="text-xs text-text-muted mt-0.5">
          Search an address, use your device location, or click the map to place the pin.
        </p>
      </div>

      {/* 2. Address Search Box with Debounce */}
      <div ref={searchContainerRef} className="relative z-30">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-subtle" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => {
              if (visibleSearchResults.length > 0) setShowSearchResults(true);
            }}
            placeholder="Search address, road, ward, or landmark..."
            className="w-full h-11 pl-10 pr-10 rounded-xl border border-line bg-surface text-sm text-text placeholder:text-text-subtle focus-visible:outline-none focus-visible:border-brand-600 focus-visible:ring-2 focus-visible:ring-brand-600/30 transition-colors duration-300"
            aria-label="Search address"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSearchResults([]);
                setShowSearchResults(false);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-text-subtle hover:text-text rounded-md cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : isSearching ? (
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
              <Loader2 className="w-4 h-4 animate-spin text-brand-600" />
            </div>
          ) : null}
        </div>

        {/* Search Results Dropdown */}
        {showSearchResults && visibleSearchResults.length > 0 && (
          <div className="absolute left-0 right-0 mt-1.5 bg-surface rounded-xl border border-line shadow-floating max-h-56 overflow-y-auto divide-y divide-line z-50">
            {visibleSearchResults.map((result) => (
              <button
                key={result.placeId}
                type="button"
                onClick={() => handleSelectSearchResult(result)}
                className="w-full text-left px-3.5 py-2.5 hover:bg-surface-muted transition-colors flex items-start gap-2.5 cursor-pointer text-xs"
              >
                <MapPin className="w-3.5 h-3.5 text-brand-600 shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-text truncate">
                    {result.displayName.split(",")[0]}
                  </p>
                  <p className="text-xs text-text-muted truncate">
                    {result.displayName}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 3. Action Buttons & GPS Tracker */}
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          size="default"
          onClick={handleUseMyLocation}
          loading={isLocating}
          className="min-h-[40px] h-10 px-4 text-xs font-semibold"
        >
          <Navigation className="w-3.5 h-3.5 fill-current" />
          <span>Use My Current Location</span>
        </Button>

        {isGeocoding && (
          <span className="text-xs text-text-muted flex items-center gap-1.5 animate-pulse">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-600" />
            <span>Resolving street address...</span>
          </span>
        )}
      </div>

      {candidate && (
        <div role="status" className="space-y-3 rounded-xl border border-status-pending-border bg-status-pending-bg p-4 text-sm text-status-pending-fg">
          <p className="font-semibold">Is this the right location?</p>
          <p>{candidate.address || [candidate.latitude.toFixed(5), candidate.longitude.toFixed(5)].join(", ")}</p>
          <p>Your browser estimates accuracy within {Math.round(candidate.accuracy)} metres. This can be wrong on laptops. If the city is wrong, search your actual city or landmark above and place the pin there.</p>
          <Button type="button" variant="outline" onClick={() => {
            selectionVersion.current++;
            setIsLocating(false);
            setAccuracy(candidate.accuracy);
            onChange({ latitude: candidate.latitude, longitude: candidate.longitude, address: candidate.address });
            if (!candidate.address) void fetchAddress(candidate.latitude, candidate.longitude);
            setCandidate(null);
          }}>Use this location</Button>
          <Button type="button" variant="ghost" onClick={() => {
            selectionVersion.current++;
            setCandidate(null);
            setIsLocating(false);
            searchContainerRef.current?.querySelector("input")?.focus();
          }}>Wrong location — search instead</Button>
          <p>The device estimate is not saved to your report until you confirm it.</p>
        </div>
      )}

      {/* Permission Denied Help Text */}
      {permissionDenied && (
        <div className="p-3.5 rounded-xl bg-status-pending-bg border border-status-pending-border text-status-pending-fg text-xs space-y-1.5 animate-hero-fade">
          <div className="flex items-center gap-2 font-semibold">
            <HelpCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>How to enable location permissions:</span>
          </div>
          <p className="text-xs text-status-pending-fg/90 leading-relaxed pl-6">
            Allow Location in your browser site settings and enable Location services in your laptop settings, then try again. You can also search an address or drag the pin.
          </p>
        </div>
      )}

      {/* General Error Notice */}
      {locationError && !permissionDenied && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-status-urgent-bg border border-status-urgent-border text-status-urgent-fg text-xs">
          <AlertCircle className="w-4 h-4 shrink-0 text-status-urgent-dot" />
          <span>{locationError}</span>
        </div>
      )}

      {accuracy !== null && accuracy > 300 && (
        <p role="status" className="rounded-xl border border-status-pending-border bg-status-pending-bg p-3 text-sm text-status-pending-fg">
          Your device returned an approximate location (within about {Math.round(accuracy)} metres). On a laptop this may cover several streets. Drag the pin or search for the exact issue location before continuing.
        </p>
      )}

      {/* 4. Map Container with Accuracy Circle & Draggable Pin */}
      <div id="location-map-container" className="space-y-1.5">
        <DynamicMap
          latitude={candidate?.latitude ?? latitude}
          longitude={candidate?.longitude ?? longitude}
          address={candidate?.address ?? address}
          onSelectLocation={handleMapSelect}
          accuracy={candidate?.accuracy ?? accuracy}
        />
        <div className="flex items-center justify-between text-xs text-text-muted px-1">
          <span>{candidate ? "Unconfirmed device estimate. Check the city and pin." : hasLocation ? "Click or drag the pin to adjust the issue location." : "Overview only. Your location has not been detected or selected."}</span>
          {hasLocation && (
            <span className="text-brand-600 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              Pinned
            </span>
          )}
        </div>
      </div>

      {/* 5. Clean Location Preview */}
      {hasLocation && (
        <div className="p-3.5 rounded-xl bg-surface-muted border border-line flex items-center justify-between gap-3 text-xs">
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-text truncate">
              {address || "Coordinates selected"}
            </p>
            <p className="text-xs text-text-subtle font-mono mt-0.5">
              {latitude.toFixed(5)}, {longitude.toFixed(5)}
              {accuracy && ` (±${Math.round(accuracy)}m accuracy)`}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              const el = document.getElementById("location-map-container");
              if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
            }}
            className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-line bg-surface hover:bg-surface-muted text-text transition-colors inline-flex items-center gap-1 shrink-0 cursor-pointer shadow-2xs"
          >
            <RotateCcw className="w-3 h-3 text-text-muted" />
            <span>Reposition</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default LocationPicker;
