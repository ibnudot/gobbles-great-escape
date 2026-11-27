// Gobble's Great Escape — world.js
// The game state machine: title -> play -> caught / escaped, and back.
// Owns distance, score, lives, the farmer gap, spawning, collisions and
// stage changes. Rendering and sound only listen to this state.
(function () {
  'use strict';
  var Gobble = window.Gobble || (window.Gobble = {});

  Gobble.SCREEN_TITLE = 'title';
  Gobble.SCREEN_PLAY = 'play';
  Gobble.SCREEN_CAUGHT = 'caught';
  Gobble.SCREEN_ESCAPED = 'escaped';

  Gobble.newWorld = function (seed) {
    return {
      seed: seed || 1,
      rng: Gobble.mulberry32(seed || 1),
      screen: Gobble.SCREEN_TITLE,
      time: 0, // seconds since this run started
      distanceM: 0,
      score: 0,
      lives: Gobble.START_LIVES,
      invuln: 0,
      turkey: Gobble.newTurkey(),
      farmer: Gobble.newFarmer(),
      hazards: [],
      particles: [], // little bursts: feathers on a hit, stars on corn
      nextSpawnM: 14, // metres until the next hazard appears
      stageIndex: 0,
      banner: null, // { text, sub, timer } stage-change announcement
      shake: 0, // screen-shake seconds left
      best: 0,
      hideBonusGiven: false,
      stats: { jumps: 0, corn: 0, hits: 0, hides: 0 },
    };
  };

  Gobble.resetWorld = function (world, seed) {
    var fresh = Gobble.newWorld(seed || world.seed);
    fresh.best = world.best;
    for (var k in fresh) world[k] = fresh[k];
  };

  Gobble.startRun = function (world) {
    Gobble.resetWorld(world, world.seed);
    world.screen = Gobble.SCREEN_PLAY;
    world.banner = { text: 'THE FARMYARD', sub: 'Run, Gobble, run!', timer: 2.2 };
    Gobble.Audio.unlock();
    Gobble.Audio.click();
  };

  function spawnAhead(world) {
    var stage = Gobble.STAGES[world.stageIndex];
    var kind = Gobble.nextHazardKind(stage, world.rng);
    var x = Gobble.CANVAS_W + 80 + world.rng() * 120;
    if (kind === 'fallknife') {
      // The knife falls where the turkey is likely to be: just ahead of it.
      x = world.turkey.x + 140 + world.rng() * 160;
    }
    world.hazards.push(Gobble.spawnHazard(kind, x, world.rng));
  }

  function burst(world, x, y, color, n) {
    for (var i = 0; i < n; i += 1) {
      world.particles.push({
        x: x, y: y,
        vx: (world.rng() - 0.5) * 320, vy: -world.rng() * 320 - 60,
        life: 0.7, color: color, size: 3 + world.rng() * 5,
      });
    }
  }

  function stepParticles(world, dt) {
    for (var i = world.particles.length - 1; i >= 0; i -= 1) {
      var p = world.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 900 * dt;
      p.life -= dt;
      if (p.life <= 0) world.particles.splice(i, 1);
    }
  }

  function onHit(world) {
    world.lives -= 1;
    world.stats.hits += 1;
    world.invuln = Gobble.HIT_INVULN;
    world.shake = 0.35;
    Gobble.farmerOnHit(world.farmer);
    Gobble.Audio.hit();
    burst(world, world.turkey.x + 40, world.turkey.y + 30, '#f2dfba', 14);
    if (world.lives <= 0 || Gobble.farmerCaughtTurkey(world.farmer)) {
      world.screen = Gobble.SCREEN_CAUGHT;
      if (world.score > world.best) world.best = world.score;
      Gobble.Audio.caught();
    }
  }

  // One fixed step of the run. Returns nothing; the world is the record.
  Gobble.stepWorld = function (world, input, dt) {
    if (input.mute) Gobble.Audio.toggleMute();
    if (world.screen === Gobble.SCREEN_TITLE) {
      world.time += dt;
      if (input.start || input.jump) Gobble.startRun(world);
      return;
    }
    if (world.screen === Gobble.SCREEN_CAUGHT || world.screen === Gobble.SCREEN_ESCAPED) {
      world.time += dt;
      if (input.restart || input.start || input.jump) Gobble.startRun(world);
      return;
    }

    // --- playing ---
    world.time += dt;
    var stage = Gobble.STAGES[world.stageIndex];
    var speed = stage.speed;
    var t = world.turkey;

    if (Gobble.stepTurkey(t, input, dt, speed)) {
      world.stats.jumps += 1;
      Gobble.Audio.jump();
    }
    if (world.invuln > 0) world.invuln -= dt;

    // Distance and score tick with the run. Score is a float: a frame's
    // 0.08 m would round to 0 every frame and the distance would never pay.
    var movedM = speed * Gobble.METERS_PER_PX * dt;
    world.distanceM += movedM;
    world.score += movedM * Gobble.DISTANCE_SCORE;

    // Stage change?
    var si = Gobble.stageIndexAt(world.distanceM);
    if (si !== world.stageIndex) {
      world.stageIndex = si;
      var s = Gobble.STAGES[si];
      world.banner = { text: s.name, sub: s.sub, timer: 2.4 };
      Gobble.Audio.click();
    }
    if (world.banner && world.banner.timer > 0) world.banner.timer -= dt;

    // Spawning: a new hazard every spawnGapM metres, corn in between.
    if (world.distanceM >= world.nextSpawnM) {
      spawnAhead(world);
      world.nextSpawnM = world.distanceM + stage.spawnGapM * (0.8 + world.rng() * 0.5);
      if (world.rng() < 0.55) {
        world.hazards.push(Gobble.spawnHazard('corn', Gobble.CANVAS_W + 200 + world.rng() * 160, world.rng));
      }
    }

    // Hiding: ducked behind a haystack while the farmer is near.
    var nearHay = false;
    for (var i = 0; i < world.hazards.length; i += 1) {
      var h = world.hazards[i];
      if (Gobble.isHaystack(h) && Math.abs(h.x + h.w / 2 - (t.x + Gobble.PLAYER_W / 2)) < 90) nearHay = true;
    }
    Gobble.updateHiding(t, nearHay, dt);
    if (t.hiding && !world.hideBonusGiven) {
      world.hideBonusGiven = true;
      world.stats.hides += 1;
      world.farmer.gap += Gobble.HIDE_GAP_BONUS;
      Gobble.farmerOnHide(world.farmer);
      Gobble.Audio.hide();
    }
    if (!t.hiding) world.hideBonusGiven = false;

    Gobble.stepHazards(world.hazards, dt, speed);

    // Collisions and pickups.
    var clean = world.invuln <= 0;
    for (var j = world.hazards.length - 1; j >= 0; j -= 1) {
      var hz = world.hazards[j];
      if (hz.kind === 'corn') {
        if (Gobble.overlaps(t.x, t.y, Gobble.PLAYER_W, Gobble.turkeyHeight(t), hz.x, hz.y - 8, hz.w, hz.h + 16)) {
          world.hazards.splice(j, 1);
          world.score += Gobble.CORN_SCORE;
          world.stats.corn += 1;
          world.farmer.gap += Gobble.CORN_GAP_BONUS;
          Gobble.Audio.corn();
          burst(world, hz.x + 17, hz.y + 10, Gobble.PALETTE.cornYellow, 8);
        }
        continue;
      }
      if (!hz.passed && hz.x + hz.w < t.x) {
        hz.passed = true;
        world.score += 2; // small reward for clearing an obstacle
      }
      if (hz.hit || world.invuln > 0) continue;
      if (Gobble.hazardHitsTurkey(hz, t)) {
        hz.hit = true;
        onHit(world);
        if (world.screen !== Gobble.SCREEN_PLAY) return;
      }
    }

    // The farmer: clean running opens the gap, hits close it.
    Gobble.stepFarmer(world.farmer, dt, world.stageIndex, clean, t.hiding);
    if (Gobble.farmerCaughtTurkey(world.farmer)) {
      world.screen = Gobble.SCREEN_CAUGHT;
      if (world.score > world.best) world.best = world.score;
      Gobble.Audio.caught();
      return;
    }

    // The forest gate.
    if (Gobble.escaped(world.distanceM)) {
      world.screen = Gobble.SCREEN_ESCAPED;
      if (world.score > world.best) world.best = world.score;
      Gobble.Audio.escaped();
      return;
    }

    if (world.shake > 0) world.shake -= dt;
    stepParticles(world, dt);
    Gobble.Audio.updateMusic(dt, true);
  };
})();
