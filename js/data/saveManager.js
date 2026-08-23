import { TURRET_FRAMES, TURRET_CORES, TURRET_MODULES, CARDS_DATA, createStarterDeck } from './gameData.js';

const SAVE_KEY = "stay_on_tracks_zero_save_v1";

export class SaveManager {
  constructor() {
    this.data = this.load() || this.createDefaultSave();
  }

  createDefaultSave() {
    return {
      version: 1,
      createdAt: Date.now(),
      btp: 1200, // Starter budget ticket points
      currentStation: 1,
      highestStation: 1,
      stats: {
        totalRides: 0,
        victories: 0,
        defeats: 0,
        enemiesDefeated: 0,
        cardsPlayed: 0,
        cardsBurned: 0,
        btpEarnedTotal: 0
      },
      equipment: {
        frameId: "frame_classic",
        coreId: "core_steam_charge",
        moduleIds: ["mod_copper_rifling", "mod_quick_feeder"] // starter minor modules
      },
      deck: createStarterDeck(), // 40 cards array of card IDs
      inventory: {
        frames: ["frame_classic"],
        cores: ["core_steam_charge"],
        modules: ["mod_copper_rifling", "mod_quick_feeder", "mod_brass_counterweight"],
        cards: createStarterDeck() // Initial card collection
      },
      settings: {
        masterVolume: 0.8,
        sfxVolume: 0.8,
        musicVolume: 0.6,
        screenShake: true,
        damageNumbers: true,
        particles: true
      }
    };
  }

  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed;
    } catch (e) {
      console.error("Failed to load save file:", e);
      return null;
    }
  }

  save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.error("Failed to persist save:", e);
    }
  }

  deleteSave() {
    localStorage.removeItem(SAVE_KEY);
    this.data = this.createDefaultSave();
    this.save();
  }

  exportSaveJSON() {
    return JSON.stringify(this.data, null, 2);
  }

  importSaveJSON(jsonStr) {
    try {
      const parsed = JSON.parse(jsonStr);
      if (parsed && parsed.equipment && parsed.deck && parsed.inventory) {
        this.data = parsed;
        this.save();
        return true;
      }
    } catch (e) {
      console.error("Failed import:", e);
    }
    return false;
  }

  // Format BTP helper: "simplified into thousands(k) when amount exceed 4 digits"
  static formatBTP(amount) {
    if (amount >= 10000) {
      const inK = amount / 1000;
      return (inK >= 100 ? inK.toFixed(0) : inK.toFixed(1)) + "k";
    }
    return Math.floor(amount).toLocaleString();
  }

  addBTP(amount) {
    this.data.btp = Math.max(0, this.data.btp + amount);
    if (amount > 0) {
      this.data.stats.btpEarnedTotal += amount;
    }
    this.save();
    return this.data.btp;
  }

  spendBTP(amount) {
    if (this.data.btp >= amount) {
      this.data.btp -= amount;
      this.save();
      return true;
    }
    return false;
  }
}
