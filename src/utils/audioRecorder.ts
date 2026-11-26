/**
 * Audio recording and transcription helper
 */
export async function recordAudioBlob(maxDurationMs = 15000): Promise<{ base64: string; mimeType: string }> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  
  // Prefer webm or mp4
  let mimeType = 'audio/webm';
  if (!MediaRecorder.isTypeSupported('audio/webm')) {
    if (MediaRecorder.isTypeSupported('audio/mp4')) {
      mimeType = 'audio/mp4';
    } else {
      mimeType = '';
    }
  }

  const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
  const chunks: Blob[] = [];

  return new Promise((resolve, reject) => {
    let timeoutId: any = null;

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) {
        chunks.push(e.data);
      }
    };

    recorder.onstop = async () => {
      clearTimeout(timeoutId);
      stream.getTracks().forEach((track) => track.stop());
      const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        const base64 = dataUrl.split(',')[1];
        resolve({ base64, mimeType: blob.type || 'audio/webm' });
      };
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(blob);
    };

    recorder.onerror = (e) => {
      clearTimeout(timeoutId);
      stream.getTracks().forEach((track) => track.stop());
      reject(e);
    };

    recorder.start(250);

    timeoutId = setTimeout(() => {
      if (recorder.state === 'recording') {
        recorder.stop();
      }
    }, maxDurationMs);
  });
}

/**
 * 16-bit PCM Audio Player for 24kHz Gemini Live output
 */
export class PcmPlayer {
  private audioCtx: AudioContext | null = null;
  private nextStartTime = 0;
  private isPlaying = false;

  constructor(private sampleRate = 24000) {}

  public init() {
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.audioCtx = new AudioContextClass({ sampleRate: this.sampleRate });
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  public playChunk(base64Pcm: string) {
    this.init();
    if (!this.audioCtx) return;

    try {
      const binaryString = atob(base64Pcm);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      // 16-bit signed PCM
      const int16 = new Int16Array(bytes.buffer);
      const float32 = new Float32Array(int16.length);
      for (let i = 0; i < int16.length; i++) {
        float32[i] = int16[i] / 32768.0;
      }

      const audioBuffer = this.audioCtx.createBuffer(1, float32.length, this.sampleRate);
      audioBuffer.getChannelData(0).set(float32);

      const source = this.audioCtx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(this.audioCtx.destination);

      const now = this.audioCtx.currentTime;
      if (this.nextStartTime < now) {
        this.nextStartTime = now + 0.05; // small buffer to avoid clicks
      }

      source.start(this.nextStartTime);
      this.nextStartTime += audioBuffer.duration;
      this.isPlaying = true;
    } catch (err) {
      console.error('Error playing PCM audio chunk:', err);
    }
  }

  public stop() {
    if (this.audioCtx) {
      this.audioCtx.close();
      this.audioCtx = null;
    }
    this.nextStartTime = 0;
    this.isPlaying = false;
  }
}
