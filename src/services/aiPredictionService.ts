import { TelemetryState, OmniSenseReport } from '../types';
import { generateLocalPrediction } from '../utils/predictiveEngine';

export interface AiRequestOptions {
  provider?: 'gemini-server' | 'openai-direct' | 'gemini-direct' | 'deterministic-local';
  customOpenaiKey?: string;
  customGeminiKey?: string;
  openaiModel?: string;
  geminiModel?: string;
}

const PREDICTION_JSON_SCHEMA_PROMPT = `
You are Omni-Sense Ultra, a high-precision 5-to-60-minute Predictive Micro-Future Engine.
Analyze the provided biometric and environmental context and return a valid JSON object strictly matching this TypeScript structure:

{
  "telemetryScan": {
    "vitalClassification": string,
    "environmentalThreatTier": "NOMINAL" | "ELEVATED" | "HIGH" | "CRITICAL",
    "baselineEntropy": number,
    "vulnerabilitySummary": string
  },
  "trajectory": [
    {
      "timeMarker": "T+5m" | "T+15m" | "T+30m" | "T+45m" | "T+60m",
      "minuteOffset": number,
      "probabilityPct": number,
      "modelConfidencePct": number,
      "eventForecast": string,
      "riskLevel": "NOMINAL" | "ELEVATED" | "HIGH" | "CRITICAL",
      "cascadeTriggers": string[],
      "projectedVitals": { "hr": number, "stress": number, "fatigue": number }
    }
  ],
  "riskMatrix": [
    {
      "vectorName": string,
      "severity": number,
      "likelihoodPct": number,
      "inflectionWindow": string,
      "rootCause": string,
      "projectedConsequence": string
    }
  ],
  "interceptProtocols": [
    {
      "phase": "Immediate (T+0 to T+5m)" | "Environmental Pivot (T+10 to T+20m)" | "Contingency (T+30m+)",
      "action": string,
      "microCountermeasure": string,
      "expectedRiskReductionPct": number
    }
  ],
  "simulationFork": {
    "statusQuo": {
      "headline": string,
      "narrative": string,
      "modelConfidencePct": number,
      "finalRiskTier": "NOMINAL" | "ELEVATED" | "HIGH" | "CRITICAL"
    },
    "intercepted": {
      "headline": string,
      "narrative": string,
      "modelConfidencePct": number,
      "finalRiskTier": "NOMINAL" | "ELEVATED" | "HIGH" | "CRITICAL"
    }
  },
  "systemConfidenceRating": {
    "overallAccuracyScore": number,
    "sensorNoiseAttenuationPct": number,
    "quantumSimulationDepth": number,
    "inputVariabilityPct": number
  }
}
`;

