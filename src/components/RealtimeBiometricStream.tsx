import React, { useState, useEffect, useRef } from 'react';
import { TelemetryState, RealityFrictionMetrics } from '../types';
import { calculateRealityFriction } from '../utils/quantumEngine';
import { hudAudio } from '../utils/audioHud';
import { 
  Heart, 
  Activity, 
  Wifi, 
  WifiOff, 
  Zap, 
  Flame, 
  ShieldAlert, 
  Play, 
  Pause, 
  Sliders, 
  Volume2, 
  VolumeX, 
  RefreshCw, 
  Watch, 
  Cpu, 
  Layers, 
  TrendingUp, 
  TrendingDown,
  Sparkles,
  AlertTriangle
} from 'lucide-react';

interface WearableDevice {
  id: string;
  name: string;
  type: string;
  protocol: string;
  batteryPct: number;
  rssi: number;
  firmware: string;
}

const WEARABLE_PROFILES: WearableDevice[] = [
  {
    id: 'bioring-v4',
    name: 'Tactical BioRing v4',
    type: 'Smart Ring',
    protocol: 'BLE 5.3 Mesh (2.4GHz)',
    batteryPct: 94,
    rssi: -48,
    firmware: 'v4.2.1-TAC',
  },
  {
    id: 'neuroband-x1',
    name: 'Apex NeuroBand X1',
    type: 'Forearm Strap',
    protocol: 'UWB Synapse Bio-Link',
    batteryPct: 88,
    rssi: -52,
    firmware: 'v2.0.9-APX',
  },
  {
    id: 'quantumpatch-sub',
    name: 'Sub-Dermal BioPatch',
    type: 'Quantum Epidermal',
    protocol: 'Sub-GHz Resonant RF',
    batteryPct: 99,
    rssi: -38,
    firmware: 'v1.4.0-QNT',
  },
  {
    id: 'garmin-tactix',
    name: 'Tactix Delta BLE',
    type: 'Tactical Watch',
    protocol: 'ANT+ / BLE Hybrid',
    batteryPct: 76,
    rssi: -55,
    firmware: 'v18.40-MIL',
  },
];

interface RealtimeBiometricStreamProps {
  telemetry: TelemetryState;
  realityFriction?: RealityFrictionMetrics;
  onUpdateBiometrics: (heartRate: number, stressIndex: number, galvanicAdrenaline?: number) => void;
}

