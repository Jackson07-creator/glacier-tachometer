# Manual Test Checklist

Use this checklist after changing the game. These are manual test cases; check each item only after performing it in a browser.

## Launch and navigation
- [ ] Open `index.html` in a current desktop browser.
- [ ] Confirm the main menu and title render without console errors.
- [ ] Open **How to Play**, verify the controls are readable, then return to the menu.
- [ ] Open level selection and start each level.

## Level 1 — Training Chamber
- [ ] Confirm both RPM gauges start near their initial values.
- [ ] Press A and D and verify lane 1 speed responds.
- [ ] Toggle the governor with Space and verify its status indicator changes.
- [ ] Confirm the warning appears as either gauge enters the warning range.
- [ ] Confirm reaching the redline ends the mission as a failure.
- [ ] Confirm surviving the timer shows the Level 1 success screen.
- [ ] Select Continue and verify Level 2 starts with fresh state.

## Level 2 — Glacier Bridge
- [ ] Verify A/D control lane 1 and Left/Right control lane 2.
- [ ] Verify G toggles the automatic governor.
- [ ] Hold Space during a gust and verify the token shield appears.
- [ ] Release Space and confirm the shield deactivates.
- [ ] Confirm an unprotected token can move toward the crevasse.
- [ ] Confirm the token reaching the danger boundary ends the mission.
- [ ] Confirm surviving the timer displays the completion screen.

## Restart, audio, and focus
- [ ] Press R during either level and confirm the level resets.
- [ ] Use M to toggle sound on and off.
- [ ] Switch to another browser tab while a key is held, return, and verify controls are no longer stuck.
- [ ] Confirm arrow-key gameplay input does not scroll the page while the game is active.

## Layout and accessibility
- [ ] Check the menu at desktop and narrow mobile viewport widths.
- [ ] Confirm the canvas remains visible without horizontal overflow.
- [ ] Navigate menu buttons with Tab and activate them with Enter.
- [ ] Check that the browser can display the page if Canvas is unavailable.

## Reporting a problem

When recording a bug, include the browser, level, steps to reproduce, expected result, and actual result. Mention whether the issue happens every time or intermittently.
