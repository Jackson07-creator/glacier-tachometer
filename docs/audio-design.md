# Audio Design

Sound is optional and is controlled by the M key. The game uses the Web Audio API to synthesize short tones for interface feedback, warnings, wind, shielding, victory, and failure.

## Browser behavior
Browsers may suspend audio until a user gesture. Audio initialization is therefore attempted from gameplay interaction, and failures should not prevent the simulation from running.

## Testing
- Start a mission after interacting with the page.
- Toggle sound off and confirm gameplay continues normally.
- Toggle sound on and confirm audio resumes where supported.
- Test in a browser with audio output unavailable or blocked.

Keep sound effects short and moderate in volume. Avoid creating audio nodes continuously from the render path.