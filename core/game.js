import { createPlayer, movePlayer, DEFAULT_PLAYER_STATS } from "../entities/player.js";
import { spawnEnemies, updateEnemies } from "../entities/enemies.js";
import { shoot, updateBullets } from "../entities/bullets.js";
import { spawnPowerUp, updatePowerUps, clearPowerUpTimers, POWERUP_STYLES, EFFECT_DURATION } from "../entities/powerups.js";
import { rectsOverlap } from "./utils.js";

export function initGame() {

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const resetBtn = document.getElementById("resetBtn");

  const W = canvas.width;
  const H = canvas.height;

  const START_HEALTH = 3;
  const MAX_HEALTH = 5;
  const ENEMY_SCORE = 100;

  let keys = new Set();
  let level = 1;

  let player = createPlayer(W, H);
  let playerStats = { ...DEFAULT_PLAYER_STATS };

  let enemies = spawnEnemies(level);
  let bullets = [];
  let enemyBullets = [];
  let powerUps = [];

  let playerHealth = START_HEALTH;
  let lastShot = 0;
  let gameOver = false;

  let collectedCounts = emptyCounts();

  let score = 0;
  let highScore = Number(localStorage.getItem("highScore")) || 0;

  // -------------------
  // RESET GAME
  // -------------------

  function emptyCounts() {
    return Object.fromEntries(Object.keys(POWERUP_STYLES).map(type => [type, 0]));
  }

  function resetGame() {
    level = 1;
    player = createPlayer(W, H);
    clearPowerUpTimers(playerStats);
    playerStats = { ...DEFAULT_PLAYER_STATS };

    enemies = spawnEnemies(level);
    bullets = [];
    enemyBullets = [];
    powerUps = [];
    collectedCounts = emptyCounts();

    playerHealth = START_HEALTH;
    lastShot = 0;
    score = 0;
    gameOver = false;
  }

  resetBtn.addEventListener("click", resetGame);

  // -------------------
  // INPUT
  // -------------------

  const GAME_KEYS = [" ", "arrowleft", "arrowright", "arrowup", "arrowdown"];

  window.addEventListener("keydown", e => {
    // Förhindra att sidan scrollar när man spelar
    if (GAME_KEYS.includes(e.key.toLowerCase())) {
      e.preventDefault();
    }
    keys.add(e.key.toLowerCase());
  });

  window.addEventListener("keyup", e => {
    keys.delete(e.key.toLowerCase());
  });

  // -------------------
  // ENEMY SHOOT
  // -------------------

  function enemyShoot(dt) {
    if (Math.random() < 0.01 * dt && enemies.length > 0) {
      const shooter = enemies[Math.floor(Math.random() * enemies.length)];

      enemyBullets.push({
        x: shooter.x + shooter.w / 2 - 2,
        y: shooter.y + shooter.h,
        w: 4,
        h: 10,
        speed: 4
      });
    }
  }

  function updateEnemyBullets(dt) {
    for (let i = enemyBullets.length - 1; i >= 0; i--) {

      enemyBullets[i].y += enemyBullets[i].speed * dt;

      if (rectsOverlap(enemyBullets[i], player)) {
        enemyBullets.splice(i, 1);
        playerHealth--;

        if (playerHealth <= 0) {
          gameOver = true;
        }
      } else if (enemyBullets[i].y > H) {
        enemyBullets.splice(i, 1);
      }
    }
  }

  // -------------------
  // COLLISIONS
  // -------------------

  function handleCollisions() {
    for (let bi = bullets.length - 1; bi >= 0; bi--) {
      for (let ei = enemies.length - 1; ei >= 0; ei--) {

        if (rectsOverlap(bullets[bi], enemies[ei])) {

          const deadEnemy = enemies[ei];

          bullets.splice(bi, 1);
          enemies.splice(ei, 1);

          score += ENEMY_SCORE;

          if (Math.random() < 0.2) {
            powerUps.push(spawnPowerUp(deadEnemy.x, deadEnemy.y));
          }

          break;
        }
      }
    }
  }

  // -------------------
  // POWERUP EFFECTS
  // -------------------

  function applyPowerUp(type) {
    collectedCounts[type]++;

    if (type === "life") {
      playerHealth = Math.min(MAX_HEALTH, playerHealth + 1);
    } else if (type === "bomb") {
      detonateBomb();
    }
  }

  // Rensar alla fiendekulor och spränger den nedersta fienderaden
  function detonateBomb() {
    enemyBullets = [];

    if (enemies.length === 0) return;

    const bottomY = Math.max(...enemies.map(e => e.y));
    const before = enemies.length;
    enemies = enemies.filter(e => e.y !== bottomY);
    score += (before - enemies.length) * ENEMY_SCORE;
  }

  // -------------------
  // UPDATE
  // -------------------

  function update(time, dt) {

    if (gameOver) return;

    movePlayer(player, keys, playerStats, W, dt);

    if (keys.has(" ") && time - lastShot > playerStats.fireRate) {
      bullets.push(...shoot(player, playerStats));
      lastShot = time;
    }

    updateEnemies(enemies, W, dt);
    updateBullets(bullets, dt, W);
    enemyShoot(dt);
    updateEnemyBullets(dt);
    handleCollisions();
    updatePowerUps(powerUps, player, playerStats, rectsOverlap, H, dt).forEach(applyPowerUp);

    // Game over om en fiende når ner till spelaren
    if (enemies.some(e => e.y + e.h >= player.y)) {
      gameOver = true;
    }

    // Next level
    if (enemies.length === 0) {
      level++;
      enemies = spawnEnemies(level);
    }

    // Highscore update
    if (score > highScore) {
      highScore = score;
      localStorage.setItem("highScore", highScore);
    }
  }

  // -------------------
  // DRAW
  // -------------------

  function draw() {

    ctx.fillStyle = "#050510";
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
    ctx.font = "bold 14px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    powerUps.forEach(p => {
      const style = POWERUP_STYLES[p.type];
      ctx.fillStyle = style.color;
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = "#050510";
      ctx.fillText(style.label, p.x + p.w / 2, p.y + p.h / 2 + 1);
    });
    ctx.textBaseline = "alphabetic";

    // Health bar
    ctx.fillStyle = "red";
    ctx.fillRect(20, 20, playerHealth * 40, 15);

    // Health text
    ctx.fillStyle = "white";
    ctx.font = "14px Arial";
    ctx.textAlign = "left";
    ctx.fillText(playerHealth + "/" + MAX_HEALTH, 20 + MAX_HEALTH * 40 + 10, 32);

    // Score
    ctx.font = "20px Arial";
    ctx.fillText("Score: " + score, 20, 60);
    ctx.fillText("Highscore: " + highScore, 20, 85);

    drawActiveEffects();
    drawCollectedCounts();

    // Game Over
    if (gameOver) {
      ctx.fillStyle = "white";
      ctx.font = "40px Arial";
      ctx.textAlign = "center";
      ctx.fillText("GAME OVER", W / 2, H / 2);

      resetBtn.style.display = "block";
    } else {
      resetBtn.style.display = "none";
    }
  }

  // Ritar en ikon för en power-up (färgad ruta med bokstav)
  function drawPowerUpIcon(type, x, y, size) {
    const style = POWERUP_STYLES[type];
    ctx.fillStyle = style.color;
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = "#050510";
    ctx.font = "bold 12px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(style.label, x + size / 2, y + size / 2 + 1);
    ctx.textBaseline = "alphabetic";
  }

  // Aktiva tidsbegränsade effekter, med en mätare som krymper
  function drawActiveEffects() {
    const now = performance.now();
    let y = 100;

    ["rapid", "multi"].forEach(type => {
      const remaining = (playerStats[type + "Until"] || 0) - now;
      if (remaining <= 0) return;

      drawPowerUpIcon(type, 20, y, 16);
      ctx.fillStyle = "#222";
      ctx.fillRect(42, y + 4, 100, 8);
      ctx.fillStyle = POWERUP_STYLES[type].color;
      ctx.fillRect(42, y + 4, 100 * Math.min(1, remaining / EFFECT_DURATION), 8);
      y += 22;
    });
  }

  // Antal fångade power-ups av varje typ, uppe till höger
  function drawCollectedCounts() {
    let y = 20;

    Object.keys(POWERUP_STYLES).forEach(type => {
      drawPowerUpIcon(type, W - 70, y, 16);
      ctx.fillStyle = "white";
      ctx.font = "14px Arial";
      ctx.textAlign = "left";
      ctx.fillText("× " + collectedCounts[type], W - 48, y + 13);
      y += 22;
    });
  }

  // dt = 1 motsvarar en bildruta i 60 fps, så alla hastigheter
  // är "pixlar per 60-dels sekund" oavsett skärmens Hz.
  const FRAME_MS = 1000 / 60;
  const MAX_DT = 3; // undvik stora hopp t.ex. efter tab-byte
  let lastTime = null;

  function loop(time) {
    const dt = lastTime === null ? 1 : Math.min((time - lastTime) / FRAME_MS, MAX_DT);
    lastTime = time;

    update(time, dt);
    draw();
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
}