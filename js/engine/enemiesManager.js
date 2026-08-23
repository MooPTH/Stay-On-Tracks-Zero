import { ENEMY_TYPES } from '../data/gameData.js';
import { soundEngine } from '../audio.js';

export class Enemy {
  constructor(typeKey, x, y, levelMultiplier = 1.0) {
    const proto = ENEMY_TYPES[typeKey] || ENEMY_TYPES.steam_crawler;
    this.typeKey = typeKey;
    this.name = proto.name;
    this.tier = proto.tier;
    this.maxHp = Math.round(proto.maxHp * levelMultiplier);
    this.hp = this.maxHp;
    this.speed = proto.speed * (0.94 + Math.random() * 0.12);
    this.btp = proto.btp;
    this.chargeYield = proto.chargeYield;
    this.size = proto.size;
    this.color = proto.color;
    this.flying = proto.flying;
    this.hasShield = !!proto.hasShield;
    this.shieldHp = this.hasShield ? Math.round(this.maxHp * 0.45) : 0;
    this.boss = !!proto.boss;

    // Position
    this.x = x;
    this.y = y;
    this.baseY = y;
    this.targetTrainX = 850; // Train defense line

    // Status effects
    this.burnDuration = 0;
    this.burnDps = 0;
    this.burnTimer = 0;
    this.slowDuration = 0;
    this.animTime = Math.random() * 10;
  }

  takeDamage(amount, ignoreShield = false, isCrit = false) {
    let actualDmg = amount;
    if (this.shieldHp > 0 && !ignoreShield) {
      if (this.shieldHp >= actualDmg) {
        this.shieldHp -= actualDmg;
        return { killed: false, dmgDone: actualDmg, shieldHit: true };
      } else {
        actualDmg -= this.shieldHp;
        this.shieldHp = 0;
      }
    }

    this.hp -= actualDmg;
    return { killed: this.hp <= 0, dmgDone: actualDmg, shieldHit: false };
  }

  applyBurn(dps, duration) {
    this.burnDps = Math.max(this.burnDps, dps);
    this.burnDuration = Math.max(this.burnDuration, duration);
  }

  update(dt, particles) {
    this.animTime += dt;

    if (this.burnDuration > 0) {
      this.burnDuration -= dt;
      this.burnTimer += dt;
      if (this.burnTimer >= 0.25) {
        this.burnTimer = 0;
        const tickDmg = this.burnDps * 0.25;
        this.hp -= tickDmg;
        particles.addDamageText(this.x, this.y - 10, Math.round(tickDmg), "normal");
        particles.addSparks(this.x, this.y, 2, "#f97316", 0.5);
      }
    }

    let currentSpeed = this.speed;
    if (this.slowDuration > 0) {
      this.slowDuration -= dt;
      currentSpeed *= 0.6;
    }

    this.x += currentSpeed * dt;

    if (this.flying) {
      this.y = this.baseY + Math.sin(this.animTime * 2.0) * 16;
    } else {
      this.y = this.baseY + Math.abs(Math.sin(this.animTime * 4.5)) * -4;
    }
  }
}

export class EnemiesManager {
  constructor() {
    this.enemies = [];
    this.totalEnemiesDefeated = 0;
    this.btpEarnedInRide = 0;
    this.spawnTimer = 0;
    this.waveTime = 0;
    this.stationLevel = 1;
    this.rideDuration = 140; // 2m 20s
    this.bossSpawned = false;
    this.finalSurgeTriggered = false;
  }

  reset(stationLevel = 1) {
    this.enemies = [];
    this.totalEnemiesDefeated = 0;
    this.btpEarnedInRide = 0;
    this.spawnTimer = 1.5;
    this.waveTime = 0;
    this.stationLevel = stationLevel;
    this.bossSpawned = false;
    this.finalSurgeTriggered = false;
  }

  update(dt, train, cardsManager, turret, particles) {
    this.waveTime += dt;

    if (turret.activeScreenNukeDmg) {
      const nuke = turret.activeScreenNukeDmg;
      turret.activeScreenNukeDmg = 0;
      for (const e of this.enemies) {
        e.takeDamage(nuke, true, true);
        particles.addSparks(e.x, e.y, 10, "#fbbf24", 1.2);
      }
    }

    // Dynamic wave timer: Spawns accelerate as timer nears end!
    // Progress: 0.0 at start -> 1.0 near finish
    const timeProgress = Math.min(1.0, this.waveTime / this.rideDuration);

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.waveTime < this.rideDuration - 6) {
      this.spawnSquadGroup(timeProgress);

      // Slower pace early on (4.5s), scaling down to intense rapid waves (1.2s - 1.8s) near end of ride
      // Station level further accelerates spawning frequency
      const stationPaceBonus = (this.stationLevel - 1) * 0.25;
      const baseInterval = 4.8 - (timeProgress * 3.2) - stationPaceBonus;
      this.spawnTimer = Math.max(1.1, baseInterval);
    }

