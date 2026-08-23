import { TURRET_FRAMES, TURRET_CORES, TURRET_MODULES, CARDS_DATA } from '../data/gameData.js';
import { SaveManager } from '../data/saveManager.js';
import { soundEngine } from '../audio.js';

export class StationHub {
  constructor(saveManager, onStartRide, onOpenGacha) {
    this.saveManager = saveManager;
    this.onStartRide = onStartRide;
    this.onOpenGacha = onOpenGacha;

    this.hubEl = document.getElementById("station-hub");
    this.currentTab = "workshop"; // "workshop", "deckbuilder", "inventory"

    this.initUI();
  }

  initUI() {
    // Navigation Tabs
    document.querySelectorAll(".hub-tab-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const tab = e.target.dataset.tab;
        this.switchTab(tab);
      });
    });

    // Start Ride Button
    document.getElementById("btn-depart-ride")?.addEventListener("click", () => {
      // Validate deck
      if (this.saveManager.data.deck.length === 0) {
        alert("Your deck is empty! Please add cards in the Deck Builder before departing.");
        return;
      }
      this.hide();
      this.onStartRide(this.saveManager.data.currentStation);
    });

    // Open Gacha Button
    document.getElementById("btn-open-gacha")?.addEventListener("click", () => {
      this.onOpenGacha();
    });

    // Title / Main Menu Return
    document.getElementById("btn-hub-title")?.addEventListener("click", () => {
      window.location.reload();
    });
  }

  show() {
    this.hubEl.classList.remove("hidden");
    this.updateCurrencyDisplay();
    this.refreshStationHeader();
    this.switchTab(this.currentTab);
  }

  hide() {
    this.hubEl.classList.add("hidden");
  }

  updateCurrencyDisplay() {
    const btpEls = document.querySelectorAll(".btp-display-amount");
    const formatted = SaveManager.formatBTP(this.saveManager.data.btp);
    btpEls.forEach(el => el.textContent = formatted);
  }

  refreshStationHeader() {
    const stEl = document.getElementById("station-indicator-title");
    if (stEl) {
      stEl.textContent = `Station ${this.saveManager.data.currentStation}: Sector Outpost`;
    }
  }

  switchTab(tabName) {
    this.currentTab = tabName;
    document.querySelectorAll(".hub-tab-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.tab === tabName);
    });

    document.querySelectorAll(".hub-tab-content").forEach(panel => {
      panel.classList.toggle("hidden", panel.id !== `tab-${tabName}`);
    });

    if (tabName === "workshop") {
      this.renderWorkshop();
    } else if (tabName === "deckbuilder") {
      this.renderDeckBuilder();
    } else if (tabName === "inventory") {
      this.renderInventory();
    }
  }

  // --- Workshop (Frame, Core, Modules) ---
  renderWorkshop() {
    const save = this.saveManager.data;
    const currentFrame = TURRET_FRAMES.find(f => f.id === save.equipment.frameId) || TURRET_FRAMES[0];
    const currentCore = TURRET_CORES.find(c => c.id === save.equipment.coreId) || TURRET_CORES[0];
    const equippedModuleIds = save.equipment.moduleIds || [];
    const equippedMods = equippedModuleIds.map(id => TURRET_MODULES.find(m => m.id === id)).filter(Boolean);

    // Calculate total module slots used
    const totalSlotsUsed = equippedMods.reduce((sum, m) => sum + (m.slotSize || 1), 0);
    const maxSlots = currentCore.moduleCapacity || 4;

    // Render Equipped Overview Telemetry
    const telemetryEl = document.getElementById("workshop-telemetry");
    if (telemetryEl) {
      // Calculate composite stats
      let powerMult = currentFrame.power * (1 + (currentCore.modPower || 0));
      let fireRate = currentFrame.firerate * (1 + (currentCore.modFirerate || 0));
      let weight = currentFrame.weight;
      let stability = Math.min(100, Math.max(10, currentFrame.stability + (currentCore.modStability || 0)));

      for (const m of equippedMods) {
        if (m.effect?.power) powerMult += m.effect.power;
        if (m.effect?.firerate) fireRate *= (1 + m.effect.firerate);
        if (m.effect?.stability) stability += m.effect.stability;
        if (m.effect?.weightMod) weight += m.effect.weightMod;
      }

      telemetryEl.innerHTML = `
        <div class="stat-gauge"><span class="stat-lbl">Damage/Shot:</span> <span class="stat-val">${(10 * powerMult).toFixed(1)}</span></div>
        <div class="stat-gauge"><span class="stat-lbl">Fire Rate:</span> <span class="stat-val">${fireRate.toFixed(1)}/s</span></div>
        <div class="stat-gauge"><span class="stat-lbl">Weight (Turn Speed):</span> <span class="stat-val">${weight}</span></div>
        <div class="stat-gauge"><span class="stat-lbl">Stability (Recoil):</span> <span class="stat-val">${Math.round(stability)}</span></div>
        <div class="stat-gauge"><span class="stat-lbl">Module Slots:</span> <span class="stat-val ${totalSlotsUsed > maxSlots ? 'text-red' : ''}">${totalSlotsUsed} / ${maxSlots}</span></div>
      `;
    }

    // 1. Render Frames Selection
    const framesListEl = document.getElementById("workshop-frames-list");
    if (framesListEl) {
      const ownedFrames = TURRET_FRAMES.filter(f => save.inventory.frames.includes(f.id));
      framesListEl.innerHTML = ownedFrames.map(f => `
        <div class="gear-card ${f.id === save.equipment.frameId ? 'equipped' : ''}" data-frame-id="${f.id}">
          <div class="gear-card-header">
            <span class="gear-icon">${f.icon}</span>
            <span class="gear-name">${f.name}</span>
            <span class="gear-badge rarity-${f.rarity.toLowerCase()}">${f.rarity}</span>
          </div>
          <div class="gear-stats">
            <div>Power: x${f.power.toFixed(2)} | Firerate: ${f.firerate}/s</div>
            <div>Weight: ${f.weight} | Stability: ${f.stability}</div>
          </div>
          <div class="gear-desc">${f.description}</div>
          <button class="btn-gear-action btn-equip-frame" data-id="${f.id}">
            ${f.id === save.equipment.frameId ? 'EQUIPPED' : 'EQUIP'}
          </button>
        </div>
      `).join('');

      framesListEl.querySelectorAll(".btn-equip-frame").forEach(btn => {
        btn.addEventListener("click", (e) => {
          const id = e.target.dataset.id;
          save.equipment.frameId = id;
          this.saveManager.save();
          soundEngine.playSteam(0.2, 0.2);
          this.renderWorkshop();
        });
      });
    }

    // 2. Render Cores Selection
    const coresListEl = document.getElementById("workshop-cores-list");
    if (coresListEl) {
      const ownedCores = TURRET_CORES.filter(c => save.inventory.cores.includes(c.id));
      coresListEl.innerHTML = ownedCores.map(c => `
        <div class="gear-card ${c.id === save.equipment.coreId ? 'equipped' : ''}" data-core-id="${c.id}">
          <div class="gear-card-header">
            <span class="gear-icon">${c.icon}</span>
            <span class="gear-name">${c.name}</span>
            <span class="gear-badge rarity-${c.rarity.toLowerCase()}">${c.rarity}</span>
          </div>
          <div class="gear-stats">
            <div>Mod Power: ${c.modPower >= 0 ? '+' : ''}${Math.round(c.modPower * 100)}% | Mod Firerate: ${c.modFirerate >= 0 ? '+' : ''}${Math.round(c.modFirerate * 100)}%</div>
            <div>Stability: ${c.modStability >= 0 ? '+' : ''}${c.modStability} | Slots: ${c.moduleCapacity}</div>
          </div>
          <div class="gear-desc"><span class="attribute-highlight">${c.attribute}</span></div>
          <button class="btn-gear-action btn-equip-core" data-id="${c.id}">
            ${c.id === save.equipment.coreId ? 'EQUIPPED' : 'EQUIP'}
          </button>
        </div>
      `).join('');

      coresListEl.querySelectorAll(".btn-equip-core").forEach(btn => {
        btn.addEventListener("click", (e) => {
          const id = e.target.dataset.id;
          save.equipment.coreId = id;
          // Trim modules if exceeding new capacity
          const newCore = TURRET_CORES.find(c => c.id === id);
          let used = 0;
          const trimmed = [];
          for (const mid of save.equipment.moduleIds) {
            const m = TURRET_MODULES.find(mod => mod.id === mid);
            const sz = m?.slotSize || 1;
            if (used + sz <= (newCore?.moduleCapacity || 4)) {
              trimmed.push(mid);
              used += sz;
            }
          }
          save.equipment.moduleIds = trimmed;
          this.saveManager.save();
          soundEngine.playSteam(0.2, 0.2);
          this.renderWorkshop();
        });
      });
    }

    // 3. Render Modules Selection
    const modulesListEl = document.getElementById("workshop-modules-list");
    if (modulesListEl) {
      const ownedModules = save.inventory.modules.map(id => TURRET_MODULES.find(m => m.id === id)).filter(Boolean);
      
      modulesListEl.innerHTML = ownedModules.map((m, idx) => {
        const isEquipped = equippedModuleIds.includes(m.id);
        const wouldFit = (totalSlotsUsed + m.slotSize) <= maxSlots;

        return `
          <div class="gear-card ${isEquipped ? 'equipped' : ''}">
            <div class="gear-card-header">
              <span class="gear-icon">${m.icon}</span>
              <span class="gear-name">${m.name}</span>
              <span class="gear-badge rarity-${m.rarity.toLowerCase().replace('-', '')}">${m.rarity}</span>
            </div>
            <div class="gear-stats">
              <div>Slot Cost: <strong>${m.slotSize} slot(s)</strong></div>
            </div>
            <div class="gear-desc"><span class="attribute-highlight">${m.attribute}</span></div>
            <button class="btn-gear-action btn-toggle-module" data-id="${m.id}" data-size="${m.slotSize}" ${!isEquipped && !wouldFit ? 'disabled' : ''}>
              ${isEquipped ? 'UNEQUIP' : (wouldFit ? 'EQUIP' : 'NO SLOTS')}
            </button>
          </div>
        `;
      }).join('');

      modulesListEl.querySelectorAll(".btn-toggle-module").forEach(btn => {
        btn.addEventListener("click", (e) => {
          const id = e.target.dataset.id;
          const isEquipped = save.equipment.moduleIds.includes(id);

          if (isEquipped) {
            save.equipment.moduleIds = save.equipment.moduleIds.filter(mId => mId !== id);
          } else {
            save.equipment.moduleIds.push(id);
          }
          this.saveManager.save();
          soundEngine.playSteam(0.15, 0.2);
          this.renderWorkshop();
        });
      });
    }
  }

  // --- Deck Builder (Holds up to 40 cards, max 4 copies / 2 specialized) ---
  renderDeckBuilder() {
    const save = this.saveManager.data;
    const currentDeck = save.deck;

    // Deck stats
    const deckCount = currentDeck.length;
    document.getElementById("deck-count-indicator").textContent = `${deckCount} / 40 Cards`;

    // 1. Render Active Deck Grid
    const activeDeckGrid = document.getElementById("active-deck-grid");
    // Group active deck by card ID
    const deckCounts = {};
    for (const cardId of currentDeck) {
      deckCounts[cardId] = (deckCounts[cardId] || 0) + 1;
    }

    activeDeckGrid.innerHTML = Object.entries(deckCounts).map(([cardId, count]) => {
      const card = CARDS_DATA.find(c => c.id === cardId);
      if (!card) return '';
      return `
        <div class="deck-card-item rarity-${card.rarity.toLowerCase()}">
          <div class="deck-card-icon">${card.icon}</div>
          <div class="deck-card-info">
            <div class="deck-card-title">${card.name} <span class="deck-card-qty">x${count}</span></div>
            <div class="deck-card-type">${card.type} • ${card.rarity}</div>
          </div>
          <button class="btn-deck-remove" data-id="${card.id}" title="Remove 1 copy">-</button>
        </div>
      `;
    }).join('');

    activeDeckGrid.querySelectorAll(".btn-deck-remove").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const id = e.target.dataset.id;
        const idx = save.deck.indexOf(id);
        if (idx !== -1) {
          save.deck.splice(idx, 1);
          this.saveManager.save();
          soundEngine.playCardDraw();
          this.renderDeckBuilder();
        }
      });
    });

    // 2. Render Available Card Collection
    const collectionGrid = document.getElementById("collection-cards-grid");
    // Count owned cards in inventory
    const ownedCounts = {};
    for (const cardId of save.inventory.cards) {
      ownedCounts[cardId] = (ownedCounts[cardId] || 0) + 1;
    }

    collectionGrid.innerHTML = CARDS_DATA.map(card => {
      const owned = ownedCounts[card.id] || 0;
      const inDeck = deckCounts[card.id] || 0;
      const canAdd = owned > inDeck && deckCount < 40 && inDeck < card.maxCopies;

      return `
        <div class="collection-card-item rarity-${card.rarity.toLowerCase()} ${owned === 0 ? 'not-owned' : ''}">
          <div class="card-top-row">
            <span class="card-icon">${card.icon}</span>
            <span class="card-rarity-badge">${card.rarity}</span>
          </div>
          <div class="card-name">${card.name}</div>
          <div class="card-type-tag">${card.type}</div>
          <div class="card-desc">${card.description}</div>
          <div class="card-ownership">Owned: <strong>${owned}</strong> | In Deck: <strong>${inDeck}/${card.maxCopies}</strong></div>
          <button class="btn-deck-add" data-id="${card.id}" ${!canAdd ? 'disabled' : ''}>
            ${inDeck >= card.maxCopies ? 'MAX COPIES' : (owned <= inDeck ? 'NO MORE COPIES' : '+ ADD TO DECK')}
          </button>
        </div>
      `;
    }).join('');

    collectionGrid.querySelectorAll(".btn-deck-add").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const id = e.target.dataset.id;
        save.deck.push(id);
        this.saveManager.save();
        soundEngine.playCardDraw();
        this.renderDeckBuilder();
      });
    });
  }

  // --- Inventory & Sell System ---
  renderInventory() {
    const save = this.saveManager.data;
    const invContent = document.getElementById("inventory-items-container");
    if (!invContent) return;

    let html = `<div class="inventory-section-title">Turret Frames</div><div class="inv-grid">`;
    save.inventory.frames.forEach(fid => {
      const f = TURRET_FRAMES.find(x => x.id === fid);
      if (!f) return;
      const isEquipped = save.equipment.frameId === fid;
      html += `
        <div class="inv-item-card">
          <div>${f.icon} <strong>${f.name}</strong> (${f.rarity})</div>
          <div class="inv-sell-price">Sell Value: ${f.sellValue} BTP</div>
          <button class="btn-sell" data-type="frame" data-id="${f.id}" ${isEquipped ? 'disabled' : ''}>
            ${isEquipped ? 'EQUIPPED' : `SELL (+${f.sellValue} BTP)`}
          </button>
        </div>
      `;
    });
    html += `</div>`;

    html += `<div class="inventory-section-title">Turret Cores</div><div class="inv-grid">`;
    save.inventory.cores.forEach(cid => {
      const c = TURRET_CORES.find(x => x.id === cid);
      if (!c) return;
      const isEquipped = save.equipment.coreId === cid;
      html += `
        <div class="inv-item-card">
          <div>${c.icon} <strong>${c.name}</strong> (${c.rarity})</div>
          <div class="inv-sell-price">Sell Value: ${c.sellValue} BTP</div>
          <button class="btn-sell" data-type="core" data-id="${c.id}" ${isEquipped ? 'disabled' : ''}>
            ${isEquipped ? 'EQUIPPED' : `SELL (+${c.sellValue} BTP)`}
          </button>
        </div>
      `;
    });
    html += `</div>`;

    html += `<div class="inventory-section-title">Turret Modules</div><div class="inv-grid">`;
    save.inventory.modules.forEach((mid, idx) => {
      const m = TURRET_MODULES.find(x => x.id === mid);
      if (!m) return;
      const isEquipped = save.equipment.moduleIds.includes(mid);
      html += `
        <div class="inv-item-card">
          <div>${m.icon} <strong>${m.name}</strong> (${m.rarity})</div>
          <div class="inv-sell-price">Sell Value: ${m.sellValue} BTP</div>
          <button class="btn-sell" data-type="module" data-index="${idx}" data-id="${m.id}" ${isEquipped ? 'disabled' : ''}>
            ${isEquipped ? 'EQUIPPED' : `SELL (+${m.sellValue} BTP)`}
          </button>
        </div>
      `;
    });
    html += `</div>`;

    invContent.innerHTML = html;

    // Sell event bindings
    invContent.querySelectorAll(".btn-sell").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const type = e.target.dataset.type;
        const id = e.target.dataset.id;
        let sellPrice = 100;

        if (type === "frame") {
          const item = TURRET_FRAMES.find(x => x.id === id);
          sellPrice = item?.sellValue || 600;
          save.inventory.frames = save.inventory.frames.filter(x => x !== id);
        } else if (type === "core") {
          const item = TURRET_CORES.find(x => x.id === id);
          sellPrice = item?.sellValue || 400;
          save.inventory.cores = save.inventory.cores.filter(x => x !== id);
        } else if (type === "module") {
          const idx = parseInt(e.target.dataset.index, 10);
          const item = TURRET_MODULES.find(x => x.id === id);
          sellPrice = item?.sellValue || 100;
          save.inventory.modules.splice(idx, 1);
        }

        this.saveManager.addBTP(sellPrice);
        soundEngine.playCardBurn();
        this.updateCurrencyDisplay();
        this.renderInventory();
      });
    });
  }
}
