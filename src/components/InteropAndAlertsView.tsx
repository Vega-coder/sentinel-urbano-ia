import React, { useState } from 'react';
import {
  Network,
  BellRing,
  Webhook,
  Mail,
  MessageSquare,
  Smartphone,
  Globe,
  Send,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { AGENCIES } from '../data/seedData';
import type { AgencyId, DispatchNotification, Incident } from '../types/platform';

interface InteropAndAlertsViewProps {
  incidents: Incident[];
  notifications: DispatchNotification[];
  onSendTestNotification: (
    incidentId: string,
    agencyId: AgencyId,
    channel: DispatchNotification['channel']
  ) => void;
}

export const InteropAndAlertsView: React.FC<InteropAndAlertsViewProps> = ({
  incidents,
  notifications,
  onSendTestNotification,
}) => {
  const [testIncidentId, setTestIncidentId] = useState(incidents[0]?.id || '');
  const [testAgencyId, setTestAgencyId] = useState<AgencyId>('policia');
  const [testChannel, setTestChannel] = useState<DispatchNotification['channel']>('Webhook');

  const channelIcon = (ch: DispatchNotification['channel']) => {
    switch (ch) {
      case 'App Móvil':
      case 'Push':
        return <Smartphone className="w-3.5 h-3.5 text-cyan-400" />;
      case 'Webhook':
      case 'API REST':
        return <Webhook className="w-3.5 h-3.5 text-indigo-400" />;
      case 'Correo':
        return <Mail className="w-3.5 h-3.5 text-amber-400" />;
      case 'SMS':
        return <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />;
      default:
        return <Globe className="w-3.5 h-3.5 text-cyan-400" />;
    }
  };

  return (
    <div className="space-y-4">
      {/* Test Multi-channel Dispatch Simulator (Módulo 05) */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <BellRing className="w-4 h-4 text-amber-400" />
              Motor de Alertas Inteligentes y Prueba de Notificación Multicanal (M05)
            </h2>
            <p className="text-xs text-slate-400">
              Simula el envío inmediato por Panel Web, App Móvil, Push, Correo, SMS, Webhook o API REST.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          <select
            value={testIncidentId}
            onChange={(e) => setTestIncidentId(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white"
          >
            {incidents.map((i) => (
              <option key={i.id} value={i.id}>
                {i.id} — {i.categoryLabel}
              </option>
            ))}
          </select>

          <select
            value={testAgencyId}
            onChange={(e) => setTestAgencyId(e.target.value as AgencyId)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white"
          >
            {AGENCIES.map((a) => (
              <option key={a.id} value={a.id}>
                {a.shortName}
              </option>
            ))}
          </select>

          <select
            value={testChannel}
            onChange={(e) => setTestChannel(e.target.value as DispatchNotification['channel'])}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-xs text-white"
          >
            {(['Panel Web', 'App Móvil', 'Push', 'Correo', 'SMS', 'Webhook', 'API REST'] as const).map(
              (c) => (
                <option key={c} value={c}>
                  Canal: {c}
                </option>
              )
            )}
          </select>

          <button
            onClick={() => testIncidentId && onSendTestNotification(testIncidentId, testAgencyId, testChannel)}
            className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            Emitir Notificación de Prueba
          </button>
        </div>
      </div>

      {/* Two columns: Notification Log & Institutional Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Notifications Log */}
        <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Registro de Alertas Distribuidas ({notifications.length})
          </h3>
          <div className="space-y-2 max-h-[560px] overflow-y-auto pr-1">
            {notifications.map((n) => (
              <div
                key={n.id}
                className="bg-slate-950/70 border border-slate-800 rounded-lg p-3 text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                    {channelIcon(n.channel)}
                    {n.channel}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                      <CheckCircle2 className="w-2.5 h-2.5" /> {n.status}
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">{n.timestamp}</span>
                  </div>
                </div>
                <div className="text-slate-300 font-medium">{n.summary}</div>
                <div className="text-[11px] text-slate-400">Destino: {n.recipient}</div>
                <pre className="bg-slate-900 border border-slate-800 rounded p-2 text-[10px] font-mono text-cyan-300 overflow-x-auto">
                  {n.payloadPreview}
                </pre>
              </div>
            ))}
          </div>
        </div>

        {/* Institutional Interoperability Matrix (Módulo 06) */}
        <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Network className="w-4 h-4 text-cyan-400" />
              Interoperabilidad Institucional y Perfiles por Entidad (M06)
            </h3>
            <span className="text-[11px] text-emerald-400 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Convenios mTLS + OAuth2
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[560px] overflow-y-auto pr-1">
            {AGENCIES.map((ag) => (
              <div
                key={ag.id}
                className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 space-y-2 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold text-white">{ag.name}</div>
                    <div className="text-[10px] font-mono text-cyan-400">
                      Protocolo {ag.protocolCode} · {ag.activeUnits} unidades
                    </div>
                  </div>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full border ${
                      ag.integrationStatus === 'Conectado'
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                    }`}
                  >
                    {ag.integrationStatus}
                  </span>
                </div>

                <p className="text-[11px] text-slate-400 leading-snug">{ag.legalScope}</p>

                <div className="flex flex-wrap gap-1">
                  {ag.permissions.map((p) => (
                    <span
                      key={p}
                      className="text-[10px] px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300"
                    >
                      {p}
                    </span>
                  ))}
                </div>

                <div className="pt-1.5 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                  <span className="truncate max-w-[210px]">{ag.endpoint}</span>
                  <span>Resp: {ag.avgResponseMin}m</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
