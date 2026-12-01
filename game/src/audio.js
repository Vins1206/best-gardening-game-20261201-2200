// Sunpetal Garden — tiny WebAudio sounds, synthesized live, no audio files.
// A soft plip for planting, a splash arpeggio for watering, a chime for
// harvest and a coin sparkle. M toggles mute; nothing loads over the network.

let audioContext = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function context() {
  if (audioContext) return audioContext;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  audioContext = new AudioCtor();
  return audioContext;
}

function tone(freq, start, duration, type, volume) {
  if (muted) return;
  const ctx = context();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + duration + 0.05);
}

export function playPlantSound() {
  tone(320, 0, 0.12, 'sine', 0.12);
  tone(480, 0.06, 0.14, 'sine', 0.1);
}

export function playWaterSound() {
  tone(900, 0, 0.08, 'sine', 0.07);
  tone(700, 0.07, 0.08, 'sine', 0.07);
  tone(520, 0.14, 0.12, 'sine', 0.07);
  tone(380, 0.21, 0.16, 'triangle', 0.06);
}

export function playHarvestSound() {
  tone(523, 0, 0.12, 'triangle', 0.12);
  tone(659, 0.08, 0.12, 'triangle', 0.12);
  tone(784, 0.16, 0.2, 'triangle', 0.12);
}

export function playCoinSound() {
  tone(988, 0, 0.09, 'square', 0.05);
  tone(1319, 0.07, 0.16, 'square', 0.05);
}

export function playDaySound() {
  tone(392, 0, 0.15, 'sine', 0.09);
  tone(523, 0.12, 0.2, 'sine', 0.09);
}
