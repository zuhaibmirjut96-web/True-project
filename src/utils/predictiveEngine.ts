import type { OmniSenseReport, TelemetryState } from '../types.ts';

export function calculateInputVariability(telemetry: TelemetryState): {
  inputVariabilityPct: number;
  bioVariancePct: number;
  envVariancePct: number;
  stabilityTier: 'STABLE' | 'MODERATE' | 'VOLATILE' | 'CRITICAL';
} {
  const { heartRate, stressIndex, cognitiveFatigue, galvanicAdrenaline, socialTension, ambientNoiseDb, deviceBattery } = telemetry;

  // 1. Biometric variance: deviation from nominal resting state
  const hrDeviation = Math.min(1, Math.abs(heartRate - 72) / 65);
  const stressNorm = stressIndex / 100;
  const adrenalineNorm = galvanicAdrenaline / 100;
  const fatigueNorm = cognitiveFatigue / 100;
  const rawBioVariance = (hrDeviation * 0.3) + (stressNorm * 0.35) + (adrenalineNorm * 0.2) + (fatigueNorm * 0.15);
  const bioVariancePct = Math.min(100, Math.max(5, Math.round(rawBioVariance * 100)));

  // 2. Environmental & hardware variance: external sensor noise, power decay, social volatility
  const noiseNorm = Math.min(1, Math.max(0, (ambientNoiseDb - 45) / 45));
  const batteryDecay = deviceBattery < 30 ? Math.min(1, (30 - deviceBattery) / 30) : 0;
  const tensionNorm = socialTension === 'SEVERE' ? 0.85 : socialTension === 'HIGH' ? 0.6 : socialTension === 'MODERATE' ? 0.3 : 0.08;
  const rawEnvVariance = (noiseNorm * 0.35) + (batteryDecay * 0.3) + (tensionNorm * 0.35);
  const envVariancePct = Math.min(100, Math.max(5, Math.round(rawEnvVariance * 100)));

  // 3. Composite Input Data Variability
  const compositeVariance = Math.min(1, (rawBioVariance * 0.58) + (rawEnvVariance * 0.42));
  const inputVariabilityPct = Math.min(96, Math.max(8, Math.round(compositeVariance * 100)));

  const stabilityTier =
    inputVariabilityPct > 70 ? 'CRITICAL' :
    inputVariabilityPct > 45 ? 'VOLATILE' :
    inputVariabilityPct > 25 ? 'MODERATE' : 'STABLE';

  return { inputVariabilityPct, bioVariancePct, envVariancePct, stabilityTier };
}

