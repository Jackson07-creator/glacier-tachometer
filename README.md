# Glacier Tachometer — G1637

A browser-based 2D action-puzzle game about operating machinery in a dangerous alpine environment. Players regulate flywheel speed, keep the machines below their redline, and protect an energy token from sudden wind gusts.

## Missions

### Level 01 — Training Chamber
- Control two coupled flywheels.
- Use the governor to help stabilize the machine speed.
- Keep both RPM readings below the 110 RPM redline until the timer ends.
- Use the A and D keys to adjust the primary machine.

### Level 02 — Glacier Bridge
- Control two independent machine lanes.
- Protect the energy token while wind gusts push it toward the crevasse.
- Keep both machines below the redline and survive the mission timer.
- Use the shield during gusts and the automatic governor to manage speed.

## Controls

| Input | Action |
|---|---|
| A / D | Decrease / increase lane 1 RPM |
| Left / Right Arrow | Decrease / increase lane 2 RPM (Level 2) |
| Space | Toggle governor (Level 1); hold to shield token (Level 2) |
| G | Toggle automatic governor (Level 2) |
| R | Restart the current level |
| M | Toggle sound |

## Gameplay tips

1. Watch the gauges rather than relying only on the machine animations.
2. The green gauge range is safer; yellow indicates a warning and red is the redline.
3. In Level 2, prepare to hold Space when a wind gust begins.
4. Use short, deliberate steering adjustments to avoid letting RPM climb too high.
5. If a mission fails, restart and try a steadier control rhythm.

## Run locally

No build tools or package installation are required.

1. Download or clone this repository.
2. Keep `index.html`, `style.css`, and `game.js` in the same folder.
3. Open `index.html` in a modern desktop browser.
4. Allow audio after interacting with the game if your browser requests permission.

## Technology

- HTML5 for the page structure
- CSS3 for the interface
- JavaScript for game state, input, animation, and sound
- HTML Canvas 2D API for rendering

## Project details

- **Project code:** G1637
- **Title:** Glacier Tachometer
- **Genre:** Action puzzle
- **Version label in game:** 1.0

## Known gameplay notes

The game uses a fixed 1000 × 600 logical canvas and scales it to the available page area. Keyboard controls are intended for desktop play. Browser audio may remain silent until the first user interaction, depending on browser autoplay rules.

---

Made as a standalone browser game.