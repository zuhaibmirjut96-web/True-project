import { TelemetryState, RealityFrictionMetrics, CrisisWarning5Min, DominoOutcome, ButterflyActionPivot, OmniSenseReport } from '../types';

export interface DecisionBranchNode {
  timeHorizon: 'T+15m' | 'T+30m' | 'T+45m' | 'T+60m';
  bestCase: {
    label: string;
    probabilityPct: number;
    description: string;
    biometricProjection: string;
  };
  moderateRisk: {
    label: string;
    probabilityPct: number;
    description: string;
    biometricProjection: string;
  };
  highRisk: {
    label: string;
    probabilityPct: number;
    description: string;
    biometricProjection: string;
  };
}

/**
 * Calculates real-time Biometric & Environmental Reality Friction Index (0-100%)
 * Incorporates Heart Rate Variability (HRV), ambient noise, galvanic adrenaline, and stress.
 */
export function calculateRealityFriction(telemetry: TelemetryState): RealityFrictionMetrics {
  const { heartRate, stressIndex, cognitiveFatigue, galvanicAdrenaline, ambientNoiseDb, deviceBattery, socialTension } = telemetry;

  // 1. Derived Heart Rate Variability (HRV in milliseconds: 15ms = severe stress, 90ms = resilient vagal tone)
  const hrvEstimateMs = Math.max(15, Math.min(110, Math.round(110 - (stressIndex * 0.72) - (galvanicAdrenaline * 0.28) - (heartRate > 90 ? (heartRate - 90) * 0.4 : 0))));
  // Lower HRV implies higher physiological rigidity and higher friction
  const hrvFrictionScore = Math.max(0, Math.min(100, Math.round((110 - hrvEstimateMs) * 1.05)));

  // 2. Biometric friction (0-100)
  const hrSpike = Math.min(100, Math.max(0, (heartRate - 65) * 1.3));
  const biometricFriction = Math.round(
    (hrSpike * 0.2) + (stressIndex * 0.3) + (galvanicAdrenaline * 0.25) + (hrvFrictionScore * 0.15) + (cognitiveFatigue * 0.1)
  );

  // 3. Environmental friction (0-100)
  const noiseNorm = Math.min(100, Math.max(0, (ambientNoiseDb - 40) * 1.5));
  const environmentalFriction = Math.round(noiseNorm);

  // 4. Social volatility (0-100)
  const socialVolatility =
    socialTension === 'SEVERE' ? 95 :
    socialTension === 'HIGH' ? 75 :
    socialTension === 'MODERATE' ? 45 : 15;

  // 5. Hardware decay / sensory latency (0-100)
  const hardwareDecay = Math.round(deviceBattery < 25 ? (25 - deviceBattery) * 3.5 : 5);

  // Composite Reality Friction Index
  const composite = (biometricFriction * 0.38) + (environmentalFriction * 0.24) + (socialVolatility * 0.26) + (hardwareDecay * 0.12);
  const indexPct = Math.min(99, Math.max(8, Math.round(composite)));

  const coherenceState: RealityFrictionMetrics['coherenceState'] =
    indexPct > 78 ? 'SINGULARITY' :
    indexPct > 55 ? 'QUANTUM_ENTROPY' :
    indexPct > 30 ? 'DISTORTED' : 'COHERENT';

  return {
    indexPct,
    breakdown: {
      biometricFriction,
      environmentalFriction,
      socialVolatility,
      hardwareDecay,
    },
    coherenceState,
  };
}

/**
 * Evaluates 5-Minute Crisis Warning Intercepts
 */
