import { SaveManager } from '../data/saveManager.js';
import { CARDS_DATA } from '../data/gameData.js';
import { soundEngine } from '../audio.js';

export class BattleOverlay {
  constructor(gameEngine, onStopRide, onContinueRide, onReturnToStation) {
    this.gameEngine = gameEngine;
    this.onStopRide = onStopRide;
    this.onContinueRide = onContinueRide;
    this.onReturnToStation = onReturnToStation;

    this.battleHudEl = document.getElementById("battle-hud");
    this.cardHandContainer = document.getElementById("card-hand-container");
    this.handSlotsEl = document.getElementById("hand-slots");
    this.hpBarFill = document.getElementById("hud-hp-fill");
    this.shieldBarFill = document.getElementById("hud-shield-fill");
    this.hpText = document.getElementById("hud-hp-text");
    this.regenText = document.getElementById("hud-regen-text");
    this.chargeBarFill = document.getElementById("hud-charge-fill");
    this.chargeText = document.getElementById("hud-charge-text");
    this.rideProgressBar = document.getElementById("hud-ride-progress");
    this.rideTimeText = document.getElementById("hud-time-text");
    this.activeBuffsTray = document.getElementById("hud-active-buffs");
    this.handHeaderStatus = document.getElementById("hand-header-status");

    this.victoryModal = document.getElementById("victory-modal");
    this.defeatModal = document.getElementById("defeat-modal");

    this.initUI();
  }

  initUI() {
    document.getElementById("btn-ride-stop")?.addEventListener("click", () => {
      this.victoryModal.classList.add("hidden");
      this.onStopRide();
    });

    document.getElementById("btn-ride-continue")?.addEventListener("click", () => {
      this.victoryModal.classList.add("hidden");
      this.onContinueRide();
    });

    document.getElementById("btn-defeat-return")?.addEventListener("click", () => {
      this.defeatModal.classList.add("hidden");
      this.onReturnToStation();
    });

    // Keyboard Shortcuts (1-6 to play cards ONLY when in off-focus)
    window.addEventListener("keydown", (e) => {
      if (this.gameEngine.state !== "BATTLE") return;
      if (!this.gameEngine.input.isOffFocus) return; // Strict off-focus check

      const keyNum = parseInt(e.key, 10);
      if (keyNum >= 1 && keyNum <= 6) {
        const handIdx = keyNum - 1;
        this.playCardByIndex(handIdx);
      }
    });

    // Optional click on hand dock header to toggle off-focus
    this.cardHandContainer?.addEventListener("click", (e) => {
      if (e.target.closest("#hand-slots") || e.target.tagName === "BUTTON") return;
      // If clicked outside buttons while raised/lowered, toggle off-focus
      this.gameEngine.input.toggleOffFocus();
    });
  }

  show() {
    this.battleHudEl.classList.remove("hidden");
    this.victoryModal.classList.add("hidden");
    this.defeatModal.classList.add("hidden");
  }

  hide() {
    this.battleHudEl.classList.add("hidden");
  }

  updateTick(data) {
    // 1. Update Train HP & Shield
    const hpPct = Math.max(0, Math.min(100, (data.hp / data.maxHp) * 100));
    this.hpBarFill.style.width = `${hpPct}%`;
    this.hpText.textContent = `${Math.ceil(data.hp)} / ${data.maxHp} HP`;

    if (data.shieldHp > 0) {
      this.shieldBarFill.style.width = `${Math.min(100, (data.shieldHp / 400) * 100)}%`;
      this.shieldBarFill.classList.remove("hidden");
    } else {
      this.shieldBarFill.classList.add("hidden");
    }

    if (data.regenRate > 0) {
      this.regenText.textContent = `+${Math.round(data.regenRate)} HP/s ${data.regenRate >= 45 ? '[OUT OF COMBAT]' : ''}`;
      this.regenText.className = data.regenRate >= 45 ? "text-green-glow" : "text-amber";
    } else {
      this.regenText.textContent = "MAX INTEGRITY";
      this.regenText.className = "text-muted";
    }

    // 2. Update Charge Bar
    const chargePct = Math.min(100, data.charge);
    this.chargeBarFill.style.width = `${chargePct}%`;
    this.chargeText.textContent = `${Math.floor(chargePct)}%`;

    // 3. Update Ride Time & Progress
    const timeProgress = Math.min(100, (data.rideTime / data.rideDuration) * 100);
    this.rideProgressBar.style.width = `${timeProgress}%`;
    const remainingSecs = Math.max(0, Math.ceil(data.rideDuration - data.rideTime));
    const mins = Math.floor(remainingSecs / 60);
    const secs = remainingSecs % 60;
    this.rideTimeText.textContent = `${mins}:${secs < 10 ? '0' : ''}${secs} to Next Station`;

    // 4. Update Off-focus / Card Hand Tray Raised State
    if (data.isOffFocus) {
      this.cardHandContainer.classList.add("raised-focus");
      if (this.handHeaderStatus) {
        this.handHeaderStatus.innerHTML = `<span class="text-gold font-bold">✨ OFF-FOCUS ACTIVE (CARDS READY)</span> &bull; Hover right side again to resume firing`;
      }
    } else {
      this.cardHandContainer.classList.remove("raised-focus");
      if (this.handHeaderStatus) {
        this.handHeaderStatus.innerHTML = `<span style="color: #94a3b8;">🔒 FOCUS: SHOOTING MODE</span> &bull; Hover right side (behind turret) to raise cards`;
      }
    }

    // 5. Render Hand Cards
    this.renderHand(data.hand, data.cooldown, data.cooldownMax, data.isOffFocus);

    // 6. Render Active Buffs
    this.renderActiveBuffs(data.activeEffects);

    document.getElementById("hud-btp-count").textContent = `${data.btpEarned} BTP`;
    document.getElementById("hud-kills-count").textContent = `${data.enemiesDefeated} Kills`;
    document.getElementById("hud-draw-pile-count").textContent = `${data.drawPileCount} Cards`;
  }

