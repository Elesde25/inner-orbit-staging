import type { WonderSceneCue } from '../data/types';

const pageTurns = ['paper-page-turn', 'paper-page-turn-2', 'paper-page-turn-3'] as const;
type PageTurnCue = typeof pageTurns[number];
export type WonderCue = WonderSceneCue | 'lantern-chime' | PageTurnCue;

let effect: HTMLAudioElement | null = null;
let lastCue: WonderCue | null = null;
let lastPageTurn: PageTurnCue | null = null;
let effectRun = 0;

export function stopWonderEffect(): void {
  effectRun++;
  effect?.pause();
}

export function playWonderEffect(cue: WonderCue, onError?: () => void): void {
  const run = ++effectRun;
  effect ??= new Audio();
  if (lastCue === cue) effect.currentTime = 0;
  else effect.src = `/library-assets/audio/${cue}.mp3`;
  lastCue = cue;
  void effect.play().catch((error: DOMException) => {
    if (run === effectRun && error.name !== 'AbortError') onError?.();
  });
}

export function playWonderPageTurn(): void {
  const choices = pageTurns.filter(cue => cue !== lastPageTurn);
  lastPageTurn = choices[Math.floor(Math.random() * choices.length)];
  playWonderEffect(lastPageTurn);
}

/* ========================= Optional Story Narration ========================= */
export function splitSentences(text: string): string[] {
  const parts = text.match(/[^.!?]+[.!?]+["']?|[^.!?]+$/g);
  return (parts ?? [text]).map((s) => s.trim()).filter(Boolean);
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

export function hasBrowserNarrationVoice(): boolean {
  return isSpeechSupported() && window.speechSynthesis.getVoices().some((voice) => /^en(?:-|$)/i.test(voice.lang));
}

function pickWarmVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const en = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  const preferred = en.find((v) => /samantha|karen|moira|aria|jenny|natural|google us english/i.test(v.name));
  return preferred ?? en[0] ?? voices[0];
}

export interface NarrationHandle {
  stop: () => void;
}

interface NarrationOptions {
  rate: number;
  onSentence: (index: number) => void;
  onEnd: () => void;
  onError?: () => void;
}

export function playStoryRecording(
  passageId: string,
  sentenceStarts: number[],
  options: NarrationOptions,
): NarrationHandle {
  const audio = new Audio(`/library-assets/narration/${encodeURIComponent(passageId)}.mp3`);
  audio.playbackRate = options.rate;
  let active = true;
  let lastSentence = -1;

  function updateSentence() {
    if (!active) return;
    const index = sentenceStarts.findLastIndex((start) => start <= audio.currentTime);
    if (index !== lastSentence) {
      lastSentence = index;
      options.onSentence(index);
    }
  }

  function finish(error: boolean) {
    if (!active) return;
    active = false;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    if (error) options.onError?.();
    else options.onEnd();
  }

  audio.onplaying = updateSentence;
  audio.ontimeupdate = updateSentence;
  audio.onended = () => finish(false);
  audio.onerror = () => finish(true);
  void audio.play().catch(() => finish(true));
  return {
    stop: () => {
      if (!active) return;
      active = false;
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      options.onSentence(-1);
    },
  };
}

export function speakStorySentences(sentences: string[], options: NarrationOptions): NarrationHandle {
  if (!isSpeechSupported() || !sentences.length) {
    options.onError?.();
    return { stop: () => {} };
  }

  let cancelled = false;
  window.speechSynthesis.cancel();
  const voice = pickWarmVoice();

  const speakNext = (index: number) => {
    if (cancelled) return;
    if (index >= sentences.length) {
      options.onSentence(-1);
      options.onEnd();
      return;
    }
    options.onSentence(index);
    const utt = new SpeechSynthesisUtterance(sentences[index]);
    if (voice) utt.voice = voice;
    utt.rate = options.rate;
    utt.pitch = 1.04;
    utt.onend = () => {
      if (!cancelled) speakNext(index + 1);
    };
    utt.onerror = () => {
      if (!cancelled) {
        options.onSentence(-1);
        options.onError?.();
      }
    };
    window.speechSynthesis.speak(utt);
  };

  speakNext(0);

  return {
    stop: () => {
      cancelled = true;
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore synthesis cancel errors
      }
      options.onSentence(-1);
    },
  };
}
