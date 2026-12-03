import { createPlayer, DEFAULT_PLAYER_STATS } from "../entities/player.js";
import { spawnEnemies } from "../entities/enemies.js";
import { POWERUP_STYLES, clearPowerUpTimers } from "../entities/powerups.js";
import { START_HEALTH } from "./constants.js";

function emptyCounts() {
  return Object.fromEntries(Object.keys(POWERUP_STYLES).map(type => [type, 0]));
}

// Allt som beskriver en pågående spelomgång samlat i ett objekt,
// så att det kan skickas mellan modulerna.
export function createState(W, H) {
  return {
    W,
    H,
    level: 1,

    player: createPlayer(W, H),
    playerStats: { ...DEFAULT_PLAYER_STATS },
    playerHealth: START_HEALTH,
    lastShot: 0,

    enemies: spawnEnemies(1),
    bullets: [],
    enemyBullets: [],
    powerUps: [],
    collectedCounts: emptyCounts(),

    score: 0,
    highScore: Number(localStorage.getItem("highScore")) || 0,
    gameOver: false
  };
}

export function resetState(state) {
  clearPowerUpTimers(state.playerStats);
  Object.assign(state, createState(state.W, state.H));
}
