import { DEFAULT_PLAYER_STATS } from "./player.js";

export const EFFECT_DURATION = 5000;
const RAPID_FIRE_RATE = 50;
const MULTI_BULLET_COUNT = 3;

// Utseende för varje typ: färg + bokstav som ritas på power-upen
export const POWERUP_STYLES = {
  rapid: { color: "#FFD84D", label: "R" },
  multi: { color: "#4DD8FF", label: "M" },
  life:  { color: "#FF5C7A", label: "+" },
  bomb:  { color: "#FF9A3C", label: "B" }
};

const POWERUP_TYPES = Object.keys(POWERUP_STYLES);

export function spawnPowerUp(x, y) {
  return {
    x,
    y,
    w: 20,
    h: 20,
    speed: 2,
    type: POWERUP_TYPES[Math.floor(Math.random() * POWERUP_TYPES.length)]
  };
}

// Sätter en stat tillfälligt. En ny upplockning förlänger effekten
// istället för att stapla timers.
function applyTimedEffect(stats, stat, value, type) {
  const timerKey = type + "Timer";
  stats[stat] = value;
  // Sparas så att HUD:en kan visa hur länge effekten varar
  stats[type + "Until"] = performance.now() + EFFECT_DURATION;
  clearTimeout(stats[timerKey]);
  stats[timerKey] = setTimeout(() => {
    stats[stat] = DEFAULT_PLAYER_STATS[stat];
    stats[type + "Until"] = 0;
  }, EFFECT_DURATION);
}

export function clearPowerUpTimers(stats) {
  clearTimeout(stats.rapidTimer);
  clearTimeout(stats.multiTimer);
}

// Flyttar power-ups och hanterar upplockning.
// Effekter på spelarens stats sköts här. Alla upplockade typer returneras
// så att spelet kan räkna dem och hantera "life" och "bomb".
export function updatePowerUps(powerUps, player, stats, overlapFn, canvasHeight, dt) {
  const collected = [];

  for (let i = powerUps.length - 1; i >= 0; i--) {

    powerUps[i].y += powerUps[i].speed * dt;

    if (overlapFn(powerUps[i], player)) {
      const type = powerUps[i].type;

      if (type === "rapid") {
        applyTimedEffect(stats, "fireRate", RAPID_FIRE_RATE, "rapid");
      } else if (type === "multi") {
        applyTimedEffect(stats, "bulletCount", MULTI_BULLET_COUNT, "multi");
      }

      collected.push(type);

      powerUps.splice(i, 1);
    } else if (powerUps[i].y > canvasHeight) {
      powerUps.splice(i, 1);
    }
  }

  return collected;
}
