# Gameplay Logic Reference

This note describes the current values and rules implemented in `game.js`. If the game balance changes, update this page alongside the code.

## Shared machine rules

- Both machine RPM values begin at 55 when a level starts.
- RPM is constrained to the 0–140 range.
- The warning state begins at 85 RPM.
- Reaching 110 RPM on either machine causes mission failure.
- The governor moves a machine toward a target of 65 RPM.
- The mission timer counts down while the game is running.

## Level 1 — Training Chamber

| Setting | Current value |
|---|---:|
| Mission duration | 30 seconds |
| Manual adjustment | 45 RPM units per second |
| Unassisted drift | +8 RPM units per second |
| Coupling response | Secondary wheel follows primary wheel |
| Governor target | 65 RPM |

A and D adjust the first flywheel. The second flywheel follows the first through a smoothing response. Space toggles the governor.

## Level 2 — Glacier Bridge

| Setting | Current value |
|---|---:|
| Mission duration | 45 seconds |
| Lane 1 manual adjustment | 55 RPM units per second |
| Lane 2 manual adjustment | 55 RPM units per second |
| Lane 1 unassisted drift | +9 RPM units per second |
| Lane 2 unassisted drift | +11 RPM units per second |
| Governor target | 65 RPM |

A and D control lane 1. Left and Right control lane 2. G toggles the governor for both lanes.

## Energy token and wind

- The token starts at horizontal canvas position 500.
- It drifts slowly toward the crevasse during calm conditions.
- The first gust is scheduled after the initial gust delay; later gusts use the reset interval in the game loop.
- A gust lasts 2.5 seconds.
- While a gust is active, an unshielded token is pushed toward the crevasse.
- Holding Space activates the shield and prevents gust-driven movement during that period.
- The token reaching position 900 ends the mission in failure.

## Timing and rendering

The game uses `requestAnimationFrame` for its main loop. Frame delta is capped at 0.05 seconds to avoid large simulation jumps after a delayed frame. The canvas uses a 1000 × 600 logical drawing area.

These are implementation details, not a promise of identical timing on every device. Browser scheduling and display refresh rates can affect how smoothly the game appears.
