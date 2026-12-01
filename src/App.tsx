import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bell,
  Bot,
  Camera,
  CheckCircle2,
  Clock,
  Cpu,
  LayoutDashboard,
  LogOut,
  Network,
  Plus,
  Shield,
  Smartphone,
  Sparkles,
  Zap,
  X,
  PlayCircle,
} from 'lucide-react';
import {
  AGENCIES,
  CATEGORY_META,
  EVACUATION_CORRIDORS,
  INITIAL_AUDIT_LOGS,
  INITIAL_CAMERAS,
  INITIAL_INCIDENTS,
  INITIAL_NOTIFICATIONS,
  MAP_RESOURCES,
  RISK_META,
  TENANTS,
} from './data/seedData';
import type {
  AgencyId,
  AuditLogEntry,
  CameraDevice,
  DemoUser,
  DispatchNotification,
  EventCategory,
  Incident,
  LifecycleStage,
  RiskLevel,
} from './types/platform';
import { LoginScreen } from './components/LoginScreen';
import { GeospatialMap } from './components/GeospatialMap';
import { IncidentLifecyclePanel } from './components/IncidentLifecyclePanel';
import { CameraFeedCanvas } from './components/CameraFeedCanvas';
import { CamerasAndAIView } from './components/CamerasAndAIView';
import { InteropAndAlertsView } from './components/InteropAndAlertsView';
import { AnalyticsView } from './components/AnalyticsView';
import { MobileAppSimulator } from './components/MobileAppSimulator';
import { AIAssistantView } from './components/AIAssistantView';
import { AdminSecurityView } from './components/AdminSecurityView';
import { VideoTourModal } from './components/VideoTourModal';

type NavTab = 'c4' | 'cameras' | 'interop' | 'analytics' | 'mobile' | 'assistant' | 'admin';

const STORAGE_KEY = 'sentinel_urbano_demo_v1';

function nowTime() {
  return new Date().toLocaleTimeString('es-CO', { hour12: false });
}