export async function runPredictiveSimulation(
  telemetry: TelemetryState,
  interceptApplied: boolean,
  options: AiRequestOptions = {}
): Promise<{ report: OmniSenseReport; source: string; latencyMs: number }> {
  const startTime = performance.now();
  const provider = options.provider || (localStorage.getItem('omni_active_provider') as any) || 'gemini-server';
  const openaiKey = options.customOpenaiKey || localStorage.getItem('omni_openai_key') || '';
  const geminiKey = options.customGeminiKey || localStorage.getItem('omni_custom_gemini_key') || '';

  // 1. DIRECT OPENAI (GPT-4o) HANDLER
  if (provider === 'openai-direct' && openaiKey) {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: options.openaiModel || 'gpt-4o',
          response_format: { type: 'json_object' },
          messages: [
            {
              role: 'system',
              content: PREDICTION_JSON_SCHEMA_PROMPT,
            },
            {
              role: 'user',
              content: `Calculate micro-future simulation for:
- Location: ${telemetry.locationType}
- Scenario: ${telemetry.scenarioDescription}
- Decision: ${telemetry.impendingDecision}
- Vitals: HR ${telemetry.heartRate} bpm, Stress ${telemetry.stressIndex}/100, Fatigue ${telemetry.cognitiveFatigue}%, Adrenaline ${telemetry.galvanicAdrenaline}%
- Environment: Noise ${telemetry.ambientNoiseDb} dB, Battery ${telemetry.deviceBattery}%, Tension ${telemetry.socialTension}
- Intercept Protocol Active: ${interceptApplied ? 'YES' : 'NO'}`,
            },
          ],
          temperature: 0.35,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`OpenAI API error (${response.status}): ${errorText}`);
      }

      const data = await response.json();
      const parsedContent = JSON.parse(data.choices[0]?.message?.content || '{}');
      const latency = Math.round(performance.now() - startTime);

      return {
        report: sanitizeReport(parsedContent, telemetry, interceptApplied),
        source: `OpenAI Direct (${data.model || 'gpt-4o'})`,
        latencyMs: latency,
      };
    } catch (err: any) {
      console.warn('OpenAI Direct request fallback to local:', err.message);
    }
  }

  // 2. DIRECT GEMINI API HANDLER
  if (provider === 'gemini-direct' && geminiKey) {
    try {
      const model = options.geminiModel || 'gemini-2.5-flash';
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `${PREDICTION_JSON_SCHEMA_PROMPT}\n\nContext:\n${JSON.stringify({ telemetry, interceptApplied })}`,
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.3,
          },
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Gemini Direct error (${response.status}): ${errorText}`);
      }

      const data = await response.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      const parsedContent = JSON.parse(rawText);
      const latency = Math.round(performance.now() - startTime);

      return {
        report: sanitizeReport(parsedContent, telemetry, interceptApplied),
        source: `Gemini Direct (${model})`,
        latencyMs: latency,
      };
    } catch (err: any) {
      console.warn('Gemini Direct fallback:', err.message);
    }
  }

  // 3. SERVER-SIDE PROXY ROUTE (/api/predict)
  if (provider === 'gemini-server') {
    try {
      const response = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ telemetry, interceptApplied }),
      });

      if (response.ok) {
        const result = await response.json();
        const latency = Math.round(performance.now() - startTime);
        if (result.data) {
          return {
            report: sanitizeReport(result.data, telemetry, interceptApplied),
            source: result.source || 'Server Gemini 3.8',
            latencyMs: latency,
          };
        }
      }
    } catch (err: any) {
      console.warn('Server proxy fetch fallback:', err.message);
    }
  }

  // 4. HIGH-FIDELITY LOCAL DETERMINISTIC SIMULATION
  const localReport = generateLocalPrediction(telemetry, interceptApplied);
  const latency = Math.round(performance.now() - startTime);
  return {
    report: localReport,
    source: 'Omni-Sense Quantum Core (Local Edge)',
    latencyMs: latency,
  };
}

/**
 * Ensures all required fields exist and adheres to strict types
 */
function sanitizeReport(parsed: any, telemetry: TelemetryState, interceptApplied: boolean): OmniSenseReport {
  const fallback = generateLocalPrediction(telemetry, interceptApplied);

  return {
    timestamp: parsed?.timestamp || new Date().toISOString(),
    telemetryScan: {
      vitalClassification: parsed?.telemetryScan?.vitalClassification || fallback.telemetryScan.vitalClassification,
      environmentalThreatTier: parsed?.telemetryScan?.environmentalThreatTier || fallback.telemetryScan.environmentalThreatTier,
      baselineEntropy: parsed?.telemetryScan?.baselineEntropy || fallback.telemetryScan.baselineEntropy,
      vulnerabilitySummary: parsed?.telemetryScan?.vulnerabilitySummary || fallback.telemetryScan.vulnerabilitySummary,
    },
    trajectory: Array.isArray(parsed?.trajectory) && parsed.trajectory.length >= 3 ? parsed.trajectory : fallback.trajectory,
    riskMatrix: Array.isArray(parsed?.riskMatrix) && parsed.riskMatrix.length > 0 ? parsed.riskMatrix : fallback.riskMatrix,
    interceptProtocols: Array.isArray(parsed?.interceptProtocols) && parsed.interceptProtocols.length > 0 ? parsed.interceptProtocols : fallback.interceptProtocols,
    simulationFork: parsed?.simulationFork || fallback.simulationFork,
    systemConfidenceRating: parsed?.systemConfidenceRating || fallback.systemConfidenceRating,
  };
}
