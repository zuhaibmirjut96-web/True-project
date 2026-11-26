export interface VoiceVisualizerData {
  volume: number; // 0 to 1
  isVoiceActive: boolean;
}

export interface VoiceProfile {
  id: string;
  name: string;
  lang: string;
  pitch: number;
  rate: number;
  desc: string;
  gender: 'female' | 'male' | 'synth';
}

export const VOICE_PROFILES: VoiceProfile[] = [
  {
    id: 'valkyrie-7',
    name: 'Tactical Cyber AI (Valkyrie-7)',
    lang: 'en-US',
    pitch: 0.95,
    rate: 1.08,
    desc: 'Crisp, militaristic synthetic CADENCE with authoritative inflection',
    gender: 'synth',
  },
  {
    id: 'apex-operative',
    name: 'Natural Operative (Apex-Voice)',
    lang: 'en-US',
    pitch: 1.0,
    rate: 1.02,
    desc: 'Fluid, organic tactical co-pilot with calm situational grounding',
    gender: 'female',
  },
  {
    id: 'deep-neural',
    name: 'Command Synth (Deep Neural)',
    lang: 'en-US',
    pitch: 0.72,
    rate: 0.96,
    desc: 'Sub-bass resonant military mainframe directive tone',
    gender: 'male',
  },
  {
    id: 'aegis-uk',
    name: 'British Tactical Liaison (Aegis-UK)',
    lang: 'en-GB',
    pitch: 1.04,
    rate: 1.05,
    desc: 'Royal defense liaison protocol with precise analytical diction',
    gender: 'female',
  },
  {
    id: 'tokyo-recon',
    name: 'Tokyo Cyber Recon (J-Voice)',
    lang: 'ja-JP',
    pitch: 1.15,
    rate: 1.12,
    desc: 'High-frequency telemetry stream with rapid bio-signal readout',
    gender: 'synth',
  },
  {
    id: 'iberia-ops',
    name: 'Iberian Tactical Net (ES-Ops)',
    lang: 'es-ES',
    pitch: 0.98,
    rate: 1.05,
    desc: 'Rapid Iberian threat vector notification cadence',
    gender: 'male',
  },
];

class VoiceAiEngine {
  private recognition: any = null;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private mediaStream: MediaStream | null = null;
  private animFrameId: number | null = null;
  private currentVolume: number = 0;
  private onVolumeChangeCallbacks: ((vol: number) => void)[] = [];
  public isListening: boolean = false;
  public isContinuousMode: boolean = false;
  public activeProfileId: string = 'valkyrie-7';
  public isCurrentlySpeaking: boolean = false;

  constructor() {
    // Initialized on user action
  }

  // Get 24-band frequency spectrum array for Equalizer
  getFrequencyBands(bandCount: number = 24): number[] {
    const bands: number[] = new Array(bandCount).fill(0);

    if (this.analyser && this.isListening) {
      const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
      this.analyser.getByteFrequencyData(dataArray);
      const binStep = Math.max(1, Math.floor(dataArray.length / bandCount));
      for (let i = 0; i < bandCount; i++) {
        let sum = 0;
        const start = i * binStep;
        const end = Math.min(dataArray.length, start + binStep);
        for (let j = start; j < end; j++) {
          sum += dataArray[j];
        }
        bands[i] = (sum / (end - start || 1)) / 255;
      }
      return bands;
    }

    // If speaking or idling with audio activity, generate procedural frequency bars
    if (this.isCurrentlySpeaking) {
      const now = performance.now() * 0.005;
      for (let i = 0; i < bandCount; i++) {
        const bellCurve = Math.exp(-Math.pow((i - bandCount * 0.38) / (bandCount * 0.28), 2));
        const noise = Math.sin(now * 2.5 + i * 0.6) * 0.35 + 0.65;
        bands[i] = Math.min(1, Math.max(0.12, bellCurve * noise * 0.95));
      }
      return bands;
    }

    // Idle ambient noise
    const time = performance.now() * 0.002;
    for (let i = 0; i < bandCount; i++) {
      bands[i] = Math.max(0.04, (Math.sin(time + i * 0.5) * 0.5 + 0.5) * 0.12);
    }
    return bands;
  }

  // Initialize Mic stream and AnalyserNode
  async startMicrophoneStream(): Promise<boolean> {
    try {
      if (typeof window === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        return false;
      }
      this.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      this.audioContext = new AudioCtxClass();
      const source = this.audioContext.createMediaStreamSource(this.mediaStream);
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 256;
      source.connect(this.analyser);

      this.monitorAudioLevel();
      return true;
    } catch (err) {
      console.warn('Microphone stream access not granted or unavailable:', err);
      return false;
    }
  }

