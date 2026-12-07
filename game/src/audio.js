// Sound: tiny synthesized blips from the Web Audio API, no audio files. The
// context starts on the first user gesture; headless runs stay silent.
let ctx = null;
let enabled = true;

function audio() {
  if (!enabled) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    enabled = false;
    return null;
  }
}

function tone(freq, start, dur, type = 'sine', gain = 0.12) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime + start);
  amp.gain.setValueAtTime(0, ac.currentTime + start);
  amp.gain.linearRampToValueAtTime(gain, ac.currentTime + start + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + start + dur);
  osc.connect(amp);
  amp.connect(ac.destination);
  osc.start(ac.currentTime + start);
  osc.stop(ac.currentTime + start + dur + 0.05);
}

function sweep(from, to, dur, type = 'triangle', gain = 0.1) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, ac.currentTime);
  osc.frequency.exponentialRampToValueAtTime(to, ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  osc.connect(amp);
  amp.connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur + 0.05);
}

export function playSound(name) {
  switch (name) {
    case 'pickup':
      tone(660, 0, 0.12);
      tone(880, 0.09, 0.16);
      break;
    case 'talk':
      tone(440, 0, 0.08, 'triangle', 0.06);
      tone(520, 0.07, 0.08, 'triangle', 0.06);
      break;
    case 'page':
      sweep(300, 900, 0.18, 'sine', 0.05);
      break;
    case 'door':
      sweep(140, 70, 0.5, 'sawtooth', 0.06);
      tone(220, 0.4, 0.1, 'triangle', 0.08);
      break;
    case 'locked':
      tone(160, 0, 0.09, 'square', 0.07);
      tone(160, 0.12, 0.09, 'square', 0.07);
      break;
    case 'pour':
      sweep(500, 240, 0.5, 'sine', 0.07);
      break;
    case 'ignite':
      sweep(200, 1400, 0.25, 'sawtooth', 0.06);
      tone(880, 0.2, 0.2);
      tone(1174, 0.3, 0.3);
      break;
    case 'steps':
      tone(180, 0, 0.07, 'triangle', 0.07);
      tone(180, 0.18, 0.07, 'triangle', 0.07);
      break;
    case 'win':
      [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.14, 0.35));
      break;
    default:
      break;
  }
}
