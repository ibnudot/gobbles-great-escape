// Gobble's Great Escape — hazards.js
// Everything the turkey must dodge, eat or hide behind: fences and hay
// bales to jump, crates to jump, hanging carving knives to duck under,
// ovens that breathe fire on a learnable timer, knives that fall from
// above, and the corn that scores and buys distance from the farmer.
(function () {
  'use strict';
  var Gobble = window.Gobble || (window.Gobble = {});

  // kind: fence | hay | crate | hangknife | oven | fallknife | corn
  // x: left edge in world pixels; y: top edge; w/h: size.
  // oven: cycle 0..1 (0.25 telegraph, 0.35 flame, rest off), phase offset.
  // fallknife: state 'warn' | 'fall' | 'stuck', timer.
  Gobble.spawnHazard = function (kind, x, rng) {
    var g = Gobble.GROUND_Y;
    var h = { kind: kind, x: x, passed: false, hit: false };
    if (kind === 'fence') { h.y = g - 62; h.w = 26; h.h = 62; }
    else if (kind === 'hay') { h.y = g - 78; h.w = 92; h.h = 78; }
    else if (kind === 'crate') { h.y = g - 58; h.w = 58; h.h = 58; }
    else if (kind === 'hangknife') { h.y = g - 150; h.w = 30; h.h = 150; h.swing = rng() * 6.28; }
    else if (kind === 'oven') { h.y = g - 96; h.w = 110; h.h = 96; h.cycle = rng(); h.flame = false; }
    else if (kind === 'fallknife') { h.y = 40; h.w = 34; h.h = 110; h.state = 'warn'; h.timer = 0.55; h.targetX = x; }
    else if (kind === 'corn') { h.y = g - 46; h.w = 34; h.h = 46; h.bob = rng() * 6.28; }
    return h;
  };

  // Pick the next hazard for a stage from its weighted list, using the run's rng.
  Gobble.nextHazardKind = function (stage, rng) {
    var list = stage.hazards;
    return list[Math.floor(rng() * list.length)];
  };

  // Move hazards with the world, run oven cycles and falling-knife timers.
  Gobble.stepHazards = function (hazards, dt, speed) {
    for (var i = hazards.length - 1; i >= 0; i -= 1) {
      var h = hazards[i];
      if (h.kind === 'fallknife') {
        h.timer -= dt;
        if (h.state === 'warn' && h.timer <= 0) { h.state = 'fall'; h.timer = 0.45; }
        else if (h.state === 'fall') {
          h.y += 2600 * dt;
          if (h.y >= Gobble.GROUND_Y - h.h) { h.y = Gobble.GROUND_Y - h.h; h.state = 'stuck'; h.timer = 0.8; }
        } else if (h.state === 'stuck' && h.timer <= 0) {
          hazards.splice(i, 1);
          continue;
        }
      } else if (h.kind === 'oven') {
        h.cycle = (h.cycle + dt / 2.6) % 1; // 2.6 s cycle: glow, flame, rest
        h.flame = h.cycle >= 0.25 && h.cycle < 0.6;
      } else if (h.kind === 'hangknife') {
        h.swing += dt * 2.2;
      } else if (h.kind === 'corn') {
        h.bob += dt * 3;
      }
      if (h.kind !== 'fallknife' || h.state !== 'warn') h.x -= speed * dt;
      if (h.x < -220) hazards.splice(i, 1);
    }
  };

  // Forgiving AABB overlap: shrink both boxes a little so near-misses feel fair.
  Gobble.overlaps = function (ax, ay, aw, ah, bx, by, bw, bh) {
    var shrink = 8;
    return ax + shrink < bx + bw - shrink && ax + aw - shrink > bx + shrink &&
      ay + shrink < by + bh - shrink && ay + ah - shrink > by + shrink;
  };

  // Is the turkey's body inside this hazard's danger box?
  // A ducking turkey clears a hanging knife; a jumping turkey clears low
  // hazards; an oven only burns while its flame is up.
  Gobble.hazardHitsTurkey = function (h, t) {
    var th = Gobble.turkeyHeight(t);
    var tx = t.x, ty = t.y, tw = Gobble.PLAYER_W;
    if (h.kind === 'corn') return false;
    if (h.kind === 'hay' && t.ducking) return false; // ducked behind the bale: hidden, not hit
    if (h.kind === 'hangknife') {
      if (t.ducking) return false;
      // The blade hangs low: only the turkey's head height is in danger.
      return Gobble.overlaps(tx, ty, tw, 46, h.x, h.y + 104, h.w, 46);
    }
    if (h.kind === 'oven') {
      if (!h.flame) return Gobble.overlaps(tx, ty, tw, th, h.x, h.y, h.w, h.h);
      // The flame jets ~90 px above the oven: a well-timed jump clears it
      // even while it burns, so a flaming oven is a test of timing, not a
      // forced hit — the turkey's jump peaks ~250 px above the ground.
      return Gobble.overlaps(tx, ty, tw, th, h.x, h.y - 90, h.w, h.h + 90);
    }
    if (h.kind === 'fallknife') {
      if (h.state === 'warn') return false;
      return Gobble.overlaps(tx, ty, tw, th, h.x, h.y, h.w, h.h);
    }
    return Gobble.overlaps(tx, ty, tw, th, h.x, h.y, h.w, h.h);
  };

  // Is the turkey ducked right behind this haystack (a hiding spot)?
  Gobble.isHaystack = function (h) { return h.kind === 'hay'; };
})();
