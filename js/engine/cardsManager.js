import { CARDS_DATA } from '../data/gameData.js';
import { soundEngine } from '../audio.js';

export class CardsManager {
  constructor() {
    this.deckList = []; // Array of card IDs
    this.drawPile = [];
    this.hand = []; // Array of card objects currently in hand (max 6)
    this.burnedPile = []; // Burned cards for current run

    this.charge = 0; // 0 to 100%
    this.sharedCooldown = 0; // 10s cooldown after playing a card
    this.sharedCooldownMax = 10.0;

    // Active active timed card effects
    this.activeEffects = []; // { id, name, type, duration, maxDuration, effect }
    this.permanentModifiers = {
      damageMult: 1.0,
      stagger: 1.0
    };

    this.cardsPlayedCount = 0;
    this.cardsBurnedCount = 0;
  }

  getCardData(cardId) {
    return CARDS_DATA.find(c => c.id === cardId) || null;
  }

  startRide(deckArray, coreCooldownReduction = 0) {
    this.deckList = [...deckArray];
    this.drawPile = [...deckArray];
    this.shuffle(this.drawPile);
    this.hand = [];
    this.burnedPile = [];
    this.charge = 0;
    this.sharedCooldown = 0;
    this.sharedCooldownMax = Math.max(5.0, 10.0 - coreCooldownReduction);
    this.activeEffects = [];
    this.permanentModifiers = { damageMult: 1.0, stagger: 1.0 };
    this.cardsPlayedCount = 0;
    this.cardsBurnedCount = 0;

    // Draw initial 4 cards as specified in GDD
    for (let i = 0; i < 4; i++) {
      this.drawCard();
    }
  }

  shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }

  drawCard() {
    if (this.hand.length >= 6) {
      return false; // Hand limit of 6 reached
    }

    if (this.drawPile.length === 0) {
      return false; // No more cards in deck
    }

    const cardId = this.drawPile.pop();
    const cardData = this.getCardData(cardId);
    if (!cardData) return false;

    // Instance of card in hand
    const cardInstance = {
      uid: "card_" + Math.random().toString(36).substr(2, 9),
      id: cardData.id,
      name: cardData.name,
      type: cardData.type,
      category: cardData.category,
      rarity: cardData.rarity,
      description: cardData.description,
      icon: cardData.icon,
      duration: cardData.duration,
      permanent: cardData.permanent,
      effect: cardData.effect,
      passive: cardData.passive
    };

    this.hand.push(cardInstance);
    soundEngine.playCardDraw();
    return true;
  }

  addCharge(percent) {
    this.charge += percent;
    while (this.charge >= 100) {
      this.charge -= 100;
      if (this.hand.length < 6) {
        this.drawCard();
      }
    }
  }

  playCard(handIndex, train, turret, particles) {
    if (this.sharedCooldown > 0) return false;
    if (handIndex < 0 || handIndex >= this.hand.length) return false;

    const card = this.hand[handIndex];
    if (!card) return false;

    // Remove from hand and add to burned pile
    this.hand.splice(handIndex, 1);
    this.burnedPile.push(card);
    this.cardsPlayedCount++;

    // Trigger card effects
    this.applyCardEffect(card, train, turret, particles);

    // Put remaining cards on 10s cooldown
    this.sharedCooldown = this.sharedCooldownMax;

    soundEngine.playCardPlay();
    return true;
  }

  burnCardDeliberately(handIndex) {
    if (handIndex < 0 || handIndex >= this.hand.length) return false;
    const card = this.hand[handIndex];
    this.hand.splice(handIndex, 1);
    this.burnedPile.push(card);
    this.cardsBurnedCount++;

    // Gain 50% charge as specified in GDD
    this.addCharge(50);
    soundEngine.playCardBurn();
    return true;
  }

  applyCardEffect(card, train, turret, particles) {
    const eff = card.effect;
    if (!eff) return;

    if (eff.type === "heal_instant") {
      const healed = train.heal(eff.amount);
      particles.addDamageText(train.x || 880, 360, `+${healed} HP`, "heal");
    } else if (eff.type === "shield_absorb") {
      train.applyShield(eff.shieldHp, eff.duration);
      particles.addDamageText(train.x || 880, 340, `SHIELD +${eff.shieldHp}`, "shield");
    } else if (eff.type === "screen_wipe_heal") {
      train.heal(eff.heal);
      particles.addDamageText(train.x || 880, 360, `+${eff.heal} HP`, "heal");
      particles.addExplosion(500, 300, 200, true);
      // Screen wipe blast signal
      if (turret.activeScreenNukeDmg) turret.activeScreenNukeDmg = eff.damage;
    } else if (eff.type === "perm_damage") {
      this.permanentModifiers.damageMult *= eff.damageMult;
      particles.addDamageText(turret.x, turret.y - 40, "PERM POWER UP!", "crit");
    } else {
      // Timed effects (bullet switches, firerate buffs, crit buffs, nanite regen)
      // Check if same type is already active to refresh or replace
      this.activeEffects = this.activeEffects.filter(e => e.effect.type !== eff.type);
      this.activeEffects.push({
        id: card.id,
        name: card.name,
        icon: card.icon,
        type: card.type,
        category: card.category,
        duration: card.duration,
        maxDuration: card.duration,
        effect: eff
      });

      particles.addDamageText(turret.x, turret.y - 40, `${card.name}!`, "crit");
    }
  }

  update(dt, train, turret) {
    // Shared cooldown countdown
    if (this.sharedCooldown > 0) {
      this.sharedCooldown = Math.max(0, this.sharedCooldown - dt);
    }

    // Reset temporary turret overrides to defaults
    let activeBulletType = "standard";
    let dmgMult = 1.0 * this.permanentModifiers.damageMult;
    let fireMult = 1.0;
    let critChance = 0.05;
    let critDamage = 1.5;
    let infinitePierce = false;
    let stabilityBonus = 0;

    // Apply passives from cards in hand
    for (const card of this.hand) {
      if (card.passive) {
        if (card.passive.firerate) fireMult += card.passive.firerate;
        if (card.passive.power) dmgMult += card.passive.power;
        if (card.passive.critChance) critChance += card.passive.critChance;
        if (card.passive.stability) stabilityBonus += card.passive.stability;
      }
    }

    // Process active timed effects
    for (let i = this.activeEffects.length - 1; i >= 0; i--) {
      const act = this.activeEffects[i];
      act.duration -= dt;

      const eff = act.effect;
      if (eff.type.startsWith("bullet_")) {
        activeBulletType = eff.type;
        if (eff.damageMult) dmgMult *= eff.damageMult;
      } else if (eff.type === "buff_firerate") {
        fireMult *= eff.firerateMult;
      } else if (eff.type === "buff_stability") {
        stabilityBonus += eff.stabilityBonus;
      } else if (eff.type === "buff_crit") {
        critChance += eff.critChance;
        critDamage *= eff.critDamageMult;
      } else if (eff.type === "buff_supercharge") {
        dmgMult *= eff.powerMult;
        fireMult *= eff.firerateMult;
        infinitePierce = true;
      } else if (eff.type === "heal_regen") {
        train.heal(eff.rate * dt);
      }

      if (act.duration <= 0) {
        this.activeEffects.splice(i, 1);
      }
    }

    // Apply values to turret
    turret.bulletType = activeBulletType;
    turret.activeDamageMult = dmgMult;
    turret.activeFirerateMult = fireMult;
    turret.activeCritChance = critChance;
    turret.activeCritDamage = critDamage;
    turret.infinitePierce = infinitePierce;
  }
}