export function evaluate5MinCrisis(telemetry: TelemetryState, frictionIndex: number): CrisisWarning5Min {
  const { heartRate, stressIndex, cognitiveFatigue, galvanicAdrenaline, socialTension, ambientNoiseDb } = telemetry;

  if (heartRate > 120 || (stressIndex > 80 && galvanicAdrenaline > 75)) {
    return {
      isTriggered: true,
      alertType: 'ACUTE_SYMPATHETIC_SURGE',
      triggerThreshold: `HR: ${heartRate} bpm / Adrenaline: ${galvanicAdrenaline}%`,
      countermeasure: 'Deploy instant 4-second box-breathing to lower vagal tension before motor response.',
      urgencyLevel: 'CRITICAL',
      secondsToPeak: 140,
    };
  }

  if (cognitiveFatigue > 82 && stressIndex > 65) {
    return {
      isTriggered: true,
      alertType: 'COGNITIVE_BLACKOUT_RISK',
      triggerThreshold: `Fatigue ${cognitiveFatigue}% with elevated stress ${stressIndex}%`,
      countermeasure: 'Impose immediate 90-second conversational freeze. Do not sign or verbally commit.',
      urgencyLevel: 'CRITICAL',
      secondsToPeak: 210,
    };
  }

  if (socialTension === 'SEVERE' || (ambientNoiseDb > 85 && socialTension === 'HIGH')) {
    return {
      isTriggered: true,
      alertType: 'HOSTILE_PERIMETER_ESCALATION',
      triggerThreshold: `Acoustics: ${ambientNoiseDb}dB / Social Tension: ${socialTension}`,
      countermeasure: 'Execute immediate 15-meter spatial disengagement toward well-lit exit vector.',
      urgencyLevel: 'CRITICAL',
      secondsToPeak: 180,
    };
  }

  if (frictionIndex > 50) {
    return {
      isTriggered: true,
      alertType: 'ELEVATED_FRICTION_DRIFT',
      triggerThreshold: `Reality Friction: ${frictionIndex}%`,
      countermeasure: 'Recalibrate focus. Shift sensory intake from auditory stimulus to spatial perimeter.',
      urgencyLevel: 'ELEVATED',
      secondsToPeak: 280,
    };
  }

  return {
    isTriggered: false,
    alertType: 'NOMINAL_MONITORING',
    triggerThreshold: 'All biometrics within adaptive parameters',
    countermeasure: 'Maintain standard situational awareness.',
    urgencyLevel: 'NOMINAL',
    secondsToPeak: 300,
  };
}

/**
 * Generates 15-to-60 Minute Branching Decision Tree probability matrix (Best, Moderate, High Risk)
 */
