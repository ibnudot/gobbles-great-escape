// Gobble's Great Escape — farmer.js
// The chaser: Farmer Jed, who gains on the turkey whenever it stumbles and
// loses it whenever it runs clean, eats corn or hides in the hay. He has
// three moods — chase, search and cornered — and gets meaner every stage.
(function () {
  'use strict';
  var Gobble = window.Gobble || (window.Gobble = {});

  Gobble.newFarmer = function () {
    return {
      gap: Gobble.START_GAP, // 0 = caught, 100 = safely far away
      mood: 'chase', // 'chase' | 'search' | 'cornered'
      moodTimer: 0, // seconds left in the current mood
      searchTimer: 0, // how long he has been looking around
      runPhase: 0,
      shout: 0, // seconds left showing his "HEY!" shout
    };
  };

  // Where on screen the farmer stands: gap 100 keeps him at the left edge,
  // still in frame so the chase always reads; gap 0 puts his hands on the
  // turkey. x is his centre.
  Gobble.farmerX = function (f) {
    return 30 + (100 - f.gap) * 2.0;
  };

  // Called every frame: drift the gap, run the mood machine.
  Gobble.stepFarmer = function (f, dt, stageIndex, cleanRunning, hiding) {
    f.runPhase += dt * 11;
    if (f.moodTimer > 0) f.moodTimer -= dt;
    if (f.shout > 0) f.shout -= dt;

    if (f.mood === 'search') {
      f.searchTimer += dt;
      f.gap += dt * 9; // searching buys the turkey real distance
      if (f.moodTimer <= 0) {
        f.mood = 'chase';
        f.searchTimer = 0;
      }
    } else {
      // The farmer is always gaining: clean running only slows him down.
      // Corn (+2 each) and hiding are what buy the gap back, so the meter
      // is a real second clock beside the lives — a run that never eats
      // and never hides gets run down near the end of the kitchen, while
      // a run that eats its corn finishes with room to spare.
      var decay = stageIndex === 2 ? 1.0 : stageIndex === 1 ? 0.75 : 0.55;
      f.gap += (cleanRunning ? -decay + 0.45 : -decay) * dt;
      if (hiding) f.gap += dt * 4;
    }
    if (f.gap > 100) f.gap = 100;
    if (f.gap < 0) f.gap = 0;

    // Under 25 the farmer is close enough to corner: he shouts and lunges.
    if (f.gap < 25 && f.mood !== 'cornered') {
      f.mood = 'cornered';
      f.moodTimer = 1.2;
      f.shout = 1.2;
    } else if (f.mood === 'cornered' && f.moodTimer <= 0) {
      f.mood = 'chase';
    }
  };

  // The turkey took a hit: the farmer lunges forward at once.
  Gobble.farmerOnHit = function (f) {
    f.gap -= Gobble.HIT_GAP_PENALTY;
    if (f.gap < 0) f.gap = 0;
    f.shout = 0.9;
  };

  // The turkey hid in the hay: the farmer stops, looks around, loses ground.
  Gobble.farmerOnHide = function (f) {
    if (f.mood !== 'search') {
      f.mood = 'search';
      f.moodTimer = 2.2;
      f.searchTimer = 0;
    }
  };

  Gobble.farmerCaughtTurkey = function (f) {
    return f.gap <= 0;
  };
})();
