// Gobble's Great Escape — turkey.js
// The player: a turkey that runs on its own, jumps, ducks, steps sideways
// and hides. Physics and animation state only — drawing lives in render.js.
(function () {
  'use strict';
  var Gobble = window.Gobble || (window.Gobble = {});

  Gobble.newTurkey = function () {
    return {
      x: Gobble.PLAYER_START_X,
      y: Gobble.GROUND_Y - Gobble.PLAYER_H, // top-left corner
      vy: 0,
      onGround: true,
      ducking: false,
      hiding: false, // ducking behind a haystack, out of the farmer's sight
      hideTime: 0, // seconds spent hiding in this stretch
      runPhase: 0, // leg-cycle animation clock
      flap: 0, // wing-flap clock while airborne
      facing: 1,
    };
  };

  Gobble.turkeyHeight = function (t) {
    return t.ducking ? Gobble.PLAYER_DUCK_H : Gobble.PLAYER_H;
  };

  // One physics step. `input` is the frame snapshot from input.js.
  // Returns 'jumped' when a jump left the ground (for the sound).
  Gobble.stepTurkey = function (t, input, dt, worldSpeed) {
    var jumped = false;
    t.ducking = !!input.duck && t.onGround;
    if (input.jump && t.onGround && !t.ducking) {
      t.vy = -Gobble.JUMP_VELOCITY;
      t.onGround = false;
      t.flap = 0;
      jumped = true;
    }
    if (input.left) t.x -= Gobble.MOVE_SPEED * dt;
    if (input.right) t.x += Gobble.MOVE_SPEED * dt;
    if (t.x < Gobble.PLAYER_MIN_X) t.x = Gobble.PLAYER_MIN_X;
    if (t.x > Gobble.PLAYER_MAX_X) t.x = Gobble.PLAYER_MAX_X;

    if (!t.onGround) {
      t.vy += Gobble.GRAVITY * dt;
      t.y += t.vy * dt;
      t.flap += dt;
      var floor = Gobble.GROUND_Y - Gobble.turkeyHeight(t);
      if (t.y >= floor) {
        t.y = floor;
        t.vy = 0;
        t.onGround = true;
      }
    } else {
      t.y = Gobble.GROUND_Y - Gobble.turkeyHeight(t);
      t.runPhase += dt * (worldSpeed / 34); // legs cycle with the run
    }
    return jumped;
  };

  // Hiding only counts while the turkey is ducked behind a haystack.
  Gobble.updateHiding = function (t, nearHaystack, dt) {
    if (t.ducking && t.onGround && nearHaystack) {
      t.hiding = true;
      t.hideTime += dt;
    } else {
      t.hiding = false;
      t.hideTime = 0;
    }
  };
})();
