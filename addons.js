/* Raid > Addons: the guild's own addons - a card for each with its read-me and download.
   Rotation also has class / spec tiles; their data is in rotation-specs.js. The zips live in addons/ next to this page; to update one, replace
   its zip (and bump `version` / `updated` below, and `build` for a second zip on the same day). */
const ADDONS = [
  {
    id: 'rolls', name: 'Rolls', zip: 'addons/Rolls.zip', version: '0.98.0', updated: '2026-12-29', build: 2, slash: '/apoth roll',
    tagline: 'Our loot rolls, the way we run them: a roll popup for raiders and a roll window for the loot master.',
    who: 'Everyone in the raid',
    images: [
      { src: 'addons/img/rolls-popup.png?v=2', cap: 'The roll popup a raider gets when an item is put up (shown in test mode).' },
      { src: 'addons/img/rolls-window.png?v=2', cap: 'The loot master\'s Rolling window: the rolls ranked by our rules, super rolls used this week on the left, items rolled this week on the right.' },
    ],
    sections: [
      ['What it does', `<p>Rolls follows our <a href="#rules" data-tab="rules">loot rules</a>:
        <b>101</b> super roll &middot; <b>100</b> upgrade &middot; <b>99</b> minor upgrade &middot; <b>50</b> off-spec &middot; <b>25</b> transmog.
        It works with Gargul too: when the loot master posts an item for rolls in raid chat, your popup opens either way.</p>`],
      ['For raiders: the roll popup', `<ul>
        <li>When an item goes up, a popup shows the item, a timer bar and six buttons: <b>Super</b>, <b>Upgrade</b>, <b>Minor</b>, <b>Off-spec</b>, <b>Tmog</b> and <b>Pass</b>. Click one and it does the <code>/roll</code> for you.</li>
        <li>Under the item name: how it compares to what you wear (<i>+12 ilvl upgrade</i>) and whether your super roll is ready.</li>
        <li><b>Buttons that don't apply are greyed out:</b> Super / Upgrade / Minor need your armor type and your spec's main stat; Off-spec needs one of your other specs to use it; Tmog greys out if you already have the look.</li>
        <li>If you're on the guild-utility list, Off-spec reads <b>Guild OS</b>.</li>
        <li>Nothing on the item for you (not your armor, look already collected)? No popup at all. (You can turn that off.)</li>
        <li>Hover a button for its exact roll and the super-roll rules. Drag the popup to move it.</li>
      </ul>`],
      ['Super rolls', `<ul>
        <li>Primary mains only, main spec, one per week.</li>
        <li>It's only <b>used up if it's contested</b>: you win it on a 101 while someone else also rolled Super, Upgrade or Minor. Nobody else rolling main spec = you keep it.</li>
        <li>After it's used, your 101 counts as an upgrade roll (value &minus; 1) until the weekly reset.</li>
      </ul>`],
      ['For the loot master: the Rolling window', `<ul>
        <li>Open it with <code>/apoth roll</code>. Shift-click an item into the box and press <b>Start</b> (or <code>/apoth roll [item]</code>). It announces the roll in raid warning.</li>
        <li>Rolls are ranked live by our rules: tier first, then group priority (Core mains ahead of everyone else on main-spec rolls), then the number. Each line shows the roller's group, sim % and whether it's on their BiS list.</li>
        <li><b>End &amp; announce</b> (or when the timer runs out) posts the winner and why; ties get a reroll call.</li>
        <li><b>Super rolls used this week</b> (left) lists everyone whose super got used up.</li>
        <li><b>Rolled for this week</b> (right) lists every item put up, with its winner, a gold <b>S</b> for super-roll wins, and <b>(traded)</b> / <b>(not traded)</b>. Alt-click a line to mark it traded by hand.</li>
        <li><b>Trading:</b> open a trade with a winner and the item they won goes into the trade window for you. You still press Trade.</li>
        <li><b>Import roster</b>: copy the import from Officer &rarr; Loot addon on this site and paste it in. That tells the addon who is a primary main, secondary main, Initiate or everyone else, plus their sims and BiS lists.</li>
      </ul>`],
      ['Testing it solo', `<p>In the Rolling window, <b>Test</b> runs a pretend roll on the item in the box (or something you wear): your real popup, people from the imported roster rolling, and the result. <b>Test all</b> steps through every popup case and prints PASS / FAIL for each.
        Nothing goes to chat and nothing is saved; test rolls show with a blue <b>(test)</b> tag until you <code>/reload</code>.</p>`],
      ['Commands', `<table class="ad-cmds">
        <tr><td><code>/apoth roll</code></td><td>open the Rolling window</td></tr>
        <tr><td><code>/apoth roll [item]</code></td><td>start a roll on an item (shift-click it in)</td></tr>
        <tr><td><code>/apoth roll import</code></td><td>paste the roster from the site</td></tr>
        <tr><td><code>/apoth roll test</code> &middot; <code>testall</code></td><td>try it solo</td></tr>
        <tr><td><code>/apoth roll options</code></td><td>settings (also Esc &rarr; Options &rarr; AddOns &rarr; Rolls)</td></tr>
      </table>`],
    ],
  },
  {
    id: 'rotation', name: 'Rotation', zip: 'addons/Rotation.zip', version: '0.100.12', updated: '2026-12-30', slash: '/rot',
    tagline: 'A rotation helper: what to press next, with targeting modes, cooldown holds, and its own priority engine for every spec.',
    who: 'Anyone who wants a next-button helper',
    images: [],
    sections: [
      ['Quick start', `<p>The only command is <code>/rot</code>.</p>
        <ul>
        <li>A few seconds after you log in, it sets up Blizzard's Cooldown Manager for your spec and asks you to <code>/reload</code>. Each row is offered once per character and spec. A talent change only adds rows it has not offered before, and rows you remove stay removed.</li>
        <li>The first time you log in with it, it starts unlocked: drag it where you want it (mouse wheel = size), then type <code>/rot lock</code>. <code>/rot unlock</code> unlocks it again later.</li>
        <li>Under the helper are two clickable icons: targeting mode, and cooldowns. Left-click to change them, right-click for options.</li>
        <li>Keys, if you want them: Esc &rarr; Options &rarr; Keybindings &rarr; Rotation. <b>Hold cooldowns</b> and <b>Cycle target mode</b>. Neither has a default key.</li>
      </ul>`],
      ['What it does', `<p>Shows the next few buttons to press, built on Blizzard's own suggestion plus a SimC-style priority for your spec, with procs, burst windows, defensives and interrupts.
        Every spec has its own full priority engine. Most are brand new: check your spec above to see whether it has been played in game yet.
        Healer specs suggest damage by default, and healing too in delves or when you're the healer in a 5-player group.
        <code>/rot &lt;spec&gt; heal on</code>, <code>off</code> or <code>auto</code> changes that.</p>`],
      ['How it looks', `<ul>
        <li>A big icon for the next press, with the next two after it.</li>
        <li>Off-GCD cooldowns (like Incarnation or Pillar of Frost) sit as small icons <b>above</b> the press they go with; trinkets and your potion ride along with your burst.</li>
        <li>Free procs (free Ferocious Bites, Rime Howling Blasts) show to the <b>left</b> of the big icon with a gold glow, one per stack, without changing the rotation.</li>
        <li>The finisher glows when you're at full combo points.</li>
        <li>The left icon under the helper is targeting: Auto, Single target, or Priority target. Left-click cycles them. The right icon holds or releases cooldowns. If the helper is already holding them by itself, left-click lets them go for this pull. On Ula'tek that release lasts only until the current burn window ends. Right-click either icon to open options.</li>
      </ul>
      <figure class="ad-inline"><a href="addons/img/rotation-helper.png?v=3" target="_blank" rel="noopener"><img src="addons/img/rotation-helper.png?v=3" alt="Illustration of the Rotation helper" loading="lazy"></a><figcaption class="hint">Illustration drawn from the addon, not an in-game screenshot. Frost Death Knight example, with the toggle row underneath. Tap the picture to open it larger.</figcaption></figure>`],
      ['Commands and keys', `<table class="ad-cmds">
        <tr><td><code>/rot</code></td><td>what it suggests, and why</td></tr>
        <tr><td><code>/rot options</code></td><td>settings (also Esc &rarr; Options &rarr; AddOns &rarr; Rotation)</td></tr>
        <tr><td><code>/rot mode</code></td><td>targeting: <code>auto</code>, <code>single</code> or <code>priority</code>. A login or <code>/reload</code> goes back to auto</td></tr>
        <tr><td><code>/rot hold</code></td><td>hold or release the major cooldowns. Same as the Hold cooldowns key</td></tr>
        <tr><td><code>/rot unlock</code> / <code>lock</code></td><td>move it, then lock it</td></tr>
        <tr><td><code>/rot cdm</code></td><td>Cooldown Manager rows your spec reads. Also <code>setup</code>, <code>check</code>, <code>undo</code>, <code>hide</code></td></tr>
        <tr><td><code>/rot off</code> / <code>on</code></td><td>this spec only</td></tr>
        <tr><td><code>/rot &lt;spec&gt;</code></td><td>that spec's options. Your spec's word is on its tile above</td></tr>
      </table>
      <p class="hint">Everything else, including the timings, is in <code>/rot options</code>.</p>`],
      ['Targeting', `<ul>
        <li><b>Auto</b> follows the enemies around you: single target, cleave or area.</li>
        <li><b>Single target</b> plays as if there were only one enemy.</li>
        <li><b>Priority target</b> puts the damage on your current target inside a pack, and still uses cooldowns and free area spells. Blood, Frost Death Knight, Unholy, Vengeance, Feral, Guardian and Fury have their own priority styles. Other specs play priority as single target.</li>
        <li>The default style is <b>Balanced</b>: most of the area rotation, with the main spenders on your target. <b>Light</b> is nearly the area rotation. <b>Strict</b> plays your target as if it were alone.</li>
        <li>You pick Priority yourself. Automatic switching is off. If you turn it on, Auto can switch for a marked target (the default trigger). The presets are Recommended, Light cleave, Aggressive and Manual only.</li>
        <li>When combat ends, manual Priority goes back to Auto. Manual Single target stays. Change any of this in <code>/rot options</code> under <b>Priority targeting</b>, or with <code>/rot prio</code>.</li>
      </ul>
      <figure class="ad-inline ad-wide"><a href="addons/img/rotation-toggles.png?v=3" target="_blank" rel="noopener"><img src="addons/img/rotation-toggles.png?v=3" alt="Illustration of the targeting and cooldown toggles" loading="lazy"></a><figcaption class="hint">Illustration drawn from the addon, not an in-game screenshot. Auto can show single, area or priority. Manual modes and holds use their own labels. Tap the picture to open it larger.</figcaption></figure>`],
      ['Holding cooldowns', `<ul>
        <li><b>By hand:</b> <code>/rot hold</code>, the Hold cooldowns key, or the cooldown icon under the helper. They stay held until you release them, or until you log out or <code>/reload</code>.</li>
        <li><b>While a dungeon pack is being gathered:</b> offensive cooldowns wait until no new enemy has joined for a moment. On by default.</li>
        <li><b>Small packs:</b> the 90 second and longer cooldowns wait for a bigger pack (4 or more by default), for the first 20 seconds of the fight. Frost Death Knight skips this unless you turn it on.</li>
        <li><b>End of a pull:</b> offensive cooldowns wait for the next pull when this one is about to end. In raids that's trash only, because nothing comes right after a boss.</li>
        <li><b>Delay:</b> <code>/rot delay &lt;seconds&gt;</code> holds the major cooldowns for the first seconds of each fight. 0 is off, which is the default.</li>
        <li>If the helper is holding them by itself, press Hold cooldowns (or click the icon) to release them for that pull. On Ula'tek that release lasts only until the current burn window ends. The other burn holds stay released for the rest of the pull. Press it again to hold them yourself.</li>
        <li><b>DoTs:</b> no new DoT on a target under 7% health, or one about to die. On a boss, only when it's about to die. <code>/rot dotcutoff</code> changes the number; 0 turns it off.</li>
      </ul>
      <p class="hint">Automatic holds show on the cooldown chip as <b>hold: gather</b>, <b>hold: small</b>, <b>hold: ending</b>, <b>hold: adds</b> or <b>hold: burn</b>.</p>`],
      ['Boss fights', `<p>These are on by default. Switch any of them off in <code>/rot options</code>.</p>
        <ul>
        <li><b>Ula'tek</b> (Heroic): a cooldown that becomes ready waits for the next burn window when that burn is close enough. Specs with a preset: Feral, Frost Death Knight, Unholy, Fury, Guardian, Blood and Vengeance.</li>
        <li><b>Adderis and Aspix:</b> one of the two is always immune, so the helper counts one enemy fewer while both live.</li>
        <li><b>Kystia Manaheart:</b> for the whole fight, Auto focuses Nibbles. Specs with a priority style play Priority target; the others play single target. A short hold (up to 15 seconds) also waits for Destabilized as Nibbles nears 20%.</li>
        <li><b>Entombed Sentinels:</b> the two bosses are tanked far apart, so at most one of them counts. Adds still count.</li>
        <li><b>Ziekket:</b> dormant Lightspawn Lashers aren't counted. Big cooldowns also wait up to 8 seconds for the next lasher wave.</li>
        <li><b>Short burn holds</b> for damage specs, then they release if the burn hasn't started: Kystia Manaheart and The Coiled Altar up to 15 seconds (45 second and longer cooldowns), Kith'ix up to 10 seconds (45 second and longer), Xathuux the Annihilator and Sszorak up to 8 seconds (90 second and longer). If you release one of these yourself, they stay released for the rest of the pull. On Ula'tek a release lasts only until the current burn window ends.</li>
      </ul>`],
      ['Setting it up', `<ul>
        <li>Pick a spot in <code>/rot options</code> under <b>Where it sits</b>, such as <b>Middle of the screen, under your character</b>.</li>
        <li>Cooldown Manager setup adds the missing Tracked Buffs, Tracked Bars <b>and</b> Essential Cooldowns in a new layout. Your own layout isn't changed. Type <code>/reload</code> when it asks. Each row is offered once per character and spec: a talent change only adds rows it never offered before, and rows you remove stay removed. <code>/rot cdm setup</code> does it again now, <code>/rot cdm check</code> only shows what it would add, and <code>/rot cdm undo</code> goes back. Turn automatic setup off in <code>/rot options</code> under <b>Cooldown Manager</b>.</li>
        <li><code>/rot cdm</code> lists the rows your spec's engine reads, and warns you if a whole section is hidden.</li>
        <li><code>/rot cdm hide</code> or <code>/rot cdm hide on</code> makes the Cooldown Manager invisible while the helper keeps reading it. <code>off</code> brings it back.</li>
        <li><code>/rot &lt;spec&gt; macro on</code> (every engine but Feral): if your potion, racial and trinkets are in a macro with the spec's burst spell, this stops it suggesting them separately.</li>
        <li><code>/rot feral tf off</code> stops it suggesting Tiger's Fury, if you macro it into your other buttons.</li>
        <li><code>/rot options</code> for everything else. The guide below lists the groups on that page.</li>
      </ul>`],
      ['Options', `<p>Open them with <code>/rot options</code>, or Esc &rarr; Options &rarr; AddOns &rarr; Rotation. Open a group for what it does and the default.</p>
      <details class="ad-opt"><summary>Look</summary><ul>
        <li><b>Where it sits.</b> Default: Center stack when that exists, otherwise wherever you drag it. Other choices include Middle of the screen, under your character.</li>
        <li><b>Overall scale, Icons, First icon size, Other icons size, Icon spacing.</b> Defaults: 100%, 3 icons, 44, 34, 4.</li>
        <li><b>Show.</b> Default: in combat or with an enemy targeted.</li>
        <li><b>Show keybinds</b> and <b>Red when out of range.</b> Both on.</li>
      </ul></details>
      <details class="ad-opt"><summary>Suggestions</summary><ul>
        <li><b>Priority to follow.</b> Default: spec engine / SimulationCraft + personal tuning.</li>
        <li><b>First icon from our priority</b> and <b>Use the spec engine.</b> Both on.</li>
        <li><b>Procs first</b> and <b>Big cooldowns ready: orange border.</b> Both on.</li>
        <li><b>Area list from.</b> Default 3 enemies. <b>Also Blizzard's highlight on the action bar button.</b> Off.</li>
        <li><b>Trinkets and combat potion</b> as small icons above the press. On. <b>Full combo points: pink flashing border.</b> On.</li>
        <li><b>No new DoTs under this health %.</b> Default 7. 0 = off.</li>
      </ul></details>
      <details class="ad-opt"><summary>Cooldowns</summary><ul>
        <li><b>Show cooldowns in main rotation.</b> Off: they stay small icons above the press.</li>
        <li><b>Targeting mode.</b> Auto, Single target or Priority target. Back to Auto after a login or <code>/reload</code>.</li>
        <li><b>Clickable icons under the helper.</b> On.</li>
        <li><b>Hold major cooldowns now.</b> Off. The hold by itself ends at logout or <code>/reload</code>. <b>Release them when the fight ends</b> is off.</li>
        <li><b>Delay cooldowns after combat starts.</b> Default 0 seconds.</li>
        <li><b>Hold offensive cooldowns when the pull is about to end.</b> On. About 20 seconds left for the 90 second cooldowns. In raids: trash only.</li>
        <li><b>Dungeons: hold while the pack is being gathered.</b> On. 2.5 seconds without a new enemy, 12 seconds at most.</li>
        <li><b>Dungeons: keep the big cooldowns for bigger packs.</b> On. 4 or more enemies, 20 seconds at most. Frost Death Knight skips this unless you turn it on.</li>
        <li><b>Frost Death Knight: keep cooldowns together.</b> On. 5 seconds after Pillar.</li>
        <li><b>Unholy Death Knight: Putrefy applies the plagues on packs instead of Outbreak (default on for San'layn).</b> With Blightburst, on 3 or more enemies: while the plagues are off and a Putrefy charge is ready, Putrefy takes Outbreak's place, including before the pull. Spotting a pack before the pull needs enemy nameplates visible. Outbreak stays the fallback. On by default for San'layn, off for Rider of the Apocalypse, and not used in PvP. Saved separately for each hero tree. <code>/rot unholy putrefy on|off</code> does the same. <b>Restore recommended defaults</b> puts it back.</li>
      </ul></details>
      <details class="ad-opt"><summary>Priority targeting</summary><ul>
        <li><b>Preset.</b> Default Recommended: Balanced, and you choose Priority yourself.</li>
        <li><b>Style</b> for Blood, Frost Death Knight, Unholy, Vengeance, Feral, Guardian and Fury. Default Balanced.</li>
        <li><b>Unholy: Epidemic from.</b> Default 6 enemies.</li>
        <li><b>Back to Auto after combat.</b> On.</li>
        <li><b>Switch to priority automatically.</b> Off. If you turn it on, the default trigger is a raid marker. Enemies from 2. Back to normal after 2 seconds.</li>
      </ul>
      <figure class="ad-inline ad-wide"><a href="addons/img/rotation-options-priority.png?v=3" target="_blank" rel="noopener"><img src="addons/img/rotation-options-priority.png?v=3" alt="Illustration of the Priority targeting options" loading="lazy"></a><figcaption class="hint">Illustration drawn from the addon, not an in-game screenshot. Tap the picture to open it larger.</figcaption></figure></details>
      <details class="ad-opt"><summary>Boss cooldown holds</summary><ul>
        <li>Each encounter option below is on by default: Adderis and Aspix, Kystia Manaheart focus, Entombed Sentinels, Ziekket dormant lashers.</li>
        <li><b>Ziekket: hold cooldowns before a lasher wave.</b> Default 8 seconds. 0 = off.</li>
        <li>Short burn holds, all on: Kystia and The Coiled Altar, Xathuux, Sszorak, Kith'ix. <b>Burn-phase hold cap</b> default 0, which uses each boss's own cap.</li>
        <li><b>Ula'tek (Heroic): hold cooldowns for the burn windows.</b> On. Your spec's tile lists the preset.</li>
        <li><b>Guardian: Heart of the Wild cat weave.</b> Default reminder on the left.</li>
      </ul>
      <figure class="ad-inline ad-wide"><a href="addons/img/rotation-options-holds.png?v=3" target="_blank" rel="noopener"><img src="addons/img/rotation-options-holds.png?v=3" alt="Illustration of cooldown and boss hold options" loading="lazy"></a><figcaption class="hint">Illustration drawn from the addon, not an in-game screenshot. Frost Death Knight Ula'tek holds shown. Tap the picture to open it larger.</figcaption></figure></details>
      <details class="ad-opt"><summary>Cooldown Manager</summary><ul>
        <li><b>Set it up automatically.</b> On. A few seconds after login, and after a spec or talent change. Each row is offered once per character and spec: a talent change only adds rows it never offered before, and rows you remove stay removed.</li>
        <li><b>Set up now</b> and <b>Undo.</b> Changes apply after <code>/reload</code>.</li>
        <li><b>Keep the Cooldown Manager panels invisible.</b> Off.</li>
      </ul></details>
      <details class="ad-opt"><summary>PvP mode</summary><ul>
        <li><b>PvP mode.</b> Default auto: arenas, battlegrounds, and enemy players with War Mode on.</li>
        <li><b>PvP: burst when they're below.</b> Default 50% health. 0 = whenever the cooldowns are ready.</li>
      </ul></details>
      <details class="ad-opt"><summary>Defensives, interrupts, crowd control</summary><ul>
        <li><b>Green icon: a defensive when my health gets low.</b> On.</li>
        <li><b>Also suggest active mitigation</b> such as Ironfur or Demon Spikes. Off.</li>
        <li><b>Red icon: interrupt / purple: a stun.</b> On.</li>
      </ul></details>
      <details class="ad-opt"><summary>Never suggest</summary><ul>
        <li>Tick spells you press another way, such as Tiger's Fury in a macro. Nothing is ticked to start with. The list is per spec.</li>
      </ul></details>`],
      ['Credits', `<p>Parts are ported from <a href="https://github.com/wealdly/JustAC" target="_blank" rel="noopener">JustAC</a> by wealdly. Licensed under GPL-3.0-or-later.</p>`],
    ],
  },
  {
    id: 'bars', name: 'Bars', zip: 'addons/Bars.zip', version: '0.98.0', updated: '2026-12-29', build: 2, slash: '/apoth bars',
    tagline: "Fades Blizzard's action bars, bags, micro menu and more until you mouse over them.",
    who: 'Anyone who wants a cleaner screen',
    images: [],
    sections: [
      ['What it does', `<p>Pick which parts of Blizzard's interface fade out. They come back when you move the mouse over them. You can fade:</p><ul>
        <li>Action Bars 1 to 8, the pet bar and the stance bar</li>
        <li>Bags and the micro menu</li>
        <li>Buffs and debuffs</li>
        <li>The Cooldown Manager's four sections. They turn invisible but aren't hidden, so <b>Rotation</b> can still read them.</li>
      </ul>`],
      ['Setting it up', `<ul>
        <li><code>/apoth bars</code> opens the settings, or go to Esc &rarr; Options &rarr; AddOns &rarr; Bars.</li>
        <li><b>Out of the box</b> it fades Action Bars 4 to 8, the pet and stance bars, bags and the micro menu. Action Bars 1 to 3, buffs, debuffs and the Cooldown Manager stay visible until you tick them.</li>
        <li><b>In combat:</b> tick this under Always show if you want every faded bar back during fights. It's off to start with.</li>
        <li>You can also change how fast bars fade, how long they wait first, and how see-through they get.</li>
      </ul>`],
      ['When bars show by themselves', `<ul>
        <li>While you drag a spell, or use Edit Mode or Quick Keybind mode, everything shows.</li>
        <li>If Action Bar 1 is set to fade, it still shows while skyriding and in vehicles. You can turn either off.</li>
      </ul>`],
      ['Commands', `<table class="ad-cmds">
        <tr><td><code>/apoth bars</code></td><td>open the settings</td></tr>
        <tr><td><code>/apoth bars show</code></td><td>show everything that's faded; type it again to go back</td></tr>
      </table>`],
      ['Good to know', `<p>Don't run it together with BlizzardBars_Mouseover, because both would control the same bars.</p>`],
      ['Credits', `<p>Parts are adapted from <a href="https://github.com/AvyAddons/BlizzardBars_Mouseover" target="_blank" rel="noopener">BlizzardBars_Mouseover</a> by Avyiel, used under its MIT-style license.</p>`],
    ],
  },
];
let adOpen = 'rolls';
let adSpec = '';                       // the class / spec picked under Rotation
const adRacial = store('apoAddonRacial', {});   // { r: 'Blood Fury' }

