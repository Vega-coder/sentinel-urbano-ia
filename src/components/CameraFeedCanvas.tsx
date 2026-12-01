import React, { useEffect, useRef } from 'react';
import type { BoundingBox, CameraDevice, Incident } from '../types/platform';

interface CameraFeedCanvasProps {
  camera: CameraDevice;
  activeIncident?: Incident | null;
  showBoxes?: boolean;
  thermalMode?: boolean;
  privacyBlur?: boolean;
  compact?: boolean;
  customMediaUrl?: string | null;
  customMediaType?: 'image' | 'video' | null;
}

export const CameraFeedCanvas: React.FC<CameraFeedCanvasProps> = ({
  camera,
  activeIncident,
  showBoxes = true,
  thermalMode = false,
  privacyBlur = camera.privacyMask,
  compact = false,
  customMediaUrl = null,
  customMediaType = null,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (customMediaUrl) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let t = (camera.code.charCodeAt(camera.code.length - 1) || 1) * 17;

    const render = () => {
      t += camera.status === 'offline' ? 0 : 0.035;
      const w = canvas.width;
      const h = canvas.height;

      if (camera.status === 'offline') {
        ctx.fillStyle = '#090d16';
        ctx.fillRect(0, 0, w, h);
        // Static noise bars
        for (let i = 0; i < 40; i++) {
          ctx.fillStyle = `rgba(148, 163, 184, ${Math.random() * 0.08})`;
          ctx.fillRect(0, Math.random() * h, w, 2);
        }
        ctx.fillStyle = '#f43f5e';
        ctx.font = 'bold 14px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SEÑAL RTSP INTERRUMPIDA — SIN CONEXIÓN', w / 2, h / 2 - 6);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '11px ui-monospace, monospace';
        ctx.fillText(`${camera.code} · Último heartbeat: ${camera.lastHeartbeat}`, w / 2, h / 2 + 16);
        return;
      }

      // Base sky / ambient background
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      if (thermalMode) {
        grad.addColorStop(0, '#0f0726');
        grad.addColorStop(0.55, '#1e1b4b');
        grad.addColorStop(1, '#311042');
      } else {
        grad.addColorStop(0, '#0b1324');
        grad.addColorStop(0.45, '#131d33');
        grad.addColorStop(1, '#1b2436');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Horizon & urban skyline silhouettes
      ctx.fillStyle = thermalMode ? '#1b1140' : '#0d1526';
      const buildings = [
        [0, 0.14, 0.14, 0.34],
        [0.14, 0.2, 0.12, 0.28],
        [0.27, 0.1, 0.18, 0.38],
        [0.46, 0.18, 0.15, 0.3],
        [0.62, 0.12, 0.17, 0.36],
        [0.8, 0.17, 0.2, 0.31],
      ];
      buildings.forEach(([bx, by, bw, bh]) => {
        ctx.fillRect(bx * w, by * h, bw * w, bh * h);
      });

      // Street / ground perspective
      ctx.fillStyle = thermalMode ? '#24144b' : '#161f30';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.48);
      ctx.lineTo(w, h * 0.48);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Road markings / plaza tiles depending on scene
      if (camera.scene === 'intersection' || camera.scene === 'transit') {
        ctx.fillStyle = thermalMode ? '#2e1b5b' : '#1e293b';
        ctx.beginPath();
        ctx.moveTo(w * 0.25, h * 0.48);
        ctx.lineTo(w * 0.75, h * 0.48);
        ctx.lineTo(w * 0.96, h);
        ctx.lineTo(w * 0.04, h);
        ctx.closePath();
        ctx.fill();

        // Dashed lane line
        ctx.strokeStyle = thermalMode ? '#7c3aed' : '#475569';
        ctx.lineWidth = 2;
        ctx.setLineDash([12, 10]);
        ctx.beginPath();
        ctx.moveTo(w * 0.5, h * 0.49);
        ctx.lineTo(w * 0.5, h);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (camera.scene === 'perimeter' || camera.scene === 'industrial') {
        // Restricted virtual perimeter line (Tripwire)
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.65)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(w * 0.12, h * 0.62);
        ctx.lineTo(w * 0.88, h * 0.68);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(245, 158, 11, 0.85)';
        ctx.font = '10px ui-monospace, monospace';
        ctx.textAlign = 'left';
        ctx.fillText('ZONA_RESTRINGIDA_TRIPWIRE', w * 0.14, h * 0.6);
      } else {
        // Plaza perspective grid
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
        ctx.lineWidth = 1;
        for (let i = 1; i < 6; i++) {
          const y = h * (0.48 + i * 0.09);
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
      }

      // Moving simulated vehicles (in intersection/transit)
      const dynamicBoxes: BoundingBox[] = [];
      if (camera.scene === 'intersection' || camera.scene === 'transit') {
        const vx = ((t * 28) % (w + 120)) - 60;
        const vy = h * 0.66;
        ctx.fillStyle = thermalMode ? '#f97316' : '#38bdf8';
        ctx.fillRect(vx, vy, 54, 24);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(vx + 8, vy + 4, 24, 10);
        dynamicBoxes.push({
          id: 'dyn-veh-1',
          label: 'VEHICLE',
          confidence: 96,
          x: (vx / w) * 100,
          y: (vy / h) * 100,
          w: (54 / w) * 100,
          h: (24 / h) * 100,
          color: '#38bdf8',
        });
      }

      // Moving simulated pedestrians (with optional privacy blur)
      const pedCount = camera.scene === 'plaza' ? 4 : 2;
      for (let i = 0; i < pedCount; i++) {
        const px = ((w * (0.18 + i * 0.21) + Math.sin(t * 0.7 + i * 2) * 35) % (w * 0.85));
        const py = h * (0.58 + (i % 2) * 0.12);
        ctx.fillStyle = thermalMode ? '#fb923c' : '#cbd5e1';
        ctx.fillRect(px, py + 7, 10, 18);
        ctx.beginPath();
        ctx.arc(px + 5, py + 4, 4, 0, Math.PI * 2);
        ctx.fill();

        if (privacyBlur) {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
          ctx.fillRect(px, py - 1, 10, 9);
        }

        dynamicBoxes.push({
          id: `dyn-ped-${i}`,
          label: 'PERSON',
          confidence: 91 + (i % 5),
          x: ((px - 3) / w) * 100,
          y: ((py - 2) / h) * 100,
          w: (16 / w) * 100,
          h: (29 / h) * 100,
          color: '#22d3ee',
        });
      }

      // Render active incident visual signature on scene
      if (activeIncident) {
        const cat = activeIncident.category;
        if (cat === 'incendio' || cat === 'humo') {
          // Animated smoke & fire plume
          for (let s = 0; s < 6; s++) {
            const sy = h * (0.45 - ((t * 15 + s * 14) % 75) / 250);
            const sx = w * 0.62 + Math.sin(t * 2 + s) * 10;
            const r = 14 + s * 4;
            ctx.fillStyle = cat === 'incendio' && s < 2
              ? `rgba(249, 115, 22, ${0.65 - s * 0.15})`
              : `rgba(148, 163, 184, ${0.42 - s * 0.05})`;
            ctx.beginPath();
            ctx.arc(sx, sy, r, 0, Math.PI * 2);
            ctx.fill();
          }
          if (cat === 'incendio') {
            ctx.fillStyle = 'rgba(244, 63, 94, 0.78)';
            ctx.beginPath();
            ctx.arc(w * 0.62, h * 0.52, 16 + Math.sin(t * 9) * 3, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (cat === 'caida_persona' || cat === 'persona_inmovil') {
          ctx.fillStyle = thermalMode ? '#f43f5e' : '#f8fafc';
          ctx.fillRect(w * 0.4, h * 0.62, 32, 10);
          ctx.beginPath();
          ctx.arc(w * 0.39, h * 0.65, 5, 0, Math.PI * 2);
          ctx.fill();
        } else if (cat === 'aglomeracion' || cat === 'panico_colectivo') {
          for (let c = 0; c < 12; c++) {
            const cx = w * 0.28 + (c % 6) * 20 + Math.sin(t * 2 + c) * 4;
            const cy = h * 0.56 + Math.floor(c / 6) * 18;
            ctx.fillStyle = thermalMode ? '#fb7185' : '#e2e8f0';
            ctx.fillRect(cx, cy, 8, 16);
          }
        } else if (cat === 'inundacion') {
          ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
          ctx.fillRect(w * 0.15, h * 0.68, w * 0.7, h * 0.22);
        }
      }

      // Draw AI Bounding Boxes (YOLO style)
      if (showBoxes && camera.aiEnabled) {
        const boxesToDraw = [
          ...(activeIncident?.evidenceBoxes ?? []),
          ...dynamicBoxes.slice(0, activeIncident ? 2 : 4),
        ];
        boxesToDraw.forEach((box) => {
          const bx = (box.x / 100) * w;
          const by = (box.y / 100) * h;
          const bw = (box.w / 100) * w;
          const bh = (box.h / 100) * h;

          ctx.strokeStyle = box.color;
          ctx.lineWidth = box.isRisk ? 2.2 : 1.3;
          ctx.strokeRect(bx, by, bw, bh);

          // Label tag
          const labelText = `${box.label} ${box.confidence}%`;
          ctx.font = 'bold 10px ui-monospace, monospace';
          const tw = ctx.measureText(labelText).width + 8;
          ctx.fillStyle = box.isRisk ? 'rgba(244, 63, 94, 0.92)' : 'rgba(15, 23, 42, 0.85)';
          ctx.fillRect(bx, Math.max(2, by - 15), tw, 14);
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'left';
          ctx.fillText(labelText, bx + 4, Math.max(12, by - 4));
        });
      }

      // Scanlines & subtle vignette
      ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
      for (let y = 0; y < h; y += 4) {
        ctx.fillRect(0, y, w, 1);
      }

      // Top HUD overlay inside feed
      ctx.fillStyle = 'rgba(2, 6, 23, 0.68)';
      ctx.fillRect(0, 0, w, 24);
      ctx.fillStyle = activeIncident ? '#fb7185' : '#22d3ee';
      ctx.beginPath();
      ctx.arc(12, 12, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 10px ui-monospace, monospace';
      ctx.textAlign = 'left';
      ctx.fillText(
        `${camera.code} · ${camera.protocol} · ${camera.fps} FPS · ${camera.latencyMs}ms`,
        22,
        15
      );

      ctx.textAlign = 'right';
      ctx.fillStyle = '#94a3b8';
      const now = new Date();
      ctx.fillText(now.toLocaleTimeString('es-CO', { hour12: false }), w - 8, 15);

      // Privacy badge bottom-left
      if (!compact && privacyBlur) {
        ctx.fillStyle = 'rgba(16, 185, 129, 0.22)';
        ctx.fillRect(8, h - 22, 165, 16);
        ctx.fillStyle = '#6ee7b7';
        ctx.font = '9px ui-monospace, monospace';
        ctx.textAlign = 'left';
        ctx.fillText('PRIVACIDAD: ANONIMIZACIÓN ACTIVA', 12, h - 11);
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [camera, activeIncident, showBoxes, thermalMode, privacyBlur, compact, customMediaUrl]);

  if (customMediaUrl) {
    return (
      <div className="relative w-full aspect-video bg-slate-950 rounded-lg overflow-hidden border border-slate-800">
        {customMediaType === 'video' ? (
          <video src={customMediaUrl} controls autoPlay loop muted className="w-full h-full object-cover" />
        ) : (
          <img src={customMediaUrl} alt="Evidencia cargada" className="w-full h-full object-cover" />
        )}
        {showBoxes && activeIncident?.evidenceBoxes.map((box) => (
          <div
            key={box.id}
            style={{
              left: `${box.x}%`,
              top: `${box.y}%`,
              width: `${box.w}%`,
              height: `${box.h}%`,
              borderColor: box.color,
            }}
            className="absolute border-2 pointer-events-none"
          >
            <span
              style={{ backgroundColor: box.color }}
              className="absolute -top-5 left-0 text-[10px] font-mono font-bold text-white px-1.5 py-0.5 rounded-t"
            >
              {box.label} {box.confidence}%
            </span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      width={compact ? 360 : 640}
      height={compact ? 202 : 360}
      className="w-full aspect-video rounded-lg bg-slate-950 block border border-slate-800/90"
    />
  );
};
