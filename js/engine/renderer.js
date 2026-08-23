export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.bgOffsetFar = 0;
    this.bgOffsetMid = 0;
    this.bgOffsetTrack = 0;
    this.wheelRotation = 0;
    this.trainSpeed = 130;
  }

  render(dt, gameState, train, turret, cardsManager, enemiesManager, particles, input) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    // Inverted scroll offsets: Scenery and rails move in the opposite direction
    this.bgOffsetFar = (this.bgOffsetFar + dt * 14) % w;
    this.bgOffsetMid = (this.bgOffsetMid + dt * 45) % w;
    this.bgOffsetTrack = (this.bgOffsetTrack + dt * this.trainSpeed) % 32;
    this.wheelRotation -= dt * 4.5; // Wheels rotate counter-clockwise matching reversed ground

    // Clear
    ctx.clearRect(0, 0, w, h);

    // 1. Draw Sky & Far Background
    this.drawSkyAndDistantScenery(ctx, w, h);

    // 2. Draw Midground Industrial Structures
    this.drawIndustrialMidground(ctx, w, h);

    // 3. Draw Tracks & Ground (Reversed)
    this.drawTracksAndGround(ctx, w, h);

    // 4. Draw Enemies
    this.drawEnemies(ctx, enemiesManager.enemies);

    // 5. Draw Train Carriage & Flatbed
    this.drawTrain(ctx, train, turret);

    // 6. Draw Turret
    this.drawTurret(ctx, turret);

    // 7. Draw Projectiles
    this.drawProjectiles(ctx, turret.projectiles);

    // 8. Draw Particles & Damage Float Texts
    particles.draw(ctx);

    // 9. Draw Off-focus Trigger Zone Indicator
    this.drawOffFocusZoneIndicator(ctx, w, h, input.isOffFocus, input.mouseX > w * 0.74);
  }

  drawSkyAndDistantScenery(ctx, w, h) {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    skyGrad.addColorStop(0, "#1c140e");
    skyGrad.addColorStop(0.5, "#3b2219");
    skyGrad.addColorStop(1, "#5c331e");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Smog-filtered sun
    ctx.fillStyle = "rgba(251, 146, 60, 0.25)";
    ctx.beginPath();
    ctx.arc(220, 110, 65, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(254, 215, 170, 0.4)";
    ctx.beginPath();
    ctx.arc(220, 110, 45, 0, Math.PI * 2);
    ctx.fill();

    // Distant smoky silhouette skyline (reversed parallax shift)
    ctx.fillStyle = "#1e130c";
    ctx.save();
    ctx.translate(this.bgOffsetFar, 0);

    for (let loop = -1; loop < 2; loop++) {
      const offX = loop * w;
      ctx.fillRect(offX + 50, 180, 40, 240);
      ctx.fillRect(offX + 150, 220, 80, 200);
      ctx.fillRect(offX + 320, 150, 50, 270);
      ctx.fillRect(offX + 500, 200, 110, 220);
      ctx.fillRect(offX + 750, 160, 60, 260);
      ctx.fillRect(offX + 900, 230, 90, 190);
    }
    ctx.restore();
  }

  drawIndustrialMidground(ctx, w, h) {
    ctx.save();
    ctx.translate(this.bgOffsetMid, 0);

    for (let loop = -1; loop < 2; loop++) {
      const offX = loop * w;
      ctx.fillStyle = "#2e1b12";
      ctx.fillRect(offX + 100, 240, 25, 200);
      ctx.fillRect(offX + 380, 210, 35, 230);
      ctx.fillRect(offX + 680, 260, 30, 180);
      ctx.fillRect(offX + 920, 230, 40, 210);

      ctx.strokeStyle = "#45291b";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(offX + 100, 280);
      ctx.lineTo(offX + 380, 290);
      ctx.lineTo(offX + 680, 310);
      ctx.lineTo(offX + 920, 280);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawTracksAndGround(ctx, w, h) {
    const groundY = 440;
    ctx.fillStyle = "#140e0a";
    ctx.fillRect(0, groundY + 40, w, h - groundY - 40);

    // Track Ties / Sleepers moving in the reversed direction
    ctx.fillStyle = "#3e271c";
    for (let x = -80 - this.bgOffsetTrack; x < w + 80; x += 32) {
      ctx.fillRect(x, groundY + 20, 14, 45);
    }

    // Steel Rails
    ctx.fillStyle = "#78716c";
    ctx.fillRect(0, groundY + 18, w, 6);
    ctx.fillStyle = "#a8a29e";
    ctx.fillRect(0, groundY + 16, w, 2);

    ctx.fillStyle = "#57534e";
    ctx.fillRect(0, groundY + 52, w, 7);
  }

  drawTrain(ctx, train, turret) {
    const trainX = 840;
    const trainY = 320;
    const platformW = 280;
    const platformH = 140;

    ctx.save();

    if (train.damageFlashTimer > 0) {
      ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
    }

    // Carriage Base
    ctx.fillStyle = "#292524";
    ctx.fillRect(trainX, trainY + 40, platformW, 80);

    // Brass trims
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = 4;
    ctx.strokeRect(trainX, trainY + 40, platformW, 80);

    // Boiler detail
    ctx.fillStyle = "#78350f";
    ctx.fillRect(trainX + 20, trainY + 10, 90, 45);
    ctx.fillStyle = "#d97706";
    ctx.fillRect(trainX + 30, trainY + 20, 70, 8);

    // Glowing Furnace Firebox
    const fireFlicker = 0.8 + Math.random() * 0.4;
    ctx.fillStyle = `rgba(249, 115, 22, ${0.7 * fireFlicker})`;
    ctx.beginPath();
    ctx.arc(trainX + 65, trainY + 65, 14, 0, Math.PI * 2);
    ctx.fill();

    // Wheels rotating in matching reversed direction
    const wheelPositions = [trainX + 50, trainX + 130, trainX + 210];
    for (const wx of wheelPositions) {
      const wy = trainY + 125;
      ctx.save();
      ctx.translate(wx, wy);
      ctx.rotate(this.wheelRotation);

      ctx.fillStyle = "#44403c";
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#a8a29e";
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.strokeStyle = "#78716c";
      ctx.lineWidth = 2;
      for (let s = 0; s < 4; s++) {
        ctx.beginPath();
        ctx.moveTo(-18, 0);
        ctx.lineTo(18, 0);
        ctx.stroke();
        ctx.rotate(Math.PI / 4);
      }
      ctx.restore();
    }

    // Shield Energy Barrier Bubble
    if (train.shieldHp > 0) {
      ctx.save();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.75)";
      ctx.fillStyle = "rgba(56, 189, 248, 0.12)";
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(trainX + 50, trainY + 60, 110, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  drawTurret(ctx, turret) {
    ctx.save();
    ctx.translate(turret.x, turret.y);

    // Swivel Ring
    ctx.fillStyle = "#1c1917";
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ca8a04";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.rotate(turret.angle);
    const recoil = turret.recoilOffset;

    // Dual Barrel
    ctx.fillStyle = "#3f3f46";
    ctx.fillRect(-8 - recoil, -7, 44, 5);
    ctx.fillRect(-8 - recoil, 2, 44, 5);

    // Muzzle Brakes
    ctx.fillStyle = "#ca8a04";
    ctx.fillRect(32 - recoil, -9, 8, 8);
    ctx.fillRect(32 - recoil, 1, 8, 8);

    // Breech Mantlet
    ctx.fillStyle = "#52525b";
    ctx.beginPath();
    ctx.arc(-4, 0, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Weapon Type Conduits
    let glowColor = "rgba(234, 179, 8, 0.6)";
    if (turret.bulletType === "bullet_ap") glowColor = "rgba(56, 189, 248, 0.8)";
    if (turret.bulletType === "bullet_incendiary") glowColor = "rgba(249, 115, 22, 0.9)";
    if (turret.bulletType === "bullet_tesla") glowColor = "rgba(192, 132, 252, 0.9)";
    if (turret.bulletType === "bullet_flak") glowColor = "rgba(250, 204, 21, 0.9)";

    ctx.fillStyle = glowColor;
    ctx.beginPath();
    ctx.arc(-2, 0, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  drawEnemies(ctx, enemies) {
    for (const e of enemies) {
      ctx.save();
      ctx.translate(e.x, e.y);

      if (e.hp < e.maxHp) {
        const barW = Math.max(30, e.size * 1.2);
        const barH = 5;
        const hpPct = Math.max(0, e.hp / e.maxHp);

        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(-barW / 2, -e.size - 14, barW, barH);
        ctx.fillStyle = e.tier === "major" ? "#ef4444" : (e.tier === "medium" ? "#f59e0b" : "#e2e8f0");
        ctx.fillRect(-barW / 2, -e.size - 14, barW * hpPct, barH);
      }

      if (e.boss) {
        ctx.fillStyle = e.color;
        ctx.fillRect(-e.size, -e.size * 0.7, e.size * 2, e.size * 1.4);
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 4;
        ctx.strokeRect(-e.size, -e.size * 0.7, e.size * 2, e.size * 1.4);

        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
      } else if (e.flying) {
        ctx.fillStyle = e.color;
        ctx.beginPath();
        ctx.moveTo(e.size, 0);
        ctx.lineTo(-e.size * 0.8, -e.size * 0.6);
        ctx.lineTo(-e.size * 0.5, 0);
        ctx.lineTo(-e.size * 0.8, e.size * 0.6);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.strokeStyle = "rgba(203, 213, 225, 0.6)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, -e.size * 0.7, e.size * 0.9, 4, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = e.color;
        ctx.beginPath();
        ctx.arc(0, 0, e.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#78350f";
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = "#ef4444";
        ctx.fillRect(e.size * 0.4, -4, 6, 8);
      }

      if (e.shieldHp > 0) {
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, e.size + 6, -Math.PI * 0.4, Math.PI * 0.4);
        ctx.stroke();
      }

      if (e.burnDuration > 0) {
        ctx.fillStyle = "rgba(249, 115, 22, 0.45)";
        ctx.beginPath();
        ctx.arc(0, 0, e.size + 4, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  drawProjectiles(ctx, projectiles) {
    for (const p of projectiles) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);

      if (p.type === "bullet_ap") {
        ctx.fillStyle = "#38bdf8";
        ctx.shadowColor = "#0284c7";
        ctx.shadowBlur = 8;
        ctx.fillRect(-12, -2.5, 24, 5);
      } else if (p.type === "bullet_incendiary") {
        ctx.fillStyle = "#f97316";
        ctx.shadowColor = "#dc2626";
        ctx.shadowBlur = 10;
        ctx.fillRect(-10, -3, 20, 6);
      } else if (p.type === "bullet_tesla") {
        ctx.fillStyle = "#c084fc";
        ctx.shadowColor = "#9333ea";
        ctx.shadowBlur = 12;
        ctx.fillRect(-14, -2, 28, 4);
      } else if (p.type === "bullet_flak") {
        ctx.fillStyle = "#facc15";
        ctx.shadowColor = "#ca8a04";
        ctx.shadowBlur = 8;
        ctx.fillRect(-10, -4, 20, 8);
      } else {
        ctx.fillStyle = "#fef08a";
        ctx.shadowColor = "#f59e0b";
        ctx.shadowBlur = 6;
        ctx.fillRect(-8, -2, 16, 4);
      }

      ctx.restore();
    }
  }

  drawOffFocusZoneIndicator(ctx, w, h, isOffFocus, isHoveringZone) {
    const zoneX = w * 0.74;
    ctx.save();

    if (isOffFocus) {
      ctx.fillStyle = "rgba(217, 119, 6, 0.12)";
      ctx.fillRect(zoneX, 0, w - zoneX, h);

      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 4]);
      ctx.beginPath();
      ctx.moveTo(zoneX, 0);
      ctx.lineTo(zoneX, h);
      ctx.stroke();

      ctx.fillStyle = "rgba(20, 13, 8, 0.9)";
      ctx.fillRect(zoneX + 10, 14, 280, 26);
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(zoneX + 10, 14, 280, 26);

      ctx.fillStyle = "#fde047";
      ctx.font = "bold 11px 'Courier New', monospace";
      ctx.textAlign = "center";
      ctx.fillText("OFF-FOCUS: CARDS READY", zoneX + 150, 31);
    } else {
      ctx.fillStyle = isHoveringZone ? "rgba(245, 158, 11, 0.08)" : "rgba(255, 255, 255, 0.02)";
      ctx.fillRect(zoneX, 0, w - zoneX, h);

      ctx.strokeStyle = isHoveringZone ? "rgba(245, 158, 11, 0.6)" : "rgba(120, 113, 108, 0.25)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(zoneX, 0);
      ctx.lineTo(zoneX, h);
      ctx.stroke();

      ctx.fillStyle = "rgba(20, 13, 8, 0.8)";
      ctx.fillRect(zoneX + 10, 14, 280, 24);
      ctx.strokeStyle = "rgba(120, 113, 108, 0.4)";
      ctx.lineWidth = 1;
      ctx.strokeRect(zoneX + 10, 14, 280, 24);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "10px 'Courier New', monospace";
      ctx.textAlign = "center";
      ctx.fillText("HOVER HERE FOR CARDS (OFF-FOCUS)", zoneX + 150, 30);
    }

    ctx.restore();
  }
}
