const GAME_KEYS = [" ", "arrowleft", "arrowright", "arrowup", "arrowdown"];

// Lyssnar på tangentbordet och returnerar ett Set med de tangenter
// som hålls nere just nu (i gemener, t.ex. "a", "arrowleft", " ").
export function setupInput() {
  const keys = new Set();

  window.addEventListener("keydown", e => {
    const key = e.key.toLowerCase();

    // Förhindra att sidan scrollar när man spelar
    if (GAME_KEYS.includes(key)) {
      e.preventDefault();
    }
    keys.add(key);
  });

  window.addEventListener("keyup", e => {
    keys.delete(e.key.toLowerCase());
  });

  return keys;
}
