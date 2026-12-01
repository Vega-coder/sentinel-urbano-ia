import React, { useEffect, useRef, useState } from 'react';
import {
  PlayCircle,
  X,
  MessageSquare,
  Send,
  ExternalLink,
  Download,
  Clock,
  Sparkles,
} from 'lucide-react';

interface ChapterItem {
  id: string;
  num: number;
  title: string;
  short: string;
  tab: 'c4' | 'cameras' | 'interop' | 'analytics' | 'mobile' | 'assistant' | 'admin';
  comment: string;
  startSec: number;
  endSec: number;
}

interface VideoComment {
  id: string;
  author: string;
  timeSec: number;
  text: string;
}

interface VideoTourModalProps {
  onClose: () => void;
  onJumpToTab?: (tab: ChapterItem['tab']) => void;
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

const MOBILE_DEMO_CHAPTERS: ChapterItem[] = [
  {
    id: 'mob1',
    num: 1,
    title: 'Reporte de Hurto desde la App Móvil',
    short: '1. Enviar Reporte',
    tab: 'mobile',
    comment: 'Usuario en campo selecciona Hurto/Robo, adjunta evidencia fotográfica cifrada con GPS ±4m y envía la alerta.',
    startSec: 3,
    endSec: 24.3,
  },
  {
    id: 'mob2',
    num: 2,
    title: 'Recepción, Verificación y Despacho en C4',
    short: '2. Despacho en C4',
    tab: 'c4',
    comment: 'El reporte llega al instante al Centro C4 para verificación visual, prioridad Naranja y despacho policial.',
    startSec: 24.3,
    endSec: 40.2,
  },
  {
    id: 'mob3',
    num: 3,
    title: 'Atención en Sitio y Cierre Sincronizado',
    short: '3. Cierre en Campo',
    tab: 'mobile',
    comment: 'La unidad confirma recepción, actualiza estado en sitio, envía novedad y cierra la actuación con auditoría.',
    startSec: 40.2,
    endSec: 55.5,
  },
];

export const VideoTourModal: React.FC<VideoTourModalProps> = ({ onClose, onJumpToTab }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<'full' | 'mobile_theft'>('full');
  const [chapters, setChapters] = useState<ChapterItem[]>([]);
  const [currentTime, setCurrentTime] = useState(0);
  const [comments, setComments] = useState<VideoComment[]>(() => {
    try {
      const saved = localStorage.getItem('sentinel_video_comments_v1');
      if (saved) return JSON.parse(saved);
    } catch {
      /* ignore */
    }
    return [
      {
        id: 'vc-1',
        author: 'Arquitecto de Soluciones',
        timeSec: 5,
        text: 'El inicio de sesión incluye MFA y aislamiento estricto por entidad territorial (Alcaldías / Gobernaciones).',
      },
      {
        id: 'vc-2',
        author: 'Especialista IA Ética',
        timeSec: 40,
        text: 'Nota clave: la confianza estadística de la IA (%) se muestra separada del nivel de gravedad operativa.',
      },
      {
        id: 'vc-3',
        author: 'Coordinación C4',
        timeSec: 65,
        text: 'Al simular un bloqueo vial, el mapa recalcula automáticamente la ruta alterna y su nuevo ETA.',
      },
      {
        id: 'vc-4',
        author: 'Supervisión Operativa',
        timeSec: 128,
        text: 'Las alertas se sincronizan en tiempo real entre el C4, Webhooks y la App Móvil de campo.',
      },
    ];
  });
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    fetch('/video/chapters.json')
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setChapters(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('sentinel_video_comments_v1', JSON.stringify(comments));
    } catch {
      /* ignore */
    }
  }, [comments]);

  const activeChaptersList = selectedVideo === 'full' ? chapters : MOBILE_DEMO_CHAPTERS;
  const videoSrc =
    selectedVideo === 'full'
      ? '/video/sentinel-urbano-demo.mp4'
      : '/video/demo-reporte-app-hurto.mp4';

  const activeChapter =
    activeChaptersList.find((c) => currentTime >= c.startSec && currentTime < c.endSec) ||
    activeChaptersList[0] ||
    null;

  const seekTo = (sec: number) => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = sec;
    videoRef.current.play().catch(() => {});
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    const item: VideoComment = {
      id: `vc-${Date.now()}`,
      author: 'Visitante Demo',
      timeSec: Math.floor(currentTime),
      text: newComment.trim(),
    };
    setComments((prev) => [...prev, item].sort((a, b) => a.timeSec - b.timeSec));
    setNewComment('');
  };

  return (
    <div className="fixed inset-0 z-[1100] bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-6xl w-full max-h-[92vh] overflow-hidden flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/80 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <PlayCircle className="w-5 h-5 text-cyan-400" />
            <div>
              <h2 className="text-sm font-bold text-white">
                Video Tour Interactivo — ¿En qué consiste Sentinel Urbano IA?
              </h2>
              <p className="text-[11px] text-slate-400">
                Recorrido narrado paso a paso con capítulos interactivos y comentarios sincronizados
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={videoSrc}
              download={selectedVideo === 'full' ? 'sentinel-urbano-demo.mp4' : 'demo-reporte-app-hurto.mp4'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 border border-slate-700"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" /> Descargar MP4
            </a>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="grid grid-cols-1 lg:grid-cols-12 overflow-y-auto flex-1">
          {/* Left Video & Active Chapter Callout */}
          <div className="lg:col-span-8 p-4 space-y-3 border-b lg:border-b-0 lg:border-r border-slate-800">
            {/* Video Switcher */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => {
                  setSelectedVideo('full');
                  setCurrentTime(0);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition ${
                  selectedVideo === 'full'
                    ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-semibold'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-600'
                }`}
              >
                Tour General Plataforma (3:34)
              </button>
              <button
                onClick={() => {
                  setSelectedVideo('mobile_theft');
                  setCurrentTime(0);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition ${
                  selectedVideo === 'mobile_theft'
                    ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-semibold'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-600'
                }`}
              >
                Caso Práctico: Reporte de Hurto en App Móvil (0:58)
              </button>
            </div>

            <div className="rounded-xl overflow-hidden bg-black border border-slate-800">
              <video
                key={videoSrc}
                ref={videoRef}
                src={videoSrc}
                controls
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                className="w-full aspect-video"
              />
            </div>

            {/* Active Chapter Interactive Banner */}
            {activeChapter && (
              <div className="bg-slate-950/80 border border-cyan-500/30 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1 max-w-xl">
                  <div className="text-[11px] font-semibold text-cyan-400 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Capítulo {activeChapter.num}: {activeChapter.title}
                  </div>
                  <p className="text-xs text-slate-300">{activeChapter.comment}</p>
                </div>
                {onJumpToTab && (
                  <button
                    onClick={() => {
                      onJumpToTab(activeChapter.tab);
                      onClose();
                    }}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs cursor-pointer"
                  >
                    Probar este módulo en vivo <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}

            {/* Chapter Pills */}
            <div>
              <div className="text-xs font-semibold text-slate-300 mb-2">
                Capítulos Interactivos (clic para saltar)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {activeChaptersList.map((ch) => {
                  const isActive = activeChapter?.id === ch.id;
                  return (
                    <button
                      key={ch.id}
                      onClick={() => seekTo(ch.startSec)}
                      className={`text-left p-2 rounded-lg border text-[11px] transition cursor-pointer ${
                        isActive
                          ? 'bg-cyan-500/20 border-cyan-400 text-white'
                          : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono text-[10px] text-cyan-300">
                        <span>CAP {ch.num}</span>
                        <span>{formatTime(ch.startSec)}</span>
                      </div>
                      <div className="font-medium truncate mt-0.5">{ch.short}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Timestamped Comments Panel */}
          <div className="lg:col-span-4 p-4 flex flex-col justify-between bg-slate-950/40 space-y-3">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-cyan-400" />
                  Comentarios del Video ({comments.length})
                </h3>
                <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {formatTime(currentTime)}
                </span>
              </div>

              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {comments.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => seekTo(c.timeSec)}
                    className="w-full text-left bg-slate-900/90 hover:bg-slate-800/80 border border-slate-800 rounded-lg p-2.5 text-xs transition cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-semibold text-cyan-300">{c.author}</span>
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-200">
                        {formatTime(c.timeSec)}
                      </span>
                    </div>
                    <p className="text-slate-300 leading-snug">{c.text}</p>
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleAddComment} className="pt-2 border-t border-slate-800 space-y-2">
              <label className="block text-[11px] text-slate-400">
                Agregar comentario en <span className="font-mono text-cyan-300">{formatTime(currentTime)}</span>
              </label>
              <div className="flex gap-1.5">
                <input
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Escribe una observación o pregunta..."
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