/* One card per addon: what it is, its read-me and its download. The read-me opens underneath. */
function addonsRender() {
  const el = document.getElementById('addons-body'); if (!el) return;
  const tile = a => `<div class="ad-tile${adOpen === a.id ? ' on' : ''}">
    <div class="ad-tile-top"><h3>${esc(a.name)}</h3><span class="hint">v${a.version} &middot; updated ${a.updated}</span></div>
    <p>${a.tagline}</p>
    <p class="hint">For: ${esc(a.who)}</p>
    <div class="ad-actions">
      <button type="button" class="rb-btn big ad-read" data-ad="${a.id}" aria-expanded="${adOpen === a.id}" aria-controls="ad-panel">${adOpen === a.id ? 'Close read-me' : a.id === 'rotation' ? 'Read-me &amp; spec setup' : 'Read-me'}</button>
      <a class="rb-btn big" href="${a.zip}?d=${a.updated}${a.build ? '-' + a.build : ''}" download="${esc(a.name)}.zip">&#11015; Download</a>
    </div></div>`;
  const a = ADDONS.find(x => x.id === adOpen);
  el.innerHTML = `<div class="card"><div class="card-head"><h2>Guild addons</h2></div>
    <p class="lead">Addons made for Apotheosis.</p>
    <div class="ad-tiles">${ADDONS.map(tile).join('')}</div></div>
    <div id="ad-panel">${a ? `${a.id === 'rotation' ? `<div class="card">${specsHtml()}</div>` : ''}
    <div class="card"><div class="card-head"><h2>${esc(a.name)} read-me</h2></div>
      <div class="ad-sec"><h3>Installing</h3>${a.id === 'rotation' ? `<ol>
        <li>If you already have this helper, delete the old <b>KonasRotation</b> folder from <code>World of Warcraft\\_retail_\\Interface\\AddOns\\</code> first. This version's folder is <b>Rotation</b>, and your settings start fresh this one time.</li>
        <li>Download <b>Rotation.zip</b> and unzip it.</li>
        <li>Put the <b>Rotation</b> folder into <code>World of Warcraft\\_retail_\\Interface\\AddOns\\</code> (the folder goes straight in there, not inside another folder).</li>
        <li>Restart the game. It's listed as <b>Rotation</b> under <b>Apotheosis</b> in the AddOns list on the character screen.</li>
        <li>Updating after that: download again and replace the <b>Rotation</b> folder. Your settings stay.</li></ol>` : `<ol>
        <li>Download <b>${esc(a.name)}.zip</b> and unzip it.</li>
        <li>Put the folder inside into <code>World of Warcraft\\_retail_\\Interface\\AddOns\\</code> (the folder goes straight in there, not inside another folder).</li>
        <li>Restart the game. It's listed as <b>${esc(a.name)}</b> under <b>Apotheosis</b> in the AddOns list on the character screen.</li>
        <li>Updating: download again and replace the folder. Your settings stay.</li></ol>`}</div>
      ${a.images.length ? `<div class="ad-shots">${a.images.map(i => `<figure><a href="${i.src}" target="_blank" rel="noopener"><img src="${i.src}" alt="${esc(a.name)} screenshot" loading="lazy"${i.width ? ` style="width:min(${i.width}px,100%)"` : ''}></a><figcaption class="hint">${esc(i.cap)}</figcaption></figure>`).join('')}</div>` : ''}
      ${a.sections.map(([h, body]) => `<div class="ad-sec"><h3>${esc(h)}</h3>${body}</div>`).join('')}
    </div>` : ''}</div>`;
}

