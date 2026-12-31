/* Addons tab, Rotation: which specs are ready, their macros and their Cooldown Manager entries.
   Taken from the addon itself: Personal/MacroData.lua and each engine's NEEDS list (repo World-of-Warcraft).
   tools/check_addons.py says when those change.
   st: ready (played in game) | test (engine done, not played yet). A spec that isn't here has no engine.
   word: its /rot word. burst: the spell the helper shows trinkets and potion with (Personal/Tuning.lua "anchor").
   optional: nothing in cdm is required, the engine works without (its `buffs` ids and Kit.Row reads).
   maybe: not confirmed that the game offers this entry. {racial} = the damage racial picked on the page. */
const ROT_CLASSES = [
  ['Death Knight', ['Blood', 'Frost', 'Unholy']], ['Demon Hunter', ['Havoc', 'Vengeance', 'Devourer']],
  ['Druid', ['Balance', 'Feral', 'Guardian', 'Restoration']], ['Evoker', ['Augmentation', 'Devastation', 'Preservation']],
  ['Hunter', ['Beast Mastery', 'Marksmanship', 'Survival']], ['Mage', ['Arcane', 'Fire', 'Frost']],
  ['Monk', ['Brewmaster', 'Mistweaver', 'Windwalker']], ['Paladin', ['Holy', 'Protection', 'Retribution']],
  ['Priest', ['Discipline', 'Holy', 'Shadow']], ['Rogue', ['Assassination', 'Outlaw', 'Subtlety']],
  ['Shaman', ['Elemental', 'Enhancement', 'Restoration']], ['Warlock', ['Affliction', 'Demonology', 'Destruction']],
  ['Warrior', ['Arms', 'Fury', 'Protection']],
];
const RS_BUFF = 'Tracked Buffs', RS_BAR = 'Tracked Bars (or Tracked Buffs)', RS_ESS = 'Essential Cooldowns', RS_ANY = 'Tracked Buffs or Tracked Bars';
const rsBurst = spell => ({ name: spell + ' + burst', lines: ['#showtooltip ' + spell, "/use Light's Potential", '{racial}', '/use 13', '/use 14', '/cast ' + spell] });
const rsAfter = (cmd, what) => `Once it's on your bar, type <code>/rot ${cmd} macro on</code>. The helper then stops showing ${what || 'the potion and trinkets'} separately. Press the macro when the helper shows its spell.`;
const ROT_SPECS = {
  'Death Knight|Blood': { word: 'blood', st: 'test', note: "Covers San'layn and Deathbringer. Priority target has a style for this spec; the list itself is the same on one target and on a pack.",
    macros: [rsBurst('Dancing Rune Weapon')], after: rsAfter('blood'),
    cdm: [
      { name: 'Bone Shield', id: 195181, where: RS_BUFF, maybe: true },
      { name: 'Essence of the Blood Queen', id: 433925, where: RS_BUFF, maybe: true, why: "San'layn only" },
      { name: 'Exterminate', id: 441416, where: RS_BUFF, maybe: true, why: 'Deathbringer only' },
      { name: 'Dancing Rune Weapon', id: 49028, where: RS_BAR },
    ] },
  'Death Knight|Frost': { word: 'frost', st: 'ready', note: 'Covers Deathbringer and Rider of the Apocalypse. The macro is for Deathbringer, because it sits on Reaper\'s Mark. Priority target has its own lists.',
    macros: [{ name: "Reaper's Mark + burst", lines: ["#showtooltip Reaper's Mark", "/use Light's Potential", '/cast Pillar of Frost', '/cast Breath of Sindragosa', '{racial}', '/cast Raise Dead', '/use 13', '/use 14', "/cast Reaper's Mark"] }],
    after: rsAfter('frost', 'Pillar of Frost, Breath, Raise Dead, the potion and trinkets') + ' Keep Empower Rune Weapon on its own key.',
    cdm: [
      { name: 'Killing Machine', id: 51124, where: RS_BUFF, why: 'The most important one: its stacks are read from here' },
      { name: 'Rime', id: 59052, where: RS_BUFF },
      { name: 'Chosen of Frostbrood', id: 1265639, where: RS_BUFF, why: 'For the second Frostwyrm\'s Fury' },
      { name: 'Pillar of Frost', id: 51271, where: RS_BAR },
      { name: 'Breath of Sindragosa', id: 1249658, where: RS_BAR },
      { name: "Reaper's Mark", id: 439843, where: RS_ESS, why: 'Deathbringer only' },
    ] },
  'Death Knight|Unholy': { word: 'unholy', st: 'ready', note: "Covers San'layn and Rider of the Apocalypse. Priority target has its own Epidemic rules. On San'layn packs, Putrefy can apply the plagues instead of Outbreak.",
    macros: [rsBurst('Dark Transformation')], after: rsAfter('unholy'),
    cdm: [
      { name: 'Sudden Doom', id: 81340, where: RS_BUFF },
      { name: 'Lesser Ghoul', id: 1254252, where: RS_BUFF, maybe: true, why: 'The count on Scourge Strike' },
      { name: 'Essence of the Blood Queen', id: 433925, where: RS_BUFF, maybe: true, why: "San'layn only" },
      { name: 'Dark Transformation', id: 1233448, where: RS_BAR },
    ] },
  'Demon Hunter|Havoc': { word: 'havoc', st: 'test', note: 'Covers Aldrachi Reaver and Fel-scarred. It suggests Vengeful Retreat as part of the rotation; <code>/rot havoc vr off</code> removes the jump.',
    macros: [rsBurst('Vengeful Retreat')], after: rsAfter('havoc'),
    cdm: [
      { name: 'Rending Strike', id: 442442, where: RS_BUFF, why: 'Aldrachi Reaver only' },
      { name: 'Glaive Flurry', id: 442435, where: RS_BUFF, why: 'Aldrachi Reaver only' },
    ] },
  'Demon Hunter|Vengeance': { word: 'vengeance', st: 'test', note: "Covers Annihilator and Aldrachi Reaver. Demon Spikes and Infernal Strike aren't suggested, so keep pressing those yourself. Priority target has its own styles.",
    macros: [rsBurst('Metamorphosis')], after: rsAfter('vengeance'),
    cdm: [
      { name: 'Voidfall', id: 1256302, where: RS_BUFF, maybe: true, why: 'Annihilator only. Worth about 2% damage' },
      { name: 'Rending Strike', id: 442442, where: RS_BUFF, why: 'Aldrachi Reaver only' },
      { name: 'Glaive Flurry', id: 442435, where: RS_BUFF, why: 'Aldrachi Reaver only' },
      { name: 'Soul Fragments', id: 203981, where: RS_BUFF, maybe: true, why: "Only needed if the helper can't read the count on Soul Cleave" },
      { name: 'Metamorphosis', id: 187827, where: RS_BAR },
    ] },
  'Druid|Feral': { word: 'feral', st: 'ready', note: "Made for Wildstalker. Checked against 1, 3 and 5 target sims. Priority target has its own styles.",
    macros: [
      { name: "Rake + Tiger's Fury", lines: ['#showtooltip Rake', "/cast Tiger's Fury", '/cast Rake'] },
      { name: "Primal Wrath + Tiger's Fury", lines: ['#showtooltip Primal Wrath', "/cast Tiger's Fury", '/cast Primal Wrath'] },
      { name: "Frantic Frenzy + Tiger's Fury", lines: ['#showtooltip Frantic Frenzy', "/cast Tiger's Fury", '/cast Frantic Frenzy'] },
      { name: 'Incarnation + trinkets + potion', lines: ['#showtooltip Incarnation: Avatar of Ashamane', '/cast Incarnation: Avatar of Ashamane', '/use 13', '/use 14', "/use Light's Potential"] },
    ],
    after: "With the Tiger's Fury macros on your bar, type <code>/rot feral tf off</code> so the helper stops suggesting it separately.",
    cdm: [
      { name: 'Rake', id: 1822, where: RS_ESS, why: 'Shows it on your target, with the refresh glow' },
      { name: 'Rip', id: 1079, where: RS_ESS, why: 'Same as Rake' },
      { name: "Apex Predator's Craving", id: 391882, where: RS_BUFF, why: 'For the free Ferocious Bite icon' },
      { name: "Tiger's Fury", id: 5217, where: RS_BAR },
      { name: 'Incarnation: Avatar of Ashamane', id: 102543, where: RS_BAR },
    ] },
  'Druid|Guardian': { word: 'guardian', st: 'test', note: "Covers Elune's Chosen and Druid of the Claw. Ironfur, Barkskin and Frenzied Regeneration aren't suggested, so keep pressing those yourself. Priority target has its own styles.",
    macros: [rsBurst('Incarnation: Guardian of Ursoc')], after: rsAfter('guardian'),
    cdm: [
      { name: 'Answered Calling', id: 1308647, where: RS_BUFF, maybe: true, why: 'The Wild Guardian spirit' },
      { name: 'Dream Conduit', id: 1308176, where: RS_BUFF, maybe: true, why: 'The Maul that calls the spirit' },
      { name: 'Galactic Guardian', id: 213708, where: RS_BUFF },
      { name: 'Incarnation: Guardian of Ursoc', id: 102558, where: RS_BAR, why: "Or Berserk, if that's what you have" },
    ] },
  'Hunter|Beast Mastery': { word: 'bm', st: 'test', note: 'Pack Leader only. With Dark Ranger talents it uses an older, simpler list.',
    macros: [rsBurst('Bestial Wrath')], after: rsAfter('bm'),
    cdm: [
      { name: 'Beast Cleave', id: 268877, where: RS_BUFF, maybe: true },
      { name: 'Cobra Fang', id: 1299389, where: RS_BUFF, maybe: true, why: 'From the 12.1 set' },
      { name: 'Howl of the Pack Leader', id: 471877, where: RS_BUFF, maybe: true },
    ] },
  // the 2026-12-28 engines: no burst macro worked out yet
  "Demon Hunter|Devourer": { word: "devourer", st: 'test', burst: "Void Metamorphosis",
    note: "Not checked in sims yet.", macros: [], optional: true, cdm: [ { name: "Void Metamorphosis", id: 1217607, where: RS_ANY, maybe: true }, { name: "Soulburst", id: 1297433, where: RS_ANY, maybe: true } ] },
  "Druid|Balance": { word: "balance", st: 'test', burst: "Celestial Alignment or Incarnation",
    note: "In sims it lands 9 to 15% behind SimulationCraft's own list.", macros: [], cdm: [ { name: "Eclipse (Solar)", id: 48517, where: RS_BUFF, maybe: true }, { name: "Eclipse (Lunar)", id: 48518, where: RS_BUFF, maybe: true } ] },
  "Druid|Restoration": { word: "rdruid", st: 'test', burst: "",
    note: "A healer: it suggests damage by default, and healing too in delves or when you're the healer in a 5-player group. Sims can't check healing.", macros: [], cdm: [] },
  "Evoker|Augmentation": { word: "aug", st: 'test', burst: "Breath of Eons",
    note: "Not checked in sims yet.", macros: [], cdm: [ { name: "Ebon Might", id: 395296, where: RS_BUFF, maybe: true }, { name: "Essence Burst", id: 392268, where: RS_BUFF, maybe: true } ] },
  "Evoker|Devastation": { word: "dev", st: 'test', burst: "Dragonrage",
    note: "In sims, Flameshaper lands 2 to 7% behind SimulationCraft's own list and Scalecommander about 10%.", macros: [], cdm: [ { name: "Essence Burst", id: 359618, where: RS_BUFF, maybe: true }, { name: "Dragonrage", id: 375087, where: RS_BUFF, maybe: true }, { name: "Mass Disintegrate", id: 436336, where: RS_BUFF, maybe: true, why: "Scalecommander only" } ] },
  "Evoker|Preservation": { word: "pres", st: 'test', burst: "Fire Breath",
    note: "A healer: it suggests damage by default, and healing too in delves or when you're the healer in a 5-player group. Sims can't check healing.", macros: [], cdm: [ { name: "Essence Burst", id: 369299, where: RS_BUFF, maybe: true } ] },
  "Hunter|Marksmanship": { word: "mm", st: 'test', burst: "Trueshot",
    note: "In sims it lands about 2% behind SimulationCraft's own list.", macros: [], cdm: [ { name: "Precise Shots", id: 260242, where: RS_BUFF, maybe: true }, { name: "Trick Shots", id: 257622, where: RS_BUFF, maybe: true } ] },
  "Hunter|Survival": { word: "sv", st: 'test', burst: "Takedown",
    note: "In sims it lands 1 to 2% behind SimulationCraft's own list.", macros: [], cdm: [ { name: "Tip of the Spear", id: 260286, where: RS_BUFF, maybe: true } ] },
  "Mage|Arcane": { word: "arcane", st: 'test', burst: "Arcane Surge",
    note: "In sims it lands 1 to 6% behind SimulationCraft's own list.", macros: [], cdm: [ { name: "Clearcasting", id: 263725, where: RS_BUFF, maybe: true }, { name: "Arcane Salvo", id: 1242974, where: RS_BUFF, maybe: true, why: "Spellslinger only" } ] },
  "Mage|Fire": { word: "fire", st: 'test', burst: "Combustion",
    note: "In sims it lands 3 to 5% behind SimulationCraft's own list.", macros: [], cdm: [ { name: "Hot Streak", id: 48108, where: RS_BUFF, maybe: true }, { name: "Heating Up", id: 48107, where: RS_BUFF, maybe: true }, { name: "Pyroclasm", id: 269651, where: RS_BUFF, maybe: true } ] },
  "Mage|Frost": { word: "frostmage", st: 'test', burst: "Frozen Orb",
    note: "In sims, Spellslinger lands 9 to 11% behind SimulationCraft's own list and Frostfire 6 to 22%, because addons can't read Freezing stacks.", macros: [], cdm: [ { name: "Brain Freeze", id: 190446, where: RS_BUFF, maybe: true }, { name: "Fingers of Frost", id: 44544, where: RS_BUFF, maybe: true } ] },
  "Monk|Brewmaster": { word: "brew", st: 'test', burst: "Invoke Niuzao",
    note: "Not checked in sims yet.", macros: [], optional: true, cdm: [ { name: "Blackout Combo", id: 228563, where: RS_ANY, maybe: true } ] },
  "Monk|Mistweaver": { word: "mw", st: 'test', burst: "",
    note: "A healer: it suggests damage by default, and healing too in delves or when you're the healer in a 5-player group. Sims can't check healing.", macros: [], optional: true, cdm: [ { name: "Teachings of the Monastery", id: 202090, where: RS_ANY, maybe: true } ] },
  "Monk|Windwalker": { word: "ww", st: 'test', burst: "Invoke Xuen",
    note: "Not checked in sims yet.", macros: [], optional: true, cdm: [ { name: "Zenith", id: 1249625, where: RS_ANY, maybe: true }, { name: "Dance of Chi-Ji", id: 325202, where: RS_ANY, maybe: true }, { name: "Blackout Kick!", id: 116768, where: RS_ANY, maybe: true } ] },
  "Paladin|Holy": { word: "holypal", st: 'test', burst: "Avenging Wrath",
    note: "A healer: it suggests damage by default, and healing too in delves or when you're the healer in a 5-player group. Sims can't check healing.", macros: [], optional: true, cdm: [ { name: "Infusion of Light", id: 54149, where: RS_ANY, maybe: true } ] },
  "Paladin|Protection": { word: "protpal", st: 'test', burst: "Avenging Wrath",
    note: "Not checked in sims yet.", macros: [], optional: true, cdm: [ { name: "Shining Light", id: 327510, where: RS_ANY, maybe: true } ] },
  "Paladin|Retribution": { word: "ret", st: 'test', burst: "Avenging Wrath",
    note: "In sims it lands 7 to 11% behind SimulationCraft's own list.", macros: [], optional: true, cdm: [ { name: "Art of War", id: 406086, where: RS_ANY, maybe: true }, { name: "Righteous Cause", id: 402916, where: RS_ANY, maybe: true }, { name: "Empyrean Power", id: 326733, where: RS_ANY, maybe: true }, { name: "Divine Arbiter", id: 1306161, where: RS_ANY, maybe: true }, { name: "Empyrean Legacy", id: 387178, where: RS_ANY, maybe: true } ] },
  "Priest|Discipline": { word: "disc", st: 'test', burst: "",
    note: "A healer: it suggests damage by default, and healing too in delves or when you're the healer in a 5-player group. Sims can't check healing.", macros: [], cdm: [] },
  "Priest|Holy": { word: "holypriest", st: 'test', burst: "",
    note: "A healer: it suggests damage by default, and healing too in delves or when you're the healer in a 5-player group. Sims can't check healing.", macros: [], cdm: [] },
  "Priest|Shadow": { word: "shadow", st: 'test', burst: "Voidform",
    note: "Not checked in sims yet.", macros: [], optional: true, cdm: [ { name: "Voidform", id: 194249, where: RS_ANY, maybe: true }, { name: "Mind Flay: Insanity", id: 391401, where: RS_ANY, maybe: true } ] },
  "Rogue|Assassination": { word: "assa", st: 'test', burst: "Deathmark",
    note: "In sims it lands 1 to 5% behind SimulationCraft's own list.", macros: [], cdm: [] },
  "Rogue|Outlaw": { word: "outlaw", st: 'test', burst: "Adrenaline Rush",
    note: "In sims it lands 5 to 8% behind SimulationCraft's own list.", macros: [], optional: true, cdm: [ { name: "Blade Flurry", id: 13877, where: RS_ANY, maybe: true }, { name: "Opportunity", id: 195627, where: RS_ANY, maybe: true }, { name: "Audacity", id: 386270, where: RS_ANY, maybe: true } ] },
  "Rogue|Subtlety": { word: "sub", st: 'test', burst: "Shadow Blades",
    note: "In sims it lands 5 to 9% behind SimulationCraft's own list.", macros: [], optional: true, cdm: [ { name: "Shadow Dance", id: 185422, where: RS_ANY, maybe: true }, { name: "Slice and Dice", id: 315496, where: RS_ANY, maybe: true }, { name: "Darkest Night", id: 457280, where: RS_ANY, maybe: true, why: "Deathstalker only" } ] },
  "Shaman|Elemental": { word: "ele", st: 'test', burst: "Ascendance",
    note: "Not checked in sims yet.", macros: [], optional: true, cdm: [ { name: "Stormkeeper", id: 191634, where: RS_ANY, maybe: true }, { name: "Master of the Elements", id: 260734, where: RS_ANY, maybe: true }, { name: "Lava Surge", id: 77762, where: RS_ANY, maybe: true }, { name: "Ascendance", id: 114050, where: RS_ANY, maybe: true } ] },
  "Shaman|Enhancement": { word: "enh", st: 'test', burst: "Doom Winds",
    note: "Not checked in sims yet.", macros: [], optional: true, cdm: [ { name: "Doom Winds", id: 384352, where: RS_ANY, maybe: true }, { name: "Crash Lightning", id: 187878, where: RS_ANY, maybe: true }, { name: "Hot Hand", id: 215785, where: RS_ANY, maybe: true }, { name: "Ascendance", id: 114051, where: RS_ANY, maybe: true } ] },
  "Shaman|Restoration": { word: "rsham", st: 'test', burst: "",
    note: "A healer: it suggests damage by default, and healing too in delves or when you're the healer in a 5-player group. Sims can't check healing.", macros: [], cdm: [] },
  "Warlock|Affliction": { word: "aff", st: 'test', burst: "Summon Darkglare",
    note: "In sims, Hellcaller lands 2 to 4% behind SimulationCraft's own list and Soul Harvester 4 to 13%.", macros: [], cdm: [ { name: "Nightfall", id: 264571, where: RS_BUFF, maybe: true } ] },
  "Warlock|Demonology": { word: "demo", st: 'test', burst: "Summon Demonic Tyrant",
    note: "In sims it lands 1 to 5% behind SimulationCraft's own list.", macros: [], cdm: [ { name: "Demonic Core", id: 264173, where: RS_BUFF, maybe: true } ] },
  "Warlock|Destruction": { word: "destro", st: 'test', burst: "Summon Infernal",
    note: "In sims it lands 3 to 11% behind SimulationCraft's own list.", macros: [], cdm: [ { name: "Backdraft", id: 117828, where: RS_BUFF, maybe: true } ] },
  "Warrior|Arms": { word: "arms", st: 'test', burst: "Avatar",
    note: "In sims it lands 1 to 3% behind SimulationCraft's own list.", macros: [], optional: true, cdm: [ { name: "Sudden Death", id: 52437, where: RS_ANY, maybe: true }, { name: "Collateral Damage", id: 334783, where: RS_ANY, maybe: true }, { name: "Colossal Might", id: 440989, where: RS_ANY, maybe: true, why: "Colossus only" } ] },
  "Warrior|Fury": { word: "fury", st: 'ready', burst: "Recklessness",
    note: "Separate lists for Slayer and Mountain Thane, on one target and on packs. Priority target has its own lists.", macros: [], optional: true, cdm: [
      { name: "Enrage", id: 184362, where: RS_BUFF, maybe: true }, { name: "Sudden Death", id: 280776, where: RS_BUFF, maybe: true }, { name: "Hack and Slash", id: 383873, where: RS_BUFF, maybe: true },
      { name: "Whirlwind", id: 85739, where: RS_BUFF, maybe: true, why: "With Improved Whirlwind" }, { name: "Recklessness", id: 1719, where: RS_BUFF, maybe: true, why: "Only without Reckless Abandon" },
      { name: "Thunder Blast", id: 435615, where: RS_BUFF, maybe: true, why: "Mountain Thane only" }, { name: "Avatar", id: 107574, where: RS_BUFF, maybe: true, why: "Mountain Thane only" } ] },
  "Warrior|Protection": { word: "protwar", st: 'test', burst: "Avatar",
    note: "Not checked in sims yet.", macros: [], optional: true, cdm: [ { name: "Revenge!", id: 5302, where: RS_ANY, maybe: true }, { name: "Sudden Death", id: 52437, where: RS_ANY, maybe: true }, { name: "Thunder Blast", id: 435615, where: RS_ANY, maybe: true, why: "Mountain Thane only" }, { name: "Colossal Might", id: 440989, where: RS_ANY, maybe: true, why: "Colossus only" } ] },
};

