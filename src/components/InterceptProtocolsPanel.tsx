import React from 'react';
import { InterceptProtocol } from '../types';
import { ShieldCheck, MessageSquare, Activity, CheckCircle, ArrowUpRight } from 'lucide-react';
import { hudAudio } from '../utils/audioHud';

interface InterceptProtocolsPanelProps {
  interceptProtocols: InterceptProtocol[];
  interceptApplied: boolean;
  onToggleIntercept: () => void;
}

export const InterceptProtocolsPanel: React.FC<InterceptProtocolsPanelProps> = ({
  interceptProtocols,
  interceptApplied,
  onToggleIntercept,
}) => {
  return (
    <section className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 lg:p-5 shadow-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-200">
              [4.0] Intercept Protocols (Actionable Countermeasures)
            </h2>
          </div>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Micro-behavioral, verbal, and spatial actions designed to avert projected crisis trajectories
          </p>
        </div>

        <button
          onClick={() => {
            onToggleIntercept();
            if (!interceptApplied) {
              hudAudio.playInterceptActive();
            } else {
              hudAudio.playBlip(650, 0.04);
            }
          }}
          className={`px-3 py-1.5 rounded-lg border font-mono text-xs font-semibold transition flex items-center gap-2 ${
            interceptApplied
              ? 'bg-emerald-950/90 border-emerald-500 text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.25)]'
              : 'bg-slate-800 border-slate-700 text-slate-300 hover:border-emerald-500/60 hover:text-emerald-300'
          }`}
        >
          {interceptApplied ? (
            <>
              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>INTERCEPTS DEPLOYED</span>
            </>
          ) : (
            <>
              <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />
              <span>DEPLOY IN SIMULATOR</span>
            </>
          )}
        </button>
      </div>

      <div className="space-y-3.5">
        {interceptProtocols.map((protocol, index) => {
          const isImmediate = protocol.priority.includes('IMMEDIATE');
          const isPivot = protocol.priority.includes('PIVOT');

          const priorityBadgeClass = isImmediate
            ? 'bg-emerald-950/80 border-emerald-500/60 text-emerald-300'
            : isPivot
            ? 'bg-cyan-950/80 border-cyan-500/60 text-cyan-300'
            : 'bg-blue-950/80 border-blue-500/60 text-blue-300';

          return (
            <div
              key={index}
              className={`bg-slate-950/70 border rounded-lg p-3.5 sm:p-4 transition ${
                interceptApplied
                  ? 'border-emerald-500/40 bg-emerald-950/10 shadow-[inset_0_0_12px_rgba(16,185,129,0.03)]'
                  : 'border-slate-800/90 hover:border-slate-700'
              }`}
            >
              {/* Header: Priority & Action */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-2 py-0.5 rounded border text-[11px] font-mono font-bold ${priorityBadgeClass}`}>
                    {protocol.priority}
                  </span>
                  <h3 className="font-mono text-sm font-bold text-slate-100">
                    {protocol.action}
                  </h3>
                </div>

                <div className="flex items-center gap-2 font-mono text-xs text-emerald-400">
                  <span className="text-slate-400 text-[11px]">RISK REDUCTION:</span>
                  <span className="font-bold px-1.5 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/50">
                    -{protocol.expectedRiskReductionPct}%
                  </span>
                </div>
              </div>

              {/* Exact Phrasing or Micro-Motion Directive */}
              <div className="mb-2.5 bg-slate-900/60 border border-slate-800/80 rounded-lg p-3">
                <div className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5" /> Exact Phonics / Micro-Movement Directives
                </div>
                <p className="text-xs sm:text-sm text-slate-200 font-mono italic leading-relaxed">
                  "{protocol.phrasingOrMicroMotion}"
                </p>
              </div>

              {/* Physiological Impact */}
              <div className="flex items-start gap-1.5 text-xs font-mono text-slate-400 bg-slate-900/30 p-2 rounded border border-slate-800/40">
                <Activity className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-300 font-normal">Physiological & Dynamics Impact: </strong>
                  {protocol.physiologicalImpact}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
