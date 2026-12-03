// 🔹 Skapar enemies
export function spawnEnemies(level) {
  const enemies = [];

  const rows = 5 + Math.floor(level / 2);
  const cols = 10;
  const pad = 10;
  const ew = 28;
  const eh = 18;
  const startX = 34;
  const startY = 70;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      enemies.push({
        x: startX + c * (ew + pad),
        y: startY + r * (eh + pad),
        w: ew,
        h: eh,
        speed: 1 + level *0.2,
        direction: 1
      });
    }
  }

  return enemies;
}


// 🔹 Uppdaterar enemies (rörelse)
export function updateEnemies(enemies, canvasWidth, dt) {
  // Hur långt formationen har åkt utanför kanten (0 = inte alls)
  let overshoot = 0;

  enemies.forEach(enemy => {
    enemy.x += enemy.speed * enemy.direction * dt;

    if (enemy.x < 0) {
      overshoot = Math.max(overshoot, -enemy.x);
    } else if (enemy.x + enemy.w > canvasWidth) {
      overshoot = Math.max(overshoot, enemy.x + enemy.w - canvasWidth);
    }
  });

  if (overshoot > 0) {
    enemies.forEach(enemy => {
      // Flytta tillbaka innanför kanten så de inte vänder igen nästa bildruta
      enemy.x -= overshoot * enemy.direction;
      enemy.direction *= -1;
      enemy.y += 20;
    });
  }
}