  renderHand(hand, cooldown, cooldownMax, isOffFocus) {
    const isCooldown = cooldown > 0;

    this.handSlotsEl.innerHTML = hand.map((card, idx) => {
      const slotNum = idx + 1;
      const canInteract = isOffFocus && !isCooldown;

      return `
        <div class="battle-card rarity-${card.rarity.toLowerCase()} ${isCooldown ? 'on-cooldown' : ''} ${!isOffFocus ? 'locked-card' : ''}" data-index="${idx}">
          <div class="card-key-badge">${slotNum}</div>
          <div class="battle-card-top">
            <span class="card-icon">${card.icon}</span>
            <span class="card-type">${card.type}</span>
          </div>
          <div class="battle-card-title">${card.name}</div>
          <div class="battle-card-desc">${card.description}</div>
          
          <div class="card-actions-row">
            <button class="btn-play-card" data-index="${idx}" ${!canInteract ? 'disabled' : ''}>
              PLAY
            </button>
            <button class="btn-burn-card" data-index="${idx}" ${!isOffFocus ? 'disabled' : ''} title="Incinerate card to instantly gain +50% Charge">
              🔥 +50%
            </button>
          </div>

          ${isCooldown ? `<div class="card-cooldown-overlay"><div class="cooldown-spinner">${cooldown.toFixed(1)}s</div></div>` : ''}
          ${!isOffFocus ? `<div class="card-locked-overlay"><span>LOCKED</span></div>` : ''}
        </div>
      `;
    }).join('');

    // Play card click (only when in off-focus)
    this.handSlotsEl.querySelectorAll(".btn-play-card").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!this.gameEngine.input.isOffFocus) return;
        const idx = parseInt(e.target.dataset.index, 10);
        this.playCardByIndex(idx);
      });
    });

    // Deliberate Burn click (only when in off-focus)
    this.handSlotsEl.querySelectorAll(".btn-burn-card").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!this.gameEngine.input.isOffFocus) return;
        const idx = parseInt(e.target.dataset.index, 10);
        this.burnCardByIndex(idx);
      });
    });

    // Right-click to burn (only when in off-focus)
    this.handSlotsEl.querySelectorAll(".battle-card").forEach(cardEl => {
      cardEl.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!this.gameEngine.input.isOffFocus) return;
        const idx = parseInt(cardEl.dataset.index, 10);
        this.burnCardByIndex(idx);
      });
    });
  }

  playCardByIndex(index) {
    if (!this.gameEngine.input.isOffFocus) return;
    this.gameEngine.cardsManager.playCard(
      index,
      this.gameEngine.train,
      this.gameEngine.turret,
      this.gameEngine.particles
    );
  }

  burnCardByIndex(index) {
    if (!this.gameEngine.input.isOffFocus) return;
    this.gameEngine.cardsManager.burnCardDeliberately(index);
  }

  renderActiveBuffs(effects) {
    if (!this.activeBuffsTray) return;
    this.activeBuffsTray.innerHTML = effects.map(eff => `
      <div class="buff-chip">
        <span class="buff-icon">${eff.icon}</span>
        <span class="buff-name">${eff.name}</span>
        <span class="buff-timer">${eff.duration.toFixed(1)}s</span>
      </div>
    `).join('');
  }

  showVictory(details) {
    soundEngine.playGachaReveal("Specialized");
    this.victoryModal.classList.remove("hidden");

    const breakdownEl = document.getElementById("victory-breakdown-content");
    if (breakdownEl) {
      breakdownEl.innerHTML = `
        <div class="summary-row"><span>Base Station Bounty:</span> <strong>+${details.baseReward} BTP</strong></div>
        <div class="summary-row"><span>Enemy Bounties Claimed:</span> <strong>+${details.enemiesBtp} BTP</strong></div>
        <div class="summary-row"><span>Enemy Bonus (10%):</span> <strong>+${details.enemyBonus} BTP</strong></div>
        <div class="summary-row text-red"><span>Hull Damage Penalty (HP Lost x2):</span> <strong>-${details.hpPenalty} BTP</strong></div>
        <div class="summary-row total-row"><span>Total Earned:</span> <strong>+${SaveManager.formatBTP(details.totalBTP)} BTP</strong></div>
      `;
    }

    const packGrid = document.getElementById("victory-card-pack-grid");
    if (packGrid) {
      packGrid.innerHTML = details.cardPack.map(cid => {
        const c = CARDS_DATA.find(x => x.id === cid);
        if (!c) return '';
        return `
          <div class="victory-card-item rarity-${c.rarity.toLowerCase()}">
            <div class="vcard-icon">${c.icon}</div>
            <div class="vcard-name">${c.name}</div>
            <div class="vcard-rarity">${c.rarity}</div>
          </div>
        `;
      }).join('');
    }
  }

  showDefeat(details) {
    this.defeatModal.classList.remove("hidden");
    const infoEl = document.getElementById("defeat-info-content");
    if (infoEl) {
      infoEl.innerHTML = `
        <p>The train hull sustained catastrophic structural failure!</p>
        <div class="summary-row"><span>Enemies Defeated:</span> <strong>${details.enemiesDefeated}</strong></div>
        <div class="summary-row"><span>Salvaged Rewards (Halved):</span> <strong>+${details.btpEarned} BTP</strong></div>
        <p class="text-amber mt-2">You have been returned to Station 1 with your salvaged goods.</p>
      `;
    }
  }
}
