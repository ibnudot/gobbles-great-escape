// Gobble's Great Escape — render.js
// Every pixel of the game is drawn here on canvas: the autumn parallax
// (sky, hills, fences), the turkey, the farmer, the hazards, the HUD and
// the title / caught / escaped screens. No image files, no fonts from the
// network — just canvas paths in one autumn palette.
(function () {
  'use strict';
  var Gobble = window.Gobble || (window.Gobble = {});
  var P = Gobble.PALETTE;

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function ellipse(ctx, x, y, rx, ry) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawBackground(ctx, world, offsetX) {
    var stage = Gobble.STAGES[world.stageIndex];
    var W = Gobble.CANVAS_W, H = Gobble.CANVAS_H, G = Gobble.GROUND_Y;
    var sky = ctx.createLinearGradient(0, 0, 0, G);
    sky.addColorStop(0, stage.sky[0]);
    sky.addColorStop(1, stage.sky[1]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, G + 4);

    // Sun and slow clouds.
    ctx.fillStyle = '#fff3c4';
    ellipse(ctx, 1080, 110, 52, 52);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    var cloudX = (world.time * 12) % (W + 300) - 150;
    ellipse(ctx, cloudX, 90, 70, 22);
    ellipse(ctx, cloudX + 46, 98, 52, 18);
    ellipse(ctx, (cloudX + 640) % (W + 300) - 150, 150, 60, 18);

    // Far hills, then near hills, scrolling at different speeds (parallax).
    ctx.fillStyle = stage.hillFar;
    for (var i = 0; i < 5; i += 1) {
      var hx = ((i * 420 - offsetX * 0.2) % (W + 420) + W + 420) % (W + 420) - 210;
      ctx.beginPath();
      ctx.moveTo(hx - 260, G);
      ctx.quadraticCurveTo(hx, G - 190, hx + 260, G);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = stage.hill;
    for (var j = 0; j < 6; j += 1) {
      var nx = ((j * 340 - offsetX * 0.45) % (W + 340) + W + 340) % (W + 340) - 170;
      ctx.beginPath();
      ctx.moveTo(nx - 200, G);
      ctx.quadraticCurveTo(nx, G - 110, nx + 200, G);
      ctx.closePath();
      ctx.fill();
    }

    // Ground.
    ctx.fillStyle = stage.ground;
    ctx.fillRect(0, G, W, H - G);
    ctx.fillStyle = stage.groundDark;
    ctx.fillRect(0, G, W, 10);
    // Grass tufts / floorboards scrolling past.
    ctx.fillStyle = stage.accent;
    for (var k = 0; k < 24; k += 1) {
      var gx = ((k * 97 - offsetX) % (W + 97) + W + 97) % (W + 97) - 48;
      ctx.fillRect(gx, G + 26 + (k % 5) * 22, 26, 5);
    }
    if (world.stageIndex === 0) {
      // Farmyard fence posts scrolling in the mid-ground.
      ctx.fillStyle = '#7a4a21';
      for (var f = 0; f < 9; f += 1) {
        var fx = ((f * 190 - offsetX * 0.8) % (W + 190) + W + 190) % (W + 190) - 95;
        ctx.fillRect(fx, G - 58, 10, 58);
        ctx.fillRect(fx - 8, G - 58, 26, 8);
      }
    }
    if (world.stageIndex === 1) {
      // The barn: plank wall, roof beams and hay bales in the background.
      ctx.fillStyle = '#a4713a';
      ctx.fillRect(0, 0, W, G);
      ctx.fillStyle = 'rgba(60,35,18,0.35)';
      for (var bx = 0; bx < W; bx += 120) ctx.fillRect(bx, 0, 6, G);
      ctx.fillStyle = '#4a2c17';
      ctx.fillRect(0, 120, W, 18);
      ctx.fillRect(0, 300, W, 14);
      ctx.fillStyle = '#c98f4e';
      for (var hb = 0; hb < 4; hb += 1) {
        var hx2 = ((hb * 380 - offsetX * 0.5) % (W + 380) + W + 380) % (W + 380) - 190;
        ellipse(ctx, hx2, G - 34, 66, 34);
      }
    }
    if (world.stageIndex === 2) {
      // The kitchen: tiled wall, a window, a counter and hanging pans —
      // no hills in here, this is where dinner gets made.
      ctx.fillStyle = '#e8a06a';
      ctx.fillRect(0, 0, W, G);
      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      for (var ty2 = 0; ty2 < G; ty2 += 64) ctx.fillRect(0, ty2, W, 3);
      for (var tx2 = 0; tx2 < W; tx2 += 64) ctx.fillRect(tx2, 0, 3, G);
      // Window with the farm outside.
      ctx.fillStyle = '#3d2416';
      ctx.fillRect(880, 90, 260, 190);
      ctx.fillStyle = '#ffeecf';
      ctx.fillRect(894, 104, 232, 162);
      ctx.fillStyle = '#8fae5d';
      ctx.fillRect(894, 200, 232, 66);
      ctx.fillStyle = '#3d2416';
      ctx.fillRect(1002, 104, 10, 162);
      ctx.fillRect(894, 178, 232, 10);
      // Hanging pans.
      ctx.strokeStyle = '#3d2416';
      ctx.lineWidth = 4;
      for (var pn = 0; pn < 3; pn += 1) {
        var px = 150 + pn * 130;
        ctx.beginPath();
        ctx.moveTo(px, 0);
        ctx.lineTo(px, 70);
        ctx.stroke();
        ctx.fillStyle = '#5d5d66';
        ellipse(ctx, px, 108, 34, 34);
        ctx.fillStyle = '#2c2c34';
        ellipse(ctx, px, 108, 22, 22);
      }
      // Counter along the back wall.
      ctx.fillStyle = '#6e4525';
      ctx.fillRect(0, G - 46, W, 46);
      ctx.fillStyle = '#8a5a33';
      ctx.fillRect(0, G - 52, W, 8);
      // Checkered floor tiles instead of grass.
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      for (var tx = 0; tx < W; tx += 80) {
        for (var ty = G + 12; ty < H; ty += 40) {
          if (((tx / 80) + (ty / 40)) % 2 === 0) ctx.fillRect(tx, ty, 80, 40);
        }
      }
    }
  }

  function drawTurkey(ctx, t, time) {
    var h = Gobble.turkeyHeight(t);
    var x = t.x, y = t.y;
    var legSwing = t.onGround ? Math.sin(t.runPhase) * 14 : 8;
    var bob = t.onGround ? Math.abs(Math.sin(t.runPhase)) * -3 : 0;
    ctx.save();
    ctx.translate(x + Gobble.PLAYER_W / 2, y + h + bob);

    // Tail feathers fanned up and back from the rear of the body.
    ctx.fillStyle = P.featherRed;
    var featherSpots = [
      [-40, -66, -0.7], [-30, -82, -0.35], [-14, -88, 0], [2, -82, 0.35], [16, -66, 0.7],
    ];
    for (var i = 0; i < featherSpots.length; i += 1) {
      var fs = featherSpots[i];
      ctx.save();
      ctx.translate(fs[0], fs[1]);
      ctx.rotate(fs[2]);
      ellipse(ctx, 0, 0, 12, 30);
      ctx.restore();
    }
    // Legs.
    ctx.strokeStyle = '#e07b2a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-8, -6);
    ctx.lineTo(-8 + legSwing, 0);
    ctx.moveTo(8, -6);
    ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();
    // Body.
    ctx.fillStyle = P.turkeyBrown;
    ellipse(ctx, 0, -h / 2 - 8, 34, h / 2 + 2);
    // Wing: flaps hard while jumping, tucked while running.
    var flapAngle = t.onGround ? -0.3 + Math.sin(t.runPhase) * 0.12 : -0.9 + Math.sin(t.flap * 14) * 0.5;
    ctx.save();
    ctx.translate(-6, -h / 2 - 6);
    ctx.rotate(flapAngle);
    ctx.fillStyle = P.turkeyDark;
    ellipse(ctx, -14, 0, 20, 11);
    ctx.restore();
    // Head, beak, wattle, eye.
    ctx.fillStyle = P.turkeyBrown;
    ellipse(ctx, 26, -h + 6, 17, 15);
    ctx.fillStyle = P.beakOrange;
    ctx.beginPath();
    ctx.moveTo(38, -h + 2);
    ctx.lineTo(54, -h + 8);
    ctx.lineTo(38, -h + 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = P.wattleRed;
    ellipse(ctx, 40, -h + 16, 5, 9);
    ctx.fillStyle = '#1d1206';
    ellipse(ctx, 30, -h + 2, 3, 4);
    ctx.restore();
  }

  function drawFarmer(ctx, world, xOverride) {
    var f = world.farmer;
    var x = xOverride !== undefined ? xOverride : Gobble.farmerX(f);
    var y = Gobble.GROUND_Y;
    var bob = Math.abs(Math.sin(f.runPhase)) * -4;
    ctx.save();
    ctx.translate(x, y + bob);
    var searching = f.mood === 'search';
    // Legs pumping.
    ctx.strokeStyle = '#2c3e50';
    ctx.lineWidth = 9;
    var swing = Math.sin(f.runPhase) * 16;
    ctx.beginPath();
    ctx.moveTo(-10, -52);
    ctx.lineTo(-10 + swing, 0);
    ctx.moveTo(10, -52);
    ctx.lineTo(10 - swing, 0);
    ctx.stroke();
    // Overalls.
    ctx.fillStyle = P.farmerBlue;
    ctx.fillRect(-22, -118, 44, 68);
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(-22, -118, 44, 12);
    // Shirt arms reaching forward.
    ctx.strokeStyle = '#e8dcc8';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(-16, -104);
    ctx.lineTo(searching ? -34 : 26, searching ? -128 : -96);
    ctx.moveTo(16, -104);
    ctx.lineTo(searching ? 34 : 30, searching ? -128 : -84);
    ctx.stroke();
    // Head with beard and straw hat.
    ctx.fillStyle = P.farmerSkin;
    ellipse(ctx, 0, -138, 20, 19);
    ctx.fillStyle = '#8a6d3b';
    ellipse(ctx, 0, -124, 18, 10);
    ctx.fillStyle = P.farmerHat;
    ellipse(ctx, 0, -152, 30, 8);
    ctx.fillRect(-16, -172, 32, 22);
    ctx.fillStyle = '#1d1206';
    ellipse(ctx, searching ? -4 : 8, -142, 3, 4);
    ctx.restore();

    // "HEY!" shout bubble when he is close or has just lunged.
    if (f.shout > 0) {
      ctx.save();
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'center';
      var bx = Math.max(90, x + 40), by = Gobble.GROUND_Y - 210;
      ctx.fillStyle = '#fff8e6';
      rr(ctx, bx - 52, by - 32, 104, 44, 12);
      ctx.fill();
      ctx.fillStyle = '#c0392b';
      ctx.fillText('HEY!', bx, by - 2);
      ctx.restore();
    }
    // Search "?" when he is looking around.
    if (searching) {
      ctx.save();
      ctx.font = 'bold 34px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffc94d';
      ctx.fillText('?', x + 44, Gobble.GROUND_Y - 200 + Math.sin(world.time * 4) * 5);
      ctx.restore();
    }
  }

  function drawHazard(ctx, h, time) {
    var g = Gobble.GROUND_Y;
    ctx.save();
    if (h.kind === 'fence') {
      ctx.fillStyle = '#7a4a21';
      ctx.fillRect(h.x, h.y, 8, h.h);
      ctx.fillRect(h.x + h.w - 8, h.y, 8, h.h);
      ctx.fillRect(h.x - 4, h.y + 10, h.w + 8, 10);
      ctx.fillRect(h.x - 4, h.y + 32, h.w + 8, 10);
    } else if (h.kind === 'hay') {
      ctx.fillStyle = '#d9a441';
      ellipse(ctx, h.x + h.w / 2, h.y + h.h / 2, h.w / 2, h.h / 2);
      ctx.strokeStyle = '#b57f22';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(h.x + h.w / 2, h.y + h.h / 2, h.w / 2 - 10, h.h / 2 - 10, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(h.x + h.w / 2, h.y + h.h / 2, h.w / 2 - 22, h.h / 2 - 20, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (h.kind === 'crate') {
      ctx.fillStyle = '#a4713a';
      ctx.fillRect(h.x, h.y, h.w, h.h);
      ctx.strokeStyle = '#7a4a21';
      ctx.lineWidth = 4;
      ctx.strokeRect(h.x + 2, h.y + 2, h.w - 4, h.h - 4);
      ctx.beginPath();
      ctx.moveTo(h.x, h.y);
      ctx.lineTo(h.x + h.w, h.y + h.h);
      ctx.moveTo(h.x + h.w, h.y);
      ctx.lineTo(h.x, h.y + h.h);
      ctx.stroke();
    } else if (h.kind === 'hangknife') {
      var swingX = Math.sin(h.swing) * 14;
      ctx.strokeStyle = '#5d3a2a';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(h.x + h.w / 2, 0);
      ctx.lineTo(h.x + h.w / 2 + swingX, h.y + 104);
      ctx.stroke();
      ctx.save();
      ctx.translate(h.x + h.w / 2 + swingX, h.y + 104);
      ctx.rotate(Math.sin(h.swing) * 0.12);
      // A big bright carving knife: it must read at a glance, even when the
      // screenshot is shrunk to a contact sheet.
      ctx.fillStyle = '#eef1f6';
      ctx.beginPath();
      ctx.moveTo(-15, 0);
      ctx.lineTo(15, 0);
      ctx.lineTo(0, 56);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-11, 2);
      ctx.lineTo(0, 48);
      ctx.stroke();
      ctx.fillStyle = '#3d2416';
      ctx.fillRect(-9, -18, 18, 20);
      ctx.restore();
    } else if (h.kind === 'oven') {
      ctx.fillStyle = '#4a4a52';
      rr(ctx, h.x, h.y, h.w, h.h, 8);
      ctx.fill();
      ctx.fillStyle = '#2c2c34';
      rr(ctx, h.x + 12, h.y + 34, h.w - 24, 48, 6);
      ctx.fill();
      ctx.fillStyle = h.flame ? '#ff9d2e' : '#3a3a42';
      ellipse(ctx, h.x + h.w / 2, h.y + 58, 22, 14);
      ctx.fillStyle = '#d8d8de';
      for (var k = 0; k < 3; k += 1) ellipse(ctx, h.x + 26 + k * 28, h.y + 14, 6, 6);
      if (h.cycle < 0.25) {
        // Telegraph: the oven glows and rattles just before it breathes fire.
        ctx.fillStyle = 'rgba(255,120,30,' + (0.25 + 0.2 * Math.sin(time * 18)) + ')';
        ellipse(ctx, h.x + h.w / 2, h.y + 58, 26, 17);
      }
      if (h.flame) {
        ctx.fillStyle = '#ff6b1a';
        ctx.beginPath();
        ctx.moveTo(h.x + 8, h.y);
        ctx.quadraticCurveTo(h.x + h.w / 2, h.y - 100 - Math.sin(time * 22) * 8, h.x + h.w - 8, h.y);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffd23e';
        ctx.beginPath();
        ctx.moveTo(h.x + 26, h.y);
        ctx.quadraticCurveTo(h.x + h.w / 2, h.y - 62, h.x + h.w - 26, h.y);
        ctx.closePath();
        ctx.fill();
      }
    } else if (h.kind === 'fallknife') {
      if (h.state === 'warn') {
        // Warning shadow on the ground where the knife will land.
        ctx.fillStyle = 'rgba(192,57,43,0.35)';
        ellipse(ctx, h.targetX + 17, g + 8, 34, 8);
        ctx.fillStyle = '#c0392b';
        ctx.font = 'bold 22px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('!', h.targetX + 17, g - 30);
      } else {
        ctx.fillStyle = '#c8ccd4';
        ctx.beginPath();
        ctx.moveTo(h.x, h.y);
        ctx.lineTo(h.x + h.w, h.y);
        ctx.lineTo(h.x + h.w / 2, h.y + h.h);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#3d2416';
        ctx.fillRect(h.x + 6, h.y - 18, h.w - 12, 20);
      }
    } else if (h.kind === 'corn') {
      var bobY = Math.sin(h.bob) * 6;
      ctx.fillStyle = P.cornYellow;
      ellipse(ctx, h.x + 17, h.y + 20 + bobY, 14, 20);
      ctx.fillStyle = '#e8a91c';
      for (var c = 0; c < 3; c += 1) ctx.fillRect(h.x + 9 + c * 6, h.y + 6 + bobY, 2, 28);
      ctx.fillStyle = '#5da244';
      ctx.beginPath();
      ctx.moveTo(h.x + 17, h.y + 40 + bobY);
      ctx.lineTo(h.x + 6, h.y + 52 + bobY);
      ctx.lineTo(h.x + 28, h.y + 52 + bobY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawGate(ctx, world) {
    // The forest gate slides in from the right in the last stretch and
    // stops near the right edge, clear of the centred end-screen text.
    var remainingM = Gobble.TOTAL_LENGTH_M - world.distanceM;
    if (remainingM > 260) return;
    var x = 1050 + remainingM * 0.96;
    var g = Gobble.GROUND_Y;
    ctx.save();
    ctx.fillStyle = '#4a6b2f';
    ctx.fillRect(x, g - 260, 26, 260);
    ctx.fillRect(x + 170, g - 260, 26, 260);
    ctx.fillStyle = '#7a9e4f';
    ctx.fillRect(x - 10, g - 280, 216, 34);
    // The label only when the whole gate is in the frame.
    if (x < 1060) {
      ctx.fillStyle = '#ffe9c4';
      ctx.font = 'bold 22px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('FOREST', x + 98, g - 256);
    }
    ctx.fillStyle = '#2f4d1e';
    ellipse(ctx, x + 98, g - 120, 90, 70);
    ctx.restore();
  }

  function drawHUD(ctx, world) {
    var W = Gobble.CANVAS_W;
    ctx.save();
    ctx.fillStyle = P.hudBg;
    rr(ctx, 16, 14, W - 32, 64, 14);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    // Lives as hearts.
    for (var i = 0; i < Gobble.START_LIVES; i += 1) {
      var hx = 44 + i * 36, hy = 46;
      ctx.fillStyle = i < world.lives ? P.heartRed : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.moveTo(hx, hy + 8);
      ctx.bezierCurveTo(hx - 12, hy - 6, hx - 2, hy - 14, hx, hy - 4);
      ctx.bezierCurveTo(hx + 2, hy - 14, hx + 12, hy - 6, hx, hy + 8);
      ctx.fill();
    }
    ctx.fillStyle = P.hudText;
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('SCORE ' + Math.floor(world.score), 170, 46);
    ctx.font = '22px sans-serif';
    ctx.fillText(Math.floor(world.distanceM) + ' m', 360, 46);
    // Stage name + progress bar.
    var stage = Gobble.STAGES[world.stageIndex];
    ctx.font = 'bold 20px sans-serif';
    ctx.fillStyle = P.accentGold;
    ctx.fillText(stage.name, 480, 46);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    rr(ctx, 660, 36, 220, 16, 8);
    ctx.fill();
    ctx.fillStyle = P.accentGold;
    var prog = Gobble.runProgress(world.distanceM);
    rr(ctx, 660, 36, Math.max(16, 220 * prog), 16, 8);
    ctx.fill();
    ctx.fillStyle = P.hudText;
    ctx.font = '16px sans-serif';
    ctx.fillText('FOREST ' + Math.max(0, Math.ceil(Gobble.TOTAL_LENGTH_M - world.distanceM)) + ' m', 890, 46);
    // Farmer gap meter: the closer the farmer, the redder the bar.
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('FARMER', 1060, 32);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    rr(ctx, 1060, 40, 150, 14, 7);
    ctx.fill();
    var gapFrac = world.farmer.gap / 100;
    ctx.fillStyle = gapFrac > 0.5 ? '#7bc96f' : gapFrac > 0.25 ? '#ffc94d' : '#e74c3c';
    rr(ctx, 1060, 40, Math.max(14, 150 * gapFrac), 14, 7);
    ctx.fill();
    ctx.restore();
  }

  // Small hint in the bottom-right corner, clear of the HUD bar.
  function drawMuteHint(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(40,22,10,0.6)';
    rr(ctx, Gobble.CANVAS_W - 150, Gobble.CANVAS_H - 40, 134, 28, 10);
    ctx.fill();
    ctx.fillStyle = P.hudText;
    ctx.font = '15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(Gobble.Audio.isMuted() ? 'M: sound off' : 'M: mute sound', Gobble.CANVAS_W - 83, Gobble.CANVAS_H - 21);
    ctx.restore();
  }

  function drawBanner(ctx, world) {
    if (!world.banner || world.banner.timer <= 0) return;
    var alpha = Math.min(1, world.banner.timer);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(40,22,10,0.8)';
    rr(ctx, Gobble.CANVAS_W / 2 - 320, 150, 640, 110, 16);
    ctx.fill();
    ctx.fillStyle = P.accentGold;
    ctx.font = 'bold 44px sans-serif';
    ctx.fillText(world.banner.text, Gobble.CANVAS_W / 2, 196);
    ctx.fillStyle = P.hudText;
    ctx.font = '22px sans-serif';
    ctx.fillText(world.banner.sub, Gobble.CANVAS_W / 2, 232);
    ctx.restore();
  }

  function drawTitle(ctx, world) {
    var W = Gobble.CANVAS_W;
    ctx.save();
    ctx.fillStyle = 'rgba(40,22,10,0.55)';
    ctx.fillRect(0, 0, W, Gobble.CANVAS_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffc94d';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('THANKSGIVING IS COMING — AND YOU ARE DINNER', W / 2, 128);
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 84px sans-serif';
    ctx.fillText("GOBBLE'S", W / 2, 216);
    ctx.fillText('GREAT ESCAPE', W / 2, 300);
    ctx.fillStyle = '#ffe9c4';
    ctx.font = '24px sans-serif';
    ctx.fillText('A turkey runner in 3 stages: Farmyard → Barn → Kitchen → Forest', W / 2, 352);
    // The stars of the show, flanking the controls card.
    var titleTurkey = {
      x: 118, y: Gobble.GROUND_Y - Gobble.PLAYER_H, vy: 0, onGround: true,
      ducking: false, hiding: false, runPhase: 0.6, flap: 0,
    };
    drawTurkey(ctx, titleTurkey, world.time);
    var savedGap = world.farmer.gap, savedMood = world.farmer.mood, savedShout = world.farmer.shout;
    world.farmer.gap = 58;
    world.farmer.mood = 'chase';
    world.farmer.shout = 0;
    drawFarmer(ctx, world, 1090);
    world.farmer.gap = savedGap;
    world.farmer.mood = savedMood;
    world.farmer.shout = savedShout;
    // Controls card.
    ctx.fillStyle = 'rgba(255,243,214,0.94)';
    rr(ctx, W / 2 - 380, 396, 760, 168, 16);
    ctx.fill();
    ctx.fillStyle = '#4a2c17';
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'left';
    var lines = [
      'SPACE / ↑  — jump fences, hay bales, crates and ovens',
      '↓ (hold)   — duck under hanging knives, hide in the hay',
      '←  →       — step aside from falling knives',
      'Eat corn (+10) to buy distance — hide when the farmer closes in',
      'M — sound on/off      •      Reach the forest gate at 1200 m!',
    ];
    for (var i = 0; i < lines.length; i += 1) ctx.fillText(lines[i], W / 2 - 356, 432 + i * 28);
    var pulse = 0.7 + 0.3 * Math.sin(world.time * 4);
    ctx.globalAlpha = pulse;
    ctx.fillStyle = 'rgba(40,22,10,0.8)';
    rr(ctx, W / 2 - 220, 592, 440, 56, 14);
    ctx.fill();
    ctx.fillStyle = '#ffc94d';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PRESS SPACE TO RUN', W / 2, 630);
    ctx.globalAlpha = 1;
    if (world.best > 0) {
      ctx.fillStyle = '#ffe9c4';
      ctx.font = '22px sans-serif';
      ctx.fillText('Best score: ' + Math.floor(world.best), W / 2, 668);
    }
    ctx.fillStyle = '#ffe9c4';
    ctx.font = '18px sans-serif';
    ctx.fillText('3 lives • the farmer gains on every stumble • 1200 m to freedom', W / 2, 706);
    ctx.restore();
  }

  function drawEnd(ctx, world, escaped) {
    var W = Gobble.CANVAS_W;
    ctx.save();
    ctx.fillStyle = escaped ? 'rgba(30,70,30,0.62)' : 'rgba(60,16,8,0.62)';
    ctx.fillRect(0, 0, W, Gobble.CANVAS_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = escaped ? '#a8e08a' : '#ff9d7a';
    ctx.font = 'bold 92px sans-serif';
    ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', W / 2, 240);
    ctx.fillStyle = '#fff3d6';
    ctx.font = '28px sans-serif';
    ctx.fillText(
      escaped ? 'Gobble made it to the forest — Thanksgiving is cancelled!' : 'Thanksgiving dinner is served... and it is Gobble.',
      W / 2, 300);
    ctx.fillStyle = '#ffe9c4';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('SCORE ' + Math.floor(world.score) + '    •    ' + Math.floor(world.distanceM) + ' m run    •    ' +
      world.stats.corn + ' corn eaten', W / 2, 380);
    ctx.font = '24px sans-serif';
    ctx.fillText('Best score: ' + Math.floor(world.best), W / 2, 424);
    var pulse = 0.7 + 0.3 * Math.sin(world.time * 4);
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffc94d';
    ctx.font = 'bold 32px sans-serif';
    ctx.fillText('PRESS R TO RUN AGAIN', W / 2, 500);
    ctx.restore();
  }

  // The one entry point the main loop calls each frame.
  Gobble.render = function (ctx, world, offsetX) {
    ctx.save();
    if (world.shake > 0) {
      ctx.translate((Math.random() - 0.5) * 10 * world.shake, (Math.random() - 0.5) * 10 * world.shake);
    }
    drawBackground(ctx, world, offsetX);
    drawGate(ctx, world);
    for (var i = 0; i < world.hazards.length; i += 1) drawHazard(ctx, world.hazards[i], world.time);
    // Particles.
    for (var j = 0; j < world.particles.length; j += 1) {
      var p = world.particles[j];
      ctx.globalAlpha = Math.max(0, p.life / 0.7);
      ctx.fillStyle = p.color;
      ellipse(ctx, p.x, p.y, p.size, p.size);
    }
    ctx.globalAlpha = 1;
    if (world.screen !== Gobble.SCREEN_TITLE) drawFarmer(ctx, world);
    if (world.screen !== Gobble.SCREEN_TITLE) {
      ctx.save();
      if (world.invuln > 0 && Math.floor(world.time * 12) % 2 === 0) ctx.globalAlpha = 0.4;
      drawTurkey(ctx, world.turkey, world.time);
      ctx.restore();
    }
    if (world.screen === Gobble.SCREEN_PLAY) {
      drawHUD(ctx, world);
      drawBanner(ctx, world);
      drawMuteHint(ctx);
      // Early-run control hint.
      if (world.time < 6) {
        ctx.save();
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(40,22,10,0.75)';
        rr(ctx, Gobble.CANVAS_W / 2 - 260, Gobble.CANVAS_H - 64, 520, 40, 12);
        ctx.fill();
        ctx.fillStyle = '#ffe9c4';
        ctx.font = '20px sans-serif';
        ctx.fillText('SPACE jump  •  ↓ duck & hide  •  ← → step aside', Gobble.CANVAS_W / 2, Gobble.CANVAS_H - 38);
        ctx.restore();
      }
    }
    if (world.screen === Gobble.SCREEN_TITLE) drawTitle(ctx, world);
    if (world.screen === Gobble.SCREEN_CAUGHT) drawEnd(ctx, world, false);
    if (world.screen === Gobble.SCREEN_ESCAPED) drawEnd(ctx, world, true);
    ctx.restore();
  };
})();
