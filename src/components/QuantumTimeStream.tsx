import React, { useState, useEffect } from 'react';
import { MicroFutureInterval, DominoOutcome, ButterflyActionPivot, TelemetryState } from '../types';
import { hudAudio } from '../utils/audioHud';
import { 
  GitBranch, 
  Clock, 
  AlertTriangle, 
  Activity, 
  Flame, 
  ShieldCheck, 
  Layers, 
  Timer, 
  CornerDownRight, 
  Sparkles,
  ChevronRight
} from 'lucide-react';

interface QuantumTimeStreamProps {
  trajectory: MicroFutureInterval[];
  dominoOutcomes: DominoOutcome[];
  butterflyPivots: ButterflyActionPivot[];
  telemetry: TelemetryState;
  interceptApplied: boolean;
  onToggleIntercept: () => void;
}

export const QuantumTimeStream: React.FC<QuantumTimeStreamProps> = ({
  trajectory,
  dominoOutcomes,
  butterflyPivots,
  telemetry,
  interceptApplied,
  onToggleIntercept,
}) => {
  const [selectedIntervalIndex, setSelectedIntervalIndex] = useState<number>(0);
  const [activeBranch, setActiveBranch] = useState<'alpha' | 'beta' | 'gamma'>('alpha');
  const [countdownSeconds, setCountdownSeconds] = useState<number>(180);

  // Live 180s countdown timer for Butterfly Effect guidance
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdownSeconds((prev) => (prev > 0 ? prev - 1 : 180));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const activeInterval = trajectory[selectedIntervalIndex] || trajectory[0];

  const formatSeconds = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleSelectInterval = (index: number) => {
    setSelectedIntervalIndex(index);
    hudAudio.playFuturisticClick();
  };

  return (
    <section className="bg-slate-950/90 border border-cyan-500/30 rounded-2xl p-4 sm:p-5 shadow-[0_0_25px_rgba(0,243,255,0.06)] relative overflow-hidden holo-scanline">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <GitBranch className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base sm:text-lg font-bold font-mono text-slate-100 tracking-wider uppercase">
              5-to-60m Quantum Time-Stream & Branching Trees
            </h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-800/80">
              TEMPORAL WAVE ENGINE
            </span>
          </div>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Continuous probability waveform with multi-path branch simulation and immediate friction spikes
          </p>
        </div>

        {/* Branch Switcher Tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900/90 border border-slate-800 text-xs font-mono self-start md:self-auto">
          <button
            onClick={() => {
              setActiveBranch('alpha');
              hudAudio.playFuturisticClick();
            }}
            className={`px-2.5 py-1 rounded-lg transition flex items-center gap-1.5 ${
              activeBranch === 'alpha'
                ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/50 shadow-[0_0_10px_rgba(16,185,129,0.2)]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>BRANCH ALPHA [BEST-CASE]</span>
          </button>
          <button
            onClick={() => {
              setActiveBranch('beta');
              hudAudio.playFuturisticClick();
            }}
            className={`px-2.5 py-1 rounded-lg transition flex items-center gap-1.5 ${
              activeBranch === 'beta'
                ? 'bg-violet-950 text-violet-300 border border-violet-500/50 shadow-[0_0_10px_rgba(157,0,255,0.2)]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-violet-400" />
            <span>BRANCH BETA [MODERATE]</span>
          </button>
          <button
            onClick={() => {
              setActiveBranch('gamma');
              hudAudio.playFuturisticClick();
            }}
            className={`px-2.5 py-1 rounded-lg transition flex items-center gap-1.5 ${
              activeBranch === 'gamma'
                ? 'bg-rose-950 text-rose-300 border border-rose-500/50 shadow-[0_0_10px_rgba(244,63,94,0.2)]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-rose-400" />
            <span>BRANCH GAMMA [HIGH RISK]</span>
          </button>
        </div>
      </div>

      {/* SVG Quantum Probability Wave Visualizer */}
      <div className="py-4">
        <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-cyan-300">
            <Activity className="w-3.5 h-3.5" /> LIVE PROBABILITY OSCILLATION
          </span>
          <span className="text-[10px] text-slate-500">HORIZON: T+5m to T+60m // 3 SIMULATED BRANCHES</span>
        </div>

        <div className="relative w-full h-32 sm:h-36 bg-slate-950/90 rounded-xl border border-slate-800 p-2 overflow-hidden">
          {/* Background Grid Lines */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none opacity-50" />

          {/* Probability Waves SVG */}
          <svg className="w-full h-full" viewBox="0 0 800 120" preserveAspectRatio="none">
            <defs>
              <linearGradient id="gradAlpha" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#00f3ff" stopOpacity="0.8" />
              </linearGradient>
              <linearGradient id="gradBeta" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#9d00ff" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#ffaa00" stopOpacity="0.8" />
              </linearGradient>
              <linearGradient id="gradGamma" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ffaa00" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.8" />
              </linearGradient>
            </defs>

            {/* Branch Gamma (High Risk / Collapse) Curve */}
            <path
              d="M 20 80 Q 200 40 400 30 T 780 15"
              fill="none"
              stroke="url(#gradGamma)"
              strokeWidth={activeBranch === 'gamma' ? 3.5 : 1.5}
              strokeOpacity={activeBranch === 'gamma' ? 1 : 0.3}
              strokeDasharray={activeBranch === 'gamma' ? 'none' : '4,4'}
            />

            {/* Branch Beta (Moderate) Curve */}
            <path
              d="M 20 80 Q 200 65 400 55 T 780 48"
              fill="none"
              stroke="url(#gradBeta)"
              strokeWidth={activeBranch === 'beta' ? 3.5 : 1.5}
              strokeOpacity={activeBranch === 'beta' ? 1 : 0.3}
              strokeDasharray={activeBranch === 'beta' ? 'none' : '4,4'}
            />

            {/* Branch Alpha (Best Case / Intercepted) Curve */}
            <path
              d="M 20 80 Q 200 90 400 98 T 780 105"
              fill="none"
              stroke="url(#gradAlpha)"
              strokeWidth={activeBranch === 'alpha' ? 3.5 : 1.5}
              strokeOpacity={activeBranch === 'alpha' ? 1 : 0.3}
            />

            {/* Time Marker Vertical Guidelines */}
            {[100, 260, 420, 580, 740].map((x, idx) => (
              <g key={idx}>
                <line x1={x} y1="0" x2={x} y2="120" stroke="#1e293b" strokeDasharray="3,3" />
                <circle
                  cx={x}
                  cy={activeBranch === 'alpha' ? 88 + idx * 3 : activeBranch === 'beta' ? 68 - idx * 4 : 45 - idx * 6}
                  r={selectedIntervalIndex === idx ? 6 : 4}
                  fill={selectedIntervalIndex === idx ? '#00f3ff' : '#64748b'}
                  className="transition-all duration-300 cursor-pointer"
                  onClick={() => handleSelectInterval(idx)}
                />
              </g>
            ))}
          </svg>

          {/* Time Labels Overlay */}
          <div className="absolute bottom-1 left-0 right-0 px-4 flex justify-between text-[10px] font-mono text-slate-500 pointer-events-none">
            <span>T+5m</span>
            <span>T+15m</span>
            <span>T+30m</span>
            <span>T+45m</span>
            <span>T+60m</span>
          </div>
        </div>
      </div>

      {/* Horizontal Scrubber Milestone Nodes */}
      <div className="grid grid-cols-5 gap-2 overflow-x-auto pb-2">
        {trajectory.map((interval, idx) => {
          const isSelected = selectedIntervalIndex === idx;
          const conf = interval.modelConfidencePct ?? 85;

          return (
            <button
              key={idx}
              onClick={() => handleSelectInterval(idx)}
              className={`p-2.5 rounded-xl border text-left transition relative flex flex-col justify-between min-w-[130px] sm:min-w-0 ${
                isSelected
                  ? 'bg-cyan-950/60 border-cyan-400 text-slate-100 shadow-[0_0_15px_rgba(0,243,255,0.15)]'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-xs text-cyan-300">{interval.timeMarker}</span>
                <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                  interval.riskLevel === 'CRITICAL' ? 'bg-rose-950 text-rose-300 border border-rose-800' :
                  interval.riskLevel === 'HIGH' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                  'bg-slate-800 text-slate-300'
                }`}>
                  {interval.riskLevel}
                </span>
              </div>

              <div className="my-1.5">
                <div className="text-[10px] text-slate-500 font-mono">PROBABILITY</div>
                <div className="text-base font-bold font-mono text-slate-200">
                  {interval.probabilityPct}%
                </div>
              </div>

              {/* Model Confidence & Friction Spike indicator */}
              <div className="pt-1 border-t border-slate-800/80 flex items-center justify-between text-[9px] font-mono">
                <span className="text-slate-500">CONF:</span>
                <span className={`font-bold ${conf >= 85 ? 'text-cyan-400' : 'text-amber-400'}`}>
                  {conf}%
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Milestone Deep-Dive Card */}
      {activeInterval && (
        <div className="mt-3 p-3.5 rounded-xl bg-slate-900/90 border border-cyan-500/30 font-mono text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-cyan-300">{activeInterval.timeMarker} FORECAST</span>
              <span className="text-slate-500">//</span>
              <span className="text-slate-300">Offset: +{activeInterval.minuteOffset} min</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                <span>Reliability: <strong className="text-cyan-300">{activeInterval.modelConfidencePct ?? 85}%</strong></span>
              </div>
              <div className="flex items-center gap-1 text-slate-400">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>HR: <strong className="text-amber-300">{activeInterval.projectedVitals?.hr || 85} bpm</strong></span>
              </div>
            </div>
          </div>

          <p className="text-slate-200 leading-relaxed bg-slate-950/70 p-2.5 rounded border border-slate-800 mb-2">
            {activeInterval.eventForecast}
          </p>

          {activeInterval.cascadeTriggers && activeInterval.cascadeTriggers.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="text-amber-400 font-bold flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" /> FRICTION TRIGGERS:
              </span>
              {activeInterval.cascadeTriggers.map((t, idx) => (
                <span key={idx} className="px-2 py-0.5 rounded bg-amber-950/60 text-amber-300 border border-amber-800/60">
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Domino Outcome Simulator & Butterfly Effect 180s Countdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4 pt-4 border-t border-slate-800">
        {/* 15-to-60m Domino Outcome Simulator */}
        <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 font-mono">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5 text-xs text-violet-300 font-bold uppercase tracking-wider">
              <Layers className="w-3.5 h-3.5 text-violet-400" />
              <span>Domino Outcome Simulator</span>
            </div>
            <span className="text-[10px] text-slate-500">CASCADING FAILURE CHAIN</span>
          </div>

          <div className="space-y-2">
            {dominoOutcomes.map((d, idx) => (
              <div
                key={idx}
                className="p-2 rounded bg-slate-950/80 border border-slate-800/80 text-xs flex items-start gap-2"
              >
                <div className="w-12 shrink-0 font-bold text-cyan-400 text-[11px] pt-0.5">
                  {d.stage}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-semibold text-slate-200 truncate">{d.label}</span>
                    <span className="text-[10px] font-bold text-amber-400 shrink-0">{d.probabilityPct}% PROB</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">{d.failureCascade}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Butterfly Effect 180-Second Instant Action Guidance */}
        <div className="p-3.5 rounded-xl bg-gradient-to-br from-cyan-950/30 via-slate-900/60 to-violet-950/30 border border-cyan-500/40 font-mono relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5 text-xs text-cyan-300 font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span>Butterfly Effect Guidance</span>
            </div>

            {/* Countdown Badge */}
            <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-bold">
              <Timer className="w-3 h-3 text-cyan-400 animate-spin" style={{ animationDuration: '6s' }} />
              <span>WINDOW: {formatSeconds(countdownSeconds)}</span>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 mb-2.5">
            Execute any of these micro-pivots in the next 180 seconds to decouple negative causality before the 5-min inflection point locks in:
          </p>

          <div className="space-y-2">
            {butterflyPivots.map((pivot) => (
              <div
                key={pivot.id}
                className="p-2 rounded bg-slate-950/90 border border-cyan-800/40 hover:border-cyan-400/60 transition group text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-cyan-300 text-[11px] flex items-center gap-1">
                    <ChevronRight className="w-3 h-3 text-cyan-400 group-hover:translate-x-0.5 transition" />
                    {pivot.title}
                  </span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold">
                    +{pivot.projectedDecouplingPct}% DECOUPLING
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 mt-1 pl-4 leading-relaxed">
                  {pivot.action}
                </p>
              </div>
            ))}
          </div>

          {/* Quick Toggle Intercept Action */}
          <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between">
            <span className="text-[10px] text-slate-500">Apply tactical countermeasures now:</span>
            <button
              onClick={() => {
                hudAudio.playInterceptActive();
                onToggleIntercept();
              }}
              className={`px-3 py-1 rounded text-xs font-bold font-mono transition shadow-sm ${
                interceptApplied
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/60'
                  : 'bg-cyan-600 hover:bg-cyan-500 text-slate-950'
              }`}
            >
              {interceptApplied ? '✓ INTERCEPT ENGAGED' : '⚡ ENGAGE 180s INTERCEPT'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
