// Tiny synthesized sound effects (no audio files). Must be started from a click.
let ctx;
function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function noise(c, seconds) {
  const buf = c.createBuffer(1, c.sampleRate * seconds, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  return src;
}

// Rising whoosh while the launch charges up.
export function whoosh(duration = 0.65) {
  try {
    const c = ac(), t = c.currentTime;
    const src = noise(c, duration);
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 1.2;
    bp.frequency.setValueAtTime(300, t);
    bp.frequency.exponentialRampToValueAtTime(5000, t + duration);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.6, t + duration * 0.9);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    src.connect(bp).connect(g).connect(c.destination);
    src.start(t);
  } catch {}
}

// Heavy impact.
export function boom() {
  try {
    const c = ac(), t = c.currentTime;
    const o = c.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(150, t);
    o.frequency.exponentialRampToValueAtTime(38, t + 0.6);
    const g = c.createGain();
    g.gain.setValueAtTime(1, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + 0.8);
    const n = noise(c, 0.25);
    const lp = c.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1800;
    const ng = c.createGain();
    ng.gain.setValueAtTime(0.7, t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    n.connect(lp).connect(ng).connect(c.destination);
    n.start(t);
  } catch {}
}

// Sharp blade slash.
export function slash() {
  try {
    const c = ac(), t = c.currentTime;
    const n = noise(c, 0.22);
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(2500, t);
    hp.frequency.exponentialRampToValueAtTime(7000, t + 0.15);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.5, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
    n.connect(hp).connect(g).connect(c.destination);
    n.start(t);
  } catch {}
}

// Quick thud for each panel slam.
export function thud(pitch = 90) {
  try {
    const c = ac(), t = c.currentTime;
    const o = c.createOscillator();
    o.frequency.setValueAtTime(pitch, t);
    o.frequency.exponentialRampToValueAtTime(40, t + 0.2);
    const g = c.createGain();
    g.gain.setValueAtTime(0.5, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + 0.25);
  } catch {}
}
