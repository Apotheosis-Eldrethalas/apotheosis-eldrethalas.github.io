# Positioning diagrams

Raid Boss Strats can show a **Positioning** card on a boss page. Officers add diagrams by putting a `positions` array on that boss in `strats.json`. The page draws the SVG. Do not paste image files or hand-written SVG.

Season 2 stays the default season. Season 2 and Season 3 diagrams use this same format.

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

Simple outlines still work: `circle`, `rect`, `ellipse`, `bridge`, `octagon`, `none`.

```json
"room": { "shape": "circle", "label": "crystal room" }
```

A traced arena uses `shape: "areas"`. Draw the real floor from the encounter map: walls, venom, water, void, platforms, ledges, bridges, pillars, and doors. Do not paste a map image.

Each area is one of:

| Field | Meaning |
| --- | --- |
| `k` | `floor`, `platform`, `ledge`, `bridge`, `venom`, `water`, `void`, `wall`, `pillar`, `door`, `pool` |
| `pts` | Polygon points, `[[x, y], ...]` |
| `d` | SVG path, for a curved wall or shore |
| `x`, `y`, `r` | Circle, used for pillars and round daises |
| `x`, `y`, `w`, `h` | Rectangle |
| `l`, `lx`, `ly` | Landmark label and where it sits |
| `fill`, `stroke` | Optional colors. Leave them off to use the terrain colors. |

`marks` can add an entrance arrow: `{ "k": "entrance", "x": 50, "y": 88, "l": "in" }`.

A single outline can also be `shape: "polygon"` with `pts`, or `shape: "path"` with `d`.

```json
"room": {
  "shape": "areas",
  "label": "Tomb of Ula'tek",
  "areas": [
    { "k": "venom", "pts": [[2, 4], [98, 4], [98, 88], [2, 88]] },
    { "k": "platform", "pts": [[39, 22], [61, 22], [76, 37], [76, 59], [61, 74], [39, 74], [24, 59], [24, 37]], "l": "platform", "lx": 50, "ly": 26 },
    { "k": "floor", "pts": [[44, 42], [56, 42], [56, 54], [44, 54]], "l": "serpent", "lx": 50, "ly": 48 }
  ]
}
```

Put the raid on the floor the fight actually uses. On Ula'tek that is one octagonal platform in a venom pool. The boss and her tail stand in the venom. Phase 2 uses the west and east corridors across the venom. The last phase splits the platform into four quarters.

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
| `wave` | Parallel bands sweeping from `x,y` to `x2,y2`. `spread` is half the band length, `n` is the band count, `gaps` skips band indexes. |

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

## Mechanic pictures

Each boss can have a `mechanics` array. The page draws a small ground picture for each one, shows it next to a matching cliff note or ability, and lists them on the Positioning card. Clicking a picture opens it large.

```json
"mechanics": [
  {
    "name": "Caustic Waves",
    "spell": 1292403,
    "icon": "inv_ability_poison_wave",
    "kind": "wave",
    "color": "#3dcc5a",
    "desc": "Green venom waves roll off the wing she pulls back.",
    "image": "",
    "clip": {
      "youtube": "iAhwG2Duau8",
      "start": 197,
      "end": 212,
      "credit": "Video: Squishei (YouTube)",
      "label": "Watch it"
    }
  }
]
```

| Field | Meaning |
| --- | --- |
| `name` | Ability name. A cliff note or ability chip that contains this name gets the thumbnail. |
| `spell` | Wowhead spell id. The page links `https://www.wowhead.com/spell=<id>`. |
| `icon` | Blizzard icon file name, shown from `https://wow.zamimg.com/images/wow/icons/large/<icon>.jpg`. |
| `kind` | `wave`, `cone`, `soak`, `pool`, `beam`, `spread`, `stack`, `ring`, or `circle`. This picks the drawing. |
| `color` | Drawing color. |
| `desc` | One sentence in our own words. |
| `video` | Optional public video URL. |
| `t` | Optional timestamp shown on the See it link, such as `2:10`. The URL should already include the time, for example `&t=130`. |
| `image` | Optional path to our own screenshot. Leave it empty to use the drawing. |
| `clip` | Optional YouTube clip, or a list of clips. The lightbox shows a Watch it button. The embed loads only after that click. |

A clip uses `youtube` (the video id), `start` and `end` in seconds, `credit`, and an optional `label`. The page embeds `https://www.youtube-nocookie.com/embed/<id>?start=<start>&end=<end>`. The thumbnail stays our own drawing and the spell icon. Do not use a YouTube thumbnail or a video frame. Only add a timestamp you have checked in the video.

Wowhead spell links on the strats pages use Wowhead's tooltip script, so hovering a spell link shows the icon and spell text.

To drop in an in-game screenshot later:

1. Save the file in `strats/img/`, for example `strats/img/ulatek-caustic-waves.jpg`. `addons/img/` also works if the file is already there.
2. Set `"image": "strats/img/ulatek-caustic-waves.jpg"` on that mechanic.
3. Bump `strats.json?v=` in `strats.js`.

Use only screenshots we took. Blizzard allows noncommercial use of our own in-game screenshots. Do not paste or hotlink Wowhead, Method, Icy Veins, or YouTube images.

## Rules for new diagrams

- Draw Heroic stands. Say so in the note when a Heroic rule changes the spot.
- One diagram per distinct stand. Add another when the raid moves.
- If sources disagree, set `disagree` and keep the drawing minimal.
- If the boss was not tested, set `untested` and draw only what the journal states.
- Do not copy a guide's picture or wording. Short labels, our own sentences.
- After editing `strats.json`, bump `strats.json?v=` in `strats.js`.
