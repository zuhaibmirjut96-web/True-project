import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  X,
  Radio,
  Volume2,
  VolumeX,
  Sparkles,
  Bot,
  Zap,
  Activity,
  Shield,
  ShieldAlert,
  ShieldCheck,
  RotateCcw,
  Sliders,
  ChevronRight,
  Send,
  MessageSquare,
  Flame,
  AlertTriangle,
  Compass,
  History,
  Play
} from 'lucide-react';
import { voiceAi, VOICE_PROFILES } from '../utils/voiceAi';
import { hudAudio } from '../utils/audioHud';
import {
  TelemetryState,
  OmniSenseReport,
  RealityFrictionMetrics,
  CrisisWarning5Min,
  InterceptProtocol
} from '../types';

interface OraclePredictionResult {
  query: string;
  timestamp: string;
  horizonMinutes: number;
  eventForecast: string;
  riskSeverity: 'NOMINAL' | 'ELEVATED' | 'HIGH' | 'CRITICAL';
  projectedFrictionPct: number;
  dominoCascade: string;
  countermeasure: string;
  spokenScript: string;
}

interface OracleVoiceAssistantOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  telemetry: TelemetryState;
  report: OmniSenseReport;
  realityFriction: RealityFrictionMetrics;
  crisis5Min: CrisisWarning5Min;
  interceptApplied: boolean;
  onToggleIntercept: () => void;
  onRunSimulation: () => void;
  onUpdateScenario: (text: string) => void;
}

