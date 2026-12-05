# Contributing

Small, focused changes are easiest to review.

## Before changing code
- Read README.md and the relevant notes in docs/.
- Identify which mission and controls a change affects.
- Preserve the no-build-step workflow unless a dependency is justified.

## During development
- Keep simulation updates separate from drawing where practical.
- Use requestAnimationFrame for the animation loop.
- Reset newly introduced mission state in startGame.
- Keep keyboard behavior consistent with the control reference.
- Treat audio as optional and handle browser restrictions gracefully.

## Before submitting
- Run the manual checks in docs/testing.md.
- Update README or docs when controls or mission rules change.
- Describe the user-visible behavior in the commit message.