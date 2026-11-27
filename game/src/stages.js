// Gobble's Great Escape — stages.js
// The three stages of the run and the forest gate at the end: which stage
// the turkey is in, when the stage changes, and the banner each change shows.
(function () {
  'use strict';
  var Gobble = window.Gobble || (window.Gobble = {});

  Gobble.stageIndexAt = function (distanceM) {
    if (distanceM >= 800) return 2;
    if (distanceM >= 400) return 1;
    return 0;
  };

  Gobble.stageStartM = function (index) {
    return index * 400;
  };

  Gobble.stageProgress = function (distanceM) {
    var i = Gobble.stageIndexAt(distanceM);
    return (distanceM - Gobble.stageStartM(i)) / Gobble.STAGES[i].lengthM;
  };

  // Overall run progress, 0 at the pen and 1 at the forest gate.
  Gobble.runProgress = function (distanceM) {
    return Math.min(1, distanceM / Gobble.TOTAL_LENGTH_M);
  };

  Gobble.escaped = function (distanceM) {
    return distanceM >= Gobble.TOTAL_LENGTH_M;
  };
})();
