import { SaveManager } from './data/saveManager.js';
import { GameEngine } from './engine/gameEngine.js';
import { TitleScreen } from './ui/titleScreen.js';
import { StationHub } from './ui/stationHub.js';
import { GachaSystem } from './ui/gachaSystem.js';
import { BattleOverlay } from './ui/battleOverlay.js';
import { soundEngine } from './audio.js';

window.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("game-canvas");
  
  // Set internal canvas resolution
  canvas.width = 1200;
  canvas.height = 600;

  // Initialize Save Manager
  const saveManager = new SaveManager();

  // Instantiate UI coordinators
  let stationHub, gachaSystem, battleOverlay, titleScreen, gameEngine;

  const uiCallbacks = {
    onRideStarted: () => {
      battleOverlay.show();
    },
    onBattleTick: (data) => {
      battleOverlay.updateTick(data);
    },
    onVictory: (details) => {
      battleOverlay.showVictory(details);
    },
    onDefeat: (details) => {
      battleOverlay.showDefeat(details);
    },
    onReturnToStation: () => {
      battleOverlay.hide();
      stationHub.show();
    }
  };

  gameEngine = new GameEngine(canvas, saveManager, uiCallbacks);

  stationHub = new StationHub(
    saveManager,
    (stationLevel) => {
      // Start ride
      gameEngine.startRide(stationLevel);
    },
    () => {
      // Open Gacha
      gachaSystem.show();
    }
  );

  gachaSystem = new GachaSystem(
    saveManager,
    () => {
      stationHub.updateCurrencyDisplay();
      stationHub.renderWorkshop();
    }
  );

  battleOverlay = new BattleOverlay(
    gameEngine,
    () => {
      // Choose Stop
      gameEngine.chooseStop();
    },
    () => {
      // Choose Continue
      gameEngine.chooseContinue();
    },
    () => {
      // Return to station on defeat
      battleOverlay.hide();
      stationHub.show();
    }
  );

  titleScreen = new TitleScreen(saveManager, () => {
    stationHub.show();
  });

  // Start the engine render loop
  gameEngine.init();

  // Show title screen by default
  titleScreen.show();
});
