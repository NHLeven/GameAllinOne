import { storage } from './storage.js';

export const audio = (() => {
  let ctx = null;
  let noiseBuffer = null;
  let soundEnabled = true;
  let hapticsEnabled = true;
  let storageRef = typeof storage !== 'undefined' ? storage : null;

  function syncFromStorage() {
    if (!storageRef) return;
    try {
      soundEnabled = storageRef.isSoundEnabled();
      hapticsEnabled = storageRef.isHapticsEnabled();
    } catch {
      // ignore
    }
  }

  syncFromStorage();

  function ensureContext() {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      try {
        ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function getNoiseBuffer(ac) {
    if (noiseBuffer && noiseBuffer.sampleRate === ac.sampleRate) {
      return noiseBuffer;
    }
    const len = Math.floor(ac.sampleRate * 0.12);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buf;
    return buf;
  }

  function playWoodKnock(ac, time, freq = 340, gainPeak = 0.22, dur = 0.065) {
    // Resonant wooden body tone
    const osc = ac.createOscillator();
    const bodyGain = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    osc.frequency.exponentialRampToValueAtTime(Math.max(80, freq * 0.42), time + dur);

    bodyGain.gain.setValueAtTime(0.0001, time);
    bodyGain.gain.linearRampToValueAtTime(gainPeak, time + 0.004);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc.connect(bodyGain);
    bodyGain.connect(ac.destination);
    osc.start(time);
    osc.stop(time + dur + 0.01);

    // Subtle crisp wooden click transient
    const noise = ac.createBufferSource();
    noise.buffer = getNoiseBuffer(ac);
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq * 3.1, time);
    filter.Q.setValueAtTime(2.6, time);
    const clickGain = ac.createGain();
    clickGain.gain.setValueAtTime(0.0001, time);
    clickGain.gain.linearRampToValueAtTime(gainPeak * 0.55, time + 0.002);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.022);

    noise.connect(filter);
    filter.connect(clickGain);
    clickGain.connect(ac.destination);
    noise.start(time);
    noise.stop(time + 0.03);
  }

  function playTone(ac, time, freq, endFreq, gainPeak, dur, type = 'sine') {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, time + dur);
    }
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(gainPeak, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  function playSound(name) {
    if (!soundEnabled) return;
    const ac = ensureContext();
    if (!ac) return;
    const t = ac.currentTime;

    try {
      switch (name) {
        case 'woodTap': {
          playWoodKnock(ac, t, 310 + Math.random() * 45, 0.22, 0.065);
          break;
        }
        case 'capture': {
          playWoodKnock(ac, t, 420, 0.24, 0.06);
          playWoodKnock(ac, t + 0.045, 220, 0.28, 0.09);
          break;
        }
        case 'flip': {
          const noise = ac.createBufferSource();
          noise.buffer = getNoiseBuffer(ac);
          const filter = ac.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(1100, t);
          filter.frequency.exponentialRampToValueAtTime(2400, t + 0.055);
          filter.Q.setValueAtTime(1.8, t);
          const gain = ac.createGain();
          gain.gain.setValueAtTime(0.0001, t);
          gain.gain.linearRampToValueAtTime(0.14, t + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.065);
          noise.connect(filter);
          filter.connect(gain);
          gain.connect(ac.destination);
          noise.start(t);
          noise.stop(t + 0.075);
          playWoodKnock(ac, t + 0.032, 520, 0.14, 0.05);
          break;
        }
        case 'diceRoll': {
          const offsets = [0, 0.055, 0.115, 0.185, 0.265];
          offsets.forEach((off, i) => {
            const pitch = 380 + (i % 2 === 0 ? 90 : -30) + Math.random() * 70;
            const vol = 0.13 + (i === offsets.length - 1 ? 0.08 : 0);
            playWoodKnock(ac, t + off, pitch, vol, 0.045);
          });
          break;
        }
        case 'check': {
          // Warm brass chime dyad
          playTone(ac, t, 587.33, 587.33, 0.14, 0.26, 'triangle');
          playTone(ac, t + 0.07, 880.0, 880.0, 0.11, 0.34, 'sine');
          break;
        }
        case 'win': {
          // Warm pentatonic wood-marimba arpeggio (D4 - F#4 - A4 - D5)
          const notes = [293.66, 369.99, 440.0, 587.33];
          notes.forEach((n, idx) => {
            const nt = t + idx * 0.085;
            playTone(ac, nt, n, n, 0.16, 0.42, 'triangle');
            playTone(ac, nt, n * 2, n * 2, 0.05, 0.22, 'sine');
          });
          break;
        }
        case 'invalid': {
          playTone(ac, t, 175, 130, 0.15, 0.09, 'triangle');
          playTone(ac, t + 0.095, 145, 108, 0.14, 0.11, 'triangle');
          break;
        }
        default: {
          playWoodKnock(ac, t, 330, 0.16, 0.055);
          break;
        }
      }
    } catch {
      // Ignore audio errors on restricted devices
    }
  }

  function vibrate(pattern = 12) {
    if (!hapticsEnabled) return;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch {
      // Ignore vibration errors
    }
  }

  function unlock() {
    ensureContext();
  }

  function setSoundEnabled(enabled) {
    soundEnabled = Boolean(enabled);
    if (storageRef) storageRef.setSoundEnabled(soundEnabled);
    if (soundEnabled) playSound('woodTap');
    return soundEnabled;
  }

  function setHapticsEnabled(enabled) {
    hapticsEnabled = Boolean(enabled);
    if (storageRef) storageRef.setHapticsEnabled(hapticsEnabled);
    if (hapticsEnabled) vibrate(12);
    return hapticsEnabled;
  }

  function configure(opts = {}) {
    if (opts.storage) {
      storageRef = opts.storage;
      syncFromStorage();
    }
  }

  return {
    playSound,
    vibrate,
    unlock,
    configure,
    isSoundEnabled: () => soundEnabled,
    setSoundEnabled,
    isHapticsEnabled: () => hapticsEnabled,
    setHapticsEnabled
  };
})();
