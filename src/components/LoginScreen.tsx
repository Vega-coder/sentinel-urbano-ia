import React, { useState } from 'react';
import { ShieldCheck, Lock, KeyRound, Building2, UserCheck, ArrowRight, Eye, PlayCircle } from 'lucide-react';
import { DEMO_USERS, TENANTS } from '../data/seedData';
import type { DemoUser } from '../types/platform';
import { VideoTourModal } from './VideoTourModal';

interface LoginScreenProps {
  onAuthenticate: (user: DemoUser, tenantId: string) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onAuthenticate }) => {
  const [selectedUserId, setSelectedUserId] = useState(DEMO_USERS[0].id);
  const [selectedTenantId, setSelectedTenantId] = useState(TENANTS[0].id);
  const [mfaCode, setMfaCode] = useState('482910');
  const [error, setError] = useState('');
  const [showVideoTour, setShowVideoTour] = useState(false);

  const selectedUser = DEMO_USERS.find((u) => u.id === selectedUserId) || DEMO_USERS[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mfaCode.trim().length < 6) {
      setError('Ingresa el código MFA de 6 dígitos (demo: 482910).');
      return;
    }
    setError('');
    onAuthenticate(selectedUser, selectedTenantId);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background tactical grid */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 20%, rgba(6,182,212,0.22), transparent 40%), radial-gradient(circle at 80% 80%, rgba(59,130,246,0.18), transparent 45%), linear-gradient(to right, rgba(30,41,59,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(30,41,59,0.4) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 100% 100%, 40px 40px, 40px 40px',
        }}
      />

      <div className="relative z-10 max-w-4xl w-full grid md:grid-cols-5 bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        {/* Left branding column */}
        <div className="md:col-span-2 bg-gradient-to-br from-slate-900 via-slate-950 to-cyan-950/40 p-6 border-b md:border-b-0 md:border-r border-slate-800 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-medium mb-4">
              <Eye className="w-3.5 h-3.5" />
              DEMO FUNCIONAL · PILOTO MVP v1.0
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              SENTINEL URBANO <span className="text-cyan-400">IA</span>
            </h1>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Plataforma de Seguridad Urbana Inteligente para gobiernos, alcaldías, gobernaciones y centros de comando unificado C4/C5.
            </p>

            <div className="mt-6 space-y-2.5 text-xs text-slate-300">
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Detección por visión computacional con supervisión humana obligatoria.</span>
              </div>
              <div className="flex items-start gap-2">
                <Building2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>Arquitectura multigobierno aislada por entidad territorial.</span>
              </div>
              <div className="flex items-start gap-2">
                <Lock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>Autenticación multifactor (MFA), RBAC y bitácora inmutable.</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/80 space-y-3">
            <div className="text-[11px] text-slate-400">
              Principio fundamental: <strong className="text-slate-200">detectar, verificar, alertar, coordinar y proteger.</strong>
            </div>
            <button
              type="button"
              onClick={() => setShowVideoTour(true)}
              className="w-full py-2 px-3 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-cyan-500/40 text-cyan-200 text-xs font-medium flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <PlayCircle className="w-4 h-4 text-cyan-400" />
              Ver Video Explicativo Interactivo (3 min)
            </button>
          </div>
        </div>

        {/* Right login form */}
        <form onSubmit={handleSubmit} className="md:col-span-3 p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-white">Inicio de Sesión Seguro (MFA)</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Selecciona el entorno gubernamental y perfil operativo para iniciar la demostración.
            </p>
          </div>

          {/* Tenant selector */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Entorno Multigobierno (Sección 5)
            </label>
            <div className="grid grid-cols-1 gap-2">
              {TENANTS.map((t) => (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => setSelectedTenantId(t.id)}
                  className={`text-left px-3 py-2 rounded-lg border text-xs transition flex items-center justify-between ${
                    selectedTenantId === t.id
                      ? 'bg-cyan-500/15 border-cyan-500/50 text-white'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="font-semibold">{t.name}</div>
                    <div className="text-[11px] text-slate-400">{t.city}</div>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700">
                    {t.licenseTier}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Role selector */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Perfil Institucional (RBAC)
            </label>
            <select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
            >
              {DEMO_USERS.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} — {u.role} ({u.agency})
                </option>
              ))}
            </select>
            <div className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-400">
              <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Usuario: {selectedUser.email} · MFA Activo</span>
            </div>
          </div>

          {/* MFA code */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-cyan-400" />
                Token MFA (6 dígitos)
              </label>
              <span className="text-[11px] font-mono text-cyan-300 bg-cyan-500/10 px-2 py-0.5 rounded">
                Código Demo: 482910
              </span>
            </div>
            <input
              type="text"
              value={mfaCode}
              onChange={(e) => setMfaCode(e.target.value)}
              maxLength={6}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono tracking-[0.35em] text-center text-white focus:outline-none focus:border-cyan-500"
            />
            {error && <p className="text-xs text-rose-400 mt-1">{error}</p>}
          </div>

          <button
            type="submit"
            className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm py-2.5 px-4 rounded-lg transition flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20 cursor-pointer"
          >
            Acceder al Centro de Comando C4
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
      {showVideoTour && <VideoTourModal onClose={() => setShowVideoTour(false)} />}
    </div>
  );
};
