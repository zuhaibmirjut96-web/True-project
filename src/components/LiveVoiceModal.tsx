import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, X, Radio, Volume2, Sparkles, Shield, AlertCircle } from 'lucide-react';
import { PcmPlayer } from '../utils/audioRecorder';
import { hudAudio } from '../utils/audioHud';

interface LiveVoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  scenarioContext?: string;
}

export const LiveVoiceModal: React.FC<LiveVoiceModalProps> = ({
  isOpen,
  onClose,
  scenarioContext,
}) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isAgentSpeaking, setIsAgentSpeaking] = useState(false);
  const [statusText, setStatusText] = useState('STANDBY');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const pcmPlayerRef = useRef<PcmPlayer | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);

  useEffect(() => {
    if (!isOpen) {
      disconnectVoice();
      return;
    }

    connectVoice();

    return () => {
      disconnectVoice();
    };
  }, [isOpen]);

  const connectVoice = async () => {
    setErrorMsg(null);
    setStatusText('ESTABLISHING SECURE VOICE STREAM (gemini-3.8-live)...');

    try {
      // 1. Initialize player
      pcmPlayerRef.current = new PcmPlayer(24000);
      pcmPlayerRef.current.init();

      // 2. Open WebSocket
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/api/live-voice`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = async () => {
        setIsConnected(true);
        setStatusText('LIVE VOICE STREAM ACTIVE // READY TO CONVERSE');
        hudAudio.playScanComplete();

        // Send initial context if available
        if (scenarioContext) {
          ws.send(JSON.stringify({ text: `Current operator situation: ${scenarioContext}` }));
        }

        // Start microphone capture
        await startMicStream(ws);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.error) {
            setErrorMsg(data.error);
            setStatusText('VOICE ENGINE ERROR');
          } else if (data.audio) {
            setIsAgentSpeaking(true);
            setStatusText('OMNI-SENSE IS TRANSMITTING...');
            pcmPlayerRef.current?.playChunk(data.audio);
          } else if (data.interrupted) {
            setIsAgentSpeaking(false);
            pcmPlayerRef.current?.stop();
            setStatusText('TRANSMISSION INTERRUPTED // LISTENING');
          }
        } catch (e) {
          console.error('Error handling live message:', e);
        }
      };

      ws.onclose = () => {
        setIsConnected(false);
        setIsAgentSpeaking(false);
        setStatusText('VOICE STREAM DISCONNECTED');
      };

      ws.onerror = (err) => {
        console.error('Live voice WS error:', err);
        setErrorMsg('Could not establish WebSocket connection to Live Voice API');
        setStatusText('CONNECTION FAILED');
      };
    } catch (err: any) {
      console.error('Voice setup error:', err);
      setErrorMsg(err?.message || 'Microphone access denied or audio initialization failed');
      setStatusText('INITIALIZATION ERROR');
    }
  };

  const startMicStream = async (ws: WebSocket) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      mediaStreamRef.current = stream;

      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioContextClass({ sampleRate: 16000 });
      audioContextRef.current = audioCtx;

      const source = audioCtx.createMediaStreamSource(stream);
      const processor = audioCtx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;

      processor.onaudioprocess = (e) => {
        if (isMuted || ws.readyState !== WebSocket.OPEN) return;

        const inputData = e.inputBuffer.getChannelData(0);
        // Convert Float32Array to 16-bit PCM Little Endian
        const pcm16 = new Int16Array(inputData.length);
        for (let i = 0; i < inputData.length; i++) {
          const s = Math.max(-1, Math.min(1, inputData[i]));
          pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
        }

        // Base64 encode
        const uint8 = new Uint8Array(pcm16.buffer);
        let binary = '';
        for (let i = 0; i < uint8.byteLength; i++) {
          binary += String.fromCharCode(uint8[i]);
        }
        const base64Audio = btoa(binary);

        ws.send(JSON.stringify({ audio: base64Audio }));
      };

      source.connect(processor);
      processor.connect(audioCtx.destination);
    } catch (err) {
      console.error('Error starting mic stream:', err);
      setErrorMsg('Microphone access required for real-time Live voice interaction.');
    }
  };

  const disconnectVoice = () => {
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    pcmPlayerRef.current?.stop();
    pcmPlayerRef.current = null;
    setIsConnected(false);
    setIsAgentSpeaking(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-950 border border-cyan-500/60 rounded-2xl w-full max-w-lg p-5 sm:p-6 shadow-[0_0_50px_rgba(6,182,212,0.25)] flex flex-col font-mono text-slate-200 relative overflow-hidden">
        {/* Glow background accent */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm">
            <Radio className="w-4 h-4 animate-pulse text-rose-500" />
            <span>LIVE VOICE CO-PILOT (gemini-3.8-live)</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Audio Visualizer Stage */}
        <div className="my-6 flex flex-col items-center justify-center py-8 bg-slate-900/60 border border-slate-800/80 rounded-xl relative overflow-hidden">
          {/* Radar Circles */}
          <div className="relative flex items-center justify-center">
            <div
              className={`absolute w-36 h-36 rounded-full border border-cyan-500/30 transition-all duration-700 ${
                isAgentSpeaking ? 'scale-125 animate-ping opacity-30' : isConnected ? 'scale-110 opacity-20' : 'opacity-10'
              }`}
            />
            <div
              className={`absolute w-28 h-28 rounded-full border border-cyan-400/40 transition-all duration-500 ${
                isAgentSpeaking ? 'scale-110 border-cyan-300' : 'opacity-30'
              }`}
            />
            
            {/* Core Orb */}
            <div
              className={`w-20 h-20 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                isAgentSpeaking
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200 shadow-[0_0_25px_rgba(6,182,212,0.6)]'
                  : isConnected
                  ? 'bg-slate-950 border-emerald-500 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                  : 'bg-slate-950 border-slate-800 text-slate-600'
              }`}
            >
              {isAgentSpeaking ? (
                <Volume2 className="w-8 h-8 animate-bounce" />
              ) : isMuted ? (
                <MicOff className="w-8 h-8 text-rose-400" />
              ) : (
                <Mic className={`w-8 h-8 ${isConnected ? 'animate-pulse' : ''}`} />
              )}
            </div>
          </div>

          {/* Status Label */}
          <div className="mt-6 text-center">
            <span
              className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
                isAgentSpeaking
                  ? 'bg-cyan-950 text-cyan-300 border-cyan-500 animate-pulse'
                  : isConnected
                  ? 'bg-emerald-950 text-emerald-300 border-emerald-500'
                  : 'bg-slate-950 text-slate-400 border-slate-800'
              }`}
            >
              {statusText}
            </span>
          </div>

          {/* Scenario anchor brief */}
          {scenarioContext && (
            <p className="mt-3 px-4 text-center text-[11px] text-slate-400 line-clamp-2 max-w-sm">
              Context: {scenarioContext}
            </p>
          )}
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="mb-4 p-3 bg-red-950/60 border border-red-500/50 rounded-lg flex items-start gap-2 text-xs text-red-300">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center justify-between gap-3 pt-2">
          <button
            onClick={() => setIsMuted(!isMuted)}
            disabled={!isConnected}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border text-xs font-bold transition ${
              isMuted
                ? 'bg-rose-950/80 border-rose-500 text-rose-300'
                : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800 hover:border-slate-700'
            } disabled:opacity-40`}
          >
            {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            <span>{isMuted ? 'UNMUTE MIC' : 'MUTE MIC'}</span>
          </button>

          <button
            onClick={isConnected ? disconnectVoice : connectVoice}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border text-xs font-bold transition ${
              isConnected
                ? 'bg-slate-900 border-rose-500/50 text-rose-300 hover:bg-rose-950'
                : 'bg-cyan-600 hover:bg-cyan-500 text-slate-950 border-cyan-400'
            }`}
          >
            <Radio className="w-4 h-4" />
            <span>{isConnected ? 'END TRANSMISSION' : 'RECONNECT'}</span>
          </button>
        </div>

        <p className="mt-4 text-[10px] text-center text-slate-500">
          Powered by Gemini 3.8 Live API with real-time 16kHz audio input and 24kHz conversational speech synthesis.
        </p>
      </div>
    </div>
  );
};
