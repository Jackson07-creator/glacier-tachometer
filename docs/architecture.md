# Architecture

Glacier Tachometer is a client-side browser game. The HTML file defines the screens and canvas, the stylesheet controls presentation, and game.js owns the runtime.

## Runtime flow

1. The browser loads index.html, style.css, and game.js.
2. The script caches screen and canvas elements, initializes visual particles, and registers input listeners.
3. The menu calls the screen-navigation functions.
4. startGame(level) resets mission state and starts the requestAnimationFrame loop.
5. The loop updates simulation state using elapsed frame time, then draws the current scene.
6. A terminal mission state stops active gameplay and presents the result screen.

## Main state groups

- Navigation: currentLevel, running, gameResult.
- Machine simulation: rpm1, rpm2, governor, angle1, angle2.
- Mission timing: timeLeft, elapsed, lastTime.
- Level 2 hazards: tokenX, gustTimer, gustActive, gustDuration, shieldActive.
- Presentation: snow, particles, visualTime, screenShake, warningActive.
- Audio and input: audioContext, soundEnabled, keys.

## Design boundary

There is no server, account system, persistence layer, or build pipeline. Keep gameplay state in the game module and avoid adding external dependencies unless a feature clearly needs them.