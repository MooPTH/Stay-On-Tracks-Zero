export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.damageTexts = [];
  }

  reset() {
    this.particles = [];
    this.damageTexts = [];
  }

  addSteam(x, y, vx = -40, vy = -20, size = 12, life = 0.8) {
    this.particles.push({
      type: "steam",
      x, y,
      vx: vx + (Math.random() - 0.5) * 20,
      vy: vy + (Math.random() - 0.5) * 20,
      size,
      maxSize: size * (1.5 + Math.random() * 0.8),
      alpha: 0.7,
      life,
      maxLife: life
    });
  }

  addCasing(x, y, angle) {
    // Eject brass casing backwards/upwards
    const ejectAngle = angle + Math.PI * 0.5 + (Math.random() - 0.5) * 0.4;
    const speed = 120 + Math.random() * 80;
    this.particles.push({
      type: "casing",
      x, y,
      vx: Math.cos(ejectAngle) * speed,
      vy: Math.sin(ejectAngle) * speed - 60,
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 15,
      gravity: 450,
      bounces: 2,
      life: 1.5,
      maxLife: 1.5
    });
  }

  addMuzzleFlash(x, y, angle, color = "#fef08a") {
    this.particles.push({
      type: "muzzle",
      x, y,
      angle,
      color,
      size: 24 + Math.random() * 8,
      life: 0.05,
      maxLife: 0.05
    });
  }

  addSparks(x, y, count = 8, color = "#f59e0b", speedMult = 1) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (80 + Math.random() * 160) * speedMult;
      this.particles.push({
        type: "spark",
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        color,
        size: 2 + Math.random() * 2,
        life: 0.25 + Math.random() * 0.25,
        maxLife: 0.5
      });
    }
  }

  addExplosion(x, y, size = 35, isMajor = false) {
    // Blast shockwave ring
    this.particles.push({
      type: "shockwave",
      x, y,
      radius: 5,
      maxRadius: size * 1.6,
      color: isMajor ? "rgba(239, 68, 68, 0.8)" : "rgba(249, 115, 22, 0.7)",
      life: 0.35,
      maxLife: 0.35
    });

    // Fireball puffs
    const puffs = isMajor ? 16 : 8;
    for (let i = 0; i < puffs; i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = Math.random() * size * 0.6;
      this.particles.push({
        type: "fire",
        x: x + Math.cos(ang) * dist,
        y: y + Math.sin(ang) * dist,
        vx: (Math.random() - 0.5) * 60,
        vy: (Math.random() - 0.5) * 60 - 20,
        size: 14 + Math.random() * 18,
        color: Math.random() > 0.4 ? "#f97316" : "#eab308",
        life: 0.4 + Math.random() * 0.3,
        maxLife: 0.7
      });
    }

    // Heavy sparks
    this.addSparks(x, y, isMajor ? 24 : 12, "#fbbf24", 1.4);
  }

  addDamageText(x, y, text, type = "normal") {
    // type: 'normal' (white/gray), 'crit' (gold/yellow), 'shield' (cyan), 'heal' (green), 'player_damage' (red)
    let color = "#f8fafc";
    let scale = 1.0;
    if (type === "crit") {
      color = "#facc15";
      scale = 1.35;
    } else if (type === "shield") {
      color = "#38bdf8";
    } else if (type === "heal") {
      color = "#4ade80";
      scale = 1.15;
    } else if (type === "player_damage") {
      color = "#ef4444";
      scale = 1.3;
    }

    this.damageTexts.push({
      x: x + (Math.random() - 0.5) * 16,
      y: y - 10,
      vy: -55 - Math.random() * 25,
      vx: (Math.random() - 0.5) * 30,
      text: String(text),
      color,
      scale,
      alpha: 1.0,
      life: 0.75,
      maxLife: 0.75
    });
  }

  update(dt) {
    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      if (p.type === "steam" || p.type === "fire") {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const progress = 1 - (p.life / p.maxLife);
        p.currentSize = p.size + (p.maxSize - p.size) * progress;
        p.alpha = Math.max(0, 1 - progress);
      } else if (p.type === "casing") {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += p.gravity * dt;
        p.rotation += p.vRot * dt;
        if (p.y >= 520 && p.bounces > 0) {
          p.y = 520;
          p.vy = -p.vy * 0.45;
          p.vx *= 0.6;
          p.bounces--;
        }
      } else if (p.type === "spark") {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 120 * dt; // slight gravity
      } else if (p.type === "shockwave") {
        const progress = 1 - (p.life / p.maxLife);
        p.currentRadius = p.radius + (p.maxRadius - p.radius) * progress;
        p.alpha = Math.max(0, 1 - progress);
      }
    }

    // Update damage texts
    for (let i = this.damageTexts.length - 1; i >= 0; i--) {
      const t = this.damageTexts[i];
      t.life -= dt;
      if (t.life <= 0) {
        this.damageTexts.splice(i, 1);
        continue;
      }
      t.x += t.vx * dt;
      t.y += t.vy * dt;
      t.alpha = Math.min(1, t.life / (t.maxLife * 0.5));
    }
  }

  draw(ctx) {
    ctx.save();
    for (const p of this.particles) {
      if (p.type === "steam") {
        ctx.fillStyle = `rgba(220, 225, 230, ${p.alpha * 0.4})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.currentSize, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === "fire") {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.currentSize, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
      } else if (p.type === "casing") {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = "#d97706";
        ctx.fillRect(-3, -1.5, 6, 3);
        ctx.restore();
      } else if (p.type === "muzzle") {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(p.size, -p.size * 0.4);
        ctx.lineTo(p.size * 1.3, 0);
        ctx.lineTo(p.size, p.size * 0.4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else if (p.type === "spark") {
        const prog = p.life / p.maxLife;
        ctx.fillStyle = p.color;
        ctx.globalAlpha = prog;
        ctx.fillRect(p.x, p.y, p.size, p.size);
        ctx.globalAlpha = 1.0;
      } else if (p.type === "shockwave") {
        ctx.save();
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3;
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.currentRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Floating text render
    ctx.font = "bold 14px 'Courier New', monospace";
    for (const t of this.damageTexts) {
      ctx.save();
      ctx.globalAlpha = t.alpha;
      ctx.fillStyle = t.color;
      ctx.shadowColor = "#000000";
      ctx.shadowBlur = 4;
      ctx.textAlign = "center";
      ctx.fillText(t.text, t.x, t.y);
      ctx.restore();
    }

    ctx.restore();
  }
}
