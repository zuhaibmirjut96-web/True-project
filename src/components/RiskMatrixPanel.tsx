import React from 'react';
import { RiskVector } from '../types';
import { ShieldAlert, AlertOctagon, CornerDownRight, Compass } from 'lucide-react';

interface RiskMatrixPanelProps {
  riskMatrix: RiskVector[];
}

export const RiskMatrixPanel: React.FC<RiskMatrixPanelProps> = ({ riskMatrix }) => {
  return (
    <section className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 lg:p-5 shadow-lg">
      <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-200">
              [3.0] Risk Vulnerability Matrix
            </h2>
          </div>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Active hazard vectors with quantified severity, likelihood, and inflection windows
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {riskMatrix.map((risk, index) => {
          const severityColor =
            risk.severity >= 8
              ? 'text-red-400 border-red-500/50 bg-red-950/40'
              : risk.severity >= 6
              ? 'text-amber-400 border-amber-500/50 bg-amber-950/40'
              : 'text-yellow-400 border-yellow-500/50 bg-yellow-950/40';

          return (
            <div
              key={risk.id || index}
              className="bg-slate-950/70 border border-slate-800/90 rounded-lg p-3 sm:p-4 hover:border-slate-700 transition"
            >
              {/* Header: Vector ID, Name, Category, Window */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-2">
                  <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-400 font-mono text-[11px] font-bold">
                    {risk.id || `RV-0${index + 1}`}
                  </span>
                  <h3 className="font-mono text-sm font-bold text-slate-100">
                    {risk.name}
                  </h3>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900/80 text-slate-400 border border-slate-800">
                    {risk.category}
                  </span>
                </div>

                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="text-slate-400 flex items-center gap-1">
                    <Compass className="w-3 h-3 text-cyan-400" /> Window:
                  </span>
                  <span className="text-cyan-300 font-semibold">{risk.inflectionWindow}</span>
                </div>
              </div>

              {/* Metrics: Severity (1-10) and Likelihood (%) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3 bg-slate-900/50 p-2 rounded border border-slate-800/60 font-mono text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 block">SEVERITY</span>
                  <span className={`inline-block px-1.5 py-0.5 rounded border text-xs font-bold mt-0.5 ${severityColor}`}>
                    {risk.severity} / 10
                  </span>
                </div>

                <div>
                  <span className="text-[10px] text-slate-400 block">LIKELIHOOD</span>
                  <span className="text-slate-200 font-bold text-xs mt-0.5 block">
                    {risk.likelihoodPct}%
                  </span>
                </div>

                <div className="col-span-2 flex flex-col justify-center">
                  <span className="text-[10px] text-slate-400 block mb-1">PROBABILITY BAR</span>
                  <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className={`h-full transition-all duration-500 ${
                        risk.likelihoodPct > 70 ? 'bg-red-500' : risk.likelihoodPct > 40 ? 'bg-amber-500' : 'bg-cyan-500'
                      }`}
                      style={{ width: `${risk.likelihoodPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Root Cause & Consequence */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-mono">
                <div className="bg-slate-900/30 p-2 rounded border border-slate-800/40">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block mb-0.5">
                    Root Cause:
                  </span>
                  <p className="text-slate-300 leading-relaxed">{risk.rootCause}</p>
                </div>

                <div className="bg-slate-900/30 p-2 rounded border border-slate-800/40">
                  <span className="text-[10px] text-rose-400/90 uppercase tracking-wider block mb-0.5 flex items-center gap-1">
                    <AlertOctagon className="w-3 h-3 text-rose-400" /> Cascade Consequence:
                  </span>
                  <p className="text-slate-300 leading-relaxed">{risk.consequence}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
