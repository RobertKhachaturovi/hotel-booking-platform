# VERDANT Home Cursor — Changelog

## 2026-10-14 — Three.js hotel canvas
- Ported standalone VERDANT scroll-driven WebGL hotel (`three`) as `VerdantHotelCanvasComponent`.
- Scroll + pointer parallax camera; drag on hero zone rotates the tower via `VerdantHotelSceneService`.
- Home scroll stages + glass story cards; hidden on touch / ≤700px (same as reference HTML).

## Added
- `VerdantHomeCursorComponent` — fixed overlay with 6 interaction frames (default tower, link, card key, drag ring, input bar, click ripple/burst).
- Pointer follow with ~80ms / ~140ms exponential lag, velocity-based 3D tilt (±20°).
- Mint particle trail (600ms fade; idle float-up when the pointer stops).
- Page spotlight via `--spot-x` / `--spot-y` on `.home-cursor-root`.
- Hero 3D glass hotel tower with drag-to-rotate (`rotateY`).
- Hero parallax floats (orbs, leaf, key card) reacting to cursor (≤20px).
- Featured `app-hotel-card` 3D tilt toward cursor on home when custom cursor is active.
- `CURSOR_SPEC.md` — sizes, colors, timings, frame definitions.

## Home page
- Wrapped content in `.home-cursor-root`; hides system cursor on capable desktop pointers.
- Hero split into copy + visual column (layout only; same typography/colors).
- Input cursor state uses header search + native form fields when focused.

## Rules
- Disabled for `max-width: 390px`, `(pointer: coarse)`, `(hover: none)`.
- Glow layer uses `mix-blend-mode: screen`; palette limited to emerald, mint, gold accents.
