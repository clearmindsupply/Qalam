import { getSettings } from '../core/settings';

let ac: AudioContext | null = null;

/** Short synthesized cues, no audio files needed. */
export function sfx(kind: 'good' | 'bad' | 'pop') {
  if (!getSettings().sounds) return;
  try {
    ac ??= new AudioContext();
    const t = ac.currentTime;
    const notes: [number, number][] =
      kind === 'good'
        ? [
            [784, 0],
            [1175, 0.09],
          ]
        : kind === 'bad'
          ? [
              [247, 0],
              [208, 0.11],
            ]
          : [[660, 0]];
    for (const [f, dt] of notes) {
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = kind === 'bad' ? 'triangle' : 'sine';
      osc.frequency.value = f;
      const peak = kind === 'pop' ? 0.08 : 0.16;
      g.gain.setValueAtTime(0.0001, t + dt);
      g.gain.exponentialRampToValueAtTime(peak, t + dt + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dt + (kind === 'pop' ? 0.08 : 0.24));
      osc.connect(g).connect(ac.destination);
      osc.start(t + dt);
      osc.stop(t + dt + 0.3);
    }
  } catch {
    /* audio unavailable */
  }
}
