export class Train {
  constructor() {
    this.maxHp = 1000;
    this.hp = 1000;
    this.shieldHp = 0;
    this.maxShieldHp = 0;
    this.shieldTimer = 0;

    this.timeSinceLastDamage = 0;
    this.baseRegenRate = 10; // 10 hp/s
    this.maxRegenRate = 50;  // 50 hp/s when no damage taken
    this.outOfCombatThreshold = 4.0; // 4 seconds without damage

    this.totalHpLost = 0; // For score / ride reward calculation (hp lost * 2 penalty)
    this.damageFlashTimer = 0;
    this.retaliatoryDischargeDmg = 0; // From module
    this.damageReduction = 0; // From core/module
  }

  reset() {
    this.hp = this.maxHp;
    this.shieldHp = 0;
    this.maxShieldHp = 0;
    this.shieldTimer = 0;
    this.timeSinceLastDamage = 999;
    this.totalHpLost = 0;
    this.damageFlashTimer = 0;
  }

  applyShield(amount, duration) {
    this.shieldHp = amount;
    this.maxShieldHp = amount;
    this.shieldTimer = duration;
  }

  heal(amount) {
    const oldHp = this.hp;
    this.hp = Math.min(this.maxHp, this.hp + amount);
    return this.hp - oldHp;
  }

  takeDamage(amount, sourceEnemy = null) {
    if (this.damageReduction > 0) {
      amount = amount * (1 - this.damageReduction);
    }
    amount = Math.round(amount);

    this.timeSinceLastDamage = 0;
    this.damageFlashTimer = 0.2;

    let damageRemaining = amount;

    // Shield absorption first
    if (this.shieldHp > 0) {
      if (this.shieldHp >= damageRemaining) {
        this.shieldHp -= damageRemaining;
        damageRemaining = 0;
      } else {
        damageRemaining -= this.shieldHp;
        this.shieldHp = 0;
      }
    }

    if (damageRemaining > 0) {
      this.hp -= damageRemaining;
      this.totalHpLost += damageRemaining;
    }

    // Retaliatory discharge module trigger
    if (this.retaliatoryDischargeDmg > 0 && sourceEnemy) {
      sourceEnemy.takeDamage(this.retaliatoryDischargeDmg, true);
    }

    return this.hp <= 0;
  }

  update(dt, particles) {
    this.timeSinceLastDamage += dt;
    if (this.damageFlashTimer > 0) {
      this.damageFlashTimer -= dt;
    }

    // Shield timer
    if (this.shieldTimer > 0) {
      this.shieldTimer -= dt;
      if (this.shieldTimer <= 0) {
        this.shieldHp = 0;
      }
    }

    // Natural regeneration
    if (this.hp > 0 && this.hp < this.maxHp) {
      const isOutOfCombat = this.timeSinceLastDamage >= this.outOfCombatThreshold;
      const currentRate = isOutOfCombat ? this.maxRegenRate : this.baseRegenRate;
      this.hp = Math.min(this.maxHp, this.hp + currentRate * dt);
    }
  }

  getCurrentRegenRate() {
    if (this.hp >= this.maxHp) return 0;
    return this.timeSinceLastDamage >= this.outOfCombatThreshold ? this.maxRegenRate : this.baseRegenRate;
  }
}
