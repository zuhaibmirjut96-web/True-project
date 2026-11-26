import React, { useEffect, useState } from 'react';
import { 
  Activity, 
  ShieldAlert, 
  Volume2, 
  VolumeX, 
  Copy, 
  Check, 
  Terminal, 
  Radio, 
  MessageSquare, 
  Cloud, 
  LogIn, 
  LogOut, 
  History, 
  Save, 
  Mic,
  Watch,
  Smartphone,
  Monitor,
  Settings,
  Sparkles,
  Glasses,
  Bluetooth,
  FileText,
  Eye,
  Bot
} from 'lucide-react';
import { hudAudio } from '../utils/audioHud';
import { loginWithGoogle, logoutUser, User } from '../lib/firebase';

interface HeaderHudProps {
  onOpenTerminal: () => void;
  onCopyReport: () => void;
  copied: boolean;
  threatTier: 'NOMINAL' | 'ELEVATED' | 'HIGH' | 'CRITICAL';
  engineStatus: string;
  onOpenLiveVoice: () => void;
  onOpenChat: () => void;
  onOpenSavedVault: () => void;
  onSaveToCloud: () => void;
  isSavingToCloud: boolean;
  currentUser: User | null;
  savedCount: number;
  currentDevice: 'watch' | 'phone' | 'desktop';
  onDeviceChange: (device: 'watch' | 'phone' | 'desktop') => void;
  onOpenBackendSettings: () => void;
  isArMode?: boolean;
  onToggleArMode?: () => void;
  onOpenSensors?: () => void;
  onOpenReportModal?: () => void;
  onOpenOracle?: () => void;
}

