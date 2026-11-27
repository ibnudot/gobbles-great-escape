// Gobble's Great Escape — main.js
// Boot: sizes the canvas, wires the fixed-step loop, and honours
// ?shot=start|play|kitchen|end&seed=N for the deterministic screenshots.
(function () {
  'use strict';
  var Gobble = window.Gobble || (window.Gobble = {});

  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var params = new URLSearchParams(window.location.search);
  var shotName = params.get('shot');
  var seed = parseInt(params.get('seed') || '1', 10) || 1;

  var world = Gobble.newWorld(seed);
  var offsetX = 0; // parallax scroll, in pixels
  var last = performance.now();

  function drawFrame() {
    Gobble.render(ctx, world, offsetX);
  }

  function resizeCanvas() {
    var scale = Math.min(window.innerWidth / Gobble.CANVAS_W, window.innerHeight / Gobble.CANVAS_H);
    canvas.width = Gobble.CANVAS_W;
    canvas.height = Gobble.CANVAS_H;
    canvas.style.width = Math.floor(Gobble.CANVAS_W * scale) + 'px';
    canvas.style.height = Math.floor(Gobble.CANVAS_H * scale) + 'px';
    // Setting canvas.width clears it: in screenshot mode nothing redraws
    // it again, so repaint the staged frame right away.
    if (shotName) drawFrame();
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  if (shotName) {
    // Screenshot mode: no animation loop, just the staged frame.
    world.screen = Gobble.stageShot(shotName, world);
    offsetX = world.distanceM / Gobble.METERS_PER_PX;
    drawFrame();
  } else {
    (function frame(now) {
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      Gobble.stepWorld(world, Gobble.readInput(), dt);
      if (world.screen === Gobble.SCREEN_PLAY) offsetX += Gobble.STAGES[world.stageIndex].speed * dt;
      Gobble.render(ctx, world, offsetX);
      requestAnimationFrame(frame);
    })(last);
  }

  // Exposed for play-testing from the console / CDP.
  window.GobbleWorld = world;
  window.GobbleShot = function (name) {
    world.screen = Gobble.stageShot(name, world);
    offsetX = world.distanceM / Gobble.METERS_PER_PX;
    Gobble.render(ctx, world, offsetX);
    return world.screen;
  };
})();
