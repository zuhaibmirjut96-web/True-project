import React, { useState } from 'react';
import { TelemetryState, ScenarioPreset } from '../types';
import { SCENARIO_PRESETS } from '../data/presets';
import { 
  Heart, 
  Brain, 
  Flame, 
  Zap, 
  Volume2, 
  Battery, 
  Users, 
  MapPin, 
  FileText, 
  Sliders, 
  RotateCcw,
  Sparkles,
  ShieldCheck,
  ShieldAlert,
  Mic,
  Loader2,
  Square
} from 'lucide-react';
import { hudAudio } from '../utils/audioHud';
import { recordAudioBlob } from '../utils/audioRecorder';
import { calculateInputVariability } from '../utils/predictiveEngine';

interface TelemetryInputPanelProps {
  telemetry: TelemetryState;
  onChange: (updated: TelemetryState) => void;
  onRunSimulation: () => void;
  isLoading: boolean;
  interceptApplied: boolean;
  onToggleIntercept: () => void;
  activePresetId: string | null;
  onSelectPreset: (preset: ScenarioPreset) => void;
}

export const TelemetryInputPanel: React.FC<TelemetryInputPanelProps> = ({
  telemetry,
  onChange,
  onRunSimulation,
  isLoading,
  interceptApplied,
  onToggleIntercept,
  activePresetId,
  onSelectPreset,
}) => {
  const [transcribingField, setTranscribingField] = useState<'scenarioDescription' | 'impendingDecision' | null>(null);

  const updateField = <K extends keyof TelemetryState>(field: K, val: TelemetryState[K]) => {
    onChange({ ...telemetry, [field]: val });
    hudAudio.playBlip(900, 0.03);
  };

  const handleTranscribeAudio = async (field: 'scenarioDescription' | 'impendingDecision') => {
    if (transcribingField) return;
    setTranscribingField(field);
    hudAudio.playBlip(800, 0.05);

    try {
      const audioPayload = await recordAudioBlob(10000);
      const res = await fetch('/api/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioBase64: audioPayload.base64,
          mimeType: audioPayload.mimeType,
        }),
      });

      const data = await res.json();
      if (data.text) {
        const existing = telemetry[field];
        const newText = existing ? `${existing} ${data.text}` : data.text;
        updateField(field, newText);
        hudAudio.playScanComplete();
      }
    } catch (err) {
      console.error('Transcription error:', err);
    } finally {
      setTranscribingField(null);
    }
  };

  const { inputVariabilityPct, stabilityTier } = calculateInputVariability(telemetry);
  const estimatedConfidence = Math.max(55, Math.round(96 - (inputVariabilityPct * 0.28)));

  return (
    <section className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 lg:p-5 shadow-lg relative overflow-hidden">
      {/* Background aesthetic grid line */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Preset Pills */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-300">
              Scenario Archetypes
            </span>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            Select or customize below
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5 sm:gap-2">
          {SCENARIO_PRESETS.map((preset) => {
            const isSelected = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                onClick={() => {
                  onSelectPreset(preset);
                  hudAudio.playBlip(1040, 0.04);
                }}
                className={`px-2.5 py-1 text-xs font-mono rounded-md border transition-all text-left ${
                  isSelected
                    ? 'bg-cyan-950/90 border-cyan-500 text-cyan-300 shadow-[0_0_8px_rgba(6,182,212,0.25)]'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                {preset.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Core Context Input: Scenario Description & Impending Decision */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
        <div>
          <div className="flex items-center justify-between text-xs font-mono font-medium text-slate-300 mb-1">
            <span className="flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-cyan-400" /> Real-Time Scenario Context
            </span>
            <button
              type="button"
              onClick={() => handleTranscribeAudio('scenarioDescription')}
              disabled={Boolean(transcribingField)}
              className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono border transition ${
                transcribingField === 'scenarioDescription'
                  ? 'bg-red-950 border-red-500 text-red-300 animate-pulse'
                  : 'bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-400 hover:text-cyan-300'
              }`}
              title="Dictate with microphone (gemini-3.5-transcribe)"
            >
              {transcribingField === 'scenarioDescription' ? (
                <>
                  <Loader2 className="w-3 h-3 animate-spin text-red-400" />
                  <span>TRANSCRIBING...</span>
                </>
              ) : (
                <>
                  <Mic className="w-3 h-3 text-cyan-400" />
                  <span>VOICE DICTATE</span>
                </>
              )}
            </button>
          </div>
          <textarea
            rows={3}
            value={telemetry.scenarioDescription}
            onChange={(e) => updateField('scenarioDescription', e.target.value)}
            placeholder="Describe immediate environment, cues, and social situation..."
            className="w-full text-xs font-mono bg-slate-950/80 border border-slate-800 rounded-lg p-2.5 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/80 transition"
          />
        </div>

        <div>
          <div className="flex items-center justify-between text-xs font-mono font-medium text-slate-300 mb-1">
            <span className="flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-amber-400" /> Impending Critical Decision / Action
            </span>
            <button
              type="button"
              onClick={() => handleTranscribeAudio('impendingDecision')}
              disabled={Boolean(transcribingField)}
              className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono border transition ${
                transcribingField === 'impendingDecision'
                  ? 'bg-red-950 border-red-500 text-red-300 animate-pulse'
                  : 'bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-400 hover:text-amber-300'
              }`}
              title="Dictate with microphone (gemini-3.5-transcribe)"
            >
              {transcribingField === 'impendingDecision' ? (
                <>
                  <Loader2 className="w-3 h-3 animate-spin text-red-400" />
                  <span>TRANSCRIBING...</span>
                </>
              ) : (
                <>
                  <Mic className="w-3 h-3 text-amber-400" />
                  <span>VOICE DICTATE</span>
                </>
              )}
            </button>
          </div>
          <textarea
            rows={3}
            value={telemetry.impendingDecision}
            onChange={(e) => updateField('impendingDecision', e.target.value)}
            placeholder="What micro-choice is about to happen in the next 5-15 minutes?"
            className="w-full text-xs font-mono bg-slate-950/80 border border-slate-800 rounded-lg p-2.5 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-500/80 transition"
          />
        </div>
      </div>

      {/* Location / Archetype Tag */}
      <div className="mb-4">
        <label className="flex items-center gap-1.5 text-xs font-mono font-medium text-slate-300 mb-1">
          <MapPin className="w-3.5 h-3.5 text-emerald-400" /> Location Context & Infrastructure
        </label>
        <input
          type="text"
          value={telemetry.locationType}
          onChange={(e) => updateField('locationType', e.target.value)}
          placeholder="e.g. Sub-grade transit tunnel, Boardroom, High-altitude highway..."
          className="w-full text-xs font-mono bg-slate-950/80 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500/80 transition"
        />
      </div>

      {/* Biometric & Environmental Telemetry Sliders Grid */}
      <div className="border-t border-slate-800/80 pt-4 mb-4">
        <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
          <span>Live Telemetry & Sensor Calibration</span>
          <div className="flex items-center gap-2 text-[10px] bg-slate-950 px-2.5 py-1 rounded border border-slate-800 self-start sm:self-auto">
            <span className="text-slate-400">DATA VARIABILITY:</span>
            <span className={`font-bold ${
              stabilityTier === 'CRITICAL'
                ? 'text-rose-400'
                : stabilityTier === 'VOLATILE'
                ? 'text-amber-400'
                : 'text-emerald-400'
            }`}>
              {inputVariabilityPct}% [{stabilityTier}]
            </span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">EST. MODEL CONF:</span>
            <span className="text-cyan-300 font-bold">~{estimatedConfidence}%</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {/* Heart Rate */}
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-2.5">
            <div className="flex items-center justify-between text-xs font-mono mb-1">
              <span className="flex items-center gap-1 text-slate-400">
                <Heart className="w-3.5 h-3.5 text-rose-500" /> Heart Rate
              </span>
              <span className={`font-bold ${telemetry.heartRate > 120 ? 'text-rose-400' : 'text-slate-200'}`}>
                {telemetry.heartRate} <span className="text-[10px] text-slate-400 font-normal">BPM</span>
              </span>
            </div>
            <input
              type="range"
              min={50}
              max={185}
              value={telemetry.heartRate}
              onChange={(e) => updateField('heartRate', Number(e.target.value))}
              className="w-full accent-rose-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
            />
          </div>

          {/* Stress Index */}
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-2.5">
            <div className="flex items-center justify-between text-xs font-mono mb-1">
              <span className="flex items-center gap-1 text-slate-400">
                <Flame className="w-3.5 h-3.5 text-amber-500" /> Stress Index
              </span>
              <span className={`font-bold ${telemetry.stressIndex > 70 ? 'text-amber-400' : 'text-slate-200'}`}>
                {telemetry.stressIndex} <span className="text-[10px] text-slate-400 font-normal">/100</span>
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              value={telemetry.stressIndex}
              onChange={(e) => updateField('stressIndex', Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
            />
          </div>

          {/* Cognitive Fatigue */}
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-2.5">
            <div className="flex items-center justify-between text-xs font-mono mb-1">
              <span className="flex items-center gap-1 text-slate-400">
                <Brain className="w-3.5 h-3.5 text-purple-400" /> Fatigue
              </span>
              <span className={`font-bold ${telemetry.cognitiveFatigue > 75 ? 'text-purple-300' : 'text-slate-200'}`}>
                {telemetry.cognitiveFatigue}%
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={100}
              value={telemetry.cognitiveFatigue}
              onChange={(e) => updateField('cognitiveFatigue', Number(e.target.value))}
              className="w-full accent-purple-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
            />
          </div>

          {/* Galvanic Adrenaline */}
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-2.5">
            <div className="flex items-center justify-between text-xs font-mono mb-1">
              <span className="flex items-center gap-1 text-slate-400">
                <Zap className="w-3.5 h-3.5 text-yellow-400" /> Adrenaline
              </span>
              <span className="font-bold text-slate-200">
                {telemetry.galvanicAdrenaline}%
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              value={telemetry.galvanicAdrenaline}
              onChange={(e) => updateField('galvanicAdrenaline', Number(e.target.value))}
              className="w-full accent-yellow-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
            />
          </div>

          {/* Ambient Noise */}
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-2.5">
            <div className="flex items-center justify-between text-xs font-mono mb-1">
              <span className="flex items-center gap-1 text-slate-400">
                <Volume2 className="w-3.5 h-3.5 text-blue-400" /> Ambient dB
              </span>
              <span className="font-bold text-slate-200">
                {telemetry.ambientNoiseDb} <span className="text-[10px] text-slate-400 font-normal">dB</span>
              </span>
            </div>
            <input
              type="range"
              min={25}
              max={110}
              value={telemetry.ambientNoiseDb}
              onChange={(e) => updateField('ambientNoiseDb', Number(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
            />
          </div>

          {/* Hardware Battery */}
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-lg p-2.5">
            <div className="flex items-center justify-between text-xs font-mono mb-1">
              <span className="flex items-center gap-1 text-slate-400">
                <Battery className="w-3.5 h-3.5 text-emerald-400" /> Battery
              </span>
              <span className={`font-bold ${telemetry.deviceBattery < 15 ? 'text-red-400' : 'text-slate-200'}`}>
                {telemetry.deviceBattery}%
              </span>
            </div>
            <input
              type="range"
              min={2}
              max={100}
              value={telemetry.deviceBattery}
              onChange={(e) => updateField('deviceBattery', Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
            />
          </div>

          {/* Social Tension */}
          <div className="col-span-2 bg-slate-950/60 border border-slate-800/80 rounded-lg p-2.5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs font-mono mb-1.5">
              <span className="flex items-center gap-1 text-slate-400">
                <Users className="w-3.5 h-3.5 text-cyan-400" /> Social Dynamics Volatility
              </span>
              <span className="font-bold text-cyan-300">{telemetry.socialTension}</span>
            </div>
            <div className="grid grid-cols-4 gap-1">
              {(['LOW', 'MODERATE', 'HIGH', 'SEVERE'] as const).map((tier) => (
                <button
                  key={tier}
                  onClick={() => updateField('socialTension', tier)}
                  className={`py-1 text-[10px] font-mono rounded border transition ${
                    telemetry.socialTension === tier
                      ? 'bg-cyan-950 border-cyan-500 text-cyan-300 font-bold'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-300'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Action Footer: Intercept Toggle & Run Button */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
        {/* Intercept Mode Toggle */}
        <button
          onClick={() => {
            onToggleIntercept();
            if (!interceptApplied) {
              hudAudio.playInterceptActive();
            } else {
              hudAudio.playBlip(600, 0.04);
            }
          }}
          className={`flex items-center justify-center sm:justify-start gap-2.5 px-3 py-2 rounded-lg border text-xs font-mono transition ${
            interceptApplied
              ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.2)]'
              : 'bg-slate-950/80 border-slate-800 text-slate-400 hover:border-slate-700'
          }`}
        >
          {interceptApplied ? (
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          ) : (
            <ShieldAlert className="w-4 h-4 text-slate-500" />
          )}
          <span>
            INTERCEPT SIMULATION:{' '}
            <strong className={interceptApplied ? 'text-emerald-300' : 'text-slate-400'}>
              {interceptApplied ? 'ACTIVE (COUNTERMEASURES APPLIED)' : 'OFF (STATUS QUO)'}
            </strong>
          </span>
        </button>

        {/* Run Predictive Engine Button */}
        <button
          onClick={() => {
            hudAudio.playScan();
            onRunSimulation();
          }}
          disabled={isLoading}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-mono font-bold text-xs tracking-wider uppercase transition shadow-[0_0_16px_rgba(6,182,212,0.35)] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <RotateCcw className="w-4 h-4 animate-spin text-slate-950" />
              <span>COMPUTING 60m MICRO-FUTURES...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>RUN 5-60m MICRO-FUTURE SCAN</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
};
