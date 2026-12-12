import { useCallback } from 'react';

export function useSpeech(ttsEnabled = true, sfxEnabled = true) {
  const speak = useCallback(
    (text: string, lang = 'es-ES', rate = 0.95) => {
      if (!ttsEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return false;
      }
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang;
        utterance.rate = rate;
        window.speechSynthesis.speak(utterance);
        return true;
      } catch {
        return false;
      }
    },
    [ttsEnabled]
  );

  const playChime = useCallback(
    (type: 'correct' | 'wrong' | 'complete') => {
      if (!sfxEnabled || typeof window === 'undefined') return;
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      try {
        const ctx = new AudioCtx();
        const now = ctx.currentTime;

        const playTone = (freq: number, start: number, duration: number, gainPeak = 0.08) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = type === 'wrong' ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(freq, now + start);
          gain.gain.setValueAtTime(0.001, now + start);
          gain.gain.exponentialRampToValueAtTime(gainPeak, now + start + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + start + duration);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + start);
          osc.stop(now + start + duration + 0.02);
        };

        if (type === 'correct') {
          playTone(523.25, 0, 0.14);
          playTone(659.25, 0.09, 0.18);
        } else if (type === 'wrong') {
          playTone(260, 0, 0.14, 0.07);
          playTone(210, 0.1, 0.18, 0.07);
        } else {
          playTone(523.25, 0, 0.12);
          playTone(659.25, 0.09, 0.12);
          playTone(783.99, 0.18, 0.16);
          playTone(1046.5, 0.28, 0.28);
        }
      } catch {
        // Ignore audio context autoplay blocks
      }
    },
    [sfxEnabled]
  );

  return { speak, playChime };
}