    // Boss spawn at 65% ride duration
    if (!this.bossSpawned && this.waveTime >= this.rideDuration * 0.65) {
      this.bossSpawned = true;
      this.spawnBoss();
    }

    // Final wave surge at 88% ride duration
    if (!this.finalSurgeTriggered && this.waveTime >= this.rideDuration * 0.88) {
      this.finalSurgeTriggered = true;
      this.spawnFinalSurge();
    }

    // Update enemies
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      enemy.update(dt, particles);

      if (enemy.hp <= 0) {
        this.killEnemy(enemy, i, cardsManager, turret, particles);
        continue;
      }

      if (enemy.x >= enemy.targetTrainX) {
        const dmg = Math.max(1, Math.round(enemy.hp));
        particles.addExplosion(enemy.x, enemy.y, enemy.size * 1.4, enemy.boss);
        particles.addDamageText(enemy.targetTrainX + 20, 360, `-${dmg}`, "player_damage");
        soundEngine.playExplosion(enemy.boss);

        train.takeDamage(dmg, enemy);
        this.enemies.splice(i, 1);
      }
    }
  }

  // Spawns enemies in distinct squad formations
  spawnSquadGroup(timeProgress) {
    // Station scaling: higher stations make enemies stronger and spawn larger groups
    const stationHpScale = 1.0 + (this.stationLevel - 1) * 0.35; // +35% HP per station
    const squadTypes = ["crawler_swarm", "drone_squadron", "armored_vanguard", "mixed_assault", "beetle_platoon"];
    
    // Choose squad type based on time progress and station level
    let pick = squadTypes[Math.floor(Math.random() * squadTypes.length)];
    if (this.stationLevel >= 2 && Math.random() < 0.4) {
      pick = "armored_vanguard";
    }

    const groundY = 410;
    const airY = 210;

    // Squad size scaling: larger squads as time nears end and in higher stations
    const countBonus = Math.floor(timeProgress * 3) + Math.floor((this.stationLevel - 1) * 1.5);

    if (pick === "crawler_swarm") {
      // Swarm of 3 to 6 crawlers skittering in a cluster
      const count = 3 + Math.floor(Math.random() * 3) + countBonus;
      for (let i = 0; i < count; i++) {
        const startX = -60 - (i * 35) - (Math.random() * 25);
        const startY = groundY + (Math.random() - 0.5) * 35;
        this.enemies.push(new Enemy("steam_crawler", startX, startY, stationHpScale));
      }
    } else if (pick === "drone_squadron") {
      // V-formation or staggered line of 3 to 5 aerial drones
      const count = 3 + Math.floor(Math.random() * 2) + Math.min(2, countBonus);
      for (let i = 0; i < count; i++) {
        const startX = -70 - (i * 45);
        const startY = airY + ((i % 2 === 0 ? 1 : -1) * (i * 22));
        this.enemies.push(new Enemy("scout_drone", startX, startY, stationHpScale));
      }
    } else if (pick === "armored_vanguard") {
      // 1-2 Armored Stalkers / Mortars in front with crawler escort
      const heavyCount = 1 + (this.stationLevel >= 3 || timeProgress > 0.6 ? 1 : 0);
      for (let h = 0; h < heavyCount; h++) {
        const heavyType = (Math.random() < 0.5) ? "iron_stalker" : "mortar_automaton";
        this.enemies.push(new Enemy(heavyType, -70 - h * 60, groundY + (h * 15), stationHpScale * 1.1));
      }
      // Escort crawlers
      const escortCount = 2 + countBonus;
      for (let i = 0; i < escortCount; i++) {
        this.enemies.push(new Enemy("steam_crawler", -140 - (i * 30), groundY + (Math.random() - 0.5) * 30, stationHpScale));
      }
    } else if (pick === "beetle_platoon") {
      // Heavily armored beetles in tight formation
      const count = 2 + Math.floor(Math.random() * 2) + countBonus;
      for (let i = 0; i < count; i++) {
        this.enemies.push(new Enemy("rust_beetle", -60 - (i * 40), groundY + (i * 8), stationHpScale));
      }
    } else {
      // Mixed Assault: Air harrier + ground stalkers + crawlers
      this.enemies.push(new Enemy("rocket_harrier", -70, airY + (Math.random() - 0.5) * 30, stationHpScale));
      this.enemies.push(new Enemy("iron_stalker", -90, groundY, stationHpScale));
      const count = 2 + countBonus;
      for (let i = 0; i < count; i++) {
        this.enemies.push(new Enemy("steam_crawler", -150 - (i * 30), groundY + (Math.random() - 0.5) * 25, stationHpScale));
      }
    }
  }

  spawnBoss() {
    const bossType = (this.stationLevel % 2 === 0) ? "sky_leviathan" : "dreadnought_colossus";
    const proto = ENEMY_TYPES[bossType];
    const y = proto.flying ? 210 : 390;
    const stationHpScale = 1.0 + (this.stationLevel - 1) * 0.4;
    this.enemies.push(new Enemy(bossType, -100, y, stationHpScale));
    
    // Boss escort squad
    for (let i = 0; i < 3; i++) {
      this.enemies.push(new Enemy("scout_drone", -160 - i * 40, 160 + i * 35, stationHpScale));
    }

    soundEngine.playSteam(0.6, 1.2);
  }

  spawnFinalSurge() {
    // Climax wave near the end of the ride
    const stationHpScale = 1.0 + (this.stationLevel - 1) * 0.4;
    soundEngine.playSteam(0.5, 0.8);

    // Air assault
    for (let i = 0; i < 4; i++) {
      this.enemies.push(new Enemy("rocket_harrier", -80 - i * 50, 170 + (i % 2) * 50, stationHpScale));
    }
    // Ground battalion
    for (let i = 0; i < 5; i++) {
      this.enemies.push(new Enemy("steam_crawler", -100 - i * 35, 400 + (Math.random() - 0.5) * 30, stationHpScale));
    }
    this.enemies.push(new Enemy("iron_stalker", -280, 410, stationHpScale));
  }

  killEnemy(enemy, index, cardsManager, turret, particles) {
    this.enemies.splice(index, 1);
    this.totalEnemiesDefeated++;
    this.btpEarnedInRide += enemy.btp;

    cardsManager.addCharge(enemy.chargeYield);
    turret.onEnemyKilled();

    particles.addExplosion(enemy.x, enemy.y, enemy.size, enemy.boss);
    particles.addDamageText(enemy.x, enemy.y - 20, `+${enemy.btp} BTP`, "crit");
    soundEngine.playExplosion(enemy.boss);
  }

  checkBulletHit(bullet, prevX, prevY, particles) {
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (bullet.hitEnemies.has(e)) continue;

      const dx = bullet.x - e.x;
      const dy = bullet.y - e.y;
      const dist = Math.hypot(dx, dy);

      if (dist < e.size + 10) {
        bullet.hitEnemies.add(e);

        const res = e.takeDamage(bullet.damage, bullet.armorPierce > 0, bullet.isCrit);
        const dmgText = Math.round(res.dmgDone);
        particles.addDamageText(e.x, e.y - 12, dmgText, bullet.isCrit ? "crit" : (res.shieldHit ? "shield" : "normal"));
        particles.addSparks(bullet.x, bullet.y, 6, bullet.isCrit ? "#facc15" : "#f59e0b");
        soundEngine.playHit();

        if (bullet.ignite) {
          e.applyBurn(40, 3.0);
        }

        if (bullet.isTeslaArc) {
          this.triggerTeslaArc(e, bullet.damage * 0.7, particles);
        }

        if (bullet.isFlak) {
          this.triggerFlakBurst(bullet.x, bullet.y, particles);
        }

        return true;
      }
    }
    return false;
  }

  triggerTeslaArc(originEnemy, damage, particles) {
    let chained = 0;
    for (const e of this.enemies) {
      if (e === originEnemy || chained >= 3) continue;
      const d = Math.hypot(e.x - originEnemy.x, e.y - originEnemy.y);
      if (d < 180) {
        e.takeDamage(damage, true);
        particles.addDamageText(e.x, e.y - 12, Math.round(damage), "shield");
        particles.addSparks(e.x, e.y, 8, "#a855f7");
        chained++;
      }
    }
  }

  triggerFlakBurst(x, y, particles) {
    particles.addExplosion(x, y, 40);
    for (const e of this.enemies) {
      const d = Math.hypot(e.x - x, e.y - y);
      if (d < 90) {
        e.takeDamage(35, false);
        particles.addDamageText(e.x, e.y, "35", "crit");
      }
    }
  }
}