export const OracleVoiceAssistantOverlay: React.FC<OracleVoiceAssistantOverlayProps> = ({
  isOpen,
  onClose,
  telemetry,
  report,
  realityFriction,
  crisis5Min,
  interceptApplied,
  onToggleIntercept,
  onRunSimulation,
  onUpdateScenario,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [isContinuous, setIsContinuous] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isCalculating, setIsCalculating] = useState(false);
  const [statusState, setStatusState] = useState<'IDLE' | 'LISTENING' | 'CALCULATING' | 'SPEAKING'>('IDLE');
  const [statusText, setStatusText] = useState('ORACLE AI STANDBY // READY FOR VOICE COMMAND');
  const [transcript, setTranscript] = useState('');
  const [textPrompt, setTextPrompt] = useState('');
  const [audioLevel, setAudioLevel] = useState(0);
  const [selectedProfileId, setSelectedProfileId] = useState<string>('valkyrie-7');
  const [showTranscriptDrawer, setShowTranscriptDrawer] = useState(false);

  // History of Oracle queries and predictions
  const [predictionHistory, setPredictionHistory] = useState<OraclePredictionResult[]>([]);
  const [activePrediction, setActivePrediction] = useState<OraclePredictionResult | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const avatarCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Sync volume from voiceAi
  useEffect(() => {
    const unsub = voiceAi.onVolume((vol) => {
      setAudioLevel(vol);
    });
    return () => unsub();
  }, []);

  // Sync speaking state
  useEffect(() => {
    const timer = setInterval(() => {
      const speaking = voiceAi.isCurrentlySpeaking;
      setIsSpeaking(speaking);
      if (speaking) {
        setStatusState('SPEAKING');
        setStatusText('ORACLE AI SPEAKING // TRANSMITTING TACTICAL PREDICTION');
      } else if (!isListening && !isCalculating && statusState === 'SPEAKING') {
        setStatusState('IDLE');
        setStatusText('ORACLE AI STANDBY // READY FOR VOICE COMMAND');
      }
    }, 120);
    return () => clearInterval(timer);
  }, [isListening, isCalculating, statusState]);

  // Clean up mic when overlay closes
  useEffect(() => {
    if (!isOpen) {
      if (isListening) {
        voiceAi.stopSpeechRecognition();
        voiceAi.stopMicrophoneStream();
        setIsListening(false);
      }
      voiceAi.cancelSpeech();
      setStatusState('IDLE');
    }
  }, [isOpen]);

  // 1. 3D Holographic AI Avatar Canvas in the Overlay Center
  useEffect(() => {
    const canvas = avatarCanvasRef.current;
    if (!canvas || !isOpen) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let angle = 0;
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const baseR = 70;

    const renderAvatar = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      angle += 0.02;

      const dynamicAudio = Math.max(audioLevel, isSpeaking ? 0.7 : 0, isListening ? 0.35 : 0.1);
      const expansion = dynamicAudio * 28;

      // Color scheme
      let pCol = { r: 0, g: 243, b: 255 }; // Cyan
      let sCol = { r: 157, g: 0, b: 255 }; // Violet

      if (statusState === 'LISTENING') {
        pCol = { r: 244, g: 63, b: 94 }; // Rose
        sCol = { r: 255, g: 170, b: 0 };
      } else if (statusState === 'CALCULATING') {
        pCol = { r: 255, g: 170, b: 0 }; // Gold
        sCol = { r: 0, g: 243, b: 255 };
      } else if (statusState === 'SPEAKING') {
        pCol = { r: 157, g: 0, b: 255 }; // Violet
        sCol = { r: 0, g: 243, b: 255 };
      }

      // Outer radial glow
      const glow = ctx.createRadialGradient(centerX, centerY, 5, centerX, centerY, (baseR + expansion) * 1.6);
      glow.addColorStop(0, `rgba(${pCol.r}, ${pCol.g}, ${pCol.b}, ${0.35 + dynamicAudio * 0.4})`);
      glow.addColorStop(0.6, `rgba(${sCol.r}, ${sCol.g}, ${sCol.b}, 0.1)`);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Rotating Concentric Rings
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(angle * (i % 2 === 0 ? 1 : -1.2) + i * 0.8);
        ctx.beginPath();
        const curR = (baseR + expansion * 0.8) * (0.8 + i * 0.25);
        ctx.ellipse(0, 0, curR, curR * (0.4 + i * 0.15), 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${pCol.r}, ${pCol.g}, ${pCol.b}, ${0.3 + dynamicAudio * 0.35})`;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([8, 6, 2, 6]);
        ctx.stroke();
        ctx.restore();
      }

      // Neural Core Polyhedron points
      const points = 16;
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(-angle * 0.6);
      ctx.beginPath();
      for (let i = 0; i < points; i++) {
        const theta = (i / points) * Math.PI * 2;
        const rad = (baseR + expansion * 0.9) * (0.65 + (i % 2 === 0 ? 0.15 : -0.1));
        const px = Math.cos(theta) * rad;
        const py = Math.sin(theta) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = `rgba(${pCol.r}, ${pCol.g}, ${pCol.b}, 0.2)`;
      ctx.fill();
      ctx.strokeStyle = `rgba(${pCol.r}, ${pCol.g}, ${pCol.b}, 0.8)`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();

      animId = requestAnimationFrame(renderAvatar);
    };

    renderAvatar();
    return () => cancelAnimationFrame(animId);
  }, [isOpen, statusState, audioLevel, isSpeaking, isListening]);

  // 2. Real-Time 32-Band Audio Spectrum Equalizer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isOpen) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const bandCount = 32;

    const renderEq = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const w = canvas.width;
      const h = canvas.height;
      const bands = voiceAi.getFrequencyBands(bandCount);
      const spacing = 3;
      const barWidth = Math.max(2, (w - (bandCount - 1) * spacing) / bandCount);

      for (let i = 0; i < bandCount; i++) {
        let val = bands[i];
        if (isSpeaking) {
          val = Math.max(val, (Math.sin(performance.now() * 0.01 + i * 0.35) * 0.45 + 0.55) * 0.88);
        } else if (isListening) {
          val = Math.max(val, audioLevel * 1.8);
        }

        const barH = Math.max(3, val * (h - 6));
        const x = i * (barWidth + spacing);
        const y = h - barH;

        const grad = ctx.createLinearGradient(0, h, 0, 0);
        if (statusState === 'LISTENING') {
          grad.addColorStop(0, '#f43f5e');
          grad.addColorStop(1, '#ffaa00');
        } else if (statusState === 'SPEAKING') {
          grad.addColorStop(0, '#00f3ff');
          grad.addColorStop(1, '#9d00ff');
        } else {
          grad.addColorStop(0, '#0284c7');
          grad.addColorStop(1, '#00f3ff');
        }

        ctx.fillStyle = grad;
        ctx.fillRect(x, y, barWidth, barH);
      }

      animId = requestAnimationFrame(renderEq);
    };

    renderEq();
    return () => cancelAnimationFrame(animId);
  }, [isOpen, isListening, isSpeaking, audioLevel, statusState]);

  // Execute vocal micro-future prediction
  const executePrediction = (queryText: string) => {
    if (!queryText.trim()) return;

    setIsCalculating(true);
    setStatusState('CALCULATING');
    setStatusText('CALCULATING MICRO-FUTURES & TIMELINE TRAJECTORY...');
    hudAudio.playQuantumWarp();

    // Update scenario description in parent app
    onUpdateScenario(queryText);

    setTimeout(() => {
      // Synthesize rich prediction based on real biometrics & friction
      const targetInterval = report.trajectory.find((t) => t.minuteOffset === 10) || report.trajectory[0];
      const riskSev = report.telemetryScan.environmentalThreatTier;
      const projectedFriction = Math.min(100, Math.round(realityFriction.indexPct + (interceptApplied ? -15 : 12)));
      const counteraction = report.interceptProtocols[0]?.action || 'Initiate calm physiological breathing and recalibrate spatial orientation.';

      let script = '';
      if (queryText.toLowerCase().includes('friction') || queryText.toLowerCase().includes('stress')) {
        script = `Oracle telemetry scan complete. Current reality friction is indexed at ${realityFriction.indexPct} percent with a ${realityFriction.coherenceState} coherence matrix. Primary stress driver is ${realityFriction.breakdown.biometricFriction > 40 ? 'elevated biometric strain' : 'environmental dissonance'}. Recommended action: ${counteraction}`;
      } else if (queryText.toLowerCase().includes('countermeasure') || queryText.toLowerCase().includes('protect') || queryText.toLowerCase().includes('mitigate')) {
        script = `Tactical countermeasure protocol generated. Primary intercept: ${counteraction}. Expected risk attenuation is ${report.interceptProtocols[0]?.expectedRiskReductionPct || 35} percent. Engaging vector will stabilize the impending 5-minute cascade.`;
      } else {
        script = `Micro-future trajectory projected for the next 10 minutes. At minute plus 10, environmental threat is predicted at ${targetInterval.riskLevel}. Event vector: ${targetInterval.eventForecast}. Projected friction index reaches ${projectedFriction} percent. Primary countermeasure advised: ${counteraction}`;
      }

      const newPrediction: OraclePredictionResult = {
        query: queryText,
        timestamp: new Date().toLocaleTimeString(),
        horizonMinutes: 10,
        eventForecast: targetInterval.eventForecast,
        riskSeverity: riskSev,
        projectedFrictionPct: projectedFriction,
        dominoCascade: targetInterval.cascadeTriggers.join(', ') || 'No critical cascade predicted',
        countermeasure: counteraction,
        spokenScript: script,
      };

      setActivePrediction(newPrediction);
      setPredictionHistory((prev) => [newPrediction, ...prev]);

      setIsCalculating(false);
      setStatusState('SPEAKING');
      setStatusText('ORACLE AI SPEAKING // TRANSMITTING TACTICAL PREDICTION');

      // Vocalize response using synthesized futuristic TTS
      voiceAi.speakTacticalBriefing(
        script,
        selectedProfileId,
        () => {
          setIsSpeaking(true);
        },
        () => {
          setIsSpeaking(false);
          setStatusState('IDLE');
          setStatusText('ORACLE AI STANDBY // READY FOR VOICE COMMAND');
        }
      );
    }, 700);
  };

  // Toggle Microphone recognition
  const handleToggleMic = async () => {
    hudAudio.playVoiceActivation();
    if (isListening) {
      voiceAi.stopSpeechRecognition();
      voiceAi.stopMicrophoneStream();
      setIsListening(false);
      setStatusState('IDLE');
      setStatusText('ORACLE AI STANDBY // READY FOR VOICE COMMAND');
    } else {
      await voiceAi.startMicrophoneStream();
      setIsListening(true);
      setStatusState('LISTENING');
      setStatusText('LISTENING TO OPERATOR... [SPEAK FREELY]');

      voiceAi.startSpeechRecognition(
        (text, isFinal) => {
          setTranscript(text);
          if (isFinal) {
            executePrediction(text);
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
          setStatusState('IDLE');
          setStatusText('MIC TIMEOUT // CLICK MIC TO TRY AGAIN');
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

  const handlePromptClick = (prompt: string) => {
    hudAudio.playFuturisticClick();
    setTranscript(prompt);
    executePrediction(prompt);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textPrompt.trim()) return;
    executePrediction(textPrompt);
    setTextPrompt('');
  };

  const handleReplayPrediction = (pred: OraclePredictionResult) => {
    hudAudio.playBlip(1200, 0.05);
    setActivePrediction(pred);
    setStatusState('SPEAKING');
    setStatusText('ORACLE AI SPEAKING // REPLAYING TACTICAL PREDICTION');
    voiceAi.speakTacticalBriefing(
      pred.spokenScript,
      selectedProfileId,
      () => setIsSpeaking(true),
      () => {
        setIsSpeaking(false);
        setStatusState('IDLE');
        setStatusText('ORACLE AI STANDBY // READY FOR VOICE COMMAND');
      }
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/90 backdrop-blur-xl animate-in fade-in duration-200 select-none">
      {/* Dynamic Ambient Background Accents */}
      <div className="absolute inset-0 pointer-events-none cyber-grid-bg opacity-30" />
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-violet-500/15 rounded-full blur-3xl pointer-events-none" />

      {/* Main Holographic Console Dialog */}
      <div className="relative w-full max-w-4xl max-h-[92vh] flex flex-col rounded-3xl bg-slate-950/95 border border-cyan-500/50 shadow-[0_0_60px_rgba(0,243,255,0.2)] overflow-hidden font-mono text-slate-100 holo-scanline">
        {/* Sci-Fi Corner Brackets */}
        <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-cyan-400 pointer-events-none" />
        <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-cyan-400 pointer-events-none" />
        <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-violet-400 pointer-events-none" />
        <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-violet-400 pointer-events-none" />

        {/* Header Bar */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-800 bg-slate-900/60 z-10">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-cyan-950 border border-cyan-500/50 text-cyan-400 shadow-[0_0_10px_rgba(0,243,255,0.3)]">
              <Bot className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm sm:text-base text-slate-100 tracking-wider">
                  ORACLE AI // QUANTUM PREDICTIVE COMPANION
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-700/60 hidden sm:inline">
                  VOICE-FIRST SYNAPSE
                </span>
              </div>
              <div className="text-[11px] text-slate-400 flex items-center gap-2">
                <span>PERSONA:</span>
                <select
                  value={selectedProfileId}
                  onChange={(e) => {
                    setSelectedProfileId(e.target.value);
                    voiceAi.activeProfileId = e.target.value;
                  }}
                  className="bg-slate-900 border border-slate-700 text-cyan-300 rounded px-1.5 py-0.5 text-[10px] focus:outline-none focus:border-cyan-400"
                >
                  {VOICE_PROFILES.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowTranscriptDrawer((prev) => !prev)}
              className={`p-2 rounded-xl border text-xs flex items-center gap-1.5 transition ${
                showTranscriptDrawer
                  ? 'bg-cyan-950 text-cyan-300 border-cyan-500/60'
                  : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-slate-200'
              }`}
              title="Toggle Transcript Drawer"
            >
              <History className="w-4 h-4" />
              <span className="hidden sm:inline">LOGS ({predictionHistory.length})</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-400 hover:text-rose-400 hover:border-rose-500 transition"
              title="Close Oracle AI"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Main Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {/* Central Holographic Avatar & Equalizer Showcase */}
          <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-slate-900/40 border border-slate-800/80 relative">
            {/* Live Status Pill */}
            <div className="mb-2">
              <span
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border transition-all ${
                  statusState === 'LISTENING'
                    ? 'bg-rose-950/80 text-rose-300 border-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.4)] animate-pulse'
                    : statusState === 'CALCULATING'
                    ? 'bg-amber-950/80 text-amber-300 border-amber-500 shadow-[0_0_15px_rgba(255,170,0,0.4)] animate-pulse'
                    : statusState === 'SPEAKING'
                    ? 'bg-violet-950/80 text-violet-300 border-violet-500 shadow-[0_0_15px_rgba(157,0,255,0.4)] animate-pulse'
                    : 'bg-cyan-950/80 text-cyan-300 border-cyan-500/40'
                }`}
              >
                <Radio className="w-3.5 h-3.5" />
                <span>{statusText}</span>
              </span>
            </div>

            {/* 3D Holographic Avatar Canvas */}
            <div className="relative w-44 h-44 flex items-center justify-center">
              <canvas
                ref={avatarCanvasRef}
                width={200}
                height={200}
                className="w-full h-full pointer-events-none"
              />
            </div>

            {/* Real-time 32-Band Equalizer Canvas */}
            <div className="w-full max-w-md h-10 mt-1 p-1 bg-slate-950/90 rounded-lg border border-slate-800 flex items-center justify-center overflow-hidden">
              <canvas
                ref={canvasRef}
                width={420}
                height={36}
                className="w-full h-full pointer-events-none"
              />
            </div>

            {/* Live Mic Action Button */}
            <div className="mt-4 flex flex-col items-center gap-2">
              <div className="relative">
                <button
                  onClick={handleToggleMic}
                  className={`w-16 h-16 rounded-full flex items-center justify-center border-2 transition-all duration-300 shadow-xl ${
                    isListening
                      ? 'bg-rose-950 border-rose-500 text-rose-300 shadow-[0_0_30px_rgba(244,63,94,0.6)] animate-pulse scale-105'
                      : 'bg-cyan-950 border-cyan-400 text-cyan-300 shadow-[0_0_20px_rgba(0,243,255,0.3)] hover:scale-105 active:scale-95'
                  }`}
                  title={isListening ? 'Stop Listening' : 'Speak to Oracle AI'}
                >
                  {isListening ? (
                    <Mic className="w-8 h-8 text-rose-400" />
                  ) : (
                    <Mic className="w-8 h-8 text-cyan-300" />
                  )}
                  {isListening && (
                    <span className="absolute -inset-1.5 rounded-full border border-rose-400/50 animate-ping pointer-events-none" />
                  )}
                </button>
              </div>

              <span className="text-[11px] text-slate-400">
                {isListening ? 'LISTENING... TAP TO FINISH' : 'TAP MIC TO ASK ANY QUESTION'}
              </span>
            </div>
          </div>

          {/* ONE-TOUCH PREDICTIVE PROMPTS */}
          <div>
            <div className="text-[11px] text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>One-Touch Predictive Voice Prompts</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                onClick={() => handlePromptClick('Predict what will happen in my next 10 minutes based on current reality friction')}
                className="p-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 hover:border-cyan-400 text-left transition flex items-center gap-2 shadow-sm group"
              >
                <span className="text-base">🔮</span>
                <div>
                  <div className="text-xs font-bold text-slate-200 group-hover:text-cyan-300">
                    Predict Next 10 Mins
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Project cascade trajectory
                  </div>
                </div>
              </button>

              <button
                onClick={() => handlePromptClick('Scan current reality friction, stress index, and environmental noise')}
                className="p-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 hover:border-amber-400 text-left transition flex items-center gap-2 shadow-sm group"
              >
                <span className="text-base">⚡</span>
                <div>
                  <div className="text-xs font-bold text-slate-200 group-hover:text-amber-300">
                    Scan Friction & Stress
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Analyze biometric load
                  </div>
                </div>
              </button>

              <button
                onClick={() => handlePromptClick('Generate immediate tactical countermeasure protocol for current crisis vector')}
                className="p-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 hover:border-emerald-400 text-left transition flex items-center gap-2 shadow-sm group"
              >
                <span className="text-base">🛡️</span>
                <div>
                  <div className="text-xs font-bold text-slate-200 group-hover:text-emerald-300">
                    Immediate Countermeasure
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Mitigate impending risks
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* ACTIVE PREDICTION BREAKDOWN CARD */}
          {activePrediction && (
            <div className="p-4 rounded-2xl bg-slate-900/90 border border-cyan-500/40 shadow-[0_0_30px_rgba(0,243,255,0.1)] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 border-b border-slate-800 gap-2">
                <div className="flex items-center gap-2">
                  <Bot className="w-4 h-4 text-cyan-400" />
                  <span className="font-bold text-xs uppercase tracking-wider text-slate-200">
                    LIVE PREDICTION BREAKDOWN // T+{activePrediction.horizonMinutes}M HORIZON
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[10px]">
                  <span className="text-slate-400">{activePrediction.timestamp}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded font-bold ${
                      activePrediction.riskSeverity === 'CRITICAL'
                        ? 'bg-rose-950 text-rose-300 border border-rose-500/50'
                        : activePrediction.riskSeverity === 'HIGH'
                        ? 'bg-amber-950 text-amber-300 border border-amber-500/50'
                        : 'bg-emerald-950 text-emerald-300 border border-emerald-500/50'
                    }`}
                  >
                    {activePrediction.riskSeverity} THREAT
                  </span>
                </div>
              </div>

              {/* Spoken Voice Script Quote */}
              <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-300 italic flex items-start gap-2">
                <Volume2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <p>"{activePrediction.spokenScript}"</p>
              </div>

              {/* Metric Breakdown Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                  <span className="text-slate-500 text-[10px] block">PROJECTED FRICTION</span>
                  <strong className="text-cyan-300 text-sm font-bold">
                    {activePrediction.projectedFrictionPct}%
                  </strong>
                </div>
                <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                  <span className="text-slate-500 text-[10px] block">EVENT FORECAST</span>
                  <strong className="text-slate-200 line-clamp-1">
                    {activePrediction.eventForecast}
                  </strong>
                </div>
                <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                  <span className="text-slate-500 text-[10px] block">CASCADE VECTOR</span>
                  <strong className="text-amber-300 line-clamp-1">
                    {activePrediction.dominoCascade}
                  </strong>
                </div>
                <div className="p-2 rounded-lg bg-slate-950 border border-slate-800">
                  <span className="text-slate-500 text-[10px] block">COUNTERMEASURE</span>
                  <strong className="text-emerald-400 line-clamp-1">
                    {interceptApplied ? '✓ ENGAGED' : 'READY TO DEPLOY'}
                  </strong>
                </div>
              </div>

              {/* Action Button: One-Click Deploy Countermeasure */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-1">
                <p className="text-[11px] text-slate-300">
                  <strong>Recommended Protocol:</strong> {activePrediction.countermeasure}
                </p>
                <button
                  onClick={() => {
                    hudAudio.playInterceptActive();
                    onToggleIntercept();
                  }}
                  className={`shrink-0 px-4 py-2 rounded-xl text-xs font-bold tracking-wider flex items-center gap-1.5 transition shadow-lg ${
                    interceptApplied
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-slate-950'
                      : 'bg-gradient-to-r from-cyan-500 to-violet-600 hover:from-cyan-400 hover:to-violet-500 text-white'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>{interceptApplied ? '✓ COUNTERMEASURE ACTIVE' : 'ENGAGE PROTOCOL'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Transcript Log Drawer (Collapsible) */}
          {showTranscriptDrawer && (
            <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between pb-1.5 border-b border-slate-800 text-xs">
                <span className="font-bold text-slate-300">CONVERSATIONAL TRANSCRIPT HISTORY</span>
                <span className="text-[10px] text-slate-500">{predictionHistory.length} ENTRIES</span>
              </div>

              {predictionHistory.length === 0 ? (
                <div className="text-center py-4 text-xs text-slate-500">
                  No previous vocal queries recorded in this session.
                </div>
              ) : (
                <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
                  {predictionHistory.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-2 rounded-xl bg-slate-950 border border-slate-800 flex items-start justify-between gap-2 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="text-[10px] text-cyan-400 font-bold">[{item.timestamp}]</span>
                          <span className="text-slate-300 font-semibold">"{item.query}"</span>
                        </div>
                        <p className="text-[11px] text-slate-400 line-clamp-1">{item.eventForecast}</p>
                      </div>
                      <button
                        onClick={() => handleReplayPrediction(item)}
                        className="shrink-0 p-1.5 rounded-lg bg-slate-900 text-slate-400 hover:text-cyan-300 transition"
                        title="Replay Voice Speech"
                      >
                        <Play className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Text Input Fallback Bar */}
          <form onSubmit={handleManualSubmit} className="flex items-center gap-2 pt-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={textPrompt}
                onChange={(e) => setTextPrompt(e.target.value)}
                placeholder="Ask Oracle AI: 'What will happen in my next 10 minutes?'..."
                className="w-full bg-slate-900 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>
            <button
              type="submit"
              disabled={isCalculating || !textPrompt.trim()}
              className="px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition shadow-[0_0_15px_rgba(0,243,255,0.3)]"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">TRANSMIT</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