export function generateLocalPrediction(telemetry: TelemetryState, interceptApplied: boolean = false): OmniSenseReport {
  const { heartRate, stressIndex, cognitiveFatigue, galvanicAdrenaline, socialTension, ambientNoiseDb, deviceBattery, locationType, scenarioDescription, impendingDecision } = telemetry;

  const { inputVariabilityPct } = calculateInputVariability(telemetry);

  // Composite risk calculation
  const rawRisk = (stressIndex * 0.3) + (cognitiveFatigue * 0.25) + (galvanicAdrenaline * 0.2) + ((heartRate > 100 ? (heartRate - 100) * 0.8 : 0));
  const riskModifier = interceptApplied ? 0.42 : 1.0;
  const compositeRisk = Math.min(98, Math.max(12, Math.round(rawRisk * riskModifier)));

  const threatTier: 'NOMINAL' | 'ELEVATED' | 'HIGH' | 'CRITICAL' =
    compositeRisk > 75 ? 'CRITICAL' : compositeRisk > 55 ? 'HIGH' : compositeRisk > 35 ? 'ELEVATED' : 'NOMINAL';

  const vitalClassification =
    heartRate > 140 ? 'TACHYCARDIA_ACUTE_STRESS' :
    heartRate > 105 ? 'SYMPATHETIC_AROUSAL_ELEVATED' :
    cognitiveFatigue > 80 ? 'SEVERE_COGNITIVE_DEPLETION' : 'HOMEOSTATIC_NOMINAL';

  const baselineEntropy = Math.min(95, Math.round(30 + (stressIndex * 0.35) + (ambientNoiseDb > 70 ? 20 : 5) - (deviceBattery < 15 ? 15 : 0)));

  // Model reliability confidence calculation for trajectory intervals:
  // Decays with both input data variability and temporal projection horizon
  const getIntervalConfidence = (minuteOffset: number) => {
    const horizonDecay = (minuteOffset / 60) * 15; // 1.25% to 15% decay over 60m
    const variabilityPenalty = inputVariabilityPct * 0.28; // up to ~26% penalty under extreme noise/chaos
    const baseReliability = interceptApplied ? 98 : 95;
    return Math.min(99, Math.max(52, Math.round(baseReliability - variabilityPenalty - horizonDecay)));
  };

  // Intervals: T+5m, T+15m, T+30m, T+45m, T+60m
  const trajectory = [
    {
      timeMarker: 'T+5m' as const,
      minuteOffset: 5,
      probabilityPct: interceptApplied ? 92 : 88,
      modelConfidencePct: getIntervalConfidence(5),
      eventForecast: interceptApplied
        ? 'Physiological de-escalation engaged. Micro-posture shift breaks acute tunnel vision; auditory vigilance stabilized.'
        : `Immediate escalation of sensory load. Heart rate drifts toward ${Math.min(180, heartRate + 8)} bpm under unresolved stimulus.`,
      riskLevel: (interceptApplied ? 'NOMINAL' : threatTier) as 'NOMINAL' | 'ELEVATED' | 'HIGH' | 'CRITICAL',
      cascadeTriggers: interceptApplied
        ? ['Active vagal deceleration', 'Tactical pause initiated']
        : ['Sensory overload surge', 'Premature reflexive utterance or impulsive movement'],
      projectedVitals: {
        hr: interceptApplied ? Math.max(68, heartRate - 12) : Math.min(175, heartRate + 6),
        stress: interceptApplied ? Math.max(20, stressIndex - 25) : Math.min(99, stressIndex + 8),
        fatigue: Math.min(99, cognitiveFatigue + 3),
      },
    },
    {
      timeMarker: 'T+15m' as const,
      minuteOffset: 15,
      probabilityPct: interceptApplied ? 85 : 79,
      modelConfidencePct: getIntervalConfidence(15),
      eventForecast: interceptApplied
        ? 'Environmental pivot executed. Physical perimeter or conversational cadence established under controlled terms.'
        : `Critical inflection threshold. Compromised prefrontal bandwidth forces binary fight-or-flight decision in ${locationType.split(' ')[0] || 'environment'}.`,
      riskLevel: (interceptApplied ? 'ELEVATED' : compositeRisk > 60 ? 'CRITICAL' : 'HIGH') as 'NOMINAL' | 'ELEVATED' | 'HIGH' | 'CRITICAL',
      cascadeTriggers: interceptApplied
        ? ['Spatial anchor secured', 'Cognitive equilibrium restored']
        : ['Peripheral vision constriction', 'Loss of situational leverage or orientation'],
      projectedVitals: {
        hr: interceptApplied ? Math.max(65, heartRate - 18) : Math.min(185, heartRate + 14),
        stress: interceptApplied ? Math.max(18, stressIndex - 35) : Math.min(99, stressIndex + 16),
        fatigue: Math.min(99, cognitiveFatigue + 8),
      },
    },
    {
      timeMarker: 'T+30m' as const,
      minuteOffset: 30,
      probabilityPct: interceptApplied ? 88 : 72,
      modelConfidencePct: getIntervalConfidence(30),
      eventForecast: interceptApplied
        ? 'Contingency baseline holding. External variables decouple from acute risk vectors. Energy expenditure normalized.'
        : 'Secondary cascade event. Reactionary blunders compound; physical fatigue or interpersonal backlash peaks.',
      riskLevel: (interceptApplied ? 'NOMINAL' : compositeRisk > 50 ? 'HIGH' : 'ELEVATED') as 'NOMINAL' | 'ELEVATED' | 'HIGH' | 'CRITICAL',
      cascadeTriggers: interceptApplied
        ? ['Buffer zone sustained', 'Communication channels clear']
        : ['Depleted metabolic reserve', 'Social polarization or spatial trap condition'],
      projectedVitals: {
        hr: interceptApplied ? Math.max(62, heartRate - 22) : Math.min(170, heartRate + 10),
        stress: interceptApplied ? Math.max(15, stressIndex - 42) : Math.min(99, stressIndex + 22),
        fatigue: Math.min(99, cognitiveFatigue + 14),
      },
    },
    {
      timeMarker: 'T+45m' as const,
      minuteOffset: 45,
      probabilityPct: interceptApplied ? 91 : 68,
      modelConfidencePct: getIntervalConfidence(45),
      eventForecast: interceptApplied
        ? 'Extraction or strategic settlement finalized. Systematic return to baseline homeostasis with zero catastrophic fallout.'
        : 'Prolonged vulnerability vortex. Irreversible concessions or severe physical exhaustion impairing safety margins.',
      riskLevel: (interceptApplied ? 'NOMINAL' : compositeRisk > 65 ? 'CRITICAL' : 'ELEVATED') as 'NOMINAL' | 'ELEVATED' | 'HIGH' | 'CRITICAL',
      cascadeTriggers: interceptApplied
        ? ['Safe haven transit complete', 'Objective achieved without concession']
        : ['Battery / resource exhaustion', 'Inability to mount defensive countermeasures'],
      projectedVitals: {
        hr: interceptApplied ? Math.max(60, heartRate - 26) : Math.min(160, heartRate + 5),
        stress: interceptApplied ? Math.max(12, stressIndex - 48) : Math.min(99, stressIndex + 20),
        fatigue: Math.min(99, cognitiveFatigue + 18),
      },
    },
    {
      timeMarker: 'T+60m' as const,
      minuteOffset: 60,
      probabilityPct: interceptApplied ? 94 : 64,
      modelConfidencePct: getIntervalConfidence(60),
      eventForecast: interceptApplied
        ? 'Simulation horizon closed with optimal tactical resolution. Threat metrics collapsed to ambient baseline.'
        : 'Acute aftermath scenario. Lingering high-stress fallout, compromised physical assets, or reputational damage.',
      riskLevel: (interceptApplied ? 'NOMINAL' : 'ELEVATED') as 'NOMINAL' | 'ELEVATED' | 'HIGH' | 'CRITICAL',
      cascadeTriggers: interceptApplied
        ? ['Post-incident audit passed', 'Full autonomy retained']
        : ['Post-crisis exhaustion crash', 'Long-tail conflict or medical recovery required'],
      projectedVitals: {
        hr: interceptApplied ? 68 : Math.max(80, heartRate - 10),
        stress: interceptApplied ? 20 : Math.max(65, stressIndex),
        fatigue: Math.min(99, cognitiveFatigue + 22),
      },
    },
  ];

  // Risk Matrix
  const riskMatrix = [
    {
      id: 'RV-01',
      name: cognitiveFatigue > 70 ? 'Cognitive Tunnel-Lock' : 'Acute Reflexive Surrender',
      category: 'Cognitive / Physiological' as const,
      severity: Math.min(10, Math.max(4, Math.round((stressIndex + cognitiveFatigue) / 20))),
      likelihoodPct: Math.min(95, Math.max(35, stressIndex - (interceptApplied ? 45 : 0))),
      inflectionWindow: 'T+4m to T+12m',
      rootCause: `High sympathetic nervous activation (HR ${heartRate} bpm) paired with perceived urgency in ${locationType}.`,
      consequence: 'Loss of situational leverage, agreeing to adverse terms, or freezing under sudden threat escalation.',
    },
    {
      id: 'RV-02',
      name: deviceBattery < 20 ? 'Critical Telemetry Blackout' : 'Spatial / Social Flank Exposure',
      category: deviceBattery < 20 ? 'Operational / Strategic' as const : 'Social / Reputational' as const,
      severity: deviceBattery < 20 ? 9 : 7,
      likelihoodPct: deviceBattery < 20 ? 88 : Math.min(85, Math.max(30, galvanicAdrenaline - (interceptApplied ? 40 : 0))),
      inflectionWindow: 'T+18m to T+28m',
      rootCause: deviceBattery < 20
        ? `Hardware depletion (Battery at ${deviceBattery}%) halts navigation and real-time distress relays.`
        : `Interpersonal tension rating (${socialTension}) without buffer creates escalating confrontation geometry.`,
      consequence: 'Blind navigation through unfamiliar grid or uncontrolled public escalation.',
    },
    {
      id: 'RV-03',
      name: 'Cascading Miscalculation Vector',
      category: 'Physical / Safety' as const,
      severity: compositeRisk > 65 ? 9 : 6,
      likelihoodPct: Math.min(90, Math.max(25, Math.round(compositeRisk * 0.9) - (interceptApplied ? 50 : 0))),
      inflectionWindow: 'T+25m to T+42m',
      rootCause: `Compounding cognitive depletion (${cognitiveFatigue}%) under persistent background noise (${ambientNoiseDb} dB).`,
      consequence: 'Physical stumble, vehicle lane drift, or irreversible verbal concession.',
    },
  ];

  // Intercept Protocols
  const interceptProtocols = [
    {
      priority: 'IMMEDIATE (T+0 to T+5m)' as const,
      action: 'Vagal Reset & Micro-Spatial Repositioning',
      phrasingOrMicroMotion: 'Execute 4-second box inhalation with 6-second prolonged nasal exhalation. Take 3 deliberate steps backward or to 45° angle to break line-of-force. Speak only in declarative monosyllables or neutral acknowledgment ("Understood. Let us review the baseline parameters.").',
      expectedRiskReductionPct: 48,
      physiologicalImpact: 'Drop acute systolic surge by ~14 mmHg; restores peripheral retina scan radius by 35%.',
    },
    {
      priority: 'ENVIRONMENTAL PIVOT (T+10 to T+20m)' as const,
      action: 'Tactical Decoupling & Terrain Re-anchoring',
      phrasingOrMicroMotion: 'Shift physical coordinates to high-visibility, well-lit perimeter (kiosk, staffed reception, or well-monitored corridor). Introduce an artificial time constraint: "I will confirm the final figures at the 15-minute mark after verification."',
      expectedRiskReductionPct: 62,
      physiologicalImpact: 'Interrupts cortisol cascade, disarms opponent tempo, buffers device power drain.',
    },
    {
      priority: 'CONTINGENCY (T+30m+)' as const,
      action: 'Safe Haven Quarantine & Asset Preservation',
      phrasingOrMicroMotion: 'Initiate formal caucus, pull vehicle into lighted commercial staging area, or signal pre-arranged check-in code. Cease spontaneous debate completely.',
      expectedRiskReductionPct: 84,
      physiologicalImpact: 'Guarantees operational continuity and prevents cascading irreversible damage.',
    },
  ];

  // Fork
  const simulationFork = {
    statusQuo: {
      outcomeSummary: `Unmitigated trajectory leads to peak crisis inflection at T+22m. Impending decision ("${impendingDecision.slice(0, 45)}...") executed in depleted state with high probability of negative collateral.`,
      incidentProbability: Math.min(96, Math.max(55, Math.round(compositeRisk * 1.1))),
      stressPeak: Math.min(98, stressIndex + 14),
      cognitiveDrain: Math.min(98, cognitiveFatigue + 20),
      safetyRating: Math.max(12, 100 - compositeRisk),
      modelConfidencePct: Math.min(96, Math.max(50, Math.round(92 - (inputVariabilityPct * 0.32)))),
    },
    intercepted: {
      outcomeSummary: `Immediate vagal stabilization and spatial pivot alters social/physical trajectory. Stress decoupled by T+12m; decisive autonomy preserved across entire 60-minute horizon.`,
      incidentProbability: Math.max(8, Math.round(compositeRisk * 0.28)),
      stressPeak: Math.max(25, Math.round(stressIndex * 0.55)),
      cognitiveDrain: Math.max(30, Math.round(cognitiveFatigue * 0.65)),
      safetyRating: Math.min(96, Math.max(78, 100 - Math.round(compositeRisk * 0.3))),
      modelConfidencePct: Math.min(99, Math.max(65, Math.round(97 - (inputVariabilityPct * 0.16)))),
    },
  };

  return {
    timestamp: new Date().toISOString(),
    telemetryScan: {
      vitalClassification,
      environmentalThreatTier: threatTier,
      baselineEntropy,
      vulnerabilitySummary: `High-density risk clustering detected in ${locationType}. Primary vulnerability stems from ${socialTension} social friction paired with ${cognitiveFatigue}% cognitive depletion.`,
    },
    trajectory,
    riskMatrix,
    interceptProtocols,
    simulationFork,
    systemConfidenceRating: {
      confidenceScorePct: Math.min(98, Math.max(52, Math.round(97 - (inputVariabilityPct * 0.34) - (baselineEntropy * 0.08)))),
      chaosFactor: Math.round(baselineEntropy * 0.45),
      volatileVariableAlert: deviceBattery < 20 ? 'BATTERY_CRITICAL_BELOW_15%' : ambientNoiseDb > 75 ? 'HIGH_ACOUSTIC_DISTORTION' : 'DECISION_WINDOW_NARROWING',
      timeToInflectionMinutes: 14,
      inputVariabilityPct,
    },
  };
}