export function generateDecisionTreeMatrix(
  telemetry: TelemetryState,
  frictionIndex: number,
  interceptApplied: boolean
): DecisionBranchNode[] {
  const baseFriction = frictionIndex;

  // Best case probability is higher if intercept is applied
  const bestBaseProb = interceptApplied ? Math.min(88, Math.max(55, 95 - baseFriction * 0.45)) : Math.max(12, Math.round(50 - baseFriction * 0.4));
  const highRiskProb = interceptApplied ? Math.max(4, Math.round(baseFriction * 0.18)) : Math.min(86, Math.max(25, Math.round(baseFriction * 0.85)));
  const modProb = Math.max(10, 100 - bestBaseProb - highRiskProb);

  return [
    {
      timeHorizon: 'T+15m',
      bestCase: {
        label: 'Controlled Disengagement',
        probabilityPct: Math.min(95, bestBaseProb + 6),
        description: 'Vagal breathwork successfully anchors parasympathetic response. Conversational leverage retained.',
        biometricProjection: `HR ${Math.max(65, telemetry.heartRate - 14)} bpm, Stress ${Math.max(25, telemetry.stressIndex - 30)}%`,
      },
      moderateRisk: {
        label: 'Cognitive Hesitation',
        probabilityPct: modProb,
        description: 'Minor defensive posturing; elevated vocal cadence causes brief hesitation but perimeters hold.',
        biometricProjection: `HR ${telemetry.heartRate} bpm, Stress ${telemetry.stressIndex}%`,
      },
      highRisk: {
        label: 'Premature Reaction',
        probabilityPct: highRiskProb,
        description: 'Amygdala hijacking triggers hasty verbal escalation or abrupt physical misstep.',
        biometricProjection: `HR ${Math.min(185, telemetry.heartRate + 20)} bpm, Stress 95%`,
      },
    },
    {
      timeHorizon: 'T+30m',
      bestCase: {
        label: 'Strategic Re-Alignment',
        probabilityPct: Math.min(90, bestBaseProb),
        description: 'Environmental pivot completed. Physical or psychological anchor secured outside threat focal zone.',
        biometricProjection: `HR ${Math.max(62, telemetry.heartRate - 18)} bpm, Stress 20%`,
      },
      moderateRisk: {
        label: 'Protracted Stalemate',
        probabilityPct: Math.min(50, modProb + 4),
        description: 'Sensory fatigue accumulates; decision latency increases by 45% due to unresolved tension.',
        biometricProjection: `HR ${Math.min(140, telemetry.heartRate + 8)} bpm, Fatigue 78%`,
      },
      highRisk: {
        label: 'Secondary Domino Collapse',
        probabilityPct: Math.min(90, highRiskProb + 5),
        description: 'Social volatility cascades into external bystanders or team members; irreversible compromise.',
        biometricProjection: `HR ${Math.min(190, telemetry.heartRate + 28)} bpm, Fatigue 90%`,
      },
    },
    {
      timeHorizon: 'T+45m',
      bestCase: {
        label: 'Tactical Superiority',
        probabilityPct: Math.min(88, bestBaseProb - 2),
        description: 'Prefrontal cortex fully rebooted. Objective completed or threat safely decoupled.',
        biometricProjection: `HR 68 bpm, Homeostatic nominal`,
      },
      moderateRisk: {
        label: 'Exhaustive Attrition',
        probabilityPct: Math.min(48, modProb + 2),
        description: 'System battery and cognitive reserve depleted to critical threshold; operational retreat required.',
        biometricProjection: `HR 82 bpm, Cognitive drain 85%`,
      },
      highRisk: {
        label: 'Critical Operational Failure',
        probabilityPct: Math.min(94, highRiskProb + 8),
        description: 'Total exhaustion of defensive reserve. Extreme fallout across social, legal, or physical vectors.',
        biometricProjection: `HR 150 bpm, Severe shock index`,
      },
    },
    {
      timeHorizon: 'T+60m',
      bestCase: {
        label: 'Homeostatic Equilibrium',
        probabilityPct: Math.min(85, bestBaseProb - 4),
        description: 'Zero latent entropy. Baseline biomarker recovery within target optimal corridor.',
        biometricProjection: `HR 64 bpm, HRV 85ms`,
      },
      moderateRisk: {
        label: 'Lingering Vulnerability',
        probabilityPct: Math.max(15, modProb),
        description: 'Slow cortisol clearing; residual stress impairs next decision cycle.',
        biometricProjection: `HR 80 bpm, HRV 38ms`,
      },
      highRisk: {
        label: 'Severe Cascade Aftermath',
        probabilityPct: Math.min(98, highRiskProb + 10),
        description: 'Lingering crisis state requiring active external remediation.',
        biometricProjection: `HR 115 bpm, HRV 18ms`,
      },
    },
  ];
}

/**
 * Generates 15-to-60 Minute Domino Outcome Sequence
 */
