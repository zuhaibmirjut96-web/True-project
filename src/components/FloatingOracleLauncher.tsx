import React, { useEffect, useState } from 'react';
import { Bot, Mic, Radio, Sparkles } from 'lucide-react';
import { voiceAi } from '../utils/voiceAi';
import { hudAudio } from '../utils/audioHud';

interface FloatingOracleLauncherProps {
  onOpenOracle: () => void;
  threatTier: 'NOMINAL' | 'ELEVATED' | 'HIGH' | 'CRITICAL';
  isOracleOpen: boolean;
}

export const FloatingOracleLauncher: React.FC<FloatingOracleLauncherProps> = ({
  onOpenOracle,
  threatTier,
  isOracleOpen,
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [pulseLevel, setPulseLevel] = useState(0);

  useEffect(() => {
    const unsub = voiceAi.onVolume((vol) => {
      setPulseLevel(vol);
    });

    const checkInterval = setInterval(() => {
      setIsSpeaking(voiceAi.isCurrentlySpeaking);
    }, 150);

    return () => {
      unsub();
      clearInterval(checkInterval);
    };
  }, []);

  if (isOracleOpen) return null;

  const isThreatHigh = threatTier === 'HIGH' || threatTier === 'CRITICAL';

  return (
    <div className="fixed bottom-6 right-6 z-40 flex items-center font-mono select-none">
      <button
        onClick={() => {
          hudAudio.playVoiceActivation();
          onOpenOracle();
        }}
        className={`group relative pl-3.5 pr-4 py-2.5 rounded-2xl border flex items-center gap-3 transition-all duration-300 shadow-2xl cursor-pointer hover:scale-105 active:scale-95 ${
          isThreatHigh
            ? 'bg-gradient-to-r from-slate-950 via-rose-950 to-slate-950 border-rose-500/70 text-rose-200 shadow-[0_0_25px_rgba(244,63,94,0.45)]'
            : 'bg-gradient-to-r from-slate-950 via-cyan-950 to-violet-950 border-cyan-500/60 text-cyan-200 shadow-[0_0_25px_rgba(0,243,255,0.35)]'
        }`}
        title="Tap to Communicate with ORACLE AI (Voice-First Future Predictor)"
      >
        {/* Animated aura rings */}
        <span
          className={`absolute -inset-1 rounded-2xl border pointer-events-none transition-opacity ${
            isSpeaking || pulseLevel > 0.08
              ? 'opacity-80 animate-ping border-violet-400'
              : 'opacity-30 border-cyan-400'
          }`}
        />

        {/* 3D Hologram Avatar Mini-Glyph */}
        <div
          className={`relative p-2 rounded-xl flex items-center justify-center shrink-0 border ${
            isThreatHigh
              ? 'bg-rose-900/80 border-rose-400 text-rose-300'
              : 'bg-cyan-900/80 border-cyan-400 text-cyan-200'
          }`}
        >
          <Bot className="w-5 h-5 animate-pulse" />
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
        </div>

        {/* Text and Voice Cue */}
        <div className="text-left font-mono">
          <div className="flex items-center gap-1.5 leading-none">
            <span className="text-xs font-black uppercase tracking-wider text-slate-100">
              ORACLE AI
            </span>
            <span
              className={`text-[8px] font-bold px-1.5 py-0.2 rounded border ${
                isSpeaking
                  ? 'bg-violet-950 text-violet-300 border-violet-500 animate-pulse'
                  : isThreatHigh
                  ? 'bg-rose-950 text-rose-300 border-rose-500'
                  : 'bg-cyan-950 text-cyan-300 border-cyan-500/60'
              }`}
            >
              {isSpeaking ? 'SPEAKING' : 'ONLINE'}
            </span>
          </div>

          <div className="text-[10px] text-cyan-300/80 mt-1 flex items-center gap-1 leading-none">
            <Mic className="w-3 h-3 text-cyan-400" />
            <span className="group-hover:text-cyan-200">COMMUNICATE WITH ORACLE</span>
          </div>
        </div>
      </button>
    </div>
  );
};
