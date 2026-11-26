import React, { useState, useEffect, useMemo } from 'react';
import { TelemetryState, OmniSenseReport, ScenarioPreset, RealityFrictionMetrics, CrisisWarning5Min } from './types';
import { SCENARIO_PRESETS } from './data/presets';
import { generateLocalPrediction, formatReportToHudText } from './utils/predictiveEngine';
import { 
  calculateRealityFriction, 
  evaluate5MinCrisis, 
  generateDominoOutcomes, 
  generateButterflyPivots,
  generateDecisionTreeMatrix 
} from './utils/quantumEngine';
import { HeaderHud } from './components/HeaderHud';
import { TelemetryInputPanel } from './components/TelemetryInputPanel';
import { ReconGroundingPanel } from './components/ReconGroundingPanel';
import { TelemetryScanPanel } from './components/TelemetryScanPanel';
import { TrajectoryTimeline } from './components/TrajectoryTimeline';
import { RiskMatrixPanel } from './components/RiskMatrixPanel';
import { InterceptProtocolsPanel } from './components/InterceptProtocolsPanel';
import { SimulationForkPanel } from './components/SimulationForkPanel';
import { BranchingDecisionTreePanel } from './components/BranchingDecisionTreePanel';
import { TerminalReportModal } from './components/TerminalReportModal';
import { LiveVoiceModal } from './components/LiveVoiceModal';
import { TacticalChatDrawer } from './components/TacticalChatDrawer';
import { SavedSimulationsDrawer } from './components/SavedSimulationsDrawer';
import { QuantumHoloOrb } from './components/QuantumHoloOrb';
import { QuantumTimeStream } from './components/QuantumTimeStream';
import { VoiceAssistantDock } from './components/VoiceAssistantDock';
import { BackendSettingsDrawer } from './components/BackendSettingsDrawer';
import { SmartwatchView } from './components/SmartwatchView';
import { MobilePhoneView } from './components/MobilePhoneView';
import { ArGlassOverlay } from './components/ArGlassOverlay';
import { TimeTravelScrubber } from './components/TimeTravelScrubber';
import { SensorPairingDrawer } from './components/SensorPairingDrawer';
import { TacticalReportModal } from './components/TacticalReportModal';
import { CyberStarfieldCanvas } from './components/CyberStarfieldCanvas';
import { OracleVoiceAssistantOverlay } from './components/OracleVoiceAssistantOverlay';
import { FloatingOracleLauncher } from './components/FloatingOracleLauncher';
import { hudAudio } from './utils/audioHud';
import { triggerHaptic } from './utils/haptics';
import { setupNativeStatusBar } from './utils/capacitorBridge';
import { runPredictiveSimulation } from './services/aiPredictionService';
import { saveTelemetryToSupabase } from './lib/supabase';
import { 
  onAuthChanged, 
  loginWithGoogle, 
  saveSimulationToCloud, 
  loadUserSimulationsFromCloud, 
  deleteSimulationFromCloud,
  SavedSimulation, 
  User 
} from './lib/firebase';
import { ShieldAlert, Zap, AlertTriangle, Radio, Bot, Sparkles } from 'lucide-react';

