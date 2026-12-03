import { spawnPowerUp } from "../entities/powerups.js";
import { ENEMY_SCORE, POWERUP_DROP_CHANCE } from "./constants.js";
import { rectsOverlap } from "./utils.js";

// Spelarens kulor mot fiender
function handleBulletEnemyHits(state) {
  const { bullets, enemies, powerUps } = state;

  for (let bi = bullets.length - 1; bi >= 0; bi--) {
    for (let ei = enemies.length - 1; ei >= 0; ei--) {

      if (rectsOverlap(bullets[bi], enemies[ei])) {
        const deadEnemy = enemies[ei];

        bullets.splice(bi, 1);
        enemies.splice(ei, 1);

        state.score += ENEMY_SCORE;

        if (Math.random() < POWERUP_DROP_CHANCE) {
          powerUps.push(spawnPowerUp(deadEnemy.x, deadEnemy.y));
        }

        break;
      }
    }
  }
}

// Fiendernas kulor mot spelaren
function handleEnemyBulletHits(state) {
  const { enemyBullets, player } = state;

  for (let i = enemyBullets.length - 1; i >= 0; i--) {
    if (rectsOverlap(enemyBullets[i], player)) {
      enemyBullets.splice(i, 1);
      state.playerHealth--;

      if (state.playerHealth <= 0) {
        state.gameOver = true;
      }
    }
  }
}

// Fiender som når ner till spelaren
function checkEnemiesReachedPlayer(state) {
  if (state.enemies.some(e => e.y + e.h >= state.player.y)) {
    state.gameOver = true;
  }
}

export function handleCollisions(state) {
  handleEnemyBulletHits(state);
  handleBulletEnemyHits(state);
  checkEnemiesReachedPlayer(state);
}