export const RealtimeBiometricStream: React.FC<RealtimeBiometricStreamProps> = ({
  telemetry,
  realityFriction: initialFriction,
  onUpdateBiometrics,
}) => {
  // Wearable connection states
  const [selectedDevice, setSelectedDevice] = useState<WearableDevice>(WEARABLE_PROFILES[0]);
  const [isConnected, setIsConnected] = useState<boolean>(true);
  const [isStreaming, setIsStreaming] = useState<boolean>(true);
  const [audioFeedback, setAudioFeedback] = useState<boolean>(false);
  const [streamIntervalMs, setStreamIntervalMs] = useState<number>(1200);
  const [packetCount, setPacketCount] = useState<number>(428);
  const [latencyMs, setLatencyMs] = useState<number>(12);

  // Live state tracking
  const [currentHr, setCurrentHr] = useState<number>(telemetry.heartRate || 85);
  const [currentStress, setCurrentStress] = useState<number>(telemetry.stressIndex || 55);
  const [currentAdrenaline, setCurrentAdrenaline] = useState<number>(telemetry.galvanicAdrenaline || 45);
  const [previousFrictionIndex, setPreviousFrictionIndex] = useState<number>(
    initialFriction?.indexPct || 45
  );

  // Active simulation mode
  const [simMode, setSimMode] = useState<
    'REALTIME_JITTER' | 'ADRENALINE_SPIKE' | 'COMBAT_CALM' | 'TACHYCARDIA_PANIC' | 'COGNITIVE_DRAIN'
  >('REALTIME_JITTER');

  // Synchronize internal state when external telemetry updates
  useEffect(() => {
    setCurrentHr(telemetry.heartRate);
    setCurrentStress(telemetry.stressIndex);
    setCurrentAdrenaline(telemetry.galvanicAdrenaline);
  }, [telemetry.heartRate, telemetry.stressIndex, telemetry.galvanicAdrenaline]);

  // Compute live reality friction directly for immediate visual feedback
  const dynamicFriction: RealityFrictionMetrics = React.useMemo(() => {
    return calculateRealityFriction({
      ...telemetry,
      heartRate: currentHr,
      stressIndex: currentStress,
      galvanicAdrenaline: currentAdrenaline,
    });
  }, [telemetry, currentHr, currentStress, currentAdrenaline]);

  // Track delta change in friction
  const frictionDelta = dynamicFriction.indexPct - previousFrictionIndex;

  // Real-time streaming interval loop
  useEffect(() => {
    if (!isConnected || !isStreaming) return;

    const timer = setInterval(() => {
      setPacketCount((prev) => prev + 1);
      setLatencyMs(Math.round(9 + Math.random() * 7));

      let targetHr = currentHr;
      let targetStress = currentStress;
      let targetAdrenaline = currentAdrenaline;

      if (simMode === 'REALTIME_JITTER') {
        // Natural physiological fluctuation (sinus jitter + micro-stress drift)
        const hrDrift = Math.round((Math.random() - 0.48) * 3);
        const stressDrift = Math.round((Math.random() - 0.48) * 2);
        const adrenalineDrift = Math.round((Math.random() - 0.48) * 2);

        targetHr = Math.min(185, Math.max(50, currentHr + hrDrift));
        targetStress = Math.min(100, Math.max(10, currentStress + stressDrift));
        targetAdrenaline = Math.min(100, Math.max(5, currentAdrenaline + adrenalineDrift));
      } else if (simMode === 'ADRENALINE_SPIKE') {
        // Ascend toward 138-150 bpm and 85-95% stress
        const hrDelta = currentHr < 140 ? 3 : Math.round((Math.random() - 0.5) * 2);
        const stressDelta = currentStress < 88 ? 2 : Math.round((Math.random() - 0.5) * 2);
        targetHr = Math.min(170, currentHr + hrDelta);
        targetStress = Math.min(98, currentStress + stressDelta);
        targetAdrenaline = Math.min(95, currentAdrenaline + 2);
      } else if (simMode === 'COMBAT_CALM') {
        // Descend toward resting 62-72 bpm and 20-30% stress
        const hrDelta = currentHr > 68 ? -2 : Math.round((Math.random() - 0.5) * 2);
        const stressDelta = currentStress > 25 ? -2 : Math.round((Math.random() - 0.5) * 2);
        targetHr = Math.max(55, currentHr + hrDelta);
        targetStress = Math.max(15, currentStress + stressDelta);
        targetAdrenaline = Math.max(10, currentAdrenaline - 2);
      } else if (simMode === 'TACHYCARDIA_PANIC') {
        // Extreme tachycardia surge (150-175 bpm)
        const hrDelta = currentHr < 165 ? 4 : Math.round((Math.random() - 0.5) * 3);
        targetHr = Math.min(188, currentHr + hrDelta);
        targetStress = Math.min(99, currentStress + 2);
        targetAdrenaline = Math.min(98, currentAdrenaline + 3);
      } else if (simMode === 'COGNITIVE_DRAIN') {
        // Moderate elevated HR with fatigue/stress load
        targetHr = Math.min(115, Math.max(85, currentHr + Math.round((Math.random() - 0.5) * 2)));
        targetStress = Math.min(85, Math.max(68, currentStress + Math.round((Math.random() - 0.5) * 2)));
      }

      setCurrentHr(targetHr);
      setCurrentStress(targetStress);
      setCurrentAdrenaline(targetAdrenaline);
      setPreviousFrictionIndex(dynamicFriction.indexPct);

      // Emit updated biometrics to parent
      onUpdateBiometrics(targetHr, targetStress, targetAdrenaline);

      // Play soft cardiac sound if enabled
      if (audioFeedback) {
        hudAudio.playHeartbeat();
      }
    }, streamIntervalMs);

    return () => clearInterval(timer);
  }, [
    isConnected,
    isStreaming,
    streamIntervalMs,
    simMode,
    currentHr,
    currentStress,
    currentAdrenaline,
    dynamicFriction.indexPct,
    audioFeedback,
    onUpdateBiometrics,
  ]);

  // Waveform canvas rendering (PPG / ECG Oscilloscope)
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const phaseRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = canvas.offsetWidth || 340);
    let height = (canvas.height = canvas.offsetHeight || 64);

    const render = () => {
      if (!ctx) return;
      width = canvas.width = canvas.offsetWidth || 340;
      height = canvas.height = canvas.offsetHeight || 64;

      // Dark oscilloscope canvas
      ctx.fillStyle = 'rgba(2, 6, 23, 0.95)';
      ctx.fillRect(0, 0, width, height);

      // Oscilloscope background grid lines
      ctx.strokeStyle = 'rgba(15, 33, 55, 0.6)';
      ctx.lineWidth = 1;
      const gridSize = 16;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw horizontal center guideline
      ctx.strokeStyle = 'rgba(0, 243, 255, 0.12)';
      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
      ctx.stroke();

      if (!isConnected) {
        // Flatline if disconnected
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, height / 2);
        ctx.lineTo(width, height / 2);
        ctx.stroke();
        return;
      }

      // Calculate beat period based on current HR
      // 60 bpm = 1 beat/sec; 120 bpm = 2 beats/sec
      const beatsPerSec = currentHr / 60;
      const phaseSpeed = (beatsPerSec * 0.05);
      phaseRef.current += isStreaming ? phaseSpeed : 0;

      // Pulse wave styling based on stress & threat
      const isCritical = currentHr > 130 || currentStress > 80;
      ctx.strokeStyle = isCritical ? '#f43f5e' : currentHr > 100 ? '#f59e0b' : '#00f3ff';
      ctx.shadowColor = isCritical ? 'rgba(244, 63, 94, 0.8)' : '#00f3ff';
      ctx.shadowBlur = isCritical ? 8 : 4;
      ctx.lineWidth = 2;

      ctx.beginPath();
      const points = width;
      const midY = height / 2;
      const wavePeriod = (width / (beatsPerSec * 2.2));

      for (let x = 0; x < points; x++) {
        // Normalized cycle position (0 to 1)
        const cycle = ((x / wavePeriod) + phaseRef.current) % 1;
        let yOffset = 0;

        // Realistic P-Q-R-S-T cardiac waveform profile
        if (cycle > 0.05 && cycle < 0.15) {
          // P-wave (atrial depolarization)
          yOffset = -Math.sin(((cycle - 0.05) / 0.1) * Math.PI) * (height * 0.14);
        } else if (cycle >= 0.18 && cycle < 0.20) {
          // Q-wave (initial septal deflection)
          yOffset = ((cycle - 0.18) / 0.02) * (height * 0.12);
        } else if (cycle >= 0.20 && cycle < 0.24) {
          // R-wave peak (ventricular depolarization)
          const rPos = (cycle - 0.20) / 0.04;
          if (rPos < 0.5) {
            yOffset = (height * 0.12) - (rPos / 0.5) * (height * 0.52);
          } else {
            yOffset = -(height * 0.40) + ((rPos - 0.5) / 0.5) * (height * 0.56);
          }
        } else if (cycle >= 0.24 && cycle < 0.28) {
          // S-wave undershoot
          yOffset = Math.sin(((cycle - 0.24) / 0.04) * Math.PI) * (height * 0.18);
        } else if (cycle >= 0.35 && cycle < 0.52) {
          // T-wave (ventricular repolarization)
          yOffset = -Math.sin(((cycle - 0.35) / 0.17) * Math.PI) * (height * 0.22);
        }

        // Add micro-noise jitter if stress is elevated
        if (currentStress > 60) {
          yOffset += (Math.random() - 0.5) * (currentStress * 0.06);
        }

        const y = midY + yOffset;
        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();

      // Sweep glow dot at the leading edge
      const sweepX = (phaseRef.current * wavePeriod * 4) % width;
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(sweepX, midY, 2.5, 0, Math.PI * 2);
      ctx.fill();

      animFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [isConnected, isStreaming, currentHr, currentStress]);

  // Derived HRV indicator
  const estimatedHrvMs = Math.round(Math.max(14, 110 - (currentStress * 0.8) - (currentHr > 80 ? (currentHr - 80) * 0.4 : 0)));

  // Heartbeat pulse animation duration
  const beatDuration = (60 / Math.max(45, currentHr)).toFixed(2);

  // Trigger quick simulation scenarios
  const applyPresetScenario = (
    mode: 'REALTIME_JITTER' | 'ADRENALINE_SPIKE' | 'COMBAT_CALM' | 'TACHYCARDIA_PANIC' | 'COGNITIVE_DRAIN',
    hr: number,
    stress: number,
    adrenaline: number
  ) => {
    setSimMode(mode);
    setCurrentHr(hr);
    setCurrentStress(stress);
    setCurrentAdrenaline(adrenaline);
    onUpdateBiometrics(hr, stress, adrenaline);
    hudAudio.playFuturisticClick();

    if (mode === 'ADRENALINE_SPIKE' || mode === 'TACHYCARDIA_PANIC') {
      hudAudio.playFrictionSpike();
    }
  };

  return (
    <div className="bg-slate-950/90 border border-cyan-500/30 rounded-xl p-3.5 sm:p-4 mb-4 shadow-[0_0_20px_rgba(0,243,255,0.06)] font-mono text-xs relative overflow-hidden">
      {/* Top Holographic Header & Device Status */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-cyan-950/70 border border-cyan-500/40 text-cyan-400">
            <Watch className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-200 tracking-wider uppercase text-xs sm:text-sm">
                WEARABLE BIOMETRIC STREAM
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1 ${
                !isConnected
                  ? 'bg-slate-900 border-slate-700 text-slate-400'
                  : !isStreaming
                  ? 'bg-amber-950/80 border-amber-500/60 text-amber-300'
                  : 'bg-emerald-950/80 border-emerald-500/60 text-emerald-300'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${
                  !isConnected ? 'bg-slate-500' : !isStreaming ? 'bg-amber-400' : 'bg-emerald-400 animate-ping'
                }`} />
                {isConnected ? (isStreaming ? 'STREAMING (25 Hz)' : 'LINK PAUSED') : 'OFFLINE'}
              </span>
            </div>
            <span className="text-[10px] text-slate-400">
              Live Sensor Ingestion &bull; Dynamic Reality Friction Feedback
            </span>
          </div>
        </div>

        {/* Hardware profile & controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Device Selector */}
          <select
            value={selectedDevice.id}
            onChange={(e) => {
              const dev = WEARABLE_PROFILES.find((p) => p.id === e.target.value);
              if (dev) {
                setSelectedDevice(dev);
                hudAudio.playBlip(900, 0.04);
              }
            }}
            className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px] text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            {WEARABLE_PROFILES.map((dev) => (
              <option key={dev.id} value={dev.id}>
                {dev.name} ({dev.type})
              </option>
            ))}
          </select>

          {/* Toggle Stream Button */}
          <button
            onClick={() => {
              setIsStreaming(!isStreaming);
              hudAudio.playBlip(isStreaming ? 600 : 1200, 0.05);
            }}
            className={`px-2.5 py-1 rounded text-[11px] font-bold border transition flex items-center gap-1.5 ${
              isStreaming
                ? 'bg-amber-950/60 border-amber-500/50 text-amber-300 hover:bg-amber-900/60'
                : 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300 hover:bg-emerald-900/60'
            }`}
            title={isStreaming ? 'Pause biometric stream simulation' : 'Resume biometric stream simulation'}
          >
            {isStreaming ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>{isStreaming ? 'PAUSE' : 'RESUME'}</span>
          </button>

          {/* Audio Heartbeat Sync Toggle */}
          <button
            onClick={() => {
              setAudioFeedback(!audioFeedback);
              hudAudio.playBlip(audioFeedback ? 500 : 1000, 0.05);
            }}
            className={`p-1.5 rounded border transition ${
              audioFeedback
                ? 'bg-rose-950/70 border-rose-500/50 text-rose-300'
                : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
            title={audioFeedback ? 'Mute Heartbeat Audio Cues' : 'Unmute Cardiac Pulse Sound'}
          >
            {audioFeedback ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Sensor Signal Telemetry Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-3 text-[10px] text-slate-400">
        <div className="bg-slate-900/60 px-2 py-1 rounded border border-slate-800/80 flex items-center justify-between">
          <span>LINK:</span>
          <span className="text-cyan-300 font-bold">{selectedDevice.protocol.split(' ')[0]}</span>
        </div>
        <div className="bg-slate-900/60 px-2 py-1 rounded border border-slate-800/80 flex items-center justify-between">
          <span>RSSI:</span>
          <span className="text-emerald-300 font-bold">{selectedDevice.rssi} dBm</span>
        </div>
        <div className="bg-slate-900/60 px-2 py-1 rounded border border-slate-800/80 flex items-center justify-between">
          <span>LATENCY:</span>
          <span className="text-slate-200 font-bold">{latencyMs} ms</span>
        </div>
        <div className="bg-slate-900/60 px-2 py-1 rounded border border-slate-800/80 flex items-center justify-between">
          <span>BATTERY:</span>
          <span className="text-cyan-300 font-bold">{selectedDevice.batteryPct}%</span>
        </div>
        <div className="bg-slate-900/60 px-2 py-1 rounded border border-slate-800/80 flex items-center justify-between col-span-2 sm:col-span-1">
          <span>PACKETS:</span>
          <span className="text-purple-300 font-bold">{packetCount.toLocaleString()}</span>
        </div>
      </div>

      {/* Main Stream Matrix: Live Vitals + Dynamic Reality Friction Coupling */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch mb-3">
        {/* Real-time Heart Rate (BPM) & PPG Waveform (7 cols) */}
        <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-lg p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div
                className="text-rose-500"
                style={{
                  animation: `pulse ${beatDuration}s infinite ease-in-out`,
                }}
              >
                <Heart className="w-5 h-5 fill-rose-500" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block uppercase tracking-wider">
                  REAL-TIME CARDIAC FREQUENCY
                </span>
                <div className="flex items-baseline gap-1.5">
                  <span className={`text-2xl font-bold tracking-tight ${
                    currentHr > 130 ? 'text-rose-400' : currentHr > 100 ? 'text-amber-400' : 'text-cyan-300'
                  }`}>
                    {currentHr}
                  </span>
                  <span className="text-[11px] text-slate-400 font-bold">BPM</span>
                  <span className={`ml-2 text-[10px] px-1.5 py-0.2 rounded border font-semibold ${
                    currentHr > 130
                      ? 'bg-rose-950/80 text-rose-300 border-rose-500/50'
                      : currentHr > 100
                      ? 'bg-amber-950/80 text-amber-300 border-amber-500/50'
                      : 'bg-cyan-950/80 text-cyan-300 border-cyan-500/50'
                  }`}>
                    {currentHr > 130 ? 'TACHYCARDIA SURGE' : currentHr > 100 ? 'SYMPATHETIC ELEVATED' : 'NORMAL SINUS'}
                  </span>
                </div>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[10px] text-slate-400 block">EST. HRV</span>
              <span className="text-xs font-bold text-slate-200">{estimatedHrvMs} ms</span>
            </div>
          </div>

          {/* Real-time ECG / PPG Oscilloscope Canvas */}
          <div className="relative rounded bg-slate-950 border border-slate-800/80 overflow-hidden mb-2 h-16 sm:h-20">
            <canvas ref={canvasRef} className="w-full h-full block" />
            <div className="absolute top-1 left-2 text-[9px] text-cyan-400/80 font-mono tracking-wider flex items-center gap-1 pointer-events-none">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
              <span>PPG / LEAD-II REALTIME TRACE</span>
            </div>
            <div className="absolute bottom-1 right-2 text-[9px] text-slate-500 font-mono pointer-events-none">
              CALIBRATION: 25mm/s &bull; 10mm/mV
            </div>
          </div>

          {/* Heart Rate Slider Quick Control */}
          <div className="flex items-center gap-2 text-[11px]">
            <span className="text-slate-400 shrink-0 text-[10px]">HR TUNER:</span>
            <input
              type="range"
              min={50}
              max={180}
              value={currentHr}
              onChange={(e) => {
                const val = Number(e.target.value);
                setCurrentHr(val);
                onUpdateBiometrics(val, currentStress, currentAdrenaline);
              }}
              className="w-full accent-rose-500 cursor-pointer h-1.5 bg-slate-950 rounded-lg"
            />
            <span className="w-10 text-right text-rose-300 font-bold shrink-0">{currentHr}</span>
          </div>
        </div>

        {/* Real-time Stress & Galvanic Adrenaline (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-lg p-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Flame className={`w-4 h-4 ${
                  currentStress > 75 ? 'text-rose-400 animate-pulse' : currentStress > 50 ? 'text-amber-400' : 'text-emerald-400'
                }`} />
                <span className="text-[10px] text-slate-400 block uppercase tracking-wider">
                  NEURO-STRESS INDEX
                </span>
              </div>
              <span className={`text-lg font-bold ${
                currentStress > 75 ? 'text-rose-400' : currentStress > 50 ? 'text-amber-400' : 'text-emerald-400'
              }`}>
                {currentStress}%
              </span>
            </div>

            {/* Stress level bar */}
            <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden mb-1.5 border border-slate-800">
              <div
                className={`h-full transition-all duration-300 ${
                  currentStress > 75 ? 'bg-gradient-to-r from-amber-500 to-rose-500' : currentStress > 50 ? 'bg-amber-400' : 'bg-emerald-400'
                }`}
                style={{ width: `${currentStress}%` }}
              />
            </div>

            <div className="flex justify-between text-[9px] text-slate-400 mb-3">
              <span>HOMEOSTATIC (0-35%)</span>
              <span>VOLATILE (36-70%)</span>
              <span>ACUTE (&gt;70%)</span>
            </div>

            {/* Stress Slider Quick Control */}
            <div className="flex items-center gap-2 text-[11px] mb-3">
              <span className="text-slate-400 shrink-0 text-[10px]">STRESS:</span>
              <input
                type="range"
                min={5}
                max={100}
                value={currentStress}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setCurrentStress(val);
                  onUpdateBiometrics(currentHr, val, currentAdrenaline);
                }}
                className="w-full accent-amber-400 cursor-pointer h-1.5 bg-slate-950 rounded-lg"
              />
              <span className="w-10 text-right text-amber-300 font-bold shrink-0">{currentStress}%</span>
            </div>
          </div>

          {/* Autonomic Balance Breakdown */}
          <div className="bg-slate-950/70 p-2 rounded border border-slate-800/80 text-[10px] space-y-1">
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-400">GALVANIC ADRENALINE:</span>
              <span className="font-bold text-amber-300">{currentAdrenaline}%</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-400">VAGAL AUTONOMIC TONE:</span>
              <span className="font-bold text-cyan-300">
                {currentStress > 75 ? 'SYMPATHETIC OVERDRIVE' : currentStress > 45 ? 'SYMPATHETIC DOMINANT' : 'PARASYMPATHETIC BALANCE'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* DYNAMIC REALITY FRICTION INDEX COUPLING HUD */}
      <div className="bg-gradient-to-r from-slate-900/90 via-cyan-950/30 to-slate-900/90 border border-cyan-500/50 rounded-lg p-3.5 mb-3 shadow-[0_0_15px_rgba(0,243,255,0.08)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2 pb-2 border-b border-cyan-500/20">
          <div className="flex items-center gap-2">
            <div className="p-1 rounded bg-cyan-900/60 border border-cyan-500/60 text-cyan-300">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-xs sm:text-sm text-cyan-200 tracking-wider uppercase">
                  DYNAMIC REALITY FRICTION INDEX
                </span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                  dynamicFriction.coherenceState === 'SINGULARITY'
                    ? 'bg-rose-950 text-rose-300 border-rose-500 animate-pulse'
                    : dynamicFriction.coherenceState === 'QUANTUM_ENTROPY'
                    ? 'bg-amber-950 text-amber-300 border-amber-500'
                    : dynamicFriction.coherenceState === 'DISTORTED'
                    ? 'bg-yellow-950 text-yellow-300 border-yellow-500'
                    : 'bg-cyan-950 text-cyan-300 border-cyan-500'
                }`}>
                  [{dynamicFriction.coherenceState}]
                </span>
              </div>
              <span className="text-[10px] text-slate-400">
                Recalculated dynamically from incoming wearable heart rate & stress packets
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Delta indicator */}
            <div className="flex items-center gap-1 text-[11px] font-mono">
              {frictionDelta > 0 ? (
                <span className="text-rose-400 flex items-center gap-0.5 font-bold">
                  <TrendingUp className="w-3 h-3" />
                  +{frictionDelta.toFixed(1)}%
                </span>
              ) : frictionDelta < 0 ? (
                <span className="text-emerald-400 flex items-center gap-0.5 font-bold">
                  <TrendingDown className="w-3 h-3" />
                  {frictionDelta.toFixed(1)}%
                </span>
              ) : (
                <span className="text-slate-400">STABLE</span>
              )}
            </div>

            <div className="text-right">
              <span className="text-2xl font-black text-cyan-300 tracking-tight">
                {dynamicFriction.indexPct}%
              </span>
            </div>
          </div>
        </div>

        {/* Breakdown bar driven by biometrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[10px]">
          <div className="bg-slate-950/80 p-2 rounded border border-slate-800">
            <span className="text-slate-400 block mb-0.5">BIOMETRIC FRICTION:</span>
            <div className="flex items-center justify-between">
              <span className="font-bold text-rose-300">{dynamicFriction.breakdown.biometricFriction}%</span>
              <span className="text-[9px] text-slate-500">WEIGHT: 38%</span>
            </div>
            <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden mt-1">
              <div className="bg-rose-500 h-full" style={{ width: `${dynamicFriction.breakdown.biometricFriction}%` }} />
            </div>
          </div>

          <div className="bg-slate-950/80 p-2 rounded border border-slate-800">
            <span className="text-slate-400 block mb-0.5">ENVIRONMENTAL:</span>
            <div className="flex items-center justify-between">
              <span className="font-bold text-cyan-300">{dynamicFriction.breakdown.environmentalFriction}%</span>
              <span className="text-[9px] text-slate-500">WEIGHT: 24%</span>
            </div>
            <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden mt-1">
              <div className="bg-cyan-500 h-full" style={{ width: `${dynamicFriction.breakdown.environmentalFriction}%` }} />
            </div>
          </div>

          <div className="bg-slate-950/80 p-2 rounded border border-slate-800">
            <span className="text-slate-400 block mb-0.5">SOCIAL VOLATILITY:</span>
            <div className="flex items-center justify-between">
              <span className="font-bold text-amber-300">{dynamicFriction.breakdown.socialVolatility}%</span>
              <span className="text-[9px] text-slate-500">WEIGHT: 26%</span>
            </div>
            <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden mt-1">
              <div className="bg-amber-500 h-full" style={{ width: `${dynamicFriction.breakdown.socialVolatility}%` }} />
            </div>
          </div>

          <div className="bg-slate-950/80 p-2 rounded border border-slate-800">
            <span className="text-slate-400 block mb-0.5">HARDWARE DECAY:</span>
            <div className="flex items-center justify-between">
              <span className="font-bold text-purple-300">{dynamicFriction.breakdown.hardwareDecay}%</span>
              <span className="text-[9px] text-slate-500">WEIGHT: 12%</span>
            </div>
            <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden mt-1">
              <div className="bg-purple-500 h-full" style={{ width: `${dynamicFriction.breakdown.hardwareDecay}%` }} />
            </div>
          </div>
        </div>

        {/* Singularity / High-Friction Dynamic Intercept Prompt */}
        {dynamicFriction.indexPct > 75 && (
          <div className="mt-2.5 p-2 rounded bg-rose-950/60 border border-rose-500/70 text-rose-200 text-[11px] flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 animate-pulse" />
              <span>
                <strong>SINGULARITY ALERT:</strong> High reality friction ({dynamicFriction.indexPct}%) induces cognitive distortion. Vagal intercept recommended.
              </span>
            </div>
            <button
              onClick={() => applyPresetScenario('COMBAT_CALM', 64, 24, 18)}
              className="shrink-0 px-2 py-0.5 rounded bg-rose-900 hover:bg-rose-800 text-white font-bold text-[10px] border border-rose-500"
            >
              DEPLOY VAGAL BOX-BREATHING
            </button>
          </div>
        )}
      </div>

      {/* Tactical Wearable Stress Scenarios (1-Click Presets) */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
        <span className="text-[10px] text-slate-400 uppercase tracking-wider flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-cyan-400" />
          SIMULATE WEARABLE STRESS EVENTS:
        </span>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => applyPresetScenario('ADRENALINE_SPIKE', 142, 88, 92)}
            className={`px-2 py-1 rounded text-[10px] font-bold border transition ${
              simMode === 'ADRENALINE_SPIKE'
                ? 'bg-rose-950 border-rose-500 text-rose-300'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-rose-500/60 hover:text-rose-300'
            }`}
          >
            ⚡ ADRENALINE SPIKE (142 BPM)
          </button>

          <button
            onClick={() => applyPresetScenario('COMBAT_CALM', 66, 22, 16)}
            className={`px-2 py-1 rounded text-[10px] font-bold border transition ${
              simMode === 'COMBAT_CALM'
                ? 'bg-emerald-950 border-emerald-500 text-emerald-300'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-emerald-500/60 hover:text-emerald-300'
            }`}
          >
            🧘 VAGAL CALMING (66 BPM)
          </button>

          <button
            onClick={() => applyPresetScenario('COGNITIVE_DRAIN', 94, 76, 55)}
            className={`px-2 py-1 rounded text-[10px] font-bold border transition ${
              simMode === 'COGNITIVE_DRAIN'
                ? 'bg-amber-950 border-amber-500 text-amber-300'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500/60 hover:text-amber-300'
            }`}
          >
            ⚠️ COGNITIVE DRAIN (94 BPM)
          </button>

          <button
            onClick={() => applyPresetScenario('TACHYCARDIA_PANIC', 165, 96, 98)}
            className={`px-2 py-1 rounded text-[10px] font-bold border transition ${
              simMode === 'TACHYCARDIA_PANIC'
                ? 'bg-rose-950 border-rose-500 text-rose-300'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-rose-500/60 hover:text-rose-300'
            }`}
          >
            💥 PANIC OVERLOAD (165 BPM)
          </button>

          <button
            onClick={() => applyPresetScenario('REALTIME_JITTER', 82, 48, 42)}
            className={`px-2 py-1 rounded text-[10px] font-bold border transition ${
              simMode === 'REALTIME_JITTER'
                ? 'bg-cyan-950 border-cyan-500 text-cyan-300'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-cyan-500/60 hover:text-cyan-300'
            }`}
          >
            〰️ REALTIME BIO-RHYTHM
          </button>
        </div>
      </div>
    </div>
  );
};
