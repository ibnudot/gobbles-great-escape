// Gobble's Great Escape — input.js
// Keyboard (and click) input, reduced to one snapshot per frame: held keys
// plus the edges the world consumes exactly once (jump, start, restart, mute).
(function () {
  'use strict';
  var Gobble = window.Gobble || (window.Gobble = {});

  var held = {}; // key code -> true while the key is down
  var edges = { jump: false, start: false, restart: false, mute: false };
  var clicked = false;

  function isJump(code) {
    return code === 'Space' || code === 'ArrowUp' || code === 'KeyW';
  }
  function isDuck(code) {
    return code === 'ArrowDown' || code === 'KeyS';
  }
  function isLeft(code) {
    return code === 'ArrowLeft' || code === 'KeyA';
  }
  function isRight(code) {
    return code === 'ArrowRight' || code === 'KeyD';
  }

  window.addEventListener('keydown', function (event) {
    if (event.repeat) return;
    held[event.code] = true;
    if (isJump(event.code)) edges.jump = true;
    if (event.code === 'Enter') edges.start = true;
    if (event.code === 'KeyR') edges.restart = true;
    if (event.code === 'KeyM') edges.mute = true;
    if (isJump(event.code) || isDuck(event.code) || isLeft(event.code) || isRight(event.code)) {
      event.preventDefault(); // keep Space / arrows from scrolling the page
    }
  });
  window.addEventListener('keyup', function (event) {
    held[event.code] = false;
  });
  window.addEventListener('blur', function () {
    held = {};
  });
  window.addEventListener('mousedown', function () {
    clicked = true;
    edges.start = true;
  });

  // Read the current frame's input and clear the one-shot edges.
  Gobble.readInput = function () {
    var snap = {
      jump: edges.jump,
      start: edges.start || clicked,
      restart: edges.restart,
      mute: edges.mute,
      duck: !!(held.ArrowDown || held.KeyS),
      left: !!(held.ArrowLeft || held.KeyA),
      right: !!(held.ArrowRight || held.KeyD),
    };
    edges.jump = false;
    edges.start = false;
    edges.restart = false;
    edges.mute = false;
    clicked = false;
    return snap;
  };

  // For the deterministic screenshot scenes: feed a synthetic snapshot.
  Gobble.fakeInput = function (jump, duck, left, right) {
    return {
      jump: !!jump, start: false, restart: false, mute: false,
      duck: !!duck, left: !!left, right: !!right,
    };
  };
})();