export const HeaderHud: React.FC<HeaderHudProps> = ({
  onOpenTerminal,
  onCopyReport,
  copied,
  threatTier,
  engineStatus,
  onOpenLiveVoice,
  onOpenChat,
  onOpenSavedVault,
  onSaveToCloud,
  isSavingToCloud,
  currentUser,
  savedCount,
  currentDevice,
  onDeviceChange,
  onOpenBackendSettings,
  isArMode = false,
  onToggleArMode,
  onOpenSensors,
  onOpenReportModal,
  onOpenOracle,
}) => {
  const [currentTime, setCurrentTime] = useState<string>('');
  const [audioEnabled, setAudioEnabled] = useState<boolean>(true);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setCurrentTime(now.toTimeString().split(' ')[0] + '.' + String(Math.floor(now.getMilliseconds() / 100)));
    };
    update();
    const interval = setInterval(update, 100);
    return () => clearInterval(interval);
  }, []);

  const toggleAudio = () => {
    const next = !audioEnabled;
    setAudioEnabled(next);
    hudAudio.enabled = next;
    if (next) hudAudio.playBlip(750, 0.05);
  };

  const threatColor =
    threatTier === 'CRITICAL'
      ? 'border-red-500/60 bg-red-500/10 text-red-400 shadow-[0_0_10px_rgba(244,63,94,0.3)]'
      : threatTier === 'HIGH'
      ? 'border-amber-500/60 bg-amber-500/10 text-amber-300'
      : threatTier === 'ELEVATED'
      ? 'border-yellow-500/50 bg-yellow-500/10 text-yellow-300'
      : 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400';

  return (
    <header className="border-b border-cyan-500/20 bg-slate-950/95 backdrop-blur-md sticky top-0 z-40 px-3 sm:px-4 lg:px-6 py-2.5 holo-scanline">
      <div className="max-w-7xl mx-auto flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        {/* Title, Branding & Device Viewport Switcher */}
        <div className="flex flex-wrap items-center justify-between sm:justify-start gap-3">
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-cyan-950/60 border border-cyan-500/40 text-cyan-400 shadow-[0_0_12px_rgba(0,243,255,0.25)] shrink-0">
              <Activity className="w-5 h-5 animate-pulse text-cyan-300" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold tracking-wider text-slate-100 font-mono uppercase flex items-center gap-1.5">
                  <span>Omni-Sense Ultra</span>
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                </h1>
                <span className="text-[10px] sm:text-[11px] font-mono px-1.5 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-500/40">
                  QUANTUM HUD
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-400 tracking-wide font-mono line-clamp-1">
                5-to-60m Quantum Predictive Engine • Reality Friction & Crisis Intercept
              </p>
            </div>
          </div>

          {/* Adaptive Viewport Switcher (Smartwatch, Phone, Tablet/Desktop) */}
          <div className="flex items-center p-1 rounded-xl bg-slate-900 border border-slate-800 font-mono text-[11px]">
            <button
              onClick={() => {
                hudAudio.playFuturisticClick();
                onDeviceChange('watch');
              }}
              className={`px-2 py-1 rounded-lg flex items-center gap-1 transition ${
                currentDevice === 'watch'
                  ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Switch to Smartwatch 1:1 Viewport"
            >
              <Watch className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">WATCH</span>
            </button>
            <button
              onClick={() => {
                hudAudio.playFuturisticClick();
                onDeviceChange('phone');
              }}
              className={`px-2 py-1 rounded-lg flex items-center gap-1 transition ${
                currentDevice === 'phone'
                  ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Switch to Mobile 9:16 Vertical Viewport"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">MOBILE</span>
            </button>
            <button
              onClick={() => {
                hudAudio.playFuturisticClick();
                onDeviceChange('desktop');
              }}
              className={`px-2 py-1 rounded-lg flex items-center gap-1 transition ${
                currentDevice === 'desktop'
                  ? 'bg-cyan-950 text-cyan-300 border border-cyan-500/50 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Switch to Desktop / Command Console Viewport"
            >
              <Monitor className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">CONSOLE</span>
            </button>
          </div>
        </div>

        {/* Tactical status & action controls */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs font-mono">
          {/* Real-time Clock */}
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900/80 border border-slate-800 text-slate-300">
            <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span className="text-slate-500">CLK:</span>
            <span className="text-cyan-300 font-semibold">{currentTime || '00:00:00.0'}</span>
          </div>

          {/* AR HUD Glass Mode Toggle */}
          {onToggleArMode && (
            <button
              onClick={() => {
                hudAudio.playFuturisticClick();
                onToggleArMode();
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border font-bold transition ${
                isArMode
                  ? 'bg-cyan-400 text-slate-950 border-cyan-300 shadow-[0_0_15px_rgba(0,243,255,0.6)] animate-pulse'
                  : 'bg-cyan-950/70 border-cyan-500/60 text-cyan-300 hover:bg-cyan-900/80 shadow-[0_0_10px_rgba(0,243,255,0.15)]'
              }`}
              title="Toggle AR HUD Optical Camera Feed Overlay (Optical NVG / Thermal / Cyber-Recon)"
            >
              <Eye className={`w-3.5 h-3.5 ${isArMode ? 'text-slate-950' : 'text-cyan-400'}`} />
              <span className="hidden sm:inline">AR HUD VIEW</span>
            </button>
          )}

          {/* Live Sensor Pairing Modal Button */}
          {onOpenSensors && (
            <button
              onClick={() => {
                hudAudio.playFuturisticClick();
                onOpenSensors();
              }}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900 border border-slate-700 text-slate-200 hover:text-cyan-300 hover:border-cyan-500/50 transition"
              title="Pair BLE & ANT+ Wearables (Apple Watch, Oura, Garmin, Whoop)"
            >
              <Bluetooth className="w-3.5 h-3.5 text-cyan-400" />
              <span className="font-bold hidden sm:inline">LIVE SENSORS</span>
            </button>
          )}

          {/* Tactical Intel Report Exporter */}
          {onOpenReportModal && (
            <button
              onClick={() => {
                hudAudio.playFuturisticClick();
                onOpenReportModal();
              }}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900 border border-slate-700 text-slate-200 hover:text-cyan-300 hover:border-cyan-500/50 transition"
              title="Export Print-Ready 60-Minute Tactical Intel PDF Dossier"
            >
              <FileText className="w-3.5 h-3.5 text-cyan-400" />
              <span className="font-bold hidden sm:inline">EXPORT INTEL</span>
            </button>
          )}

          {/* Threat Tier */}
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border font-semibold ${threatColor}`}>
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>THREAT: {threatTier}</span>
          </div>

          {/* Dedicated ORACLE AI Voice Assistant Button */}
          {onOpenOracle && (
            <button
              onClick={() => {
                hudAudio.playVoiceActivation();
                onOpenOracle();
              }}
              className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-gradient-to-r from-cyan-950 via-slate-900 to-violet-950 border border-cyan-400 text-cyan-200 hover:text-white hover:border-cyan-300 transition shadow-[0_0_15px_rgba(0,243,255,0.4)] animate-pulse"
              title="Communicate with ORACLE AI (Voice-First Future Predictor)"
            >
              <Bot className="w-3.5 h-3.5 text-cyan-300" />
              <span className="font-bold tracking-wider">ORACLE AI</span>
            </button>
          )}

          {/* Backend Settings & Supabase Button */}
          <button
            onClick={() => {
              hudAudio.playFuturisticClick();
              onOpenBackendSettings();
            }}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-950/70 border border-emerald-500/60 text-emerald-300 hover:bg-emerald-900/80 transition shadow-[0_0_10px_rgba(16,185,129,0.2)]"
            title="Configure Supabase Database, Realtime Vault & Custom API Keys"
          >
            <Settings className="w-3.5 h-3.5 text-emerald-400" />
            <span className="font-bold hidden sm:inline">BACKEND</span>
          </button>

          {/* Gemini Live Voice Co-Pilot Button */}
          <button
            onClick={onOpenLiveVoice}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-950/70 border border-rose-500/60 text-rose-300 hover:bg-rose-900/80 transition shadow-[0_0_10px_rgba(244,63,94,0.2)]"
            title="Launch Real-Time Conversational Voice Co-Pilot (gemini-3.8-live)"
          >
            <Mic className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
            <span className="font-bold">LIVE VOICE</span>
          </button>

          {/* Tactical Chat AI Button */}
          <button
            onClick={onOpenChat}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-cyan-950/70 border border-cyan-500/60 text-cyan-300 hover:bg-cyan-900/80 transition"
            title="Open Multi-Turn Tactical AI Advisor"
          >
            <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
            <span className="font-bold">AI CHAT</span>
          </button>

          {/* Save to Firestore Button */}
          <button
            onClick={onSaveToCloud}
            disabled={isSavingToCloud}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900 border border-slate-700 text-slate-200 hover:text-emerald-300 hover:border-emerald-500/60 transition disabled:opacity-50"
            title="Persist Active Simulation Snapshot to Cloud Firestore"
          >
            <Save className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">SAVE TO CLOUD</span>
          </button>

          {/* Saved Vault Drawer Toggle */}
          <button
            onClick={onOpenSavedVault}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900 border border-slate-700 text-slate-300 hover:text-cyan-300 hover:border-cyan-500/50 transition"
            title="View Saved Simulations in Cloud Vault"
          >
            <History className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">VAULT</span>
            {savedCount > 0 && (
              <span className="px-1 py-0.2 rounded-full bg-cyan-900 text-cyan-300 text-[10px] font-bold">
                {savedCount}
              </span>
            )}
          </button>

          {/* Audio toggle */}
          <button
            onClick={toggleAudio}
            title={audioEnabled ? 'Mute Audio Cues' : 'Unmute Audio Cues'}
            className="p-1.5 rounded-md bg-slate-900 border border-slate-800 text-slate-400 hover:text-cyan-300 transition"
          >
            {audioEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 text-slate-500" />}
          </button>

          {/* Copy HUD */}
          <button
            onClick={onCopyReport}
            title="Copy Raw HUD Telemetry Report"
            className="p-1.5 sm:px-2.5 sm:py-1 rounded-md bg-slate-900 border border-slate-800 text-slate-300 hover:text-cyan-300 transition flex items-center gap-1.5"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
            <span className="hidden md:inline">{copied ? 'COPIED' : 'COPY'}</span>
          </button>

          {/* Terminal view */}
          <button
            onClick={onOpenTerminal}
            title="Open Monospace HUD View"
            className="p-1.5 sm:px-2 sm:py-1 rounded-md bg-slate-900 border border-slate-800 text-slate-300 hover:text-cyan-300 transition flex items-center gap-1"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span className="hidden md:inline">HUD</span>
          </button>

          {/* Firebase Auth Sign In / User Profile */}
          {currentUser ? (
            <div className="flex items-center gap-1.5 pl-1">
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-[11px]">
                <Cloud className="w-3 h-3 text-emerald-400" />
                <span className="truncate max-w-[90px]">{currentUser.displayName || currentUser.email?.split('@')[0]}</span>
              </div>
              <button
                onClick={() => logoutUser()}
                title="Sign Out of Firebase Auth"
                className="p-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-red-400 border border-slate-800 transition"
              >
                <LogOut className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => loginWithGoogle()}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-950/70 border border-emerald-500/50 text-emerald-300 hover:bg-emerald-900/80 transition text-xs font-bold"
              title="Sign in with Google using Firebase Authentication"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>SIGN IN</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
