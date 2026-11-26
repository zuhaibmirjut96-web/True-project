export interface TelemetryState {
  heartRate: number; // bpm
  stressIndex: number; // 1-100
  cognitiveFatigue: number; // 1-100
  galvanicAdrenaline: number; // 1-100
  ambientNoiseDb: number; // dB
  deviceBattery: number; // %
  socialTension: 'LOW' | 'MODERATE' | 'HIGH' | 'SEVERE';
  locationType: string;
  scenarioDescription: string;
  impendingDecision: string;
}

export interface MicroFutureInterval {
  timeMarker: 'T+5m' | 'T+15m' | 'T+30m' | 'T+45m' | 'T+60m';
  minuteOffset: number;
  probabilityPct: number;
  eventForecast: string;
  riskLevel: 'NOMINAL' | 'ELEVATED' | 'HIGH' | 'CRITICAL';
  cascadeTriggers: string[];
  projectedVitals: {
    hr: number;
    stress: number;
    fatigue: number;
  };
  modelConfidencePct?: number; // Model reliability score (%) based on input data variability
}

export interface RiskVector {
  id: string;
  name: string;
  category: 'Physical / Safety' | 'Cognitive / Physiological' | 'Social / Reputational' | 'Operational / Strategic';
  severity: number; // 1 to 10
  likelihoodPct: number; // 1 to 100
  inflectionWindow: string;
  rootCause: string;
  consequence: string;
}

export interface InterceptProtocol {
  priority: 'IMMEDIATE (T+0 to T+5m)' | 'ENVIRONMENTAL PIVOT (T+10 to T+20m)' | 'CONTINGENCY (T+30m+)';
  action: string;
  phrasingOrMicroMotion: string;
  expectedRiskReductionPct: number;
  physiologicalImpact: string;
}

export interface SimulationFork {
  statusQuo: {
    outcomeSummary: string;
    incidentProbability: number;
    stressPeak: number;
    cognitiveDrain: number;
    safetyRating: number;
    modelConfidencePct?: number; // Model reliability (%) based on input data variability
  };
  intercepted: {
    outcomeSummary: string;
    incidentProbability: number;
    stressPeak: number;
    cognitiveDrain: number;
    safetyRating: number;
    modelConfidencePct?: number; // Model reliability (%) based on input data variability
  };
}

export interface OmniSenseReport {
  timestamp: string;
  telemetryScan: {
    vitalClassification: string;
    environmentalThreatTier: 'NOMINAL' | 'ELEVATED' | 'HIGH' | 'CRITICAL';
    baselineEntropy: number;
    vulnerabilitySummary: string;
  };
  trajectory: MicroFutureInterval[];
  riskMatrix: RiskVector[];
  interceptProtocols: InterceptProtocol[];
  simulationFork: SimulationFork;
  systemConfidenceRating: {
    confidenceScorePct: number;
    chaosFactor: number;
    volatileVariableAlert: string;
    timeToInflectionMinutes: number;
    inputVariabilityPct?: number; // Aggregate variance of input data
  };
}

export interface ScenarioPreset {
  id: string;
  title: string;
  subtitle: string;
  telemetry: TelemetryState;
}

export type DeviceMode = 'desktop' | 'mobile' | 'watch';

export interface RealityFrictionMetrics {
  indexPct: number; // 0-100%
  breakdown: {
    biometricFriction: number;
    environmentalFriction: number;
    socialVolatility: number;
    hardwareDecay: number;
  };
  coherenceState: 'COHERENT' | 'DISTORTED' | 'QUANTUM_ENTROPY' | 'SINGULARITY';
}

export interface CrisisWarning5Min {
  isTriggered: boolean;
  alertType: string;
  triggerThreshold: string;
  countermeasure: string;
  urgencyLevel: 'NOMINAL' | 'ELEVATED' | 'CRITICAL';
  secondsToPeak: number;
}

export interface DominoOutcome {
  stage: 'T+0' | 'T+15m' | 'T+30m' | 'T+60m';
  label: string;
  frictionPoint: string;
  failureCascade: string;
  probabilityPct: number;
}

export interface ButterflyActionPivot {
  id: string;
  title: string;
  action: string;
  windowSeconds: number; // e.g. 180s
  energyCost: 'MINIMAL' | 'MODERATE';
  projectedDecouplingPct: number;
}

export interface SupabaseConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
  isConnected: boolean;
  isAutoSyncEnabled: boolean;
  lastSyncedAt: string | null;
}

export interface ApiProviderConfig {
  activeProvider: 'gemini-server' | 'openai-direct' | 'gemini-direct' | 'local-core';
  openaiApiKey: string;
  geminiApiKey: string;
  modelName: string;
  isKeysEncryptedLocally: boolean;
}