/* Per-spec commands from the current engines. Steps are on unless noted. */
const rsOn = steps => steps.map(s => `<li><code>${s[0]}</code> ${s[1]}. Default on.</li>`).join('');
const rsHeal = `<li><code>heal on|off|auto</code> healing suggestions. Default auto: delves, or a 5-player group when you're the healer.</li>
  <li><code>hurt</code> heal below this health %. Default 80. <code>low</code> urgent below this health %. Default 50.</li>`;
const ROT_OPTS = {
  'Death Knight|Blood': `<p>Type <code>/rot blood</code> for the current settings. Every step below starts on. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>
    ${rsOn([['heal','Death Strike on low health'],['drw','Dancing Rune Weapon'],['dnd','Death and Decay'],['mark',"Reaper's Mark"],['cons','Consumption']])}
    <li><code>hp &lt;percent&gt;</code> Death Strike first under this health. Default 50.</li>
    <li><code>timed on|off</code> Deathbringer: keep Death and Decay down at all times. Default off.</li>
    <li><code>debt on|off</code> Marrowrend after 10 Death Strikes. Default off, unless the 12.1 set bonus is already doing it.</li>
  </ul>`,
  'Death Knight|Frost': `<p>Type <code>/rot frost</code> for the current settings. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>
    ${rsOn([['raise','Raise Dead'],['breath','Breath of Sindragosa'],['pillar','Pillar of Frost'],['mark',"Reaper's Mark"],['fwf',"Frostwyrm's Fury"],['erw','Empower Rune Weapon'],['pool','saving Runic Power for Breath'],['runes',"saving runes for Reaper's Mark"],['obl','no plain builder inside Pillar']])}
    <li><code>scythe &lt;n&gt;</code> Frostscythe from this many enemies. Default 3. <code>ga &lt;n&gt;</code> Glacial Advance from this many. Default 4.</li>
    <li><code>pillarrp &lt;n|off&gt;</code> Runic Power Pillar wants before Breath. Default: the sim's number for your hero tree.</li>
    <li><code>sync on|off</code> keep Pillar, Reaper's Mark, Breath and Frostwyrm's Fury together. Default on. <code>syncsecs &lt;2-10&gt;</code> how long after Pillar they can still go. Default 5.</li>
    <li><code>rime on|off</code> show Rime's Howling Blast in the main row. Default on. <code>off</code> shows it as a separate free icon instead. In PvP, Rime still has its own separate icon.</li>
  </ul>`,
  'Death Knight|Unholy': `<p>Type <code>/rot unholy</code> for the current settings. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>
    ${rsOn([['pet','Raise Dead'],['outbreak','Outbreak'],['army','Army of the Dead'],['dt','Dark Transformation'],['bf','Blightfall'],['sr','Soul Reaper']])}
    <li><code>dnd on|off</code> Death and Decay. Default off.</li>
    <li><code>putrefy on|off</code> Putrefy applies the plagues on packs instead of Outbreak. With Blightburst, on 3 or more enemies: while the plagues are off and a Putrefy charge is ready, Putrefy takes Outbreak's place, including before the pull. Spotting a pack before the pull needs enemy nameplates visible. Without a charge, Outbreak is suggested as before. On by default for San'layn, off for Rider of the Apocalypse. Not used in PvP. Saved separately for each hero tree, so the command changes the tree you are playing. Restore recommended defaults on the Cooldowns tab in <code>/rot options</code> puts this back.</li>
    <li><code>aoe &lt;n&gt;</code> pack list from this many enemies. Default 3.</li>
    <li><code>bf &lt;s&gt;</code> Blightfall this many seconds into Dark Transformation. Default 11. <code>sr &lt;s&gt;</code> Soul Reaper. Default 7.</li>
    <li><code>oblock &lt;s&gt;</code> no second Outbreak within this many seconds. Default 20.</li>
  </ul>`,
  'Demon Hunter|Havoc': `<p>Type <code>/rot havoc</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>
    ${rsOn([['vr','Vengeful Retreat'],['meta','Metamorphosis'],['hunt','The Hunt'],['eye','Eye Beam'],['ebreak','Essence Break'],['reaver',"Reaver's Glaive"],['felblade','Felblade'],['immo','Immolation Aura']])}
  </ul>`,
  'Demon Hunter|Vengeance': `<p>Type <code>/rot vengeance</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>
    ${rsOn([['meta','Metamorphosis'],['brand','Fiery Brand'],['spite','Sigil of Spite'],['carver','Soul Carver'],['feldev','Fel Devastation'],['immo','Immolation Aura'],['sof','Sigil of Flame'],['felblade','Felblade'],['glaive','Throw Glaive'],['bomb','Spirit Bomb'],['reaver',"Reaver's Glaive"]])}
    <li><code>aoe &lt;n&gt;</code> packs from this many enemies. Default 3.</li>
  </ul>`,
  'Demon Hunter|Devourer': `<p>Type <code>/rot devourer</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['meta','Void Metamorphosis'],['hunt','The Hunt']])}</ul>`,
  'Druid|Balance': `<p>Type <code>/rot balance</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['ca','Celestial Alignment / Incarnation'],['convoke','Convoke the Spirits'],['foe','Fury of Elune'],['fon','Force of Nature'],['eclipse','Eclipse']])}</ul>`,
  'Druid|Feral': `<p>Type <code>/rot feral</code>. Feral has no burst-macro switch. Also <code>enemies &lt;n|off&gt;</code>.</p><ul>
    ${rsOn([['tf',"Tiger's Fury"],['inc','Incarnation'],['frenzy','Frantic Frenzy'],['rip','Rip'],['rake','Rake'],['spread','Rake spread'],['pw','Primal Wrath'],['swipe','Swipe'],['prowl','Prowl'],['meld','Shadowmeld'],['pool','pooling'],['opener','stealthed opener']])}
  </ul>`,
  'Druid|Guardian': `<p>Type <code>/rot guardian</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>
    ${rsOn([['beam','Lunar Beam'],['inc','Incarnation / Berserk'],['wg','Wild Guardian'],['roar','Sundering Roar'],['convoke','Convoke the Spirits'],['red','Red Moon'],['maul','Maul'],['moonfire','Moonfire'],['swipe','Swipe']])}
    <li><code>hotw cue|inline|off</code> Heart of the Wild. Default cue: a reminder on the left; the main queue stays in Bear Form.</li>
  </ul>`,
  'Druid|Restoration': `<p>Type <code>/rot rdruid</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['tranq','Tranquility']])}${rsHeal}</ul>`,
  'Evoker|Augmentation': `<p>Type <code>/rot aug</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['em','Ebon Might'],['pres','Prescience'],['boe','Breath of Eons'],['tts','Tip the Scales'],['fb','Fire Breath'],['uph','Upheaval'],['skip','Time Skip']])}</ul>`,
  'Evoker|Devastation': `<p>Type <code>/rot dev</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['dr','Dragonrage'],['tts','Tip the Scales'],['es','Eternity Surge'],['fb','Fire Breath'],['deep','Deep Breath'],['pyre','Pyre']])}</ul>`,
  'Evoker|Preservation': `<p>Type <code>/rot pres</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['fb','Fire Breath'],['deep','Deep Breath'],['dis','Disintegrate'],['tts','Tip the Scales'],['rewind','Rewind'],['tdil','Time Dilation'],['ve','Verdant Embrace'],['db','Dream Breath'],['ta','Temporal Anomaly'],['rev','Reversion'],['eb','Emerald Blossom']])}${rsHeal}</ul>`,
  'Hunter|Beast Mastery': `<p>Type <code>/rot bm</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>
    ${rsOn([['bw','Bestial Wrath'],['thrash','Wild Thrash'],['fang','Cobra Fang']])}
    <li><code>cleave &lt;seconds&gt;</code> how long Beast Cleave is counted after Wild Thrash. Default 10.</li>
  </ul>`,
  'Hunter|Marksmanship': `<p>Type <code>/rot mm</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['trueshot','Trueshot'],['volley','Volley'],['explosive','Explosive Shot'],['wailing','Wailing Arrow']])}</ul>`,
  'Hunter|Survival': `<p>Type <code>/rot sv</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['takedown','Takedown'],['boomstick','Boomstick']])}</ul>`,
  'Mage|Arcane': `<p>Type <code>/rot arcane</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['totm','Touch of the Magi'],['surge','Arcane Surge'],['evocation','Evocation'],['pom','Presence of Mind']])}</ul>`,
  'Mage|Fire': `<p>Type <code>/rot fire</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['combustion','Combustion'],['meteor','Meteor'],['fireblast','Fire Blast']])}</ul>`,
  'Mage|Frost': `<p>Type <code>/rot frostmage</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['orb','Frozen Orb'],['comet','Comet Storm'],['ray','Ray of Frost'],['blizzard','Blizzard']])}</ul>`,
  'Monk|Brewmaster': `<p>Type <code>/rot brew</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['niuzao','Invoke Niuzao'],['keg','Exploding Keg']])}</ul>`,
  'Monk|Mistweaver': `<p>Type <code>/rot mw</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['revival','Revival'],['tft','Thunder Focus Tea']])}${rsHeal}</ul>`,
  'Monk|Windwalker': `<p>Type <code>/rot ww</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['xuen','Invoke Xuen'],['zenith','Zenith'],['tod','Touch of Death'],['conduit','Celestial Conduit']])}</ul>`,
  'Paladin|Holy': `<p>Type <code>/rot holypal</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['wrath','Avenging Wrath'],['toll','Divine Toll']])}${rsHeal}</ul>`,
  'Paladin|Protection': `<p>Type <code>/rot protpal</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['wrath','Avenging Wrath'],['toll','Divine Toll'],['sotr','Shield of the Righteous']])}</ul>`,
  'Paladin|Retribution': `<p>Type <code>/rot ret</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['wrath','Avenging Wrath'],['sentence','Execution Sentence'],['wake','Wake of Ashes'],['toll','Divine Toll']])}</ul>`,
  'Priest|Discipline': `<p>Type <code>/rot disc</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['evangelism','Evangelism'],['bender','Mindbender']])}${rsHeal}</ul>`,
  'Priest|Holy': `<p>Type <code>/rot holypriest</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['apotheosis','Apotheosis'],['hymn','Divine Hymn']])}${rsHeal}</ul>`,
  'Priest|Shadow': `<p>Type <code>/rot shadow</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['voidform','Voidform'],['pi','Power Infusion'],['halo','Halo'],['bender','Mindbender / Shadowfiend']])}</ul>`,
  'Rogue|Assassination': `<p>Type <code>/rot assa</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>
    ${rsOn([['deathmark','Deathmark'],['kingsbane','Kingsbane'],['vanish','Vanish'],['tea','Thistle Tea']])}
    <li><code>shiv on|off</code> Shiv. Default off.</li>
  </ul>`,
  'Rogue|Outlaw': `<p>Type <code>/rot outlaw</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['ar','Adrenaline Rush'],['ks','Killing Spree'],['vanish','Vanish'],['rtb','Roll the Bones'],['bladerush','Blade Rush']])}</ul>`,
  'Rogue|Subtlety': `<p>Type <code>/rot sub</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['blades','Shadow Blades'],['dance','Shadow Dance'],['vanish','Vanish'],['goremaw',"Goremaw's Bite"]])}</ul>`,
  'Shaman|Elemental': `<p>Type <code>/rot ele</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['ascendance','Ascendance'],['stormkeeper','Stormkeeper']])}</ul>`,
  'Shaman|Enhancement': `<p>Type <code>/rot enh</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['ascendance','Ascendance'],['doomwinds','Doom Winds'],['spirit','Feral Spirit'],['totem','Surging Totem']])}</ul>`,
  'Shaman|Restoration': `<p>Type <code>/rot rsham</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['tide','Healing Tide Totem']])}${rsHeal}</ul>`,
  'Warlock|Affliction': `<p>Type <code>/rot aff</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['dh','Dark Harvest'],['malev','Malevolence'],['dg','Summon Darkglare'],['seed','Seed of Corruption'],['haunt','Haunt']])}</ul>`,
  'Warlock|Demonology': `<p>Type <code>/rot demo</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['tyrant','Summon Demonic Tyrant'],['implosion','Implosion'],['doomguard','Summon Doomguard'],['grimoire','the grimoires']])}</ul>`,
  'Warlock|Destruction': `<p>Type <code>/rot destro</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['infernal','Summon Infernal'],['malev','Malevolence'],['havoc','Havoc'],['cata','Cataclysm'],['rof','Rain of Fire']])}</ul>`,
  'Warrior|Arms': `<p>Type <code>/rot arms</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['avatar','Avatar'],['bladestorm','Bladestorm'],['ravager','Ravager'],['spear',"Champion's Spear"],['smash','Colossus Smash']])}</ul>`,
  'Warrior|Fury': `<p>Type <code>/rot fury</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['reck','Recklessness'],['avatar','Avatar'],['bladestorm','Bladestorm'],['odyn',"Odyn's Fury"]])}</ul>`,
  'Warrior|Protection': `<p>Type <code>/rot protwar</code>. Also <code>macro on|off</code> (default off) and <code>enemies &lt;n|off&gt;</code>.</p><ul>${rsOn([['avatar','Avatar'],['ravager','Ravager'],['spear',"Champion's Spear"],['shout','Demoralizing Shout'],['charge','Shield Charge']])}</ul>`,
};

