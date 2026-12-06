import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Summary } from '../content/types';
import { findSummary, useStore } from './store';

/**
 * Listen mode: reads a summary aloud with the browser's built-in speech synthesis,
 * one key idea at a time. Chunks are kept short because some browsers cut off long utterances.
 */

export const supportsSpeech = () => typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

interface PlayerState {
  summaryId: string | null;
  /** -1 = intro (title + about). */
  idea: number;
  playing: boolean;
  rate: number;
  voiceURI: string | null;
  play: (summaryId: string, idea?: number) => void;
  pause: () => void;
  resume: () => void;
  toggle: () => void;
  skip: (delta: 1 | -1) => void;
  stop: () => void;
  setRate: (r: number) => void;
  setVoice: (uri: string | null) => void;
}

let token = 0;
let tick: number | undefined;
let pending = 0;

function chunks(s: Summary, idea: number): string[] {
  const parts = idea < 0 ? [`${s.title}, by ${s.author}.`, s.about] : [`Key idea ${idea + 1}. ${s.ideas[idea].title}.`, ...s.ideas[idea].body, s.ideas[idea].line];
  // Split long paragraphs into sentences of a manageable size.
  return parts.flatMap((p) => p.match(/[^.!?]+[.!?]+["”’)]*\s*|[^.!?]+$/g)?.map((x) => x.trim()).filter(Boolean) ?? [p]);
}

function voiceFor(uri: string | null): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  return (uri && voices.find((v) => v.voiceURI === uri)) || voices.find((v) => v.lang.startsWith('en') && v.default) || voices.find((v) => v.lang.startsWith('en'));
}

function startClock() {
  clearInterval(tick);
  tick = window.setInterval(() => {
    pending++;
    if (pending >= 10) {
      useStore.getState().logSeconds(pending);
      pending = 0;
    }
  }, 1000);
}
function stopClock() {
  clearInterval(tick);
  if (pending) useStore.getState().logSeconds(pending);
  pending = 0;
}

export const usePlayer = create<PlayerState>()(
  persist(
    (set, get) => {
      const speakIdea = (summaryId: string, idea: number) => {
        const s = findSummary(summaryId);
        if (!s || !supportsSpeech()) return;
        const my = ++token;
        const synth = window.speechSynthesis;
        synth.cancel();
        const queue = chunks(s, idea);
        let i = 0;
        const next = () => {
          if (my !== token) return;
          if (i >= queue.length) {
            // Idea done: move on, or finish the summary.
            if (idea >= 0) useStore.getState().setIdea(summaryId, Math.min(idea + 1, s.ideas.length - 1));
            if (idea + 1 < s.ideas.length) {
              set({ idea: idea + 1 });
              speakIdea(summaryId, idea + 1);
            } else {
              useStore.getState().finish(summaryId);
              stopClock();
              set({ playing: false });
            }
            return;
          }
          const u = new SpeechSynthesisUtterance(queue[i++]);
          const v = voiceFor(get().voiceURI);
          if (v) u.voice = v;
          u.lang = v?.lang ?? 'en-US';
          u.rate = get().rate;
          u.onend = next;
          u.onerror = (e) => {
            if (e.error !== 'interrupted' && e.error !== 'canceled') next();
          };
          synth.speak(u);
        };
        next();
      };

      return {
        summaryId: null,
        idea: -1,
        playing: false,
        rate: 1,
        voiceURI: null,
        play: (summaryId, idea = -1) => {
          useStore.getState().openSummary(summaryId);
          set({ summaryId, idea, playing: true });
          startClock();
          speakIdea(summaryId, idea);
        },
        pause: () => {
          if (supportsSpeech()) window.speechSynthesis.pause();
          stopClock();
          set({ playing: false });
        },
        resume: () => {
          const { summaryId, idea } = get();
          if (!summaryId) return;
          const synth = window.speechSynthesis;
          set({ playing: true });
          startClock();
          // Resuming is unreliable across browsers; restart the current idea if nothing is queued.
          if (synth.paused && synth.speaking) synth.resume();
          else speakIdea(summaryId, idea);
        },
        toggle: () => (get().playing ? get().pause() : get().resume()),
        skip: (delta) => {
          const { summaryId, idea } = get();
          const s = summaryId ? findSummary(summaryId) : undefined;
          if (!s || !summaryId) return;
          const n = Math.max(-1, Math.min(s.ideas.length - 1, idea + delta));
          set({ idea: n, playing: true });
          startClock();
          speakIdea(summaryId, n);
        },
        stop: () => {
          token++;
          if (supportsSpeech()) window.speechSynthesis.cancel();
          stopClock();
          set({ summaryId: null, idea: -1, playing: false });
        },
        setRate: (rate) => {
          set({ rate });
          const { playing, summaryId, idea } = get();
          if (playing && summaryId) speakIdea(summaryId, idea);
        },
        setVoice: (voiceURI) => set({ voiceURI }),
      };
    },
    {
      name: 'bookly-player',
      version: 1,
      partialize: (s) => ({ rate: s.rate, voiceURI: s.voiceURI }),
    },
  ),
);