export function App() {
  const [user, setUser] = useState<DemoUser | null>(null);
  const [tenantId, setTenantId] = useState<string>(TENANTS[0].id);
  const [activeTab, setActiveTab] = useState<NavTab>('c4');

  const [cameras, setCameras] = useState<CameraDevice[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).cameras ?? INITIAL_CAMERAS;
    } catch {
      /* ignore */
    }
    return INITIAL_CAMERAS;
  });

  const [incidents, setIncidents] = useState<Incident[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).incidents ?? INITIAL_INCIDENTS;
    } catch {
      /* ignore */
    }
    return INITIAL_INCIDENTS;
  });

  const [notifications, setNotifications] = useState<DispatchNotification[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).notifications ?? INITIAL_NOTIFICATIONS;
    } catch {
      /* ignore */
    }
    return INITIAL_NOTIFICATIONS;
  });

  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).auditLogs ?? INITIAL_AUDIT_LOGS;
    } catch {
      /* ignore */
    }
    return INITIAL_AUDIT_LOGS;
  });

  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(INITIAL_INCIDENTS[0].id);
  const [riskFilter, setRiskFilter] = useState<RiskLevel | 'todos'>('todos');
  const [toast, setToast] = useState<{ title: string; tone: 'danger' | 'info' | 'success' } | null>(null);
  const [showManualModal, setShowManualModal] = useState(false);
  const [showVideoTour, setShowVideoTour] = useState(false);

  // Manual Incident modal fields
  const [manualCategory, setManualCategory] = useState<EventCategory>('agresion_fisica');
  const [manualTitle, setManualTitle] = useState('');
  const [manualAddress, setManualAddress] = useState('');
  const [manualZone, setManualZone] = useState('Zona Centro Histórico');
  const [manualRisk, setManualRisk] = useState<RiskLevel>('naranja');

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ cameras, incidents, notifications, auditLogs })
      );
    } catch {
      /* ignore quota errors */
    }
  }, [cameras, incidents, notifications, auditLogs]);

  const showToast = (title: string, tone: 'danger' | 'info' | 'success' = 'info') => {
    setToast({ title, tone });
    setTimeout(() => {
      setToast((curr) => (curr?.title === title ? null : curr));
    }, 4500);
  };

  const currentTenant = useMemo(
    () => TENANTS.find((t) => t.id === tenantId) || TENANTS[0],
    [tenantId]
  );

  const tenantCameras = useMemo(
    () => cameras.filter((c) => c.tenantId === currentTenant.id),
    [cameras, currentTenant.id]
  );

  const tenantIncidents = useMemo(
    () => incidents.filter((i) => i.tenantId === currentTenant.id),
    [incidents, currentTenant.id]
  );

  const tenantResources = useMemo(
    () => MAP_RESOURCES.filter((r) => r.tenantId === currentTenant.id),
    [currentTenant.id]
  );

  const tenantCorridors = useMemo(
    () => EVACUATION_CORRIDORS.filter((c) => c.tenantId === currentTenant.id),
    [currentTenant.id]
  );

  const tenantNotifications = useMemo(
    () => notifications.filter((n) => n.tenantId === currentTenant.id),
    [notifications, currentTenant.id]
  );

  const tenantAuditLogs = useMemo(
    () => auditLogs.filter((l) => l.tenantId === currentTenant.id),
    [auditLogs, currentTenant.id]
  );

  // Keep selectedIncidentId aligned with current tenant
  useEffect(() => {
    if (!tenantIncidents.some((i) => i.id === selectedIncidentId)) {
      setSelectedIncidentId(tenantIncidents[0]?.id || null);
    }
  }, [currentTenant.id, tenantIncidents, selectedIncidentId]);

  const selectedIncident = useMemo(
    () => tenantIncidents.find((i) => i.id === selectedIncidentId) || tenantIncidents[0] || null,
    [tenantIncidents, selectedIncidentId]
  );

  const selectedCamera = useMemo(
    () => (selectedIncident?.cameraId ? tenantCameras.find((c) => c.id === selectedIncident.cameraId) || null : null),
    [tenantCameras, selectedIncident]
  );

  const filteredIncidents = useMemo(
    () =>
      tenantIncidents.filter((i) => (riskFilter === 'todos' ? true : i.riskLevel === riskFilter)),
    [tenantIncidents, riskFilter]
  );

  const addAudit = (
    action: string,
    targetId: string,
    details: string,
    actor = user?.name || 'Operador C4',
    role: AuditLogEntry['role'] = user?.role || 'Operador C4'
  ) => {
    const entry: AuditLogEntry = {
      id: `AUD-${Math.floor(1000 + Math.random() * 9000)}`,
      tenantId: currentTenant.id,
      timestamp: nowTime(),
      actor,
      role,
      action,
      targetId,
      details,
      ipHash: '10.24.0.14 (MFA OK)',
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  const pushNotification = (
    incidentId: string,
    channel: DispatchNotification['channel'],
    recipient: string,
    summary: string,
    payloadObj: Record<string, unknown>
  ) => {
    const notif: DispatchNotification = {
      id: `NOT-${Math.floor(100 + Math.random() * 899)}`,
      tenantId: currentTenant.id,
      incidentId,
      timestamp: nowTime(),
      channel,
      recipient,
      summary,
      status: 'Entregado',
      payloadPreview: JSON.stringify(payloadObj),
    };
    setNotifications((prev) => [notif, ...prev]);
  };

  // Trigger simulated AI detection (Módulo 02 + 05)
  const handleTriggerAISimulation = (category: EventCategory, preferredCamId?: string) => {
    const onlineCams = tenantCameras.filter((c) => c.status === 'online' && c.aiEnabled);
    const cam =
      (preferredCamId && tenantCameras.find((c) => c.id === preferredCamId)) ||
      onlineCams[Math.floor(Math.random() * onlineCams.length)] ||
      tenantCameras[0];

    if (!cam) return;

    const meta = CATEGORY_META[category];
    const conf = Math.floor(86 + Math.random() * 12);
    const newId = `INC-2026-${Math.floor(420 + Math.random() * 579)}`;
    const t = nowTime();

    const newIncident: Incident = {
      id: newId,
      tenantId: currentTenant.id,
      title: `${meta.label} detectado en ${cam.name}`,
      category,
      categoryLabel: meta.label,
      detectedAt: t,
      lat: cam.lat + (Math.random() - 0.5) * 0.001,
      lng: cam.lng + (Math.random() - 0.5) * 0.001,
      address: `${cam.name} (${cam.zone})`,
      zone: cam.zone,
      cameraId: cam.id,
      cameraName: `${cam.code} · ${cam.name}`,
      source: 'IA Visión Computacional',
      aiConfidence: conf,
      riskLevel: meta.defaultRisk,
      verificationStatus: 'pendiente',
      lifecycleStage: 'alerta_generada',
      assignedAgency: null,
      assignedUnit: null,
      description: `Detección automática de ${meta.label.toLowerCase()} mediante modelo de visión computacional con ${conf}% de confianza. Sujeto a verificación humana obligatoria en Centro C4.`,
      isMvpPriority: meta.mvp,
      evidenceBoxes: [
        {
          id: `box-${Date.now()}`,
          label: meta.boxLabel,
          confidence: conf,
          x: 38,
          y: 36,
          w: 24,
          h: 32,
          color: meta.defaultRisk === 'rojo' ? '#f43f5e' : '#f97316',
          isRisk: true,
        },
      ],
      actuaciones: [
        {
          id: `act-${Date.now()}`,
          timestamp: t,
          author: 'Motor IA YOLOv8-Urban',
          note: `Evento ${meta.boxLabel} detectado (${conf}% confianza). Alerta enviada a Sala C4.`,
          stage: 'alerta_generada',
        },
      ],
    };

    setIncidents((prev) => [newIncident, ...prev]);
    setSelectedIncidentId(newId);
    pushNotification(
      newId,
      'Panel Web',
      'Sala C4 — Cola de Verificación',
      `Nueva detección IA (${RISK_META[meta.defaultRisk].label}): ${meta.label} en ${cam.code}`,
      { event: meta.boxLabel, confidence: conf / 100, risk: meta.defaultRisk, camera: cam.code }
    );
    addAudit(
      'DETECCION_AUTOMATICA_IA',
      newId,
      `${meta.label} (${conf}%) en cámara ${cam.code}.`,
      'Motor IA YOLOv8-Urban',
      'Motor IA'
    );
    showToast(`Alerta IA: ${meta.label} (${conf}%) en ${cam.code}`, 'danger');
  };

  // Human Verification (Módulo 05 / 08)
  const handleVerify = (incidentId: string, approved: boolean) => {
    const t = nowTime();
    setIncidents((prev) =>
      prev.map((inc) => {
        if (inc.id !== incidentId) return inc;
        const nextStage: LifecycleStage = approved ? 'verificacion_humana' : 'descartado';
        return {
          ...inc,
          verificationStatus: approved ? 'confirmado' : 'descartado',
          lifecycleStage: nextStage,
          actuaciones: [
            ...inc.actuaciones,
            {
              id: `act-${Date.now()}`,
              timestamp: t,
              author: user?.name || 'Operador C4',
              note: approved
                ? 'Detección verificada y confirmada visualmente por operador humano.'
                : 'Alerta descartada como falsa alarma tras verificación visual.',
              stage: nextStage,
            },
          ],
        };
      })
    );
    addAudit(
      approved ? 'VERIFICACION_CONFIRMADA' : 'FALSA_ALARMA_DESCARTADA',
      incidentId,
      approved ? 'Incidente validado por operador.' : 'Descartado tras inspección visual.'
    );
    showToast(
      approved ? `${incidentId} verificado y confirmado` : `${incidentId} descartado como falsa alarma`,
      approved ? 'success' : 'info'
    );
  };

  const handleChangeRisk = (incidentId: string, risk: RiskLevel) => {
    const t = nowTime();
    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === incidentId
          ? {
              ...inc,
              riskLevel: risk,
              lifecycleStage:
                inc.lifecycleStage === 'alerta_generada' || inc.lifecycleStage === 'verificacion_humana'
                  ? 'priorizado'
                  : inc.lifecycleStage,
              actuaciones: [
                ...inc.actuaciones,
                {
                  id: `act-${Date.now()}`,
                  timestamp: t,
                  author: user?.name || 'Operador C4',
                  note: `Prioridad ajustada a ${RISK_META[risk].label} (${RISK_META[risk].desc}).`,
                  stage: 'priorizado',
                },
              ],
            }
          : inc
      )
    );
    addAudit('MODIFICACION_PRIORIDAD', incidentId, `Nivel de riesgo cambiado a ${risk.toUpperCase()}.`);
    showToast(`Prioridad de ${incidentId} actualizada a ${RISK_META[risk].label}`, 'info');
  };

  const handleAssignAgency = (incidentId: string, agencyId: AgencyId, unit: string) => {
    const t = nowTime();
    const ag = AGENCIES.find((a) => a.id === agencyId);
    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === incidentId
          ? {
              ...inc,
              verificationStatus: 'confirmado',
              assignedAgency: agencyId,
              assignedUnit: unit,
              lifecycleStage: 'asignado',
              actuaciones: [
                ...inc.actuaciones,
                {
                  id: `act-${Date.now()}`,
                  timestamp: t,
                  author: user?.name || 'Operador C4',
                  agency: ag?.shortName,
                  note: `Asignado a ${ag?.name} — Unidad despachada: ${unit}.`,
                  stage: 'asignado',
                },
              ],
            }
          : inc
      )
    );
    pushNotification(
      incidentId,
      'App Móvil',
      `${unit} (${ag?.shortName})`,
      `Despacho prioritario para ${incidentId}`,
      { incidentId, agency: agencyId, unit, protocol: ag?.protocolCode }
    );
    pushNotification(
      incidentId,
      'Webhook',
      ag?.endpoint || 'https://api.c4.gov/webhook',
      `Notificación interoperable enviada a ${ag?.shortName}`,
      { incidentId, protocol: ag?.protocolCode, unit }
    );
    addAudit('ASIGNACION_INSTITUCIONAL', incidentId, `Despachado ${unit} (${ag?.shortName}).`);
    showToast(`${incidentId} despachado a ${ag?.shortName} (${unit})`, 'success');
  };

  const handleAdvanceStage = (
    incidentId: string,
    stage: LifecycleStage,
    note: string,
    authorOverride?: string,
    agencyName?: string,
    photoAttached?: boolean
  ) => {
    const t = nowTime();
    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === incidentId
          ? {
              ...inc,
              lifecycleStage: stage,
              actuaciones: [
                ...inc.actuaciones,
                {
                  id: `act-${Date.now()}`,
                  timestamp: t,
                  author: authorOverride || user?.name || 'Operador C4',
                  agency: agencyName,
                  note,
                  stage,
                  photoAttached,
                },
              ],
            }
          : inc
      )
    );
    addAudit(
      `CAMBIO_ETAPA_${stage.toUpperCase()}`,
      incidentId,
      note,
      authorOverride || user?.name || 'Operador C4',
      authorOverride ? 'Unidad Móvil' : user?.role || 'Operador C4'
    );
    showToast(`${incidentId} actualizado a "${stage.replace('_', ' ')}"`, 'info');
  };

  const handleEvaluateClose = (incidentId: string, score: number, notes: string) => {
    const t = nowTime();
    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === incidentId
          ? {
              ...inc,
              lifecycleStage: 'evaluado',
              evaluationScore: score,
              evaluationNotes: notes,
              actuaciones: [
                ...inc.actuaciones,
                {
                  id: `act-${Date.now()}`,
                  timestamp: t,
                  author: user?.name || 'Supervisor C4',
                  note: `Evaluación posterior completada (${score}/5 ★): ${notes}`,
                  stage: 'evaluado',
                },
              ],
            }
          : inc
      )
    );
    addAudit('EVALUACION_POST_INCIDENTE', incidentId, `Calificación ${score}/5: ${notes}`);
    showToast(`Evaluación de ${incidentId} guardada (${score}/5 ★)`, 'success');
  };

  const handleCreateManualIncident = (e: React.FormEvent) => {
    e.preventDefault();
    const meta = CATEGORY_META[manualCategory];
    const newId = `INC-MAN-${Math.floor(500 + Math.random() * 499)}`;
    const t = nowTime();
    const newInc: Incident = {
      id: newId,
      tenantId: currentTenant.id,
      title: manualTitle.trim() || `${meta.label} reportado manualmente`,
      category: manualCategory,
      categoryLabel: meta.label,
      detectedAt: t,
      lat: currentTenant.center[0] + (Math.random() - 0.5) * 0.012,
      lng: currentTenant.center[1] + (Math.random() - 0.5) * 0.012,
      address: manualAddress.trim() || 'Dirección central reportada por operador',
      zone: manualZone,
      cameraId: null,
      cameraName: 'Registro Manual C4',
      source: 'Reporte Manual C4',
      aiConfidence: 100,
      riskLevel: manualRisk,
      verificationStatus: 'confirmado',
      lifecycleStage: 'priorizado',
      assignedAgency: null,
      assignedUnit: null,
      description: 'Incidente ingresado manualmente por operador del Centro de Comando.',
      evidenceBoxes: [],
      actuaciones: [
        {
          id: `act-${Date.now()}`,
          timestamp: t,
          author: user?.name || 'Operador C4',
          note: 'Registro manual creado y validado directamente en Centro C4.',
          stage: 'priorizado',
        },
      ],
    };
    setIncidents((prev) => [newInc, ...prev]);
    setSelectedIncidentId(newId);
    setShowManualModal(false);
    setManualTitle('');
    setManualAddress('');
    addAudit('REGISTRO_MANUAL_INCIDENTE', newId, `${newInc.title} en ${newInc.address}.`);
    showToast(`Incidente manual ${newId} registrado`, 'success');
  };

  const handleMobileReport = (
    category: EventCategory,
    address: string,
    description: string,
    agency: AgencyId
  ) => {
    const meta = CATEGORY_META[category];
    const ag = AGENCIES.find((a) => a.id === agency);
    const newId = `INC-MOV-${Math.floor(100 + Math.random() * 899)}`;
    const t = nowTime();
    const newInc: Incident = {
      id: newId,
      tenantId: currentTenant.id,
      title: `${meta.label} (Reporte App Móvil ${ag?.shortName})`,
      category,
      categoryLabel: meta.label,
      detectedAt: t,
      lat: currentTenant.center[0] + (Math.random() - 0.5) * 0.01,
      lng: currentTenant.center[1] + (Math.random() - 0.5) * 0.01,
      address,
      zone: 'Reporte en Campo',
      cameraId: null,
      cameraName: `App Móvil · ${ag?.shortName}`,
      source: 'App Móvil Institucional',
      aiConfidence: 100,
      riskLevel: meta.defaultRisk,
      verificationStatus: 'pendiente',
      lifecycleStage: 'alerta_generada',
      assignedAgency: agency,
      assignedUnit: null,
      description,
      evidenceBoxes: [],
      actuaciones: [
        {
          id: `act-${Date.now()}`,
          timestamp: t,
          author: `Reporte Móvil (${ag?.shortName})`,
          agency: ag?.shortName,
          note: description,
          stage: 'alerta_generada',
          photoAttached: true,
        },
      ],
    };
    setIncidents((prev) => [newInc, ...prev]);
    setSelectedIncidentId(newId);
    pushNotification(
      newId,
      'App Móvil',
      'Sala C4 — Cola de Verificación',
      `Reporte móvil recibido: ${meta.label} en ${address}`,
      { source: 'mobile_app', category, address }
    );
    addAudit('REPORTE_DESDE_APP_MOVIL', newId, `Reportado desde App Móvil (${ag?.shortName}) en ${address}.`, 'Unidad Móvil', 'Unidad Móvil');
    showToast(`Nuevo reporte móvil ${newId} recibido en C4`, 'danger');
  };

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setCameras(INITIAL_CAMERAS);
    setIncidents(INITIAL_INCIDENTS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setSelectedIncidentId(INITIAL_INCIDENTS[0].id);
    showToast('Demo restablecida al estado inicial', 'info');
  };

  if (!user) {
    return (
      <LoginScreen
        onAuthenticate={(u, selectedTenant) => {
          setUser(u);
          setTenantId(selectedTenant);
        }}
      />
    );
  }

  const activeIncidents = tenantIncidents.filter(
    (i) => i.lifecycleStage !== 'cerrado' && i.lifecycleStage !== 'evaluado' && i.lifecycleStage !== 'descartado'
  );
  const redCount = activeIncidents.filter((i) => i.riskLevel === 'rojo').length;
  const onlineCams = tenantCameras.filter((c) => c.status === 'online').length;
  const pendingVerificationCount = activeIncidents.filter((i) => i.verificationStatus === 'pendiente').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-4 right-4 z-[999] px-4 py-3 rounded-xl border shadow-2xl text-xs font-medium flex items-center gap-2.5 backdrop-blur-md ${
            toast.tone === 'danger'
              ? 'bg-rose-950/95 border-rose-500/60 text-rose-100'
              : toast.tone === 'success'
              ? 'bg-emerald-950/95 border-emerald-500/60 text-emerald-100'
              : 'bg-slate-900/95 border-cyan-500/50 text-cyan-100'
          }`}
        >
          <Zap className="w-4 h-4 shrink-0" />
          <span>{toast.title}</span>
        </div>
      )}

      {/* Manual Incident Modal */}
      {showManualModal && (
        <div className="fixed inset-0 z-[1000] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateManualIncident}
            className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Registro Manual de Incidente (M08)</h3>
              <button
                type="button"
                onClick={() => setShowManualModal(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">Categoría</label>
                <select
                  value={manualCategory}
                  onChange={(e) => setManualCategory(e.target.value as EventCategory)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-white"
                >
                  {Object.entries(CATEGORY_META).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Título del incidente</label>
                <input
                  required
                  value={manualTitle}
                  onChange={(e) => setManualTitle(e.target.value)}
                  placeholder="Ej. Llamada 123 por incendio en local comercial"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 mb-1">Dirección</label>
                  <input
                    required
                    value={manualAddress}
                    onChange={(e) => setManualAddress(e.target.value)}
                    placeholder="Cra 7 # 14-20"
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Nivel de Riesgo</label>
                  <select
                    value={manualRisk}
                    onChange={(e) => setManualRisk(e.target.value as RiskLevel)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-white"
                  >
                    <option value="verde">Verde</option>
                    <option value="amarillo">Amarillo</option>
                    <option value="naranja">Naranja</option>
                    <option value="rojo">Rojo</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-slate-300 mb-1">Zona</label>
                <input
                  value={manualZone}
                  onChange={(e) => setManualZone(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-white"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowManualModal(false)}
                className="px-3 py-2 rounded-lg bg-slate-800 text-xs text-slate-300 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs cursor-pointer"
              >
                Registrar en Centro C4
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Top Navigation & Command Bar */}
      <header className="sticky top-0 z-50 bg-slate-950/92 backdrop-blur border-b border-slate-800 px-4 py-2.5">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Shield className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm tracking-tight text-white">SENTINEL URBANO IA</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-mono">
                  ONLINE · 140ms
                </span>
              </div>
              <div className="text-[11px] text-slate-400">{currentTenant.name}</div>
            </div>
          </div>

          {/* Demo AI Event Simulator & Tenant Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="hidden xl:flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-lg p-1">
              <span className="text-[10px] text-slate-400 px-2 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400" /> Simular IA:
              </span>
              {(
                [
                  ['incendio', 'Incendio'],
                  ['caida_persona', 'Caída'],
                  ['aglomeracion', 'Aglomeración'],
                  ['agresion_fisica', 'Agresión'],
                  ['intrusion', 'Intrusión'],
                ] as const
              ).map(([cat, lbl]) => (
                <button
                  key={cat}
                  onClick={() => handleTriggerAISimulation(cat)}
                  className="px-2 py-1 rounded text-[11px] bg-slate-950 hover:bg-rose-600/80 text-slate-200 hover:text-white border border-slate-800 transition cursor-pointer"
                >
                  + {lbl}
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowVideoTour(true)}
              className="px-2.5 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-xs text-cyan-200 font-medium flex items-center gap-1.5 cursor-pointer"
            >
              <PlayCircle className="w-3.5 h-3.5 text-cyan-400" /> Video Tour
            </button>

            <button
              onClick={() => setShowManualModal(true)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-cyan-400" /> Reporte Manual
            </button>

            <select
              value={tenantId}
              onChange={(e) => setTenantId(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-cyan-300 font-medium"
              title="Cambiar instancia gubernamental"
            >
              {TENANTS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.shortName}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
              <div className="text-right hidden sm:block">
                <div className="text-xs font-semibold text-white">{user.name}</div>
                <div className="text-[10px] text-cyan-400">{user.role}</div>
              </div>
              <button
                onClick={() => setUser(null)}
                title="Cerrar sesión"
                className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="max-w-[1600px] mx-auto mt-2.5 flex items-center gap-1 overflow-x-auto pb-0.5">
          {(
            [
              ['c4', 'Centro de Comando C4', LayoutDashboard],
              ['cameras', 'Cámaras e IA (M01-M02)', Camera],
              ['interop', 'Alertas e Interoperabilidad (M05-M06)', Network],
              ['analytics', 'Estadísticas y Reportes (M09)', BarChart3],
              ['mobile', 'App Móvil (M10)', Smartphone],
              ['assistant', 'Asistente IA (M11)', Bot],
              ['admin', 'Seguridad y Multigobierno (M12)', Shield],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                activeTab === id
                  ? 'bg-cyan-500 text-slate-950 font-semibold shadow-sm shadow-cyan-500/30'
                  : 'text-slate-300 hover:bg-slate-900 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
              {id === 'c4' && pendingVerificationCount > 0 && (
                <span className="ml-1 px-1.5 py-0.2 rounded-full bg-rose-600 text-white text-[10px] font-bold">
                  {pendingVerificationCount}
                </span>
              )}
            </button>
          ))}
        </nav>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto p-4 space-y-4">
        {activeTab === 'c4' && (
          <>
            {/* KPI Bar (Módulo 07) */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3">
                <div className="text-[11px] text-slate-400 flex items-center justify-between">
                  Cámaras Conectadas <Camera className="w-3.5 h-3.5 text-cyan-400" />
                </div>
                <div className="text-xl font-bold text-white mt-1">
                  {onlineCams} <span className="text-xs font-normal text-slate-400">/ {tenantCameras.length}</span>
                </div>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3">
                <div className="text-[11px] text-slate-400 flex items-center justify-between">
                  Alertas Activas <Bell className="w-3.5 h-3.5 text-amber-400" />
                </div>
                <div className="text-xl font-bold text-white mt-1">{activeIncidents.length}</div>
              </div>

              <div className="bg-slate-900/90 border border-rose-500/30 rounded-xl p-3">
                <div className="text-[11px] text-rose-300 flex items-center justify-between">
                  Emergencias Rojas <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                </div>
                <div className="text-xl font-bold text-rose-400 mt-1">{redCount}</div>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3">
                <div className="text-[11px] text-slate-400 flex items-center justify-between">
                  Pend. Verificación <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
                </div>
                <div className="text-xl font-bold text-amber-300 mt-1">{pendingVerificationCount}</div>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3">
                <div className="text-[11px] text-slate-400 flex items-center justify-between">
                  T. Respuesta Prom. <Clock className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <div className="text-xl font-bold text-emerald-400 mt-1">4.2 min</div>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3">
                <div className="text-[11px] text-slate-400 flex items-center justify-between">
                  Motor IA YOLO <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                </div>
                <div className="text-xl font-bold text-cyan-300 mt-1 flex items-center gap-1.5">
                  118 ms <Activity className="w-4 h-4 text-emerald-400" />
                </div>
              </div>
            </div>

            {/* Mobile/Tablet AI trigger bar */}
            <div className="xl:hidden bg-slate-900/80 border border-slate-800 rounded-xl p-2.5 flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-slate-300 font-medium mr-1 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Simular detección IA:
              </span>
              {(
                [
                  ['incendio', 'Incendio'],
                  ['caida_persona', 'Caída'],
                  ['aglomeracion', 'Aglomeración'],
                  ['agresion_fisica', 'Agresión'],
                  ['intrusion', 'Intrusión'],
                ] as const
              ).map(([cat, lbl]) => (
                <button
                  key={cat}
                  onClick={() => handleTriggerAISimulation(cat)}
                  className="px-2.5 py-1 rounded bg-slate-950 hover:bg-rose-600 text-xs text-slate-200 border border-slate-700 cursor-pointer"
                >
                  + {lbl}
                </button>
              ))}
            </div>

            {/* Main C4 Grid: Left Queue | Center Map & Cameras | Right Lifecycle */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
              {/* Left: Incident Queue */}
              <div className="xl:col-span-3 bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden flex flex-col">
                <div className="p-3 border-b border-slate-800 bg-slate-950/60 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
                      Cola de Incidentes ({filteredIncidents.length})
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {(['todos', 'rojo', 'naranja', 'amarillo', 'verde'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        onClick={() => setRiskFilter(lvl)}
                        className={`px-2 py-0.5 rounded text-[10px] font-medium border capitalize cursor-pointer ${
                          riskFilter === lvl
                            ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-200'
                            : 'bg-slate-950 border-slate-800 text-slate-400'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="divide-y divide-slate-800/80 max-h-[680px] overflow-y-auto">
                  {filteredIncidents.map((inc) => {
                    const rm = RISK_META[inc.riskLevel];
                    const selected = selectedIncident?.id === inc.id;
                    return (
                      <button
                        key={inc.id}
                        onClick={() => setSelectedIncidentId(inc.id)}
                        className={`w-full text-left p-3 transition cursor-pointer ${
                          selected
                            ? 'bg-cyan-500/10 border-l-4 border-l-cyan-400'
                            : 'hover:bg-slate-800/40'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-mono text-[11px] font-bold text-slate-300">{inc.id}</span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded border font-semibold ${rm.bg} ${rm.text} ${rm.border}`}>
                            {rm.label}
                          </span>
                        </div>
                        <div className="text-xs font-semibold text-white mt-1 line-clamp-2">
                          {inc.title}
                        </div>
                        <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-400">
                          <span>IA {inc.aiConfidence}% · {inc.verificationStatus}</span>
                          <span className="font-mono">{inc.detectedAt}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Center: Map + Live Camera Mini-Wall */}
              <div className="xl:col-span-5 space-y-4">
                <GeospatialMap
                  tenant={currentTenant}
                  cameras={tenantCameras}
                  incidents={tenantIncidents}
                  resources={tenantResources}
                  corridors={tenantCorridors}
                  selectedIncidentId={selectedIncident?.id || null}
                  onSelectIncident={(id) => setSelectedIncidentId(id)}
                  onSelectCamera={(cam) => {
                    const inc = tenantIncidents.find((i) => i.cameraId === cam.id);
                    if (inc) setSelectedIncidentId(inc.id);
                    else showToast(`Cámara ${cam.code}: ${cam.name} (${cam.status})`, 'info');
                  }}
                />

                {/* Live Camera Strip */}
                <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                      <Camera className="w-3.5 h-3.5 text-cyan-400" />
                      Monitoreo en Vivo — Cámaras Prioritarias
                    </span>
                    <button
                      onClick={() => setActiveTab('cameras')}
                      className="text-[11px] text-cyan-400 hover:underline cursor-pointer"
                    >
                      Ver todas ({tenantCameras.length}) →
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {tenantCameras.slice(0, 2).map((cam) => {
                      const camInc = tenantIncidents.find(
                        (i) => i.cameraId === cam.id && i.lifecycleStage !== 'cerrado' && i.lifecycleStage !== 'descartado'
                      );
                      return (
                        <div key={cam.id} className="space-y-1">
                          <CameraFeedCanvas camera={cam} activeIncident={camInc} compact />
                          <div className="text-[11px] text-slate-300 truncate">{cam.name}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right: Incident Lifecycle & Verification Drawer */}
              <div className="xl:col-span-4">
                <IncidentLifecyclePanel
                  incident={selectedIncident}
                  camera={selectedCamera}
                  onVerify={handleVerify}
                  onChangeRisk={handleChangeRisk}
                  onAssignAgency={handleAssignAgency}
                  onAdvanceStage={(id, stage, note) => handleAdvanceStage(id, stage, note)}
                  onEvaluateClose={handleEvaluateClose}
                />
              </div>
            </div>
          </>
        )}

        {activeTab === 'cameras' && (
          <CamerasAndAIView
            tenantId={currentTenant.id}
            cameras={tenantCameras}
            incidents={tenantIncidents}
            onAddCamera={(cam) => {
              setCameras((prev) => [cam, ...prev]);
              addAudit('INTEGRACION_CAMARA', cam.code, `Dispositivo ${cam.type} (${cam.protocol}) conectado.`);
              showToast(`Cámara ${cam.code} integrada correctamente`, 'success');
            }}
            onToggleCameraAI={(camId) => {
              setCameras((prev) =>
                prev.map((c) => (c.id === camId ? { ...c, aiEnabled: !c.aiEnabled } : c))
              );
            }}
            onTriggerAISimulation={handleTriggerAISimulation}
          />
        )}

        {activeTab === 'interop' && (
          <InteropAndAlertsView
            incidents={tenantIncidents}
            notifications={tenantNotifications}
            onSendTestNotification={(incidentId, agencyId, channel) => {
              const ag = AGENCIES.find((a) => a.id === agencyId);
              pushNotification(
                incidentId,
                channel,
                `${ag?.shortName} (${channel})`,
                `Prueba de notificación institucional para ${incidentId}`,
                { test: true, incidentId, agency: agencyId, channel }
              );
              addAudit('PRUEBA_NOTIFICACION', incidentId, `Enviada por ${channel} a ${ag?.shortName}.`);
              showToast(`Notificación de prueba enviada por ${channel} a ${ag?.shortName}`, 'success');
            }}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView tenant={currentTenant} incidents={tenantIncidents} />
        )}

        {activeTab === 'mobile' && (
          <MobileAppSimulator
            incidents={tenantIncidents}
            onResponderUpdate={(id, stage, note, agencyName, photo) =>
              handleAdvanceStage(id, stage, note, `Unidad ${agencyName} (App Móvil)`, agencyName, photo)
            }
            onCreateMobileReport={handleMobileReport}
          />
        )}

        {activeTab === 'assistant' && (
          <AIAssistantView
            tenant={currentTenant}
            incidents={tenantIncidents}
            cameras={tenantCameras}
          />
        )}

        {activeTab === 'admin' && (
          <AdminSecurityView
            currentTenant={currentTenant}
            auditLogs={tenantAuditLogs}
            onSwitchTenant={(id) => {
              setTenantId(id);
              showToast(`Entorno cambiado a ${TENANTS.find((t) => t.id === id)?.shortName}`, 'info');
            }}
            onResetDemo={handleResetDemo}
          />
        )}
      </main>
      {showVideoTour && (
        <VideoTourModal
          onClose={() => setShowVideoTour(false)}
          onJumpToTab={(tab) => setActiveTab(tab)}
        />
      )}
    </div>
  );
}

export default App;
