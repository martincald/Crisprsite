// Tiny synthesized blips. Off by default; the AudioContext is only created after
// the player turns sound on (a user gesture).
type Blip = 'grass' | 'strand' | 'eatTick' | 'hurt' | 'clear';

let ctx: AudioContext | null = null;
let enabled = false;
let lastGrass = 0;

export function setSound(on: boolean) {
  enabled = on;
  if (on && !ctx) ctx = new AudioContext();
  if (on && ctx?.state === 'suspended') void ctx.resume();
}

const NOTES: Record<Blip, { freqs: number[]; dur: number; type: OscillatorType; gain: number }> = {
  grass: { freqs: [520], dur: 0.04, type: 'square', gain: 0.03 },
  strand: { freqs: [440, 660, 880], dur: 0.08, type: 'triangle', gain: 0.08 },
  eatTick: { freqs: [880, 1320], dur: 0.09, type: 'square', gain: 0.05 },
  hurt: { freqs: [330, 220, 147], dur: 0.14, type: 'sawtooth', gain: 0.05 },
  clear: { freqs: [523, 659, 784, 1047], dur: 0.12, type: 'triangle', gain: 0.08 },
};

export function play(blip: Blip) {
  if (!enabled || !ctx) return;
  const now = ctx.currentTime;
  if (blip === 'grass') {
    if (now - lastGrass < 0.09) return;
    lastGrass = now;
  }
  const n = NOTES[blip];
  n.freqs.forEach((f, i) => {
    const osc = ctx!.createOscillator();
    const gain = ctx!.createGain();
    const t = now + i * n.dur;
    osc.type = n.type;
    osc.frequency.value = f;
    gain.gain.setValueAtTime(n.gain, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + n.dur);
    osc.connect(gain).connect(ctx!.destination);
    osc.start(t);
    osc.stop(t + n.dur);
  });
}
