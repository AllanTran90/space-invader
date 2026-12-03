import { POWERUP_STYLES, EFFECT_DURATION } from "../entities/powerups.js";
import { MAX_HEALTH } from "../core/constants.js";

const BACKGROUND = "#050510";

// Ritar hela spelet: spelplanen först, sedan HUD:en ovanpå
export function draw(ctx, state) {
  drawWorld(ctx, state);
  drawHud(ctx, state);

  if (state.gameOver) {
    drawGameOver(ctx, state);
  }
}

// -------------------
// SPELPLAN
// -------------------

function drawWorld(ctx, state) {
  const { W, H, player, bullets, enemyBullets, enemies, powerUps } = state;

  ctx.fillStyle = BACKGROUND;
  ctx.fillRect(0, 0, W, H);

  // Player
  ctx.fillStyle = "#EAF1FF";
  ctx.fillRect(player.x, player.y, player.w, player.h);

  // Bullets
  ctx.fillStyle = "#7CFFCB";
  bullets.forEach(b => ctx.fillRect(b.x, b.y, b.w, b.h));

  // Enemy bullets
  ctx.fillStyle = "#FF4444";
  enemyBullets.forEach(b => ctx.fillRect(b.x, b.y, b.w, b.h));

  // Enemies
  ctx.fillStyle = "#FF6B8A";
  enemies.forEach(e => ctx.fillRect(e.x, e.y, e.w, e.h));

  // Powerups
  powerUps.forEach(p => drawPowerUpIcon(ctx, p.type, p.x, p.y, p.w, 14));
}

// Ritar en power-up (färgad ruta med bokstav). Används både för
// power-ups som faller och för ikonerna i HUD:en.
function drawPowerUpIcon(ctx, type, x, y, size, fontSize) {
  const style = POWERUP_STYLES[type];
  ctx.fillStyle = style.color;
  ctx.fillRect(x, y, size, size);
  ctx.fillStyle = BACKGROUND;
  ctx.font = `bold ${fontSize}px Arial`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(style.label, x + size / 2, y + size / 2 + 1);
  ctx.textBaseline = "alphabetic";
}

// -------------------
// HUD
// -------------------

function drawHud(ctx, state) {
  // Health bar
  ctx.fillStyle = "red";
  ctx.fillRect(20, 20, state.playerHealth * 40, 15);

  // Health text
  ctx.fillStyle = "white";
  ctx.font = "14px Arial";
  ctx.textAlign = "left";
  ctx.fillText(state.playerHealth + "/" + MAX_HEALTH, 20 + MAX_HEALTH * 40 + 10, 32);

  // Score
  ctx.font = "20px Arial";
  ctx.fillText("Score: " + state.score, 20, 60);
  ctx.fillText("Highscore: " + state.highScore, 20, 85);

  drawActiveEffects(ctx, state);
  drawCollectedCounts(ctx, state);
}

// Aktiva tidsbegränsade effekter, med en mätare som krymper
function drawActiveEffects(ctx, state) {
  const now = performance.now();
  let y = 100;

  ["rapid", "multi"].forEach(type => {
    const remaining = (state.playerStats[type + "Until"] || 0) - now;
    if (remaining <= 0) return;

    drawPowerUpIcon(ctx, type, 20, y, 16, 12);
    ctx.fillStyle = "#222";
    ctx.fillRect(42, y + 4, 100, 8);
    ctx.fillStyle = POWERUP_STYLES[type].color;
    ctx.fillRect(42, y + 4, 100 * Math.min(1, remaining / EFFECT_DURATION), 8);
    y += 22;
  });
}

// Antal fångade power-ups av varje typ, uppe till höger
function drawCollectedCounts(ctx, state) {
  let y = 20;

  Object.keys(POWERUP_STYLES).forEach(type => {
    drawPowerUpIcon(ctx, type, state.W - 70, y, 16, 12);
    ctx.fillStyle = "white";
    ctx.font = "14px Arial";
    ctx.textAlign = "left";
    ctx.fillText("× " + state.collectedCounts[type], state.W - 48, y + 13);
    y += 22;
  });
}

// -------------------
// GAME OVER
// -------------------

function drawGameOver(ctx, state) {
  ctx.fillStyle = "white";
  ctx.font = "40px Arial";
  ctx.textAlign = "center";
  ctx.fillText("GAME OVER", state.W / 2, state.H / 2);
}
