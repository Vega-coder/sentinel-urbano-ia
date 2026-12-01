import React, { useState } from 'react';
import {
  Smartphone,
  MapPin,
  CheckCircle2,
  Camera,
  Send,
  PlusCircle,
  Radio,
  Shield,
  Navigation,
} from 'lucide-react';
import { AGENCIES, CATEGORY_META, RISK_META } from '../data/seedData';
import type { AgencyId, EventCategory, Incident, LifecycleStage } from '../types/platform';

interface MobileAppSimulatorProps {
  incidents: Incident[];
  onResponderUpdate: (
    incidentId: string,
    stage: LifecycleStage,
    note: string,
    agencyName: string,
    photoAttached?: boolean
  ) => void;
  onCreateMobileReport: (category: EventCategory, address: string, description: string, agency: AgencyId) => void;
}

export const MobileAppSimulator: React.FC<MobileAppSimulatorProps> = ({
  incidents,
  onResponderUpdate,
  onCreateMobileReport,
}) => {
  const [activeAgency, setActiveAgency] = useState<AgencyId>('policia');
  const [tab, setTab] = useState<'asignados' | 'reportar'>('asignados');
  const [fieldNote, setFieldNote] = useState('');
  const [photoFlag, setPhotoFlag] = useState(true);

  // Manual field report form
  const [repCategory, setRepCategory] = useState<EventCategory>('hurto_presunto');
  const [repAddress, setRepAddress] = useState('Av. Jiménez con Carrera 7ª — Acceso Peatonal');
  const [repDesc, setRepDesc] = useState(
    'Reporte en campo: presunto hurto a ciudadano en vía pública. Evidencia visual adjunta para verificación C4.'
  );
  const [repPhotoCaptured, setRepPhotoCaptured] = useState(false);
  const [repCustomPhoto, setRepCustomPhoto] = useState<string | null>(null);
  const [sentBanner, setSentBanner] = useState<string | null>(null);

  const applyPreset = (
    cat: EventCategory,
    addr: string,
    desc: string
  ) => {
    setRepCategory(cat);
    setRepAddress(addr);
    setRepDesc(desc);
  };

  const agencyObj = AGENCIES.find((a) => a.id === activeAgency) || AGENCIES[0];

  // Show incidents assigned to this agency OR critical pending incidents so demo is always populated
  const visibleIncidents = incidents.filter(
    (i) =>
      i.lifecycleStage !== 'descartado' &&
      i.lifecycleStage !== 'evaluado' &&
      (i.assignedAgency === activeAgency || i.riskLevel === 'rojo' || i.riskLevel === 'naranja')
  );

  const [selectedId, setSelectedId] = useState<string>(visibleIncidents[0]?.id || incidents[0]?.id || '');
  const activeInc = visibleIncidents.find((i) => i.id === selectedId) || visibleIncidents[0] || null;

  const handleFieldSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repAddress.trim() || !repDesc.trim()) return;
    onCreateMobileReport(repCategory, repAddress.trim(), repDesc.trim(), activeAgency);
    setSentBanner(`Reporte de "${CATEGORY_META[repCategory].label}" enviado en tiempo real al Centro C4.`);
    setTimeout(() => setSentBanner(null), 5000);
    setTab('asignados');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left explanation & agency switcher */}
      <div className="lg:col-span-5 space-y-4">
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-cyan-300 font-semibold text-sm">
            <Smartphone className="w-4 h-4" />
            Simulador Interactivo — App Móvil Institucional (M10)
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Esta vista simula la aplicación móvil (Flutter) utilizada en campo por funcionarios de{' '}
            <strong>Policía, Bomberos, Ambulancias CRUE, Defensa Civil y Tránsito</strong>. Todas las acciones aquí realizadas actualizan en tiempo real el Centro de Comando C4 y la bitácora de auditoría.
          </p>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Simular sesión de funcionario en campo:
            </label>
            <select
              value={activeAgency}
              onChange={(e) => setActiveAgency(e.target.value as AgencyId)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
            >
              {AGENCIES.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-3 text-xs space-y-1">
            <div className="text-slate-400">Capacidades demostrables en este móvil:</div>
            <ul className="list-disc list-inside text-slate-300 space-y-0.5 text-[11px]">
              <li>Recepción de alertas georreferenciadas</li>
              <li>Confirmación de recepción y arribo en sitio</li>
              <li>Carga autorizada de fotografía de campo</li>
              <li>Reporte manual de incidentes hacia el C4</li>
              <li>Cierre operativo sincronizado</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Right realistic smartphone frame */}
      <div className="lg:col-span-7 flex justify-center">
        <div className="w-full max-w-[390px] bg-slate-950 border-[6px] border-slate-800 rounded-[2.4rem] shadow-2xl overflow-hidden flex flex-col">
          {/* Phone notch & status bar */}
          <div className="bg-slate-900 px-5 pt-2.5 pb-2 flex items-center justify-between text-[10px] text-slate-400 border-b border-slate-800">
            <span className="font-mono">08:58 · 5G</span>
            <div className="w-20 h-3.5 bg-slate-950 rounded-full border border-slate-800" />
            <span className="text-emerald-400 font-semibold">mTLS OK</span>
          </div>

          {/* Mobile App Header */}
          <div className="bg-gradient-to-r from-slate-900 to-cyan-950/60 px-4 py-3 border-b border-slate-800">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-cyan-400 font-semibold">
                  SENTINEL MÓVIL · {agencyObj.shortName}
                </div>
                <div className="text-sm font-bold text-white flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-emerald-400" />
                  Unidad en Turno Activo
                </div>
              </div>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            </div>

            <div className="grid grid-cols-2 gap-1.5 mt-3">
              <button
                onClick={() => setTab('asignados')}
                className={`py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                  tab === 'asignados'
                    ? 'bg-cyan-500 text-slate-950 font-semibold'
                    : 'bg-slate-900 text-slate-300'
                }`}
              >
                Alertas ({visibleIncidents.length})
              </button>
              <button
                onClick={() => setTab('reportar')}
                className={`py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1 cursor-pointer ${
                  tab === 'reportar'
                    ? 'bg-cyan-500 text-slate-950 font-semibold'
                    : 'bg-slate-900 text-slate-300'
                }`}
              >
                <PlusCircle className="w-3.5 h-3.5" /> Nuevo Reporte
              </button>
            </div>
          </div>

          {/* Phone Body */}
          <div className="p-3.5 space-y-3 h-[500px] overflow-y-auto bg-slate-950">
            {tab === 'asignados' ? (
              <>
                {sentBanner && (
                  <div className="bg-emerald-500/20 border border-emerald-500/50 text-emerald-200 rounded-lg px-2.5 py-2 text-[11px] font-medium">
                    ✅ {sentBanner}
                  </div>
                )}
                {/* Horizontal incident pills */}
                <div className="flex gap-1.5 overflow-x-auto pb-1">
                  {visibleIncidents.map((inc) => {
                    const rm = RISK_META[inc.riskLevel];
                    const selected = activeInc?.id === inc.id;
                    return (
                      <button
                        key={inc.id}
                        onClick={() => setSelectedId(inc.id)}
                        className={`shrink-0 px-2.5 py-1.5 rounded-lg border text-left text-[11px] cursor-pointer ${
                          selected
                            ? 'bg-slate-800 border-cyan-400 text-white'
                            : 'bg-slate-900 border-slate-800 text-slate-400'
                        }`}
                      >
                        <div className="font-mono font-bold">{inc.id}</div>
                        <div className={`text-[10px] ${rm.text}`}>{rm.label}</div>
                      </button>
                    );
                  })}
                </div>

                {activeInc ? (
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-3 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${
                          RISK_META[activeInc.riskLevel].bg
                        } ${RISK_META[activeInc.riskLevel].text} ${RISK_META[activeInc.riskLevel].border}`}
                      >
                        {RISK_META[activeInc.riskLevel].label}
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">{activeInc.detectedAt}</span>
                    </div>

                    <div className="font-semibold text-white leading-snug">{activeInc.title}</div>

                    <div className="flex items-start gap-1.5 text-[11px] text-slate-300 bg-slate-950 p-2 rounded-lg border border-slate-800">
                      <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                      <span>{activeInc.address}</span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-cyan-300 bg-cyan-950/30 px-2.5 py-1.5 rounded-lg border border-cyan-500/30">
                      <span className="flex items-center gap-1">
                        <Navigation className="w-3.5 h-3.5" /> Estado: {activeInc.lifecycleStage}
                      </span>
                      <span>ETA 3.8 min</span>
                    </div>

                    {/* Quick responder actions */}
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        onClick={() =>
                          onResponderUpdate(
                            activeInc.id,
                            'recepcion_confirmada',
                            `Recepción confirmada desde App Móvil (${agencyObj.shortName}).`,
                            agencyObj.shortName
                          )
                        }
                        className="py-2 px-2 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-200 text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Radio className="w-3.5 h-3.5" /> Confirmar Recibo
                      </button>
                      <button
                        onClick={() =>
                          onResponderUpdate(
                            activeInc.id,
                            'en_atencion',
                            `Unidad en sitio atendiendo emergencia (${agencyObj.shortName}).`,
                            agencyObj.shortName
                          )
                        }
                        className="py-2 px-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 text-[11px] font-semibold cursor-pointer"
                      >
                        En Sitio / Atendiendo
                      </button>
                    </div>

                    {/* Field note + authorized photo */}
                    <div className="space-y-2 pt-1 border-t border-slate-800">
                      <textarea
                        rows={2}
                        value={fieldNote}
                        onChange={(e) => setFieldNote(e.target.value)}
                        placeholder="Novedad de campo para el Centro C4..."
                        className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-white"
                      />
                      <label className="flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={photoFlag}
                          onChange={(e) => setPhotoFlag(e.target.checked)}
                          className="accent-cyan-500"
                        />
                        <Camera className="w-3.5 h-3.5 text-cyan-400" />
                        Adjuntar fotografía verificada de campo
                      </label>
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          onClick={() => {
                            if (!fieldNote.trim()) return;
                            onResponderUpdate(
                              activeInc.id,
                              'seguimiento',
                              fieldNote.trim(),
                              agencyObj.shortName,
                              photoFlag
                            );
                            setFieldNote('');
                          }}
                          className="py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-medium flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Send className="w-3 h-3" /> Enviar Reporte
                        </button>
                        <button
                          onClick={() =>
                            onResponderUpdate(
                              activeInc.id,
                              'cerrado',
                              fieldNote.trim() || `Actuación finalizada y cerrada por ${agencyObj.shortName}.`,
                              agencyObj.shortName,
                              photoFlag
                            )
                          }
                          className="py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Cerrar Actuación
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-xs text-slate-500 py-12">
                    Sin incidentes pendientes para esta unidad.
                  </div>
                )}
              </>
            ) : (
              <form onSubmit={handleFieldSubmit} className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">Reportar Evento al C4</span>
                  <span className="text-[10px] font-mono text-emerald-400">GPS ±4m OK</span>
                </div>

                {/* Quick Presets */}
                <div className="flex flex-wrap gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      applyPreset(
                        'hurto_presunto',
                        'Av. Jiménez con Carrera 7ª — Acceso Peatonal',
                        'Presunto hurto de pertenencias en vía pública. Ciudadano solicita apoyo y verificación por cámaras cercanas.'
                      )
                    }
                    className="px-2 py-1 rounded bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-200 text-[10px] font-medium cursor-pointer"
                  >
                    Hurto / Robo
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      applyPreset(
                        'rina',
                        'Parque Santander — Costado Norte',
                        'Riña en vía pública entre dos personas. Se requiere presencia policial preventiva.'
                      )
                    }
                    className="px-2 py-1 rounded bg-orange-500/15 hover:bg-orange-500/25 border border-orange-500/40 text-orange-200 text-[10px] font-medium cursor-pointer"
                  >
                    Riña / Agresión
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      applyPreset(
                        'obstruccion_via',
                        'Carrera 7ª con Calle 19 — Esquina Sur',
                        'Vehículo varado obstruyendo carril derecho. Se requiere apoyo vial.'
                      )
                    }
                    className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-[10px] font-medium cursor-pointer"
                  >
                    Obstrucción
                  </button>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Tipología del incidente</label>
                  <select
                    value={repCategory}
                    onChange={(e) => setRepCategory(e.target.value as EventCategory)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                  >
                    {Object.entries(CATEGORY_META).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Ubicación GPS / Dirección</label>
                  <input
                    value={repAddress}
                    onChange={(e) => setRepAddress(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Informe / Descripción</label>
                  <textarea
                    rows={2}
                    value={repDesc}
                    onChange={(e) => setRepDesc(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                  />
                </div>

                {/* Photo evidence capture */}
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-2 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setRepPhotoCaptured(true)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-200 text-[11px] font-medium cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      {repPhotoCaptured ? 'Foto Capturada ✓' : 'Capturar Evidencia'}
                    </button>
                    <label className="text-[10px] text-slate-400 hover:text-cyan-300 cursor-pointer underline">
                      Subir imagen
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            setRepCustomPhoto(URL.createObjectURL(f));
                            setRepPhotoCaptured(true);
                          }
                        }}
                      />
                    </label>
                  </div>
                  {repPhotoCaptured && (
                    <div className="rounded border border-emerald-500/30 bg-slate-950 p-1.5 text-[10px] text-emerald-300 flex items-center justify-between">
                      {repCustomPhoto ? (
                        <img src={repCustomPhoto} alt="Evidencia" className="h-12 w-20 object-cover rounded" />
                      ) : (
                        <span>📷 EVD_CAMPO_SHA256.jpg (Geotag 4.6025, -74.0728)</span>
                      )}
                      <span className="text-emerald-400 font-mono">CIFRADA</span>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Enviar Alerta al Centro de Comando
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
