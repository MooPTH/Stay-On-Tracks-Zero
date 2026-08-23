import { soundEngine } from '../audio.js';
import { SaveManager } from '../data/saveManager.js';

export class TitleScreen {
  constructor(saveManager, onEnterGame) {
    this.saveManager = saveManager;
    this.onEnterGame = onEnterGame;

    this.titleScreenEl = document.getElementById("title-screen");
    this.settingsModalEl = document.getElementById("settings-modal");
    this.changelogModalEl = document.getElementById("changelog-modal");
    this.saveDetailsModalEl = document.getElementById("save-details-modal");

    this.initUI();
  }

  initUI() {
    // Enter Button
    document.getElementById("btn-title-enter")?.addEventListener("click", () => {
      soundEngine.init();
      soundEngine.resume();
      this.hideAll();
      this.titleScreenEl.classList.add("hidden");
      this.onEnterGame();
    });

    // Settings Button
    document.getElementById("btn-title-settings")?.addEventListener("click", () => {
      this.openSettings();
    });

    // Changelog Button
    document.getElementById("btn-title-changelog")?.addEventListener("click", () => {
      this.openChangelog();
    });

    // Save Details Button
    document.getElementById("btn-title-savedetails")?.addEventListener("click", () => {
      this.openSaveDetails();
    });

    // Modal Close Buttons
    document.querySelectorAll(".btn-modal-close").forEach(btn => {
      btn.addEventListener("click", () => {
        this.hideModals();
      });
    });

    // Settings Controls
    const masterVol = document.getElementById("setting-master-vol");
    const sfxVol = document.getElementById("setting-sfx-vol");
    const musicVol = document.getElementById("setting-music-vol");

    masterVol?.addEventListener("input", (e) => {
      const v = parseFloat(e.target.value);
      this.saveManager.data.settings.masterVolume = v;
      this.saveManager.save();
      soundEngine.setVolumes(v, this.saveManager.data.settings.sfxVolume, this.saveManager.data.settings.musicVolume);
    });

    sfxVol?.addEventListener("input", (e) => {
      const v = parseFloat(e.target.value);
      this.saveManager.data.settings.sfxVolume = v;
      this.saveManager.save();
      soundEngine.setVolumes(this.saveManager.data.settings.masterVolume, v, this.saveManager.data.settings.musicVolume);
    });

    musicVol?.addEventListener("input", (e) => {
      const v = parseFloat(e.target.value);
      this.saveManager.data.settings.musicVolume = v;
      this.saveManager.save();
      soundEngine.setVolumes(this.saveManager.data.settings.masterVolume, this.saveManager.data.settings.sfxVolume, v);
    });

    // Save Export / Import / Delete Actions
    document.getElementById("btn-save-export")?.addEventListener("click", () => {
      const json = this.saveManager.exportSaveJSON();
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `stay_on_tracks_zero_save_${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });

    document.getElementById("btn-save-import")?.addEventListener("click", () => {
      const fileInput = document.getElementById("save-file-input");
      fileInput?.click();
    });

    document.getElementById("save-file-input")?.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        const success = this.saveManager.importSaveJSON(event.target.result);
        if (success) {
          alert("Save file imported successfully!");
          this.refreshSaveDetails();
        } else {
          alert("Invalid save file format.");
        }
      };
      reader.readAsText(file);
    });

    document.getElementById("btn-save-delete")?.addEventListener("click", () => {
      if (confirm("Are you sure you want to permanently delete your save data? This will reset all inventory and builds.")) {
        this.saveManager.deleteSave();
        alert("Save data reset to factory defaults.");
        this.refreshSaveDetails();
      }
    });
  }

  show() {
    this.titleScreenEl.classList.remove("hidden");
    this.hideModals();
  }

  hideAll() {
    this.titleScreenEl.classList.add("hidden");
    this.hideModals();
  }

  hideModals() {
    this.settingsModalEl?.classList.add("hidden");
    this.changelogModalEl?.classList.add("hidden");
    this.saveDetailsModalEl?.classList.add("hidden");
  }

  openSettings() {
    this.hideModals();
    this.settingsModalEl?.classList.remove("hidden");
    const s = this.saveManager.data.settings;
    const masterVol = document.getElementById("setting-master-vol");
    const sfxVol = document.getElementById("setting-sfx-vol");
    const musicVol = document.getElementById("setting-music-vol");
    if (masterVol) masterVol.value = s.masterVolume;
    if (sfxVol) sfxVol.value = s.sfxVolume;
    if (musicVol) musicVol.value = s.musicVolume;
  }

  openChangelog() {
    this.hideModals();
    this.changelogModalEl?.classList.remove("hidden");
  }

  openSaveDetails() {
    this.hideModals();
    this.saveDetailsModalEl?.classList.remove("hidden");
    this.refreshSaveDetails();
  }

  refreshSaveDetails() {
    const d = this.saveManager.data;
    const el = document.getElementById("save-details-content");
    if (!el) return;

    el.innerHTML = `
      <div class="save-detail-row"><span>Budget Ticket Points:</span> <strong>${SaveManager.formatBTP(d.btp)} BTP</strong></div>
      <div class="save-detail-row"><span>Current Station:</span> <strong>Station ${d.currentStation}</strong></div>
      <div class="save-detail-row"><span>Highest Station:</span> <strong>Station ${d.highestStation}</strong></div>
      <div class="save-detail-row"><span>Total Rides:</span> <strong>${d.stats.totalRides}</strong></div>
      <div class="save-detail-row"><span>Enemies Defeated:</span> <strong>${d.stats.enemiesDefeated}</strong></div>
      <div class="save-detail-row"><span>Total Cards Owned:</span> <strong>${d.inventory.cards.length}</strong></div>
      <div class="save-detail-row"><span>Frames Owned:</span> <strong>${d.inventory.frames.length}</strong></div>
      <div class="save-detail-row"><span>Cores Owned:</span> <strong>${d.inventory.cores.length}</strong></div>
      <div class="save-detail-row"><span>Modules Owned:</span> <strong>${d.inventory.modules.length}</strong></div>
    `;
  }
}
