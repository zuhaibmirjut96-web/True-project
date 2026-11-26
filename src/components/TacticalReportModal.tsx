import React, { useState } from 'react';
import { 
  FileText, 
  Printer, 
  Download, 
  Copy, 
  Check, 
  X, 
  ShieldCheck, 
  Clock, 
  Activity, 
  Flame, 
  AlertTriangle,
  Lock,
  Share2
} from 'lucide-react';
import { OmniSenseReport, TelemetryState, RealityFrictionMetrics } from '../types';
import { hudAudio } from '../utils/audioHud';

interface TacticalReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: OmniSenseReport;
  telemetry: TelemetryState;
  realityFriction: RealityFrictionMetrics;
  interceptApplied: boolean;
}

export const TacticalReportModal: React.FC<TacticalReportModalProps> = ({
  isOpen,
  onClose,
  report,
  telemetry,
  realityFriction,
  interceptApplied,
}) => {
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const nowStr = new Date().toISOString();
  const dossierId = `OS-INTEL-${Date.now().toString(36).toUpperCase()}-Q4`;

  const handlePrint = () => {
    hudAudio.playFuturisticClick();
    window.print();
  };

  const generateMarkdown = () => {
    return `# // TOP SECRET // OMNI-SENSE INTEL DOSSIER
**DOCUMENT ID:** ${dossierId}
**TIMESTAMP:** ${nowStr}
**CLASSIFICATION:** EYES ONLY // LEVEL 5 QUANTUM CLEARANCE
**TEMPORAL PROJECTION WINDOW:** T+0m to T+60m

---
## 1. EXECUTIVE THREAT SCAN
- **Vital Classification:** ${report.telemetryScan.vitalClassification}
- **Threat Tier:** ${report.telemetryScan.environmentalThreatTier}
- **Baseline Entropy:** ${report.telemetryScan.baselineEntropy} / 100
- **Reality Friction Index:** ${realityFriction.indexPct}% [${realityFriction.coherenceState}]
- **Active Countermeasure:** ${interceptApplied ? 'APPLIED (STABILIZED)' : 'UNBOUND (STATUS QUO)'}

### Vulnerability Summary:
${report.telemetryScan.vulnerabilitySummary}

---
## 2. 60-MINUTE TEMPORAL TRAJECTORY MATRIX
${report.trajectory
  .map(
    (t) =>
      `### ${t.timeMarker} (Minute +${t.minuteOffset}m)
- Probability: ${t.probabilityPct}%
- Risk Level: ${t.riskLevel}
- Forecast: ${t.eventForecast}
- Projected HR: ${t.projectedVitals.hr} BPM | Stress: ${t.projectedVitals.stress}%
- Cascade Triggers: ${t.cascadeTriggers.join(', ')}`
  )
  .join('\n\n')}

---
## 3. REALITY FRICTION DECOMPOSITION
- Biometric Friction: ${realityFriction.breakdown.biometricFriction}%
- Environmental Friction: ${realityFriction.breakdown.environmentalFriction}%
- Social Volatility: ${realityFriction.breakdown.socialVolatility}%
- Hardware Sensor Decay: ${realityFriction.breakdown.hardwareDecay}%

---
## 4. PRESCRIBED ACTIONABLE INTERCEPT PROTOCOLS
${report.interceptProtocols
  .map(
    (p, i) =>
      `${i + 1}. **${p.action}** [${p.priority}]
   - Phrasing / Micro-Motion: ${p.phrasingOrMicroMotion}
   - Expected Risk Reduction: -${p.expectedRiskReductionPct}%
   - Physiological Impact: ${p.physiologicalImpact}`
  )
  .join('\n')}

---
## 5. CRYPTOGRAPHIC SIGN-OFF
**AUTHORIZATION:** OMNI-SENSE PREDICTIVE ENGINE CORE v2.4
**HASH:** SHA256-${Math.random().toString(36).substring(2, 15).toUpperCase()}
`;
  };

  const handleCopyMarkdown = () => {
    hudAudio.playBlip(1100, 0.05);
    navigator.clipboard.writeText(generateMarkdown());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJson = () => {
    hudAudio.playBlip(950, 0.05);
    const data = {
      dossierId,
      timestamp: nowStr,
      telemetry,
      realityFriction,
      report,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${dossierId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-950 border border-cyan-500/40 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-[0_0_50px_rgba(0,243,255,0.2)] overflow-hidden font-mono text-slate-200 holo-scanline">
        {/* Dossier Header Bar */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-cyan-950 border border-cyan-500/50 text-cyan-300">
              <FileText className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold uppercase tracking-wider text-slate-100">
                  Tactical Intel Dossier Exporter
                </h2>
                <span className="px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-500/50 text-[10px] font-bold">
                  TOP SECRET
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Print-ready 60-minute crisis trajectory, friction index & intercept briefs
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-950 border border-cyan-500/60 text-cyan-300 hover:bg-cyan-900 transition text-xs font-bold"
              title="Print to PDF via browser print window"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">PRINT / SAVE PDF</span>
            </button>

            <button
              onClick={handleCopyMarkdown}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 hover:text-cyan-300 transition text-xs font-bold"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span className="hidden sm:inline">{copied ? 'COPIED' : 'MARKDOWN'}</span>
            </button>

            <button
              onClick={handleDownloadJson}
              className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-300 hover:text-emerald-400 transition text-xs font-bold flex items-center gap-1"
              title="Download full JSON dataset"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">JSON</span>
            </button>

            <button
              onClick={() => {
                hudAudio.playFuturisticClick();
                onClose();
              }}
              className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Report Content Body */}
        <div id="printable-tactical-report" className="p-4 sm:p-8 overflow-y-auto space-y-6 text-xs sm:text-sm bg-slate-950/60">
          {/* Classification Banner */}
          <div className="border-2 border-red-500/60 p-3 rounded-lg bg-red-950/20 text-center font-mono">
            <div className="text-red-400 font-bold tracking-widest text-xs uppercase mb-1">
              // CLASSIFIED // LEVEL 5 QUANTUM PREDICTIVE BRIEFING // EYES ONLY //
            </div>
            <div className="text-[11px] text-slate-400 flex flex-wrap justify-center gap-4">
              <span>DOSSIER ID: <strong>{dossierId}</strong></span>
              <span>DATE: <strong>{nowStr}</strong></span>
              <span>CLEARANCE: <strong>OMEGA-9</strong></span>
            </div>
          </div>

          {/* Section 1: Executive Telemetry & Reality Friction Index */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
            <h3 className="text-xs sm:text-sm font-bold text-cyan-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              1.0 Executive Telemetry & Reality Friction Assessment
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block mb-0.5">VITAL CLASSIFICATION</span>
                <strong className="text-slate-100 text-xs sm:text-sm">{report.telemetryScan.vitalClassification}</strong>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block mb-0.5">THREAT TIER</span>
                <strong className="text-rose-400 text-xs sm:text-sm">{report.telemetryScan.environmentalThreatTier}</strong>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block mb-0.5">REALITY FRICTION</span>
                <strong className="text-amber-300 text-xs sm:text-sm">{realityFriction.indexPct}% [{realityFriction.coherenceState}]</strong>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 block mb-0.5">COUNTERMEASURE</span>
                <strong className="text-emerald-400 text-xs sm:text-sm">{interceptApplied ? 'ACTIVE' : 'STANDBY'}</strong>
              </div>
            </div>

            <div className="bg-slate-950/70 p-3 rounded-lg border border-slate-800/90 text-slate-300 leading-relaxed text-xs">
              <strong className="text-cyan-400 block mb-1 text-[11px]">Vulnerability Analysis:</strong>
              {report.telemetryScan.vulnerabilitySummary}
            </div>
          </div>

          {/* Section 2: 60-Minute Trajectory Matrix Table */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
            <h3 className="text-xs sm:text-sm font-bold text-cyan-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              2.0 60-Minute Micro-Future Temporal Progression
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-[10px] text-slate-400">
                    <th className="py-2 pr-3">INTERVAL</th>
                    <th className="py-2 pr-3">PROBABILITY</th>
                    <th className="py-2 pr-3">SEVERITY</th>
                    <th className="py-2 pr-3">PROJECTED HR / STRESS</th>
                    <th className="py-2">EVENT FORECAST & CASCADE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {report.trajectory.map((t) => (
                    <tr key={t.timeMarker} className="hover:bg-slate-950/40 transition">
                      <td className="py-2.5 pr-3 font-bold text-slate-200 whitespace-nowrap">
                        {t.timeMarker} (+{t.minuteOffset}m)
                      </td>
                      <td className="py-2.5 pr-3 text-cyan-300 font-semibold">
                        {t.probabilityPct}%
                      </td>
                      <td className="py-2.5 pr-3">
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          t.riskLevel === 'CRITICAL' ? 'bg-red-950 text-red-300 border border-red-500/50' :
                          t.riskLevel === 'HIGH' ? 'bg-amber-950 text-amber-300 border border-amber-500/50' :
                          'bg-emerald-950 text-emerald-300 border border-emerald-500/50'
                        }`}>
                          {t.riskLevel}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 text-slate-300">
                        {t.projectedVitals.hr} BPM / {t.projectedVitals.stress}%
                      </td>
                      <td className="py-2.5 text-slate-400 leading-tight">
                        <span className="text-slate-200 font-medium block">{t.eventForecast}</span>
                        <span className="text-[10px] text-amber-400/80">Triggers: {t.cascadeTriggers.join(', ')}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 3: Prescribed Intercept Countermeasures */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
            <h3 className="text-xs sm:text-sm font-bold text-cyan-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              3.0 Actionable Intercept Countermeasures
            </h3>

            <div className="space-y-2.5">
              {report.interceptProtocols.map((protocol, i) => (
                <div key={`${protocol.action}-${i}`} className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-cyan-400 font-bold">[{i + 1}] {protocol.action}</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-950 text-amber-300 border border-amber-500/40">
                        {protocol.priority}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300">{protocol.phrasingOrMicroMotion}</p>
                    <span className="text-[10px] text-slate-400 block mt-0.5">Impact: {protocol.physiologicalImpact}</span>
                  </div>
                  <div className="text-right sm:shrink-0 font-bold text-emerald-400 text-xs">
                    -{protocol.expectedRiskReductionPct}% RISK
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cryptographic Signature Footer */}
          <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px] text-slate-500">
            <div className="flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-cyan-400" />
              <span>CRYPTOGRAPHIC SEAL: SHA256-OMNISENSE-74A82F0B9C</span>
            </div>
            <span>PRINTING IN COMPLIANCE WITH DEFENSE STANDARD MIL-STD-810H</span>
          </div>
        </div>
      </div>
    </div>
  );
};
