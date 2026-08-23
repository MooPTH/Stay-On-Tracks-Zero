import { TURRET_FRAMES, TURRET_CORES, TURRET_MODULES, CARDS_DATA, createStarterDeck } from '../data/gameData.js';
import { SaveManager } from '../data/saveManager.js';
import { soundEngine } from '../audio.js';

export class GachaSystem {
  constructor(saveManager, onClose) {
    this.saveManager = saveManager;
    this.onClose = onClose;

    this.gachaEl = document.getElementById("gacha-screen");
    this.currentBanner = "cores"; // "cores", "modules", "deck"
    this.extractedItems = [];

    this.initUI();
  }

  initUI() {
    // Banner Tabs
    document.querySelectorAll(".banner-tab-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const b = e.target.dataset.banner;
        this.selectBanner(b);
      });
    });

    // 1x Extraction (640 BTP)
    document.getElementById("btn-extract-1")?.addEventListener("click", () => {
      this.performExtraction(1, 640);
    });

    // 10x Extraction (5760 BTP)
    document.getElementById("btn-extract-10")?.addEventListener("click", () => {
      this.performExtraction(10, 5760);
    });

    // Close Gacha Modal
    document.getElementById("btn-close-gacha")?.addEventListener("click", () => {
      this.hide();
      this.onClose();
    });

    // Results Modal Confirm
    document.getElementById("btn-gacha-results-ok")?.addEventListener("click", () => {
      document.getElementById("gacha-results-modal")?.classList.add("hidden");
    });
  }

  show() {
    this.gachaEl.classList.remove("hidden");
    this.updateCurrency();
    this.selectBanner(this.currentBanner);
  }

  hide() {
    this.gachaEl.classList.add("hidden");
  }

  updateCurrency() {
    const el = document.getElementById("gacha-btp-amount");
    if (el) el.textContent = SaveManager.formatBTP(this.saveManager.data.btp);
  }

  selectBanner(bannerKey) {
    this.currentBanner = bannerKey;
    document.querySelectorAll(".banner-tab-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.banner === bannerKey);
    });

    const infoEl = document.getElementById("banner-feature-info");
    if (bannerKey === "cores") {
      infoEl.innerHTML = `
        <h3 class="banner-title">⚡ Core Crafting</h3>
        <p class="banner-desc">Supply Extraction specialized for high-voltage and heavy Turret Cores. Yields specialized cores (2%), advanced secondary cores/modules (20%), and minor components (78%).</p>
        <div class="banner-highlight">Featured: <strong>Tesla Arc Dynamo</strong> & <strong>Dreadnought Breaker</strong></div>
      `;
    } else if (bannerKey === "modules") {
      infoEl.innerHTML = `
        <h3 class="banner-title">⚙️ Module Mass-Production</h3>
        <p class="banner-desc">High-speed fabrication of tactical turret modules. Yields Major 2-slot modules (2%), Advanced 1-2 slot modules (20%), and minor utility modules (78%).</p>
        <div class="banner-highlight">Featured: <strong>Tesla Capacitor Array</strong> & <strong>Nanite Hull Splicer</strong></div>
      `;
    } else if (bannerKey === "deck") {
      infoEl.innerHTML = `
        <h3 class="banner-title">🃏 Tactical Deck Search</h3>
        <p class="banner-desc">Excavates specialized military weapon cards and rare ammunition. 2% chance for Complete 40-Card Tactical Decks or Specialized Cards, 20% Secondary Cards, 78% Standard Cards.</p>
        <div class="banner-highlight">Featured: <strong>Flak Shrapnel Shells</strong> & <strong>Boiler Emergency Purge</strong></div>
      `;
    }
  }

  performExtraction(count, cost) {
    if (!this.saveManager.spendBTP(cost)) {
      alert("Insufficient Budget Ticket Points (BTP) for this extraction!");
      return;
    }

    soundEngine.playSteam(0.4, 0.4);
    this.updateCurrency();

    const results = [];
    for (let i = 0; i < count; i++) {
      const item = this.rollSingleItem(this.currentBanner);
      results.push(item);
      this.addItemToInventory(item);
    }

    this.showResults(results);
  }

  rollSingleItem(banner) {
    const roll = Math.random() * 100; // 0 to 100%
    let rarity = "By-product";
    if (roll < 2.0) {
      rarity = "Specialized"; // 2%
    } else if (roll < 22.0) {
      rarity = "Secondary"; // 20%
    } else {
      rarity = "By-product"; // 78%
    }

    if (banner === "cores") {
      if (rarity === "Specialized") {
        const pool = TURRET_CORES.filter(c => c.rarity === "Specialized");
        const picked = pool[Math.floor(Math.random() * pool.length)];
        return { itemType: "core", ...picked, rarity: "Specialized" };
      } else if (rarity === "Secondary") {
        const pool = TURRET_CORES.filter(c => c.rarity === "Secondary");
        const picked = pool[Math.floor(Math.random() * pool.length)];
        return { itemType: "core", ...picked, rarity: "Secondary" };
      } else {
        // By-product: Minor modules
        const pool = TURRET_MODULES.filter(m => m.rarity === "By-product");
        const picked = pool[Math.floor(Math.random() * pool.length)];
        return { itemType: "module", ...picked, rarity: "By-product" };
      }
    } else if (banner === "modules") {
      if (rarity === "Specialized") {
        const pool = TURRET_MODULES.filter(m => m.rarity === "Specialized");
        const picked = pool[Math.floor(Math.random() * pool.length)];
        return { itemType: "module", ...picked, rarity: "Specialized" };
      } else if (rarity === "Secondary") {
        const pool = TURRET_MODULES.filter(m => m.rarity === "Secondary");
        const picked = pool[Math.floor(Math.random() * pool.length)];
        return { itemType: "module", ...picked, rarity: "Secondary" };
      } else {
        const pool = TURRET_MODULES.filter(m => m.rarity === "By-product");
        const picked = pool[Math.floor(Math.random() * pool.length)];
        return { itemType: "module", ...picked, rarity: "By-product" };
      }
    } else {
      // Deck Search banner
      if (rarity === "Specialized") {
        // Chance for specialized card or full 40-card tactical deck
        const isFullDeck = Math.random() < 0.25;
        if (isFullDeck) {
          return {
            itemType: "full_deck",
            id: "full_tactical_deck",
            name: "Tactical Strike Deck (40 Cards)",
            icon: "🎴",
            rarity: "Specialized",
            sellValue: 3600,
            description: "A complete pre-assembled 40-card combat deck containing advanced weapon switches and shields!"
          };
        } else {
          const pool = CARDS_DATA.filter(c => c.rarity === "Specialized");
          const picked = pool[Math.floor(Math.random() * pool.length)];
          return { itemType: "card", ...picked, rarity: "Specialized" };
        }
      } else if (rarity === "Secondary") {
        const pool = CARDS_DATA.filter(c => c.rarity === "Secondary");
        const picked = pool[Math.floor(Math.random() * pool.length)];
        return { itemType: "card", ...picked, rarity: "Secondary" };
      } else {
        const pool = CARDS_DATA.filter(c => c.rarity === "Standard");
        const picked = pool[Math.floor(Math.random() * pool.length)];
        return { itemType: "card", ...picked, rarity: "By-product" };
      }
    }
  }

  addItemToInventory(item) {
    const inv = this.saveManager.data.inventory;
    if (item.itemType === "core") {
      inv.cores.push(item.id);
    } else if (item.itemType === "module") {
      inv.modules.push(item.id);
    } else if (item.itemType === "card") {
      inv.cards.push(item.id);
    } else if (item.itemType === "full_deck") {
      const starter = createStarterDeck();
      for (const cid of starter) {
        inv.cards.push(cid);
      }
    }
    this.saveManager.save();
  }

  showResults(results) {
    const modalEl = document.getElementById("gacha-results-modal");
    const gridEl = document.getElementById("gacha-results-grid");
    if (!modalEl || !gridEl) return;

    modalEl.classList.remove("hidden");
    
    // Play sound based on highest rarity
    const hasSpecialized = results.some(r => r.rarity === "Specialized");
    const hasSecondary = results.some(r => r.rarity === "Secondary");
    soundEngine.playGachaReveal(hasSpecialized ? "Specialized" : (hasSecondary ? "Secondary" : "Standard"));

    gridEl.innerHTML = results.map((item, idx) => {
      // Selling price from GDD: Specialized: 3600, Secondary: 1200, By-product: 100
      let sellPrice = 100;
      if (item.rarity === "Specialized") sellPrice = 3600;
      if (item.rarity === "Secondary") sellPrice = 1200;

      return `
        <div class="gacha-result-card rarity-${item.rarity.toLowerCase().replace('-', '')}">
          <div class="result-icon">${item.icon || '📦'}</div>
          <div class="result-name">${item.name}</div>
          <div class="result-rarity">${item.rarity}</div>
          <div class="result-desc">${item.attribute || item.description || ''}</div>
          <button class="btn-gacha-sell" data-index="${idx}" data-price="${sellPrice}" data-type="${item.itemType}" data-id="${item.id}">
            SELL (+${sellPrice} BTP)
          </button>
        </div>
      `;
    }).join('');

    // Handle instant sell in results modal
    gridEl.querySelectorAll(".btn-gacha-sell").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const price = parseInt(e.target.dataset.price, 10);
        const type = e.target.dataset.type;
        const id = e.target.dataset.id;
        
        // Remove 1 copy from inventory
        const inv = this.saveManager.data.inventory;
        if (type === "core") {
          const idx = inv.cores.indexOf(id);
          if (idx !== -1) inv.cores.splice(idx, 1);
        } else if (type === "module") {
          const idx = inv.modules.indexOf(id);
          if (idx !== -1) inv.modules.splice(idx, 1);
        } else if (type === "card") {
          const idx = inv.cards.indexOf(id);
          if (idx !== -1) inv.cards.splice(idx, 1);
        }

        this.saveManager.addBTP(price);
        soundEngine.playCardBurn();
        this.updateCurrency();
        e.target.disabled = true;
        e.target.textContent = "SOLD!";
      });
    });
  }
}
