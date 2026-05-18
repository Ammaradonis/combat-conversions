// Web Speech API (PLAN.md §8.7). Minimal type shims so the SenseiDrawer
// SpeechRecognition button compiles without `lib.dom.iterable` extras.

export {};

declare global {
  interface SpeechRecognitionResultAlternative {
    transcript: string;
    confidence: number;
  }
  interface SpeechRecognitionResult {
    isFinal: boolean;
    [index: number]: SpeechRecognitionResultAlternative;
    length: number;
  }
  interface SpeechRecognitionResultList {
    length: number;
    [index: number]: SpeechRecognitionResult;
    item(index: number): SpeechRecognitionResult;
  }
  interface SpeechRecognitionEvent extends Event {
    readonly resultIndex: number;
    readonly results: SpeechRecognitionResultList;
  }
  interface SpeechRecognitionErrorEvent extends Event {
    readonly error: string;
    readonly message?: string;
  }
  interface SpeechRecognition extends EventTarget {
    lang: string;
    interimResults: boolean;
    continuous: boolean;
    onresult: ((this: SpeechRecognition, event: SpeechRecognitionEvent) => void) | null;
    onerror: ((this: SpeechRecognition, event: SpeechRecognitionErrorEvent) => void) | null;
    onend: ((this: SpeechRecognition, event: Event) => void) | null;
    start(): void;
    stop(): void;
    abort(): void;
  }
  type SpeechRecognitionConstructor = new () => SpeechRecognition;
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
  // Older browsers expose the constructor as a global too.
  var SpeechRecognition: SpeechRecognitionConstructor | undefined;
}
