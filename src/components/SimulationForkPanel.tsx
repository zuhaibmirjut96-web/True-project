import React from 'react';
import { SimulationFork } from '../types';
import { GitFork, AlertCircle, CheckCircle2, TrendingDown, TrendingUp, Shield } from 'lucide-react';

interface SimulationForkPanelProps {
  simulationFork: SimulationFork;
  interceptApplied: boolean;
}

export const SimulationForkPanel: React.FC<SimulationForkPanelProps> = ({
  simulationFork,
  interceptApplied,
}) => {
  const { statusQuo, intercepted } = simulationFork;

  const incidentDelta = statusQuo.incidentProbability - intercepted.incidentProbability;
  const safetyDelta = intercepted.safetyRating - statusQuo.safetyRating;

  return (
    <section className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 lg:p-5 shadow-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2">
            <GitFork className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-200">
              [5.0] Simulation Fork Comparison
            </h2>
          </div>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Divergent branch projections: Unintercepted Status Quo vs. Executed Countermeasure Vector
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs text-emerald-400">
          <span className="px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/50 flex items-center gap-1">
            <TrendingDown className="w-3.5 h-3.5" /> -{incidentDelta}% Risk Divergence
          </span>
          <span className="px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/50 flex items-center gap-1 text-cyan-300">
            <TrendingUp className="w-3.5 h-3.5" /> +{safetyDelta} Safety Delta
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Branch A: Status Quo (Unmitigated) */}
        <div
          className={`rounded-lg border p-3.5 sm:p-4 transition ${
            !interceptApplied
              ? 'bg-slate-950/90 border-red-500/40 shadow-[0_0_12px_rgba(239,68,68,0.1)]'
              : 'bg-slate-950/50 border-slate-800/80 opacity-75'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400" />
              <span className="font-mono text-xs font-bold text-red-300 uppercase tracking-wider">
                Branch Alpha: Status Quo (Unmitigated)
              </span>
            </div>
            {!interceptApplied && (
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-red-950 text-red-400 border border-red-700">
                ACTIVE VIEW
              </span>
            )}
          </div>

          <p className="font-mono text-xs text-slate-300 leading-relaxed mb-4 min-h-[48px]">
            {statusQuo.outcomeSummary}
          </p>

          <div className="space-y-2.5 font-mono text-xs">
            <div>
              <div className="flex justify-between text-slate-400 text-[11px] mb-1">
                <span>INCIDENT / CRISIS PROBABILITY:</span>
                <span className="text-red-400 font-bold">{statusQuo.incidentProbability}%</span>
              </div>
              <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-red-500 transition-all duration-500"
                  style={{ width: `${statusQuo.incidentProbability}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-400 text-[11px] mb-1">
                <span>SAFETY INDEX:</span>
                <span className="text-slate-300 font-bold">{statusQuo.safetyRating}/100</span>
              </div>
              <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-amber-500/80 transition-all duration-500"
                  style={{ width: `${statusQuo.safetyRating}%` }}
                />
              </div>
            </div>

            {/* Model Confidence Score Indicator based on input data variability */}
            <div className="pt-0.5">
              <div className="flex justify-between text-slate-400 text-[11px] mb-1">
                <span className="flex items-center gap-1">
                  <Shield className="w-3 h-3 text-cyan-400" />
                  <span>OMNI-SENSE MODEL CONFIDENCE:</span>
                </span>
                <span className={`font-bold ${(statusQuo.modelConfidencePct ?? 84) >= 85 ? 'text-cyan-300' : 'text-amber-300'}`}>
                  {statusQuo.modelConfidencePct ?? 84}%
                </span>
              </div>
              <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-cyan-500/70 transition-all duration-500"
                  style={{ width: `${statusQuo.modelConfidencePct ?? 84}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-slate-500 mt-0.5 font-mono">
                <span>Input Data Variance Impact</span>
                <span>{(statusQuo.modelConfidencePct ?? 84) >= 85 ? 'HIGH RELIABILITY' : 'MODERATE DRIFT'}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-slate-400">
              <div className="bg-slate-900/60 p-2 rounded border border-slate-800/80">
                <span>STRESS PEAK:</span>
                <span className="font-bold text-red-400 ml-1.5">{statusQuo.stressPeak}%</span>
              </div>
              <div className="bg-slate-900/60 p-2 rounded border border-slate-800/80">
                <span>FATIGUE SPIKE:</span>
                <span className="font-bold text-purple-400 ml-1.5">{statusQuo.cognitiveDrain}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Branch B: Intercepted Vector */}
        <div
          className={`rounded-lg border p-3.5 sm:p-4 transition ${
            interceptApplied
              ? 'bg-slate-950/90 border-emerald-500/60 shadow-[0_0_12px_rgba(16,185,129,0.15)]'
              : 'bg-slate-950/50 border-slate-800/80'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span className="font-mono text-xs font-bold text-emerald-300 uppercase tracking-wider">
                Branch Beta: Intercepted Vector
              </span>
            </div>
            {interceptApplied && (
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-600">
                DEPLOYED
              </span>
            )}
          </div>

          <p className="font-mono text-xs text-slate-300 leading-relaxed mb-4 min-h-[48px]">
            {intercepted.outcomeSummary}
          </p>

          <div className="space-y-2.5 font-mono text-xs">
            <div>
              <div className="flex justify-between text-slate-400 text-[11px] mb-1">
                <span>INCIDENT / CRISIS PROBABILITY:</span>
                <span className="text-emerald-400 font-bold">{intercepted.incidentProbability}%</span>
              </div>
              <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-emerald-500 transition-all duration-500"
                  style={{ width: `${intercepted.incidentProbability}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-400 text-[11px] mb-1">
                <span>SAFETY INDEX:</span>
                <span className="text-emerald-300 font-bold">{intercepted.safetyRating}/100</span>
              </div>
              <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-emerald-500 transition-all duration-500"
                  style={{ width: `${intercepted.safetyRating}%` }}
                />
              </div>
            </div>

            {/* Model Confidence Score Indicator based on input data variability */}
            <div className="pt-0.5">
              <div className="flex justify-between text-slate-400 text-[11px] mb-1">
                <span className="flex items-center gap-1">
                  <Shield className="w-3 h-3 text-cyan-400" />
                  <span>OMNI-SENSE MODEL CONFIDENCE:</span>
                </span>
                <span className="text-cyan-300 font-bold">
                  {intercepted.modelConfidencePct ?? 92}%
                </span>
              </div>
              <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-cyan-400 transition-all duration-500"
                  style={{ width: `${intercepted.modelConfidencePct ?? 92}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-slate-500 mt-0.5 font-mono">
                <span>Stabilized Horizon Trajectory</span>
                <span className="text-emerald-400 font-semibold">HIGH RELIABILITY</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-slate-400">
              <div className="bg-slate-900/60 p-2 rounded border border-slate-800/80">
                <span>STRESS PEAK:</span>
                <span className="font-bold text-emerald-400 ml-1.5">{intercepted.stressPeak}%</span>
              </div>
              <div className="bg-slate-900/60 p-2 rounded border border-slate-800/80">
                <span>FATIGUE DRAIN:</span>
                <span className="font-bold text-cyan-300 ml-1.5">{intercepted.cognitiveDrain}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
