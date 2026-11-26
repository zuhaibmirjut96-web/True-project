import React, { useState, useEffect, useRef } from 'react';
import { OmniSenseReport, TelemetryState, RealityFrictionMetrics } from '../types';
import { ShieldAlert, Gauge, Activity, Radio, AlertCircle, Clock, Trash2, History, AlertTriangle } from 'lucide-react';
import { BiometricHeatmap } from './BiometricHeatmap';
import { RealtimeBiometricStream } from './RealtimeBiometricStream';

interface TelemetryScanPanelProps {
  report: OmniSenseReport;
  telemetry?: TelemetryState;
  realityFriction?: RealityFrictionMetrics;
  onUpdateBiometrics?: (heartRate: number, stressIndex: number, galvanicAdrenaline?: number) => void;
}

interface CriticalAlertEntry {
  id: string;
  timestamp: string;
  vitalClassification: string;
  entropy: number;
  vulnerabilitySnippet: string;
  signature: string;
}

const STORAGE_KEY = 'omnisense_critical_alert_history_session';

export const TelemetryScanPanel: React.FC<TelemetryScanPanelProps> = ({ 
  report,
  telemetry,
  realityFriction,
  onUpdateBiometrics,
}) => {
  const { telemetryScan, systemConfidenceRating, trajectory } = report;

  // Track the last 5 times an environmental threat level hit 'CRITICAL' during the current session
  const [criticalHistory, setCriticalHistory] = useState<CriticalAlertEntry[]>(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Unable to load critical alert history from sessionStorage:', e);
    }
    return [];
  });

  const lastLoggedSigRef = useRef<string | null>(null);

  // Monitor threat tier and record when 'CRITICAL' is hit
  useEffect(() => {
    if (telemetryScan.environmentalThreatTier === 'CRITICAL') {
      const signature = `${telemetryScan.vitalClassification}_${telemetryScan.baselineEntropy}_${telemetryScan.vulnerabilitySummary.slice(0, 40)}`;

      if (lastLoggedSigRef.current !== signature) {
        lastLoggedSigRef.current = signature;

        const newEntry: CriticalAlertEntry = {
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          vitalClassification: telemetryScan.vitalClassification,
          entropy: telemetryScan.baselineEntropy,
          vulnerabilitySnippet: telemetryScan.vulnerabilitySummary.length > 55
            ? `${telemetryScan.vulnerabilitySummary.slice(0, 55)}...`
            : telemetryScan.vulnerabilitySummary,
          signature,
        };

        setCriticalHistory((prev) => {
          // Avoid duplicate adjacent logs
          const filtered = prev.filter((item) => item.signature !== signature);
          const updated = [newEntry, ...filtered].slice(0, 5);
          try {
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
          } catch (e) {
            console.warn('SessionStorage write failed:', e);
          }
          return updated;
        });
      }
    }
  }, [telemetryScan.environmentalThreatTier, telemetryScan.vitalClassification, telemetryScan.baselineEntropy, telemetryScan.vulnerabilitySummary]);

  const handleClearHistory = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCriticalHistory([]);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.warn('SessionStorage clear failed:', e);
    }
  };

  const threatColor =
    telemetryScan.environmentalThreatTier === 'CRITICAL'
      ? 'text-red-400 border-red-500 bg-red-950/40'
      : telemetryScan.environmentalThreatTier === 'HIGH'
      ? 'text-amber-400 border-amber-500 bg-amber-950/40'
      : telemetryScan.environmentalThreatTier === 'ELEVATED'
      ? 'text-yellow-400 border-yellow-500 bg-yellow-950/40'
      : 'text-emerald-400 border-emerald-500 bg-emerald-950/40';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* 1.0 Telemetry & Context Scan */}
      <section className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-xl p-4 lg:p-5 shadow-lg flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-slate-800/80">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-cyan-400 animate-pulse" />
              <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-200">
                [1.0] Telemetry & Context Scan
              </h2>
            </div>
            <span className="text-[11px] font-mono text-slate-400">
              Real-Time Bio-Environmental Intake
            </span>
          </div>

          {/* Real-time Wearable Biometric Integration Stream */}
          {telemetry && onUpdateBiometrics && (
            <RealtimeBiometricStream
              telemetry={telemetry}
              realityFriction={realityFriction}
              onUpdateBiometrics={onUpdateBiometrics}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
            <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800/80 font-mono text-xs">
              <span className="text-[10px] text-slate-400 block mb-1">VITAL CLASSIFICATION</span>
              <div className="flex items-center gap-1.5 font-bold text-slate-200">
                <Activity className="w-3.5 h-3.5 text-rose-400" />
                <span className="truncate">{telemetryScan.vitalClassification}</span>
              </div>
            </div>

            <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800/80 font-mono text-xs">
              <span className="text-[10px] text-slate-400 block mb-1">ENVIRONMENT THREAT TIER</span>
              <span className={`inline-block px-2 py-0.5 rounded border font-bold text-xs ${threatColor}`}>
                [{telemetryScan.environmentalThreatTier}]
              </span>
            </div>

            <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800/80 font-mono text-xs">
              <span className="text-[10px] text-slate-400 block mb-1">BASELINE ENTROPY SCORE</span>
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-200 text-sm">{telemetryScan.baselineEntropy} / 100</span>
                <span className="text-[10px] text-slate-500">CHAOS FLUIDITY</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-800/80 font-mono text-xs text-slate-300 leading-relaxed mb-1">
            <span className="text-cyan-400 font-semibold block text-[10px] uppercase tracking-wider mb-1">
              Vulnerability Assessment:
            </span>
            {telemetryScan.vulnerabilitySummary}
          </div>
        </div>

        {/* Integrated D3-Based Heatmap Visualization across 5–60 minute window */}
        {trajectory && trajectory.length > 0 && (
          <BiometricHeatmap
            trajectory={trajectory}
            baselineEntropy={telemetryScan.baselineEntropy}
          />
        )}
      </section>

      {/* 6.0 Omni-Index System Confidence & Critical Alert History */}
      <section className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 lg:p-5 shadow-lg flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-slate-800/80">
            <div className="flex items-center gap-2">
              <Gauge className="w-4 h-4 text-cyan-400" />
              <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-200">
                [6.0] Omni-Index
              </h2>
            </div>
            <span className="text-[11px] font-mono text-cyan-400 font-bold">
              {systemConfidenceRating.confidenceScorePct}% CONFIDENCE
            </span>
          </div>

          <div className="space-y-3 font-mono text-xs mb-4">
            {/* Input Data Variability - Driving Model Confidence */}
            <div className="bg-slate-950/60 p-2.5 rounded border border-slate-800">
              <div className="flex justify-between text-slate-400 text-[11px] mb-1">
                <span>INPUT DATA VARIABILITY:</span>
                <span className={`font-bold ${
                  (systemConfidenceRating.inputVariabilityPct ?? 22) > 60
                    ? 'text-rose-400'
                    : (systemConfidenceRating.inputVariabilityPct ?? 22) > 35
                    ? 'text-amber-400'
                    : 'text-emerald-400'
                }`}>
                  {systemConfidenceRating.inputVariabilityPct ?? 22}%
                </span>
              </div>
              <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    (systemConfidenceRating.inputVariabilityPct ?? 22) > 60
                      ? 'bg-rose-500'
                      : (systemConfidenceRating.inputVariabilityPct ?? 22) > 35
                      ? 'bg-amber-500'
                      : 'bg-emerald-500'
                  }`}
                  style={{ width: `${systemConfidenceRating.inputVariabilityPct ?? 22}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span>Model Calibration Basis</span>
                <span>
                  {(systemConfidenceRating.inputVariabilityPct ?? 22) > 60
                    ? 'HIGH SCATTER'
                    : (systemConfidenceRating.inputVariabilityPct ?? 22) > 35
                    ? 'MODERATE VARIANCE'
                    : 'TIGHT HOMEOSTASIS'}
                </span>
              </div>
            </div>

            <div className="bg-slate-950/60 p-2.5 rounded border border-slate-800">
              <div className="flex justify-between text-slate-400 text-[11px] mb-1">
                <span>SIMULATION ENTROPY:</span>
                <span className="text-slate-200 font-bold">{systemConfidenceRating.chaosFactor}%</span>
              </div>
              <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-cyan-500"
                  style={{ width: `${systemConfidenceRating.chaosFactor}%` }}
                />
              </div>
            </div>

            <div className="bg-slate-950/60 p-2.5 rounded border border-slate-800">
              <span className="text-[10px] text-slate-400 block mb-0.5">CRITICAL VOLATILITY TRIGGER:</span>
              <div className="flex items-center gap-1.5 text-amber-400 font-semibold text-xs">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{systemConfidenceRating.volatileVariableAlert}</span>
              </div>
            </div>

            <div className="bg-slate-950/60 p-2.5 rounded border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 block">TIME-TO-INFLECTION</span>
                <span className="text-cyan-300 font-bold text-sm">
                  {systemConfidenceRating.timeToInflectionMinutes} MINUTES
                </span>
              </div>
              <Clock className="w-5 h-5 text-cyan-500/60" />
            </div>
          </div>
        </div>

        {/* Small 'Critical Alert History' Log (Tracking last 5 times environmental threat hit CRITICAL during session) */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-3 font-mono">
          <div className="flex items-center justify-between gap-1 mb-2 pb-1.5 border-b border-slate-800/80">
            <div className="flex items-center gap-1.5">
              <ShieldAlert className={`w-3.5 h-3.5 ${criticalHistory.length > 0 ? 'text-red-400 animate-pulse' : 'text-slate-500'}`} />
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-200">
                Critical Alert History
              </span>
              <span className={`text-[9px] px-1.5 py-0.2 rounded border font-semibold ${
                criticalHistory.length > 0
                  ? 'bg-red-950/80 text-red-300 border-red-500/40'
                  : 'bg-slate-900 text-slate-400 border-slate-800'
              }`}>
                {criticalHistory.length}/5
              </span>
            </div>

            {criticalHistory.length > 0 && (
              <button
                type="button"
                onClick={handleClearHistory}
                className="text-[10px] text-slate-400 hover:text-red-400 transition-colors flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-slate-900"
                title="Reset session critical alert log"
              >
                <Trash2 className="w-3 h-3" />
                <span>CLEAR</span>
              </button>
            )}
          </div>

          {criticalHistory.length === 0 ? (
            <div className="py-2.5 text-center text-[10px] text-slate-500 flex flex-col items-center gap-1">
              <span className="text-emerald-400/80 font-semibold">[NOMINAL PROTOCOL]</span>
              <span>No CRITICAL environmental threat events recorded in this session.</span>
            </div>
          ) : (
            <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
              {criticalHistory.map((item, idx) => (
                <div
                  key={item.id}
                  className="bg-slate-900/90 border border-red-950/80 hover:border-red-500/40 rounded p-2 text-[10px] transition-colors"
                >
                  <div className="flex items-center justify-between text-slate-300 mb-1">
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                      <span className="font-bold text-red-400">CRITICAL #{idx + 1}</span>
                    </div>
                    <span className="text-[9px] text-slate-400 font-mono">{item.timestamp}</span>
                  </div>

                  <div className="flex items-center justify-between text-[9px] text-slate-400 mb-1">
                    <span className="truncate text-slate-300">{item.vitalClassification}</span>
                    <span className="text-red-300 font-semibold shrink-0 ml-1">Entropy: {item.entropy}</span>
                  </div>

                  <div className="text-[9px] text-slate-400 line-clamp-1 italic">
                    "{item.vulnerabilitySnippet}"
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
