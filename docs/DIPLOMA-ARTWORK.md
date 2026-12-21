# Juljakten i Alfta — Completion Diploma Artwork (`v3.80`)

The personalized digital diploma system is configured in [diploma-data-v1.js](file:///G:/AI-Development/Projects/juljakten-alfta/adventure/diploma-data-v1.js) and rendered locally in [diploma-ui-v1.js](file:///G:/AI-Development/Projects/juljakten-alfta/adventure/diploma-ui-v1.js).

## Approved Alfta Sunrise Artwork Integrated
- **Active file:** `intro-v2/assets/dawn-alfta-nabban.webp` (reuses the approved authentic Alfta-towards-Nabban sunrise illustration — zero duplicate bytes in production export).
- **Composition:** Rendered dynamically inside `adventure/diploma-ui-v1.js` at **`2480×1754` px** (exact A4 landscape `297:210` ratio), blended seamlessly upward into warm ivory parchment beneath an antique-gold & forest-green ornamental border and circular Christmas achievement seal. No personalized text is baked into the background image.
- *(Previous local placeholder SVG remains untouched in `assets/diploma-v1/` for rollback safety.)*

## Privacy & Prize Verification Notice
- Diploma names and locally generated cryptographic reference IDs (`JJ26-XXXX-XXXX-XXXX`) are stored solely under `localStorage['juljakten.diplomas.v1']`.
- Nothing is transmitted externally.
- The local reference ID is **not** a secure prize redemption code and does not promise physical prizes.
- Each saved record includes `serverVerification: null` as an extension point for a future server-side verification system if ever approved.
