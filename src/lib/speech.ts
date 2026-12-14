import type { AccentType } from '../types/lexora';

export function speakEnglish(
  text: string,
  accent: AccentType = 'en-US',
  rate: number = 0.95,
  onEnd?: () => void
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = accent;
  utterance.rate = rate;
  utterance.pitch = 1;

  const voices = window.speechSynthesis.getVoices();
  const preferredVoice =
    voices.find((v) => v.lang.toLowerCase() === accent.toLowerCase()) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en'));

  if (preferredVoice) {
    utterance.voice = preferredVoice;
  }

  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();

  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const win = window as unknown as {
    SpeechRecognition?: unknown;
    webkitSpeechRecognition?: unknown;
  };
  return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
}

export function calculatePronunciationMatch(expected: string, spoken: string): number {
  const normalize = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9\s']/g, '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);

  const expectedWords = normalize(expected);
  const spokenWords = normalize(spoken);

  if (expectedWords.length === 0 || spokenWords.length === 0) return 0;

  let matched = 0;
  const remaining = [...spokenWords];
  for (const word of expectedWords) {
    const idx = remaining.indexOf(word);
    if (idx !== -1) {
      matched += 1;
      remaining.splice(idx, 1);
    }
  }

  return Math.round((matched / expectedWords.length) * 100);
}
