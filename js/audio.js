/* ==========================================================================
   Picnic Math — tiny synth + friendly narration (no audio files, works offline)
   ========================================================================== */
(function () {
  'use strict';

  let ctx = null;
  let master = null;
  let getSoundOn = () => true;
  let voices = [];

  function soundEnabled() {
    try { return !!getSoundOn(); } catch (e) { return false; }
  }

  function ensureCtx() {
    if (!soundEnabled()) return null;
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.85;
        master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    } catch (e) {
      return null;
    }
  }

  function tone(freq, opts) {
    const c = ensureCtx();
    if (!c) return;
    const o = opts || {};
    const dur = o.dur == null ? 0.24 : o.dur;
    const vol = o.vol == null ? 0.1 : o.vol;
    const delay = o.delay || 0;
    const attack = o.attack || 0.012;
    const t = c.currentTime + delay;
    try {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = o.type || 'sine';
      osc.frequency.setValueAtTime(freq, t);
      if (o.endFreq) osc.frequency.exponentialRampToValueAtTime(o.endFreq, t + dur);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(vol, t + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + dur + 0.05);
    } catch (e) { /* audio is a nice-to-have */ }
  }

  function mallet(freq, vol, delay, dur) {
    tone(freq, { type: 'sine', vol: vol, delay: delay, dur: dur || 0.34, attack: 0.008 });
    tone(freq * 2, { type: 'triangle', vol: vol * 0.2, delay: delay, dur: Math.min(0.2, (dur || 0.34) * 0.6), attack: 0.005 });
  }

  const FRUIT_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0];
  const COOKIE_NOTES = [349.23, 392.0, 440.0, 523.25, 587.33, 698.46, 783.99, 880.0, 1046.5, 1174.66, 1396.91, 1567.98];

  const Sound = {
    unlock() { ensureCtx(); unlockNarration(); },

    tap() {
      tone(660, { type: 'triangle', vol: 0.055, dur: 0.09 });
    },

    fruit(index) {
      const f = FRUIT_NOTES[Math.max(0, Math.min(FRUIT_NOTES.length - 1, index))];
      mallet(f, 0.115, 0, 0.36);
    },

    cookie(index) {
      const f = COOKIE_NOTES[Math.max(0, Math.min(COOKIE_NOTES.length - 1, index))];
      mallet(f, 0.1, 0, 0.3);
      tone(f / 2, { type: 'sine', vol: 0.045, dur: 0.24, attack: 0.01 });
    },

    returnNote() {
      tone(392, { type: 'triangle', vol: 0.07, dur: 0.16 });
      tone(329.63, { type: 'sine', vol: 0.055, dur: 0.2, delay: 0.07 });
    },

    roll() {
      for (let i = 0; i < 6; i++) {
        tone(170 + i * 12 + Math.random() * 22, { type: 'triangle', vol: 0.075, delay: i * 0.075, dur: 0.055 });
      }
    },

    land() {
      tone(783.99, { type: 'sine', vol: 0.085, dur: 0.2 });
      tone(1046.5, { type: 'sine', vol: 0.07, dur: 0.28, delay: 0.09 });
    },

    chime() {
      mallet(659.25, 0.07, 0, 0.28);
      mallet(880.0, 0.06, 0.1, 0.34);
    },

    success() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      notes.forEach((n, i) => mallet(n, 0.105, i * 0.105, 0.44));
      tone(523.25, { type: 'triangle', vol: 0.05, delay: 0.56, dur: 0.7, attack: 0.04 });
      tone(783.99, { type: 'triangle', vol: 0.045, delay: 0.56, dur: 0.7, attack: 0.04 });
      tone(1567.98, { type: 'sine', vol: 0.035, delay: 0.78, dur: 0.7 });
    },

    sticker() {
      mallet(1318.51, 0.085, 0, 0.32);
      mallet(1760.0, 0.065, 0.11, 0.4);
      tone(2637.02, { type: 'sine', vol: 0.035, delay: 0.2, dur: 0.45 });
    },

    oops() {
      tone(392, { type: 'triangle', vol: 0.06, dur: 0.17 });
      tone(329.63, { type: 'triangle', vol: 0.055, delay: 0.13, dur: 0.24 });
    }
  };

  /* ---------------------------------------------------------------------
     Narration
     --------------------------------------------------------------------- */

  const PREFERRED = [
    'Samantha', 'Google US English', 'Microsoft Aria', 'Microsoft Jenny', 'Microsoft Zira',
    'Karen', 'Moira', 'Tessa', 'Google UK English Female', 'Microsoft Sonia'
  ];

  function refreshVoices() {
    try {
      if ('speechSynthesis' in window) voices = window.speechSynthesis.getVoices() || [];
    } catch (e) { voices = []; }
  }

  function pickVoice() {
    if (!voices.length) refreshVoices();
    const english = voices.filter(v => String(v.lang || '').toLowerCase().indexOf('en') === 0);
    for (const name of PREFERRED) {
      const found = english.find(v => String(v.name || '').toLowerCase().indexOf(name.toLowerCase()) !== -1);
      if (found) return found;
    }
    return english.find(v => /female|woman|natural/i.test(v.name || '')) || english[0] || voices[0] || null;
  }

  /* ---------------------------------------------------------------------
     Narration: bundled recordings first, the device's voice as a fallback
     --------------------------------------------------------------------- */

  // Generated lookup: spoken line -> MP3 in assets/voice/ (see tools/voice_gen.py).
  const CLIP_MAP = (window.PICNIC_VOICE && typeof window.PICNIC_VOICE === 'object') ? window.PICNIC_VOICE : {};
  // 40 ms of silence, played once on the first tap to unlock clip playback on iOS.
  const SILENT_WAV = 'data:audio/wav;base64,UklGRmQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YUABAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';

  let clipEl = null;
  let activeClip = null;
  let speakSeq = 0;
  let narrationUnlocked = false;

  function normalizeText(text) {
    return String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
  }

  function clipURL(text) {
    const key = normalizeText(text);
    return Object.prototype.hasOwnProperty.call(CLIP_MAP, key) ? CLIP_MAP[key] : null;
  }

  function getClipEl() {
    if (!clipEl) {
      clipEl = new Audio();
      clipEl.preload = 'auto';
      try { clipEl.setAttribute('playsinline', ''); } catch (e) { /* no-op */ }
    }
    return clipEl;
  }

  function cancelClip(result) {
    if (activeClip) {
      const c = activeClip;
      activeClip = null;
      c.cancel(result || { ok: true, cancelled: true });
    }
  }

  // Play one recorded line. Always resolves with { ok } — never rejects.
  function playClip(url) {
    cancelClip();
    return new Promise(resolve => {
      let el;
      try { el = getClipEl(); } catch (e) { resolve({ ok: false }); return; }
      let settled = false;
      let started = false;
      let startTimer = null;
      let endTimer = null;

      const cleanup = () => {
        clearTimeout(startTimer);
        clearTimeout(endTimer);
        el.removeEventListener('playing', onPlaying);
        el.removeEventListener('ended', onEnded);
        el.removeEventListener('error', onError);
        if (activeClip === ctl) activeClip = null;
      };
      const finish = (result) => {
        if (settled) return;
        settled = true;
        cleanup();
        resolve(result);
      };
      const armEndGuard = () => {
        clearTimeout(startTimer);
        const left = (isFinite(el.duration) && el.duration > 0) ? Math.max(0, el.duration - (el.currentTime || 0)) : 15;
        clearTimeout(endTimer);
        endTimer = setTimeout(() => finish({ ok: true }), left * 1000 + 1500);
      };
      const onPlaying = () => {
        if (settled) return;
        started = true;
        armEndGuard();
      };
      const onEnded = () => finish({ ok: true });
      const onError = () => finish({ ok: false });
      const ctl = {
        cancel(result) {
          if (settled) return;
          try { el.pause(); } catch (e) { /* no-op */ }
          finish(result || { ok: true, cancelled: true });
        }
      };

      activeClip = ctl;
      el.addEventListener('playing', onPlaying);
      el.addEventListener('ended', onEnded);
      el.addEventListener('error', onError);
      // If the clip is missing or the browser refuses to play it, give up quickly
      // so the caller can fall back to the device voice.
      startTimer = setTimeout(() => {
        if (settled || started) return;
        try { el.pause(); } catch (e) { /* no-op */ }
        finish({ ok: false });
      }, 3000);
      try {
        el.pause();
        el.src = url;
        const p = el.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            if (settled || started) return;
            started = true;
            armEndGuard();
          }, () => {
            if (!started) finish({ ok: false });
          });
        }
      } catch (e) {
        finish({ ok: false });
      }
    });
  }

  function unlockNarration() {
    // Browsers only allow sound to start from a tap. On the first tap, prime the
    // shared clip element (and the speech fallback) so narration that follows an
    // animation a moment later is allowed to play.
    if (narrationUnlocked) return;
    narrationUnlocked = true;
    try {
      const el = getClipEl();
      if (!activeClip) {
        el.src = SILENT_WAV;
        const p = el.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            if (el.src === SILENT_WAV) { try { el.pause(); } catch (e) { /* no-op */ } }
          }, () => {});
        }
      }
    } catch (e) { /* no-op */ }
    try {
      if ('speechSynthesis' in window && window.SpeechSynthesisUtterance) {
        const u = new SpeechSynthesisUtterance(' ');
        u.volume = 0;
        window.speechSynthesis.speak(u);
      }
    } catch (e) { /* no-op */ }
  }

  function stopSpeech() {
    speakSeq += 1;
    cancelClip();
    try {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    } catch (e) { /* no-op */ }
  }

  function speakWithDeviceVoice(text, o) {
    if (!('speechSynthesis' in window) || !window.SpeechSynthesisUtterance) return;
    try {
      if (o.interrupt !== false) window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = o.rate == null ? 0.92 : o.rate;
      u.pitch = o.pitch == null ? 1.07 : o.pitch;
      u.volume = 1;
      const v = pickVoice();
      if (v) { u.voice = v; u.lang = v.lang || 'en-US'; }
      if (typeof o.onend === 'function') u.onend = o.onend;
      window.speechSynthesis.speak(u);
    } catch (e) { /* narration is a nice-to-have */ }
  }

  function speak(text, opts) {
    if (!soundEnabled() || !text) return;
    const o = opts || {};
    stopSpeech();
    const token = speakSeq;
    const url = clipURL(text);
    if (!url) {
      speakWithDeviceVoice(text, o);
      return;
    }
    playClip(url).then(res => {
      // A missing or unplayable clip falls back to the device voice — but only
      // if nothing newer has been requested in the meantime.
      if (!res.ok && !res.cancelled && token === speakSeq && soundEnabled()) {
        speakWithDeviceVoice(text, o);
      }
    });
  }

  function speakAsyncWithDeviceVoice(text, o, fallbackMs, maxMs) {
    return new Promise(resolve => {
      if (!soundEnabled() || !text || !('speechSynthesis' in window) || !window.SpeechSynthesisUtterance) {
        setTimeout(resolve, fallbackMs);
        return;
      }
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        resolve();
      };
      const timer = setTimeout(finish, maxMs);
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'en-US';
        u.rate = o.rate == null ? 0.88 : o.rate;
        u.pitch = o.pitch == null ? 1.08 : o.pitch;
        u.volume = 1;
        const v = pickVoice();
        if (v) { u.voice = v; u.lang = v.lang || 'en-US'; }
        u.onend = finish;
        // If the device has no voice (or speech errors), keep a calm rhythm anyway.
        u.onerror = function () { setTimeout(finish, fallbackMs); };
        window.speechSynthesis.speak(u);
      } catch (e) {
        setTimeout(finish, fallbackMs);
      }
    });
  }

  function speakAsync(text, opts) {
    const o = opts || {};
    const fallbackMs = o.fallbackMs == null ? 560 : o.fallbackMs;
    const maxMs = o.maxMs == null ? 1700 : o.maxMs;
    return new Promise(resolve => {
      if (!soundEnabled() || !text) {
        setTimeout(resolve, fallbackMs);
        return;
      }
      const url = clipURL(text);
      if (!url) {
        speakAsyncWithDeviceVoice(text, o, fallbackMs, maxMs).then(resolve);
        return;
      }
      // Recorded clips resolve when the audio finishes, so on-screen highlights
      // stay in step with the voice on every device.
      stopSpeech();
      const token = speakSeq;
      playClip(url).then(res => {
        if (res.ok || res.cancelled || token !== speakSeq) { resolve(); return; }
        speakAsyncWithDeviceVoice(text, o, fallbackMs, maxMs).then(resolve);
      });
    });
  }

  function init(getter) {
    getSoundOn = getter || (() => true);
    if ('speechSynthesis' in window) {
      refreshVoices();
      try { window.speechSynthesis.addEventListener('voiceschanged', refreshVoices); } catch (e) { /* older */ }
      setTimeout(refreshVoices, 400);
    }
  }

  window.PicnicAudio = { init, Sound, speak, speakAsync, stopSpeech, clipURL };
})();
