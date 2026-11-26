import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  ShieldAlert, 
  ShieldCheck, 
  ChevronUp, 
  ChevronDown, 
  X, 
  Flame, 
  Activity, 
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { CrisisWarning5Min, OmniSenseReport } from '../types';
import { hudAudio } from '../utils/audioHud';

interface MobileQuickInterceptFabProps {
  crisis5Min: CrisisWarning5Min;
  interceptApplied: boolean;
  onToggleIntercept: () => void;
  report: OmniSenseReport;
}

export const MobileQuickInterceptFab: React.FC<MobileQuickInterceptFabProps> = ({
  crisis5Min,
  interceptApplied,
  onToggleIntercept,
  report,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Auto-hide toast after 2.5s
  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => {
      setToastMessage(null);
    }, 2500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const handleFabClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    hudAudio.playInterceptActive();
    onToggleIntercept();

    if (!interceptApplied) {
      setToastMessage('⚡ 5-MIN INTERCEPT PROTOCOL ENGAGED');
    } else {
      setToastMessage('⚠️ INTERCEPT PROTOCOL DISENGAGED');
    }
  };

  const handleToggleExpand = (e: React.MouseEvent) => {
    e.stopPropagation();
    hudAudio.playFuturisticClick();
    setIsExpanded((prev) => !prev);
  };

  const primaryCountermeasure = crisis5Min.countermeasure || 
    report.interceptProtocols[0]?.action || 
    'Execute immediate cognitive reframing & physiological reset';

  const riskReductionPct = report.interceptProtocols[0]?.expectedRiskReductionPct || 35;

  return (
    <div className="absolute bottom-20 right-3.5 z-40 flex flex-col items-end font-mono select-none">
      {/* Toast Notification for Quick Intercept Toggle */}
      {toastMessage && (
        <div className={`mb-2 px-3 py-1.5 rounded-lg border text-[10px] font-bold tracking-wider shadow-lg flex items-center gap-1.5 animate-bounce ${
          interceptApplied
            ? 'bg-emerald-950 text-emerald-300 border-emerald-500/80 shadow-[0_0_15px_rgba(16,185,129,0.4)]'
            : 'bg-rose-950 text-rose-300 border-rose-500/80 shadow-[0_0_15px_rgba(244,63,94,0.4)]'
        }`}>
          {interceptApplied ? (
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          ) : (
            <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
          )}
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Expanded Quick-Access HUD Card */}
      {isExpanded && (
        <div className="mb-2 w-72 p-3 rounded-2xl bg-slate-950/95 border border-cyan-500/40 shadow-[0_0_30px_rgba(0,243,255,0.2)] text-slate-200 backdrop-blur-md animate-in fade-in slide-in-from-bottom-3 duration-200 holo-scanline">
          {/* Header */}
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <div className="flex items-center gap-1.5">
              <Zap className={`w-3.5 h-3.5 ${interceptApplied ? 'text-emerald-400' : 'text-amber-400 animate-pulse'}`} />
              <span className="text-[11px] font-bold tracking-wider text-slate-100">
                5-MIN INTERCEPT QUICK-ACCESS
              </span>
            </div>
            <button
              onClick={handleToggleExpand}
              className="p-1 text-slate-400 hover:text-slate-200 transition"
              title="Close Panel"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 gap-1.5 my-2 text-[10px]">
            <div className="p-1.5 rounded bg-slate-900/90 border border-slate-800">
              <span className="text-slate-400 block">STATUS:</span>
              <strong className={interceptApplied ? 'text-emerald-400' : 'text-rose-400'}>
                {interceptApplied ? '● STABILIZED' : '⚠️ UNBOUND'}
              </strong>
            </div>
            <div className="p-1.5 rounded bg-slate-900/90 border border-slate-800">
              <span className="text-slate-400 block">RISK DELTA:</span>
              <strong className="text-emerald-300">-{riskReductionPct}% CASCADE</strong>
            </div>
          </div>

          {/* Crisis Vector Preview */}
          <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800 text-[10px] text-slate-300 mb-2 leading-relaxed">
            <span className="text-cyan-400 font-bold block mb-0.5 uppercase">
              {crisis5Min.alertType || 'Predicted 5m Vector'}:
            </span>
            {primaryCountermeasure}
          </div>

          {/* Primary Instant Toggle Button */}
          <button
            onClick={handleFabClick}
            className={`w-full py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition shadow-lg ${
              interceptApplied
                ? 'bg-emerald-600 hover:bg-emerald-500 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.4)]'
                : 'bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white shadow-[0_0_20px_rgba(244,63,94,0.5)]'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>{interceptApplied ? 'INTERCEPT ACTIVE (CLICK TO DISENGAGE)' : 'DEPLOY 5-MIN INTERCEPT NOW'}</span>
          </button>
        </div>
      )}

      {/* Floating Action Button (Compact / Collapsed) */}
      <div className="flex items-center gap-1.5">
        {/* Quick Expand Toggle Trigger */}
        <button
          onClick={handleToggleExpand}
          className="w-7 h-7 rounded-full bg-slate-900/90 hover:bg-slate-800 text-slate-400 hover:text-cyan-300 border border-slate-700 flex items-center justify-center transition shadow-md"
          title={isExpanded ? 'Collapse info' : 'Expand intercept details'}
        >
          {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
        </button>

        {/* Main Instant 1-Tap Toggle Pill FAB */}
        <button
          onClick={handleFabClick}
          className={`group relative pl-2.5 pr-3 py-2 rounded-2xl border flex items-center gap-2 transition-all duration-300 shadow-xl cursor-pointer ${
            interceptApplied
              ? 'bg-gradient-to-r from-emerald-950 via-teal-950 to-cyan-950 border-emerald-400/70 text-emerald-200 shadow-[0_0_20px_rgba(16,185,129,0.4)] hover:scale-105'
              : crisis5Min.isTriggered
              ? 'bg-gradient-to-r from-rose-950 via-red-900 to-amber-950 border-rose-500 text-rose-200 shadow-[0_0_25px_rgba(244,63,94,0.6)] animate-pulse hover:scale-105'
              : 'bg-gradient-to-r from-slate-900 via-cyan-950 to-slate-900 border-cyan-500/60 text-cyan-300 shadow-[0_0_15px_rgba(0,243,255,0.3)] hover:scale-105'
          }`}
          title="Instant 1-Tap Toggle: 5-Minute Intercept Protocol (No Dashboard Entry Required)"
        >
          {/* Animated ping ring when crisis is pending and unintercepted */}
          {!interceptApplied && crisis5Min.isTriggered && (
            <span className="absolute -inset-0.5 rounded-2xl border border-rose-400 pointer-events-none animate-ping opacity-75" />
          )}

          {/* Icon indicator */}
          <div className={`p-1.5 rounded-xl ${
            interceptApplied
              ? 'bg-emerald-900/80 text-emerald-300'
              : crisis5Min.isTriggered
              ? 'bg-rose-900/80 text-rose-300'
              : 'bg-cyan-900/80 text-cyan-300'
          }`}>
            {interceptApplied ? (
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            ) : crisis5Min.isTriggered ? (
              <ShieldAlert className="w-4 h-4 text-rose-400 animate-pulse" />
            ) : (
              <Zap className="w-4 h-4 text-cyan-400" />
            )}
          </div>

          {/* Text Labels */}
          <div className="text-left font-mono">
            <div className="text-[10px] uppercase tracking-wider font-bold flex items-center gap-1 leading-none">
              <span>5M INTERCEPT</span>
              <span className={`text-[8px] px-1 py-0.2 rounded font-semibold ${
                interceptApplied
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/50'
                  : crisis5Min.isTriggered
                  ? 'bg-rose-950 text-rose-300 border border-rose-500/50'
                  : 'bg-cyan-950 text-cyan-300 border border-cyan-500/40'
              }`}>
                {interceptApplied ? 'ENGAGED' : crisis5Min.isTriggered ? 'TRIGGER' : 'READY'}
              </span>
            </div>
            <div className="text-[9px] text-slate-400 mt-0.5 leading-none">
              {interceptApplied ? '✓ Countermeasure On' : 'Tap to Instantly Deploy'}
            </div>
          </div>
        </button>
      </div>
    </div>
  );
};
