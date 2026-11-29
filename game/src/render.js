// Ember Fist Duel — canvas drawing: stage, fighters, sparks, HUD.
// One job: turn the match state into the picture the player sees.

const Render = {
  // Draw one fighter as a stylised vector figure. Poses come from state + attack extension.
  drawFighter(ctx, f, time) {
    const def = f.def;
    const x = f.x;
    const feetY = f.y;
    const h = def.height;
    const w = def.width;
    const dir = f.facing;
    const bob = f.state === 'idle' ? Math.sin(time * 0.08 + f.player * 2) * 2 : 0;
    const topY = feetY - h + bob;

    ctx.save();
    ctx.translate(x, feetY);
    ctx.scale(dir, 1);

    // KO: lying flat on the ground, knocked backwards away from the winner.
    if (f.state === 'ko') {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(0, 2, w * 1.1, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.translate(0, -10);
      ctx.rotate(-dir * Math.PI * 0.48);
      this.fighterBody(ctx, def, w, h, 'ko', 0, f.flash > 0);
      ctx.restore();
      ctx.restore();
      return;
    }

    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 2, w * 0.75, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    const lean = f.state === 'hit' ? -0.22 : f.state === 'block' ? 0.1 : 0;
    ctx.translate(0, -h + bob);
    ctx.rotate(lean);

    const ext = f.attack ? Moves.extension(f.attack.move, f.attack.t) : 0;
    const pose = f.state === 'attack' ? f.attack.kind : f.state;
    this.fighterBody(ctx, def, w, h, pose, ext, f.flash > 0, f.walkPhase, f.specialFx > 0, time);
    ctx.restore();

    // Special aura: a filled power glow around the torso, not a ring.
    if (f.specialFx > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.75, f.specialFx / 12);
      const glow = ctx.createRadialGradient(x, feetY - h * 0.55, 6, x, feetY - h * 0.55, 74);
      glow.addColorStop(0, def.glow);
      glow.addColorStop(1, 'rgba(255,122,26,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, feetY - h * 0.55, 74, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  },

  // The body itself, drawn facing right in local space (origin at the feet centre).
  fighterBody(ctx, def, w, h, pose, ext, flashing, walkPhase, special, time) {
    const skin = flashing ? '#ffe0c8' : def.skin;
    const cloth = flashing ? def.trim : def.cloth;
    const dark = flashing ? def.cloth : def.clothDark;
    const trim = flashing ? '#ffffff' : def.trim;
    const legH = h * 0.42;
    const torsoH = h * 0.34;
    const headR = h * 0.13;
    const hipY = -legH;
    const shoulderY = hipY - torsoH;
    const headY = shoulderY - headR * 1.1;

    // Legs.
    ctx.strokeStyle = dark;
    ctx.lineWidth = w * 0.2;
    ctx.lineCap = 'round';
    let frontSwing = 0;
    let backSwing = 0;
    if (pose === 'walk') {
      frontSwing = Math.sin(walkPhase) * 10;
      backSwing = -Math.sin(walkPhase) * 10;
    } else if (pose === 'jump') {
      frontSwing = 12;
      backSwing = -8;
    } else if (pose === 'heavy' || pose === 'special') {
      frontSwing = 14 * ext;
      backSwing = -6;
    }
    ctx.beginPath();
    ctx.moveTo(0, hipY);
    ctx.lineTo(8 + frontSwing, -2);
    ctx.moveTo(0, hipY);
    ctx.lineTo(-8 + backSwing, -2);
    ctx.stroke();

    // Torso.
    ctx.fillStyle = cloth;
    ctx.beginPath();
    if (def.id === 'bram') {
      // Broad-shouldered brute: wide torso, shoulder pads.
      ctx.moveTo(-w * 0.42, hipY);
      ctx.lineTo(-w * 0.5, shoulderY + 6);
      ctx.lineTo(w * 0.5, shoulderY + 6);
      ctx.lineTo(w * 0.42, hipY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = trim;
      ctx.beginPath();
      ctx.arc(-w * 0.42, shoulderY + 8, w * 0.2, 0, Math.PI * 2);
      ctx.arc(w * 0.42, shoulderY + 8, w * 0.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Slim knight: tapered torso, belt, ember scarf.
      ctx.moveTo(-w * 0.32, hipY);
      ctx.lineTo(-w * 0.4, shoulderY + 4);
      ctx.lineTo(w * 0.4, shoulderY + 4);
      ctx.lineTo(w * 0.32, hipY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = trim;
      ctx.fillRect(-w * 0.34, hipY - 5, w * 0.68, 5);
      // Scarf flowing behind.
      ctx.strokeStyle = def.glow;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-w * 0.2, shoulderY + 6);
      const wave = Math.sin((time || 0) * 0.25) * 4;
      ctx.quadraticCurveTo(-w * 0.9, shoulderY + 10 + wave, -w * 1.1, shoulderY + 26 + wave);
      ctx.stroke();
    }

    // Head.
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(w * 0.06, headY, headR, 0, Math.PI * 2);
    ctx.fill();
    // Hair / helm: keeps its colour even on a hit flash, so the fighter stays readable.
    ctx.fillStyle = def.hair;
    if (def.id === 'bram') {
      ctx.fillRect(-headR * 0.7, headY - headR * 1.5, headR * 1.5, headR * 0.7);
      ctx.fillRect(-headR * 0.1, headY - headR * 2.1, headR * 0.35, headR * 0.9);
    } else {
      ctx.beginPath();
      ctx.arc(w * 0.06, headY - headR * 0.25, headR * 1.02, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(-headR * 0.9, headY - headR * 0.2, headR * 0.5, headR * 1.1);
    }
    // Eye.
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(w * 0.28, headY - headR * 0.25, 3, 3);

    // Arms by pose.
    ctx.strokeStyle = skin;
    ctx.lineWidth = w * 0.16;
    const shY = shoulderY + 8;
    if (pose === 'block') {
      ctx.beginPath();
      ctx.moveTo(w * 0.2, shY);
      ctx.lineTo(w * 0.62, shY + 14);
      ctx.moveTo(-w * 0.1, shY);
      ctx.lineTo(w * 0.5, shY + 2);
      ctx.stroke();
      // Guard glow.
      ctx.strokeStyle = def.trim;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(w * 0.66, shY + 8, 12, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
    } else if (pose === 'jab' || pose === 'heavy' || pose === 'special') {
      // Rear arm tucked, front arm extended by `ext`.
      ctx.beginPath();
      ctx.moveTo(-w * 0.15, shY);
      ctx.lineTo(-w * 0.4, shY + 16);
      ctx.stroke();
      const reach = (pose === 'jab' ? 30 : pose === 'heavy' ? 44 : 52) * ext;
      ctx.strokeStyle = pose === 'special' ? def.glow : skin;
      ctx.lineWidth = pose === 'special' ? w * 0.22 : w * 0.16;
      ctx.beginPath();
      ctx.moveTo(w * 0.2, shY);
      ctx.lineTo(w * 0.3 + reach, shY + (pose === 'heavy' ? 10 : 2));
      ctx.stroke();
      // Fist.
      ctx.fillStyle = pose === 'special' ? def.glow : skin;
      ctx.beginPath();
      ctx.arc(w * 0.3 + reach, shY + (pose === 'heavy' ? 10 : 2), w * 0.14 + (pose === 'special' ? 4 : 0), 0, Math.PI * 2);
      ctx.fill();
    } else if (pose === 'uppercut') {
      const reach = 34 * ext;
      ctx.beginPath();
      ctx.moveTo(w * 0.2, shY);
      ctx.lineTo(w * 0.3 + reach * 0.4, shY - reach);
      ctx.stroke();
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.arc(w * 0.3 + reach * 0.4, shY - reach, w * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-w * 0.15, shY);
      ctx.lineTo(-w * 0.4, shY + 16);
      ctx.stroke();
    } else if (pose === 'win') {
      // Winner pose: one fist raised high.
      ctx.beginPath();
      ctx.moveTo(w * 0.2, shY);
      ctx.lineTo(w * 0.5, shY - 34);
      ctx.stroke();
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.arc(w * 0.5, shY - 36, w * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-w * 0.15, shY);
      ctx.lineTo(-w * 0.35, shY + 16);
      ctx.stroke();
    } else {
      // Idle / walk / jump / hit guard.
      const swing = pose === 'walk' ? Math.sin(walkPhase) * 6 : Math.sin((time || 0) * 0.06) * 2;
      ctx.beginPath();
      ctx.moveTo(w * 0.2, shY);
      ctx.lineTo(w * 0.42, shY + 16 + swing);
      ctx.moveTo(-w * 0.15, shY);
      ctx.lineTo(-w * 0.3, shY + 16 - swing);
      ctx.stroke();
    }
  },

  drawStage(ctx, time, rng) {
    const W = CFG.VIEW_W;
    const H = CFG.VIEW_H;
    const gy = CFG.GROUND_Y;

    // Dusk sky.
    const sky = ctx.createLinearGradient(0, 0, 0, gy);
    sky.addColorStop(0, CFG.SKY_TOP);
    sky.addColorStop(0.55, CFG.SKY_MID);
    sky.addColorStop(1, CFG.SKY_LOW);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, gy + 2);

    // Low sun.
    ctx.fillStyle = CFG.SUN;
    ctx.beginPath();
    ctx.arc(W * 0.72, 150, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,179,71,0.25)';
    ctx.beginPath();
    ctx.arc(W * 0.72, 150, 70, 0, Math.PI * 2);
    ctx.fill();

    // Clouds.
    ctx.fillStyle = 'rgba(255,150,110,0.18)';
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 260 + time * 0.06) % (W + 200)) - 100;
      const cy = 60 + i * 26;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 70, 12, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 40, cy + 6, 50, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Far skyline (dark, slow parallax feel via fixed silhouettes).
    this.skyline(ctx, 0.55, '#2c1b33', 60, gy);
    // Near skyline.
    this.skyline(ctx, 0.8, '#221327', 30, gy);

    // Rooftop floor.
    ctx.fillStyle = CFG.ROOF;
    ctx.fillRect(0, gy, W, H - gy);
    ctx.fillStyle = CFG.ROOF_EDGE;
    ctx.fillRect(0, gy, W, 6);
    // Tiles.
    ctx.strokeStyle = CFG.TILE;
    ctx.lineWidth = 2;
    for (let x = 0; x <= W; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, gy + 6);
      ctx.lineTo(x - 30, H);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, gy + 44);
    ctx.lineTo(W, gy + 44);
    ctx.stroke();

    // Lantern string across the top.
    ctx.strokeStyle = 'rgba(20,10,20,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 26);
    ctx.quadraticCurveTo(W / 2, 58, W, 26);
    ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const lx = 60 + i * 140;
      const ly = 26 + Math.sin((i / 6) * Math.PI) * 26;
      const flick = 0.75 + Math.sin(time * 0.3 + i * 1.7) * 0.25;
      ctx.fillStyle = `rgba(255,${Math.floor(150 * flick)},60,${0.85 * flick})`;
      ctx.beginPath();
      ctx.arc(lx, ly + 12, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Torches at both stage edges with flickering flames.
    this.torch(ctx, 66, gy, time, 0);
    this.torch(ctx, W - 66, gy, time, 3);
  },

  skyline(ctx, alpha, colour, baseY, gy) {
    ctx.fillStyle = colour;
    ctx.globalAlpha = alpha;
    let x = -20;
    let i = 0;
    const rng = makeRng(1234);
    while (x < CFG.VIEW_W + 40) {
      const bw = 46 + rng() * 60;
      const bh = 60 + rng() * 130;
      ctx.fillRect(x, gy - bh, bw, bh);
      // Lit windows.
      ctx.fillStyle = 'rgba(255,190,90,0.5)';
      for (let wy = gy - bh + 12; wy < gy - 14; wy += 18) {
        for (let wx = x + 8; wx < x + bw - 8; wx += 16) {
          if (rng() < 0.35) ctx.fillRect(wx, wy, 5, 7);
        }
      }
      ctx.fillStyle = colour;
      x += bw + 8;
      i++;
      if (i > 30) break;
    }
    ctx.globalAlpha = 1;
  },

  torch(ctx, x, gy, time, phase) {
    const flick = Math.sin(time * 0.45 + phase) * 3 + Math.sin(time * 1.1 + phase * 2) * 1.5;
    // Glow.
    const glow = ctx.createRadialGradient(x, gy - 66, 4, x, gy - 66, 54);
    glow.addColorStop(0, 'rgba(255,150,50,0.35)');
    glow.addColorStop(1, 'rgba(255,150,50,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, gy - 66, 54, 0, Math.PI * 2);
    ctx.fill();
    // Pole and bowl.
    ctx.fillStyle = '#1d1420';
    ctx.fillRect(x - 4, gy - 52, 8, 52);
    ctx.fillStyle = '#5a3a2a';
    ctx.beginPath();
    ctx.moveTo(x - 12, gy - 52);
    ctx.lineTo(x + 12, gy - 52);
    ctx.lineTo(x + 7, gy - 42);
    ctx.lineTo(x - 7, gy - 42);
    ctx.closePath();
    ctx.fill();
    // Flame.
    ctx.fillStyle = '#ff8c1a';
    ctx.beginPath();
    ctx.moveTo(x, gy - 88 + flick * 0.4);
    ctx.quadraticCurveTo(x + 9, gy - 70, x, gy - 54);
    ctx.quadraticCurveTo(x - 9, gy - 70, x, gy - 88 + flick * 0.4);
    ctx.fill();
    ctx.fillStyle = '#ffe08a';
    ctx.beginPath();
    ctx.moveTo(x, gy - 78 + flick * 0.3);
    ctx.quadraticCurveTo(x + 5, gy - 66, x, gy - 56);
    ctx.quadraticCurveTo(x - 5, gy - 66, x, gy - 78 + flick * 0.3);
    ctx.fill();
  },

  drawParticles(ctx, particles) {
    for (const p of particles) {
      const life = Math.max(0, p.life / p.maxLife);
      // Glow halo first, then the hot core, so sparks read even when shrunk.
      ctx.globalAlpha = life * 0.3;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(1, p.size * 1.8 * life), 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = life;
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0.5, p.size * life), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  },

  drawDamageNumbers(ctx, texts) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 26px sans-serif';
    for (const t of texts) {
      const life = Math.max(0, t.life / t.maxLife);
      ctx.globalAlpha = life;
      ctx.fillStyle = t.color;
      ctx.strokeStyle = 'rgba(0,0,0,0.7)';
      ctx.lineWidth = 3;
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.globalAlpha = 1;
  },

  healthBar(ctx, x, y, w, h, frac, flip, colour) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    ctx.fillStyle = '#3d0a0a';
    ctx.fillRect(x, y, w, h);
    const fw = Math.max(0, w * frac);
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, '#ffe08a');
    grad.addColorStop(0.45, colour);
    grad.addColorStop(1, '#8f1d16');
    ctx.fillStyle = grad;
    if (flip) ctx.fillRect(x + w - fw, y, fw, h);
    else ctx.fillRect(x, y, fw, h);
    ctx.strokeStyle = '#f5e6c8';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 2, y - 2, w + 4, h + 4);
  },

  drawHUD(ctx, view) {
    const W = CFG.VIEW_W;
    const p1 = view.p1;
    const p2 = view.p2;
    ctx.textAlign = 'left';
    ctx.font = 'bold 17px sans-serif';

    // Names.
    ctx.fillStyle = '#ffd9a0';
    ctx.fillText('P1  ' + p1.def.name + ' — ' + p1.def.title, 24, 26);
    ctx.textAlign = 'right';
    ctx.fillText(p2.def.name + ' — ' + p2.def.title + '  P2', W - 24, 26);
    ctx.textAlign = 'left';

    // Health bars.
    this.healthBar(ctx, 24, 34, 340, 20, p1.hp / 100, false, '#ff5a1f');
    this.healthBar(ctx, W - 24 - 340, 34, 340, 20, p2.hp / 100, true, '#4d7cff');

    // Round pips.
    for (let i = 0; i < CFG.ROUNDS_TO_WIN; i++) {
      ctx.fillStyle = i < p1.wins ? '#ffd24d' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(36 + i * 22, 68, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = i < p2.wins ? '#ffd24d' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(W - 36 - i * 22, 68, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Timer.
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.beginPath();
    ctx.arc(W / 2, 44, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f5e6c8';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(Math.max(0, Math.ceil(view.timer))), W / 2, 53);
    ctx.textAlign = 'left';

    // Meters.
    ctx.font = 'bold 12px sans-serif';
    ctx.fillStyle = '#ffd9a0';
    ctx.fillText('SPECIAL', 24, 92);
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(24, 96, 200, 10);
    ctx.fillStyle = p1.meter >= CFG.METER_MAX ? '#ffd24d' : '#ff7a1a';
    ctx.fillRect(24, 96, 200 * (p1.meter / CFG.METER_MAX), 10);
    if (p1.meter >= CFG.METER_MAX) {
      ctx.fillStyle = '#fff';
      ctx.fillText('READY — H', 230, 105);
    }
    ctx.textAlign = 'right';
    ctx.fillText('SPECIAL', W - 24, 92);
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(W - 224, 96, 200, 10);
    ctx.fillStyle = p2.meter >= CFG.METER_MAX ? '#ffd24d' : '#4d7cff';
    ctx.fillRect(W - 224 + 200 * (1 - p2.meter / CFG.METER_MAX), 96, 200 * (p2.meter / CFG.METER_MAX), 10);
    if (p2.meter >= CFG.METER_MAX) {
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'right';
      ctx.fillText('READY — ;', W - 230, 105);
    }
    ctx.textAlign = 'left';
    ctx.font = 'bold 17px sans-serif';

    // Special names under meters.
    ctx.fillStyle = 'rgba(255,217,160,0.85)';
    ctx.font = '12px sans-serif';
    ctx.fillText(p1.def.specialName, 24, 122);
    ctx.textAlign = 'right';
    ctx.fillText(p2.def.specialName, W - 24, 122);
    ctx.textAlign = 'left';

    // Round label.
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ROUND ' + view.round, W / 2, 92);
    ctx.textAlign = 'left';
  },

  banner(ctx, text, sub, colour) {
    const W = CFG.VIEW_W;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(0, 190, W, 96);
    ctx.font = 'bold 64px sans-serif';
    ctx.lineWidth = 8;
    ctx.strokeStyle = 'rgba(0,0,0,0.8)';
    ctx.strokeText(text, W / 2, 252);
    ctx.fillStyle = colour || '#ffd24d';
    ctx.fillText(text, W / 2, 252);
    if (sub) {
      ctx.font = 'bold 20px sans-serif';
      ctx.fillStyle = '#fff';
      ctx.fillText(sub, W / 2, 280);
    }
    ctx.restore();
  },

  // Title / versus screen.
  drawMenu(ctx, view, time) {
    const W = CFG.VIEW_W;
    const H = CFG.VIEW_H;
    ctx.fillStyle = 'rgba(10,6,18,0.55)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.font = 'bold 58px sans-serif';
    ctx.lineWidth = 10;
    ctx.strokeStyle = 'rgba(0,0,0,0.85)';
    ctx.strokeText('EMBER FIST DUEL', W / 2, 120);
    const grad = ctx.createLinearGradient(0, 70, 0, 130);
    grad.addColorStop(0, '#ffd24d');
    grad.addColorStop(1, '#ff5a1f');
    ctx.fillStyle = grad;
    ctx.fillText('EMBER FIST DUEL', W / 2, 120);
    ctx.font = 'bold 20px sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText('A two-player rooftop brawl — best of 3 rounds', W / 2, 152);

    // Fighter cards.
    this.fighterCard(ctx, view.p1, W / 2 - 230, 190, time);
    ctx.font = 'bold 44px sans-serif';
    ctx.fillStyle = '#ffd24d';
    ctx.fillText('VS', W / 2, 268);
    this.fighterCard(ctx, view.p2, W / 2 + 230, 190, time);

    // Controls.
    ctx.font = '15px sans-serif';
    ctx.fillStyle = '#e8dcc8';
    ctx.fillText('P1 — A/D move · W jump · S block · F jab · G heavy · W+F uppercut · H special (full meter)', W / 2, 372);
    ctx.fillText('P2 — ←/→ move · ↑ jump · ↓ block · K jab · L heavy · ↑+K uppercut · ; special (full meter)', W / 2, 396);
    ctx.fillText('P pause · R rematch after a match · Click or press Enter to fight', W / 2, 420);

    // Start button.
    const pulse = 0.85 + Math.sin(time * 0.12) * 0.15;
    const bw = 260;
    const bh = 52;
    const bx = W / 2 - bw / 2;
    const by = 448;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#d9382b';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = '#ffd24d';
    ctx.lineWidth = 3;
    ctx.strokeRect(bx, by, bw, bh);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('FIGHT!', W / 2, by + 35);
    ctx.textAlign = 'left';
    return { x: bx, y: by, w: bw, h: bh };
  },

  fighterCard(ctx, f, cx, y, time) {
    const def = f.def;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(cx - 130, y, 260, 150);
    ctx.strokeStyle = def.trim;
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 130, y, 260, 150);
    ctx.font = 'bold 26px sans-serif';
    ctx.fillStyle = def.trim;
    ctx.fillText(def.name, cx, y + 34);
    ctx.font = '15px sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText(def.title, cx, y + 58);
    ctx.fillStyle = '#e8dcc8';
    ctx.font = '13px sans-serif';
    ctx.fillText('Special: ' + def.specialName, cx, y + 82);
    // Mini fighter standing on the card.
    ctx.translate(cx, y + 142);
    ctx.scale(0.55, 0.55);
    this.fighterBody(ctx, def, def.width, def.height, 'idle', 0, false, 0, false, time);
    ctx.restore();
  },

  // Pause overlay.
  drawPaused(ctx) {
    const W = CFG.VIEW_W;
    const H = CFG.VIEW_H;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.font = 'bold 48px sans-serif';
    ctx.fillStyle = '#ffd24d';
    ctx.fillText('PAUSED', W / 2, H / 2 - 10);
    ctx.font = '18px sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText('Press P or Esc to resume', W / 2, H / 2 + 26);
    ctx.textAlign = 'left';
  },

  // Match-over overlay with rematch button.
  drawMatchOver(ctx, view) {
    const W = CFG.VIEW_W;
    const H = CFG.VIEW_H;
    ctx.fillStyle = 'rgba(10,6,18,0.6)';
    ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    const winner = view.winner;
    ctx.font = 'bold 54px sans-serif';
    ctx.lineWidth = 8;
    ctx.strokeStyle = 'rgba(0,0,0,0.85)';
    ctx.strokeText(winner.def.name + ' WINS!', W / 2, 220);
    ctx.fillStyle = winner.def.trim;
    ctx.fillText(winner.def.name + ' WINS!', W / 2, 220);
    ctx.font = 'bold 20px sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText('Match score ' + view.p1.wins + ' — ' + view.p2.wins, W / 2, 256);
    ctx.fillText('Press R or click REMATCH to fight again', W / 2, 284);
    const bw = 240;
    const bh = 50;
    const bx = W / 2 - bw / 2;
    const by = 310;
    ctx.fillStyle = '#d9382b';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = '#ffd24d';
    ctx.lineWidth = 3;
    ctx.strokeRect(bx, by, bw, bh);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('REMATCH', W / 2, by + 33);
    ctx.textAlign = 'left';
    return { x: bx, y: by, w: bw, h: bh };
  },
};