  stopMicrophoneStream() {
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((t) => t.stop());
      this.mediaStream = null;
    }
    if (this.audioContext) {
      this.audioContext.close().catch(() => {});
      this.audioContext = null;
    }
    this.currentVolume = 0;
    this.notifyVolume(0);
  }

  private monitorAudioLevel() {
    if (!this.analyser) return;
    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);

    const checkLevel = () => {
      if (!this.analyser) return;
      this.analyser.getByteFrequencyData(dataArray);
      let sum = 0;
      for (let i = 0; i < dataArray.length; i++) {
        sum += dataArray[i];
      }
      const avg = sum / dataArray.length;
      this.currentVolume = Math.min(1, avg / 128);
      this.notifyVolume(this.currentVolume);
      this.animFrameId = requestAnimationFrame(checkLevel);
    };

    checkLevel();
  }

  onVolume(cb: (vol: number) => void) {
    this.onVolumeChangeCallbacks.push(cb);
    return () => {
      this.onVolumeChangeCallbacks = this.onVolumeChangeCallbacks.filter((c) => c !== cb);
    };
  }

  private notifyVolume(vol: number) {
    this.onVolumeChangeCallbacks.forEach((cb) => cb(vol));
  }

  getCurrentVolume(): number {
    return this.currentVolume;
  }

  // Web Speech Recognition for hands-free dictation
  startSpeechRecognition(
    onResult: (transcript: string, isFinal: boolean) => void,
    onError: (err: string) => void,
    onEnd: () => void,
    continuous: boolean = false
  ): boolean {
    if (typeof window === 'undefined') return false;

    const SpeechRecClass = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecClass) {
      onError('SpeechRecognition API is not supported in this browser. You can type directly.');
      return false;
    }

    try {
      if (this.recognition) {
        this.recognition.abort();
      }

      this.recognition = new SpeechRecClass();
      this.recognition.continuous = continuous;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-US';

      this.recognition.onstart = () => {
        this.isListening = true;
        this.isContinuousMode = continuous;
      };

      this.recognition.onresult = (event: any) => {
        let finalTranscript = '';
        let interimTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        const text = finalTranscript || interimTranscript;
        onResult(text, Boolean(finalTranscript));
      };

      this.recognition.onerror = (event: any) => {
        this.isListening = false;
        onError(event.error || 'Voice recognition error');
      };

      this.recognition.onend = () => {
        this.isListening = false;
        onEnd();
      };

      this.recognition.start();
      return true;
    } catch (e: any) {
      this.isListening = false;
      onError(e.message || 'Could not start recognition');
      return false;
    }
  }

  stopSpeechRecognition() {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {}
      this.isListening = false;
    }
  }

  // Futuristic Text-To-Speech (TTS)
  speakTacticalBriefing(
    text: string, 
    customProfileId?: string,
    onStart?: () => void, 
    onEnd?: () => void
  ) {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    window.speechSynthesis.cancel(); // cancel previous
    this.isCurrentlySpeaking = true;

    const profileId = customProfileId || this.activeProfileId;
    const profile = VOICE_PROFILES.find((p) => p.id === profileId) || VOICE_PROFILES[0];

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = profile.rate;
    utterance.pitch = profile.pitch;
    utterance.lang = profile.lang;

    // Find best voice matching the target language and aesthetic
    const voices = window.speechSynthesis.getVoices();
    const targetLangPrefix = profile.lang.slice(0, 2);
    const matchedVoice = voices.find(
      (v) =>
        v.lang.toLowerCase().startsWith(targetLangPrefix) &&
        (profile.gender === 'female' ? v.name.includes('Female') || v.name.includes('Samantha') || v.name.includes('Zira') || v.name.includes('Victoria') || v.name.includes('Google') : true)
    ) || voices.find((v) => v.lang.toLowerCase().startsWith(targetLangPrefix));

    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onstart = () => {
      this.isCurrentlySpeaking = true;
      if (onStart) onStart();
    };

    utterance.onend = () => {
      this.isCurrentlySpeaking = false;
      if (onEnd) onEnd();
    };

    utterance.onerror = () => {
      this.isCurrentlySpeaking = false;
      if (onEnd) onEnd();
    };

    window.speechSynthesis.speak(utterance);
  }

  cancelSpeech() {
    this.isCurrentlySpeaking = false;
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }
}

export const voiceAi = new VoiceAiEngine();
