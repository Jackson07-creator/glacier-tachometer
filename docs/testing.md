# Manual Test Plan

This project currently uses manual browser testing. Run these checks after changes to input, timing, drawing, audio, or screen navigation.

## Navigation
- Load the page and verify the menu is visible.
- Open instructions, return to the menu, and open level selection.
- Start each level, exit to the menu, and start it again.

## Gameplay
- Test every documented key in both levels.
- Confirm RPM changes respond once per intended input and held controls stop after key release.
- Restart during active play and verify timers, gauges, hazards, and effects reset.
- Allow each mission to reach a win and a failure state.

## Browser lifecycle
- Switch tabs while a key is held, then return and verify the key is cleared.
- Resize the viewport and inspect the canvas and header.
- Test with sound enabled and disabled.

Record browser/version, level, steps, expected result, and actual result for any failure.