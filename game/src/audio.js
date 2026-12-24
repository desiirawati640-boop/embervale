// EMBERVALE sound: every noise is synthesized with WebAudio — no files.

let ctx = null;
let muted = false;

export function initAudio() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
}

export function toggleMute() { muted = !muted; return muted; }

function tone(freq, dur, type = "sine", vol = 0.16, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

function noiseBurst(dur, vol = 0.12, freq = 900) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filter = ctx.createBiquadFilter(); filter.type = "bandpass"; filter.frequency.value = freq;
  const gain = ctx.createGain(); gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(t);
}

export const sfx = {
  swing() { noiseBurst(0.14, 0.10, 1600); },
  hit() { tone(180, 0.12, "square", 0.10, 70); noiseBurst(0.08, 0.08, 500); },
  hurt() { tone(320, 0.22, "sawtooth", 0.12, 110); },
  coin() { tone(988, 0.09, "square", 0.07); tone(1319, 0.16, "square", 0.07, null, 0.07); },
  petal() { tone(784, 0.14, "sine", 0.12); tone(1175, 0.22, "sine", 0.10, null, 0.09); },
  heart() { tone(659, 0.14, "sine", 0.14); tone(880, 0.24, "sine", 0.12, null, 0.1); },
  shard() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5, "triangle", 0.16, null, i * 0.13)); },
  quest() { tone(587, 0.18, "triangle", 0.15); tone(880, 0.32, "triangle", 0.15, null, 0.14); },
  talk() { tone(440 + Math.random() * 120, 0.07, "sine", 0.05); },
  gallop() { noiseBurst(0.07, 0.05, 260); },
  splash() { noiseBurst(0.2, 0.06, 700); },
  discover() { tone(392, 0.3, "triangle", 0.14); tone(587, 0.45, "triangle", 0.14, null, 0.16); },
  win() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.65, "triangle", 0.17, null, i * 0.2)); },
  enemyDown() { tone(300, 0.3, "square", 0.09, 60); },
};
