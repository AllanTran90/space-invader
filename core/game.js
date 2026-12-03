import { movePlayer } from "../entities/player.js";
import { spawnEnemies, updateEnemies } from "../entities/enemies.js";
import { shoot, updateBullets } from "../entities/bullets.js";
import { enemyShoot, updateEnemyBullets } from "../entities/enemyBullets.js";
import { updatePowerUps, applyPowerUp } from "../entities/powerups.js";
import { draw } from "../ui/render.js";
import { createState, resetState } from "./state.js";
import { setupInput } from "./input.js";
import { handleCollisions } from "./collisions.js";
import { rectsOverlap } from "./utils.js";
import { FRAME_MS, MAX_DT } from "./constants.js";

export function initGame() {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const resetBtn = document.getElementById("resetBtn");

  const state = createState(canvas.width, canvas.height);
  const keys = setupInput();

  resetBtn.addEventListener("click", () => resetState(state));

  let lastTime = null;

  function loop(time) {
    const dt = lastTime === null ? 1 : Math.min((time - lastTime) / FRAME_MS, MAX_DT);
    lastTime = time;

    update(state, keys, time, dt);
    draw(ctx, state);
    resetBtn.style.display = state.gameOver ? "block" : "none";

    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
}

function update(state, keys, time, dt) {
  if (state.gameOver) return;

  const { W, H, player, playerStats } = state;

  // Spelaren
  movePlayer(player, keys, playerStats, W, dt);

  if (keys.has(" ") && time - state.lastShot > playerStats.fireRate) {
    state.bullets.push(...shoot(player, playerStats));
    state.lastShot = time;
  }

  // Rörelse
  updateEnemies(state.enemies, W, dt);
  updateBullets(state.bullets, dt, W);
  enemyShoot(state.enemies, state.enemyBullets, dt);
  updateEnemyBullets(state.enemyBullets, dt, H);

  handleCollisions(state);

  updatePowerUps(state.powerUps, player, playerStats, rectsOverlap, H, dt)
    .forEach(type => applyPowerUp(state, type));

  // Nästa nivå
  if (state.enemies.length === 0) {
    state.level++;
    state.enemies = spawnEnemies(state.level);
  }

  // Highscore
  if (state.score > state.highScore) {
    state.highScore = state.score;
    localStorage.setItem("highScore", state.highScore);
  }
}
