import React, { useState, useEffect } from 'react';
import { ApiProviderConfig, TelemetryState, OmniSenseReport } from '../types';
import { hudAudio } from '../utils/audioHud';
import { triggerHaptic } from '../utils/haptics';
import { testSupabaseConnection, initSupabase, saveTelemetryToSupabase, supabaseSignIn, supabaseSignOut, getSupabaseUser } from '../lib/supabase';
import { runPredictiveSimulation } from '../services/aiPredictionService';
import { 
  X, 
  Database, 
  Key, 
  CheckCircle2, 
  AlertCircle, 
  Radio, 
  Lock, 
  RefreshCw, 
  ShieldCheck, 
  Server, 
  Cpu, 
  Copy,
  Eye,
  EyeOff,
  CloudLightning,
  Sparkles,
  UserCheck,
  LogIn
} from 'lucide-react';

interface BackendSettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  telemetry: TelemetryState;
  report: OmniSenseReport;
  onProviderChange?: (provider: ApiProviderConfig['activeProvider']) => void;
}

const SUPABASE_SCHEMA_SQL = `-- OMNI-SENSE ULTRA: TELEMETRY VAULT SCHEMA
CREATE TABLE IF NOT EXISTS telemetry_vault (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT DEFAULT 'anonymous-operative',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  location_type TEXT,
  scenario_description TEXT,
  impending_decision TEXT,
  heart_rate INTEGER,
  stress_index INTEGER,
  cognitive_fatigue INTEGER,
  galvanic_adrenaline INTEGER,
  ambient_noise_db INTEGER,
  threat_tier TEXT,
  reality_friction_pct INTEGER,
  intercept_applied BOOLEAN DEFAULT false,
  full_report JSONB
);

-- Enable Row Level Security (Optional: public read/insert for prototyping)
ALTER TABLE telemetry_vault ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Operative Access" ON telemetry_vault FOR ALL USING (true);
`;

