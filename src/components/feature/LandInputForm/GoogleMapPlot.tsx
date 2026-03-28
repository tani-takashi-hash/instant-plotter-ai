"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { setOptions, importLibrary } from "@googlemaps/js-api-loader";
import type { GeoPoint } from "@/types/simulation";

interface GoogleMapPlotProps {
  onAreaCalculated: (areaSqm: number) => void;
  onFrontageCalculated: (frontageM: number) => void;
  onPolygonChanged: (points: GeoPoint[]) => void;
  initialAddress?: string;
}

function calcPolygonAreaSqm(points: GeoPoint[]): number {
  if (points.length < 3) return 0;
  const centerLat = points.reduce((s, p) => s + p.lat, 0) / points.length;
  const latToM = 111320;
  const lngToM = Math.cos((centerLat * Math.PI) / 180) * 111320;
  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const j = (i + 1) % points.length;
    area +=
      points[i].lng * lngToM * (points[j].lat * latToM) -
      points[j].lng * lngToM * (points[i].lat * latToM);
  }
  return Math.abs(area) / 2;
}

function calcMaxEdgeLengthM(points: GeoPoint[]): number {
  if (points.length < 2) return 0;
  const centerLat = points.reduce((s, p) => s + p.lat, 0) / points.length;
  const latToM = 111320;
  const lngToM = Math.cos((centerLat * Math.PI) / 180) * 111320;
  let max = 0;
  for (let i = 0; i < points.length; i++) {
    const j = (i + 1) % points.length;
    const dx = (points[j].lng - points[i].lng) * lngToM;
    const dy = (points[j].lat - points[i].lat) * latToM;
    max = Math.max(max, Math.sqrt(dx * dx + dy * dy));
  }
  return max;
}

export default function GoogleMapPlot({
  onAreaCalculated,
  onFrontageCalculated,
  onPolygonChanged,
  initialAddress,
}: GoogleMapPlotProps) {
  const mapDivRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const polygonRef = useRef<google.maps.Polygon | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const [points, setPoints] = useState<GeoPoint[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";

  const updatePolygon = useCallback(
    (pts: GeoPoint[], map: google.maps.Map) => {
      polygonRef.current?.setMap(null);
      if (pts.length >= 2) {
        const polygon = new google.maps.Polygon({
          paths: pts,
          strokeColor: "#4a5c4a",
          strokeOpacity: 0.9,
          strokeWeight: 2,
          fillColor: "#4a5c4a",
          fillOpacity: 0.25,
          map,
        });
        polygonRef.current = polygon;
      }
      if (pts.length >= 3) {
        const area = calcPolygonAreaSqm(pts);
        const frontage = calcMaxEdgeLengthM(pts);
        onAreaCalculated(Math.round(area * 10) / 10);
        onFrontageCalculated(Math.round(frontage * 10) / 10);
        onPolygonChanged(pts);
      }
    },
    [onAreaCalculated, onFrontageCalculated, onPolygonChanged],
  );

  useEffect(() => {
    if (!apiKey) {
      setLoadError(true);
      return;
    }

    let cancelled = false;

    async function initMap() {
      try {
        setOptions({ key: apiKey, libraries: ["places"] });
        const { Map } = await importLibrary("maps");
        if (cancelled || !mapDivRef.current) return;

        const map = new Map(mapDivRef.current, {
          center: { lat: 35.6812, lng: 139.7671 },
          zoom: 17,
          mapTypeId: "roadmap",
          fullscreenControl: false,
          streetViewControl: false,
        });
        mapRef.current = map;

        if (initialAddress) {
          const { Geocoder } = await importLibrary("geocoding");
          const geocoder = new Geocoder();
          const response = await geocoder.geocode({ address: initialAddress });
          if (!cancelled && response.results[0]?.geometry?.location) {
            map.setCenter(response.results[0].geometry.location);
            map.setZoom(18);
          }
        }

        map.addListener("click", (e: google.maps.MapMouseEvent) => {
          if (!e.latLng) return;
          const point: GeoPoint = {
            lat: e.latLng.lat(),
            lng: e.latLng.lng(),
          };

          const marker = new google.maps.Marker({
            position: e.latLng,
            map,
            icon: {
              path: google.maps.SymbolPath.CIRCLE,
              scale: 6,
              fillColor: "#4a5c4a",
              fillOpacity: 1,
              strokeColor: "#ffffff",
              strokeWeight: 2,
            },
          });
          markersRef.current.push(marker);

          setPoints((prev) => {
            const next = [...prev, point];
            updatePolygon(next, map);
            return next;
          });
        });

        if (!cancelled) setIsLoaded(true);
      } catch {
        if (!cancelled) setLoadError(true);
      }
    }

    initMap();
    return () => {
      cancelled = true;
    };
  }, [apiKey, initialAddress, updatePolygon]);

  function handleReset() {
    polygonRef.current?.setMap(null);
    polygonRef.current = null;
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];
    setPoints([]);
    onPolygonChanged([]);
  }

  if (loadError || !apiKey) {
    return (
      <div
        className="rounded-lg border-2 border-dashed p-6 text-center text-sm"
        style={{
          borderColor: "var(--color-border)",
          color: "var(--color-accent)",
          backgroundColor: "var(--color-surface-muted)",
        }}
      >
        <p className="font-medium mb-1">地図は利用できません</p>
        <p className="text-xs">
          NEXT_PUBLIC_GOOGLE_MAPS_API_KEY が設定されていないため、
          <br />
          下の入力欄に土地面積・間口を手入力してください。
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <p className="text-xs" style={{ color: "var(--color-accent)" }}>
          地図上をクリックして敷地の頂点を追加してください（3点以上で面積を自動計算）
        </p>
        {points.length > 0 && (
          <button
            type="button"
            onClick={handleReset}
            className="text-xs underline shrink-0 ml-2"
            style={{ color: "var(--color-accent)" }}
          >
            リセット
          </button>
        )}
      </div>
      <div
        ref={mapDivRef}
        className="w-full rounded-lg overflow-hidden border"
        style={{
          height: "280px",
          borderColor: "var(--color-border)",
          opacity: isLoaded ? 1 : 0.5,
        }}
      />
      {points.length > 0 && points.length < 3 && (
        <p className="text-xs" style={{ color: "var(--color-accent)" }}>
          あと {3 - points.length} 点以上クリックしてください
        </p>
      )}
      {points.length >= 3 && (
        <p className="text-xs font-medium" style={{ color: "var(--color-primary)" }}>
          ✓ {points.length}点のポリゴンで面積・間口を自動計算しました
        </p>
      )}
    </div>
  );
}
