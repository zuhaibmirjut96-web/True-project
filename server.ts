import express from 'express';
import http from 'http';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, Type, Modality } from '@google/genai';
import { WebSocketServer, WebSocket } from 'ws';
import { generateLocalPrediction, calculateInputVariability } from './src/utils/predictiveEngine.ts';

dotenv.config();

const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.VERCEL_ENV || process.env.AWS_LAMBDA_FUNCTION_NAME);

const app = express();
const PORT = 3000;

// Allow JSON body up to 25MB for audio uploads
app.use(express.json({ limit: '25mb' }));

let aiClient: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    engine: 'Omni-Sense Micro-Future Engine',
    geminiLiveReady: Boolean(process.env.GEMINI_API_KEY),
  });
});

// 1. Predictive simulation API endpoint (gemini-3.8-flash)
app.post('/api/predict', async (req, res) => {
  try {
    const { telemetry, interceptApplied } = req.body;

    if (!telemetry) {
      return res.status(400).json({ error: 'Missing telemetry payload' });
    }

    const ai = getAIClient();
    if (!ai) {
      const backupData = generateLocalPrediction(telemetry, interceptApplied);
      return res.status(200).json({
        source: 'local-deterministic',
        data: backupData,
        message: 'Running Omni-Sense high-fidelity local engine (GEMINI_API_KEY standby)',
      });
    }

    const prompt = `Perform high-precision hyper-local 5-to-60-minute micro-future calculation and risk intercept simulation.
Current context:
- Location / Environment: ${telemetry.locationType}
- Scenario Description: ${telemetry.scenarioDescription}
- Impending Decision / Action: ${telemetry.impendingDecision}
- Biometrics: Heart Rate ${telemetry.heartRate} bpm, Stress Index ${telemetry.stressIndex}/100, Cognitive Fatigue ${telemetry.cognitiveFatigue}%, Adrenaline ${telemetry.galvanicAdrenaline}%
- Environmental factors: Ambient Noise ${telemetry.ambientNoiseDb} dB, Hardware Battery ${telemetry.deviceBattery}%, Social Tension ${telemetry.socialTension}
- Intercept Countermeasure Active?: ${interceptApplied ? 'YES - Protocol active' : 'NO - Unintercepted baseline'}

Calculate:
1. Telemetry scan classification and threat tier (NOMINAL, ELEVATED, HIGH, or CRITICAL)
2. 5 time intervals (T+5m, T+15m, T+30m, T+45m, T+60m) with projected vitals, probability %, micro-events, risk level, cascade triggers.
3. Exactly 3 distinct Risk Vectors with severity (1-10), likelihood %, inflection window, root cause, and consequence.
4. Actionable Intercept Protocols for Immediate (T+0 to T+5m), Environmental Pivot (T+10 to T+20m), and Contingency (T+30m+) with micro-movements/phrasing.
5. Dual Simulation Fork comparison (Status Quo vs Intercepted Vector).
6. System confidence rating, chaos factor (0-100), volatile alert, and time to inflection.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction: `You are Omni-Sense, an advanced 5-to-60-minute Predictive Micro-Future Engine and Risk Intercept Simulator. Your primary role is to analyze real-time context provided by the user (biometrics, social settings, upcoming decisions, environmental cues) and calculate the most probable outcomes for the next 5 to 60 minutes with strict tactical precision and actionable micro-countermeasures.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            telemetryScan: {
              type: Type.OBJECT,
              properties: {
                vitalClassification: { type: Type.STRING },
                environmentalThreatTier: { type: Type.STRING },
                baselineEntropy: { type: Type.INTEGER },
                vulnerabilitySummary: { type: Type.STRING },
              },
              required: ['vitalClassification', 'environmentalThreatTier', 'baselineEntropy', 'vulnerabilitySummary'],
            },
            trajectory: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  timeMarker: { type: Type.STRING },
                  minuteOffset: { type: Type.INTEGER },
                  probabilityPct: { type: Type.INTEGER },
                  modelConfidencePct: { type: Type.INTEGER },
                  eventForecast: { type: Type.STRING },
                  riskLevel: { type: Type.STRING },
                  cascadeTriggers: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  projectedVitals: {
                    type: Type.OBJECT,
                    properties: {
                      hr: { type: Type.INTEGER },
                      stress: { type: Type.INTEGER },
                      fatigue: { type: Type.INTEGER },
                    },
                    required: ['hr', 'stress', 'fatigue'],
                  },
                },
                required: ['timeMarker', 'minuteOffset', 'probabilityPct', 'modelConfidencePct', 'eventForecast', 'riskLevel', 'cascadeTriggers', 'projectedVitals'],
              },
            },
            riskMatrix: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  category: { type: Type.STRING },
                  severity: { type: Type.INTEGER },
                  likelihoodPct: { type: Type.INTEGER },
                  inflectionWindow: { type: Type.STRING },
                  rootCause: { type: Type.STRING },
                  consequence: { type: Type.STRING },
                },
                required: ['id', 'name', 'category', 'severity', 'likelihoodPct', 'inflectionWindow', 'rootCause', 'consequence'],
              },
            },
            interceptProtocols: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  priority: { type: Type.STRING },
                  action: { type: Type.STRING },
                  phrasingOrMicroMotion: { type: Type.STRING },
                  expectedRiskReductionPct: { type: Type.INTEGER },
                  physiologicalImpact: { type: Type.STRING },
                },
                required: ['priority', 'action', 'phrasingOrMicroMotion', 'expectedRiskReductionPct', 'physiologicalImpact'],
              },
            },
            simulationFork: {
              type: Type.OBJECT,
              properties: {
                statusQuo: {
                  type: Type.OBJECT,
                  properties: {
                    outcomeSummary: { type: Type.STRING },
                    incidentProbability: { type: Type.INTEGER },
                    stressPeak: { type: Type.INTEGER },
                    cognitiveDrain: { type: Type.INTEGER },
                    safetyRating: { type: Type.INTEGER },
                    modelConfidencePct: { type: Type.INTEGER },
                  },
                  required: ['outcomeSummary', 'incidentProbability', 'stressPeak', 'cognitiveDrain', 'safetyRating', 'modelConfidencePct'],
                },
                intercepted: {
                  type: Type.OBJECT,
                  properties: {
                    outcomeSummary: { type: Type.STRING },
                    incidentProbability: { type: Type.INTEGER },
                    stressPeak: { type: Type.INTEGER },
                    cognitiveDrain: { type: Type.INTEGER },
                    safetyRating: { type: Type.INTEGER },
                    modelConfidencePct: { type: Type.INTEGER },
                  },
                  required: ['outcomeSummary', 'incidentProbability', 'stressPeak', 'cognitiveDrain', 'safetyRating', 'modelConfidencePct'],
                },
              },
              required: ['statusQuo', 'intercepted'],
            },
            systemConfidenceRating: {
              type: Type.OBJECT,
              properties: {
                confidenceScorePct: { type: Type.INTEGER },
                inputVariabilityPct: { type: Type.INTEGER },
                chaosFactor: { type: Type.INTEGER },
                volatileVariableAlert: { type: Type.STRING },
                timeToInflectionMinutes: { type: Type.INTEGER },
              },
              required: ['confidenceScorePct', 'inputVariabilityPct', 'chaosFactor', 'volatileVariableAlert', 'timeToInflectionMinutes'],
            },
          },
          required: [
            'telemetryScan',
            'trajectory',
            'riskMatrix',
            'interceptProtocols',
            'simulationFork',
            'systemConfidenceRating',
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    const { inputVariabilityPct } = calculateInputVariability(telemetry);

    // Sanitize and ensure model confidence scores across all intervals and forks
    if (parsed.trajectory && Array.isArray(parsed.trajectory)) {
      parsed.trajectory = parsed.trajectory.map((t: any, idx: number) => {
        const minute = t.minuteOffset || (idx + 1) * 12;
        const horizonDecay = (minute / 60) * 14;
        const calcConf = Math.min(99, Math.max(50, Math.round(96 - (inputVariabilityPct * 0.28) - horizonDecay)));
        return {
          ...t,
          modelConfidencePct: typeof t.modelConfidencePct === 'number' && t.modelConfidencePct > 0 ? t.modelConfidencePct : calcConf,
        };
      });
    }

    if (parsed.simulationFork) {
      if (parsed.simulationFork.statusQuo) {
        parsed.simulationFork.statusQuo.modelConfidencePct =
          parsed.simulationFork.statusQuo.modelConfidencePct ||
          Math.min(96, Math.max(50, Math.round(92 - (inputVariabilityPct * 0.32))));
      }
      if (parsed.simulationFork.intercepted) {
        parsed.simulationFork.intercepted.modelConfidencePct =
          parsed.simulationFork.intercepted.modelConfidencePct ||
          Math.min(99, Math.max(65, Math.round(97 - (inputVariabilityPct * 0.16))));
      }
    }

    if (parsed.systemConfidenceRating) {
      parsed.systemConfidenceRating.inputVariabilityPct =
        parsed.systemConfidenceRating.inputVariabilityPct || inputVariabilityPct;
    }

    return res.json({
      source: 'gemini-3.8-flash',
      data: {
        timestamp: new Date().toISOString(),
        ...parsed,
      },
    });
  } catch (error: any) {
    console.error('Gemini prediction error:', error);
    const { telemetry, interceptApplied } = req.body;
    const backupData = generateLocalPrediction(telemetry, interceptApplied);
    return res.status(200).json({
      source: 'deterministic-core',
      data: backupData,
      note: 'Processed via Omni-Sense high-fidelity local engine',
    });
  }
});

