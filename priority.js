/* Rotation tiles > Priority: a short "what to press after the opener" per spec, plus what changes during the big
   cooldown, the procs to react to, and the filler. Written from the current Icy Veins / Method guides (single target,
   raid). Keyed by Warcraft Logs class|spec. Keep it short: the guide link has the full version. */
const ROT_GUIDE = {
  'DemonHunter|Havoc': { src: 'https://www.icy-veins.com/wow/havoc-demon-hunter-pve-dps-rotation-cooldowns-abilities', ver: '12.1.5 (Season 2), Aldrachi Reaver',
    pri: ['The Hunt (spend Reaver\'s Glaive procs first)', 'Metamorphosis once Eye Beam and Death Sweep are both on cooldown', 'Felblade when Inertia is ready (Fel Rush if not)', 'Vengeful Retreat, lined up with Eye Beam', 'Reaver\'s Glaive with no Rending Strike / Glaive Flurry up, then Chaos Strike to mark', 'Immolation Aura at 2 charges', 'Eye Beam', 'Essence Break (hold if Eye Beam is under ~4s away)'],
    burst: ['During Metamorphosis', ['Go in with as much Fury as you can', 'Have Blade Dance and Eye Beam on cooldown first', 'Death Sweep x2, then Annihilation, to use up Demonsurge', 'Hold The Hunt for Abyssal Gaze']],
    procs: ['Demonsurge up: Death Sweep / Annihilation before Eye Beam', 'Reaver\'s Glaive ready: use it before The Hunt'],
    fill: ['Chaos Strike / Annihilation with Fury', 'Felblade to build Fury', 'Fel Rush only if nothing else'] },
  'DemonHunter|Vengeance': { src: 'https://www.icy-veins.com/wow/vengeance-demon-hunter-pve-tank-rotation-cooldowns-abilities', ver: '12.1.5 (Season 2)',
    pri: ['Reaver\'s Glaive (unless mid Art of the Glaive combo)', 'Fracture into Soul Cleave', 'Sigil of Spite on cooldown', 'Fiery Brand (keep a charge if you need it as a defensive)', 'Metamorphosis (not with 2+ Voidfall)', 'Spirit Bomb at 5+ Soul Fragments', 'Soul Carver, Immolation Aura, Fel Devastation on cooldown', 'Sigil of Flame without capping Fury'],
    burst: ['During Metamorphosis', ['Same priority, just more of it: Metamorphosis is +40% health / +200% armor for 15s', 'Vengeful Beast makes several spells hit harder: keep Fracture / Spirit Bomb flowing']],
    procs: ['3 Voidfall: spend them (Spirit Bomb at 5+ souls, Soul Cleave at 3+) before Fracture or Meta', 'Fracture at 2 charges (or about to be)', 'Keep Demon Spikes rolling when Fiery Brand and Meta are both down'],
    fill: ['Soul Cleave (3+ souls), then Fracture', 'Felblade', 'Throw Glaive when out of range'] },
  'Hunter|BeastMastery': { src: 'https://www.icy-veins.com/wow/beast-mastery-hunter-pve-dps-rotation-cooldowns-abilities', ver: '12.1.5 (Season 2)',
    pri: ['Barbed Shot if Bestial Wrath is about to be ready or Barbed Shot is near 2 charges', 'Bestial Wrath on cooldown', 'Kill Command when Howl of the Pack Leader is ready', 'Kill Command with Nature\'s Ally (bank a charge for Bestial Wrath)', 'Cobra Shot at 4 Cobra Fang', 'Barbed Shot on cooldown'],
    burst: ['During Bestial Wrath', ['Black Arrow during Withering Fire (first 10s)', 'Cobra Shot unless Barbed Shot is near 2 charges', 'Dark Ranger: Wailing Arrow as Withering Fire is ending', 'Pack Leader: first Kill Command spawns Stampede, aim it']],
    procs: ['Howl of the Pack Leader ready: Kill Command', 'Nature\'s Ally: Kill Command', '4-piece: Cobra Shot ahead of Barbed Shot at 3 (Pack Leader) / 4 (Dark Ranger) Cobra Fang'],
    fill: ['Cobra Shot', 'Barbed Shot whenever it\'s off cooldown'] },
  'Warrior|Fury': { src: 'https://method.gg/guides/fury-warrior/playstyle-and-rotation', ver: '12.1.5 (Season 2), Slayer',
    pri: ['Recklessness (+ Avatar)', 'Rampage if not Enraged or at 100+ Rage', 'Bladestorm', 'Execute with 2 Sudden Death', 'Rampage', 'Execute', 'Crushing Blow', 'Bloodbath', 'Raging Blow', 'Bloodthirst'],
    burst: ['During Recklessness', ['Press Recklessness with Avatar, then run the same list', 'Don\'t hold them more than ~10s', 'Bladestorm on cooldown; hold it for Recklessness only if it\'s 15s or less away']],
    procs: ['2 Sudden Death stacks: Execute', 'Already Enraged and under 100 Rage: skip Rampage, go to the next button'],
    fill: ['Bloodthirst (Raging Blow in some builds)', 'Whirlwind last'] },
  'DeathKnight|Frost': { src: 'https://www.icy-veins.com/wow/frost-death-knight-pve-dps-rotation-cooldowns-abilities', ver: '12.1.5 (Season 2)',
    pri: ['Obliterate with Killing Machine', 'Frost Strike at 5 Razorice', 'Howling Blast with Rime', 'Frost Strike to spend Runic Power', 'Empower Rune Weapon when you can\'t Frost Strike and have no Killing Machine', 'Obliterate (no Killing Machine) to spend runes'],
    burst: ['During Pillar of Frost / Breath', ['Pillar on cooldown with potion + trinkets (macro with Reaper\'s Mark or Frostwyrm\'s Fury)', '2nd Frostwyrm\'s Fury ~12s later, still in Pillar', 'Pool 60 Runic Power before Breath; never sit on 2 Empower Rune Weapon charges', 'Obliteration: Obliterate every GCD']],
    procs: ['Killing Machine: Obliterate (2 stacks: right away)', 'Rime: Howling Blast', 'Under 3 runes and 70+ Runic Power: Frost Strike over Obliterate'],
    fill: ['Frost Strike', 'Obliterate'] },
  'DeathKnight|Blood': { src: 'https://www.icy-veins.com/wow/blood-death-knight-pve-tank-rotation-cooldowns-abilities', ver: '12.1.5 (Season 2)',
    pri: ['Death Strike if in danger, over 70 Runic Power, or Coagulopathy is about to drop', 'Marrowrend if Exterminate is about to expire', 'Consumption when Dancing Rune Weapon is down', 'Reaper\'s Mark, then Dancing Rune Weapon', 'Blood Boil with Boiling Point', 'Death and Decay if its buff isn\'t up', 'Blood Boil before it caps'],
    burst: ['During Dancing Rune Weapon', ['Heart Strike hits with the weapon too and gives extra Runic Power: lean on it', 'Marrowrend gives extra Bone Shield, so don\'t overuse it', 'Blood Boil spreads extra Blood Plagues']],
    procs: ['Crimson Scourge: Death and Decay', 'Bone Shield at 7 or fewer: Marrowrend', 'Exterminate: Marrowrend'],
    fill: ['Heart Strike, keeping 3 runes recharging'] },
  'Warlock|Demonology': { src: 'https://www.icy-veins.com/wow/demonology-warlock-pve-dps-rotation-cooldowns-abilities', ver: '12.0.5 (guide not yet updated for Season 2)',
    pri: ['Grimoire: Imp Lord, Grimoire: Fel Ravager', 'Summon Demonic Tyrant', 'Summon Doomguard', 'Power Siphon at 2 or fewer Demonic Core with 2+ imps', 'Call Dreadstalkers', 'Hand of Gul\'dan at 4-5 Soul Shards', 'Demonbolt at 2+ Demonic Core', 'Infernal Bolt at 2 or fewer shards'],
    burst: ['Tyrant window', ['Go in with 2+ Demonic Core and as many shards as you can', 'Inside it, fit in as many Hand of Gul\'dan as possible']],
    procs: ['2+ Demonic Core: Demonbolt', '4-5 Soul Shards: Hand of Gul\'dan', 'Doom fell off: keep a Demonic Core to put it back'],
    fill: ['Shadow Bolt for Soul Shards'] },
  'Mage|Frost': { src: 'https://www.icy-veins.com/wow/frost-mage-pve-dps-rotation-cooldowns-abilities', ver: '12.1.5 (Season 2), Frostfire',
    pri: ['Glacial Spike', 'Comet Storm', 'Flurry with Brain Freeze', 'Ice Lance with 2 Fingers of Frost', 'Ray of Frost (cut it at 2 Fingers of Frost)', 'Frozen Orb', 'Ice Lance at 12+ Freezing (Spellslinger: 6+)', 'Flurry with a charge and no Brain Freeze'],
    burst: ['Around Ray of Frost', ['Your main cooldown (~1 min): spend Freezing stacks before you start it', 'Frozen Orb is the second cooldown']],
    procs: ['Fingers of Frost: Ice Lance (hits like max Freezing)', 'Brain Freeze: Flurry'],
    fill: ['Frostfire Bolt (Spellslinger: Frostbolt) to build Freezing'] },
  'Paladin|Protection': { src: 'https://www.icy-veins.com/wow/protection-paladin-pve-tank-rotation-cooldowns-abilities', ver: '12.0.7 (guide not yet updated for Season 2)',
    pri: ['Avenging Wrath', 'Sacred Weapon (outside Wrath)', 'Divine Toll', 'Hammer of Light', 'Consecration if you\'re not standing in it', 'Avenger\'s Shield with Vanguard', 'Shield of the Righteous at 3-5 Holy Power', 'Hammer of Wrath / Judgment'],
    burst: ['During Avenging Wrath / Sentinel', ['Judgment becomes Hammer of Wrath: press it on cooldown', 'Sentinel: spend 3 Holy Power often to keep Divine Resolve stacks']],
    procs: ['Vanguard: Avenger\'s Shield', 'Shining Light: Word of Glory (sooner if under 50% health)'],
    fill: ['Blessed Hammer / Hammer of the Righteous', 'Consecration when all else is down', 'Never sit at 5 Holy Power'] },
  'Paladin|Holy': { src: 'https://www.icy-veins.com/wow/holy-paladin-pve-healing-rotation-cooldowns-abilities', ver: '12.1 (Season 2)', healer: true,
    pri: ['Spend Holy Power before it caps', 'Divine Toll / Holy Armaments on cooldown', 'Holy Prism on cooldown', 'Beacon of Virtue as damage goes out', 'Holy Shock as often as you can', 'Eternal Flame, then Word of Glory'],
    burst: ['During Avenging Wrath', ['Same rotation, you just heal more', 'Avenging Crusader: Judgment + Crusader Strike on cooldown, Light of Dawn near cap']],
    procs: ['Infusion of Light: Flash of Light if healing is needed, Judgment if not', 'Empyrean Legacy: Eternal Flame / Word of Glory'],
    fill: ['Judgment on cooldown', 'Holy Shock on cooldown', 'Shield of the Righteous with Holy Power (gives mana back)'], fillT: 'Damage when nobody needs healing' },
  'Priest|Holy': { src: 'https://www.icy-veins.com/wow/holy-priest-pve-healing-rotation-cooldowns-abilities', ver: '12.0.1', healer: true,
    pri: ['Holy Word: Sanctify on a group', 'Holy Word: Serenity on one target', 'Halo when most of the raid is hurt', 'Holy Word: Chastise for Divine Image', 'Prayer of Mending on cooldown', 'Benediction Flash Heal'],
    burst: ['Holy Words', ['Press them as soon as they\'re up: casting lower spells while one is ready wastes mana']],
    procs: ['Surge of Light: Flash Heal or Prayer of Healing', 'Benediction: next Flash Heal first', 'Epiphany: Prayer of Mending, not two Holy Words in a row'],
    fill: ['Smite', 'Holy Nova (cheap, can proc Surge of Light)'], fillT: 'Damage when nobody needs healing (raid)' },
  'Shaman|Restoration': { src: 'https://www.icy-veins.com/wow/restoration-shaman-pve-healing-rotation-cooldowns-abilities', ver: '12.0.5 (guide not yet updated for Season 2)', healer: true,
    pri: ['Healing Stream / Stormstream Totem for emergencies, at max charges, or in Ascendance', 'Unleash Life + Ancestral Swiftness', 'Nature\'s Swiftness on cooldown (on Chain Heal)', 'Healing Rain where people will stay', 'Riptide on cooldown', 'Chain Heal / Healing Wave'],
    burst: ['During Ascendance', ['Healing Stream / Stormstream Totem goes up the list', 'Keep Chain Heal flowing']],
    procs: ['Lava Surge: instant Flame Shock', 'Stormstream procs stack to 2: use them before both Healing Stream charges are back'],
    fill: ['Flame Shock (on Lava Surge)', 'Lava Burst', 'Lightning Bolt (free, helps mana)'], fillT: 'Damage when nobody needs healing' },
};