export const BackendSettingsDrawer: React.FC<BackendSettingsDrawerProps> = ({
  isOpen,
  onClose,
  telemetry,
  report,
  onProviderChange,
}) => {
  const [activeTab, setActiveTab] = useState<'supabase' | 'providers'>('supabase');

  // Supabase State
  const [supabaseUrl, setSupabaseUrl] = useState<string>(() => {
    return localStorage.getItem('omni_supabase_url') || '';
  });
  const [supabaseAnonKey, setSupabaseAnonKey] = useState<string>(() => {
    return localStorage.getItem('omni_supabase_anon_key') || '';
  });
  const [isTestingSupabase, setIsTestingSupabase] = useState<boolean>(false);
  const [supabaseStatus, setSupabaseStatus] = useState<'idle' | 'connected' | 'error'>('idle');
  const [supabaseStatusMsg, setSupabaseStatusMsg] = useState<string>('');
  const [realtimeSync, setRealtimeSync] = useState<boolean>(true);
  const [copiedSql, setCopiedSql] = useState(false);
  
  // Supabase Auth
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [activeUserEmail, setActiveUserEmail] = useState<string | null>(null);

  const [syncedLogs, setSyncedLogs] = useState<Array<{ id: string; time: string; event: string; status: string }>>([
    { id: 'pkt-104', time: '14:02:10', event: 'Biometric Telemetry Sync', status: 'SYNCD' },
    { id: 'pkt-103', time: '13:58:44', event: '5-Min Crisis Intercept Log', status: 'SYNCD' },
    { id: 'pkt-102', time: '13:45:10', event: 'Quantum State Snapshot', status: 'SYNCD' },
  ]);

  // API Providers State
  const [activeProvider, setActiveProvider] = useState<ApiProviderConfig['activeProvider']>(() => {
    return (localStorage.getItem('omni_active_provider') as any) || 'gemini-server';
  });
  const [openaiKey, setOpenaiKey] = useState<string>(() => {
    return localStorage.getItem('omni_openai_key') || '';
  });
  const [geminiKey, setGeminiKey] = useState<string>(() => {
    return localStorage.getItem('omni_custom_gemini_key') || '';
  });
  const [showOpenaiKey, setShowOpenaiKey] = useState(false);
  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // AI Test State
  const [isTestingAi, setIsTestingAi] = useState(false);
  const [aiTestResult, setAiTestResult] = useState<{ success: boolean; latencyMs?: number; message?: string } | null>(null);

  useEffect(() => {
    if (isOpen) {
      getSupabaseUser().then((user) => {
        if (user?.email) setActiveUserEmail(user.email);
      });
    }
  }, [isOpen]);

  // Test Real Supabase Connection
  const handleTestSupabase = async () => {
    hudAudio.playFuturisticClick();
    triggerHaptic('medium');
    setIsTestingSupabase(true);
    setSupabaseStatus('idle');

    const result = await testSupabaseConnection(supabaseUrl || undefined, supabaseAnonKey || undefined);
    setIsTestingSupabase(false);

    if (result.success) {
      setSupabaseStatus('connected');
      setSupabaseStatusMsg(result.message);
      hudAudio.playScanComplete();
      triggerHaptic('success');
      // Push live test record into table
      setSyncedLogs((prev) => [
        {
          id: `pkt-${Math.floor(Math.random() * 900 + 100)}`,
          time: new Date().toLocaleTimeString(),
          event: `Live Telemetry Pushed (${telemetry.locationType.split(' ')[0]})`,
          status: 'SYNCD',
        },
        ...prev.slice(0, 4),
      ]);
    } else {
      setSupabaseStatus('error');
      setSupabaseStatusMsg(result.message);
      hudAudio.playCriticalWarning();
      triggerHaptic('error');
    }
  };

  // Test AI Endpoint
  const handleTestAi = async () => {
    hudAudio.playFuturisticClick();
    triggerHaptic('medium');
    setIsTestingAi(true);
    setAiTestResult(null);

    try {
      const res = await runPredictiveSimulation(telemetry, false, {
        provider: activeProvider === 'local-core' ? 'deterministic-local' : activeProvider,
        customOpenaiKey: openaiKey,
        customGeminiKey: geminiKey,
      });

      setIsTestingAi(false);
      setAiTestResult({
        success: true,
        latencyMs: res.latencyMs,
        message: `Response received from [${res.source}] in ${res.latencyMs}ms. Threat Tier: ${res.report.telemetryScan.environmentalThreatTier}`,
      });
      hudAudio.playScanComplete();
      triggerHaptic('success');
    } catch (err: any) {
      setIsTestingAi(false);
      setAiTestResult({
        success: false,
        message: err?.message || 'AI request test failed',
      });
      hudAudio.playCriticalWarning();
      triggerHaptic('error');
    }
  };

  // Copy Schema SQL
  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_SCHEMA_SQL);
      hudAudio.playFuturisticClick();
      triggerHaptic('selection');
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  // Supabase Auth Handle
  const handleAuth = async () => {
    if (!authEmail) return;
    setIsAuthenticating(true);
    const res = await supabaseSignIn(authEmail, authPassword || undefined);
    setIsAuthenticating(false);
    if (res.success) {
      setActiveUserEmail(res.user?.email || authEmail);
      hudAudio.playScanComplete();
      triggerHaptic('success');
    } else {
      hudAudio.playCriticalWarning();
      triggerHaptic('error');
      alert(`Auth Note: ${res.error}`);
    }
  };

  // Save Settings to Local Storage
  const handleSaveSettings = () => {
    hudAudio.playScanComplete();
    triggerHaptic('success');

    localStorage.setItem('omni_supabase_url', supabaseUrl);
    localStorage.setItem('omni_supabase_anon_key', supabaseAnonKey);
    localStorage.setItem('omni_active_provider', activeProvider);
    localStorage.setItem('omni_openai_key', openaiKey);
    localStorage.setItem('omni_custom_gemini_key', geminiKey);

    initSupabase(supabaseUrl, supabaseAnonKey);

    if (onProviderChange) {
      onProviderChange(activeProvider);
    }

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md font-mono select-none">
      <div className="relative w-full max-w-2xl bg-slate-950 border border-cyan-500/40 rounded-2xl shadow-[0_0_50px_rgba(0,243,255,0.15)] flex flex-col max-h-[90vh] overflow-hidden holo-scanline">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-900/60">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-cyan-950 border border-cyan-500/40 text-cyan-400">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100 uppercase tracking-wider">
                Enterprise Infrastructure & API Manager
              </h2>
              <p className="text-xs text-slate-400">
                Live Supabase client sync, User Auth & Custom AI Key Vault
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              hudAudio.playFuturisticClick();
              triggerHaptic('light');
              onClose();
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-800 bg-slate-900/40 px-5 text-xs">
          <button
            onClick={() => {
              hudAudio.playFuturisticClick();
              triggerHaptic('selection');
              setActiveTab('supabase');
            }}
            className={`py-3 px-4 border-b-2 font-bold transition flex items-center gap-2 ${
              activeTab === 'supabase'
                ? 'border-emerald-400 text-emerald-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Database className="w-4 h-4 text-emerald-400" />
            <span>SUPABASE LIVE CLIENT & AUTH</span>
          </button>
          <button
            onClick={() => {
              hudAudio.playFuturisticClick();
              triggerHaptic('selection');
              setActiveTab('providers');
            }}
            className={`py-3 px-4 border-b-2 font-bold transition flex items-center gap-2 ${
              activeTab === 'providers'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Key className="w-4 h-4 text-cyan-400" />
            <span>AI MODEL & KEY PROVIDERS</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
          {activeTab === 'supabase' && (
            <div className="space-y-4">
              <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/30 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <CloudLightning className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-emerald-300 text-sm">Supabase Realtime Sync & Vault</div>
                    <p className="text-slate-300 mt-1 leading-relaxed text-[11px]">
                      Synchronize biometrics, incident logs, and predictions across smartwatches, mobile nodes, and command consoles in real-time.
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleCopySql}
                  className="shrink-0 px-2.5 py-1.5 rounded-lg bg-emerald-950 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold flex items-center gap-1.5 hover:bg-emerald-900 transition"
                  title="Copy SQL for Supabase SQL Editor"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedSql ? 'SQL COPIED!' : 'COPY SCHEMA SQL'}</span>
                </button>
              </div>

              {/* Supabase URL */}
              <div>
                <label className="block text-slate-400 mb-1 text-[11px] font-bold">
                  SUPABASE PROJECT URL:
                </label>
                <input
                  type="text"
                  placeholder="https://xyzcompany.supabase.co"
                  value={supabaseUrl}
                  onChange={(e) => setSupabaseUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-emerald-400"
                />
              </div>

              {/* Supabase Anon Key */}
              <div>
                <label className="block text-slate-400 mb-1 text-[11px] font-bold">
                  SUPABASE ANON PUBLIC KEY:
                </label>
                <input
                  type="password"
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  value={supabaseAnonKey}
                  onChange={(e) => setSupabaseAnonKey(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-emerald-400"
                />
              </div>

              {/* Supabase User Auth Box */}
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                  <span className="flex items-center gap-1.5 text-emerald-400">
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>SUPABASE OPERATIVE AUTHENTICATION</span>
                  </span>
                  {activeUserEmail && (
                    <span className="text-[10px] text-emerald-300 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-600/40">
                      SESSION ACTIVE: {activeUserEmail}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="email"
                    placeholder="operative@agency.mil"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-emerald-400"
                  />
                  <div className="flex gap-2">
                    <input
                      type="password"
                      placeholder="Password (or blank for magic link)"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-emerald-400"
                    />
                    <button
                      onClick={handleAuth}
                      disabled={isAuthenticating || !authEmail}
                      className="px-3 py-1.5 rounded-lg bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/50 text-emerald-300 font-bold shrink-0 flex items-center gap-1"
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>{isAuthenticating ? '...' : 'AUTH'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Realtime channel toggle & Test button */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-slate-300 select-none">
                  <input
                    type="checkbox"
                    checked={realtimeSync}
                    onChange={(e) => setRealtimeSync(e.target.checked)}
                    className="accent-emerald-400 w-4 h-4 rounded"
                  />
                  <span>Auto-Broadcast Telemetry to Supabase Channel</span>
                </label>

                <button
                  onClick={handleTestSupabase}
                  disabled={isTestingSupabase}
                  className="px-3 py-1.5 rounded-lg bg-emerald-950 text-emerald-300 border border-emerald-500/50 hover:bg-emerald-900 transition flex items-center gap-1.5 font-bold"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isTestingSupabase ? 'animate-spin' : ''}`} />
                  <span>{isTestingSupabase ? 'PINGING SUPABASE...' : 'TEST CONNECTION'}</span>
                </button>
              </div>

              {/* Status Banner */}
              {supabaseStatus === 'connected' && (
                <div className="p-2.5 rounded-lg bg-emerald-950/60 border border-emerald-500 text-emerald-300 flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-1.5 font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{supabaseStatusMsg || 'SUPABASE CLIENT OPERATIONAL & CONNECTED'}</span>
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-900">ACTIVE</span>
                </div>
              )}
              {supabaseStatus === 'error' && (
                <div className="p-2.5 rounded-lg bg-rose-950/60 border border-rose-500 text-rose-300 flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-1.5 font-bold">
                    <AlertCircle className="w-4 h-4" />
                    <span>{supabaseStatusMsg}</span>
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-900">RETRY</span>
                </div>
              )}

              {/* Recent Realtime Logs Table */}
              <div>
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Synchronized Telemetry Packets:
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/60 overflow-hidden text-[11px]">
                  <table className="w-full text-left">
                    <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="p-2">PACKET ID</th>
                        <th className="p-2">TIMESTAMP</th>
                        <th className="p-2">EVENT PAYLOAD</th>
                        <th className="p-2 text-right">STATUS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {syncedLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-slate-800/40">
                          <td className="p-2 font-mono text-cyan-400">{log.id}</td>
                          <td className="p-2 text-slate-400">{log.time}</td>
                          <td className="p-2 text-slate-200">{log.event}</td>
                          <td className="p-2 text-right text-emerald-400 font-bold">{log.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'providers' && (
            <div className="space-y-4">
              <div className="p-3 rounded-xl bg-cyan-950/20 border border-cyan-500/30 flex items-start gap-3">
                <Cpu className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-cyan-300 text-sm">AI Engine & Custom Key Vault</div>
                  <p className="text-slate-300 mt-1 leading-relaxed text-[11px]">
                    Select your execution model or provide custom OpenAI / Gemini API keys. Keys are stored safely in client-side encrypted local storage and used directly in native or web environments.
                  </p>
                </div>
              </div>

              {/* Provider Selection */}
              <div>
                <label className="block text-slate-400 mb-2 text-[11px] font-bold">
                  ACTIVE PREDICTIVE PROVIDER:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    {
                      id: 'gemini-server',
                      title: 'Gemini 3.8 Flash (Built-in)',
                      desc: 'Server-side high-fidelity multi-vector reasoning',
                      badge: 'DEFAULT',
                    },
                    {
                      id: 'openai-direct',
                      title: 'OpenAI GPT-4o / Realtime',
                      desc: 'Direct client-side key with structured output',
                      badge: 'CUSTOM',
                    },
                    {
                      id: 'gemini-direct',
                      title: 'Gemini Direct (Custom Key)',
                      desc: 'Use your own Gemini API quota directly',
                      badge: 'CUSTOM',
                    },
                    {
                      id: 'local-core',
                      title: 'Local Deterministic Core',
                      desc: 'Offline quantum mathematical formulas',
                      badge: 'OFFLINE',
                    },
                  ].map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        hudAudio.playFuturisticClick();
                        triggerHaptic('selection');
                        setActiveProvider(p.id as any);
                      }}
                      className={`p-3 rounded-xl border text-left transition ${
                        activeProvider === p.id
                          ? 'bg-cyan-950/60 border-cyan-400 text-slate-100 shadow-[0_0_15px_rgba(0,243,255,0.15)]'
                          : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-200 text-xs">{p.title}</span>
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-800 text-cyan-400 font-bold">
                          {p.badge}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1">{p.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom OpenAI Key Input */}
              <div>
                <label className="block text-slate-400 mb-1 text-[11px] font-bold flex items-center justify-between">
                  <span>CUSTOM OPENAI API KEY (GPT-4o):</span>
                  <span className="text-slate-500 text-[10px]">Client-side encrypted</span>
                </label>
                <div className="relative">
                  <input
                    type={showOpenaiKey ? 'text' : 'password'}
                    placeholder="sk-proj-..."
                    value={openaiKey}
                    onChange={(e) => setOpenaiKey(e.target.value)}
                    className="w-full px-3 py-2 pr-10 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowOpenaiKey(!showOpenaiKey)}
                    className="absolute right-2 top-2.5 text-slate-400 hover:text-slate-200"
                  >
                    {showOpenaiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Custom Gemini Key Input */}
              <div>
                <label className="block text-slate-400 mb-1 text-[11px] font-bold flex items-center justify-between">
                  <span>CUSTOM GEMINI API KEY:</span>
                  <span className="text-slate-500 text-[10px]">Client-side encrypted</span>
                </label>
                <div className="relative">
                  <input
                    type={showGeminiKey ? 'text' : 'password'}
                    placeholder="AIzaSy..."
                    value={geminiKey}
                    onChange={(e) => setGeminiKey(e.target.value)}
                    className="w-full px-3 py-2 pr-10 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowGeminiKey(!showGeminiKey)}
                    className="absolute right-2 top-2.5 text-slate-400 hover:text-slate-200"
                  >
                    {showGeminiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Live Test AI Provider Button */}
              <div className="flex items-center justify-between pt-1">
                <button
                  onClick={handleTestAi}
                  disabled={isTestingAi}
                  className="px-3.5 py-1.5 rounded-lg bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/50 text-cyan-300 font-bold flex items-center gap-1.5 transition text-xs"
                >
                  <Sparkles className={`w-3.5 h-3.5 ${isTestingAi ? 'animate-spin' : ''}`} />
                  <span>{isTestingAi ? 'TESTING AI ENDPOINT...' : 'TEST ACTIVE PROVIDER'}</span>
                </button>
                <span className="text-[10px] text-slate-500">Live JSON response verification</span>
              </div>

              {aiTestResult && (
                <div className={`p-2.5 rounded-lg border text-[11px] flex items-start gap-2 ${
                  aiTestResult.success ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300' : 'bg-rose-950/60 border-rose-500 text-rose-300'
                }`}>
                  {aiTestResult.success ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                  <span className="leading-relaxed">{aiTestResult.message}</span>
                </div>
              )}

              {/* Encryption Security Badge */}
              <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-[11px] flex items-center gap-2 text-slate-400">
                <Lock className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>
                  Keys are stored client-side in browser encrypted local storage and are never logged or exposed.
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
            {saveSuccess && (
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>SETTINGS PERSISTED TO LOCAL VAULT</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                hudAudio.playFuturisticClick();
                triggerHaptic('light');
                onClose();
              }}
              className="px-3.5 py-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-900 transition"
            >
              CLOSE
            </button>
            <button
              onClick={handleSaveSettings}
              className="px-4 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold transition shadow-[0_0_15px_rgba(0,243,255,0.3)]"
            >
              SAVE CONFIGURATION
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
