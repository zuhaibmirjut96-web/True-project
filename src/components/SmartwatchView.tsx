import React, { useState, useEffect } from 'react';
import { TelemetryState, OmniSenseReport, RealityFrictionMetrics, CrisisWarning5Min } from '../types';
import { hudAudio } from '../utils/audioHud';
import { voiceAi } from '../utils/voiceAi';
import { 
  ShieldAlert, 
  Mic, 
  MicOff, 
  Activity, 
  Battery, 
  Flame, 
  Radio, 
  Zap, 
  Volume2, 
  VolumeX,
  CheckCircle2
} from 'lucide-react';

interface SmartwatchViewProps {
  telemetry: TelemetryState;
  report: OmniSenseReport;
  friction: RealityFrictionMetrics;
  crisis5Min: CrisisWarning5Min;
  interceptApplied: boolean;
  onToggleIntercept: () => void;
  onVoiceTrigger: () => void;
  onReturnToDesktop: () => void;
}

export const SmartwatchView: React.FC<SmartwatchViewProps> = ({
  telemetry,
  report,
  friction,
  crisis5Min,
  interceptApplied,
  onToggleIntercept,
  onVoiceTrigger,
  onReturnToDesktop,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [pulseAmp, setPulseAmp] = useState(0);
  const [currentTime, setCurrentTime] = useState('');
  const [radarDegree, setRadarDegree] = useState(0);
  const [spokenAlert, setSpokenAlert] = useState<string | null>(null);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
    };
    updateTime();
    const t = setInterval(updateTime, 1000);
    return () => clearInterval(t);
  }, []);

  // Radar sweep rotation
  useEffect(() => {
    const r = setInterval(() => {
      setRadarDegree((prev) => (prev + 4) % 360);
    }, 40);
    return () => clearInterval(r);
  }, []);

  // Listen to mic volume
  useEffect(() => {
    const unsub = voiceAi.onVolume((vol) => setPulseAmp(vol));
    return () => unsub();
  }, []);

  const handleVoiceToggle = () => {
    hudAudio.playVoiceActivation();
    if (isListening) {
      voiceAi.stopSpeechRecognition();
      setIsListening(false);
    } else {
      setIsListening(true);
      voiceAi.startSpeechRecognition(
        (transcript, isFinal) => {
          setSpokenAlert(transcript);
          if (isFinal) {
            setIsListening(false);
            voiceAi.speakTacticalBriefing(
              `Threat ${report.telemetryScan.environmentalThreatTier}. Reality friction at ${friction.indexPct} percent. 5 minute intercept recommendation: ${crisis5Min.countermeasure}`
            );
          }
        },
        (err) => {
          console.warn('Watch mic err:', err);
          setIsListening(false);
        },
        () => setIsListening(false),
        false
      );
    }
  };

  const handleVocalizeStatus = () => {
    hudAudio.playFuturisticClick();
    voiceAi.speakTacticalBriefing(
      `Tactical Watch Status. Threat level ${report.telemetryScan.environmentalThreatTier}. Heart rate ${telemetry.heartRate} bpm. Reality friction ${friction.indexPct} percent. ${
        interceptApplied ? 'Intercept active.' : 'Warning: 5 minute inflection imminent.'
      }`
    );
  };

  const threatColor =
    report.telemetryScan.environmentalThreatTier === 'CRITICAL'
      ? 'text-rose-400 border-rose-500'
      : report.telemetryScan.environmentalThreatTier === 'HIGH'
      ? 'text-amber-400 border-amber-500'
      : 'text-cyan-400 border-cyan-500';

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-120px)] p-4">
      {/* Device Mode Switch Reminder */}
      <div className="mb-4 text-center">
        <span className="text-xs font-mono text-slate-400">SMARTWATCH SIMULATOR // 1:1 RATIO</span>
        <button
          onClick={onReturnToDesktop}
          className="ml-3 text-xs text-cyan-400 underline hover:text-cyan-300 font-mono"
        >
          Exit to Console
        </button>
      </div>

      {/* Watch Case Frame (Physical Titanium Bezel Style) */}
      <div className="relative w-[340px] h-[340px] sm:w-[380px] sm:h-[380px] rounded-[48px] bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 p-4 shadow-[0_0_50px_rgba(0,0,0,0.9),0_0_20px_rgba(0,243,255,0.15)] border-4 border-slate-700/80 flex items-center justify-center">
        {/* Watch Crown Button Simulation */}
        <div className="absolute -right-3 top-24 w-3 h-10 rounded-r bg-slate-700 border-t border-b border-r border-slate-600 cursor-pointer shadow-md" />

        {/* Circular Display Dial Screen */}
        <div className="relative w-full h-full rounded-[40px] bg-black border-2 border-slate-800 overflow-hidden flex flex-col items-center justify-between p-4 holo-scanline select-none font-mono">
          {/* Circular Radar Sweep Background */}
          <div className="absolute inset-0 pointer-events-none opacity-25">
            <div
              className="absolute inset-4 rounded-full border border-cyan-500/40"
              style={{
                background: `conic-gradient(from ${radarDegree}deg, rgba(0,243,255,0.2) 0deg, transparent 60deg, transparent 360deg)`,
              }}
            />
            {/* Concentric rings */}
            <div className="absolute inset-10 rounded-full border border-cyan-500/20" />
            <div className="absolute inset-20 rounded-full border border-cyan-500/20" />
            <div className="absolute top-1/2 left-0 right-0 h-px bg-cyan-500/20" />
            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-cyan-500/20" />
          </div>

          {/* Watch Top Bar: Clock & Battery */}
          <div className="w-full flex items-center justify-between text-[11px] text-slate-400 z-10">
            <span className="text-cyan-300 font-bold">{currentTime}</span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleVocalizeStatus}
                className="p-1 rounded hover:bg-slate-800 text-slate-300 hover:text-cyan-300"
                title="Vocalize Tactical Status"
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
              <span className="flex items-center gap-1 text-[10px]">
                <Battery className="w-3 h-3 text-emerald-400" />
                {telemetry.deviceBattery}%
              </span>
            </div>
          </div>

          {/* Central 5-Min Crisis Threat Dial */}
          <div className="relative flex flex-col items-center justify-center my-auto z-10">
            {/* Threat Badge */}
            <div className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold tracking-widest uppercase mb-1 bg-black/60 ${threatColor}`}>
              {report.telemetryScan.environmentalThreatTier} THREAT
            </div>

            {/* Big Center Interactive Mic Button with Audio Wave Halo */}
            <button
              onClick={handleVoiceToggle}
              className={`relative w-20 h-20 rounded-full flex items-center justify-center border-2 transition-all duration-300 shadow-lg ${
                isListening
                  ? 'bg-rose-950/80 border-rose-500 text-rose-300 shadow-[0_0_25px_rgba(244,63,94,0.6)] animate-pulse'
                  : 'bg-cyan-950/80 border-cyan-400 text-cyan-300 shadow-[0_0_20px_rgba(0,243,255,0.3)] hover:scale-105 active:scale-95'
              }`}
              style={{
                transform: pulseAmp > 0.05 ? `scale(${1 + pulseAmp * 0.25})` : undefined,
              }}
              title="Tap to speak scenario to AI assistant"
            >
              {isListening ? (
                <Mic className="w-8 h-8 text-rose-400 animate-pulse" />
              ) : (
                <Mic className="w-8 h-8 text-cyan-300" />
              )}
              {/* Outer pulsing ring */}
              <div
                className={`absolute inset-0 rounded-full border border-cyan-400/40 pointer-events-none ${
                  isListening ? 'animate-ping' : ''
                }`}
              />
            </button>

            {/* Friction & Vitals Readout */}
            <div className="mt-2 text-center">
              <div className="text-xs text-slate-300 font-bold">
                FRICTION: <span className="text-cyan-300">{friction.indexPct}%</span>
              </div>
              <div className="text-[10px] text-slate-400 flex items-center gap-2 justify-center mt-0.5">
                <span>HR {telemetry.heartRate}</span>
                <span>•</span>
                <span>STR {telemetry.stressIndex}%</span>
                <span>•</span>
                <span>{crisis5Min.urgencyLevel}</span>
              </div>
            </div>

            {/* Spoken Alert or Feedback Text */}
            {spokenAlert && (
              <div className="mt-1 px-2 py-0.5 rounded bg-slate-900/90 border border-slate-700 text-[9px] text-slate-300 max-w-[240px] truncate text-center">
                "{spokenAlert}"
              </div>
            )}
          </div>

          {/* Watch Bottom Bar: 1-Tap Emergency Intercept Button */}
          <div className="w-full z-10 pt-1">
            <button
              onClick={() => {
                hudAudio.playInterceptActive();
                onToggleIntercept();
              }}
              className={`w-full py-1.5 px-2 rounded-xl text-[11px] font-bold tracking-wider uppercase transition flex items-center justify-center gap-1.5 ${
                interceptApplied
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]'
                  : 'bg-gradient-to-r from-rose-600 to-amber-600 text-white shadow-md active:scale-98'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{interceptApplied ? 'INTERCEPT ACTIVE' : '5-MIN INTERCEPT'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
