# Raid notes export (APONOTES)

Plain-text dump of one raid's notes from the Raid Boss Strats tab. Officers paste it into a WoW edit box so Raid Tools and Boss Timeline can import it. The website writes this format; addon import is separate.

## Goals

- Easy to parse in Lua (`strsplit` on `~`, one record per line).
- Safe in a WoW edit box: the `|` character is never written (WoW treats `|` as an escape).
- Stable boss ids from `strats.json`.

## Transport

- Encoding: UTF-8 plain text.
- Records: one per line. Lines are separated by `\n`. A trailing newline after `END` is optional.
- Fields: separated by `~` (U+007E).
- Maximum line length: **under 250 characters** (249 or fewer). Longer note text is split across several `L` lines that repeat the same `bossId`, `kind`, `role`, and `hc` fields.
- The website never emits `|`. Any `|` in source text is replaced with `/`.
- Any `~` in source text is replaced with `-`, so a field split never sees an extra separator.
- HTML is stripped. Images are omitted.
- Newlines and tabs inside a note become spaces. Runs of whitespace collapse to one space.

## Versioning

The header is `APONOTES~<major>~...`. This document describes **major version 1**.

- Addons **must reject** a payload whose first line is not `APONOTES`, or whose major version is not `1`.
- Addons **must ignore** `L` lines whose `kind` they do not recognise, and any future record type they do not recognise. Unknown kinds are not an error.
- Extra fields after the documented ones, if a later minor revision adds them, should be ignored when the major version is still `1`. A change that breaks this layout needs a new major version.

## Records

### Header

```
APONOTES~1~<seasonId>~<raidId>~<raid name>~<ISO date>
```

| Field | Meaning |
| --- | --- |
| `APONOTES` | Magic string. |
| `1` | Major version. |
| `seasonId` | Season id from `strats.json` (`s1`, `s2`, `s3`, …). |
| `raidId` | Raid id from `strats.json`. |
| `raid name` | Display name of the raid. |
| `ISO date` | Export date as `YYYY-MM-DD` (UTC). |

### Boss

```
BOSS~<bossId>~<order>~<boss name>
```

| Field | Meaning |
| --- | --- |
| `bossId` | Boss id from `strats.json`. |
| `order` | 1-based pull order in that raid. |
| `boss name` | Display name. |

Bosses appear in raid order. Every `L` line for a boss follows that boss's `BOSS` line and comes before the next `BOSS` line.

### Line

```
L~<bossId>~<kind>~<role>~<hc 0/1>~<text>
```

| Field | Meaning |
| --- | --- |
| `bossId` | Same id as the current `BOSS` line. |
| `kind` | `cliff`, `lust`, `role`, `wipe`, or `officer`. |
| `role` | `all`, `tank`, `healer`, or `dps`. |
| `hc` | `1` if the source line was a Heroic addition (`HC: ` prefix on the site), otherwise `0`. The `HC:` marker is **not** copied into `text`. |
| `text` | Note text after escaping. |

Kinds:

| kind | Source on the site | Default role |
| --- | --- | --- |
| `cliff` | Cliff notes shown on the boss page: officer custom cliff from the sheet when present, otherwise the `strats.json` default. The `[T]` / `[H]` / `[D]` prefix is stripped from `text`. | See cliff roles below. |
| `lust` | Heroism / Bloodlust call (officer custom hero line when present, otherwise `hero` in `strats.json`). | `all` |
| `role` | Tank, healer, and Raid & DPS guide bullets. | `tank`, `healer`, or `dps` |
| `wipe` | "What wipes us" bullets. | `all` |
| `officer` | Officer note **text** only. Pictures are skipped. Included only when an officer exports with "Include officer notes" ticked. | `all` |

Cliff roles:

- `[T]` → `tank`
- `[H]` → `healer`
- `[D]` → `dps`
- `[THD]`, no prefix, or a mix such as `[TH]` / `[TD]` / `[HD]` → `all`