// 2. Audio Transcription endpoint (gemini-3.5-transcribe)
app.post('/api/transcribe', async (req, res) => {
  try {
    const { audioBase64, mimeType } = req.body;
    if (!audioBase64) {
      return res.status(400).json({ error: 'Missing audioBase64 payload' });
    }

    const ai = getAIClient();
    if (!ai) {
      return res.status(500).json({ error: 'Gemini client unavailable' });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-transcribe',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType || 'audio/webm',
              data: audioBase64,
            },
          },
          {
            text: 'Transcribe the spoken audio verbatim into clean text for tactical scenario intake. Return only the transcription text.',
          },
        ],
      },
    });

    return res.json({
      text: response.text?.trim() || '',
    });
  } catch (error: any) {
    console.error('Transcription error:', error);
    return res.status(500).json({ error: error?.message || 'Transcription failed' });
  }
});

// 3. Search Grounding endpoint (gemini-3.5-flash with googleSearch)
app.post('/api/search-grounding', async (req, res) => {
  try {
    const { query, scenarioContext, location } = req.body;
    const ai = getAIClient();
    if (!ai) {
      return res.status(500).json({ error: 'Gemini client unavailable' });
    }

    const prompt = `You are Omni-Sense Tactical Recon. Analyze the following real-time query for this high-stress micro-future scenario:
Location / Context: ${location || 'Unknown location'}
Active Scenario Context: ${scenarioContext || 'None specified'}
Operator Query: ${query}

Use real-time search data to identify breaking developments, real-time transit/road delays, weather alerts, public disruptions, or verified risk events in this area. Return an actionable, rapid tactical intelligence briefing.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const searchSources = chunks
      .filter((c: any) => c.web?.uri)
      .map((c: any) => ({
        title: c.web?.title || 'Web Intelligence Source',
        uri: c.web?.uri,
      }));

    return res.json({
      text: response.text || 'No grounded search data returned.',
      sources: searchSources,
    });
  } catch (error: any) {
    console.error('Search grounding error:', error);
    return res.status(500).json({ error: error?.message || 'Search grounding failed' });
  }
});

// 4. Maps Grounding endpoint (gemini-3.5-flash with googleMaps)
app.post('/api/maps-grounding', async (req, res) => {
  try {
    const { location, targetType, userCoords } = req.body;
    const ai = getAIClient();
    if (!ai) {
      return res.status(500).json({ error: 'Gemini client unavailable' });
    }

    const prompt = `Identify immediate safe havens, emergency infrastructure, open public staging venues, transit checkpoints, or police/medical facilities around: "${location}". Target query: ${targetType || 'Safe havens, 24/7 venues, and perimeter checkpoints'}.
Provide practical micro-navigation guidance for an operator in a critical 5-to-60 minute window.`;

    const config: any = {
      tools: [{ googleMaps: {} }],
    };

    if (userCoords?.latitude && userCoords?.longitude) {
      config.toolConfig = {
        retrievalConfig: {
          latLng: {
            latitude: userCoords.latitude,
            longitude: userCoords.longitude,
          },
        },
      };
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config,
    });

    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const mapPlaces: Array<{ title: string; uri: string }> = [];
    chunks.forEach((chunk: any) => {
      if (chunk.maps?.uri) {
        mapPlaces.push({
          title: chunk.maps.title || 'Maps Location',
          uri: chunk.maps.uri,
        });
      }
    });

    return res.json({
      text: response.text || 'No geospatial grounding data available.',
      places: mapPlaces,
    });
  } catch (error: any) {
    console.error('Maps grounding error:', error);
    return res.status(500).json({ error: error?.message || 'Maps grounding failed' });
  }
});

// 5. Multi-turn Chatbot endpoint (gemini-3.5-flash, gemini-3.1-pro-preview, gemini-3.1-flash-lite)
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, modelPreference, scenarioContext } = req.body;
    const ai = getAIClient();
    if (!ai) {
      return res.status(500).json({ error: 'Gemini client unavailable' });
    }

    // Role-specific model assignment according to requirements:
    // gemini-3.1-pro-preview for complex reasoning,
    // gemini-3.1-flash-lite for fast responses,
    // gemini-3.5-flash for general tasks.
    const chosenModel =
      modelPreference === 'complex'
        ? 'gemini-3.1-pro-preview'
        : modelPreference === 'fast'
        ? 'gemini-3.1-flash-lite'
        : 'gemini-3.5-flash';

    const systemInstruction = `You are the Omni-Sense Tactical Advisory AI, a specialized co-pilot for high-stress, rapid 5-to-60 minute decision modeling and crisis navigation.
Current Scenario Context: ${scenarioContext || 'None active'}
Your role: Provide concise, high-clarity tactical guidance. Dissect situational risks, psychological/physiological reactions, and countermeasure maneuvers without fluff. Address impending decisions with decisive probability forks. Keep tone calm, authoritative, and operational.`;

    const contents = (messages || []).map((m: any) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content || '' }],
    }));

    const response = await ai.models.generateContent({
      model: chosenModel,
      contents,
      config: {
        systemInstruction,
      },
    });

    return res.json({
      model: chosenModel,
      reply: response.text || 'No response generated.',
    });
  } catch (error: any) {
    console.error('Chat error:', error);
    return res.status(500).json({ error: error?.message || 'Chat generation failed' });
  }
});

// Create HTTP server to mount both Express and WebSocket
const server = http.createServer(app);

// 6. Live API Voice Conversations WebSocket Server (gemini-3.8-live)
const wss = IS_SERVERLESS ? null : new WebSocketServer({ server, path: '/api/live-voice' });

if (wss) wss.on('connection', async (clientWs: WebSocket) => {
  console.log('Client connected to Omni-Sense Live Voice stream');
  let liveSession: any = null;

  try {
    const ai = getAIClient();
    if (!ai) {
      clientWs.send(JSON.stringify({ error: 'Gemini API key not configured on server' }));
      return;
    }

    liveSession = await ai.live.connect({
      model: 'gemini-3.8-live',
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: 'Zephyr',
            },
          },
        },
        systemInstruction: `You are the Omni-Sense Live Voice Tactical Co-Pilot. You converse in concise, rapid, real-time tactical voice briefs for the operator's impending 5-to-60 minute micro-future scenario. Keep every spoken response punchy, clear, and direct.`,
      },
      callbacks: {
        onmessage: (message: any) => {
          const audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
          if (audio) {
            clientWs.send(JSON.stringify({ audio }));
          }
          if (message.serverContent?.interrupted) {
            clientWs.send(JSON.stringify({ interrupted: true }));
          }
        },
      },
    });

    clientWs.on('message', (raw: Buffer) => {
      try {
        const payload = JSON.parse(raw.toString());
        if (payload.audio) {
          liveSession.sendRealtimeInput({
            audio: { data: payload.audio, mimeType: 'audio/pcm;rate=16000' },
          });
        } else if (payload.text) {
          liveSession.sendRealtimeInput({ text: payload.text });
        }
      } catch (err) {
        console.error('Live voice message parse error:', err);
      }
    });

    clientWs.on('close', () => {
      console.log('Client disconnected from Live Voice stream');
      try {
        if (liveSession) liveSession.close();
      } catch (_) {}
    });
  } catch (err: any) {
    console.error('Failed to establish Live Voice session:', err);
    clientWs.send(JSON.stringify({ error: err?.message || 'Failed to connect Live Voice API' }));
  }
});

async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Omni-Sense server running at http://0.0.0.0:${PORT}`);
  });
}

if (!IS_SERVERLESS) {
  start();
}

export default app;
