import { DEFAULT_PLAYER_STATS } from "./player.js";

const RAPID_FIRE_RATE = 50;
const RAPID_DURATION = 5000;

export function spawnPowerUp(x, y) {
  return {
    x,
    y,
    w: 20,
    h: 20,
    speed: 2,
    type: "rapid"
  };
}

export function updatePowerUps(powerUps, player, stats, overlapFn, canvasHeight, dt) {

  for (let i = powerUps.length - 1; i >= 0; i--) {

    powerUps[i].y += powerUps[i].speed * dt;

    if (overlapFn(powerUps[i], player)) {

      stats.fireRate = RAPID_FIRE_RATE;

      // Ny power-up förlänger effekten istället för att stapla timers
      clearTimeout(stats.rapidTimer);
      stats.rapidTimer = setTimeout(() => {
        stats.fireRate = DEFAULT_PLAYER_STATS.fireRate;
      }, RAPID_DURATION);

      powerUps.splice(i, 1);
    } else if (powerUps[i].y > canvasHeight) {
      powerUps.splice(i, 1);
    }
  }
}