function rotGuideHtml(x) {
  const me = x.entries[0] && x.entries[0].me; if (!me) return '';
  const g = ROT_GUIDE[me.cls + '|' + me.spec]; if (!g) return '';
  const ul = a => `<ul>${a.map(s => `<li>${esc(s)}</li>`).join('')}</ul>`;
  return `<div class="sec-title" style="margin-top:12px"><span>Priority</span><span class="hint">single target, after the opener &middot; patch ${esc(g.ver)} &middot; <a href="${esc(g.src)}" target="_blank" rel="noopener">full guide</a></span></div>
    <div class="rg-grid">
      <div class="rg-box rg-pri"><h4>${g.healer ? 'Healing priority' : 'Press the first one that\'s ready'}</h4><ol>${g.pri.map(s => `<li>${esc(s)}</li>`).join('')}</ol></div>
      <div class="rg-col">
        ${g.burst ? `<div class="rg-box rg-burst"><h4>${esc(g.burst[0])}</h4>${ul(g.burst[1])}</div>` : ''}
        ${g.procs && g.procs.length ? `<div class="rg-box rg-proc"><h4>If this procs&hellip;</h4>${ul(g.procs)}</div>` : ''}
        <div class="rg-box rg-fill"><h4>${esc(g.fillT || 'Nothing up? Filler')}</h4>${ul(g.fill)}</div>
      </div></div>`;
}
