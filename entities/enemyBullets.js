const FIRE_CHANCE = 0.01; // chans per bildruta (60 fps) att någon fiende skjuter

export function enemyShoot(enemies, enemyBullets, dt) {
  if (enemies.length === 0 || Math.random() >= FIRE_CHANCE * dt) return;

  const shooter = enemies[Math.floor(Math.random() * enemies.length)];

  enemyBullets.push({
    x: shooter.x + shooter.w / 2 - 2,
    y: shooter.y + shooter.h,
    w: 4,
    h: 10,
    speed: 4
  });
}

export function updateEnemyBullets(enemyBullets, dt, canvasHeight) {
  for (let i = enemyBullets.length - 1; i >= 0; i--) {
    enemyBullets[i].y += enemyBullets[i].speed * dt;

    if (enemyBullets[i].y > canvasHeight) {
      enemyBullets.splice(i, 1);
    }
  }
}
