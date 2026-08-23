import { soundEngine } from '../audio.js';

export class Turret {
  constructor(canvas) {
    this.canvas = canvas;
    // Turret fixed anchor on train platform (right side)
    this.x = 880;
    this.y = 380;
    this.angle = Math.PI; // Pointing left by default towards incoming enemies
    this.targetAngle = Math.PI;
    this.recoilOffset = 0;
    this.fireCooldown = 0;
    this.heat = 0;

    // Computed attributes
    this.basePower = 20; // Base bullet damage before 0.5x frame multiplier
    this.calculatedPower = 10;
    this.calculatedFirerate = 6;
    this.calculatedWeight = 45;
    this.calculatedStability = 65;
    this.turnSpeed = 6; // Radians per sec

    // Active weapon modifiers
    this.bulletType = "standard"; // 'standard', 'bullet_ap', 'bullet_incendiary', 'bullet_tesla', 'bullet_flak'
    this.activeDamageMult = 1.0;
    this.activeFirerateMult = 1.0;
    this.activeCritChance = 0.05;
    this.activeCritDamage = 1.5;
    this.armorPenetration = 0;
    this.shockChance = 0;
    this.igniteChance = 0;
    this.infinitePierce = false;
    this.penetrationCount = 0;

    // Shot counter for special core attributes (e.g. Tesla Dynamo 10th shot)
    this.shotCounter = 0;
    this.adrenalinSpringStacks = 0;
    this.adrenalinSpringTimer = 0;

    this.projectiles = [];
  }

  reset() {
    this.recoilOffset = 0;
    this.fireCooldown = 0;
    this.heat = 0;
    this.bulletType = "standard";
    this.activeDamageMult = 1.0;
    this.activeFirerateMult = 1.0;
    this.activeCritChance = 0.05;
    this.activeCritDamage = 1.5;
    this.infinitePierce = false;
    this.penetrationCount = 0;
    this.shotCounter = 0;
    this.adrenalinSpringStacks = 0;
    this.adrenalinSpringTimer = 0;
    this.projectiles = [];
  }

  setTurretPosition(x, y) {
    this.x = x;
    this.y = y;
  }

  computeStats(frame, core, modules = [], permanentBuffs = {}) {
    // 1. Frame base stats
    let framePower = frame.power || 1.0;
    let frameFirerate = frame.firerate || 6.0;
    let frameWeight = frame.weight || 45;
    let frameStability = frame.stability || 65;

    // 2. Core modifiers
    let corePowerMod = core.modPower || 0;
    let coreFirerateMod = core.modFirerate || 0;
    let coreStabilityMod = core.modStability || 0;

    // 3. Module modifiers
    let modPower = 0;
    let modFirerate = 0;
    let modStability = 0;
    let modWeight = 0;
    let armorPierce = 0;
    let igniteChance = 0;

    for (const mod of modules) {
      if (!mod || !mod.effect) continue;
      if (mod.effect.power) modPower += mod.effect.power;
      if (mod.effect.firerate) modFirerate += mod.effect.firerate;
      if (mod.effect.stability) modStability += mod.effect.stability;
      if (mod.effect.weightMod) modWeight += mod.effect.weightMod;
      if (mod.effect.armorPierce) armorPierce += mod.effect.armorPierce;
      if (mod.effect.igniteChance) igniteChance += mod.effect.igniteChance;
    }

    // Calculations
    // GDD: Power is 0.5x of actual damage dealt base
    const totalPowerMult = (framePower * (1 + corePowerMod + modPower)) * (permanentBuffs.damageMult || 1.0);
    this.calculatedPower = Math.round(this.basePower * 0.5 * totalPowerMult * 10) / 10;
    
    const totalFirerate = frameFirerate * (1 + coreFirerateMod + modFirerate);
    this.calculatedFirerate = Math.max(1, totalFirerate);

    const totalWeight = Math.max(15, frameWeight + modWeight);
    this.calculatedWeight = totalWeight;

    // Weight to turn speed mapping: Weight 25 -> 9 rad/s, Weight 80 -> 2.5 rad/s
    this.turnSpeed = Math.max(2.0, (110 - totalWeight) / 10);

    const totalStability = Math.max(10, Math.min(100, frameStability + coreStabilityMod + modStability));
    this.calculatedStability = totalStability;

    this.armorPenetration = armorPierce;
    this.igniteChance = igniteChance;
  }

