import { InputManager } from './input.js';
import { ParticleSystem } from './particles.js';
import { Train } from './train.js';
import { Turret } from './turret.js';
import { CardsManager } from './cardsManager.js';
import { EnemiesManager } from './enemiesManager.js';
import { Renderer } from './renderer.js';
import { soundEngine } from '../audio.js';
import { TURRET_FRAMES, TURRET_CORES, TURRET_MODULES, CARDS_DATA } from '../data/gameData.js';

export class GameEngine {
  constructor(canvas, saveManager, uiCallbacks) {
    this.canvas = canvas;
    this.saveManager = saveManager;
    this.uiCallbacks = uiCallbacks;

    this.input = new InputManager(canvas);
    this.particles = new ParticleSystem();
    this.train = new Train();
    this.turret = new Turret(canvas);
    this.cardsManager = new CardsManager();
    this.enemiesManager = new EnemiesManager();
    this.renderer = new Renderer(canvas);

    this.state = "STATION";
    this.lastTime = performance.now();
    this.rideDuration = 140;
    this.rideTimer = 0;
    this.currentStation = 1;

    this.running = false;
  }

  init() {
    this.running = true;
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  startRide(stationLevel = 1) {
    this.currentStation = stationLevel;
    this.state = "BATTLE";
    this.rideTimer = 0;

    const save = this.saveManager.data;
    const frame = TURRET_FRAMES.find(f => f.id === save.equipment.frameId) || TURRET_FRAMES[0];
    const core = TURRET_CORES.find(c => c.id === save.equipment.coreId) || TURRET_CORES[0];
    const equippedMods = (save.equipment.moduleIds || []).map(id => TURRET_MODULES.find(m => m.id === id)).filter(Boolean);

    this.train.damageReduction = core.id === "core_aegis_furnace" ? 0.15 : 0;
    
    let bonusRegen = 0;
    let retaliatoryDmg = 0;
    for (const mod of equippedMods) {
      if (mod.effect && mod.effect.bonusRegen) bonusRegen += mod.effect.bonusRegen;
      if (mod.effect && mod.effect.shockRetaliation) retaliatoryDmg += mod.effect.shockRetaliation;
    }
    this.train.baseRegenRate = 10 + bonusRegen;
    this.train.retaliatoryDischargeDmg = retaliatoryDmg;

    this.train.reset();
    this.turret.reset();
    this.turret.computeStats(frame, core, equippedMods);

    const coreCooldownReduction = core.id === "core_pneumatic_booster" ? 2.0 : 0;
    this.cardsManager.startRide(save.deck, coreCooldownReduction);

    this.enemiesManager.reset(stationLevel);
    this.enemiesManager.rideDuration = this.rideDuration;
    this.particles.reset();
    this.input.isOffFocus = false; // Start in focused firing mode

    soundEngine.startMusic();
    soundEngine.playSteam(0.4, 0.6);

    if (this.uiCallbacks.onRideStarted) {
      this.uiCallbacks.onRideStarted();
    }
  }

  loop(currentTime) {
    const dt = Math.min(0.1, (currentTime - this.lastTime) / 1000);
    this.lastTime = currentTime;

    if (this.state === "BATTLE") {
      this.updateBattle(dt);
    }

    this.renderer.render(
      dt,
      this.state,
      this.train,
      this.turret,
      this.cardsManager,
      this.enemiesManager,
      this.particles,
      this.input
    );

    if (this.state === "BATTLE" && this.uiCallbacks.onBattleTick) {
      this.uiCallbacks.onBattleTick({
        hp: this.train.hp,
        maxHp: this.train.maxHp,
        shieldHp: this.train.shieldHp,
        regenRate: this.train.getCurrentRegenRate(),
        charge: this.cardsManager.charge,
        rideTime: this.rideTimer,
        rideDuration: this.rideDuration,
        cooldown: this.cardsManager.sharedCooldown,
        cooldownMax: this.cardsManager.sharedCooldownMax,
        hand: this.cardsManager.hand,
        activeEffects: this.cardsManager.activeEffects,
        drawPileCount: this.cardsManager.drawPile.length,
        burnedCount: this.cardsManager.burnedPile.length,
        isOffFocus: this.input.isOffFocus,
        enemiesDefeated: this.enemiesManager.totalEnemiesDefeated,
        btpEarned: this.enemiesManager.btpEarnedInRide
      });
    }

    if (this.running) {
      requestAnimationFrame(this.loop);
    }
  }

  updateBattle(dt) {
    this.rideTimer += dt;

    this.train.update(dt, this.particles);

    if (this.train.hp <= 0) {
      this.handleDefeat();
      return;
    }

    this.turret.update(dt, this.input, this.particles, this.enemiesManager);
    this.cardsManager.update(dt, this.train, this.turret);
    this.enemiesManager.update(dt, this.train, this.cardsManager, this.turret, this.particles);
    this.particles.update(dt);

    if (this.rideTimer >= this.rideDuration && this.enemiesManager.enemies.length === 0) {
      this.handleVictory();
    }
  }

  handleDefeat() {
    this.state = "DEFEAT";
    soundEngine.stopMusic();
    soundEngine.playExplosion(true);

    const enemyBtpHalved = Math.floor(this.enemiesManager.btpEarnedInRide * 0.5);
    this.saveManager.addBTP(enemyBtpHalved);
    this.saveManager.data.currentStation = 1;
    this.saveManager.data.stats.defeats++;
    this.saveManager.data.stats.enemiesDefeated += this.enemiesManager.totalEnemiesDefeated;
    this.saveManager.save();

    if (this.uiCallbacks.onDefeat) {
      this.uiCallbacks.onDefeat({
        enemiesDefeated: this.enemiesManager.totalEnemiesDefeated,
        btpEarned: enemyBtpHalved
      });
    }
  }

  handleVictory() {
    this.state = "VICTORY";
    soundEngine.stopMusic();

    const baseReward = 4000;
    const enemyBonus = Math.floor(this.enemiesManager.btpEarnedInRide * 0.10);
    const hpPenalty = Math.floor(this.train.totalHpLost * 2);
    const totalRideBTP = Math.max(500, baseReward + enemyBonus - hpPenalty) + this.enemiesManager.btpEarnedInRide;

    const packCards = this.generateCardPack();

    this.saveManager.addBTP(totalRideBTP);
    for (const cardId of packCards) {
      this.saveManager.data.inventory.cards.push(cardId);
    }
    this.saveManager.data.stats.victories++;
    this.saveManager.data.stats.totalRides++;
    this.saveManager.data.stats.enemiesDefeated += this.enemiesManager.totalEnemiesDefeated;
    this.saveManager.data.highestStation = Math.max(this.saveManager.data.highestStation, this.currentStation + 1);
    this.saveManager.save();

    if (this.uiCallbacks.onVictory) {
      this.uiCallbacks.onVictory({
        station: this.currentStation,
        baseReward,
        enemyBonus,
        hpPenalty,
        enemiesBtp: this.enemiesManager.btpEarnedInRide,
        totalBTP: totalRideBTP,
        cardPack: packCards
      });
    }
  }

  generateCardPack() {
    const pack = [];
    const count = 4;
    for (let i = 0; i < count; i++) {
      const roll = Math.random();
      let pool = CARDS_DATA.filter(c => c.rarity === "Standard");
      if (roll < 0.05) {
        pool = CARDS_DATA.filter(c => c.rarity === "Specialized");
      } else if (roll < 0.30) {
        pool = CARDS_DATA.filter(c => c.rarity === "Secondary");
      }
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      pack.push(chosen.id);
    }
    return pack;
  }

  chooseStop() {
    this.currentStation = 1;
    this.saveManager.data.currentStation = 1;
    this.saveManager.save();
    this.state = "STATION";
    if (this.uiCallbacks.onReturnToStation) {
      this.uiCallbacks.onReturnToStation();
    }
  }

  chooseContinue() {
    this.currentStation++;
    this.saveManager.data.currentStation = this.currentStation;
    this.saveManager.save();
    this.startRide(this.currentStation);
  }
}
