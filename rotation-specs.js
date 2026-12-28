/* Raid > Addons > Rotation: which specs are ready, their macros and their Cooldown Manager entries.
   Taken from the addon itself: Personal/MacroData.lua and each engine's NEEDS list (repo World-of-Warcraft,
   branch konas-addon). tools/check_addons.py says when those change.
   st: ready (played in game) | test (engine done, not played yet). A spec that isn't here has no engine.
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
const RS_BUFF = 'Tracked Buffs', RS_BAR = 'Tracked Bars (or Tracked Buffs)', RS_ESS = 'Essential Cooldowns';
const rsBurst = spell => ({ name: spell + ' + burst', lines: ['#showtooltip ' + spell, "/use Light's Potential", '{racial}', '/use 13', '/use 14', '/cast ' + spell] });
const rsAfter = (cmd, what) => `Once it's on your bar, type <code>/konarot ${cmd} macro on</code>. The helper then stops showing ${what || 'the potion and trinkets'} separately. Press the macro when the helper shows its spell.`;
const ROT_SPECS = {
  'Death Knight|Blood': { st: 'test', note: "Covers San'layn and Deathbringer.",
    macros: [rsBurst('Dancing Rune Weapon')], after: rsAfter('blood'),
    cdm: [
      { name: 'Bone Shield', id: 195181, where: RS_BUFF, maybe: true },
      { name: 'Essence of the Blood Queen', id: 433925, where: RS_BUFF, maybe: true, why: "San'layn only" },
      { name: 'Exterminate', id: 441416, where: RS_BUFF, maybe: true, why: 'Deathbringer only' },
      { name: 'Dancing Rune Weapon', id: 49028, where: RS_BAR },
    ] },
  'Death Knight|Frost': { st: 'ready', note: 'Covers Deathbringer and Rider of the Apocalypse. The macro is for Deathbringer, because it sits on Reaper\'s Mark.',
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
  'Death Knight|Unholy': { st: 'ready', note: "Covers San'layn and Rider of the Apocalypse.",
    macros: [rsBurst('Dark Transformation')], after: rsAfter('unholy'),
    cdm: [
      { name: 'Sudden Doom', id: 81340, where: RS_BUFF },
      { name: 'Lesser Ghoul', id: 1254252, where: RS_BUFF, maybe: true, why: 'The count on Scourge Strike' },
      { name: 'Essence of the Blood Queen', id: 433925, where: RS_BUFF, maybe: true, why: "San'layn only" },
      { name: 'Dark Transformation', id: 1233448, where: RS_BAR },
    ] },
  'Demon Hunter|Havoc': { st: 'test', note: 'Covers Aldrachi Reaver and Fel-scarred. It suggests Vengeful Retreat as part of the rotation; <code>/konarot havoc vr off</code> removes the jump.',
    macros: [rsBurst('Vengeful Retreat')], after: rsAfter('havoc'),
    cdm: [
      { name: 'Rending Strike', id: 442442, where: RS_BUFF, why: 'Aldrachi Reaver only' },
      { name: 'Glaive Flurry', id: 442435, where: RS_BUFF, why: 'Aldrachi Reaver only' },
    ] },
  'Demon Hunter|Vengeance': { st: 'test', note: "Covers Annihilator and Aldrachi Reaver. Demon Spikes and Infernal Strike aren't suggested, so keep pressing those yourself.",
    macros: [rsBurst('Metamorphosis')], after: rsAfter('vengeance'),
    cdm: [
      { name: 'Voidfall', id: 1256302, where: RS_BUFF, maybe: true, why: 'Annihilator only. Worth about 2% damage' },
      { name: 'Rending Strike', id: 442442, where: RS_BUFF, why: 'Aldrachi Reaver only' },
      { name: 'Glaive Flurry', id: 442435, where: RS_BUFF, why: 'Aldrachi Reaver only' },
      { name: 'Soul Fragments', id: 203981, where: RS_BUFF, maybe: true, why: "Only needed if the helper can't read the count on Soul Cleave" },
      { name: 'Metamorphosis', id: 187827, where: RS_BAR },
    ] },
  'Druid|Feral': { st: 'ready', note: "Made for Wildstalker. It's the one engine that hasn't been checked in sims.",
    macros: [
      { name: "Rake + Tiger's Fury", lines: ['#showtooltip Rake', "/cast Tiger's Fury", '/cast Rake'] },
      { name: "Primal Wrath + Tiger's Fury", lines: ['#showtooltip Primal Wrath', "/cast Tiger's Fury", '/cast Primal Wrath'] },
      { name: "Frantic Frenzy + Tiger's Fury", lines: ['#showtooltip Frantic Frenzy', "/cast Tiger's Fury", '/cast Frantic Frenzy'] },
      { name: 'Incarnation + trinkets + potion', lines: ['#showtooltip Incarnation: Avatar of Ashamane', '/cast Incarnation: Avatar of Ashamane', '/use 13', '/use 14', "/use Light's Potential"] },
    ],
    after: "With the Tiger's Fury macros on your bar, type <code>/konarot feral tf off</code> so the helper stops suggesting it separately.",
    cdm: [
      { name: 'Rake', id: 1822, where: RS_ESS, why: 'Shows it on your target, with the refresh glow' },
      { name: 'Rip', id: 1079, where: RS_ESS, why: 'Same as Rake' },
      { name: "Apex Predator's Craving", id: 391882, where: RS_BUFF, why: 'For the free Ferocious Bite icon' },
      { name: "Tiger's Fury", id: 5217, where: RS_BAR },
      { name: 'Incarnation: Avatar of Ashamane', id: 102543, where: RS_BAR },
    ] },
  'Druid|Guardian': { st: 'test', note: "Covers Elune's Chosen and Druid of the Claw. Ironfur, Barkskin and Frenzied Regeneration aren't suggested, so keep pressing those yourself.",
    macros: [rsBurst('Incarnation: Guardian of Ursoc')], after: rsAfter('guardian'),
    cdm: [
      { name: 'Answered Calling', id: 1308647, where: RS_BUFF, maybe: true, why: 'The Wild Guardian spirit' },
      { name: 'Dream Conduit', id: 1308176, where: RS_BUFF, maybe: true, why: 'The Maul that calls the spirit' },
      { name: 'Galactic Guardian', id: 213708, where: RS_BUFF },
      { name: 'Incarnation: Guardian of Ursoc', id: 102558, where: RS_BAR, why: "Or Berserk, if that's what you have" },
    ] },
  'Hunter|Beast Mastery': { st: 'test', note: 'Pack Leader only. With Dark Ranger talents it uses an older, simpler list.',
    macros: [rsBurst('Bestial Wrath')], after: rsAfter('bm'),
    cdm: [
      { name: 'Beast Cleave', id: 268877, where: RS_BUFF, maybe: true },
      { name: 'Cobra Fang', id: 1299389, where: RS_BUFF, maybe: true, why: 'From the 12.1 set' },
      { name: 'Howl of the Pack Leader', id: 471877, where: RS_BUFF, maybe: true },
    ] },
};
