# Space Invaders

An arcade game inspired by Space Invaders that runs in the browser. It is built with HTML5 Canvas and plain JavaScript, with no frameworks or dependencies.

Shoot down the enemy waves before they reach you. Each new level brings more enemies that move faster, and enemies sometimes drop power-ups.

## Features

- **Levels:** when you clear a wave, the next one arrives with more and faster enemies.
- **Enemies shoot back:** you start with 3 lives and can have up to 5.
- **Power-ups:** each enemy you destroy has a 20% chance to drop one.

  | Icon | Power-up | Effect |
  |---|---|---|
  | 🟨 **R** | Rapid fire | Faster firing for 5 seconds |
  | 🟦 **M** | Multishot | Three bullets in a spread for 5 seconds |
  | 🟥 **+** | Extra life | +1 life (max 5) |
  | 🟧 **B** | Bomb | Clears all enemy bullets and destroys the bottom enemy row |

- **HUD:** shows your lives, score, high score, active power-ups with a countdown, and how many of each power-up you have collected.
- **High score:** saved in the browser with `localStorage`, so it carries over between sessions.
- **Same speed on every screen:** the game runs at the same speed on 60 Hz and 120/144 Hz monitors.

## Controls

| Key | Action |
|---|---|
| `←` / `A` | Move left |
| `→` / `D` | Move right |
| `Space` | Shoot (hold to keep firing) |

When the game is over, click **Reset Game** to start again.

## Installation

There is nothing to install and no build step. The game uses JavaScript modules (`import`/`export`), which do not work if you open `index.html` straight from disk (`file://`). You need to start a simple local web server.

1. **Clone the project**

   ```bash
   git clone https://github.com/AllanTran90/space-invader.git
   cd space-invader
   ```

2. **Start a local server.** Choose one of these options:

   - **Python** (preinstalled on macOS and most Linux systems):
     ```bash
     python3 -m http.server 8000
     ```
   - **Node.js**:
     ```bash
     npx serve .
     ```
   - **VS Code:** install the *Live Server* extension, right-click `index.html` and choose **Open with Live Server**.

3. **Open the game** in your browser, for example at [http://localhost:8000](http://localhost:8000). With `npx serve`, use the address shown in the terminal.

## Project structure

```
space-invader/
├── index.html          # Page with the canvas and the Reset button
├── main.js             # Entry point, starts the game
├── css/
│   └── style.css       # Page styling
├── core/
│   ├── game.js         # Starts the game and runs the game loop
│   ├── state.js        # All state for a game round (score, lives, level...)
│   ├── constants.js    # Shared game constants
│   ├── input.js        # Keyboard input
│   ├── collisions.js   # Bullets vs enemies/player, enemies reaching the player
│   └── utils.js        # Helper functions (collision check)
├── entities/
│   ├── player.js       # The player and its stats
│   ├── enemies.js      # Enemy waves and their movement
│   ├── bullets.js      # Player bullets (including multishot)
│   ├── enemyBullets.js # Enemy shooting and enemy bullets
│   └── powerups.js     # Power-up types and their effects
└── ui/
    └── render.js       # Draws the game, HUD and game over screen
```

## Built with

- HTML5 Canvas
- JavaScript (ES modules)
- CSS

## Author
Allan Tran