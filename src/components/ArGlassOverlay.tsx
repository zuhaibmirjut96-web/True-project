import React, { useEffect, useRef, useState } from 'react';
import { 
  Camera, 
  CameraOff, 
  Eye, 
  Crosshair, 
  Maximize2, 
  Compass, 
  Zap, 
  Layers, 
  X, 
  ShieldAlert,
  Radio,
  Sliders
} from 'lucide-react';
import { hudAudio } from '../utils/audioHud';

interface ArGlassOverlayProps {
  isActive: boolean;
  onClose: () => void;
  threatTier: string;
  frictionIndex: number;
}

export type ArVisionFilter = 'tactical-nvg' | 'thermal-flir' | 'cyber-recon' | 'optical-raw';

export const ArGlassOverlay: React.FC<ArGlassOverlayProps> = ({
  isActive,
  onClose,
  threatTier,
  frictionIndex,
}) => {
  const [visionMode, setVisionMode] = useState<ArVisionFilter>('cyber-recon');
  const [useRealCamera, setUseRealCamera] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [heading, setHeading] = useState<number>(42);
  const [pitch, setPitch] = useState<number>(0);
  const [targetLocked, setTargetLocked] = useState<boolean>(true);
  const [reticlePos, setReticlePos] = useState<{ x: number; y: number }>({ x: 50, y: 45 });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasSimRef = useRef<HTMLCanvasElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Compass and telemetry drift simulation
  useEffect(() => {
    if (!isActive) return;
    const interval = setInterval(() => {
      setHeading((prev) => (prev + (Math.random() * 2 - 1) * 0.5 + 360) % 360);
      setPitch((prev) => Math.max(-15, Math.min(15, prev + (Math.random() * 0.8 - 0.4))));
    }, 150);
    return () => clearInterval(interval);
  }, [isActive]);

  // Real Camera stream management
  useEffect(() => {
    if (!isActive || !useRealCamera) {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
        mediaStreamRef.current = null;
      }
      return;
    }

    let isMounted = true;
    const startCamera = async () => {
      try {
        setCameraError(null);
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('Camera device API not supported');
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false,
        });

        if (!isMounted) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        mediaStreamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      } catch (err: any) {
        console.warn('Live AR camera access error:', err);
        setCameraError('Real camera unavailable in this context. Switched to Tactical Synthetic Optical Feed.');
        setUseRealCamera(false);
      }
    };

    startCamera();

    return () => {
      isMounted = false;
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
        mediaStreamRef.current = null;
      }
    };
  }, [isActive, useRealCamera]);

  // Synthetic Tactical Optical Feed Canvas Simulation
  useEffect(() => {
    if (!isActive || useRealCamera) return;
    const canvas = canvasSimRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let t = 0;

    const render = () => {
      t += 0.02;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const w = canvas.width;
      const h = canvas.height;

      // Dark tactical base background with vision mode tints
      if (visionMode === 'tactical-nvg') {
        ctx.fillStyle = '#031408'; // Night-vision deep emerald
      } else if (visionMode === 'thermal-flir') {
        ctx.fillStyle = '#0c051a'; // Thermal violet
      } else {
        ctx.fillStyle = '#020617'; // Cyber slate/cyan
      }
      ctx.fillRect(0, 0, w, h);

      // Grid perspective terrain / optical lines
      ctx.lineWidth = 1;
      const horizonY = h * 0.52 + pitch * 3;

      // Perspective horizon lines
      ctx.beginPath();
      if (visionMode === 'tactical-nvg') {
        ctx.strokeStyle = 'rgba(34, 197, 94, 0.15)';
      } else if (visionMode === 'thermal-flir') {
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.18)';
      } else {
        ctx.strokeStyle = 'rgba(0, 243, 255, 0.12)';
      }

      // Vertical converging lines
      const vanishingX = w * 0.5 + Math.sin(t * 0.5) * 40;
      for (let i = -10; i <= 10; i++) {
        const bottomX = w * 0.5 + i * (w / 10);
        ctx.moveTo(vanishingX, horizonY);
        ctx.lineTo(bottomX, h);
      }

      // Horizontal ground terrain grid lines
      for (let y = horizonY; y < h; y += (y - horizonY) * 0.35 + 12) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();

      // Simulated thermal/night-vision target bounding boxes
      const targetPulse = Math.sin(t * 2) * 0.2 + 0.8;
      const targets = [
        { x: w * 0.32 + Math.sin(t * 0.8) * 15, y: h * 0.46, label: 'VECTOR-A [THREAT 72%]', size: 48, color: '#f43f5e' },
        { x: w * 0.68 + Math.cos(t * 0.6) * 20, y: h * 0.42, label: 'TELEMETRY NODE 04', size: 36, color: '#00f3ff' },
        { x: w * 0.48 + Math.sin(t * 1.2) * 10, y: h * 0.62, label: 'BIOMETRIC TRANSDUCER', size: 42, color: '#10b981' },
      ];

      targets.forEach((tgt) => {
        ctx.strokeStyle = tgt.color;
        ctx.lineWidth = 1.5;
        const s = tgt.size;
        // Draw corner brackets
        ctx.beginPath();
        // Top-left
        ctx.moveTo(tgt.x - s / 2, tgt.y - s / 2 + 8);
        ctx.lineTo(tgt.x - s / 2, tgt.y - s / 2);
        ctx.lineTo(tgt.x - s / 2 + 8, tgt.y - s / 2);
        // Top-right
        ctx.moveTo(tgt.x + s / 2 - 8, tgt.y - s / 2);
        ctx.lineTo(tgt.x + s / 2, tgt.y - s / 2);
        ctx.lineTo(tgt.x + s / 2, tgt.y - s / 2 + 8);
        // Bottom-left
        ctx.moveTo(tgt.x - s / 2, tgt.y + s / 2 - 8);
        ctx.lineTo(tgt.x - s / 2, tgt.y + s / 2);
        ctx.lineTo(tgt.x - s / 2 + 8, tgt.y + s / 2);
        // Bottom-right
        ctx.moveTo(tgt.x + s / 2 - 8, tgt.y + s / 2);
        ctx.lineTo(tgt.x + s / 2, tgt.y + s / 2);
        ctx.lineTo(tgt.x + s / 2, tgt.y + s / 2 - 8);
        ctx.stroke();

        // Label
        ctx.font = '10px monospace';
        ctx.fillStyle = tgt.color;
        ctx.fillText(tgt.label, tgt.x - s / 2, tgt.y - s / 2 - 6);
      });

      // Digital Camera Sensor Noise & Scanlines
      ctx.fillStyle = visionMode === 'tactical-nvg' ? 'rgba(34, 197, 94, 0.03)' : 'rgba(0, 243, 255, 0.02)';
      for (let y = 0; y < h; y += 4) {
        ctx.fillRect(0, y, w, 1);
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [isActive, useRealCamera, visionMode, pitch]);

  if (!isActive) return null;

  return (
    <div className="fixed inset-0 z-30 pointer-events-none flex flex-col justify-between overflow-hidden">
      {/* Background Layer: Real Video Feed OR Synthetic Optical Recon */}
      <div className="absolute inset-0 z-0">
        {useRealCamera ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover ${
              visionMode === 'tactical-nvg'
                ? 'filter hue-rotate-90 contrast-150 brightness-90 saturate-200'
                : visionMode === 'thermal-flir'
                ? 'filter invert contrast-200 hue-rotate-180'
                : visionMode === 'cyber-recon'
                ? 'filter contrast-125 saturate-150'
                : ''
            }`}
          />
        ) : (
          <canvas
            ref={canvasSimRef}
            width={1920}
            height={1080}
            className="w-full h-full object-cover"
          />
        )}

        {/* Optical Lens Vignette & Flare */}
        <div className="absolute inset-0 bg-radial-gradient from-transparent via-slate-950/40 to-slate-950/90 pointer-events-none" />
        <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-cyan-400/10 rounded-full blur-3xl pointer-events-none animate-pulse" />
        <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* AR HUD Glass Chrome - TOP BAR */}
      <div className="relative z-10 p-3 sm:p-5 pointer-events-auto flex flex-wrap items-center justify-between gap-3 bg-gradient-to-b from-slate-950/90 via-slate-950/60 to-transparent backdrop-blur-sm border-b border-cyan-500/30">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-cyan-950/80 border border-cyan-500/50 text-cyan-300 font-mono text-xs">
            <Radio className="w-3.5 h-3.5 animate-pulse text-cyan-400" />
            <span className="font-bold tracking-wider">AR HUD OVERLAY ACTIVE</span>
            <span className="px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-200 text-[10px]">
              {useRealCamera ? 'LIVE SENSOR CAM' : 'SYNTHETIC RECON'}
            </span>
          </div>

          {/* Compass Heading Readout */}
          <div className="hidden sm:flex items-center gap-1.5 font-mono text-xs text-slate-300 px-2.5 py-1 rounded bg-slate-900/80 border border-slate-800">
            <Compass className="w-3.5 h-3.5 text-cyan-400" />
            <span>HDG: <strong className="text-cyan-300">{Math.round(heading).toString().padStart(3, '0')}°</strong></span>
            <span className="text-slate-500">|</span>
            <span>PITCH: <strong className="text-cyan-300">{pitch > 0 ? `+${pitch.toFixed(1)}°` : `${pitch.toFixed(1)}°`}</strong></span>
          </div>
        </div>

        {/* Vision Filter Switcher & Real/Sim Camera Toggle */}
        <div className="flex items-center gap-2 font-mono text-xs">
          <div className="flex items-center p-0.5 rounded-lg bg-slate-900/90 border border-slate-800">
            <button
              onClick={() => {
                hudAudio.playFuturisticClick();
                setVisionMode('cyber-recon');
              }}
              className={`px-2 py-1 rounded text-[11px] transition ${
                visionMode === 'cyber-recon' ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/40 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              CYBER
            </button>
            <button
              onClick={() => {
                hudAudio.playFuturisticClick();
                setVisionMode('tactical-nvg');
              }}
              className={`px-2 py-1 rounded text-[11px] transition ${
                visionMode === 'tactical-nvg' ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              NVG GREEN
            </button>
            <button
              onClick={() => {
                hudAudio.playFuturisticClick();
                setVisionMode('thermal-flir');
              }}
              className={`px-2 py-1 rounded text-[11px] transition ${
                visionMode === 'thermal-flir' ? 'bg-rose-950 text-rose-300 border border-rose-500/40 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              FLIR THERMAL
            </button>
          </div>

          {/* Toggle Real vs Simulated Feed */}
          <button
            onClick={() => {
              hudAudio.playFuturisticClick();
              setUseRealCamera(!useRealCamera);
            }}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-mono text-xs transition ${
              useRealCamera
                ? 'bg-emerald-950/80 border-emerald-500/60 text-emerald-300'
                : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-cyan-500/50'
            }`}
            title="Toggle Live Device Camera"
          >
            <Camera className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{useRealCamera ? 'USE SIMULATED' : 'USE REAL CAM'}</span>
          </button>

          {/* Close AR View */}
          <button
            onClick={() => {
              hudAudio.playFuturisticClick();
              onClose();
            }}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-950/70 border border-red-500/60 text-red-300 hover:bg-red-900/80 transition"
            title="Exit AR HUD View"
          >
            <X className="w-4 h-4" />
            <span className="font-bold">EXIT AR</span>
          </button>
        </div>
      </div>

      {/* AR HUD Center Targeting Crosshairs & Artificial Horizon */}
      <div className="relative z-10 pointer-events-none flex-1 flex items-center justify-center">
        {/* Reticle Circle */}
        <div className="relative w-64 h-64 sm:w-80 sm:h-80 border border-cyan-500/20 rounded-full flex items-center justify-center animate-[spin_60s_linear_infinite]">
          <div className="absolute inset-2 border border-dashed border-cyan-500/30 rounded-full" />
          <div className="absolute top-0 w-3 h-1 bg-cyan-400 shadow-[0_0_8px_#00f3ff]" />
          <div className="absolute bottom-0 w-3 h-1 bg-cyan-400 shadow-[0_0_8px_#00f3ff]" />
          <div className="absolute left-0 w-1 h-3 bg-cyan-400 shadow-[0_0_8px_#00f3ff]" />
          <div className="absolute right-0 w-1 h-3 bg-cyan-400 shadow-[0_0_8px_#00f3ff]" />
        </div>

        {/* Dynamic Center Crosshair */}
        <div className="absolute flex items-center justify-center pointer-events-none">
          <Crosshair className="w-10 h-10 text-cyan-400/80 animate-pulse" />
          <div className="absolute w-24 h-0.5 bg-cyan-400/40" />
          <div className="absolute h-24 w-0.5 bg-cyan-400/40" />
          <div className="absolute -top-6 font-mono text-[10px] text-cyan-300 tracking-widest uppercase">
            [ OPTICAL TARGET LOCK: 142.8M ]
          </div>
        </div>

        {/* Pitch Ladder Indicators */}
        <div className="absolute left-1/4 flex flex-col gap-8 font-mono text-[10px] text-cyan-400/60">
          <div className="flex items-center gap-1">
            <span>+10</span>
            <div className="w-8 h-0.5 bg-cyan-500/50" />
          </div>
          <div className="flex items-center gap-1">
            <span> 00</span>
            <div className="w-12 h-0.5 bg-cyan-400/80" />
          </div>
          <div className="flex items-center gap-1">
            <span>-10</span>
            <div className="w-8 h-0.5 bg-cyan-500/50" />
          </div>
        </div>

        <div className="absolute right-1/4 flex flex-col gap-8 font-mono text-[10px] text-cyan-400/60">
          <div className="flex items-center gap-1 justify-end">
            <div className="w-8 h-0.5 bg-cyan-500/50" />
            <span>+10</span>
          </div>
          <div className="flex items-center gap-1 justify-end">
            <div className="w-12 h-0.5 bg-cyan-400/80" />
            <span> 00</span>
          </div>
          <div className="flex items-center gap-1 justify-end">
            <div className="w-8 h-0.5 bg-cyan-500/50" />
            <span>-10</span>
          </div>
        </div>
      </div>

      {/* AR HUD Bottom Telemetry Coordinates Tape */}
      <div className="relative z-10 p-3 sm:p-4 bg-gradient-to-t from-slate-950/90 via-slate-950/60 to-transparent border-t border-cyan-500/30 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-slate-300">
        <div className="flex items-center gap-4">
          <span className="text-cyan-400 font-bold">LAT: 37°46'29"N</span>
          <span className="text-cyan-400 font-bold">LON: 122°25'09"W</span>
          <span className="text-slate-400">ELEV: 184m MSL</span>
          <span className="text-slate-400">BARO: 1013.2 hPa</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-emerald-400 font-semibold">AR HUD GLASS v2.4</span>
          <span className="text-slate-500">|</span>
          <span className="text-amber-300">FRICTION: {frictionIndex}%</span>
          <span className="text-slate-500">|</span>
          <span className="text-rose-400 font-bold">TIER: {threatTier}</span>
        </div>
      </div>
    </div>
  );
};
