import React, { useState } from 'react';
import { Bot, Send, ShieldAlert, FileText, Sparkles, BookOpen, BarChart2 } from 'lucide-react';
import { PROTOCOLS, RISK_META } from '../data/seedData';
import type { CameraDevice, Incident, TenantConfig } from '../types/platform';

interface AIAssistantViewProps {
  tenant: TenantConfig;
  incidents: Incident[];
  cameras: CameraDevice[];
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

const SUGGESTED_PROMPTS = [
  'Resumen de incidentes críticos activos ahora',
  '¿Qué protocolo aplica ante un incendio urbano?',
  'Consultar estadísticas y estado de cámaras en lenguaje natural',
  'Generar informe preliminar ejecutivo del turno',
];

function renderFormattedText(text: string): React.ReactNode {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith('**') && tok.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-white">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith('*') && tok.endsWith('*')) {
      return (
        <em key={i} className="italic text-slate-300">
          {tok.slice(1, -1)}
        </em>
      );
    }
    if (tok.startsWith('`') && tok.endsWith('`')) {
      return (
        <code key={i} className="px-1 py-0.5 rounded bg-slate-800 text-cyan-300 font-mono text-[11px]">
          {tok.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{tok}</React.Fragment>;
  });
}

export const AIAssistantView: React.FC<AIAssistantViewProps> = ({ tenant, incidents, cameras }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-init',
      sender: 'assistant',
      timestamp: new Date().toLocaleTimeString('es-CO', { hour12: false }),
      text: `Asistente Operativo IA activo para **${tenant.name}**.\n\nPuedo resumir incidentes activos, consultar estadísticas en tiempo real, localizar protocolos institucionales y redactar informes preliminares.\n\n*Nota de gobernanza: No ejecuto decisiones coercitivas ni activo actuaciones de fuerza de manera autónoma.*`,
    },
  ]);
  const [input, setInput] = useState('');

  const buildReply = (query: string): string => {
    const q = query.toLowerCase();
    const active = incidents.filter((i) => i.lifecycleStage !== 'cerrado' && i.lifecycleStage !== 'descartado');
    const reds = active.filter((i) => i.riskLevel === 'rojo');
    const oranges = active.filter((i) => i.riskLevel === 'naranja');
    const pendingVerify = active.filter((i) => i.verificationStatus === 'pendiente');
    const onlineCams = cameras.filter((c) => c.status === 'online').length;

    if (q.includes('protocolo') || q.includes('incendio') || q.includes('caida') || q.includes('caída') || q.includes('aglomeracion') || q.includes('intrusion')) {
      const matched =
        PROTOCOLS.find(
          (p) =>
            q.includes(p.category.replace('_', ' ')) ||
            (q.includes('incendio') && p.category === 'incendio') ||
            ((q.includes('caida') || q.includes('caída')) && p.category === 'caida_persona') ||
            (q.includes('aglomeracion') && p.category === 'aglomeracion') ||
            (q.includes('intrusion') && p.category === 'intrusion')
        ) || PROTOCOLS[0];

      return `📋 **${matched.title}** (Código \`${matched.code}\` · Nivel ${RISK_META[matched.riskLevel].label})\n\n${matched.steps.join(
        '\n'
      )}\n\n🛡️ *Salvaguarda:* ${matched.guardrail}`;
    }

    if (q.includes('informe') || q.includes('reporte') || q.includes('preliminar') || q.includes('ejecutivo')) {
      return `📄 **INFORME PRELIMINAR DE TURNO — ${tenant.name}**\n• **Cámaras operativas:** ${onlineCams}/${cameras.length} dispositivos conectados.\n• **Incidentes totales registrados:** ${incidents.length} (${active.length} activos, ${pendingVerify.length} pendientes de verificación humana).\n• **Prioridad crítica (Rojo/Naranja):** ${reds.length} Rojos, ${oranges.length} Naranjas.\n• **Evento prioritario actual:** ${
        reds[0] ? `${reds[0].id} — ${reds[0].title} (${reds[0].address})` : 'Sin emergencias rojas activas.'
      }\n\n*Recomendación operativa:* Priorizar la verificación visual de los ${pendingVerify.length} eventos pendientes y mantener habilitados los corredores de acceso de emergencia.`;
    }

    if (q.includes('estadistica') || q.includes('estadística') || q.includes('camara') || q.includes('cámara')) {
      const avgConf =
        incidents.length > 0
          ? Math.round(incidents.reduce((s, i) => s + i.aiConfidence, 0) / incidents.length)
          : 0;
      const offlineCams = cameras.filter((c) => c.status !== 'online');
      return `📊 **Consulta Estadística en Tiempo Real (${tenant.city})**\n• **Dispositivos:** ${onlineCams} en línea, ${offlineCams.length} degradados/fuera de línea.\n• **Confianza promedio de detecciones IA:** ${avgConf}%.\n• **Desglose por estado:** ${active.length} activos vs ${
        incidents.length - active.length
      } cerrados/descartados.\n${
        offlineCams.length > 0
          ? `• **Alerta técnica:** Revisar ${offlineCams.map((c) => `${c.code} (${c.status})`).join(', ')}.`
          : '• Todos los enlaces RTSP/ONVIF operan dentro de latencia nominal.'
      }`;
    }

    if (q.includes('resumen') || q.includes('critico') || q.includes('crítico') || q.includes('activo') || q.includes('incidente')) {
      if (active.length === 0) {
        return '✅ Actualmente no hay incidentes activos pendientes de atención en este entorno.';
      }
      const lines = active
        .slice(0, 5)
        .map(
          (i) =>
            `• **${i.id}** [${RISK_META[i.riskLevel].label} · IA ${i.aiConfidence}%]: ${i.title} — *Estado: ${i.lifecycleStage}*`
        );
      return `🚨 **Resumen de Incidentes Activos (${active.length})**\n${lines.join('\n')}\n\n${
        pendingVerify.length > 0
          ? `⚠️ Hay **${pendingVerify.length}** incidente(s) esperando verificación humana obligatoria.`
          : '✅ Todos los incidentes activos cuentan con verificación humana.'
      }`;
    }

    return `He consultado el estado de **${tenant.shortName}**: hay **${active.length} incidentes activos** (${reds.length} en Nivel Rojo) y **${onlineCams}/${cameras.length} cámaras en línea**.\n\nPuedes preguntarme por:\n- *"Resumen de incidentes críticos activos"*\n- *"Protocolo ante incendio urbano"*\n- *"Estadísticas y estado de cámaras"*\n- *"Generar informe preliminar del turno"*`;
  };

  const handleSend = (textToSend?: string) => {
    const content = (textToSend ?? input).trim();
    if (!content) return;
    const now = new Date().toLocaleTimeString('es-CO', { hour12: false });
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: content,
      timestamp: now,
    };
    const replyMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      sender: 'assistant',
      text: buildReply(content),
      timestamp: now,
    };
    setMessages((prev) => [...prev, userMsg, replyMsg]);
    if (!textToSend) setInput('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Left Chat Panel */}
      <div className="lg:col-span-8 bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden flex flex-col h-[620px]">
        <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/70 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center">
              <Bot className="w-4 h-4 text-cyan-300" />
            </div>
            <div>
              <div className="text-sm font-bold text-white">Asistente Inteligente para Operadores C4 (M11)</div>
              <div className="text-[11px] text-slate-400">
                Consultas en lenguaje natural, resúmenes, protocolos y reportes ejecutivos
              </div>
            </div>
          </div>

          <span className="text-[10px] px-2 py-1 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1">
            <ShieldAlert className="w-3 h-3" /> Sin autonomía coercitiva
          </span>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                  m.sender === 'user'
                    ? 'bg-cyan-500 text-slate-950 font-medium'
                    : 'bg-slate-950/90 border border-slate-800 text-slate-200'
                }`}
              >
                {m.sender === 'assistant' ? renderFormattedText(m.text) : m.text}
                <div
                  className={`text-[10px] mt-1 font-mono ${
                    m.sender === 'user' ? 'text-slate-900/70 text-right' : 'text-slate-500'
                  }`}
                >
                  {m.timestamp}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick prompts */}
        <div className="px-4 py-2 border-t border-slate-800/80 bg-slate-950/40 flex flex-wrap gap-1.5">
          {SUGGESTED_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              onClick={() => handleSend(prompt)}
              className="text-[11px] px-2.5 py-1 rounded-full bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-slate-700 flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3 h-3" /> {prompt}
            </button>
          ))}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-3 border-t border-slate-800 bg-slate-950 flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Consulta incidentes, estadísticas, protocolos o solicita un informe preliminar..."
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" /> Consultar
          </button>
        </form>
      </div>

      {/* Right Protocol Reference Cards */}
      <div className="lg:col-span-4 space-y-3">
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-cyan-400" />
            Protocolos Institucionales Indexados
          </h3>
          <div className="space-y-2">
            {PROTOCOLS.map((p) => (
              <button
                key={p.id}
                onClick={() => handleSend(`Protocolo ${p.category.replace('_', ' ')}`)}
                className="w-full text-left bg-slate-950/70 hover:bg-slate-800/70 border border-slate-800 rounded-lg p-2.5 transition cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono font-bold text-cyan-300">{p.code}</span>
                  <span className={RISK_META[p.riskLevel].text}>{RISK_META[p.riskLevel].label}</span>
                </div>
                <div className="text-xs font-medium text-white mt-0.5">{p.title}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-2 text-xs">
          <div className="font-semibold text-white flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-emerald-400" />
            Acciones Rápidas de Reporte
          </div>
          <button
            onClick={() => handleSend('Generar informe preliminar ejecutivo del turno')}
            className="w-full py-2 px-3 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 text-left flex items-center gap-2 cursor-pointer"
          >
            <BarChart2 className="w-3.5 h-3.5 text-cyan-400" />
            Redactar informe preliminar del turno
          </button>
        </div>
      </div>
    </div>
  );
};
