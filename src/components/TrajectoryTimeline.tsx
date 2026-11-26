import React, { useState } from 'react';
import { MicroFutureInterval } from '../types';
import { Clock, AlertTriangle, ArrowRight, Activity, Zap, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, Minus, ShieldCheck } from 'lucide-react';
import { hudAudio } from '../utils/audioHud';

interface TrajectoryTimelineProps {
  trajectory: MicroFutureInterval[];
  interceptApplied: boolean;
}

export const TrajectoryTimeline: React.FC<TrajectoryTimelineProps> = ({
  trajectory,
  interceptApplied,
}) => {
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const activeInterval = trajectory[selectedIdx] || trajectory[0];

  const activePrevProb = selectedIdx > 0 ? trajectory[selectedIdx - 1].probabilityPct : null;
  const activeDelta = activePrevProb !== null ? activeInterval.probabilityPct - activePrevProb : null;

  const netShift = trajectory.length > 1
    ? trajectory[trajectory.length - 1].probabilityPct - trajectory[0].probabilityPct
    : 0;

  const getRiskBadge = (level: string) => {
    switch (level) {
      case 'CRITICAL':
        return 'bg-red-950/80 border-red-500/60 text-red-400';
      case 'HIGH':
        return 'bg-amber-950/80 border-amber-500/60 text-amber-300';
      case 'ELEVATED':
        return 'bg-yellow-950/80 border-yellow-500/50 text-yellow-300';
      default:
        return 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300';
    }
  };

  return (
    <section className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 lg:p-5 shadow-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-200">
              [2.0] 5–60 Minute Probability Trajectory
            </h2>
          </div>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Temporal cascade modeling across 5 key inflection intervals
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Net shift momentum badge */}
          <div
            className={`flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded border ${
              netShift > 0
                ? 'bg-cyan-950/80 border-cyan-500/50 text-cyan-300'
                : netShift < 0
                ? 'bg-amber-950/80 border-amber-500/50 text-amber-300'
                : 'bg-slate-800 border-slate-700 text-slate-300'
            }`}
          >
            <span className="text-slate-400">NET 60m MOMENTUM:</span>
            {netShift > 0 ? (
              <span className="flex items-center gap-0.5 font-bold text-cyan-300">
                <ArrowUpRight className="w-3 h-3 text-cyan-400" /> +{netShift}%
              </span>
            ) : netShift < 0 ? (
              <span className="flex items-center gap-0.5 font-bold text-amber-300">
                <ArrowDownRight className="w-3 h-3 text-amber-400" /> {netShift}%
              </span>
            ) : (
              <span className="flex items-center gap-0.5 font-bold text-slate-400">
                <Minus className="w-3 h-3" /> 0%
              </span>
            )}
          </div>

          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
            {interceptApplied ? 'VECTOR: INTERCEPTED' : 'VECTOR: STATUS QUO'}
          </span>
        </div>
      </div>

      {/* Timeline Steps / Scrubber */}
      <div className="grid grid-cols-5 gap-1.5 sm:gap-2 mb-5">
        {trajectory.map((item, idx) => {
          const isSelected = selectedIdx === idx;
          const badgeClass = getRiskBadge(item.riskLevel);
          const prevProb = idx > 0 ? trajectory[idx - 1].probabilityPct : null;
          const probDelta = prevProb !== null ? item.probabilityPct - prevProb : null;

          return (
            <button
              key={item.timeMarker}
              onClick={() => {
                setSelectedIdx(idx);
                hudAudio.playBlip(700 + idx * 80, 0.04);
              }}
              className={`flex flex-col p-2 rounded-lg border text-left transition-all relative overflow-hidden ${
                isSelected
                  ? 'bg-slate-800 border-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.2)]'
                  : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
              }`}
            >
              {isSelected && (
                <span className="absolute top-0 left-0 right-0 h-1 bg-cyan-400" />
              )}
              <div className="flex items-center justify-between gap-1 mb-1">
                <span className="font-mono text-xs sm:text-sm font-bold text-slate-200">
                  {item.timeMarker}
                </span>
                <span className={`text-[9px] font-mono px-1 py-0.2 rounded border ${badgeClass}`}>
                  {item.riskLevel.slice(0, 4)}
                </span>
              </div>

              {/* Probability with Trend Indicator */}
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>PROB:</span>
                <div className="flex items-center gap-1">
                  <span className="text-cyan-300 font-semibold">{item.probabilityPct}%</span>
                  {probDelta !== null && probDelta !== 0 ? (
                    probDelta > 0 ? (
                      <span
                        className="inline-flex items-center text-emerald-400 font-bold"
                        title={`Upward shift (+${probDelta}%)`}
                      >
                        <ArrowUpRight className="w-3 h-3 stroke-[2.5]" />
                      </span>
                    ) : (
                      <span
                        className="inline-flex items-center text-rose-400 font-bold"
                        title={`Downward shift (${probDelta}%)`}
                      >
                        <ArrowDownRight className="w-3 h-3 stroke-[2.5]" />
                      </span>
                    )
                  ) : (
                    <span
                      className="inline-flex items-center text-slate-600 font-bold"
                      title={idx === 0 ? 'Baseline anchor' : 'Neutral shift (0%)'}
                    >
                      <Minus className="w-2.5 h-2.5" />
                    </span>
                  )}
                </div>
              </div>

              {/* Mini vital spark indicator & model confidence */}
              <div className="mt-1.5 pt-1 border-t border-slate-800/60 text-[10px] font-mono text-slate-400 flex items-center justify-between">
                <span>HR: {item.projectedVitals?.hr || '--'}</span>
                <span
                  className={`font-semibold flex items-center gap-0.5 ${
                    (item.modelConfidencePct ?? 85) >= 85
                      ? 'text-cyan-300'
                      : (item.modelConfidencePct ?? 85) >= 70
                      ? 'text-amber-300'
                      : 'text-rose-400'
                  }`}
                  title="Omni-Sense Model Confidence based on input data variability"
                >
                  <span className="text-[9px] text-slate-500">CONF:</span>
                  {item.modelConfidencePct ?? 85}%
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Deep-Dive Card for Active Interval */}
      {activeInterval && (
        <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-3.5 sm:p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-800/60">
            <div className="flex items-center gap-2">
              <span className="text-base font-mono font-bold text-cyan-300">
                {activeInterval.timeMarker} Horizon Deep-Scan
              </span>
              <span className="text-xs font-mono text-slate-400">
                ({activeInterval.minuteOffset} Minutes Out)
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs font-mono">
              {/* Event Probability */}
              <div className="flex items-center gap-1.5 text-slate-400">
                <span>Event Probability:</span>
                <strong className="text-cyan-300">{activeInterval.probabilityPct}%</strong>
                {activeDelta !== null && (
                  <span
                    className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded border text-[10px] font-bold ${
                      activeDelta > 0
                        ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/50'
                        : activeDelta < 0
                        ? 'bg-rose-950/80 text-rose-300 border-rose-500/50'
                        : 'bg-slate-900 text-slate-400 border-slate-700'
                    }`}
                  >
                    {activeDelta > 0 ? (
                      <>
                        <ArrowUpRight className="w-3 h-3 text-emerald-400" />
                        <span>+{activeDelta}%</span>
                      </>
                    ) : activeDelta < 0 ? (
                      <>
                        <ArrowDownRight className="w-3 h-3 text-rose-400" />
                        <span>{activeDelta}%</span>
                      </>
                    ) : (
                      <>
                        <Minus className="w-2.5 h-2.5" />
                        <span>0%</span>
                      </>
                    )}
                  </span>
                )}
              </div>

              {/* Model Confidence Score Indicator (Percentage) */}
              <div
                className="flex items-center gap-1.5 px-2 py-0.5 rounded border bg-slate-900/90 border-cyan-500/30 text-slate-300"
                title="Omni-Sense model reliability score derived from input data variability and horizon projection distance"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                <span className="text-[11px] text-slate-400">MODEL CONFIDENCE:</span>
                <span
                  className={`font-bold ${
                    (activeInterval.modelConfidencePct ?? 85) >= 85
                      ? 'text-cyan-300'
                      : (activeInterval.modelConfidencePct ?? 85) >= 70
                      ? 'text-amber-300'
                      : 'text-rose-400'
                  }`}
                >
                  {activeInterval.modelConfidencePct ?? 85}%
                </span>
                <span className="text-[9px] px-1 py-0.2 rounded bg-slate-800 text-slate-400 border border-slate-700">
                  {(activeInterval.modelConfidencePct ?? 85) >= 88
                    ? 'HIGH'
                    : (activeInterval.modelConfidencePct ?? 85) >= 75
                    ? 'MOD'
                    : 'LOW REL'}
                </span>
              </div>

              <span className={`px-2 py-0.5 rounded border text-[11px] font-bold ${getRiskBadge(activeInterval.riskLevel)}`}>
                {activeInterval.riskLevel} THREAT
              </span>
            </div>
          </div>

          {/* Micro-Event Narrative */}
          <div className="mb-3.5">
            <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-cyan-400" /> Micro-Future Forecast
              </span>
              <span className="text-[10px] text-slate-400">
                Reliability: <strong className="text-cyan-400">{activeInterval.modelConfidencePct ?? 85}%</strong> (calibrated to input telemetry variability)
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-200 font-mono leading-relaxed bg-slate-900/60 p-2.5 rounded border border-slate-800/80">
              {activeInterval.eventForecast}
            </p>
          </div>

          {/* Projected Vitals & Cascade Triggers Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {/* Projected Vitals */}
            <div className="bg-slate-900/50 p-2.5 rounded border border-slate-800/70">
              <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-rose-400" /> Projected Vitals at {activeInterval.timeMarker}
              </div>
              <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs">
                <div className="bg-slate-950 p-1.5 rounded border border-slate-800">
                  <div className="text-[10px] text-slate-400">HEART RATE</div>
                  <div className="text-sm font-bold text-rose-400 mt-0.5">
                    {activeInterval.projectedVitals?.hr || '--'} <span className="text-[9px] font-normal">BPM</span>
                  </div>
                </div>
                <div className="bg-slate-950 p-1.5 rounded border border-slate-800">
                  <div className="text-[10px] text-slate-400">STRESS</div>
                  <div className="text-sm font-bold text-amber-400 mt-0.5">
                    {activeInterval.projectedVitals?.stress || '--'}<span className="text-[9px] font-normal">%</span>
                  </div>
                </div>
                <div className="bg-slate-950 p-1.5 rounded border border-slate-800">
                  <div className="text-[10px] text-slate-400">FATIGUE</div>
                  <div className="text-sm font-bold text-purple-300 mt-0.5">
                    {activeInterval.projectedVitals?.fatigue || '--'}<span className="text-[9px] font-normal">%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Cascade Triggers */}
            <div className="bg-slate-900/50 p-2.5 rounded border border-slate-800/70">
              <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> Cascade Inflection Triggers
              </div>
              <ul className="space-y-1.5">
                {activeInterval.cascadeTriggers.map((trigger, tIdx) => (
                  <li key={tIdx} className="flex items-start gap-1.5 text-xs font-mono text-slate-300">
                    <ArrowRight className="w-3 h-3 text-cyan-400 mt-0.5 shrink-0" />
                    <span>{trigger}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