const RS_LABEL = { ready: 'Ready', test: 'Needs testing', none: 'Not yet' };
function specsHtml() {
  const row = ([cls, specs]) => `<div class="rs-class" style="--cc:${classHex(cls)}"><div class="rs-name">${classIcon(cls)}<b>${esc(cls)}</b></div>
    <div class="rs-specs">${specs.map(sp => { const key = cls + '|' + sp, st = (ROT_SPECS[key] || { st: 'none' }).st;
      return `<button type="button" class="rs-spec ${st}${adSpec === key ? ' on' : ''}" data-rs="${esc(key)}" aria-pressed="${adSpec === key}"><span>${esc(sp)}</span><i>${RS_LABEL[st]}</i></button>`; }).join('')}</div></div>`;
  return `<div class="card-head"><h2>Is my spec ready?</h2></div>
    <p class="lead">Pick your spec for its macros, options and Cooldown Manager setup.</p>
    <p class="rs-key"><span class="ready">Ready</span> played in game. <span class="test">Needs testing</span> its engine is built, but not played in game yet.</p>
    <div class="rs-grid">${ROT_CLASSES.map(row).join('')}</div>
    <div id="rs-detail" aria-live="polite">${adSpec ? specDetail(adSpec) : ''}</div>`;
}

const macroText = m => m.lines.filter(l => l !== '{racial}' || adRacial.r).map(l => l === '{racial}' ? '/cast ' + adRacial.r : l).join('\n');
function specDetail(key) {
  const [cls, sp] = key.split('|'), d = ROT_SPECS[key];
  const head = `<h3 class="rs-title" style="color:${classHex(cls)}">${esc(sp)} ${esc(cls)}</h3>`;
  if (!d) return `<div class="rs-box">${head}<p>There's no engine for this spec yet. The addon still works, but it only shows Blizzard's own suggestion, so there are no macros or Cooldown Manager entries to set up.</p></div>`;
  const racial = d.macros.some(m => m.lines.includes('{racial}'));
  const groups = [...new Set(d.cdm.map(c => c.where))];
  return `<div class="rs-box">${head}
    <p><b>${RS_LABEL[d.st]}.</b> ${d.note} Its options: <code>/rot ${d.word}</code>.</p>
    <h4>Macros</h4>
    ${d.macros.length ? `<p class="hint">Make each one in game with <code>/macro</code>. Swap <b>Light's Potential</b> for the potion you use. 13 and 14 are your trinket slots.</p>` : `<p>No macro has been worked out for this spec yet.${d.burst ? ` The helper shows your trinkets and potion with <b>${esc(d.burst)}</b>.` : ''}</p>`}
    ${racial ? `<label class="rs-racial">Your damage racial <select id="rs-racial"><option value="">None</option>${['Ancestral Call', 'Berserking', 'Blood Fury', 'Fireblood'].map(r => `<option${adRacial.r === r ? ' selected' : ''}>${r}</option>`).join('')}</select></label>` : ''}
    <div class="rs-macros">${d.macros.map((m, i) => `<div class="rs-macro"><div class="rs-mhead"><b>${esc(m.name)}</b><button type="button" class="rb-btn" data-mcopy="${i}">Copy</button></div><pre>${esc(macroText(m))}</pre></div>`).join('')}</div>
    ${d.after ? `<p>${d.after}</p>` : ''}
    <h4>This spec's options</h4>
    ${ROT_OPTS[key] || `<p>Type <code>/rot ${d.word}</code> for this spec's settings.</p>`}
    ${ROT_PRIO[key] ? `<p><b>Priority target.</b> ${ROT_PRIO[key]}</p>` : ''}
    ${ROT_ULATEK[key] ? `<p>${ROT_ULATEK[key]} Change any of that in <code>/rot options</code> under <b>Boss cooldown holds</b>.</p>` : ''}
    <h4>Blizzard's Cooldown Manager</h4>
    ${d.cdm.length ? `<p><b>The quick way:</b> a few seconds after login it sets this up for you, then asks you to <code>/reload</code>. Or type <code>/rot cdm setup</code> out of combat. It adds the missing Tracked Buffs, Tracked Bars and Essential Cooldowns in a new layout and leaves yours alone. Each row is offered once per character and spec; a talent change only adds new rows, and rows you remove stay removed. <code>/rot cdm undo</code> goes back.</p>
    <p class="hint">By hand: open Esc &rarr; Edit Mode &rarr; Cooldown Manager settings, and drag each spell into the section shown. The sections can be tiny or see-through, but not hidden. ${d.optional ? 'None of these are required. Each one makes the helper more exact.' : 'A missing spell only makes the helper guess more.'}</p>
    <div class="rs-cdm">${groups.map(g => `<div class="rs-group"><h5>${esc(g)}</h5><ul>${d.cdm.filter(c => c.where === g).map(c => `<li><a href="https://www.wowhead.com/spell=${c.id}" target="_blank" rel="noopener">${esc(c.name)}</a>${c.maybe ? ' <em>if it\'s offered</em>' : ''}${c.why ? `<span>${esc(c.why)}</span>` : ''}</li>`).join('')}</ul></div>`).join('')}</div>
    ${d.cdm.some(c => c.maybe) ? `<p class="hint"><em>If it's offered</em>: we haven't confirmed the game lists this one. If you can't find it, skip it.</p>` : ''}
    <p>Then type <code>/rot cdm</code> out of combat. It lists what it found and what's missing.</p>` : '<p>Nothing to set up: this spec\'s engine doesn\'t read anything from it.</p>'}</div>`;
}

document.addEventListener('click', e => {
  if (!document.getElementById('addons-body')) return;
  const t = e.target.closest('[data-ad]'), s = e.target.closest('[data-rs]'), c = e.target.closest('[data-mcopy]');
  if (t) {
    adOpen = adOpen === t.dataset.ad ? '' : t.dataset.ad;
    addonsRender();
    const b = document.querySelector(`[data-ad="${t.dataset.ad}"]`); if (b) b.focus({ preventScroll: true });
  } else if (s) {
    const key = s.dataset.rs;
    adSpec = adSpec === key ? '' : key;
    addonsRender();
    const b = [...document.querySelectorAll('[data-rs]')].find(x => x.dataset.rs === key); if (b) b.focus({ preventScroll: true });
    if (adSpec) document.getElementById('rs-detail').scrollIntoView({ block: 'start', behavior: 'smooth' });
  } else if (c) {
    const text = macroText(ROT_SPECS[adSpec].macros[+c.dataset.mcopy]);
    const done = ok => { c.textContent = ok ? 'Copied' : 'Select the text to copy'; setTimeout(() => { c.textContent = 'Copy'; }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => done(true), () => done(false)); else done(false);
  }
});
document.addEventListener('change', e => {
  if (e.target.id !== 'rs-racial') return;
  adRacial.r = e.target.value;
  try { localStorage.setItem('apoAddonRacial', JSON.stringify(adRacial)); } catch (err) { /* blocked */ }
  addonsRender();
  const b = document.getElementById('rs-racial'); if (b) b.focus({ preventScroll: true });
});
addonsRender();
