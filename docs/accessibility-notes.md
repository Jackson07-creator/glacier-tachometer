# Accessibility Notes

Current interface accessibility features include semantic HTML buttons, visible keyboard focus styling, a descriptive canvas label, and reduced-motion CSS preferences.

## Manual review
- Navigate menu controls using Tab and Shift+Tab.
- Confirm the focused control has a clearly visible outline.
- Activate buttons with Enter and Space.
- Check that text remains readable at narrow viewport widths and browser zoom.
- Verify reduced-motion preferences suppress decorative transitions.

## Known limitation
The canvas contains the live game scene, which is primarily visual. The canvas fallback text and aria-label describe its purpose, but they do not expose every changing gauge or hazard to assistive technology. A future accessibility improvement could provide a synchronized textual status panel and non-color warning cues.