import React from 'react';
import {
  BarChart3,
  Download,
  TrendingDown,
  TrendingUp,
  Clock,
  CheckCircle2,
  ShieldAlert,
  FileSpreadsheet,
} from 'lucide-react';
import {
  AGENCIES,
  HOURLY_STATS,
  MONTHLY_COMPARATIVE,
  RISK_META,
} from '../data/seedData';
import type { Incident, RiskLevel, TenantConfig } from '../types/platform';

interface AnalyticsViewProps {
  tenant: TenantConfig;
  incidents: Incident[];
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ tenant, incidents }) => {
  const total = incidents.length;
  const confirmed = incidents.filter((i) => i.verificationStatus === 'confirmado').length;
  const falseAlarms = incidents.filter((i) => i.verificationStatus === 'descartado').length;
  const falseAlarmRate = total > 0 ? ((falseAlarms / total) * 100).toFixed(1) : '0.0';

  const byRisk = (['rojo', 'naranja', 'amarillo', 'verde'] as RiskLevel[]).map((lvl) => ({
    level: lvl,
    meta: RISK_META[lvl],
    count: incidents.filter((i) => i.riskLevel === lvl).length,
  }));

  const byZoneMap = incidents.reduce<Record<string, number>>((acc, inc) => {
    acc[inc.zone] = (acc[inc.zone] || 0) + 1;
    return acc;
  }, {});
  const byZone = Object.entries(byZoneMap).sort((a, b) => b[1] - a[1]);

  const maxHourly = Math.max(...HOURLY_STATS.map((h) => h.incidentes), 1);

  const exportCSV = () => {
    const header = 'ID,FechaHora,Categoria,NivelRiesgo,ConfianzaIA,Verificacion,EstadoCiclo,Zona,Entidad\n';
    const rows = incidents
      .map(
        (i) =>
          `"${i.id}","${i.detectedAt}","${i.categoryLabel}","${i.riskLevel}",${i.aiConfidence},"${i.verificationStatus}","${i.lifecycleStage}","${i.zone}","${i.assignedAgency || 'Sin asignar'}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte-incidentes-${tenant.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportExecutiveHTML = () => {
    const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Reporte Ejecutivo — ${tenant.name}</title>
    <style>body{font-family:system-ui,sans-serif;max-width:900px;margin:40px auto;color:#0f172a;line-height:1.5}
    h1{border-bottom:2px solid #0ea5e9;padding-bottom:8px} table{width:100%;border-collapse:collapse;margin-top:16px}
    th,td{border:1px solid #cbd5e1;padding:8px;text-align:left;font-size:13px} th{background:#f1f5f9}</style></head>
    <body><h1>Reporte Ejecutivo de Seguridad Urbana Inteligente</h1>
    <p><strong>Entidad:</strong> ${tenant.name} (${tenant.city})<br/>
    <strong>Fecha de generación:</strong> ${new Date().toLocaleString('es-CO')}<br/>
    <strong>Total incidentes analizados:</strong> ${total} · <strong>Confirmados:</strong> ${confirmed} · <strong>Tasa de falsas alarmas:</strong> ${falseAlarmRate}%</p>
    <h2>Detalle de Incidentes</h2><table><thead><tr><th>ID</th><th>Evento</th><th>Riesgo</th><th>Confianza IA</th><th>Estado</th><th>Zona</th></tr></thead><tbody>
    ${incidents
      .map(
        (i) =>
          `<tr><td>${i.id}</td><td>${i.title}</td><td>${i.riskLevel.toUpperCase()}</td><td>${i.aiConfidence}%</td><td>${i.lifecycleStage}</td><td>${i.zone}</td></tr>`
      )
      .join('')}
    </tbody></table>
    <p style="margin-top:24px;font-size:12px;color:#475569">Nota de Gobernanza IA: Los análisis predictivos y estadísticos están orientados a la planificación de recursos y prevención situacional agregada, evitando cualquier perfilamiento individual.</p>
    </body></html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte-ejecutivo-${tenant.id}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Header & Exports */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 rounded-xl p-4">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-cyan-400" />
            Inteligencia Estadística y Análisis Histórico (M09)
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Planificación de recursos, prevención situacional y evaluación de desempeño sin perfilamiento individual.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={exportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            Exportar CSV
          </button>
          <button
            onClick={exportExecutiveHTML}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-xs font-semibold text-slate-950 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Descargar Reporte Ejecutivo
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400">Precisión Validada del Motor IA</div>
          <div className="text-2xl font-bold text-white mt-1 flex items-baseline gap-2">
            96.1%
            <span className="text-xs text-emerald-400 flex items-center gap-0.5">
              <TrendingUp className="w-3.5 h-3.5" /> +1.5%
            </span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Sensibilidad en piloto controlado: 94.8%</div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400">Tiempo Promedio de Respuesta</div>
          <div className="text-2xl font-bold text-white mt-1 flex items-baseline gap-2">
            4.2 min
            <span className="text-xs text-emerald-400 flex items-center gap-0.5">
              <TrendingDown className="w-3.5 h-3.5" /> -34% vs Jul
            </span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Verificación humana promedio: 38 seg</div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400">Tasa de Falsas Alarmas</div>
          <div className="text-2xl font-bold text-amber-300 mt-1">{falseAlarmRate}%</div>
          <div className="text-[11px] text-slate-500 mt-1">
            {falseAlarms} descartadas de {total} detecciones activas
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400">Disponibilidad Plataforma (SLA)</div>
          <div className="text-2xl font-bold text-emerald-400 mt-1 flex items-center gap-2">
            99.94% <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Latencia pipeline video→alerta: 1.4 s</div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Hourly Frequency */}
        <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-xl p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-400" />
            Frecuencia de Incidentes por Horario (24h)
          </h3>
          <div className="h-48 flex items-end gap-2 pt-4">
            {HOURLY_STATS.map((item) => {
              const hPct = Math.round((item.incidentes / maxHourly) * 100);
              const fPct = Math.round((item.falsas / maxHourly) * 100);
              return (
                <div key={item.hour} className="flex-1 flex flex-col items-center gap-1 group">
                  <div className="text-[10px] font-mono text-slate-400 opacity-0 group-hover:opacity-100 transition">
                    {item.incidentes}
                  </div>
                  <div className="w-full h-36 flex items-end justify-center gap-0.5">
                    <div
                      style={{ height: `${hPct}%` }}
                      className="w-3/5 bg-cyan-500/80 hover:bg-cyan-400 rounded-t transition-all"
                      title={`${item.hour}: ${item.incidentes} incidentes`}
                    />
                    <div
                      style={{ height: `${Math.max(4, fPct)}%` }}
                      className="w-1/4 bg-amber-500/70 rounded-t"
                      title={`${item.hour}: ${item.falsas} falsas alarmas`}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">{item.hour}</span>
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex items-center gap-4 text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-cyan-500" /> Incidentes verificados
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-500" /> Falsas alarmas descartadas
            </span>
          </div>
        </div>

        {/* By Risk & Zone */}
        <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-4">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2.5 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              Distribución por Nivel de Riesgo
            </h3>
            <div className="space-y-2">
              {byRisk.map(({ level, meta, count }) => {
                const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                return (
                  <div key={level} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className={meta.text}>{meta.label}</span>
                      <span className="font-mono text-slate-300">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 bg-slate-950 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${pct}%`, backgroundColor: meta.hex }}
                        className="h-full rounded-full transition-all"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
              Estadísticas por Zona
            </h3>
            <div className="space-y-1.5">
              {byZone.map(([zone, count]) => (
                <div key={zone} className="flex items-center justify-between text-xs bg-slate-950/60 px-2.5 py-1.5 rounded">
                  <span className="text-slate-300">{zone}</span>
                  <span className="font-mono font-semibold text-cyan-300">{count} eventos</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Historical & Institutional Response Capacity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">
            Comparativo Histórico Semestral (Eficiencia y Precisión IA)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2">Mes</th>
                  <th className="py-2">Incidentes</th>
                  <th className="py-2">T. Respuesta</th>
                  <th className="py-2">Precisión IA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {MONTHLY_COMPARATIVE.map((m) => (
                  <tr key={m.month} className="hover:bg-slate-800/30">
                    <td className="py-2 font-semibold text-white">{m.month} 2026</td>
                    <td className="py-2 font-mono text-slate-300">{m.verificados}</td>
                    <td className="py-2 font-mono text-emerald-400">{m.tiempoRespMin} min</td>
                    <td className="py-2 font-mono text-cyan-300">{m.precision}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">
            Capacidad Operativa y Tiempos por Institución
          </h3>
          <div className="space-y-2">
            {AGENCIES.slice(0, 6).map((ag) => (
              <div key={ag.id} className="flex items-center justify-between text-xs bg-slate-950/60 px-3 py-2 rounded-lg border border-slate-800/70">
                <div>
                  <div className="font-semibold text-slate-200">{ag.shortName}</div>
                  <div className="text-[11px] text-slate-400">{ag.activeUnits} unidades disponibles</div>
                </div>
                <div className="text-right">
                  <div className="font-mono font-bold text-cyan-300">{ag.avgResponseMin} min</div>
                  <div className="text-[10px] text-emerald-400">SLA Óptimo</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
