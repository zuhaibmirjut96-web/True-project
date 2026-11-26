import React, { useState } from 'react';
import { TelemetryState, OmniSenseReport, RealityFrictionMetrics, CrisisWarning5Min, MicroFutureInterval } from '../types';
import { QuantumHoloOrb } from './QuantumHoloOrb';
import { MobileQuickInterceptFab } from './MobileQuickInterceptFab';
import { hudAudio } from '../utils/audioHud';
import { voiceAi } from '../utils/voiceAi';
import { 
  Mic, 
  MicOff, 
  Zap, 
  Flame, 
  ShieldAlert, 
  Activity, 
  Sparkles, 
  ChevronLeft, 
  ChevronRight, 
  Volume2, 
  CornerDownRight,
  Battery,
  Wifi
} from 'lucide-react';

interface MobilePhoneViewProps {
  telemetry: TelemetryState;
  report: OmniSenseReport;
  friction: RealityFrictionMetrics;
  crisis5Min: CrisisWarning5Min;
  interceptApplied: boolean;
  onToggleIntercept: () => void;
  onVoiceTrigger: () => void;
  onReturnToDesktop: () => void;
  onRunSimulation: () => void;
  onUpdateScenario: (text: string) => void;
}

export const MobilePhoneView: React.FC<MobilePhoneViewProps> = ({
  telemetry,
  report,
  friction,
  crisis5Min,
  interceptApplied,
  onToggleIntercept,
  onVoiceTrigger,
  onReturnToDesktop,
  onRunSimulation,
  onUpdateScenario,
}) => {
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [isDictating, setIsDictating] = useState(false);
  const [transcript, setTranscript] = useState('');

  const currentInterval = report.trajectory[activeCardIndex] || report.trajectory[0];

  const handleNextCard = () => {
    hudAudio.playFuturisticClick();
    setActiveCardIndex((prev) => (prev < report.trajectory.length - 1 ? prev + 1 : 0));
  };

  const handlePrevCard = () => {
    hudAudio.playFuturisticClick();
    setActiveCardIndex((prev) => (prev > 0 ? prev - 1 : report.trajectory.length - 1));
  };

  const handleVoiceBarClick = () => {
    hudAudio.playVoiceActivation();
    if (isDictating) {
      voiceAi.stopSpeechRecognition();
      setIsDictating(false);
    } else {
      setIsDictating(true);
      voiceAi.startSpeechRecognition(
        (text, isFinal) => {
          setTranscript(text);
          if (isFinal) {
            setIsDictating(false);
            onUpdateScenario(text);
            voiceAi.speakTacticalBriefing(
              `Scenario logged. Threat calculated at ${report.telemetryScan.environmentalThreatTier}. Calculating 5-minute intercept.`
            );
          }
        },
        (err) => {
          console.warn('Mobile mic err:', err);
          setIsDictating(false);
        },
        () => setIsDictating(false),
        false
      );
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-120px)] p-2 sm:p-4">
      {/* Device Mode Switch Reminder */}
      <div className="mb-3 text-center">
        <span className="text-xs font-mono text-slate-400">MOBILE VIEW // 9:16 VERTICAL STACK</span>
        <button
          onClick={onReturnToDesktop}
          className="ml-3 text-xs text-cyan-400 underline hover:text-cyan-300 font-mono"
        >
          Exit to Console
        </button>
      </div>

      {/* Phone Hardware Shell Bezel */}
      <div className="relative w-full max-w-[400px] h-[820px] rounded-[50px] bg-slate-900 border-[6px] border-slate-700 shadow-[0_0_60px_rgba(0,0,0,0.8),0_0_20px_rgba(0,243,255,0.1)] flex flex-col overflow-hidden">
        {/* Dynamic Island / Camera Notch */}
        <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-28 h-5 rounded-full bg-black z-30 flex items-center justify-between px-3">
          <div className="w-2 h-2 rounded-full bg-cyan-950 border border-cyan-800" />
          <div className="w-1.5 h-1.5 rounded-full bg-slate-800" />
        </div>

        {/* Status Bar */}
        <div className="w-full pt-3 px-6 pb-2 flex items-center justify-between text-[11px] font-mono text-slate-400 z-20 select-none">
          <span className="font-bold text-slate-200">09:41</span>
          <div className="flex items-center gap-1.5">
            <Wifi className="w-3 h-3 text-slate-400" />
            <span className="text-[10px] text-emerald-400 font-semibold">{telemetry.deviceBattery}%</span>
            <Battery className="w-3.5 h-3.5 text-emerald-400" />
          </div>
        </div>

        {/* Screen Content (Scrollable Stack) */}
        <div className="flex-1 overflow-y-auto px-4 pb-24 pt-2 space-y-3 font-mono holo-scanline">
          {/* Mobile Top Header */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div>
              <div className="text-xs font-bold text-cyan-300 tracking-wider">OMNI-SENSE MOBILE</div>
              <div className="text-[10px] text-slate-500">QUANTUM HUD MICRO-CONSOLE</div>
            </div>
            <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${
              report.telemetryScan.environmentalThreatTier === 'CRITICAL' ? 'bg-rose-950 text-rose-300 border-rose-600' :
              report.telemetryScan.environmentalThreatTier === 'HIGH' ? 'bg-amber-950 text-amber-300 border-amber-600' :
              'bg-cyan-950 text-cyan-300 border-cyan-600'
            }`}>
              {report.telemetryScan.environmentalThreatTier}
            </span>
          </div>

          {/* Hologram Orb Compact */}
          <div className="w-full flex justify-center">
            <div className="w-full scale-95 origin-top">
              <QuantumHoloOrb
                friction={friction}
                threatTier={report.telemetryScan.environmentalThreatTier}
                isVoiceActive={isDictating}
                onCommunicateWithOracle={onVoiceTrigger}
              />
            </div>
          </div>

          {/* 5-Min Crisis Intercept Alert Banner */}
          {crisis5Min.isTriggered && (
            <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/60 text-xs">
              <div className="flex items-center justify-between text-rose-300 font-bold mb-1">
                <span className="flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
                  <span>5-MIN CRISIS ALERT</span>
                </span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-rose-900 border border-rose-700">
                  {crisis5Min.urgencyLevel}
                </span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed mb-2">
                {crisis5Min.countermeasure}
              </p>
              <button
                onClick={() => {
                  hudAudio.playInterceptActive();
                  onToggleIntercept();
                }}
                className="w-full py-1 rounded bg-rose-600 hover:bg-rose-500 text-slate-950 font-bold text-[11px] flex items-center justify-center gap-1"
              >
                <Zap className="w-3 h-3" />
                <span>{interceptApplied ? 'COUNTERMEASURE ACTIVE' : 'DEPLOY INTERCEPT NOW'}</span>
              </button>
            </div>
          )}

          {/* Swipeable Micro-Future Cards Carousel */}
          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1">
                <Activity className="w-3.5 h-3.5 text-cyan-400" />
                <span>TIMELINE STACK ({activeCardIndex + 1}/{report.trajectory.length})</span>
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={handlePrevCard}
                  className="p-1 rounded bg-slate-900 border border-slate-800 text-slate-300 hover:text-cyan-300"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={handleNextCard}
                  className="p-1 rounded bg-slate-900 border border-slate-800 text-slate-300 hover:text-cyan-300"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Active Interval Card */}
            {currentInterval && (
              <div className="p-3 rounded-lg bg-slate-900/90 border border-cyan-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-cyan-300">{currentInterval.timeMarker}</span>
                  <span className="text-[10px] text-slate-400">
                    Prob: <strong className="text-cyan-400">{currentInterval.probabilityPct}%</strong> | Conf: <strong className="text-emerald-400">{currentInterval.modelConfidencePct ?? 85}%</strong>
                  </span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {currentInterval.eventForecast}
                </p>
                <div className="flex justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-800">
                  <span>HR: {currentInterval.projectedVitals?.hr || 80} bpm</span>
                  <span>Stress: {currentInterval.projectedVitals?.stress || 60}%</span>
                  <span className="text-cyan-400">{currentInterval.riskLevel}</span>
                </div>
              </div>
            )}
          </div>

          {/* Intercept Protocol Summary */}
          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1 flex items-center justify-between">
              <span>ACTIVE PROTOCOL</span>
              <span className="text-emerald-400">+{report.interceptProtocols[0]?.expectedRiskReductionPct || 35}% STABILITY</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              {report.interceptProtocols[0]?.action || 'Maintain nominal observation vector.'}
            </p>
          </div>
        </div>

        {/* Quick-Access Floating Action Button (FAB) for Instant 5-Min Intercept */}
        <MobileQuickInterceptFab
          crisis5Min={crisis5Min}
          interceptApplied={interceptApplied}
          onToggleIntercept={onToggleIntercept}
          report={report}
        />

        {/* Floating Voice Bar at the bottom of the Phone View */}
        <div className="absolute bottom-0 left-0 right-0 p-3 bg-slate-950/95 border-t border-cyan-500/30 backdrop-blur-md z-30 flex items-center justify-between gap-2 font-mono">
          <button
            onClick={handleVoiceBarClick}
            className={`flex-1 py-2 px-3 rounded-xl border flex items-center justify-center gap-2 transition ${
              isDictating
                ? 'bg-rose-950 text-rose-300 border-rose-500 animate-pulse shadow-[0_0_15px_rgba(244,63,94,0.4)]'
                : 'bg-cyan-950/70 text-cyan-300 border-cyan-500/50 hover:bg-cyan-900/80'
            }`}
          >
            <Mic className={`w-4 h-4 ${isDictating ? 'text-rose-400 animate-ping' : 'text-cyan-400'}`} />
            <span className="text-xs font-bold truncate">
              {isDictating ? 'LISTENING TO SCENARIO...' : transcript ? `"${transcript.slice(0, 24)}..."` : 'HOLD TO SPEAK SCENARIO'}
            </span>
          </button>

          <button
            onClick={() => {
              hudAudio.playInterceptActive();
              onToggleIntercept();
            }}
            className={`p-2 rounded-xl border flex items-center justify-center transition ${
              interceptApplied
                ? 'bg-emerald-950 border-emerald-500 text-emerald-300'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-cyan-300'
            }`}
            title="Toggle Intercept"
          >
            <Zap className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
