const SPREAD = 1.5; // sidledshastighet mellan kulorna vid multishot

// Returnerar en lista med kulor (fler än en vid multishot)
export function shoot(player, stats) {
  const bullets = [];
  const count = stats.bulletCount;

  for (let i = 0; i < count; i++) {
    // Sprid ut kulorna symmetriskt: t.ex. -1, 0, 1 för tre kulor
    const offset = i - (count - 1) / 2;

    bullets.push({
      x: player.x + player.w / 2 - 2,
      y: player.y,
      w: 4,
      h: 10,
      speed: stats.bulletSpeed,
      vx: offset * SPREAD
    });
  }

  return bullets;
}

export function updateBullets(bullets, dt, canvasWidth) {
  for (let i = bullets.length - 1; i >= 0; i--) {
    bullets[i].y -= bullets[i].speed * dt;
    bullets[i].x += bullets[i].vx * dt;

    const b = bullets[i];
    if (b.y + b.h < 0 || b.x + b.w < 0 || b.x > canvasWidth) {
      bullets.splice(i, 1);
    }
  }
}
