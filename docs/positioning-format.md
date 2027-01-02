# Positioning diagrams

Raid Boss Strats can show a **Positioning** card on a boss page. Officers add diagrams by putting a `positions` array on that boss in `strats.json`. The page draws the SVG. Do not paste image files or hand-written SVG.

Season 2 stays the default season. Add Season 2 diagrams in a later change, using this same format.

## Where it lives

```json
{
  "id": "azhemoth",
  "name": "Azhemoth",
  "positions": [ ]
}
```

Each entry is one distinct stand: a stage, an intermission, a soak, or an add phase.

| Field | Required | Meaning |
| --- | --- | --- |
| `title` | yes | Heading on the diagram. |
| `phase` | yes | Short tab label, such as `Stage 1` or `Intermission`. |
| `note` | yes | One or two sentences in our own words. |
| `room` | yes | Room outline. A string or `{ "shape", "label" }`. |
| `zones` | no | Danger, safe ground, pools, spread rings, stack rings, beams, cones. |
| `units` | no | Boss, tanks, groups, adds, crystals, orbs, cannons, objects. |
| `markers` | no | Raid markers. |
| `arrows` | no | Movement. |
| `labels` | no | Free text on the drawing. |
| `ptr` | no | `true` shows **PTR, may change**. Season 3 diagrams show this anyway. |
| `untested` | no | `true` shows **untested**. Use this when the boss was not played. |
| `disagree` | no | Short note when guides disagree. Shown under the diagram. |

## Grid

Every `x` and `y` is a number from 0 to 100. `x` grows to the right. `y` grows downward. The drawing is a schematic, not a measured map.

## Room shapes

`circle`, `rect`, `ellipse`, `bridge`, `octagon`, `none`.

```json
"room": { "shape": "circle", "label": "crystal room" }
```

## Units

```json
{ "k": "boss", "x": 50, "y": 44, "l": "Azhemoth" }
{ "k": "T1", "x": 46, "y": 52 }
{ "k": "T2", "x": 54, "y": 52 }
{ "k": "melee", "x": 50, "y": 58, "r": 6, "l": "Melee" }
{ "k": "ranged", "x": 28, "y": 40, "l": "Ranged" }
{ "k": "healer", "x": 50, "y": 68 }
{ "k": "raid", "x": 50, "y": 60, "l": "Stack" }
{ "k": "add", "x": 20, "y": 46, "l": "Unbound" }
{ "k": "crystal", "x": 22, "y": 32, "l": "crystal" }
{ "k": "orb", "x": 22, "y": 36, "l": "orb" }
{ "k": "cannon", "x": 16, "y": 36, "l": "Cannon" }
{ "k": "object", "x": 50, "y": 18, "l": "Mainframe" }
```

`r` is optional size. Group kinds (`melee`, `ranged`, `healer`, `raid`) draw a small clump.

## Zones

Circles use `x`, `y`, `r`. Boxes use `x`, `y`, `w`, `h` (top-left corner). Cones and beams use `x`, `y`, `x2`, `y2`, and optional `spread`.

| `k` | Use |
| --- | --- |
| `danger` | Stand out. |
| `safe` | Safe ground or a dome. |
| `pool` | Pool or leftover patch. |
| `spread` | Dashed spread ring. |
| `stack` | Dashed stack or soak ring. |
| `eclipse` | Dark floor zone. |
| `beam` | Beam or lane of damage. |
| `lane` | Suggested path. |
| `cone` | Frontal or breath. |

Optional: `l` label, `c` color, `o` opacity, `dash` true.

## Markers

Standard raid markers and colors:

| `k` | Color |
| --- | --- |
| `star` | yellow |
| `circle` | orange |
| `diamond` | purple |
| `triangle` | green |
| `moon` | blue |
| `square` | blue |
| `cross` | red |
| `skull` | white |

```json
{ "k": "star", "x": 16, "y": 22, "l": "left wall" }
```

## Arrows and labels

```json
{ "x": 30, "y": 38, "x2": 16, "y2": 24, "l": "to wall" }
{ "x": 50, "y": 16, "l": "short label", "a": "middle" }
```

Arrow options: `c` color, `dash` true, `lx` / `ly` label nudge.

## Rules for new diagrams

- Draw Heroic stands. Say so in the note when a Heroic rule changes the spot.
- One diagram per distinct stand. Add another when the raid moves.
- If sources disagree, set `disagree` and keep the drawing minimal.
- If the boss was not tested, set `untested` and draw only what the journal states.
- Do not copy a guide's picture or wording. Short labels, our own sentences.
- After editing `strats.json`, bump `strats.json?v=` in `strats.js`.
