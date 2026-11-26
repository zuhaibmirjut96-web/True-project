import React from 'react';
import { 
  Clock, 
  FastForward, 
  Rewind, 
  Sparkles, 
  Flame, 
  ShieldCheck, 
  Activity, 
  AlertTriangle,
  Compass,
  GitBranch
} from 'lucide-react';
import { MicroFutureInterval } from '../types';
import { hudAudio } from '../utils/audioHud';

interface TimeTravelScrubberProps {
  timeOffset: number; // 0 to 60
  onChangeTimeOffset: (minutes: number) => void;
  baseFriction: number;
  interceptApplied: boolean;
  trajectory: MicroFutureInterval[];
}

export const TimeTravelScrubber: React.FC<TimeTravelScrubberProps> = ({
  timeOffset,
  onChangeTimeOffset,
  baseFriction,
  interceptApplied,
  trajectory,
}) => {
  // Calculate dynamically projected friction at minute T
  // If unintercepted, entropy compounds over time; if intercepted, it plateaus and drops
  const projectedFriction = Math.min(
    100,
    Math.max(
      8,
      interceptApplied
        ? Math.round(baseFriction * (1 - (timeOffset / 60) * 0.42))
        : Math.round(baseFriction + (timeOffset / 60) * (100 - baseFriction) * 0.75)
    )
  );

  // Projected branch probabilities at minute T
  const nominalProb = interceptApplied
    ? Math.min(94, Math.round(55 + (timeOffset / 60) * 35))
    : Math.max(12, Math.round(75 - (timeOffset / 60) * 55));

  const moderateProb = Math.round((100 - nominalProb) * 0.55);
  const criticalProb = 100 - nominalProb - moderateProb;

  // Projected vitals at minute T
  const projectedHR = Math.round(
    interceptApplied
      ? 74 - (timeOffset / 60) * 8
      : 76 + (timeOffset / 60) * 38
  );
  const projectedStress = Math.round(
    interceptApplied
      ? Math.max(15, 45 - (timeOffset / 60) * 22)
      : Math.min(98, 45 + (timeOffset / 60) * 45)
  );

  const quickJumpPresets = [
    { label: 'NOW [T+0m]', minutes: 0, tag: 'PRESENT' },
    { label: '+15m INFLECTION', minutes: 15, tag: 'CRITICAL' },
    { label: '+30m BIFURCATE', minutes: 30, tag: 'PEAK DIVERGENCE' },
    { label: '+45m CASCADE', minutes: 45, tag: 'HIGH UNCERTAINTY' },
    { label: '+60m DEEP HORIZON', minutes: 60, tag: 'BOUNDARY' },
  ];

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    onChangeTimeOffset(val);
    if (val % 5 === 0) {
      hudAudio.playBlip(500 + val * 15, 0.02);
    }
  };

  const getEpochPhase = () => {
    if (timeOffset === 0) return { title: 'T+00m: PRESENT OBSERVED REALITY', color: 'text-cyan-400 border-cyan-500/40 bg-cyan-950/40' };
    if (timeOffset <= 15) return { title: `T+${timeOffset.toString().padStart(2, '0')}m: CRITICAL INFLECTION STAGE`, color: 'text-emerald-400 border-emerald-500/40 bg-emerald-950/40' };
    if (timeOffset <= 30) return { title: `T+${timeOffset.toString().padStart(2, '0')}m: QUANTUM BIFURCATION PEAK`, color: 'text-amber-400 border-amber-500/40 bg-amber-950/40' };
    if (timeOffset <= 45) return { title: `T+${timeOffset.toString().padStart(2, '0')}m: ENTROPIC CASCADE VECTORS`, color: 'text-orange-400 border-orange-500/40 bg-orange-950/40' };
    return { title: `T+${timeOffset.toString().padStart(2, '0')}m: DEEP FUTURE ATTRACTOR HORIZON`, color: 'text-rose-400 border-rose-500/40 bg-rose-950/40' };
  };

  const epoch = getEpochPhase();

  return (
    <section className="bg-slate-950/90 border border-cyan-500/30 rounded-2xl p-4 sm:p-5 shadow-[0_0_20px_rgba(0,243,255,0.08)] relative overflow-hidden holo-scanline">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-cyan-400 animate-pulse" />
          <h3 className="text-sm sm:text-base font-bold font-mono text-slate-100 uppercase tracking-wider">
            Interactive Quantum Time Scrubber (0–60 Min Time Travel)
          </h3>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-500/40">
            CHRONO-WARP
          </span>
        </div>

        {/* Current Scrubbed Epoch Badge */}
        <div className={`px-2.5 py-1 rounded-lg border font-mono text-xs font-bold ${epoch.color}`}>
          {epoch.title}
        </div>
      </div>

      {/* Main Slider Track */}
      <div className="my-4">
        <div className="flex items-center justify-between font-mono text-xs text-slate-400 mb-1.5">
          <span className="flex items-center gap-1 text-cyan-400 font-semibold">
            <Rewind className="w-3.5 h-3.5" />
            T+00m (NOW)
          </span>
          <span className="text-slate-200 font-mono text-xs sm:text-sm">
            SCRUBBING FUTURE: <strong className="text-cyan-300 font-bold">+{timeOffset} MINUTES</strong>
          </span>
          <span className="flex items-center gap-1 text-rose-400 font-semibold">
            T+60m (DEEP HORIZON)
            <FastForward className="w-3.5 h-3.5" />
          </span>
        </div>

        {/* Custom Range Slider */}
        <div className="relative py-2">
          <input
            type="range"
            min="0"
            max="60"
            step="1"
            value={timeOffset}
            onChange={handleSliderChange}
            className="w-full h-3 bg-slate-900 border border-cyan-500/40 rounded-lg appearance-none cursor-pointer accent-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/50 shadow-[0_0_15px_rgba(0,243,255,0.2)]"
          />

          {/* Timeline Minute Tick Marks */}
          <div className="flex justify-between px-1 mt-1.5 text-[10px] font-mono text-slate-500 select-none">
            <span>0m</span>
            <span>+10m</span>
            <span>+20m</span>
            <span>+30m</span>
            <span>+40m</span>
            <span>+50m</span>
            <span>+60m</span>
          </div>
        </div>
      </div>

      {/* Quick Jump Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-4">
        {quickJumpPresets.map((preset) => (
          <button
            key={preset.minutes}
            onClick={() => {
              hudAudio.playFuturisticClick();
              onChangeTimeOffset(preset.minutes);
            }}
            className={`px-2.5 py-1.5 rounded-lg border font-mono text-xs transition flex flex-col items-center justify-center text-center ${
              timeOffset === preset.minutes
                ? 'bg-cyan-950 text-cyan-300 border-cyan-500 shadow-[0_0_10px_rgba(0,243,255,0.3)]'
                : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
            }`}
          >
            <span className="font-bold">{preset.label}</span>
            <span className="text-[9px] text-slate-500">{preset.tag}</span>
          </button>
        ))}
      </div>

      {/* Live Temporal Telemetry & Probability Projection at Scrubbed Minute */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 rounded-xl bg-slate-900/80 border border-slate-800 font-mono text-xs">
        {/* Metric 1: Temporal Friction Index at T */}
        <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800">
          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
            <span className="flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              TEMPORAL FRICTION AT T+{timeOffset}m
            </span>
            <span className="font-bold text-slate-200">{projectedFriction}%</span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                projectedFriction > 70
                  ? 'bg-gradient-to-r from-amber-500 to-rose-500'
                  : projectedFriction > 40
                  ? 'bg-gradient-to-r from-cyan-500 to-amber-500'
                  : 'bg-gradient-to-r from-emerald-500 to-cyan-500'
              }`}
              style={{ width: `${projectedFriction}%` }}
            />
          </div>
          <div className="flex items-center justify-between mt-1 text-[10px] text-slate-500">
            <span>BASELINE: {baseFriction}%</span>
            <span>{interceptApplied ? '🛡️ INTERCEPT STABILIZED' : '⚠️ UNBOUND CASCADE'}</span>
          </div>
        </div>

        {/* Metric 2: Live Branch Probability Shift */}
        <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800">
          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
            <span className="flex items-center gap-1">
              <GitBranch className="w-3.5 h-3.5 text-cyan-400" />
              BRANCH PROBABILITIES AT T+{timeOffset}m
            </span>
          </div>
          <div className="space-y-1 text-[10px]">
            <div className="flex justify-between items-center text-emerald-400">
              <span>ALPHA (EQUILIBRIUM)</span>
              <strong>{nominalProb}%</strong>
            </div>
            <div className="flex justify-between items-center text-amber-400">
              <span>BETA (STRESS SHIFT)</span>
              <strong>{moderateProb}%</strong>
            </div>
            <div className="flex justify-between items-center text-rose-400">
              <span>GAMMA (CASCADE COLLAPSE)</span>
              <strong>{criticalProb}%</strong>
            </div>
          </div>
        </div>

        {/* Metric 3: Projected Vitals at T */}
        <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800">
          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
            <span className="flex items-center gap-1">
              <Activity className="w-3.5 h-3.5 text-rose-400" />
              PROJECTED VITALS LOAD
            </span>
            <span className="text-[10px] text-slate-500">ESTIMATED</span>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-1">
            <div className="bg-slate-900/90 p-1.5 rounded border border-slate-800 text-center">
              <span className="text-[9px] text-slate-400 block">CARDIAC HR</span>
              <span className="text-sm font-bold text-rose-300">{projectedHR} BPM</span>
            </div>
            <div className="bg-slate-900/90 p-1.5 rounded border border-slate-800 text-center">
              <span className="text-[9px] text-slate-400 block">STRESS LOAD</span>
              <span className="text-sm font-bold text-amber-300">{projectedStress}%</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
