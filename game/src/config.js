// Gobble's Great Escape — config.js
// Every tunable number and the three stages live here, so tuning the game
// never means hunting through the physics, the farmer AI or the renderer.
(function () {
  'use strict';
  var Gobble = window.Gobble || (window.Gobble = {});

  Gobble.CANVAS_W = 1280;
  Gobble.CANVAS_H = 800;
  Gobble.GROUND_Y = 648; // y of the ground line the turkey runs on
  Gobble.GRAVITY = 2600; // px / s^2 pulling the turkey back down
  Gobble.JUMP_VELOCITY = 1150; // px / s at the start of a jump (airtime ~0.88 s: long enough to clear a 92 px hay bale)
  Gobble.RUN_SPEED = 400; // px / s the world scrolls past the turkey
  Gobble.MOVE_SPEED = 340; // px / s the turkey steps left / right
  Gobble.PLAYER_MIN_X = 170; // how far left the turkey may step
  Gobble.PLAYER_MAX_X = 560; // how far right the turkey may step
  Gobble.PLAYER_START_X = 300;
  Gobble.PLAYER_W = 74;
  Gobble.PLAYER_H = 92;
  Gobble.PLAYER_DUCK_H = 56;
  Gobble.START_LIVES = 3;
  Gobble.START_GAP = 62; // farmer gap, 0 = caught, 100 = safely far
  Gobble.HIDE_GAP_BONUS = 14; // gap the turkey gains per full hide
  Gobble.CORN_GAP_BONUS = 2;
  Gobble.HIT_GAP_PENALTY = 18;
  Gobble.HIT_INVULN = 1.1; // seconds of mercy after a hit
  Gobble.METERS_PER_PX = 0.012; // distance bookkeeping
  Gobble.CORN_SCORE = 10;
  Gobble.DISTANCE_SCORE = 1; // points per metre run

  // The run: three stages, each 400 m, each harder than the last.
  // speed is the scroll speed, spawnGap the metres between hazards.
  Gobble.STAGES = [
    {
      name: 'THE FARMYARD', sub: 'Stage 1 of 3 — out of the pen!',
      lengthM: 400, speed: 400, spawnGapM: 26,
      sky: ['#ffd9a0', '#ffeecf'], hill: '#8fae5d', hillFar: '#b5c98a',
      ground: '#c98f4e', groundDark: '#a96f35', accent: '#7a4a21',
      hazards: ['fence', 'hay', 'corn'],
    },
    {
      name: 'THE BARN', sub: 'Stage 2 of 3 — mind the carving knives!',
      lengthM: 400, speed: 460, spawnGapM: 22,
      sky: ['#e8a56b', '#f7c98f'], hill: '#6d4a2f', hillFar: '#8a6242',
      ground: '#8a5a33', groundDark: '#6e4525', accent: '#4a2c17',
      hazards: ['hay', 'hangknife', 'crate', 'corn'],
    },
    {
      name: 'THE KITCHEN', sub: 'Stage 3 of 3 — past the oven, to the forest!',
      lengthM: 400, speed: 520, spawnGapM: 19,
      sky: ['#d97b4f', '#f2a56f'], hill: '#5d3a2a', hillFar: '#7a4f38',
      ground: '#9c6b4a', groundDark: '#7d5238', accent: '#3d2416',
      hazards: ['oven', 'fallknife', 'hangknife', 'crate', 'corn'],
    },
  ];
  Gobble.TOTAL_LENGTH_M = 1200; // the forest gate waits at 1200 m

  // One shared autumn palette, so title, HUD and every stage read as one game.
  Gobble.PALETTE = {
    turkeyBrown: '#8a5a2b', turkeyDark: '#5f3c1a', turkeyCream: '#f2dfba',
    beakOrange: '#e07b2a', wattleRed: '#c0392b', featherRed: '#b03a2e',
    farmerBlue: '#3f6d8e', farmerHat: '#d9b64a', farmerSkin: '#e8b98a',
    cornYellow: '#f5c542', heartRed: '#d64545', hudBg: 'rgba(40,22,10,0.72)',
    hudText: '#ffe9c4', accentGold: '#ffc94d',
  };

  // Deterministic random numbers: the same seed always deals the same run,
  // which is what makes the ?shot= screenshots reproducible.
  Gobble.mulberry32 = function (seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
})();