export function generateDominoOutcomes(telemetry: TelemetryState, frictionIndex: number, interceptApplied: boolean): DominoOutcome[] {
  const cascadeProb = interceptApplied ? Math.max(8, Math.round(frictionIndex * 0.22)) : Math.min(94, Math.max(35, Math.round(frictionIndex * 0.95)));

  return [
    {
      stage: 'T+0',
      label: 'Initial Kinetic Friction',
      frictionPoint: `Acute sensory load in ${telemetry.locationType.split(' ')[0] || 'environment'} (${telemetry.stressIndex}% stress)`,
      failureCascade: 'Subtle micro-posture tension & pupillary tunnel vision onset',
      probabilityPct: 100,
    },
    {
      stage: 'T+15m',
      label: 'Prefrontal Bandwidth Drain',
      frictionPoint: `Sustained high cortisol & adrenaline (${telemetry.galvanicAdrenaline}%)`,
      failureCascade: interceptApplied 
        ? 'Protocol intercept dampens reactive impulses; decision clarity preserved' 
        : 'Inability to weigh second-order consequences; defensive posturing',
      probabilityPct: interceptApplied ? 24 : Math.min(92, cascadeProb + 5),
    },
    {
      stage: 'T+30m',
      label: 'Systemic Interpersonal Cascade',
      frictionPoint: `Social friction amplification [${telemetry.socialTension} tension]`,
      failureCascade: interceptApplied 
        ? 'Boundary established; external aggressors de-escalated or avoided' 
        : 'Irreversible verbal confrontation, hasty concession, or physical misstep',
      probabilityPct: interceptApplied ? 15 : Math.min(95, cascadeProb + 10),
    },
    {
      stage: 'T+60m',
      label: 'Catastrophic Climax / Recovery',
      frictionPoint: 'Exhaustion of metabolic & strategic reserves',
      failureCascade: interceptApplied 
        ? 'Complete threat collapse; return to nominal baseline homeostasis' 
        : 'Severe lingering aftermath, reputational/physical damage, or operational compromise',
      probabilityPct: interceptApplied ? 8 : Math.min(98, cascadeProb + 15),
    },
  ];
}

/**
 * 180-Second "Butterfly Effect" Instant Action Guidance
 */
export function generateButterflyPivots(telemetry: TelemetryState, report: OmniSenseReport, interceptApplied: boolean): ButterflyActionPivot[] {
  return [
    {
      id: 'pivot-1',
      title: 'Micro-Vector Shift (Next 45s)',
      action: 'Change physical facing angle by 45 degrees away from focal stressor to disarm confrontational eye-line.',
      windowSeconds: 45,
      energyCost: 'MINIMAL',
      projectedDecouplingPct: 34,
    },
    {
      id: 'pivot-2',
      title: 'Auditory Gating Pivot (Next 90s)',
      action: 'Lower vocal volume by 25% and introduce a 1.5-second pause before responding to neutralize escalating cadence.',
      windowSeconds: 90,
      energyCost: 'MINIMAL',
      projectedDecouplingPct: 48,
    },
    {
      id: 'pivot-3',
      title: 'Tactical Space Extraction (Next 180s)',
      action: 'Excuse yourself for a 2-minute physiological reset (hydrate or check perimeter) before the 5-min inflection point closes.',
      windowSeconds: 180,
      energyCost: 'MODERATE',
      projectedDecouplingPct: 72,
    },
  ];
}

/**
 * Pre-built Manual Telemetry Controls
 * Adrenaline Spike, Vagal Calming, Cognitive Drain
 */
export type TelemetryPresetType = 'ADRENALINE_SPIKE' | 'VAGAL_CALMING' | 'COGNITIVE_DRAIN';

export function getQuickTelemetryOverride(type: TelemetryPresetType, current: TelemetryState): TelemetryState {
  switch (type) {
    case 'ADRENALINE_SPIKE':
      return {
        ...current,
        heartRate: 138,
        stressIndex: 88,
        galvanicAdrenaline: 94,
        cognitiveFatigue: 42,
        ambientNoiseDb: 82,
        socialTension: 'SEVERE',
        scenarioDescription: 'Sudden high-stakes perimeter breach with acute adrenaline surge and auditory overload.',
      };
    case 'VAGAL_CALMING':
      return {
        ...current,
        heartRate: 62,
        stressIndex: 16,
        galvanicAdrenaline: 12,
        cognitiveFatigue: 18,
        ambientNoiseDb: 44,
        socialTension: 'LOW',
        scenarioDescription: 'Controlled physiological baseline. Parasympathetic coherence and stable vagal tone.',
      };
    case 'COGNITIVE_DRAIN':
      return {
        ...current,
        heartRate: 78,
        stressIndex: 68,
        galvanicAdrenaline: 34,
        cognitiveFatigue: 96,
        deviceBattery: 14,
        ambientNoiseDb: 68,
        socialTension: 'MODERATE',
        scenarioDescription: 'Severe sleep debt and multi-hour decision fatigue with depleted hardware battery reserves.',
      };
  }
}
