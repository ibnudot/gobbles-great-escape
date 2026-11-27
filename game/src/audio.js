// Gobble's Great Escape — audio.js
// All sound is synthesised with WebAudio oscillators: no audio files, no
// network, just a jump blip, a corn ding, a thud, stings, and a small
// cheerful bass-and-chirp loop that keeps the run moving.
(function () {
  'use strict';
  var Gobble = window.Gobble || (window.Gobble = {});

  var ctx = null;
  var master = null;
  var muted = false;
  var musicTimer = 0;
  var nextBeat = 0;
  var beat = 0;

  // Bass line (Hz) for one cheerful loop, plus a high chirp every 8 beats.
  var BASS = [130.81, 130.81, 196.0, 164.81, 130.81, 130.81, 220.0, 196.0];
  var BEAT_LEN = 0.21;

  function ensureContext() {
    if (ctx) return true;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
      return true;
    } catch (e) {
      return false;
    }
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (!ctx || muted) return;
    try {
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
      gain.gain.setValueAtTime(vol || 0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(gain);
      gain.connect(master);
      osc.start();
      osc.stop(ctx.currentTime + dur + 0.02);
    } catch (e) { /* sound is garnish; never break the game */ }
  }

  Gobble.Audio = {
    unlock: function () {
      if (ensureContext() && ctx.state === 'suspended') ctx.resume();
    },
    isMuted: function () { return muted; },
    toggleMute: function () {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    jump: function () { tone(320, 0.16, 'square', 0.12, 640); },
    corn: function () { tone(880, 0.1, 'sine', 0.16); tone(1320, 0.14, 'sine', 0.12); },
    hit: function () { tone(160, 0.25, 'sawtooth', 0.25, 60); },
    hide: function () { tone(520, 0.12, 'triangle', 0.1, 780); },
    caught: function () {
      tone(392, 0.3, 'sawtooth', 0.2, 370);
      setTimeout(function () { tone(311, 0.3, 'sawtooth', 0.2, 294); }, 260);
      setTimeout(function () { tone(233, 0.6, 'sawtooth', 0.22, 110); }, 520);
    },
    escaped: function () {
      var notes = [523, 659, 784, 1047];
      notes.forEach(function (f, i) {
        setTimeout(function () { tone(f, 0.28, 'triangle', 0.18); }, i * 140);
      });
    },
    click: function () { tone(660, 0.06, 'square', 0.08); },
    // Called every frame while playing: schedules the bass loop ahead of time.
    updateMusic: function (dt, playing) {
      if (!ctx || muted || !playing) return;
      musicTimer += dt;
      if (musicTimer < nextBeat) return;
      nextBeat = musicTimer + BEAT_LEN;
      var f = BASS[beat % BASS.length];
      tone(f, BEAT_LEN * 0.9, 'triangle', 0.1);
      if (beat % 8 === 4) tone(f * 4, 0.12, 'sine', 0.05);
      beat += 1;
    },
  };
})();