const ROT_PRIO = {
  'Death Knight|Blood': 'Blood has a priority style, but its list is the same on one target and on a pack. Balanced and Light keep that pack list. Strict plays as if there were one enemy.',
  'Death Knight|Frost': 'Balanced: the pack list, with Killing Machine spent on Obliterate, and Frost Strike instead of Glacial Advance. Light: the pack list, Frost Strike instead of Glacial Advance. Strict: Obliterate and Frost Strike whatever the enemy count.',
  'Death Knight|Unholy': "Balanced: Death Coil below 6 enemies, Epidemic from 6. Light: Epidemic from 4, or from the Epidemic setting when that's lower. Strict: Death Coil always, and no Death and Decay.",
  'Demon Hunter|Vengeance': 'Balanced and Light keep the pack count, except for the strict style. Strict plays as if there were one enemy.',
  'Druid|Feral': "Frantic Frenzy and Tiger's Fury always go by the pack. Balanced: the pack's finishers, with Rake and Shred as for one target. Light: the pack's finishers and builders, and no more Rake spread once 3 enemies have it. Strict: Rip, Ferocious Bite, Rake and Shred as for one target.",
  'Druid|Guardian': 'Balanced and Light keep the pack count. Strict plays as if there were one enemy.',
  'Warrior|Fury': "Priority target uses the one-target list. Balanced keeps the cleave buff up, but not during Recklessness. Light keeps it up during Recklessness too. Strict does not keep it up.",
};
const ROT_ULATEK = {
  'Death Knight|Blood': "Ula'tek preset: Dancing Rune Weapon, Voracious Heart and Potion held. Reaper's Mark and Font of Venomous Rage off.",
  'Death Knight|Frost': "Ula'tek preset: Breath of Sindragosa, Frostwyrm's Fury, Pillar of Frost, Reaper's Mark, Voracious Heart and Potion held. Raise Dead and Font off.",
  'Death Knight|Unholy': "Ula'tek preset: Army of the Dead, Dark Transformation, Voracious Heart and Potion held. Font off.",
  'Demon Hunter|Vengeance': "Ula'tek preset: Voracious Heart and Potion held. Sigil of Spite and Font off.",
  'Druid|Feral': "Ula'tek preset: Berserk / Incarnation, Convoke the Spirits, Voracious Heart and Potion held. Font off.",
  'Druid|Guardian': "Ula'tek preset: Incarnation: Guardian of Ursoc and Potion held. Lunar Beam and Font off.",
  'Warrior|Fury': "Ula'tek preset: Recklessness and Potion held. Odyn's Fury, Bladestorm, Avatar, Voracious Heart and Font off.",
};
