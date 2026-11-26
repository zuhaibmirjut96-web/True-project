import React, { useState } from 'react';
import { TelemetryState } from '../types';
import { DecisionBranchNode, TelemetryPresetType, getQuickTelemetryOverride } from '../utils/quantumEngine';
import { hudAudio } from '../utils/audioHud';
import { triggerHaptic } from '../utils/haptics';
import { GitBranch, ShieldCheck, AlertTriangle, Flame, Zap, Heart, Brain, Wind } from 'lucide-react';

interface BranchingDecisionTreePanelProps {
  decisionTree: DecisionBranchNode[];
  telemetry: TelemetryState;
  onApplyPreset: (newTelemetry: TelemetryState) => void;
  interceptApplied: boolean;
}

export const BranchingDecisionTreePanel: React.FC<BranchingDecisionTreePanelProps> = ({
  decisionTree,
  telemetry,
  onApplyPreset,
  interceptApplied,
}) => {
  const [selectedHorizon, setSelectedHorizon] = useState<'T+15m' | 'T+30m' | 'T+45m' | 'T+60m'>('T+15m');

  const currentNode = decisionTree.find((n) => n.timeHorizon === selectedHorizon) || decisionTree[0];

  const handlePresetClick = (type: TelemetryPresetType) => {
    hudAudio.playFuturisticClick();
    triggerHaptic(type === 'ADRENALINE_SPIKE' ? 'heavy' : type === 'VAGAL_CALMING' ? 'light' : 'medium');
    const updated = getQuickTelemetryOverride(type, telemetry);
    onApplyPreset(updated);
  };

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-cyan-500/40 shadow-[0_0_25px_rgba(0,243,255,0.08)] flex flex-col gap-4 font-mono select-none holo-scanline">
      {/* Top Header & Pre-built Telemetry Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-3 border-b border-slate-800 gap-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-cyan-950 border border-cyan-500/50 text-cyan-300 shadow-[0_0_12px_rgba(0,243,255,0.25)]">
            <GitBranch className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold tracking-wider text-slate-100 uppercase">
                15–60M Branching Decision Matrix
              </h3>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-300 border border-cyan-700/60">
                PROBABILITY TREE
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              3-tier diverging futures: Best Case, Inertial Drift & Domino Cascade
            </p>
          </div>
        </div>

        {/* Manual Telemetry Override Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider mr-1">SIMULATE:</span>
          <button
            onClick={() => handlePresetClick('ADRENALINE_SPIKE')}
            className="px-2.5 py-1.5 rounded-lg bg-rose-950/80 hover:bg-rose-900 border border-rose-500/50 hover:border-rose-400 text-rose-200 text-xs font-semibold flex items-center gap-1.5 transition active:scale-95 shadow-sm"
            title="Instant Adrenaline Surge: HR 138, Stress 88%, Severe Tension"
          >
            <Zap className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
            <span>Adrenaline Spike</span>
          </button>

          <button
            onClick={() => handlePresetClick('VAGAL_CALMING')}
            className="px-2.5 py-1.5 rounded-lg bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/50 hover:border-emerald-400 text-emerald-200 text-xs font-semibold flex items-center gap-1.5 transition active:scale-95 shadow-sm"
            title="Instant Vagal Tone: HR 62, Stress 16%, Parasympathetic Anchor"
          >
            <Wind className="w-3.5 h-3.5 text-emerald-400" />
            <span>Vagal Calming</span>
          </button>

          <button
            onClick={() => handlePresetClick('COGNITIVE_DRAIN')}
            className="px-2.5 py-1.5 rounded-lg bg-amber-950/80 hover:bg-amber-900 border border-amber-500/50 hover:border-amber-400 text-amber-200 text-xs font-semibold flex items-center gap-1.5 transition active:scale-95 shadow-sm"
            title="Instant Cognitive Drain: Fatigue 96%, Battery 14%"
          >
            <Brain className="w-3.5 h-3.5 text-amber-400" />
            <span>Cognitive Drain</span>
          </button>
        </div>
      </div>

      {/* Horizon Node Switcher */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        {(['T+15m', 'T+30m', 'T+45m', 'T+60m'] as const).map((h) => {
          const isActive = selectedHorizon === h;
          return (
            <button
              key={h}
              onClick={() => {
                hudAudio.playFuturisticClick();
                triggerHaptic('selection');
                setSelectedHorizon(h);
              }}
              className={`px-3 py-1.5 rounded-xl border font-bold transition flex items-center gap-1.5 shrink-0 ${
                isActive
                  ? 'bg-cyan-950 text-cyan-300 border-cyan-400 shadow-[0_0_15px_rgba(0,243,255,0.25)]'
                  : 'bg-slate-950/70 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>HORIZON: {h}</span>
            </button>
          );
        })}
      </div>

      {/* 3-Tier Diverging Probability Branches */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Tier 1: Optimal Pivot (Best Case) */}
        <div className="p-3.5 rounded-xl bg-gradient-to-b from-emerald-950/40 to-slate-950 border border-emerald-500/40 flex flex-col justify-between gap-2 shadow-sm">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="flex items-center gap-1.5 text-emerald-400 font-bold text-xs uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" />
                <span>Best Case (Optimal Pivot)</span>
              </span>
              <span className="px-2 py-0.5 rounded-md bg-emerald-950 text-emerald-300 border border-emerald-500/50 text-xs font-bold">
                {currentNode.bestCase.probabilityPct}% PROB
              </span>
            </div>
            <h4 className="text-xs font-bold text-slate-100 mb-1">
              {currentNode.bestCase.label}
            </h4>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              {currentNode.bestCase.description}
            </p>
          </div>
          <div className="pt-2 border-t border-emerald-950/60 text-[10px] text-emerald-300/90 font-mono">
            <strong>Target Biometrics:</strong> {currentNode.bestCase.biometricProjection}
          </div>
        </div>

        {/* Tier 2: Inertial Drift (Moderate Risk) */}
        <div className="p-3.5 rounded-xl bg-gradient-to-b from-amber-950/40 to-slate-950 border border-amber-500/40 flex flex-col justify-between gap-2 shadow-sm">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="flex items-center gap-1.5 text-amber-400 font-bold text-xs uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4" />
                <span>Moderate Risk (Inertial Drift)</span>
              </span>
              <span className="px-2 py-0.5 rounded-md bg-amber-950 text-amber-300 border border-amber-500/50 text-xs font-bold">
                {currentNode.moderateRisk.probabilityPct}% PROB
              </span>
            </div>
            <h4 className="text-xs font-bold text-slate-100 mb-1">
              {currentNode.moderateRisk.label}
            </h4>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              {currentNode.moderateRisk.description}
            </p>
          </div>
          <div className="pt-2 border-t border-amber-950/60 text-[10px] text-amber-300/90 font-mono">
            <strong>Projected Drift:</strong> {currentNode.moderateRisk.biometricProjection}
          </div>
        </div>

        {/* Tier 3: Critical Domino Cascade (High Risk) */}
        <div className="p-3.5 rounded-xl bg-gradient-to-b from-rose-950/40 to-slate-950 border border-rose-500/40 flex flex-col justify-between gap-2 shadow-sm">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="flex items-center gap-1.5 text-rose-400 font-bold text-xs uppercase tracking-wider">
                <Flame className="w-4 h-4" />
                <span>Critical (Domino Cascade)</span>
              </span>
              <span className="px-2 py-0.5 rounded-md bg-rose-950 text-rose-300 border border-rose-500/50 text-xs font-bold">
                {currentNode.highRisk.probabilityPct}% PROB
              </span>
            </div>
            <h4 className="text-xs font-bold text-slate-100 mb-1">
              {currentNode.highRisk.label}
            </h4>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              {currentNode.highRisk.description}
            </p>
          </div>
          <div className="pt-2 border-t border-rose-950/60 text-[10px] text-rose-300/90 font-mono">
            <strong>Critical Surge:</strong> {currentNode.highRisk.biometricProjection}
          </div>
        </div>
      </div>
    </div>
  );
};