export function formatReportToHudText(report: OmniSenseReport, telemetry: TelemetryState): string {
  return `========================================================================
[OMNI-SENSE HYPER-LOCAL PREDICTIVE ENGINE // HUD TELEMETRY REPORT]
========================================================================
TIMESTAMP: ${report.timestamp}
LOCATION CONTEXT: ${telemetry.locationType}
SCENARIO: ${telemetry.scenarioDescription}
IMPENDING DECISION: ${telemetry.impendingDecision}

------------------------------------------------------------------------
[1.0 TELEMETRY & CONTEXT SCAN]
------------------------------------------------------------------------
VITAL STATUS: ${report.telemetryScan.vitalClassification}
HEART RATE: ${telemetry.heartRate} BPM | STRESS INDEX: ${telemetry.stressIndex}/100
COGNITIVE FATIGUE: ${telemetry.cognitiveFatigue}% | ADRENALINE: ${telemetry.galvanicAdrenaline}%
AMBIENT NOISE: ${telemetry.ambientNoiseDb} dB | HARDWARE BATTERY: ${telemetry.deviceBattery}%
ENVIRONMENT THREAT TIER: [${report.telemetryScan.environmentalThreatTier}]
BASELINE ENTROPY SCORE: ${report.telemetryScan.baselineEntropy}/100
ASSESSMENT: ${report.telemetryScan.vulnerabilitySummary}

------------------------------------------------------------------------
[2.0 5-TO-60 MINUTE PROBABILITY TRAJECTORY]
------------------------------------------------------------------------
${report.trajectory.map(t => `[${t.timeMarker}] (Prob: ${t.probabilityPct}% | Model Confidence: ${t.modelConfidencePct ?? 85}% | Threat: ${t.riskLevel})
  * Forecast: ${t.eventForecast}
  * Projected Vitals: HR ${t.projectedVitals.hr} bpm | Stress ${t.projectedVitals.stress}% | Fatigue ${t.projectedVitals.fatigue}%
  * Cascade Triggers: ${t.cascadeTriggers.join('; ')}`).join('\n\n')}

------------------------------------------------------------------------
[3.0 RISK VULNERABILITY MATRIX]
------------------------------------------------------------------------
${report.riskMatrix.map((r, i) => `VECTOR #${i+1}: ${r.name} [${r.category}]
  - Severity: ${r.severity}/10 | Likelihood: ${r.likelihoodPct}% | Window: ${r.inflectionWindow}
  - Root Cause: ${r.rootCause}
  - Consequence: ${r.consequence}`).join('\n\n')}

------------------------------------------------------------------------
[4.0 INTERCEPT PROTOCOLS (ACTIONABLE COUNTERMEASURES)]
------------------------------------------------------------------------
${report.interceptProtocols.map(p => `PRIORITY: ${p.priority}
  - Tactical Action: ${p.action}
  - Micro-Phonics / Movement: "${p.phrasingOrMicroMotion}"
  - Risk Vector Reduction: -${p.expectedRiskReductionPct}%
  - Physiological Impact: ${p.physiologicalImpact}`).join('\n\n')}

------------------------------------------------------------------------
[5.0 SIMULATION FORK COMPARISON]
------------------------------------------------------------------------
STATUS QUO (NO INTERCEPT):
  - Incident Probability: ${report.simulationFork.statusQuo.incidentProbability}%
  - Model Confidence: ${report.simulationFork.statusQuo.modelConfidencePct ?? 84}%
  - Safety Rating: ${report.simulationFork.statusQuo.safetyRating}/100
  - Outcome: ${report.simulationFork.statusQuo.outcomeSummary}

INTERCEPTED VECTOR:
  - Incident Probability: ${report.simulationFork.intercepted.incidentProbability}%
  - Model Confidence: ${report.simulationFork.intercepted.modelConfidencePct ?? 92}%
  - Safety Rating: ${report.simulationFork.intercepted.safetyRating}/100
  - Outcome: ${report.simulationFork.intercepted.outcomeSummary}

------------------------------------------------------------------------
[6.0 OMNI-INDEX SYSTEM CONFIDENCE]
------------------------------------------------------------------------
ENGINE CONFIDENCE: ${report.systemConfidenceRating.confidenceScorePct}%
INPUT DATA VARIABILITY: ${report.systemConfidenceRating.inputVariabilityPct ?? 24}%
CHAOS FACTOR: ${report.systemConfidenceRating.chaosFactor}/100
CRITICAL VOLATILITY: ${report.systemConfidenceRating.volatileVariableAlert}
TIME TO INFLECTION POINT: ${report.systemConfidenceRating.timeToInflectionMinutes} MINUTES
========================================================================`;
}