  update(dt, input, particles, enemiesManager) {
    // Adrenaline spring timer from clockwork core
    if (this.adrenalinSpringTimer > 0) {
      this.adrenalinSpringTimer -= dt;
      if (this.adrenalinSpringTimer <= 0) {
        this.adrenalinSpringStacks = 0;
      }
    }

    // Turret rotation physics based on Weight
    const dx = input.worldMouseX - this.x;
    const dy = input.worldMouseY - this.y;
    this.targetAngle = Math.atan2(dy, dx);

    // Smooth angle interpolation with turnSpeed
    let angleDiff = this.targetAngle - this.angle;
    // Normalize to [-PI, PI]
    while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
    while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

    const maxTurnStep = this.turnSpeed * dt;
    if (Math.abs(angleDiff) <= maxTurnStep) {
      this.angle = this.targetAngle;
    } else {
      this.angle += Math.sign(angleDiff) * maxTurnStep;
    }

    // Recoil recovery
    if (this.recoilOffset > 0) {
      this.recoilOffset = Math.max(0, this.recoilOffset - dt * 40);
    }

    // Fire cooldown
    if (this.fireCooldown > 0) {
      this.fireCooldown -= dt;
    }

    // Auto-fire when LMB held and not behind turret (in card dock)
    if (input.isFireRequested() && this.fireCooldown <= 0) {
      this.fireShot(particles);
    }

    // Update projectiles
    this.updateProjectiles(dt, particles, enemiesManager);
  }

  fireShot(particles) {
    const effectiveFirerate = this.calculatedFirerate * this.activeFirerateMult * (1 + this.adrenalinSpringStacks * 0.2);
    this.fireCooldown = 1.0 / effectiveFirerate;

    // Stability calculation: stability 90 -> 0.02 rad spread, stability 20 -> 0.16 rad spread
    const maxSpread = (100 - this.calculatedStability) * 0.002;
    const spread = (Math.random() - 0.5) * maxSpread * 2;
    const fireAngle = this.angle + spread;

    // Muzzle position
    const barrelLength = 48 - this.recoilOffset;
    const muzzleX = this.x + Math.cos(fireAngle) * barrelLength;
    const muzzleY = this.y + Math.sin(fireAngle) * barrelLength;

    // Recoil kick based on stability
    this.recoilOffset = Math.min(14, (110 - this.calculatedStability) * 0.12);

    // Muzzle flash and brass casing
    let flashColor = "#fef08a";
    if (this.bulletType === "bullet_ap") flashColor = "#38bdf8";
    if (this.bulletType === "bullet_incendiary") flashColor = "#f97316";
    if (this.bulletType === "bullet_tesla") flashColor = "#c084fc";
    if (this.bulletType === "bullet_flak") flashColor = "#facc15";

    particles.addMuzzleFlash(muzzleX, muzzleY, fireAngle, flashColor);
    particles.addCasing(this.x - Math.cos(this.angle) * 8, this.y - 12, this.angle);

    // Audio trigger
    soundEngine.playShoot(this.bulletType);

    this.shotCounter++;

    // Calculate bullet damage & critical hit
    const isCrit = Math.random() < this.activeCritChance;
    let dmg = this.calculatedPower * this.activeDamageMult;
    if (isCrit) dmg *= this.activeCritDamage;

    // Create projectile object
    const speed = 1200; // Pixels per second
    this.projectiles.push({
      x: muzzleX,
      y: muzzleY,
      vx: Math.cos(fireAngle) * speed,
      vy: Math.sin(fireAngle) * speed,
      angle: fireAngle,
      damage: dmg,
      isCrit,
      type: this.bulletType,
      penetrationsLeft: this.infinitePierce ? 99 : (this.penetrationCount + (this.bulletType === "bullet_ap" ? 1 : 0)),
      armorPierce: this.armorPenetration + (this.bulletType === "bullet_ap" ? 0.5 : 0),
      ignite: this.bulletType === "bullet_incendiary" || (Math.random() < this.igniteChance),
      isTeslaArc: this.bulletType === "bullet_tesla" || (this.shotCounter % 10 === 0),
      isFlak: this.bulletType === "bullet_flak",
      life: 1.2,
      hitEnemies: new Set()
    });
  }

  updateProjectiles(dt, particles, enemiesManager) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;
      if (p.life <= 0 || p.x < -50 || p.x > this.canvas.width + 50 || p.y < -50 || p.y > this.canvas.height + 50) {
        this.projectiles.splice(i, 1);
        continue;
      }

      const prevX = p.x;
      const prevY = p.y;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      // Bullet collision check with enemies
      const hit = enemiesManager.checkBulletHit(p, prevX, prevY, particles);
      if (hit) {
        if (p.penetrationsLeft > 0) {
          p.penetrationsLeft--;
        } else {
          this.projectiles.splice(i, 1);
          continue;
        }
      }
    }
  }

  onEnemyKilled() {
    this.adrenalinSpringStacks = Math.min(3, this.adrenalinSpringStacks + 1);
    this.adrenalinSpringTimer = 2.5;
  }
}
