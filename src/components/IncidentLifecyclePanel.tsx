import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Send,
  ShieldAlert,
  Clock,
  Camera,
  MapPin,
  FileCheck2,
  Star,
  AlertOctagon,
  UserCheck,
  Radio,
} from 'lucide-react';
import { AGENCIES, LIFECYCLE_STEPS, RISK_META } from '../data/seedData';
import type { AgencyId, CameraDevice, Incident, LifecycleStage, RiskLevel } from '../types/platform';
import { CameraFeedCanvas } from './CameraFeedCanvas';

interface IncidentLifecyclePanelProps {
  incident: Incident | null;
  camera: CameraDevice | null;
  onVerify: (incidentId: string, approved: boolean) => void;
  onChangeRisk: (incidentId: string, risk: RiskLevel) => void;
  onAssignAgency: (incidentId: string, agencyId: AgencyId, unit: string) => void;
  onAdvanceStage: (incidentId: string, stage: LifecycleStage, note: string) => void;
  onEvaluateClose: (incidentId: string, score: number, notes: string) => void;
}

export const IncidentLifecyclePanel: React.FC<IncidentLifecyclePanelProps> = ({
  incident,
  camera,
  onVerify,
  onChangeRisk,
  onAssignAgency,
  onAdvanceStage,
  onEvaluateClose,
}) => {
  const [selectedAgency, setSelectedAgency] = useState<AgencyId>('policia');
  const [unitCode, setUnitCode] = useState('PATRULLA-Z4-09');
  const [noteInput, setNoteInput] = useState('');
  const [evalScore, setEvalScore] = useState(5);
  const [evalNote, setEvalNote] = useState('Respuesta coordinada conforme a protocolo institucional.');
  const [privacyBlur, setPrivacyBlur] = useState(true);

  if (!incident) {
    return (
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-6 text-center text-slate-400 text-sm">
        Selecciona un incidente de la lista o del mapa para gestionar su verificación, despacho y ciclo de vida.
      </div>
    );
  }

  const risk = RISK_META[incident.riskLevel];
  const currentStepIndex = LIFECYCLE_STEPS.findIndex((s) => s.key === incident.lifecycleStage);
  const assignedAgencyObj = AGENCIES.find((a) => a.id === incident.assignedAgency);

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAssignAgency(incident.id, selectedAgency, unitCode.trim() || 'UNIDAD-01');
  };

  const handleAddNote = (stage: LifecycleStage) => {
    if (!noteInput.trim()) return;
    onAdvanceStage(incident.id, stage, noteInput.trim());
    setNoteInput('');
  };

  return (
    <div className="bg-slate-900/95 border border-slate-800 rounded-xl overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/70 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-xs font-bold text-cyan-300">{incident.id}</span>
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${risk.bg} ${risk.text} ${risk.border}`}>
              {risk.label} · {risk.desc}
            </span>
            {incident.isMvpPriority && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Prioridad Piloto MVP
              </span>
            )}
          </div>
          <h3 className="text-sm font-semibold text-white mt-1">{incident.title}</h3>
        </div>

        {/* AI Confidence vs Risk separation (Módulo 03) */}
        <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5">
          <div>
            <div className="text-[10px] text-slate-400 uppercase">Confianza IA</div>
            <div className="text-sm font-mono font-bold text-cyan-300">{incident.aiConfidence}%</div>
          </div>
          <div className="h-6 w-px bg-slate-800" />
          <div>
            <div className="text-[10px] text-slate-400 uppercase">Verificación</div>
            <div
              className={`text-xs font-semibold ${
                incident.verificationStatus === 'confirmado'
                  ? 'text-emerald-400'
                  : incident.verificationStatus === 'descartado'
                  ? 'text-slate-400'
                  : 'text-amber-300'
              }`}
            >
              {incident.verificationStatus.toUpperCase()}
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4 overflow-y-auto max-h-[760px]">
        {/* 10-step Lifecycle Progress Bar (Módulo 08) */}
        <div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
            <span className="font-semibold text-slate-300">Ciclo de Vida del Incidente (M08 — 10 Fases)</span>
            <span>
              {incident.lifecycleStage === 'descartado'
                ? 'Descartado (Falsa Alarma)'
                : `Fase ${Math.max(1, currentStepIndex + 1)} / 10`}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
            {LIFECYCLE_STEPS.map((st, idx) => {
              const completed = incident.lifecycleStage !== 'descartado' && idx <= currentStepIndex;
              const active = st.key === incident.lifecycleStage;
              return (
                <div
                  key={st.key}
                  title={`${st.num}. ${st.label}`}
                  className={`rounded px-2 py-1 text-left border text-[10px] transition flex items-center gap-1 ${
                    active
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 font-semibold'
                      : completed
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                      : 'bg-slate-950/60 border-slate-800 text-slate-500'
                  }`}
                >
                  <span className="font-mono text-[9px] opacity-80">{st.num}.</span>
                  <span className="truncate">{st.short}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Evidence Video & Metadata */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-cyan-400" />
                Evidencia Visual ({incident.cameraName})
              </span>
              <button
                onClick={() => setPrivacyBlur((b) => !b)}
                className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 hover:text-white border border-slate-700"
              >
                {privacyBlur ? 'Privacidad: ON' : 'Privacidad: OFF'}
              </button>
            </div>
            {camera ? (
              <CameraFeedCanvas
                camera={camera}
                activeIncident={incident}
                privacyBlur={privacyBlur}
                compact
              />
            ) : (
              <div className="aspect-video rounded-lg bg-slate-950 border border-slate-800 flex flex-col items-center justify-center text-xs text-slate-400 p-4 text-center">
                <AlertOctagon className="w-6 h-6 text-amber-400 mb-2" />
                Incidente ingresado por {incident.source} (sin cámara asociada).
              </div>
            )}
          </div>

          <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3 flex flex-col justify-between text-xs space-y-2">
            <div className="space-y-1.5">
              <div className="flex items-start gap-2 text-slate-300">
                <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white">{incident.address}</strong> · {incident.zone}
                </span>
              </div>
              <div className="flex items-center gap-2 text-slate-400">
                <Clock className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>Detectado: {incident.detectedAt} · Fuente: {incident.source}</span>
              </div>
              <p className="text-slate-300 leading-relaxed pt-1">{incident.description}</p>
            </div>

            {assignedAgencyObj && (
              <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Entidad asignada:</span>
                <span className="font-semibold text-cyan-300">
                  {assignedAgencyObj.shortName} ({incident.assignedUnit})
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Step 3 & 4: Human Verification & Priority Classification */}
        {incident.lifecycleStage !== 'cerrado' &&
          incident.lifecycleStage !== 'evaluado' &&
          incident.lifecycleStage !== 'descartado' && (
            <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-3 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-amber-400" />
                  Supervisión Humana y Clasificación de Riesgo (M03 / M05)
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onVerify(incident.id, true)}
                    disabled={incident.verificationStatus === 'confirmado'}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition ${
                      incident.verificationStatus === 'confirmado'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 cursor-default'
                        : 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {incident.verificationStatus === 'confirmado' ? 'Confirmado' : 'Confirmar Detección'}
                  </button>
                  <button
                    onClick={() => onVerify(incident.id, false)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-rose-600/80 text-slate-200 hover:text-white border border-slate-700 transition cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Descartar Falsa Alarma
                  </button>
                </div>
              </div>

              {/* Risk Level buttons */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-slate-400 mr-1">Prioridad operativa:</span>
                {(['verde', 'amarillo', 'naranja', 'rojo'] as RiskLevel[]).map((lvl) => {
                  const m = RISK_META[lvl];
                  const active = incident.riskLevel === lvl;
                  return (
                    <button
                      key={lvl}
                      onClick={() => onChangeRisk(incident.id, lvl)}
                      className={`px-2.5 py-1 rounded text-[11px] font-medium border transition cursor-pointer ${
                        active
                          ? `${m.bg} ${m.text} ${m.border} ring-1 ring-white/20`
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>

              {/* Step 5: Agency Assignment */}
              <form onSubmit={handleAssignSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-1">
                <div className="sm:col-span-5">
                  <select
                    value={selectedAgency}
                    onChange={(e) => setSelectedAgency(e.target.value as AgencyId)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
                  >
                    {AGENCIES.map((ag) => (
                      <option key={ag.id} value={ag.id}>
                        {ag.shortName} ({ag.activeUnits} unid.)
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-4">
                  <input
                    type="text"
                    value={unitCode}
                    onChange={(e) => setUnitCode(e.target.value)}
                    placeholder="Unidad (ej. BOM-B1-02)"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
                  />
                </div>
                <div className="sm:col-span-3">
                  <button
                    type="submit"
                    className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs py-1.5 px-3 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Despachar
                  </button>
                </div>
              </form>

              {/* Step 6-9 Operational tracking & close */}
              <div className="pt-2 border-t border-slate-800 space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Registrar actuación operativa o novedad en bitácora..."
                    className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddNote('seguimiento')}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 border border-slate-700 cursor-pointer"
                  >
                    Registrar Nota
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      onAdvanceStage(incident.id, 'recepcion_confirmada', 'Recepción confirmada por unidad asignada.')
                    }
                    className="text-[11px] px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-slate-700 cursor-pointer flex items-center gap-1"
                  >
                    <Radio className="w-3 h-3" /> Confirmar Recepción
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onAdvanceStage(incident.id, 'en_atencion', 'Unidad en sitio atendiendo el incidente.')
                    }
                    className="text-[11px] px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-amber-300 border border-slate-700 cursor-pointer"
                  >
                    Marcar En Atención
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onAdvanceStage(incident.id, 'cerrado', 'Incidente controlado y cerrado operativamente.')
                    }
                    className="text-[11px] px-2.5 py-1 rounded bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 cursor-pointer flex items-center gap-1"
                  >
                    <FileCheck2 className="w-3 h-3" /> Cerrar Incidente
                  </button>
                </div>
              </div>
            </div>
          )}

        {/* Step 10: Post-incident Evaluation */}
        {incident.lifecycleStage === 'cerrado' && (
          <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-lg p-3 space-y-2">
            <div className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
              <Star className="w-4 h-4" />
              Fase 10: Evaluación Posterior del Incidente
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-300">Calificación de eficacia:</span>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  onClick={() => setEvalScore(n)}
                  className={`px-2 py-0.5 rounded text-xs font-mono border cursor-pointer ${
                    evalScore === n
                      ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-bold'
                      : 'bg-slate-900 text-slate-300 border-slate-700'
                  }`}
                >
                  {n}★
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={evalNote}
                onChange={(e) => setEvalNote(e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
              />
              <button
                onClick={() => onEvaluateClose(incident.id, evalScore, evalNote)}
                className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs cursor-pointer"
              >
                Guardar Evaluación
              </button>
            </div>
          </div>
        )}

        {/* Audit / Actuaciones timeline */}
        <div>
          <h4 className="text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-cyan-400" />
            Historial de Actuaciones del Incidente ({incident.actuaciones.length})
          </h4>
          <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
            {incident.actuaciones
              .slice()
              .reverse()
              .map((act) => (
                <div
                  key={act.id}
                  className="bg-slate-950/60 border border-slate-800/80 rounded-lg px-3 py-2 text-xs flex items-start justify-between gap-2"
                >
                  <div>
                    <div className="font-semibold text-slate-200">
                      {act.author}{' '}
                      {act.agency && <span className="text-cyan-400 font-normal">· {act.agency}</span>}
                    </div>
                    <p className="text-slate-400 mt-0.5">{act.note}</p>
                  </div>
                  <span className="font-mono text-[10px] text-slate-500 shrink-0">{act.timestamp}</span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};
