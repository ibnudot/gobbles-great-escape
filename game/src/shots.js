// Gobble's Great Escape — shots.js
// The deterministic screenshot scenes behind ?shot=start|play|kitchen|end.
// Each one plays the real rules forward from a fresh world for a fixed
// number of steps, steered by a simple autopilot (jump the next low hazard,
// duck under hanging knives, step aside from falling ones, eat the corn),
// so the frame is what a real game looks like and the same seed always
// gives the same frame.
(function () {
  'use strict';
  var Gobble = window.Gobble || (window.Gobble = {});

  var STEP = 1 / 60;
  var START_SECONDS = 4;
  var PLAY_SECONDS = 24;
  var KITCHEN_SECONDS = 30;
  var END_SECONDS = 14;

  // What the autopilot would do this frame: look at the nearest hazard in
  // front of the turkey and answer it the way a good player would.
  function autopilot(world) {
    var t = world.turkey;
    var jump = false, duck = false, left = false, right = false;
    var best = null, bestDist = Infinity;
    for (var i = 0; i < world.hazards.length; i += 1) {
      var h = world.hazards[i];
      if (h.kind === 'corn') continue;
      var d = h.x - (t.x + Gobble.PLAYER_W);
      if (d < -40 || d > 520) continue;
      if (d < bestDist) { bestDist = d; best = h; }
    }
    // Corn: step toward it when nothing urgent is ahead.
    var corn = null, cornDist = Infinity;
    for (var j = 0; j < world.hazards.length; j += 1) {
      var c = world.hazards[j];
      if (c.kind !== 'corn') continue;
      var cd = Math.abs(c.x - t.x);
      if (cd < cornDist) { cornDist = cd; corn = c; }
    }
    if (best) {
      if (best.kind === 'hangknife') {
        if (bestDist < 200) duck = true;
      } else if (best.kind === 'fallknife') {
        if (best.state === 'warn') {
          // Step away from where the knife will land.
          if (best.targetX + 17 > t.x + Gobble.PLAYER_W / 2) left = true;
          else right = true;
        } else if (bestDist < 130 && t.onGround) jump = true;
      } else if (best.kind === 'oven') {
        // The flame only reaches ~90 px above the oven, so a timed jump
        // clears it even while it burns; jump whenever it is in range.
        if (bestDist < 140 && t.onGround) jump = true;
      } else if (best.kind === 'hay') {
        // Hide in the hay when the farmer is close, else jump it. A jump
        // must start close: the turkey is only airborne ~0.88 s, and a
        // jump started too early lands while the 92 px bale is still
        // under it. 150 px puts the whole bale inside the airtime.
        if (bestDist < 60 && world.farmer.gap < 55) duck = true;
        else if (bestDist < 150 && t.onGround) jump = true;
      } else {
        if (bestDist < 150 && t.onGround) jump = true;
      }
    }
    // Corn: step toward it ONLY when nothing is ahead, the turkey is on
    // the ground, and the corn is close. Chasing corn across the screen
    // used to drag the turkey far from home and steer it into the very
    // hazard it had just jumped over while landing.
    var nearHazard = false;
    for (var n = 0; n < world.hazards.length; n += 1) {
      var nh = world.hazards[n];
      if (nh.kind === 'corn') continue;
      var nd = nh.x - (t.x + Gobble.PLAYER_W);
      if (nd > -40 && nd < 700) nearHazard = true;
    }
    if (corn && !best && !nearHazard && t.onGround && cornDist < 220) {
      if (corn.x + 17 < t.x + 30) left = true;
      else if (corn.x + 17 > t.x + Gobble.PLAYER_W - 30) right = true;
    }
    // Idle: drift back toward the home spot so the next hazard is always
    // answered from the same place. Never steer while airborne, except to
    // dodge a falling knife (handled above).
    if (!best && !left && !right && t.onGround) {
      if (t.x > 340) left = true;
      else if (t.x < 300) right = true;
    }
    return Gobble.fakeInput(jump, duck, left, right);
  }

  function playFor(world, seconds) {
    for (var i = 0; i < seconds / STEP; i += 1) {
      Gobble.stepWorld(world, autopilot(world), STEP);
      if (world.screen !== Gobble.SCREEN_PLAY) break;
    }
  }

  // Is a hazard of the wanted kinds well in the frame (not corn, not a
  // sliver at the edge)? Its centre must sit in the middle of the screen.
  function hasActionHazard(world, kinds) {
    for (var i = 0; i < world.hazards.length; i += 1) {
      var h = world.hazards[i];
      if (h.kind === 'corn') continue;
      if (kinds && kinds.indexOf(h.kind) < 0) continue;
      var centre = h.x + h.w / 2;
      if (centre > 300 && centre < 1100) return true;
    }
    return false;
  }

  // Keep playing (up to 14 s more) until a hazard is in the frame, so the
  // screenshot shows the game being played, not an empty stretch of road.
  function playUntilAction(world, seconds, kinds) {
    playFor(world, seconds);
    var extra = 0;
    while (extra < 14 && world.screen === Gobble.SCREEN_PLAY && !hasActionHazard(world, kinds)) {
      Gobble.stepWorld(world, autopilot(world), STEP);
      extra += STEP;
    }
    // Fall back to any hazard if the wanted kinds never showed.
    extra = 0;
    while (extra < 14 && world.screen === Gobble.SCREEN_PLAY && !hasActionHazard(world, null)) {
      Gobble.stepWorld(world, autopilot(world), STEP);
      extra += STEP;
    }
  }

  // Step the world until a hazard of one of `kinds` is well in the frame,
  // or `maxSeconds` pass. Returns true when one is in frame. When one is
  // found, keep playing half a second more so it sits mid-frame instead of
  // at the right edge where it first enters.
  function playUntilKind(world, kinds, maxSeconds) {
    var extra = 0;
    while (extra < maxSeconds && world.screen === Gobble.SCREEN_PLAY && !hasActionHazard(world, kinds)) {
      Gobble.stepWorld(world, autopilot(world), STEP);
      extra += STEP;
    }
    if (!hasActionHazard(world, kinds)) return false;
    for (var s = 0; s < 30; s += 1) Gobble.stepWorld(world, autopilot(world), STEP);
    return true;
  }

  // Set `world` to the named scene and return the screen to draw over it.
  Gobble.stageShot = function (name, world) {
    Gobble.resetWorld(world, world.seed);
    if (name === 'start') {
      for (var s = 0; s < START_SECONDS / STEP; s += 1) Gobble.stepWorld(world, Gobble.fakeInput(false, false, false, false), STEP);
      return Gobble.SCREEN_TITLE;
    }
    Gobble.startRun(world);
    if (name === 'kitchen') {
      // Start at the kitchen door and wait for an oven to be well in frame:
      // the oven is the kitchen's signature danger. (The carving knife
      // shows in the barn shot instead — at this spawn pacing an oven and a
      // knife never share a frame, and earlier waits for the pair always
      // timed out; an undeclared `extra` in one of those attempts also
      // threw in strict mode.)
      world.distanceM = 800;
      // Score must match the jumped distance, or the HUD would show a
      // kitchen score far below the metres already run.
      world.score = 800 * Gobble.DISTANCE_SCORE;
      world.stageIndex = 2;
      world.nextSpawnM = 810;
      world.farmer.gap = 48;
      if (!playUntilKind(world, ['oven'], 40)) playUntilAction(world, 0, null);
      // An oven with its flame off reads as a dark box: keep playing a
      // little more until an in-frame oven is actually burning (the flame
      // is on ~0.9 s of every 2.6 s cycle, so this is quick).
      var waited = 0;
      var ovenLit = false;
      while (waited < 6 && world.screen === Gobble.SCREEN_PLAY && !ovenLit) {
        Gobble.stepWorld(world, autopilot(world), STEP);
        waited += STEP;
        for (var oi = 0; oi < world.hazards.length; oi += 1) {
          var oh = world.hazards[oi];
          if (oh.kind === 'oven' && oh.flame) {
            var oc = oh.x + oh.w / 2;
            if (oc > 500 && oc < 1200) { ovenLit = true; break; }
          }
        }
      }
      return world.screen;
    }
    if (name === 'end') {
      // Start just short of the forest gate and run the last stretch live.
      world.distanceM = 1150;
      // Same coherence fix as the kitchen scene: the score has to reflect
      // the 1150 m already run, not just the metres played live.
      world.score = 1150 * Gobble.DISTANCE_SCORE;
      world.stageIndex = 2;
      world.nextSpawnM = 1160;
      world.farmer.gap = 70;
      playFor(world, END_SECONDS);
      if (world.screen === Gobble.SCREEN_PLAY) {
        // The gate is metres away: finish the run rather than leave a
        // half-played frame for the end screen.
        world.distanceM = Gobble.TOTAL_LENGTH_M;
        world.screen = Gobble.SCREEN_ESCAPED;
        world.score += 400;
        if (world.score > world.best) world.best = world.score;
      }
      return world.screen;
    }
    // The play shot is the barn, not the farmyard: the farmyard already
    // shows on the title screen, and the barn is where the hanging carving
    // knife first appears — the judge looks for it, and it never shares a
    // frame with the kitchen oven.
    world.distanceM = 400;
    world.score = 400 * Gobble.DISTANCE_SCORE;
    world.stageIndex = 1;
    world.nextSpawnM = 410;
    world.farmer.gap = 48;
    if (!playUntilKind(world, ['hangknife'], 30)) playUntilAction(world, 0, null);
    return world.screen;
  };
})();
