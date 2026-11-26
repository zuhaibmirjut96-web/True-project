import React, { useEffect, useRef, useState } from 'react';
import { RealityFrictionMetrics } from '../types';
import { hudAudio } from '../utils/audioHud';
import { voiceAi } from '../utils/voiceAi';
import { Shield, Zap, Sparkles, Mic, Activity, Radio, Volume2, Bot } from 'lucide-react';

interface QuantumHoloOrbProps {
  friction: RealityFrictionMetrics;
  threatTier: 'NOMINAL' | 'ELEVATED' | 'HIGH' | 'CRITICAL';
  isVoiceActive?: boolean;
  onOrbClick?: () => void;
  onCommunicateWithOracle?: () => void;
  timeTravelOffset?: number;
}

interface Particle3D {
  x: number;
  y: number;
  z: number;
  baseRadius: number;
  phase: number;
  speed: number;
  tendrilFactor: number;
}

export const QuantumHoloOrb: React.FC<QuantumHoloOrbProps> = ({
  friction,
  threatTier,
  isVoiceActive = false,
  onOrbClick,
  onCommunicateWithOracle,
  timeTravelOffset = 0,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [pulseAmp, setPulseAmp] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const rotRef = useRef({ x: 0.3, y: 0.2 });
  const mouseRef = useRef({ isDown: false, lastX: 0, lastY: 0 });

  // Listen to live mic volume and speech states
  useEffect(() => {
    const unsub = voiceAi.onVolume((vol) => {
      setPulseAmp(vol);
    });

    const checkInterval = setInterval(() => {
      setIsSpeaking(voiceAi.isCurrentlySpeaking);
    }, 100);

    return () => {
      unsub();
      clearInterval(checkInterval);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const count = 460;
    const baseCoreRadius = 96;
    const particles: Particle3D[] = [];

    // Fibonacci sphere distribution for 3D Neural AI Avatar Core
    const phi = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const radiusAtY = Math.sqrt(1 - y * y);
      const theta = phi * i;
      const x = Math.cos(theta) * radiusAtY;
      const z = Math.sin(theta) * radiusAtY;

      particles.push({
        x: x * baseCoreRadius,
        y: y * baseCoreRadius,
        z: z * baseCoreRadius,
        baseRadius: Math.random() * 1.8 + 0.8,
        phase: Math.random() * Math.PI * 2,
        speed: (Math.random() * 0.025 + 0.01) * (friction.indexPct > 60 || timeTravelOffset > 30 ? 1.6 : 1),
        tendrilFactor: Math.random() > 0.82 ? Math.random() * 25 + 10 : 0,
      });
    }

    let angleY = 0;
    let angleX = 0.25;
    let gyroZ = 0;
    let ringAngle1 = 0;
    let ringAngle2 = 0;
    let ringAngle3 = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;

      // Color scheme dynamically shifts with Threat, Friction & Time Scrubber
      // Cyan = Normal/Nominal, Gold = Caution/High, Crimson = Danger/Critical
      let primaryColor = { r: 0, g: 243, b: 255 }; // Cyan
      let secondaryColor = { r: 157, g: 0, b: 255 }; // Violet
      let accentHex = '#00f3ff';

      if (timeTravelOffset > 45 || threatTier === 'CRITICAL' || friction.indexPct > 75) {
        primaryColor = { r: 244, g: 63, b: 94 }; // Crimson Danger
        secondaryColor = { r: 255, g: 170, b: 0 }; // Amber
        accentHex = '#f43f5e';
      } else if (timeTravelOffset > 20 || threatTier === 'HIGH' || friction.indexPct > 50) {
        primaryColor = { r: 255, g: 170, b: 0 }; // Gold Caution
        secondaryColor = { r: 244, g: 63, b: 94 }; // Crimson
        accentHex = '#ffaa00';
      }

      // Audio-reactive dynamic expansion
      const effectiveAudio = Math.max(pulseAmp, isSpeaking ? 0.65 : 0, isVoiceActive ? 0.45 : 0);
      const audioExpansion = effectiveAudio * 38;
      const timeTravelMultiplier = 1 + (timeTravelOffset / 60) * 1.5;
      const baseSpeed = (0.01 + (friction.indexPct / 100) * 0.018) * timeTravelMultiplier;

      angleY += baseSpeed + rotRef.current.y * 0.01;
      angleX += rotRef.current.x * 0.006;
      gyroZ += 0.008;
      ringAngle1 += 0.018 * timeTravelMultiplier;
      ringAngle2 -= 0.014 * timeTravelMultiplier;
      ringAngle3 += 0.01 * timeTravelMultiplier;

      // 1. Central Ambient Volumetric Core Glow
      const glowGrad = ctx.createRadialGradient(
        centerX,
        centerY,
        10,
        centerX,
        centerY,
        (baseCoreRadius + audioExpansion) * 1.5
      );
      glowGrad.addColorStop(
        0,
        `rgba(${primaryColor.r}, ${primaryColor.g}, ${primaryColor.b}, ${0.28 + effectiveAudio * 0.4})`
      );
      glowGrad.addColorStop(
        0.45,
        `rgba(${secondaryColor.r}, ${secondaryColor.g}, ${secondaryColor.b}, ${0.12 + effectiveAudio * 0.2})`
      );
      glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glowGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // 2. Multi-Axis Concentric Gyroscopic Hologram Rings
      ctx.save();
      ctx.translate(centerX, centerY);

      // Ring 1: Equatorial Gyro Ring with Target Ticks
      ctx.save();
      ctx.rotate(ringAngle1);
      ctx.beginPath();
      const r1 = baseCoreRadius * 1.35 + audioExpansion * 0.8;
      ctx.ellipse(0, 0, r1, r1 * 0.38, 0.4, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${primaryColor.r}, ${primaryColor.g}, ${primaryColor.b}, 0.45)`;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([6, 6]);
      ctx.stroke();

      // Degree tick marks on Ring 1
      for (let i = 0; i < 8; i++) {
        const rad = (i * Math.PI) / 4;
        const tx = Math.cos(rad) * r1;
        const ty = Math.sin(rad) * (r1 * 0.38);
        ctx.fillStyle = accentHex;
        ctx.fillRect(tx - 1.5, ty - 1.5, 3, 3);
      }
      ctx.restore();

      // Ring 2: Counter-Rotating Polar Ring
      ctx.save();
      ctx.rotate(ringAngle2);
      ctx.beginPath();
      const r2 = baseCoreRadius * 1.55 + audioExpansion * 0.5;
      ctx.ellipse(0, 0, r2, r2 * 0.28, -0.6, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${secondaryColor.r}, ${secondaryColor.g}, ${secondaryColor.b}, 0.35)`;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 10]);
      ctx.stroke();
      ctx.restore();

      // Ring 3: Deep Outer Pulse Ring (Audio-driven ripple)
      ctx.save();
      ctx.rotate(ringAngle3);
      ctx.beginPath();
      const r3 = baseCoreRadius * 1.75 + (effectiveAudio > 0.1 ? Math.sin(Date.now() * 0.01) * 8 : 0);
      ctx.ellipse(0, 0, r3, r3 * 0.45, gyroZ, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${primaryColor.r}, ${primaryColor.g}, ${primaryColor.b}, ${0.15 + effectiveAudio * 0.3})`;
      ctx.lineWidth = 0.8;
      ctx.setLineDash([12, 8, 2, 8]);
      ctx.stroke();
      ctx.restore();

      ctx.restore();

      // 3. 3D Neural Particle Core with Audio-Reactive Dispersion
      const projected = particles.map((p) => {
        p.phase += p.speed;
        const audioWave = Math.sin(p.phase) * (4 + effectiveAudio * 32);
        const curR = baseCoreRadius + audioWave + p.tendrilFactor * effectiveAudio;

        // Apply 3D rotation matrix
        // Y rotation
        const cosY = Math.cos(angleY);
        const sinY = Math.sin(angleY);
        const x1 = p.x * cosY + p.z * sinY;
        const z1 = -p.x * sinY + p.z * cosY;

        // X rotation
        const cosX = Math.cos(angleX);
        const sinX = Math.sin(angleX);
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;

        // Perspective scale
        const fov = 360;
        const scale = fov / (fov + z2);
        const screenX = centerX + x1 * scale * (curR / baseCoreRadius);
        const screenY = centerY + y2 * scale * (curR / baseCoreRadius);

        return {
          screenX,
          screenY,
          z: z2,
          scale,
          alpha: Math.max(0.18, Math.min(1, (z2 + baseCoreRadius) / (baseCoreRadius * 2))),
        };
      });

      projected.sort((a, b) => a.z - b.z);

      // Render Particles and Synaptic Neural Connections
      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        const pRadius = Math.max(0.7, (1.8 + effectiveAudio * 2.2) * p.scale);

        ctx.beginPath();
        ctx.arc(p.screenX, p.screenY, pRadius, 0, Math.PI * 2);

        const mix = (p.z + baseCoreRadius) / (baseCoreRadius * 2);
        const r = Math.round(secondaryColor.r * (1 - mix) + primaryColor.r * mix);
        const g = Math.round(secondaryColor.g * (1 - mix) + primaryColor.g * mix);
        const b = Math.round(secondaryColor.b * (1 - mix) + primaryColor.b * mix);

        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${p.alpha * (0.85 + effectiveAudio * 0.15)})`;
        ctx.fill();

        // Connect neighboring nodes with synaptic tendrils
        if (i % 6 === 0 && i + 1 < projected.length) {
          const nextP = projected[i + 1];
          const dist = Math.hypot(p.screenX - nextP.screenX, p.screenY - nextP.screenY);
          if (dist < 46 + effectiveAudio * 15) {
            ctx.beginPath();
            ctx.moveTo(p.screenX, p.screenY);
            ctx.lineTo(nextP.screenX, nextP.screenY);
            ctx.strokeStyle = `rgba(${primaryColor.r}, ${primaryColor.g}, ${primaryColor.b}, ${0.22 * p.alpha})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }

      // 4. Central Hologram Crosshair & Laser Alignment
      ctx.save();
      ctx.strokeStyle = `rgba(${primaryColor.r}, ${primaryColor.g}, ${primaryColor.b}, 0.25)`;
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(centerX - 16, centerY);
      ctx.lineTo(centerX + 16, centerY);
      ctx.moveTo(centerX, centerY - 16);
      ctx.lineTo(centerX, centerY + 16);
      ctx.stroke();
      ctx.restore();

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [friction.indexPct, threatTier, pulseAmp, isVoiceActive, isSpeaking, timeTravelOffset]);

  // Mouse drag handler to rotate 3D orb
  const handleMouseDown = (e: React.MouseEvent) => {
    mouseRef.current.isDown = true;
    mouseRef.current.lastX = e.clientX;
    mouseRef.current.lastY = e.clientY;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!mouseRef.current.isDown) return;
    const deltaX = e.clientX - mouseRef.current.lastX;
    const deltaY = e.clientY - mouseRef.current.lastY;
    rotRef.current.y += deltaX * 0.05;
    rotRef.current.x -= deltaY * 0.05;
    mouseRef.current.lastX = e.clientX;
    mouseRef.current.lastY = e.clientY;
  };

  const handleMouseUp = () => {
    mouseRef.current.isDown = false;
  };

  const handleClick = () => {
    hudAudio.playQuantumWarp();
    if (onOrbClick) onOrbClick();
  };

  return (
    <div
      className="relative flex flex-col items-center justify-center p-4 rounded-2xl bg-gradient-to-b from-slate-950/95 via-cyan-950/20 to-slate-950/95 border border-cyan-500/30 shadow-[0_0_35px_rgba(0,243,255,0.12)] overflow-hidden cursor-grab active:cursor-grabbing holo-scanline select-none group"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        handleMouseUp();
      }}
      onClick={handleClick}
      title="Interactive 3D Holographic AI Avatar (Neural AI Core): Drag to tilt, click to cycle quantum simulation"
    >
      {/* Corner Sci-Fi Brackets */}
      <div className="absolute top-2 left-2 w-3.5 h-3.5 border-t-2 border-l-2 border-cyan-400/80 pointer-events-none" />
      <div className="absolute top-2 right-2 w-3.5 h-3.5 border-t-2 border-r-2 border-violet-400/80 pointer-events-none" />
      <div className="absolute bottom-2 left-2 w-3.5 h-3.5 border-b-2 border-l-2 border-violet-400/80 pointer-events-none" />
      <div className="absolute bottom-2 right-2 w-3.5 h-3.5 border-b-2 border-r-2 border-cyan-400/80 pointer-events-none" />

      {/* Top Holographic Avatar Header */}
      <div className="flex items-center justify-between w-full px-2 mb-1 z-10 text-[11px] font-mono">
        <div className="flex items-center gap-1.5 text-cyan-300">
          <Bot className="w-4 h-4 text-cyan-400 animate-pulse" />
          <span className="font-bold tracking-wider">ORACLE NEURAL CORE</span>
          <span className="text-[9px] px-1 rounded bg-cyan-950 text-cyan-300 border border-cyan-700/60 hidden sm:inline">
            3D AI AVATAR
          </span>
        </div>

        <div className="flex items-center gap-2">
          {timeTravelOffset > 0 && (
            <span className="px-1.5 py-0.5 rounded bg-cyan-950/90 text-cyan-300 border border-cyan-500/50 text-[10px] font-bold animate-pulse">
              +{timeTravelOffset}m WARP
            </span>
          )}

          {isSpeaking ? (
            <span className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-violet-950/90 text-violet-300 border border-violet-500/50 text-[10px] animate-pulse">
              <Volume2 className="w-3 h-3 text-violet-400" />
              <span>TRANSMITTING</span>
            </span>
          ) : pulseAmp > 0.05 ? (
            <span className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-rose-950/90 text-rose-300 border border-rose-500/50 text-[10px] animate-pulse">
              <Mic className="w-3 h-3 text-rose-400" />
              <span>VOICE SYNAPSE</span>
            </span>
          ) : (
            <span
              className={`px-2 py-0.5 rounded border text-[10px] font-bold ${
                friction.coherenceState === 'COHERENT'
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40'
                  : friction.coherenceState === 'DISTORTED'
                  ? 'bg-amber-950/80 text-amber-300 border-amber-500/40'
                  : 'bg-rose-950/80 text-rose-300 border-rose-500/50'
              }`}
            >
              {friction.coherenceState}
            </span>
          )}
        </div>
      </div>

      {/* 3D Particle Canvas */}
      <div className="relative w-[280px] h-[260px] sm:w-[320px] sm:h-[280px] flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={320}
          height={280}
          className="w-full h-full pointer-events-none"
        />

        {/* Core Center Readout Overlay */}
        <div className="absolute flex flex-col items-center justify-center pointer-events-none text-center">
          <div className="text-[9px] uppercase font-mono tracking-widest text-slate-400">
            Reality Friction
          </div>
          <div
            className={`text-3xl sm:text-4xl font-black font-mono tracking-tight drop-shadow-[0_0_15px_rgba(0,243,255,0.7)] ${
              friction.indexPct > 70
                ? 'text-rose-400'
                : friction.indexPct > 40
                ? 'text-amber-300'
                : 'text-cyan-300'
            }`}
          >
            {friction.indexPct}%
          </div>
          <div className="text-[9px] font-mono text-cyan-400/80 mt-0.5 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
            <span>460 NEURAL NODES ACTIVE</span>
          </div>
        </div>
      </div>

      {/* Bottom Sub-stats Grid */}
      <div className="w-full grid grid-cols-4 gap-1.5 pt-2 border-t border-slate-800/80 z-10 text-[10px] font-mono text-center">
        <div className="bg-slate-950/80 p-1.5 rounded border border-slate-800/80">
          <div className="text-slate-500 text-[9px]">BIO-LOAD</div>
          <div className="font-bold text-cyan-300">{friction.breakdown.biometricFriction}%</div>
        </div>
        <div className="bg-slate-950/80 p-1.5 rounded border border-slate-800/80">
          <div className="text-slate-500 text-[9px]">ENV-NOISE</div>
          <div className="font-bold text-violet-300">{friction.breakdown.environmentalFriction}%</div>
        </div>
        <div className="bg-slate-950/80 p-1.5 rounded border border-slate-800/80">
          <div className="text-slate-500 text-[9px]">TENSION</div>
          <div className="font-bold text-amber-300">{friction.breakdown.socialVolatility}%</div>
        </div>
        <div className="bg-slate-950/80 p-1.5 rounded border border-slate-800/80">
          <div className="text-slate-500 text-[9px]">SENS-DECAY</div>
          <div className="font-bold text-slate-300">{friction.breakdown.hardwareDecay}%</div>
        </div>
      </div>

      {/* Quick Communion Action Trigger */}
      {onCommunicateWithOracle && (
        <div className="w-full mt-2.5 z-20">
          <button
            onClick={(e) => {
              e.stopPropagation();
              hudAudio.playVoiceActivation();
              onCommunicateWithOracle();
            }}
            className="w-full py-1.5 px-3 rounded-xl bg-gradient-to-r from-cyan-950 via-slate-900 to-violet-950 hover:from-cyan-900 hover:to-violet-900 border border-cyan-500/50 hover:border-cyan-400 text-cyan-200 text-[11px] font-bold font-mono uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(0,243,255,0.2)] transition hover:scale-[1.01]"
          >
            <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span>COMMUNICATE WITH ORACLE AI</span>
          </button>
        </div>
      )}
    </div>
  );
};
