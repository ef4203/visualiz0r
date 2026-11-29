# TODO

## Medium effort, high value

- [ ] **Installable offline PWA.** The docs require `npm run dev` at the gig. The app is a static SPA and HTTPS satisfies the microphone requirement, so a manifest and a small service worker would let someone open an app icon with no internet and no terminal.
- [ ] **Tab/system audio capture** via `getDisplayMedia({ audio: true })`. Covers "music on the same laptop" without installing BlackHole or VB-Cable, at least for browser-based players.
- [ ] **Demo audio source** on the setup screen, to try the visuals without hardware and as a deterministic input for testing.
- [ ] **Place the stage on the external display directly** with the Window Management API (Chromium). Removes the "drag the window first, then press F" step that the display-setups and troubleshooting docs spend a lot of space on.
- [ ] **Auto-cycle mode.** An "Auto" entry in the visual menu that switches every N bars with a dip-to-black transition. The same transition also softens manual switches.
- [ ] **Shared bar/phase clock in `BeatState`.** A tempo-locked `phase` and `bar` would replace each visual counting onsets itself (`tileStrobe.ts`, `psychedelic.ts`) and keep pulses in time through missed onsets. Touches the audio core, so higher risk.

## Bugs and gaps

- [ ] **Developer docs.** `docs/README.md` has no developer section. Document the conventions for visuals: no allocations in `draw`, use `beat.bpm` when known, use the shared palette.

## Out of scope (to keep the app small)

Per-visual settings panels, a plugin loader UI, a WebGL rewrite, video export and MIDI mapping.
