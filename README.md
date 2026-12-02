# Glacier Tachometer — G1637

Glacier Tachometer is a browser-based 2D action-puzzle game built with HTML, CSS, JavaScript, and the HTML5 Canvas API. Players manage the speed of mechanical flywheels in a frozen alpine facility and protect an energy token during a dangerous wind event.

## Game overview

The project contains two missions:

### Level 01 — Training Chamber
- Control a pair of coupled flywheels.
- Use the governor to help stabilize machine speed.
- Keep both RPM readings below the redline.
- Survive the 30-second mission timer.

### Level 02 — Glacier Bridge
- Manage two independent flywheel lanes.
- Watch for periodic wind gusts.
- Hold the shield control to protect the moving energy token during a gust.
- Keep both machines below redline and survive for 45 seconds.

## Controls

| Input | Action |
|---|---|
| A / D | Decrease / increase the Level 1 or Lane 1 RPM |
| Left / Right Arrow | Decrease / increase Lane 2 RPM in Level 2 |
| Space | Toggle the Level 1 governor; hold to shield the token in Level 2 |
| G | Toggle the Level 2 automatic governor |
| R | Restart the current mission |
| M | Toggle sound on or off |

## RPM guidance

- **Safe:** below 85 RPM
- **Warning:** 85–109 RPM
- **Redline:** 110 RPM or higher; reaching the redline fails the mission

Use the on-screen gauges and warning banner to monitor machine speed. The governor helps move the flywheels toward a stable operating speed, but players should continue watching both readings.

## How to run

No package manager, build step, or server is required.

1. Clone or download this repository.
2. Open the project folder.
3. Open `index.html` in a modern desktop browser.
4. Select **Play Game**, choose a level, and follow the on-screen guide.

For the best experience, use a desktop browser with keyboard input and enable audio if desired.

## Project files

- `index.html` — menu screens, instructions, canvas, and script loading
- `style.css` — page layout and visual styling
- `game.js` — game state, controls, animation, drawing, sound, and mission logic

## Technology

- HTML5
- CSS3
- Vanilla JavaScript
- HTML5 Canvas
- Web Audio API

## Notes

This is a client-side learning project. Game progress is held in memory during the current browser session; no account or backend service is required.

---

**Project code:** G1637  
**Project name:** Glacier Tachometer
