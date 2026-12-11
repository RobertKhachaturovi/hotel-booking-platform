# VERDANT Home — Custom 3D Cursor Spec

## Palette (cursor only)
| Token | Value | Usage |
|-------|--------|--------|
| Mint glow | `#5CFFB1` / `rgba(92,255,177,*)` | Halo, ring, trail, ripple |
| Emerald glass | `rgba(31,175,122,0.55)` | Tower body |
| Deep ink | `#04120D` | Tower shading |
| Gold accent | `rgba(217,185,106,0.9)` | Roof, key bow/shaft |
| Spotlight | `rgba(31,175,122,0.18)` @ 420px | Page follow |

No white fills on cursor art (labels use mint only).

## Sizes
| Element | Size |
|---------|------|
| Main tower / key | 40×40px |
| Halo blur | 24px |
| Ring (default) | 36px dia, 1px border |
| Ring (link/drag expanded) | 64px dia |
| Input bar | 3×22px |
| Trail particle | 4–8px → 0 over 600ms |
| Click ripple | 12px → ~6× scale in 480ms |
| Spotlight | 420px radial |

## Timing & easing
| Motion | Duration / lag |
|--------|----------------|
| Main cursor follow | ~80ms lag, `cubic-bezier(0.22, 1, 0.36, 1)` on ring size |
| Ring follow | ~140ms lag |
| Tower Y spin (default) | 6s / revolution |
| Tower Y spin (link hover) | 2.2s / revolution |
| Key spin (card hover) | 4s default, 1.8s on card |
| Trail particle life | 600ms |
| Idle float-up | after ~8 idle frames, vy −0.35 |
| Click burst | 8 particles, 300ms life |
| Ripple | 480ms |

## Cursor frames (states)
1. **default** — Rotating emerald glass tower + 36px mint ring + halo.
2. **link** — Ring 64px + fill `rgba(92,255,177,0.12)`; label `Book` (`.btn-primary`, header CTA) or `View`; faster tower spin.
3. **card** — Gold 3D key + ring label `View Rooms` (`app-hotel-card`).
4. **drag** — Ring 64px, label `Drag` + ↻; tower hidden (`[data-cursor-zone="hero-hotel"]`).
5. **input** — Mint vertical bar; ring follows; `input`, `select`, `textarea`, `[data-cursor-zone="search"]`.
6. **click** — Mint ripple + 8-particle burst (additive to current frame).

## Hero extras
- Spotlight: CSS vars `--spot-x`, `--spot-y` on `.home-cursor-root`.
- Parallax floats: `[data-hero-parallax]` + optional `data-hero-depth="0.5–1.5"`, `data-hero-parallax="away"`.
- Hero hotel drag: rotates `.hero-hotel-3d__scene` on pointer drag over zone.

## Disable
- `max-width: 390px`, `(pointer: coarse)`, or `(hover: none)` → system cursor, no overlay.

## Blend
- Cursor layer: `mix-blend-mode: screen`.