Within a boss, lines are written in this order: cliff, lust, role (tank, then healer, then DPS), wipe, officer.

Optional export filters on the website (they only change which `L` lines are written):

- Include Heroic lines: when off, every line with `hc` `1` is omitted.
- Include role notes: when off, every `kind` `role` line is omitted.
- Include officer notes: shown only to officers; when off, every `kind` `officer` line is omitted.

### End

```
END~<line count>
```

`line count` is the total number of lines in the payload, **including** the `APONOTES` header and the `END` line itself.

## Escaping rules

Apply to every text field (`raid name`, `boss name`, `text`, and ids if they ever contain these characters):

1. Strip HTML tags and decode entities to plain text.
2. Replace every `|` with `/`.
3. Replace every `~` with `-`.
4. Flatten newlines and tabs to spaces and trim.

The record type tokens (`APONOTES`, `BOSS`, `L`, `END`) and the `~` separators are the only structure. After escaping, a parser can split each line on `~` and take field 6 of an `L` line as the rest of the line (the text itself never contains `~`).

## Example (2 bosses)

Season 2, The Venomous Abyss, first two bosses, default filters (Heroic lines and role notes included, no officer notes). Date in this sample is `2027-01-01`. Cliff text is the `strats.json` default.

```
APONOTES~1~s2~venomous~The Venomous Abyss~2027-01-01
BOSS~nekzali~1~Nek'zali the Soulcoiler
L~nekzali~cliff~dps~0~NOTHING REACHES THE WELL. Strip Amani shields with magic, then kill.
L~nekzali~cliff~tank~0~Tank 30+ yards out, nobody in the Possession Barrage line.
L~nekzali~cliff~healer~0~Dispel Essence Rend at the SIDE: the puddles come back in Phase 2.
L~nekzali~cliff~all~0~Zero Ritual Burn stacks going into Soulcoil Ignition. Healer cooldowns.
L~nekzali~cliff~dps~0~Intermission: melee soak Hungering Pyre, burn corpses, kill both Echoes.
L~nekzali~lust~all~0~Pop Hero in Phase 2 (after the intermission): it is a race against her energy
L~nekzali~role~tank~0~Hollowing Strikes: each stack is 5% less healing and absorbs on you. Swap at about 30–40%.
L~nekzali~role~tank~0~Stay 30+ yards out for Possession Barrage, with the line to you clear of players.
L~nekzali~role~healer~0~Soulcoil Ignition is the big Phase 1 cooldown moment; each Soulcoil Rite is a raid Shadow hit with a stacking DoT.
L~nekzali~role~healer~0~Corpse Blight: dead Amani explode for raid Plague damage plus a stacking DoT.
L~nekzali~role~healer~0~Uncoiling is constant raid damage in Phase 2.
L~nekzali~role~healer~0~Dispel Essence Rend (magic) away from the raid: dispelling in the middle drops puddles where people need to walk.
L~nekzali~role~dps~0~Break Restless Amani shields with magic damage, then kill them before the well.
L~nekzali~role~dps~0~Melee soak Hungering Pyre; everyone else kites Slithering Flame over corpses.
L~nekzali~role~dps~0~Kill both Echoes of Jawae to end the intermission.
L~nekzali~role~dps~0~Keep the Possession Barrage line clear, stay out of Soul Transfer, dodge Anguished Echoes and the moving puddles.
L~nekzali~wipe~all~0~Several Amani reach the well.
L~nekzali~wipe~all~0~Going into Soulcoil Ignition with Ritual Burn stacks.
L~nekzali~wipe~all~0~Standing in the Possession Barrage line, or the tank too close.
L~nekzali~wipe~all~0~Weak AoE in the intermission so corpses pile up.
L~nekzali~wipe~all~0~Puddles left in walking paths for Phase 2.
L~nekzali~wipe~all~0~Too slow: she reaches 100 energy.
BOSS~sentinels~2~Entombed Sentinels
L~sentinels~cliff~tank~0~GOLEMS 40+ YARDS APART. Together they take 99% less damage.
L~sentinels~cliff~dps~0~Keep their health even: Stasis refunds the difference.
L~sentinels~cliff~all~0~Stasis pairs: your orbs + partner's orbs = exactly 4.
L~sentinels~cliff~all~0~Red side: soak Unstable Miasma together, then spread.
L~sentinels~cliff~healer~0~Dispel Blood Venom at the edge, NOT on cooldown.
L~sentinels~lust~all~0~Pop Hero on pull
L~sentinels~role~tank~0~Green golem: Empowering Slam adds 15% Physical damage per slam on the same target and only resets on a new target: swap hard.
L~sentinels~role~tank~0~Red golem: Bloodvenom Injection is a Physical hit plus a stacking 40-second Shadow DoT. Swap before the stacks get scary.
L~sentinels~role~tank~0~The red tank drops a big puddle when Bloodvenom Injection expires: walk somewhere safe first.
L~sentinels~role~tank~0~Trade golems at every intermission.
L~sentinels~role~healer~0~Contaminate (from Venom Coagulation) hits the raid every 3 seconds until the slime dies.
L~sentinels~role~healer~0~Noxious Blast from ignored Toxic Droplets and Cultivated Burst from bad pairs are huge.
L~sentinels~role~healer~0~Blighted Blood is a dispellable Shadow DoT. HC: it leaves a growing pool, so don't dispel on cooldown: dispel players at the edge.
L~sentinels~role~dps~0~Spread the Toxic Droplets out: one or two each.
L~sentinels~role~dps~0~Kill the Venom Coagulation slime first on the green side.
L~sentinels~role~dps~1~Stay out of the Living Venom return line.
L~sentinels~role~dps~0~Soak Unstable Miasma together, then spread.
L~sentinels~wipe~all~0~Golems within 40 yards.
L~sentinels~wipe~all~0~Uneven health that Stasis refunds.
L~sentinels~wipe~all~0~Wrong Stasis pairs.
L~sentinels~wipe~all~0~Late or missed Unstable Miasma soaks.
L~sentinels~wipe~all~0~Venom Coagulation left alive.
L~sentinels~wipe~all~0~Blood Venom pools in the playable space.
END~49
```

