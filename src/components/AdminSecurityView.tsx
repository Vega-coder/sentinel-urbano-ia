import React, { useState } from 'react';
import {
  Shield,
  Users,
  Lock,
  Database,
  Building2,
  Search,
  Key,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import { DEMO_USERS, TENANTS } from '../data/seedData';
import type { AuditLogEntry, TenantConfig } from '../types/platform';

interface AdminSecurityViewProps {
  currentTenant: TenantConfig;
  auditLogs: AuditLogEntry[];
  onSwitchTenant: (tenantId: string) => void;
  onResetDemo: () => void;
}

export const AdminSecurityView: React.FC<AdminSecurityViewProps> = ({
  currentTenant,
  auditLogs,
  onSwitchTenant,
  onResetDemo,
}) => {
  const [search, setSearch] = useState('');

  const filteredLogs = auditLogs.filter(
    (l) =>
      l.actor.toLowerCase().includes(search.toLowerCase()) ||
      l.action.toLowerCase().includes(search.toLowerCase()) ||
      l.targetId.toLowerCase().includes(search.toLowerCase()) ||
      l.details.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      {/* Top Security Posture Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Lock className="w-4 h-4 text-emerald-400" /> Cifrado en Tránsito y Reposo
          </div>
          <div className="text-base font-bold text-white mt-1">TLS 1.3 + AES-256</div>
          <div className="text-[11px] text-emerald-400 mt-0.5">Evidencia multimedia firmada SHA-256</div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Key className="w-4 h-4 text-cyan-400" /> Autenticación y RBAC
          </div>
          <div className="text-base font-bold text-white mt-1">MFA Obligatorio (100%)</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Separación estricta por rol y entidad</div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Database className="w-4 h-4 text-amber-400" /> Retención y Backups
          </div>
          <div className="text-base font-bold text-white mt-1">90 días video · 5 años log</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Replicación multi-zona + DRP activo</div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <RefreshCw className="w-4 h-4 text-rose-400" /> Entorno de Demostración
            </div>
            <div className="text-xs text-slate-300 mt-1">Reiniciar datos de prueba a estado inicial</div>
          </div>
          <button
            onClick={onResetDemo}
            className="mt-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white border border-slate-700 cursor-pointer"
          >
            Restablecer Demo
          </button>
        </div>
      </div>

      {/* Multi-Government Tenants & RBAC Users */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-cyan-400" />
            Arquitectura Multigobierno y Aislamiento de Datos (Sec. 5)
          </h3>
          <div className="space-y-2">
            {TENANTS.map((t) => {
              const active = t.id === currentTenant.id;
              return (
                <div
                  key={t.id}
                  className={`p-3 rounded-xl border text-xs transition ${
                    active
                      ? 'bg-cyan-500/10 border-cyan-500/50'
                      : 'bg-slate-950/60 border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="font-semibold text-white">{t.name}</div>
                      <div className="text-[11px] text-slate-400">
                        {t.city} · Modalidad: <span className="text-cyan-300">{t.licenseTier}</span>
                      </div>
                    </div>
                    {active ? (
                      <span className="text-[11px] px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold">
                        Instancia Activa
                      </span>
                    ) : (
                      <button
                        onClick={() => onSwitchTenant(t.id)}
                        className="text-[11px] px-2.5 py-1 rounded bg-slate-800 hover:bg-cyan-500 hover:text-slate-950 text-slate-200 font-medium cursor-pointer"
                      >
                        Cambiar Entorno
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {t.activeModules.map((m) => (
                      <span
                        key={m}
                        className="text-[10px] px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Users className="w-4 h-4 text-cyan-400" />
            Gestión de Usuarios y Permisos por Roles (M12)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2">Usuario</th>
                  <th className="py-2">Rol RBAC</th>
                  <th className="py-2">MFA</th>
                  <th className="py-2">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {DEMO_USERS.map((u) => (
                  <tr key={u.id}>
                    <td className="py-2.5">
                      <div className="font-semibold text-white">{u.name}</div>
                      <div className="text-[11px] text-slate-400">{u.email}</div>
                    </td>
                    <td className="py-2.5">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-cyan-300 text-[11px]">
                        {u.role}
                      </span>
                    </td>
                    <td className="py-2.5">
                      <span className="inline-flex items-center gap-1 text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Activo
                      </span>
                    </td>
                    <td className="py-2.5 text-slate-300">{u.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Immutable Audit Log */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-400" />
            Bitácora de Auditoría Inmutable ({filteredLogs.length} registros)
          </h3>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtrar por actor, acción o ID..."
              className="bg-slate-950 border border-slate-700 rounded-lg pl-8 pr-3 py-1 text-xs text-white"
            />
          </div>
        </div>

        <div className="overflow-x-auto max-h-72 overflow-y-auto">
          <table className="w-full text-xs text-left">
            <thead className="sticky top-0 bg-slate-900">
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2 px-2">Hora</th>
                <th className="py-2 px-2">Actor</th>
                <th className="py-2 px-2">Rol</th>
                <th className="py-2 px-2">Acción</th>
                <th className="py-2 px-2">Objetivo</th>
                <th className="py-2 px-2">Detalle</th>
                <th className="py-2 px-2">Origen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/30">
                  <td className="py-2 px-2 font-mono text-slate-400">{log.timestamp}</td>
                  <td className="py-2 px-2 font-medium text-white">{log.actor}</td>
                  <td className="py-2 px-2 text-cyan-300">{log.role}</td>
                  <td className="py-2 px-2 font-mono text-[11px] text-amber-300">{log.action}</td>
                  <td className="py-2 px-2 font-mono text-slate-200">{log.targetId}</td>
                  <td className="py-2 px-2 text-slate-300">{log.details}</td>
                  <td className="py-2 px-2 font-mono text-[10px] text-slate-500">{log.ipHash}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
