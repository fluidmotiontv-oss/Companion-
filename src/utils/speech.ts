// Web Speech API Voice Recognition & Synthesis Manager

export interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

export interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message?: string;
}

// Window type augmentations for SpeechRecognition
declare global {
  interface Window {
    SpeechRecognition?: any;
    webkitSpeechRecognition?: any;
  }
}

export class CompanionVoiceEngine {
  private static synth: SpeechSynthesis | null = typeof window !== 'undefined' ? window.speechSynthesis : null;
  private static activeUtterance: SpeechSynthesisUtterance | null = null;
  private static isPlaying = false;
  private static onPlayStateChangeCallback?: (playing: boolean) => void;

  public static setOnPlayStateChange(cb: (playing: boolean) => void) {
    this.onPlayStateChangeCallback = cb;
  }

  public static isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  public static getVoices(): SpeechSynthesisVoice[] {
    if (!this.synth) return [];
    return this.synth.getVoices();
  }

  public static stop() {
    if (this.synth) {
      this.synth.cancel();
    }
    this.isPlaying = false;
    this.activeUtterance = null;
    if (this.onPlayStateChangeCallback) {
      this.onPlayStateChangeCallback(false);
    }
  }

  public static pause() {
    if (this.synth && this.isPlaying) {
      this.synth.pause();
    }
  }

  public static resume() {
    if (this.synth) {
      this.synth.resume();
    }
  }

  /**
   * Speaks text with support for embedded timing markers like [pause: 0.5s]
   */
  public static async speak(
    text: string,
    options: {
      rate?: number;
      pitch?: number;
      voiceName?: string;
      onEnd?: () => void;
    } = {}
  ): Promise<void> {
    if (!this.synth) return;

    this.stop();

    // Clean text of visual cues if any, but respect [pause: X.Xs]
    // Split by pause tags: e.g. "Setup line [pause: 0.8s] Punchline!"
    const pauseRegex = /\[pause:\s*([\d.]+)s?\]/gi;
    const segments: Array<{ text: string; pauseSeconds: number }> = [];

    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = pauseRegex.exec(text)) !== null) {
      const textBefore = text.slice(lastIndex, match.index).trim();
      const pauseSec = parseFloat(match[1]) || 0.5;
      if (textBefore) {
        segments.push({ text: textBefore, pauseSeconds: pauseSec });
      } else if (segments.length > 0) {
        segments[segments.length - 1].pauseSeconds += pauseSec;
      }
      lastIndex = match.index + match[0].length;
    }

    const remainingText = text.slice(lastIndex).trim();
    if (remainingText) {
      segments.push({ text: remainingText, pauseSeconds: 0 });
    }

    if (segments.length === 0) {
      segments.push({ text, pauseSeconds: 0 });
    }

    this.isPlaying = true;
    if (this.onPlayStateChangeCallback) {
      this.onPlayStateChangeCallback(true);
    }

    const availableVoices = this.getVoices();
    let selectedVoice: SpeechSynthesisVoice | undefined;
    if (options.voiceName && options.voiceName !== 'default') {
      selectedVoice = availableVoices.find((v) => v.name.includes(options.voiceName!) || v.lang.includes(options.voiceName!));
    }
    if (!selectedVoice) {
      // Prefer English voice with good natural quality
      selectedVoice = availableVoices.find((v) => v.lang.startsWith('en') && (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Samantha') || v.name.includes('Daniel'))) || availableVoices[0];
    }

    for (let i = 0; i < segments.length; i++) {
      if (!this.isPlaying) break;

      const seg = segments[i];
      // Clean bracket cues like [Audio Cue: ...] or [Visual Cue: ...] from speech output
      const spokenContent = seg.text
        .replace(/\[Audio Cue:[^\]]*\]/gi, '')
        .replace(/\[Visual Cue:[^\]]*\]/gi, '')
        .replace(/[#*`_~]/g, '')
        .trim();

      if (spokenContent) {
        await new Promise<void>((resolve) => {
          const utterance = new SpeechSynthesisUtterance(spokenContent);
          if (selectedVoice) utterance.voice = selectedVoice;
          utterance.rate = options.rate || 1.0;
          utterance.pitch = options.pitch || 1.0;

          utterance.onend = () => resolve();
          utterance.onerror = () => resolve();

          this.activeUtterance = utterance;
          this.synth?.speak(utterance);
        });
      }

      if (seg.pauseSeconds > 0 && this.isPlaying) {
        await new Promise((r) => setTimeout(r, seg.pauseSeconds * 1000));
      }
    }

    this.isPlaying = false;
    this.activeUtterance = null;
    if (this.onPlayStateChangeCallback) {
      this.onPlayStateChangeCallback(false);
    }
    if (options.onEnd) {
      options.onEnd();
    }
  }
}

export class VoiceRecognitionEngine {
  private recognition: any = null;
  private isListening = false;
  private onTranscriptCallback?: (transcript: string, isFinal: boolean) => void;
  private onErrorCallback?: (error: string) => void;

  constructor() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRec) {
      this.recognition = new SpeechRec();
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-US';

      this.recognition.onresult = (event: SpeechRecognitionEvent) => {
        let interim = '';
        let final = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            final += event.results[i][0].transcript;
          } else {
            interim += event.results[i][0].transcript;
          }
        }

        if (this.onTranscriptCallback) {
          this.onTranscriptCallback(final || interim, Boolean(final));
        }
      };

      this.recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        if (this.onErrorCallback) {
          this.onErrorCallback(event.error);
        }
      };

      this.recognition.onend = () => {
        this.isListening = false;
      };
    }
  }

  public isAvailable(): boolean {
    return Boolean(this.recognition);
  }

  public start(
    onTranscript: (transcript: string, isFinal: boolean) => void,
    onError?: (err: string) => void
  ) {
    if (!this.recognition) {
      onError?.('Speech recognition is not supported in this browser.');
      return;
    }
    this.onTranscriptCallback = onTranscript;
    this.onErrorCallback = onError;
    try {
      this.recognition.start();
      this.isListening = true;
    } catch {
      // Already running
    }
  }

  public stop() {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
      this.isListening = false;
    }
  }

  public getStatus(): boolean {
    return this.isListening;
  }
}