Notes on the sample:

- `30–40%` keeps the source en dash. Only `|` and `~` are rewritten.
- The healer line `Blighted Blood is a dispellable Shadow DoT. HC: it leaves a growing pool...` keeps `HC:` in the text because the marker is not at the start of the line. Only a leading `HC: ` sets `hc` to `1`.
- `Stay out of the Living Venom return line.` is a leading `HC:` line, so `hc` is `1` and the prefix is gone.

## Lua sketch

```lua
local function ParseApoNotes(text)
  local lines = { strsplit("\n", text) }
  local header = { strsplit("~", lines[1] or "") }
  if header[1] ~= "APONOTES" then return nil, "not APONOTES" end
  if header[2] ~= "1" then return nil, "unsupported version" end
  -- header[3]=seasonId, header[4]=raidId, header[5]=raid name, header[6]=ISO date
  for i = 2, #lines do
    local line = lines[i]
    if line ~= "" then
      local kind = strsplit("~", line)
      if kind == "BOSS" then
        -- BOSS, bossId, order, boss name
      elseif kind == "L" then
        local _, bossId, noteKind, role, hc, noteText = strsplit("~", line, 6)
        if noteKind == "cliff" or noteKind == "lust" or noteKind == "role"
            or noteKind == "wipe" or noteKind == "officer" then
          -- use the line
        end
        -- unknown noteKind: ignore
      elseif kind == "END" then
        -- optional: check line count
      end
      -- unknown record type: ignore
    end
  end
end
```

`strsplit("~", line, 6)` keeps the note text in the last capture even if a future revision added fields; version 1 `L` lines have exactly six fields.
