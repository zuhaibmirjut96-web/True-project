import React, { useEffect, useRef, useState } from 'react';
import { voiceAi, VOICE_PROFILES, VoiceProfile } from '../utils/voiceAi';
import { hudAudio } from '../utils/audioHud';
import { 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Radio, 
  Sparkles, 
  Activity, 
  Headphones, 
  RotateCcw,
  Sliders,
  Play,
  Globe,
  Bot
} from 'lucide-react';

interface VoiceAssistantDockProps {
  onScenarioSpoken: (text: string) => void;
  onDecisionSpoken?: (text: string) => void;
  threatTier: string;
  frictionIndex: number;
  crisisCountermeasure: string;
  currentScenario: string;
}

export const VoiceAssistantDock: React.FC<VoiceAssistantDockProps> = ({
  onScenarioSpoken,
  onDecisionSpoken,
  threatTier,
  frictionIndex,
  crisisCountermeasure,
  currentScenario,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [isContinuous, setIsContinuous] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [audioLevel, setAudioLevel] = useState(0);
  const [selectedProfileId, setSelectedProfileId] = useState<string>('valkyrie-7');
  
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const eqCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Connect to volume level
  useEffect(() => {
    const unsub = voiceAi.onVolume((vol) => {
      setAudioLevel(vol);
    });
    return () => unsub();
  }, []);

  // 24-Band Live Audio Frequency Equalizer Canvas
  useEffect(() => {
    const canvas = eqCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const bandCount = 24;
    const peakHold = new Array(bandCount).fill(0);
    const peakDecay = 0.015;

    const renderEq = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const w = canvas.width;
      const h = canvas.height;

      const bands = voiceAi.getFrequencyBands(bandCount);
      const barSpacing = 3;
      const barWidth = Math.max(2, (w - (bandCount - 1) * barSpacing) / bandCount);

      for (let i = 0; i < bandCount; i++) {
        let val = bands[i];
        if (isSpeaking) {
          val = Math.max(val, (Math.sin(performance.now() * 0.008 + i * 0.4) * 0.4 + 0.6) * 0.85);
        } else if (isListening) {
          val = Math.max(val, audioLevel * 1.5);
        }

        // Peak hold calculation
        if (val > peakHold[i]) {
          peakHold[i] = val;
        } else {
          peakHold[i] = Math.max(0, peakHold[i] - peakDecay);
        }

        const barHeight = Math.max(2, val * (h - 6));
        const x = i * (barWidth + barSpacing);
        const y = h - barHeight;

        // Gradient for frequency bars
        const grad = ctx.createLinearGradient(0, h, 0, 0);
        if (isListening) {
          grad.addColorStop(0, '#00f3ff');
          grad.addColorStop(0.6, '#f43f5e');
          grad.addColorStop(1, '#ffedd5');
        } else if (isSpeaking) {
          grad.addColorStop(0, '#9d00ff');
          grad.addColorStop(0.7, '#00f3ff');
          grad.addColorStop(1, '#ffffff');
        } else {
          grad.addColorStop(0, '#0f172a');
          grad.addColorStop(0.8, '#06b6d4');
          grad.addColorStop(1, '#38bdf8');
        }

        ctx.fillStyle = grad;
        ctx.fillRect(x, y, barWidth, barHeight);

        // Draw Peak hold cap
        const peakY = h - Math.max(4, peakHold[i] * (h - 6));
        ctx.fillStyle = isListening ? '#f43f5e' : '#00f3ff';
        ctx.fillRect(x, peakY - 2, barWidth, 2);
      }

      animId = requestAnimationFrame(renderEq);
    };

    renderEq();
    return () => cancelAnimationFrame(animId);
  }, [isListening, isSpeaking, audioLevel]);

  // Secondary Waveform canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let phase = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const width = canvas.width;
      const height = canvas.height;
      const centerY = height / 2;

      phase += 0.08;
      const barCount = 32;
      const barWidth = width / barCount - 2;

      for (let i = 0; i < barCount; i++) {
        const wave = Math.sin(phase + i * 0.3) * 0.5 + 0.5;
        const multiplier = isListening ? Math.max(0.25, audioLevel * 2.2) : isSpeaking ? 0.6 : 0.12;
        const barHeight = Math.max(3, wave * height * 0.75 * multiplier);

        const x = i * (barWidth + 2);
        const y = centerY - barHeight / 2;

        const grad = ctx.createLinearGradient(0, y, 0, y + barHeight);
        if (isListening) {
          grad.addColorStop(0, '#f43f5e');
          grad.addColorStop(1, '#00f3ff');
        } else {
          grad.addColorStop(0, '#00f3ff');
          grad.addColorStop(1, '#9d00ff');
        }

        ctx.fillStyle = grad;
        ctx.fillRect(x, y, barWidth, barHeight);
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [isListening, isSpeaking, audioLevel]);

  const handleToggleMic = async () => {
    hudAudio.playVoiceActivation();
    if (isListening) {
      voiceAi.stopSpeechRecognition();
      voiceAi.stopMicrophoneStream();
      setIsListening(false);
    } else {
      await voiceAi.startMicrophoneStream();
      setIsListening(true);
      voiceAi.startSpeechRecognition(
        (text, isFinal) => {
          setTranscript(text);
          if (isFinal) {
            onScenarioSpoken(text);
            if (!isContinuous) {
              setIsListening(false);
              voiceAi.stopMicrophoneStream();
            }
          }
        },
        (err) => {
          console.warn('Voice recognition:', err);
          setIsListening(false);
          voiceAi.stopMicrophoneStream();
        },
        () => {
          if (!isContinuous) {
            setIsListening(false);
            voiceAi.stopMicrophoneStream();
          }
        },
        isContinuous
      );
    }
  };

  const handleContinuousToggle = () => {
    hudAudio.playFuturisticClick();
    const next = !isContinuous;
    setIsContinuous(next);
    if (isListening) {
      voiceAi.stopSpeechRecognition();
      setIsListening(false);
      voiceAi.stopMicrophoneStream();
    }
  };

  const handleVocalizeBriefing = () => {
    hudAudio.playFuturisticClick();
    setIsSpeaking(true);
    const speech = `Omni-Sense Tactical Briefing. Current environmental threat is ${threatTier}. Reality friction index is at ${frictionIndex} percent. Recommended countermeasure: ${crisisCountermeasure}. Initiating quantum vector scan.`;
    voiceAi.speakTacticalBriefing(
      speech,
      selectedProfileId,
      () => setIsSpeaking(true),
      () => setIsSpeaking(false)
    );
  };

  const handleTestVoiceComm = () => {
    hudAudio.playBlip(1200, 0.05);
    setIsSpeaking(true);
    const activeProfile = VOICE_PROFILES.find((p) => p.id === selectedProfileId);
    const sampleText = `Voice synthesizer online. Persona: ${activeProfile?.name || 'Valkyrie-7'}. Audio telemetry channels verified. Ready for predictive command.`;
    voiceAi.speakTacticalBriefing(
      sampleText,
      selectedProfileId,
      () => setIsSpeaking(true),
      () => setIsSpeaking(false)
    );
  };

  return (
    <div className="bg-slate-950/90 border border-cyan-500/30 rounded-2xl p-4 shadow-[0_0_20px_rgba(0,243,255,0.06)] font-mono text-xs holo-scanline">
      {/* Header Bar with Persona Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Radio className="w-4 h-4 text-cyan-400 animate-pulse" />
          <span className="font-bold text-slate-100 uppercase tracking-wider">
            AI Voice Co-Pilot & Frequency Equalizer
          </span>
          <span className="text-[10px] px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
            24-BAND SPECTRAL DSP
          </span>
        </div>

        {/* Voice Persona Selector Dropdown */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-300">
            <Bot className="w-3.5 h-3.5 text-cyan-400" />
            <select
              value={selectedProfileId}
              onChange={(e) => {
                hudAudio.playFuturisticClick();
                setSelectedProfileId(e.target.value);
                voiceAi.activeProfileId = e.target.value;
              }}
              className="bg-transparent border-none text-cyan-300 focus:outline-none text-[11px] font-mono cursor-pointer"
            >
              {VOICE_PROFILES.map((p) => (
                <option key={p.id} value={p.id} className="bg-slate-900 text-slate-200">
                  {p.name} [{p.lang}]
                </option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-1.5 cursor-pointer select-none text-[11px] text-slate-400 hover:text-slate-200">
            <input
              type="checkbox"
              checked={isContinuous}
              onChange={handleContinuousToggle}
              className="accent-cyan-400 w-3.5 h-3.5 rounded"
            />
            <span className="flex items-center gap-1">
              <Headphones className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">CONTINUOUS</span>
            </span>
          </label>
        </div>
      </div>

      {/* Main Mic Controls & 24-Band Equalizer Canvas */}
      <div className="py-3 flex flex-col md:flex-row items-center gap-4">
        {/* Prominent Mic Button with Pulsing Ring */}
        <div className="relative shrink-0">
          <button
            onClick={handleToggleMic}
            className={`relative w-16 h-16 rounded-full flex items-center justify-center border-2 transition-all duration-300 shadow-lg ${
              isListening
                ? 'bg-rose-950/80 border-rose-500 text-rose-300 shadow-[0_0_30px_rgba(244,63,94,0.5)] animate-pulse'
                : 'bg-cyan-950/80 border-cyan-400 text-cyan-300 shadow-[0_0_20px_rgba(0,243,255,0.25)] hover:scale-105 active:scale-95'
            }`}
            title={isListening ? 'Stop Listening' : 'Click to Speak Scenario'}
          >
            {isListening ? (
              <Mic className="w-7 h-7 text-rose-400 animate-pulse" />
            ) : (
              <Mic className="w-7 h-7 text-cyan-300" />
            )}
            <div
              className={`absolute -inset-1 rounded-full border border-cyan-400/30 pointer-events-none ${
                isListening ? 'animate-ping' : ''
              }`}
            />
          </button>
        </div>

        {/* 24-Band Live Audio Equalizer Canvas */}
        <div className="flex-1 w-full flex flex-col justify-center">
          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
            <span className="flex items-center gap-1">
              <Activity className="w-3.5 h-3.5 text-cyan-400" />
              <span>{isListening ? 'MIC SYNAPSE STREAMING' : isSpeaking ? 'VOICE SYNTHESIZER TRANSMITTING' : '24-BAND ACOUSTIC EQUALIZER'}</span>
            </span>
            <span className="text-[10px] text-slate-500">
              60Hz — 16kHz • PEAK HOLD
            </span>
          </div>

          <div className="w-full h-12 bg-slate-900/90 rounded-lg border border-slate-800 p-1 flex items-center justify-center overflow-hidden">
            <canvas
              ref={eqCanvasRef}
              width={460}
              height={44}
              className="w-full h-full"
            />
          </div>
        </div>

        {/* Action Buttons: Vocalize Briefing & Test Voice Comm */}
        <div className="shrink-0 flex flex-row md:flex-col gap-2 w-full md:w-auto">
          <button
            onClick={handleVocalizeBriefing}
            disabled={isSpeaking}
            className="flex-1 md:flex-none px-3.5 py-2 rounded-xl bg-violet-950/70 border border-violet-500/50 text-violet-300 hover:bg-violet-900/80 transition flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(157,0,255,0.2)] disabled:opacity-50"
            title="Synthesize futuristic voice briefing via TTS"
          >
            <Volume2 className={`w-4 h-4 text-violet-400 ${isSpeaking ? 'animate-pulse' : ''}`} />
            <span className="font-bold">{isSpeaking ? 'TRANSMITTING...' : 'VOCALIZE BRIEFING'}</span>
          </button>

          <button
            onClick={handleTestVoiceComm}
            disabled={isSpeaking}
            className="flex-1 md:flex-none px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-cyan-300 hover:border-cyan-500/40 transition flex items-center justify-center gap-1.5 text-[11px]"
            title="Test selected voice synthesizer persona"
          >
            <Play className="w-3 h-3 text-cyan-400" />
            <span>TEST VOICE COMM</span>
          </button>
        </div>
      </div>

      {/* Transcript feedback box */}
      {transcript && (
        <div className="mt-2 p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-start justify-between gap-2">
          <div className="flex-1">
            <div className="text-[10px] text-cyan-400 uppercase tracking-wider mb-0.5">
              Live Voice Dictation:
            </div>
            <p className="text-slate-200 text-xs italic">"{transcript}"</p>
          </div>
          <button
            onClick={() => setTranscript('')}
            className="text-slate-500 hover:text-slate-300 p-1"
            title="Clear transcript"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
