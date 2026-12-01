import React, { useState } from 'react';
import {
  Plus,
  ShieldCheck,
  Thermometer,
  EyeOff,
  Cpu,
  Upload,
  Wifi,
  WifiOff,
  Activity,
} from 'lucide-react';
import { CATEGORY_META } from '../data/seedData';
import type {
  CameraDevice,
  CameraProtocol,
  CameraScene,
  CameraType,
  EventCategory,
  Incident,
} from '../types/platform';
import { CameraFeedCanvas } from './CameraFeedCanvas';

interface CamerasAndAIViewProps {
  tenantId: string;
  cameras: CameraDevice[];
  incidents: Incident[];
  onAddCamera: (cam: CameraDevice) => void;
  onToggleCameraAI: (camId: string) => void;
  onTriggerAISimulation: (category: EventCategory, cameraId?: string) => void;
}

export const CamerasAndAIView: React.FC<CamerasAndAIViewProps> = ({
  tenantId,
  cameras,
  incidents,
  onAddCamera,
  onToggleCameraAI,
  onTriggerAISimulation,
}) => {
  const [selectedCamId, setSelectedCamId] = useState<string>(cameras[0]?.id || '');
  const [thermalMode, setThermalMode] = useState(false);
  const [privacyBlur, setPrivacyBlur] = useState(true);
  const [showBoxes, setShowBoxes] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);

  // Custom upload test state
  const [customMediaUrl, setCustomMediaUrl] = useState<string | null>(null);
  const [customMediaType, setCustomMediaType] = useState<'image' | 'video' | null>(null);
  const [testCategory, setTestCategory] = useState<EventCategory>('incendio');

  // New camera form
  const [newName, setNewName] = useState('');
  const [newZone, setNewZone] = useState('Zona Centro');
  const [newType, setNewType] = useState<CameraType>('Cámara IP');
  const [newProtocol, setNewProtocol] = useState<CameraProtocol>('RTSP');
  const [newUrl, setNewUrl] = useState('rtsp://10.24.40.15:554/stream1');
  const [newScene, setNewScene] = useState<CameraScene>('intersection');

  const selectedCam = cameras.find((c) => c.id === selectedCamId) || cameras[0] || null;
  const activeCamIncident = selectedCam
    ? incidents.find(
        (i) => i.cameraId === selectedCam.id && i.lifecycleStage !== 'cerrado' && i.lifecycleStage !== 'descartado'
      )
    : null;

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCustomMediaUrl(url);
    setCustomMediaType(file.type.startsWith('video') ? 'video' : 'image');
  };

  const handleCreateCamera = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const baseCam = cameras[0];
    const newCam: CameraDevice = {
      id: `cam-custom-${Date.now()}`,
      tenantId,
      code: `CAM-NEW-${String(cameras.length + 1).padStart(3, '0')}`,
      name: newName.trim(),
      zone: newZone,
      type: newType,
      protocol: newProtocol,
      streamUrl: newUrl,
      status: 'online',
      fps: 30,
      latencyMs: 108,
      resolution: '1920x1080',
      lat: (baseCam?.lat || 4.6097) + (Math.random() - 0.5) * 0.015,
      lng: (baseCam?.lng || -74.0817) + (Math.random() - 0.5) * 0.015,
      scene: newScene,
      aiEnabled: true,
      privacyMask: true,
      lastHeartbeat: 'Ahora',
    };
    onAddCamera(newCam);
    setSelectedCamId(newCam.id);
    setNewName('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-4">
      {/* Ethical Guardrail Banner (Módulo 02) */}
      <div className="bg-emerald-950/30 border border-emerald-500/30 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-emerald-200">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            <strong>Motor de Visión Computacional Ética (M02):</strong> Detecta únicamente{' '}
            <em>eventos y conductas de riesgo observables</em>. Prohibido el reconocimiento facial punitivo o perfilamiento por apariencia.
          </span>
        </div>
        <button
          onClick={() => setShowAddForm((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Integrar Nueva Cámara / Sensor
        </button>
      </div>

      {/* Add Camera Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateCamera}
          className="bg-slate-900 border border-cyan-500/40 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
        >
          <div className="lg:col-span-2">
            <label className="block text-[11px] text-slate-300 mb-1">Nombre / Ubicación</label>
            <input
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ej. Cámara Parque Central Sur"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-300 mb-1">Tipo</label>
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value as CameraType)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
            >
              <option value="Cámara IP">Cámara IP</option>
              <option value="CCTV Compatible">CCTV Compatible</option>
              <option value="Gubernamental">Gubernamental</option>
              <option value="Privada Autorizada">Privada Autorizada</option>
              <option value="Sensor IoT Urbano">Sensor IoT Urbano</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-slate-300 mb-1">Protocolo</label>
            <select
              value={newProtocol}
              onChange={(e) => setNewProtocol(e.target.value as CameraProtocol)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
            >
              <option value="RTSP">RTSP</option>
              <option value="ONVIF">ONVIF</option>
              <option value="API REST">API REST</option>
              <option value="MQTT/TLS">MQTT/TLS</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-slate-300 mb-1">Escena / Endpoint</label>
            <select
              value={newScene}
              onChange={(e) => setNewScene(e.target.value as CameraScene)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
            >
              <option value="intersection">Intersección Vial</option>
              <option value="plaza">Plaza / Peatonal</option>
              <option value="transit">Estación Transporte</option>
              <option value="perimeter">Perímetro Restringido</option>
              <option value="industrial">Zona Industrial</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs py-2 rounded-lg cursor-pointer"
            >
              Conectar
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-2 bg-slate-800 text-slate-300 text-xs rounded-lg cursor-pointer"
            >
              Cancelar
            </button>
          </div>
          <div className="lg:col-span-4">
            <label className="block text-[11px] text-slate-400 mb-1">URI Stream (RTSP / ONVIF / API)</label>
            <input
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-cyan-300"
            />
          </div>
          <div className="lg:col-span-2">
            <label className="block text-[11px] text-slate-400 mb-1">Zona / Comuna</label>
            <input
              value={newZone}
              onChange={(e) => setNewZone(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
            />
          </div>
        </form>
      )}

      {/* Main Inspector + Camera Wall */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Primary AI Inspector */}
        <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
          {selectedCam ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-cyan-300">{selectedCam.code}</span>
                    <span className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                      {selectedCam.type} · {selectedCam.protocol}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-white mt-0.5">{selectedCam.name}</h3>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    onClick={() => setShowBoxes((v) => !v)}
                    className={`px-2.5 py-1 rounded text-[11px] border flex items-center gap-1 cursor-pointer ${
                      showBoxes
                        ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-200'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    <Cpu className="w-3 h-3" /> Cajas IA
                  </button>
                  <button
                    onClick={() => setThermalMode((v) => !v)}
                    className={`px-2.5 py-1 rounded text-[11px] border flex items-center gap-1 cursor-pointer ${
                      thermalMode
                        ? 'bg-orange-500/20 border-orange-500/40 text-orange-200'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    <Thermometer className="w-3 h-3" /> Térmico
                  </button>
                  <button
                    onClick={() => setPrivacyBlur((v) => !v)}
                    className={`px-2.5 py-1 rounded text-[11px] border flex items-center gap-1 cursor-pointer ${
                      privacyBlur
                        ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-200'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    <EyeOff className="w-3 h-3" /> Anonimizar
                  </button>
                </div>
              </div>

              <CameraFeedCanvas
                camera={selectedCam}
                activeIncident={activeCamIncident}
                showBoxes={showBoxes}
                thermalMode={thermalMode}
                privacyBlur={privacyBlur}
                customMediaUrl={customMediaUrl}
                customMediaType={customMediaType}
              />

              {/* Simulation & Custom Upload bar */}
              <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-slate-300">Simular detección IA en esta cámara:</span>
                  <select
                    value={testCategory}
                    onChange={(e) => setTestCategory(e.target.value as EventCategory)}
                    className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-white"
                  >
                    {Object.entries(CATEGORY_META).map(([key, meta]) => (
                      <option key={key} value={key}>
                        {meta.label} {meta.mvp ? '(MVP)' : ''}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => onTriggerAISimulation(testCategory, selectedCam.id)}
                    className="px-3 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer"
                  >
                    Disparar Alerta IA
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs border border-slate-700 cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-cyan-400" />
                    Cargar Video/Foto Local
                    <input type="file" accept="image/*,video/*" onChange={handleUpload} className="hidden" />
                  </label>
                  {customMediaUrl && (
                    <button
                      onClick={() => {
                        setCustomMediaUrl(null);
                        setCustomMediaType(null);
                      }}
                      className="text-xs text-amber-300 hover:underline cursor-pointer"
                    >
                      Volver a RTSP
                    </button>
                  )}
                </div>
              </div>
            </>
          ) : null}
        </div>

        {/* Right: Multi-camera Grid & Telemetry */}
        <div className="lg:col-span-5 space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
          {cameras.map((cam) => {
            const camInc = incidents.find(
              (i) => i.cameraId === cam.id && i.lifecycleStage !== 'cerrado' && i.lifecycleStage !== 'descartado'
            );
            const selected = selectedCam?.id === cam.id;
            return (
              <div
                key={cam.id}
                onClick={() => setSelectedCamId(cam.id)}
                className={`p-3 rounded-xl border transition cursor-pointer ${
                  selected
                    ? 'bg-slate-900 border-cyan-500/60 shadow-lg shadow-cyan-500/5'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-2.5 h-2.5 rounded-full ${
                        cam.status === 'online'
                          ? 'bg-emerald-400'
                          : cam.status === 'degraded'
                          ? 'bg-amber-400'
                          : 'bg-rose-500'
                      }`}
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-bold text-white">{cam.code}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                          {cam.protocol}
                        </span>
                        {camInc && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40 font-semibold">
                            ALERTA ACTIVA
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-300 font-medium mt-0.5">{cam.name}</div>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleCameraAI(cam.id);
                    }}
                    className={`text-[10px] px-2 py-0.5 rounded border cursor-pointer ${
                      cam.aiEnabled
                        ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
                        : 'bg-slate-950 border-slate-800 text-slate-500'
                    }`}
                  >
                    IA {cam.aiEnabled ? 'ON' : 'OFF'}
                  </button>
                </div>

                <div className="mt-2 pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    {cam.status === 'offline' ? (
                      <WifiOff className="w-3 h-3 text-rose-400" />
                    ) : (
                      <Wifi className="w-3 h-3 text-emerald-400" />
                    )}
                    {cam.zone}
                  </span>
                  <span className="font-mono flex items-center gap-2">
                    <Activity className="w-3 h-3 text-cyan-400" />
                    {cam.resolution} · {cam.fps} FPS · {cam.latencyMs}ms
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
