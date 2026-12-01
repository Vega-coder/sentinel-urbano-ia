import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  AlertTriangle,
  Building2,
  Camera,
  Flame,
  Navigation,
  Route,
  Shield,
  ShieldCheck,
  Layers,
  Ban,
} from 'lucide-react';
import { RISK_META } from '../data/seedData';
import type {
  CameraDevice,
  EvacuationCorridor,
  Incident,
  MapResource,
  TenantConfig,
} from '../types/platform';

interface GeospatialMapProps {
  tenant: TenantConfig;
  cameras: CameraDevice[];
  incidents: Incident[];
  resources: MapResource[];
  corridors: EvacuationCorridor[];
  selectedIncidentId: string | null;
  onSelectIncident: (id: string) => void;
  onSelectCamera: (cam: CameraDevice) => void;
  heightClass?: string;
}

function haversineKm(a: [number, number], b: [number, number]): number {
  const R = 6371;
  const dLat = ((b[0] - a[0]) * Math.PI) / 180;
  const dLng = ((b[1] - a[1]) * Math.PI) / 180;
  const s1 =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a[0] * Math.PI) / 180) * Math.cos((b[0] * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s1));
}

export const GeospatialMap: React.FC<GeospatialMapProps> = ({
  tenant,
  cameras,
  incidents,
  resources,
  corridors,
  selectedIncidentId,
  onSelectIncident,
  onSelectCamera,
  heightClass = 'h-[430px]',
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const overlayGroupRef = useRef<L.LayerGroup | null>(null);

  const [mapStyle, setMapStyle] = useState<'dark' | 'osm'>('dark');
  const [layers, setLayers] = useState({
    cameras: true,
    incidents: true,
    resources: true,
    riskZones: true,
    corridors: true,
    emergencyRoute: true,
  });
  const [simulateRoadblock, setSimulateRoadblock] = useState(false);

  const selectedIncident = useMemo(
    () => incidents.find((i) => i.id === selectedIncidentId) || incidents[0] || null,
    [incidents, selectedIncidentId]
  );

  // Compute nearest emergency resource & alternate detour when roadblock is toggled
  const routeAnalysis = useMemo(() => {
    if (!selectedIncident) return null;
    const preferredType =
      selectedIncident.category === 'incendio' || selectedIncident.category === 'humo'
        ? 'bomberos'
        : selectedIncident.category === 'caida_persona' || selectedIncident.category === 'persona_inmovil'
        ? 'hospital'
        : 'policia';

    const candidates = resources.filter(
      (r) => r.type === preferredType || r.type === 'policia' || r.type === 'bomberos' || r.type === 'hospital'
    );
    if (candidates.length === 0) return null;

    let best = candidates[0];
    let bestDist = Infinity;
    for (const c of candidates) {
      const bonus = c.type === preferredType ? 0.65 : 1;
      const d = haversineKm([selectedIncident.lat, selectedIncident.lng], [c.lat, c.lng]) * bonus;
      if (d < bestDist) {
        bestDist = d;
        best = c;
      }
    }

    const start: [number, number] = [best.lat, best.lng];
    const end: [number, number] = [selectedIncident.lat, selectedIncident.lng];
    const directMid: [number, number] = [(start[0] + end[0]) / 2 + 0.0018, (start[1] + end[1]) / 2 - 0.0015];
    const detourMid1: [number, number] = [
      (start[0] + end[0]) / 2 - 0.0042,
      (start[1] + end[1]) / 2 + 0.0045,
    ];
    const detourMid2: [number, number] = [
      end[0] - 0.0022,
      end[1] + 0.0035,
    ];

    const rawKm = haversineKm(start, end) * 1.28;
    const effectiveKm = simulateRoadblock ? rawKm * 1.38 : rawKm;
    const etaMin = Math.max(2.1, (effectiveKm / 34) * 60);

    // Nearest safe meeting point
    const safePoints = resources.filter((r) => r.type === 'punto_seguro');
    let nearestSafe = safePoints[0] || null;
    let safeDist = Infinity;
    for (const sp of safePoints) {
      const d = haversineKm(end, [sp.lat, sp.lng]);
      if (d < safeDist) {
        safeDist = d;
        nearestSafe = sp;
      }
    }

    return {
      resource: best,
      start,
      end,
      directPath: [start, directMid, end] as [number, number][],
      detourPath: [start, detourMid1, detourMid2, end] as [number, number][],
      blockedPoint: directMid,
      distanceKm: effectiveKm.toFixed(2),
      etaMin: etaMin.toFixed(1),
      nearestSafe,
    };
  }, [selectedIncident, resources, simulateRoadblock]);

  // Initialize Leaflet map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: tenant.center,
      zoom: tenant.zoom,
      zoomControl: true,
      attributionControl: false,
    });

    const group = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    overlayGroupRef.current = group;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      overlayGroupRef.current = null;
    };
  }, []);

  // Switch tiles between Carto Dark Matter & OSM Standard
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const url = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

    const tl = L.tileLayer(url, { maxZoom: 19 });
    tl.addTo(map);
    tileLayerRef.current = tl;

    const tilePane = map.getPane('tilePane');
    if (tilePane) {
      tilePane.style.filter =
        mapStyle === 'dark'
          ? 'invert(100%) hue-rotate(180deg) brightness(92%) contrast(92%) saturate(0.75)'
          : 'none';
    }
  }, [mapStyle]);

  // Recenter when tenant changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    map.setView(tenant.center, tenant.zoom, { animate: true });
  }, [tenant]);

  // Render overlays
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = overlayGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // 1. Evacuation corridors & emergency access routes
    if (layers.corridors) {
      corridors.forEach((corr) => {
        const isEvac = corr.type === 'evacuacion';
        const line = L.polyline(corr.points, {
          color: isEvac ? '#10b981' : '#38bdf8',
          weight: 3.5,
          opacity: 0.78,
          dashArray: isEvac ? '8 6' : undefined,
        });
        line.bindPopup(
          `<div style="font-size:12px"><strong>${corr.name}</strong><br/><span style="color:#94a3b8">${corr.capacityNote}</span></div>`
        );
        line.addTo(group);
      });
    }

    // 2. Risk zones & heatmap circles
    if (layers.riskZones) {
      resources
        .filter((r) => r.type === 'zona_riesgo')
        .forEach((rz) => {
          const circle = L.circle([rz.lat, rz.lng], {
            radius: 260,
            color: '#f97316',
            fillColor: '#f97316',
            fillOpacity: 0.16,
            weight: 1.5,
          });
          circle.bindPopup(
            `<div style="font-size:12px"><strong>${rz.name}</strong><br/><span style="color:#fb923c">${rz.capacity}</span></div>`
          );
          circle.addTo(group);
        });

      // Aggregated incident heat aura
      incidents.forEach((inc) => {
        const meta = RISK_META[inc.riskLevel];
        L.circle([inc.lat, inc.lng], {
          radius: 170,
          color: meta.hex,
          fillColor: meta.hex,
          fillOpacity: 0.14,
          weight: 0,
        }).addTo(group);
      });
    }

    // 3. Emergency access route to selected incident
    if (layers.emergencyRoute && routeAnalysis && selectedIncident) {
      if (simulateRoadblock) {
        // Draw blocked direct route in dimmed dashed red
        L.polyline(routeAnalysis.directPath, {
          color: '#f43f5e',
          weight: 2.5,
          opacity: 0.55,
          dashArray: '4 6',
        }).addTo(group);

        // Draw alternate detour route
        const detour = L.polyline(routeAnalysis.detourPath, {
          color: '#22d3ee',
          weight: 4,
          opacity: 0.95,
        });
        detour
          .bindPopup(
            `<div style="font-size:12px"><strong>Ruta Alterna Recalculada</strong><br/>Origen: ${routeAnalysis.resource.name}<br/>Distancia: ${routeAnalysis.distanceKm} km · ETA ${routeAnalysis.etaMin} min</div>`
          )
          .addTo(group);

        // Roadblock marker
        const blockIcon = L.divIcon({
          className: '',
          html: `<div style="background:#e11d48;color:white;border:2px solid #fff;border-radius:999px;width:24px;height:24px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;box-shadow:0 0 12px #e11d48;">✕</div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });
        L.marker(routeAnalysis.blockedPoint, { icon: blockIcon })
          .bindPopup('<div style="font-size:12px"><strong>Vía bloqueada (Simulación)</strong><br/>Desvío calculado automáticamente.</div>')
          .addTo(group);
      } else {
        const direct = L.polyline(routeAnalysis.directPath, {
          color: '#38bdf8',
          weight: 4,
          opacity: 0.92,
        });
        direct
          .bindPopup(
            `<div style="font-size:12px"><strong>Ruta Óptima de Respuesta</strong><br/>Origen: ${routeAnalysis.resource.name}<br/>Distancia: ${routeAnalysis.distanceKm} km · ETA ${routeAnalysis.etaMin} min</div>`
          )
          .addTo(group);
      }
    }

    // 4. Institutional resources
    if (layers.resources) {
      resources
        .filter((r) => r.type !== 'zona_riesgo')
        .forEach((res) => {
          const palette: Record<string, { bg: string; label: string }> = {
            hospital: { bg: '#10b981', label: 'H' },
            policia: { bg: '#2563eb', label: 'P' },
            bomberos: { bg: '#ea580c', label: 'B' },
            punto_seguro: { bg: '#14b8a6', label: 'S' },
          };
          const p = palette[res.type] || { bg: '#64748b', label: 'R' };
          const icon = L.divIcon({
            className: '',
            html: `<div style="background:${p.bg};color:white;border:2px solid #0f172a;border-radius:6px;width:22px;height:22px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;box-shadow:0 2px 8px rgba(0,0,0,0.6)">${p.label}</div>`,
            iconSize: [22, 22],
            iconAnchor: [11, 11],
          });
          L.marker([res.lat, res.lng], { icon })
            .bindPopup(
              `<div style="font-size:12px"><strong>${res.name}</strong><br/><span style="color:#94a3b8">${res.capacity || ''}</span><br/><span style="color:#34d399">${res.status}</span></div>`
            )
            .addTo(group);
        });
    }

    // 5. Cameras
    if (layers.cameras) {
      cameras.forEach((cam) => {
        const color =
          cam.status === 'online' ? '#06b6d4' : cam.status === 'degraded' ? '#f59e0b' : '#64748b';
        const icon = L.divIcon({
          className: '',
          html: `<div style="background:#0f172a;border:2px solid ${color};border-radius:999px;width:20px;height:20px;display:flex;align-items:center;justify-content:center;box-shadow:0 0 8px ${color}66"><div style="width:7px;height:7px;border-radius:999px;background:${color}"></div></div>`,
          iconSize: [20, 20],
          iconAnchor: [10, 10],
        });
        const marker = L.marker([cam.lat, cam.lng], { icon });
        marker.bindTooltip(`${cam.code} · ${cam.name}`, { direction: 'top' });
        marker.on('click', () => onSelectCamera(cam));
        marker.addTo(group);
      });
    }

    // 6. Active incidents
    if (layers.incidents) {
      incidents.forEach((inc) => {
        if (inc.lifecycleStage === 'descartado') return;
        const meta = RISK_META[inc.riskLevel];
        const isSelected = selectedIncident?.id === inc.id;
        const icon = L.divIcon({
          className: '',
          html: `
            <div style="position:relative;width:28px;height:28px;display:flex;align-items:center;justify-content:center;">
              <div class="incident-pulse-ring" style="position:absolute;inset:0;border-radius:999px;border:2px solid ${meta.hex};"></div>
              <div style="width:${isSelected ? 18 : 14}px;height:${isSelected ? 18 : 14}px;border-radius:999px;background:${meta.hex};border:2px solid #ffffff;box-shadow:0 0 12px ${meta.hex};"></div>
            </div>
          `,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });
        const marker = L.marker([inc.lat, inc.lng], { icon });
        marker.bindPopup(
          `<div style="font-size:12px;max-width:220px">
            <strong style="color:${meta.hex}">${inc.id} · ${meta.label}</strong><br/>
            <span>${inc.title}</span><br/>
            <span style="color:#94a3b8">Confianza IA: ${inc.aiConfidence}%</span>
          </div>`
        );
        marker.on('click', () => onSelectIncident(inc.id));
        marker.addTo(group);
      });
    }
  }, [cameras, incidents, resources, corridors, layers, selectedIncident, routeAnalysis, simulateRoadblock, onSelectCamera, onSelectIncident]);

  const toggleLayer = (key: keyof typeof layers) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden flex flex-col">
      {/* Map Header Controls */}
      <div className="px-3 py-2.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-950/60">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            Mapa Geoespacial Operativo (M04)
          </span>
          <span className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
            {tenant.city}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['cameras', 'Cámaras', Camera],
              ['incidents', 'Incidentes', AlertTriangle],
              ['resources', 'Hospitales/Fuerza', Building2],
              ['riskZones', 'Zonas/Calor', Flame],
              ['corridors', 'Evacuación', Route],
              ['emergencyRoute', 'Ruta Respuesta', Navigation],
            ] as const
          ).map(([key, label, Icon]) => (
            <button
              key={key}
              onClick={() => toggleLayer(key)}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium border transition ${
                layers[key]
                  ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-200'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-3 h-3" />
              {label}
            </button>
          ))}

          <button
            onClick={() => setSimulateRoadblock((v) => !v)}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium border transition ${
              simulateRoadblock
                ? 'bg-rose-500/20 border-rose-500/50 text-rose-200'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
            }`}
            title="Simular bloqueo vial y recalcular ruta alterna"
          >
            <Ban className="w-3 h-3" />
            {simulateRoadblock ? 'Bloqueo Activo' : 'Simular Bloqueo Vial'}
          </button>

          <button
            onClick={() => setMapStyle((s) => (s === 'dark' ? 'osm' : 'dark'))}
            className="px-2 py-1 rounded text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
          >
            {mapStyle === 'dark' ? 'OSM Claro' : 'Modo Táctico'}
          </button>
        </div>
      </div>

      {/* Map Canvas */}
      <div className={`relative w-full ${heightClass}`}>
        <div ref={mapContainerRef} className="w-full h-full z-0" />

        {/* Floating Route Telemetry Card */}
        {routeAnalysis && selectedIncident && layers.emergencyRoute && (
          <div className="absolute bottom-3 left-3 z-[400] max-w-xs bg-slate-950/92 backdrop-blur border border-slate-700/80 rounded-lg p-2.5 shadow-xl text-xs">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="font-semibold text-cyan-300 flex items-center gap-1.5">
                <Navigation className="w-3.5 h-3.5" />
                {simulateRoadblock ? 'Desvío Alterno Calculado' : 'Ruta de Acceso Óptima'}
              </span>
              <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-200">
                ETA {routeAnalysis.etaMin} min
              </span>
            </div>
            <p className="text-slate-300 text-[11px] leading-snug">
              Desde <strong className="text-white">{routeAnalysis.resource.name}</strong> hasta{' '}
              <strong className="text-white">{selectedIncident.id}</strong> ({routeAnalysis.distanceKm} km).
            </p>
            {routeAnalysis.nearestSafe && (
              <p className="text-emerald-300/90 text-[11px] mt-1 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 shrink-0" />
                Punto seguro cercano: {routeAnalysis.nearestSafe.name}
              </p>
            )}
          </div>
        )}

        {/* Map Legend */}
        <div className="absolute top-3 right-3 z-[400] bg-slate-950/88 backdrop-blur border border-slate-800 rounded-lg px-2.5 py-2 text-[10px] text-slate-300 space-y-1">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" /> Emergencia Roja
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500 inline-block" /> Prioritaria Naranja
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" /> Verificación Amarilla
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block" /> Cámara / Ruta
          </div>
          <div className="flex items-center gap-1.5">
            <Shield className="w-2.5 h-2.5 text-emerald-400" /> Puntos Seguros / Evac.
          </div>
        </div>
      </div>
    </div>
  );
};