export default function App() {
  const initialPreset = SCENARIO_PRESETS[0];
  const [telemetry, setTelemetry] = useState<TelemetryState>(initialPreset.telemetry);
  const [activePresetId, setActivePresetId] = useState<string | null>(initialPreset.id);
  const [interceptApplied, setInterceptApplied] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [engineStatus, setEngineStatus] = useState<string>('ONLINE');
  const [copied, setCopied] = useState<boolean>(false);
  const [terminalOpen, setTerminalOpen] = useState<boolean>(false);

  // Cross-device layout state: 'desktop' | 'watch' | 'phone'
  const [currentDevice, setCurrentDevice] = useState<'desktop' | 'watch' | 'phone'>('desktop');

  // Backend & Settings Drawer State
  const [isBackendSettingsOpen, setIsBackendSettingsOpen] = useState<boolean>(false);

  // Backend Feature States
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [savedSimulations, setSavedSimulations] = useState<SavedSimulation[]>([]);
  const [isVaultOpen, setIsVaultOpen] = useState<boolean>(false);
  const [isSavingToCloud, setIsSavingToCloud] = useState<boolean>(false);
  const [isLiveVoiceOpen, setIsLiveVoiceOpen] = useState<boolean>(false);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [vaultLoading, setVaultLoading] = useState<boolean>(false);

  // Futuristic AR Glass, Sensor Drawer, Time Scrubber & Report Exporter States
  const [isArMode, setIsArMode] = useState<boolean>(false);
  const [timeTravelOffset, setTimeTravelOffset] = useState<number>(0);
  const [isSensorsDrawerOpen, setIsSensorsDrawerOpen] = useState<boolean>(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);
  const [isOracleOpen, setIsOracleOpen] = useState<boolean>(false);

  // Current simulation report
  const [report, setReport] = useState<OmniSenseReport>(() =>
    generateLocalPrediction(initialPreset.telemetry, false)
  );

  // Quantum Predictive Engine Computations
  const realityFriction: RealityFrictionMetrics = useMemo(() => {
    return calculateRealityFriction(telemetry);
  }, [telemetry]);

  const crisis5Min: CrisisWarning5Min = useMemo(() => {
    return evaluate5MinCrisis(telemetry, realityFriction.indexPct);
  }, [telemetry, realityFriction.indexPct]);

  const dominoOutcomes = useMemo(() => {
    return generateDominoOutcomes(telemetry, realityFriction.indexPct, interceptApplied);
  }, [telemetry, realityFriction.indexPct, interceptApplied]);

  const butterflyPivots = useMemo(() => {
    return generateButterflyPivots(telemetry, report, interceptApplied);
  }, [telemetry, report, interceptApplied]);

  const decisionTree = useMemo(() => {
    return generateDecisionTreeMatrix(telemetry, realityFriction.indexPct, interceptApplied);
  }, [telemetry, realityFriction.indexPct, interceptApplied]);

  // Setup iOS / Capacitor status bar on mount
  useEffect(() => {
    setupNativeStatusBar();
  }, []);

  // Firebase Auth listener
  useEffect(() => {
    const unsubscribe = onAuthChanged((user: User | null) => {
      setCurrentUser(user);
      if (user) {
        fetchSavedSimulations(user.uid);
      } else {
        setSavedSimulations([]);
      }
    });
    return () => unsubscribe();
  }, []);

  const fetchSavedSimulations = async (userId: string) => {
    setVaultLoading(true);
    try {
      const items = await loadUserSimulationsFromCloud(userId);
      setSavedSimulations(items);
    } catch (err) {
      console.error('Error fetching cloud simulations:', err);
    } finally {
      setVaultLoading(false);
    }
  };

  // Play audio alert if threat level is critical
  useEffect(() => {
    if (report.telemetryScan.environmentalThreatTier === 'CRITICAL' || crisis5Min.urgencyLevel === 'CRITICAL') {
      hudAudio.playCriticalWarning();
      triggerHaptic('warning');
    }
  }, [report.telemetryScan.environmentalThreatTier, crisis5Min.urgencyLevel]);

  // Run or recalculate simulation (OpenAI / Gemini / Server / Deterministic)
  const handleRunSimulation = async (interceptOverride?: boolean) => {
    const isIntercept = interceptOverride !== undefined ? interceptOverride : interceptApplied;
    setIsLoading(true);
    triggerHaptic('light');

    try {
      const result = await runPredictiveSimulation(telemetry, isIntercept);
      setReport(result.report);
      setEngineStatus(result.source.toUpperCase());

      // Auto-sync telemetry snapshot to Supabase if connected
      saveTelemetryToSupabase(telemetry, result.report, realityFriction.indexPct, isIntercept);
    } catch (err) {
      console.warn('Simulation runner fallback to local deterministic core:', err);
      const local = generateLocalPrediction(telemetry, isIntercept);
      setReport(local);
      setEngineStatus('LOCAL CORE');
      saveTelemetryToSupabase(telemetry, local, realityFriction.indexPct, isIntercept);
    } finally {
      setIsLoading(false);
    }
  };

  // Toggle intercept and instantly recalculate
  const handleToggleIntercept = () => {
    const next = !interceptApplied;
    triggerHaptic(next ? 'heavy' : 'medium');
    setInterceptApplied(next);
    handleRunSimulation(next);
  };

  // Select preset
  const handleSelectPreset = (preset: ScenarioPreset) => {
    setActivePresetId(preset.id);
    setTelemetry(preset.telemetry);
    const updatedReport = generateLocalPrediction(preset.telemetry, interceptApplied);
    setReport(updatedReport);
  };

  // Real-time wearable biometric update handler
  const handleBiometricUpdate = (newHeartRate: number, newStressIndex: number, newAdrenaline?: number) => {
    setTelemetry((prev) => {
      const updated: TelemetryState = {
        ...prev,
        heartRate: Math.round(newHeartRate),
        stressIndex: Math.round(newStressIndex),
        galvanicAdrenaline: newAdrenaline !== undefined ? Math.round(newAdrenaline) : prev.galvanicAdrenaline,
      };
      const updatedReport = generateLocalPrediction(updated, interceptApplied);
      setReport(updatedReport);
      return updated;
    });
  };

  // Save Simulation to Firestore
  const handleSaveToCloud = async () => {
    if (!currentUser) {
      try {
        await loginWithGoogle();
      } catch (e) {
        console.error('Login error:', e);
        return;
      }
    }

    setIsSavingToCloud(true);
    hudAudio.playBlip(1000, 0.05);

    try {
      await saveSimulationToCloud(currentUser?.uid || 'guest-operator', {
        telemetry,
        report,
        scenarioDescription: telemetry.scenarioDescription,
        threatTier: report.telemetryScan.environmentalThreatTier,
        locationType: telemetry.locationType,
        interceptApplied,
      });

      hudAudio.playScanComplete();
      if (currentUser) {
        await fetchSavedSimulations(currentUser.uid);
      }
    } catch (err) {
      console.error('Save to cloud failed:', err);
    } finally {
      setIsSavingToCloud(false);
    }
  };

  // Delete Simulation from Firestore
  const handleDeleteSimulation = async (simId: string) => {
    try {
      await deleteSimulationFromCloud(simId);
      setSavedSimulations((prev) => prev.filter((s) => s.id !== simId));
      hudAudio.playBlip(500, 0.03);
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  // Restore Simulation from Vault
  const handleRestoreSimulation = (sim: SavedSimulation) => {
    if (sim.telemetry) {
      setTelemetry(sim.telemetry);
    }
    if (sim.report) {
      setReport(sim.report);
    }
    if (sim.interceptApplied !== undefined) {
      setInterceptApplied(sim.interceptApplied);
    }
    setActivePresetId(null);
  };

  // Copy raw HUD report
  const rawHudText = useMemo(() => {
    return formatReportToHudText(report, telemetry);
  }, [report, telemetry]);

  const handleCopyReport = async () => {
    try {
      await navigator.clipboard.writeText(rawHudText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Clipboard copy failed', err);
    }
  };

  return (
    <div className="min-h-screen min-h-screen-safe bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200 cyber-grid-bg relative overflow-x-hidden pt-safe pb-safe pl-safe pr-safe">
      {/* 3D Holographic Particle Starfield & Threat-Reactive Lighting Backdrop */}
      <CyberStarfieldCanvas
        threatTier={report.telemetryScan.environmentalThreatTier}
        frictionPct={realityFriction.indexPct}
      />

      {/* Tactical Top Bar with Device Switcher, Backend Settings, Auth, Live Voice, Chat, and Saved Vault */}
      <HeaderHud
        onOpenTerminal={() => setTerminalOpen(true)}
        onCopyReport={handleCopyReport}
        copied={copied}
        threatTier={report.telemetryScan.environmentalThreatTier}
        engineStatus={engineStatus}
        onOpenLiveVoice={() => setIsLiveVoiceOpen(true)}
        onOpenChat={() => setIsChatOpen(true)}
        onOpenSavedVault={() => setIsVaultOpen(true)}
        onSaveToCloud={handleSaveToCloud}
        isSavingToCloud={isSavingToCloud}
        currentUser={currentUser}
        savedCount={savedSimulations.length}
        currentDevice={currentDevice}
        onDeviceChange={(dev) => setCurrentDevice(dev)}
        onOpenBackendSettings={() => setIsBackendSettingsOpen(true)}
        isArMode={isArMode}
        onToggleArMode={() => setIsArMode((prev) => !prev)}
        onOpenSensors={() => setIsSensorsDrawerOpen(true)}
        onOpenReportModal={() => setIsReportModalOpen(true)}
        onOpenOracle={() => setIsOracleOpen(true)}
      />

      {/* DEVICE VIEWPORT ROUTER */}
      {currentDevice === 'watch' ? (
        <SmartwatchView
          telemetry={telemetry}
          report={report}
          friction={realityFriction}
          crisis5Min={crisis5Min}
          interceptApplied={interceptApplied}
          onToggleIntercept={handleToggleIntercept}
          onVoiceTrigger={() => setIsOracleOpen(true)}
          onReturnToDesktop={() => setCurrentDevice('desktop')}
        />
      ) : currentDevice === 'phone' ? (
        <MobilePhoneView
          telemetry={telemetry}
          report={report}
          friction={realityFriction}
          crisis5Min={crisis5Min}
          interceptApplied={interceptApplied}
          onToggleIntercept={handleToggleIntercept}
          onVoiceTrigger={() => setIsOracleOpen(true)}
          onReturnToDesktop={() => setCurrentDevice('desktop')}
          onRunSimulation={() => handleRunSimulation()}
          onUpdateScenario={(text) => {
            setTelemetry((prev) => ({ ...prev, scenarioDescription: text }));
            handleRunSimulation();
          }}
        />
      ) : (
        /* DESKTOP / COMMAND CONSOLE MULTI-PANE VIEWPORT */
        <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-4 lg:p-6 space-y-5">
          {/* 5-Min Crisis Intercept Warning Banner */}
          {crisis5Min.isTriggered && (
            <div className="p-3.5 sm:p-4 rounded-2xl bg-rose-950/40 border border-rose-500/80 shadow-[0_0_25px_rgba(244,63,94,0.3)] font-mono text-xs flex flex-col md:flex-row md:items-center justify-between gap-3 holo-scanline">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-rose-900/80 border border-rose-500 text-rose-300 shrink-0">
                  <ShieldAlert className="w-6 h-6 animate-pulse text-rose-400" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-rose-300 tracking-wider uppercase">
                      5-MINUTE CRISIS WARNING INTERCEPT: {crisis5Min.alertType}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-rose-900 text-rose-200 border border-rose-600">
                      {crisis5Min.urgencyLevel}
                    </span>
                  </div>
                  <p className="text-slate-200 text-xs mt-1">
                    <strong>Trigger:</strong> {crisis5Min.triggerThreshold} &bull; <strong>Countermeasure:</strong> {crisis5Min.countermeasure}
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  hudAudio.playInterceptActive();
                  handleToggleIntercept();
                }}
                className="shrink-0 px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-bold tracking-wider uppercase flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(244,63,94,0.4)]"
              >
                <Zap className="w-4 h-4" />
                <span>{interceptApplied ? '✓ INTERCEPT ENGAGED' : 'ENGAGE 5-MIN INTERCEPT'}</span>
              </button>
            </div>
          )}

          {/* ONE-TOUCH PREDICTIVE PROMPTS BAR */}
          <div className="p-3 sm:p-4 rounded-2xl bg-slate-900/80 border border-cyan-500/40 backdrop-blur-md shadow-[0_0_25px_rgba(0,243,255,0.08)] flex flex-col md:flex-row md:items-center justify-between gap-3 font-mono">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-cyan-950/80 border border-cyan-500/50 text-cyan-300 shadow-[0_0_12px_rgba(0,243,255,0.25)]">
                <Bot className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
                  <span>ORACLE AI // PREDICTIVE PROMPTS</span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/40">
                    ONE-TOUCH
                  </span>
                </div>
                <div className="text-[11px] text-slate-400">
                  Instant voice-synthesized micro-future trajectory and reality friction scans
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => {
                  hudAudio.playVoiceActivation();
                  setIsOracleOpen(true);
                }}
                className="px-3.5 py-2 rounded-xl bg-slate-950/90 hover:bg-cyan-950/90 border border-cyan-500/40 hover:border-cyan-400 text-cyan-200 text-xs font-semibold flex items-center gap-2 transition shadow-sm hover:scale-[1.02]"
              >
                <span className="text-sm">🔮</span>
                <span>Predict Next 10 Mins</span>
              </button>
              <button
                onClick={() => {
                  hudAudio.playVoiceActivation();
                  setIsOracleOpen(true);
                }}
                className="px-3.5 py-2 rounded-xl bg-slate-950/90 hover:bg-amber-950/90 border border-amber-500/40 hover:border-amber-400 text-amber-200 text-xs font-semibold flex items-center gap-2 transition shadow-sm hover:scale-[1.02]"
              >
                <span className="text-sm">⚡</span>
                <span>Scan Friction & Stress</span>
              </button>
              <button
                onClick={() => {
                  hudAudio.playVoiceActivation();
                  setIsOracleOpen(true);
                }}
                className="px-3.5 py-2 rounded-xl bg-slate-950/90 hover:bg-emerald-950/90 border border-emerald-500/40 hover:border-emerald-400 text-emerald-200 text-xs font-semibold flex items-center gap-2 transition shadow-sm hover:scale-[1.02]"
              >
                <span className="text-sm">🛡️</span>
                <span>Immediate Countermeasure</span>
              </button>
            </div>
          </div>

          {/* Central Holographic Visualizer & Voice AI Synapse Showcase */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* 3D Hologram Neural Particle Sphere (5 cols) */}
            <div className="lg:col-span-5 flex flex-col">
              <QuantumHoloOrb
                friction={realityFriction}
                threatTier={report.telemetryScan.environmentalThreatTier}
                timeTravelOffset={timeTravelOffset}
                onOrbClick={() => {
                  handleRunSimulation();
                }}
                onCommunicateWithOracle={() => setIsOracleOpen(true)}
              />
            </div>

            {/* AI Voice Assistant & Acoustic Waveform Dock (7 cols) */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-3">
              <VoiceAssistantDock
                threatTier={report.telemetryScan.environmentalThreatTier}
                frictionIndex={realityFriction.indexPct}
                crisisCountermeasure={crisis5Min.countermeasure}
                currentScenario={telemetry.scenarioDescription}
                onScenarioSpoken={(text) => {
                  setTelemetry((prev) => ({ ...prev, scenarioDescription: text }));
                  handleRunSimulation();
                }}
              />

              {/* Tactical Recon & Grounding */}
              <ReconGroundingPanel
                locationType={telemetry.locationType}
                scenarioDescription={telemetry.scenarioDescription}
              />
            </div>
          </div>

          {/* Interactive Quantum Time Scrubber (0–60 Min Time Travel) */}
          <TimeTravelScrubber
            timeOffset={timeTravelOffset}
            onChangeTimeOffset={(val) => setTimeTravelOffset(val)}
            baseFriction={realityFriction.indexPct}
            interceptApplied={interceptApplied}
            trajectory={report.trajectory}
          />

          {/* Horizontal Quantum Time-Stream & Probability Wave Simulator */}
          <QuantumTimeStream
            trajectory={report.trajectory}
            dominoOutcomes={dominoOutcomes}
            butterflyPivots={butterflyPivots}
            telemetry={telemetry}
            interceptApplied={interceptApplied}
            onToggleIntercept={handleToggleIntercept}
          />

          {/* Telemetry Input Panel with Speech-to-Text Transcription */}
          <TelemetryInputPanel
            telemetry={telemetry}
            onChange={(newVal) => {
              setTelemetry(newVal);
              setActivePresetId(null);
            }}
            onRunSimulation={() => handleRunSimulation()}
            isLoading={isLoading}
            interceptApplied={interceptApplied}
            onToggleIntercept={handleToggleIntercept}
            activePresetId={activePresetId}
            onSelectPreset={handleSelectPreset}
          />

          {/* 1.0 & 6.0: Telemetry Scan & Omni-Index */}
          <TelemetryScanPanel
            report={report}
            telemetry={telemetry}
            realityFriction={realityFriction}
            onUpdateBiometrics={handleBiometricUpdate}
          />

          {/* 15–60M Branching Decision Tree Probability Matrix & Quick Telemetry Overrides */}
          <BranchingDecisionTreePanel
            decisionTree={decisionTree}
            telemetry={telemetry}
            interceptApplied={interceptApplied}
            onApplyPreset={(newTelemetry) => {
              setTelemetry(newTelemetry);
              setActivePresetId(null);
              handleRunSimulation();
            }}
          />

          {/* 2.0: 5–60 Minute Probability Trajectory with Trend Indicators */}
          <TrajectoryTimeline
            trajectory={report.trajectory}
            interceptApplied={interceptApplied}
          />

          {/* 3.0: Risk Vulnerability Matrix */}
          <RiskMatrixPanel riskMatrix={report.riskMatrix} />

          {/* 4.0: Intercept Protocols (Actionable Countermeasures) */}
          <InterceptProtocolsPanel
            interceptProtocols={report.interceptProtocols}
            interceptApplied={interceptApplied}
            onToggleIntercept={handleToggleIntercept}
          />

          {/* 5.0: Simulation Fork Comparison */}
          <SimulationForkPanel
            simulationFork={report.simulationFork}
            interceptApplied={interceptApplied}
          />
        </main>
      )}

      {/* Backend Database & API Key Manager Drawer */}
      <BackendSettingsDrawer
        isOpen={isBackendSettingsOpen}
        onClose={() => setIsBackendSettingsOpen(false)}
        telemetry={telemetry}
        report={report}
        onProviderChange={(provider) => {
          setEngineStatus(provider.toUpperCase());
        }}
      />

      {/* Live Voice Co-Pilot Modal (gemini-3.8-live) */}
      <LiveVoiceModal
        isOpen={isLiveVoiceOpen}
        onClose={() => setIsLiveVoiceOpen(false)}
        scenarioContext={`${telemetry.locationType} - ${telemetry.scenarioDescription}`}
      />

      {/* Multi-Turn Tactical Chat Advisor Drawer (gemini-3.5-flash / gemini-3.1-pro-preview) */}
      <TacticalChatDrawer
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        scenarioContext={`Location: ${telemetry.locationType} | Context: ${telemetry.scenarioDescription} | Threat: ${report.telemetryScan.environmentalThreatTier}`}
      />

      {/* Saved Cloud Simulations Vault (Firebase Firestore) */}
      <SavedSimulationsDrawer
        isOpen={isVaultOpen}
        onClose={() => setIsVaultOpen(false)}
        simulations={savedSimulations}
        onSelectSimulation={handleRestoreSimulation}
        onDeleteSimulation={handleDeleteSimulation}
        isLoading={vaultLoading}
      />

      {/* Terminal Monospace Modal */}
      <TerminalReportModal
        isOpen={terminalOpen}
        onClose={() => setTerminalOpen(false)}
        reportText={rawHudText}
        onCopy={handleCopyReport}
        copied={copied}
      />

      {/* AR HUD Tactical Camera Feed Overlay (Optical NVG / Thermal / Recon) */}
      <ArGlassOverlay
        isActive={isArMode}
        onClose={() => setIsArMode(false)}
        threatTier={report.telemetryScan.environmentalThreatTier}
        frictionIndex={realityFriction.indexPct}
      />

      {/* Wearable Sensor Pairing Drawer (BLE / ANT+ Mesh) */}
      <SensorPairingDrawer
        isOpen={isSensorsDrawerOpen}
        onClose={() => setIsSensorsDrawerOpen(false)}
        telemetry={telemetry}
        onSyncBiometrics={handleBiometricUpdate}
      />

      {/* Tactical PDF & Intel Dossier Exporter Modal */}
      <TacticalReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        report={report}
        telemetry={telemetry}
        realityFriction={realityFriction}
        interceptApplied={interceptApplied}
      />

      {/* Floating Action Button for Instant Oracle AI Access */}
      <FloatingOracleLauncher
        onOpenOracle={() => setIsOracleOpen(true)}
        threatTier={report.telemetryScan.environmentalThreatTier}
        isOracleOpen={isOracleOpen}
      />

      {/* Dedicated ORACLE AI Voice-First Future Predictor Overlay */}
      <OracleVoiceAssistantOverlay
        isOpen={isOracleOpen}
        onClose={() => setIsOracleOpen(false)}
        telemetry={telemetry}
        report={report}
        realityFriction={realityFriction}
        crisis5Min={crisis5Min}
        interceptApplied={interceptApplied}
        onToggleIntercept={handleToggleIntercept}
        onRunSimulation={handleRunSimulation}
        onUpdateScenario={(text) => {
          setTelemetry((prev) => ({ ...prev, scenarioDescription: text }));
          handleRunSimulation();
        }}
      />

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/90 px-4 py-3 text-center text-xs font-mono text-slate-500 holo-scanline">
        OMNI-SENSE ULTRA // QUANTUM HUD ENGINE // MULTI-DEVICE TEMPORAL HORIZON: 5–60 MINUTES
      </footer>
    </div>
  );
}
