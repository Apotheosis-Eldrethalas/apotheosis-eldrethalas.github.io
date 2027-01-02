/* Addons tab: the guild's own addons - a card for each with its read-me and download.
   Rotation also has class / spec tiles; their data is in rotation-specs.js. The zips live in addons/ next to this page; to update one, replace
   its zip (and bump `version` / `updated` below, and `build` for a second zip on the same day). */
const ADDONS = [
  {
    id: 'rolls', name: 'Rolls', zip: 'addons/Rolls.zip', version: '0.100.18', updated: '2026-12-31', slash: '/apoth roll',
    tagline: 'Our loot rolls, the way we run them: a roll popup for raiders and a roll window for the loot master.',
    who: 'Everyone in the raid',
    images: [],
    sections: [
      ['Quick start', `<p>Raiders only need the popup. Loot masters use <code>/apoth roll</code>.</p>
        <ul>
        <li>When an item goes up, click a button on the popup. It rolls for you.</li>
        <li>Loot master: <code>/apoth roll</code>, shift-click or drag the item into the box, then <b>Start</b>. You need raid lead or assist.</li>
        <li>Put items up between pulls. During a boss fight the game can lock raid chat, and rolls then can't be read.</li>
        <li>To move the popup or the window: <code>/apoth roll unlock</code>, drag it, mouse wheel to change size, then <code>/apoth roll lock</code>.</li>
      </ul>`],
      ["What's new in 0.100.18", `<ul>
        <li><b>Boss drops.</b> The Rolling window lists the tradeable gear each boss dropped. Click one to put it in the roll box. Warbound items are left out.</li>
        <li><b>Upgrade %.</b> Your sim upgrade from this site shows on the roll popup and in item tooltips. The loot master sees each roller's.</li>
        <li><b>Estimates.</b> No sim for an item? It estimates from stat weights and marks it <b>est.</b> Trinkets don't get an estimate from the built-in weights.</li>
        <li>None of this changes who wins. The loot rules still decide that.</li>
      </ul>`],
      ['What it does', `<p>Rolls follows our <a href="#rules" data-tab="rules">loot rules</a>:
        <b>101</b> super roll &middot; <b>100</b> upgrade &middot; <b>99</b> minor upgrade &middot; <b>50</b> off-spec &middot; <b>25</b> transmog.
        It works with Gargul too: when the loot master posts an item for rolls in raid chat, your popup opens either way.</p>`],
      ['For raiders', `<ul>
        <li>The popup shows the item, a timer, and six buttons: <b>Super</b>, <b>Upgrade</b>, <b>Minor</b>, <b>Off-spec</b>, <b>Tmog</b> and <b>Pass</b>.</li>
        <li>Under the item: how it compares with what you wear, and whether your super roll is ready. If your group isn't known on your character, Super stays clickable and says the loot master will check.</li>
        <li><b>Greyed out:</b> Super, Upgrade and Minor need your armor type and your spec's main stat. Off-spec needs a spec that can use it. Tmog greys out if you already have the look. A cloak counts as wearable by every class.</li>
        <li>On the guild-utility list, Off-spec reads <b>Guild OS</b>.</li>
        <li>Nothing on the item for you? No popup. You can turn that off in the settings.</li>
        <li>Hover a button for its exact roll and the super-roll rules. You can also drag the popup directly.</li>
        <li>A tie asks only the tied players to roll again, on the same kind of roll.</li>
      </ul>
      <figure class="ad-inline"><a href="addons/img/rolls-popup.png?v=5" target="_blank" rel="noopener"><img src="addons/img/rolls-popup.png?v=5" alt="Roll popup" loading="lazy"></a><figcaption class="hint">Illustration drawn from the addon, not an in-game screenshot. Tap the picture to open it larger.</figcaption></figure>`],
      ['Super rolls', `<ul>
        <li>Primary mains only, main spec. One contested win per week.</li>
        <li>It is used up only if you win and someone else rolled Super, Upgrade or Minor. Losing to another super roll, or nobody else rolling main spec, keeps it.</li>
        <li>After you've used your super, a 101 counts as an upgrade roll of one less until the weekly reset.</li>
      </ul>`],
      ['For the loot master', `<ul>
        <li>Rolls rank live: the roll type first, then group, then the number. Main-spec rolls put Core primary and secondary mains ahead of everyone else. Off-spec puts guild-utility names first. Transmog puts people who can wear the item first.</li>
        <li><b>Boss drops</b> under the window lists what each boss dropped that can be traded. Click an item to put it up.</li>
        <li>Each line can show the roller's group, sim % and whether the item is on their BiS list, once the roster is imported.</li>
        <li><b>End &amp; announce</b>, or the timer, posts the winner. A tie starts a new roll for the tied players only, and repeats if they tie again.</li>
        <li>If nobody rolls, the raid is told the item is free. That message does not open another popup.</li>
        <li><b>Undo</b> takes back the last award: the winner, the history line, and the super roll if that win used one. It asks first, and it does not write in raid chat, so tell the raid.</li>
        <li><b>Super rolls used this week</b> on the left lists everyone whose super got used up.</li>
        <li><b>Rolled for this week</b> marks winners, a gold <b>S</b> for a super-roll win, and whether the item was traded. Alt-click a line to mark it traded by hand.</li>
        <li>Open a trade with a winner and the item they won goes into the trade window. You still press Trade. Locked items are skipped.</li>
        <li><b>Import roster</b>: copy the import from Officer &rarr; Loot addon on this site and paste it. That tells the addon who is a primary main, secondary main, Initiate or everyone else, plus their sims and BiS lists. An empty or unreadable paste leaves the current roster alone. <b>Previous roster</b> in the settings swaps back to the import before this one.</li>
        <li><b>Test</b> runs a pretend roll on the item in the box, or something you wear: your real popup, people from the imported roster rolling, and the result. <b>Test all</b> steps through every popup case and prints PASS / FAIL for each. Nothing goes to chat and nothing is saved.</li>
      </ul>
      <figure class="ad-inline ad-wide"><a href="addons/img/rolls-window.png?v=7" target="_blank" rel="noopener"><img src="addons/img/rolls-window.png?v=7" alt="Illustration of the Rolling window" loading="lazy"></a><figcaption class="hint">Illustration drawn from the addon, not an in-game screenshot. Tap the picture to open it larger.</figcaption></figure>`],
      ['Commands', `<table class="ad-cmds">
        <tr><td><code>/apoth roll</code></td><td>open the Rolling window</td></tr>
        <tr><td><code>/apoth roll [item]</code></td><td>start a roll on an item</td></tr>
        <tr><td><code>/apoth roll undo</code></td><td>take back the last award</td></tr>
        <tr><td><code>/apoth roll import</code></td><td>paste the roster from the site</td></tr>
        <tr><td><code>/apoth roll test</code> &middot; <code>testall</code></td><td>try it solo</td></tr>
        <tr><td><code>/apoth roll unlock</code> / <code>lock</code></td><td>move the popup and the window, then lock them</td></tr>
        <tr><td><code>/apoth roll options</code></td><td>settings (also Esc &rarr; Options &rarr; AddOns &rarr; Rolls)</td></tr>
        <tr><td><code>/apoth roll on</code> / <code>off</code></td><td>turn Rolls on or off</td></tr>
        <tr><td><code>/apoth roll help</code></td><td>list the commands</td></tr>
      </table>`],
      ['Options', `<p>Open them with <code>/apoth roll options</code>, or Esc &rarr; Options &rarr; AddOns &rarr; Rolls. Open a group for what it does and the default.</p>
      <details class="ad-opt"><summary>Rolls</summary><ul>
        <li><b>Enabled.</b> On.</li>
        <li><b>Only in raid groups.</b> On. Off also listens in party chat.</li>
        <li><b>Roll popup when an item is posted for rolling.</b> On.</li>
        <li><b>No popup for items with nothing to roll on.</b> On.</li>
        <li><b>Play a sound when the roll popup opens.</b> Off.</li>
      </ul></details>
      <details class="ad-opt"><summary>Loot master</summary><ul>
        <li><b>Roll time.</b> Default 30 seconds.</li>
        <li><b>Extra time for late rolls.</b> Default 2 seconds. Rolls in that time still count.</li>
        <li><b>Announce the winner when the time is up.</b> On.</li>
        <li><b>Ask before a new roll replaces a running one.</b> On. Off cancels the running roll.</li>
        <li><b>Put a winner's item in the trade window.</b> On. You still press Trade.</li>
      </ul>
      <figure class="ad-inline ad-wide"><a href="addons/img/rolls-options.png?v=3" target="_blank" rel="noopener"><img src="addons/img/rolls-options.png?v=3" alt="Illustration of the Rolls options" loading="lazy"></a><figcaption class="hint">Illustration drawn from the addon, not an in-game screenshot. Tap the picture to open it larger.</figcaption></figure></details>
      <details class="ad-opt"><summary>Boss drops and upgrades</summary><ul>
        <li><b>Show the Boss drops list</b> and <b>Also catch drops from roll starts, loot messages and the loot window.</b> Both on.</li>
        <li><b>Show each roller's sim upgrade %</b>, <b>your upgrade % on the roll popup</b> and <b>in item tooltips.</b> All on.</li>
        <li><b>Order the rolls by upgrade %.</b> Off. Only changes the order shown, within the same roll type and priority.</li>
        <li><b>Estimate from stat weights</b> when there's no sim, and <b>use the built-in SimulationCraft weights.</b> Both on.</li>
      </ul></details>
      <details class="ad-opt"><summary>Groups</summary><ul>
        <li>Order: overrides, then the imported roster, then guild rank.</li>
        <li><b>Import roster</b> and <b>Previous roster.</b> Nothing is imported to start with. Groups then come from guild rank and overrides.</li>
        <li><b>Overrides.</b> Empty. One name and group per line.</li>
        <li><b>Guild-utility off-specs.</b> Empty. Those names go first on off-spec rolls.</li>
      </ul></details>
      <details class="ad-opt"><summary>Super rolls and history</summary><ul>
        <li><b>Undo the last award</b>, <b>Clear this week's list</b>, and <b>My super roll: mark available</b>.</li>
        <li><b>Copy the history</b> opens the last awards so you can copy them.</li>
      </ul></details>`],
    ],
  },
  {
    id: 'rotation', name: 'Rotation', zip: 'addons/Rotation.zip', version: '0.100.18', updated: '2026-12-31', build: 2, slash: '/rot',
    tagline: 'Shows what to press next, with targeting modes and cooldown holds. Spec macros and setup are in the read-me.',
    who: 'All specs',
    images: [],
    sections: [
      ['Quick start', `<p>The only command is <code>/rot</code>.</p>
        <ul>
        <li>A few seconds after you log in, it sets up Blizzard's Cooldown Manager for your spec and asks you to <code>/reload</code>. Each row is offered once per character and spec. A talent change only adds rows it has not offered before, and rows you remove stay removed.</li>
        <li>The first time you log in with it, it starts unlocked: drag it where you want it (mouse wheel = size), then type <code>/rot lock</code>. <code>/rot unlock</code> unlocks it again later.</li>
        <li>Beside the helper's icons are two small clickable ones: targeting mode, and cooldowns. Left-click to change them, right-click for options.</li>
        <li>Keys, if you want them: Esc &rarr; Options &rarr; Keybindings &rarr; Rotation. <b>Hold cooldowns</b> and <b>Cycle target mode</b>. Neither has a default key.</li>
      </ul>`],
      ["What's new in 0.100.18", `<ul>
        <li><b>The targeting and cooldown icons moved</b> beside the helper's icons, clear of the cast bar and health bar. You can put them back on the Display tab.</li>
        <li><b>Macros tab.</b> <code>/rot options</code> has a new tab with suggested PvE macros for Feral, Frost, Unholy, Fury, Guardian, Blood and Vengeance. It can create them for you, out of combat.</li>
        <li><b>Hidden while mounted.</b> The helper hides while you're mounted, in a vehicle or on a flight path, and comes back in combat. Turn it off on the Display tab.</li>
      </ul>`],
      ["What's new in 0.100.14", `      <p><b>A new settings window.</b> Type <code>/rot options</code> to open it, even in combat. You can also open it from Esc &rarr; Options &rarr; AddOns &rarr; Rotation. Settings are split into six tabs: General, Display, Specs, Cooldowns, Targeting and Advanced. Hover over an option to see what it does. Your existing settings carry over.</p>

      <h4>Frost Death Knight</h4>

      <ul><li><b>Rime in the main row.</b> The free Howling Blast from Rime is now part of the main row of suggestions by default. It waits behind a builder when you have two Killing Machines, or one Killing Machine and at least 3 runes, and otherwise comes before the rest. To get the separate free icon back, turn off <b>Show Rime's Howling Blast in the main row</b> on the Specs tab, or type <code>/rot frost rime off</code>. <code>/rot frost rime on</code> puts it back in the main row. In PvP, Rime still has its own separate icon.</li>
      <li><b>One free icon.</b> When Rime is shown separately, you see only one free Howling Blast icon. Outside PvP, that icon is hidden while Howling Blast is already the big icon.</li>
      <li><b>Pillar timing.</b> Outside PvP, the helper reads how long Pillar of Frost actually has left from the buff or the Cooldown Manager. If it can't read that, it uses the previous 12-second timer.</li>
      <li><b>Burst macro.</b> With <code>/rot frost macro on</code> and cooldown sync on, a ready burst macro was sometimes held back while Reaper's Mark waited for more runes. The burst macro can now be suggested with 2 runes, since it presses Pillar of Frost first. It still waits for the other cooldowns and resources it needs.</li>
      </ul>

      <h4>Every spec</h4>

      <ul><li><b>Keys for spells inside macros.</b> If a spell is only on your bars through a macro, the helper now shows that macro's key. A modifier is shown as S, C or A (Shift, Ctrl, Alt). If two macros have the same name and the helper can't tell which one is on the bar, it shows no key rather than the wrong one. This is on by default. Turn it off with <b>Include keys from your macros</b> on the Display tab.</li>
      <li><b>No more passive suggestions.</b> Outside PvP, a spell that a talent has turned passive is no longer suggested, previewed or listed under Never suggest. For example, Frost Death Knights with Frozen Dominion won't be told to press Remorseless Winter.</li>
      </ul>

      <h4>Unholy Death Knight</h4>

      <ul><li><b>Putrefy on packs.</b> With Blightburst, Putrefy can apply the plagues on packs of 3 or more enemies instead of Outbreak. This is <b>on by default for San'layn and off by default for Rider of the Apocalypse</b>. Change it on the Specs tab or with <code>/rot unholy putrefy on</code> or <code>/rot unholy putrefy off</code>. Each hero tree saves its own choice.</li>
      </ul>

      <h4>Bug fixes</h4>

      <ul><li><b>Stack counts.</b> In combat, the helper could read more stacks than a buff really had. It now reads them more reliably and uses a fallback when it can't tell.</li>
      <li>Fixed an error that could happen when opening the settings and the Never suggest list, for example on Blood, Frost, Guardian and Vengeance.</li>
      <li>Feral now tracks Rake and Rip, and Frost tracks Reaper's Mark, from their Cooldown Manager rows on the target.</li>
      <li>Fixed a possible error when automatic priority targeting reads a hidden raid marker in combat.</li>
      <li>Spec changes are handled more cleanly, and turning the helper off restores the Cooldown Manager panels' visibility.</li>
      <li>Fixed two problems in the options window: sliders set to 0 could be missing their thumb, and an open dropdown could stay on screen after its option disappeared.</li>
      </ul>`],
      ['What it does', `<p>Shows the next few buttons to press, built on Blizzard's own suggestion plus a SimC-style priority for your spec, with procs, burst windows, defensives and interrupts.
        Every spec has its own full priority engine. Most are brand new: check your spec above to see whether it has been played in game yet.
        Healer specs suggest damage by default, and healing too in delves or when you're the healer in a 5-player group.
        <code>/rot &lt;spec&gt; heal on</code>, <code>off</code> or <code>auto</code> changes that.</p>`],
      ['How it looks', `<ul>
        <li>A big icon for the next press, with the next two after it.</li>
        <li>Off-GCD cooldowns (like Incarnation or Pillar of Frost) sit as small icons <b>above</b> the press they go with; trinkets and your potion ride along with your burst.</li>
        <li>Free Ferocious Bites show to the <b>left</b> of the big icon with a gold glow, one per stack, without changing the rotation. On Frost Death Knight, the free Howling Blast from Rime is part of the main row by default. <code>/rot frost rime off</code> shows it as that separate icon instead.</li>
        <li>The finisher glows when you're at full combo points.</li>
        <li>The first small icon beside the helper is targeting: Auto, Single target, or Priority target. Left-click cycles them. The second one holds or releases cooldowns. If the helper is already holding them by itself, left-click lets them go for this pull. On Ula'tek that release lasts only until the current burn window ends. Right-click either icon to open options.</li>
      </ul>
      <figure class="ad-inline"><a href="addons/img/rotation-helper.png?v=8" target="_blank" rel="noopener"><img src="addons/img/rotation-helper.png?v=8" alt="Illustration of the Rotation helper" loading="lazy"></a><figcaption class="hint">Illustration drawn from the addon, not an in-game screenshot. Tap the picture to open it larger.</figcaption></figure>`],
      ['Commands and keys', `<table class="ad-cmds">
        <tr><td><code>/rot</code></td><td>what it suggests, and why</td></tr>
        <tr><td><code>/rot options</code></td><td>opens the tabbed settings window, even in combat (also Esc &rarr; Options &rarr; AddOns &rarr; Rotation)</td></tr>
        <tr><td><code>/rot mode</code></td><td>targeting: <code>auto</code>, <code>single</code> or <code>priority</code>. A login or <code>/reload</code> goes back to auto</td></tr>
        <tr><td><code>/rot hold</code></td><td>hold or release the major cooldowns. Same as the Hold cooldowns key</td></tr>
        <tr><td><code>/rot unlock</code> / <code>lock</code></td><td>move it, then lock it</td></tr>
        <tr><td><code>/rot cdm</code></td><td>Cooldown Manager rows your spec reads. Also <code>setup</code>, <code>check</code>, <code>undo</code>, <code>hide</code></td></tr>
        <tr><td><code>/rot off</code> / <code>on</code></td><td>this spec only</td></tr>
        <tr><td><code>/rot &lt;spec&gt;</code></td><td>that spec's options. Your spec's word is on its tile above</td></tr>
        <tr><td><code>/rot frost rime on</code> / <code>off</code></td><td>Frost Death Knight: show Rime's Howling Blast in the main row, or as a separate free icon</td></tr>
      </table>
      <p class="hint">Everything else, including the timings, is in <code>/rot options</code>.</p>`],
      ['Targeting', `<ul>
        <li><b>Auto</b> follows the enemies around you: single target, cleave or area.</li>
        <li><b>Single target</b> plays as if there were only one enemy.</li>
        <li><b>Priority target</b> puts the damage on your current target inside a pack, and still uses cooldowns and free area spells. Blood, Frost Death Knight, Unholy, Vengeance, Feral, Guardian and Fury have their own priority styles. Other specs play priority as single target.</li>
        <li>The default style is <b>Balanced</b>: most of the area rotation, with the main spenders on your target. <b>Light</b> is nearly the area rotation. <b>Strict</b> plays your target as if it were alone.</li>
        <li>You pick Priority yourself. Automatic switching is off. If you turn it on, Auto can switch for a marked target (the default trigger). The presets are Recommended, Light cleave, Aggressive and Manual only.</li>
        <li>When combat ends, manual Priority goes back to Auto. Manual Single target stays. Change any of this in <code>/rot options</code> on the <b>Targeting</b> tab, or with <code>/rot prio</code>.</li>
      </ul>
      <figure class="ad-inline ad-wide"><a href="addons/img/rotation-toggles.png?v=5" target="_blank" rel="noopener"><img src="addons/img/rotation-toggles.png?v=5" alt="Illustration of the targeting and cooldown toggles" loading="lazy"></a><figcaption class="hint">Illustration drawn from the addon, not an in-game screenshot. Tap the picture to open it larger.</figcaption></figure>`],
      ['Holding cooldowns', `<ul>
        <li><b>By hand:</b> <code>/rot hold</code>, the Hold cooldowns key, or the cooldown icon beside the helper. They stay held until you release them, or until you log out or <code>/reload</code>.</li>
        <li><b>While a dungeon pack is being gathered:</b> offensive cooldowns wait until no new enemy has joined for a moment. On by default.</li>
        <li><b>Small packs:</b> the 90 second and longer cooldowns wait for a bigger pack (4 or more by default), for the first 20 seconds of the fight. Frost Death Knight skips this unless you turn it on.</li>
        <li><b>End of a pull:</b> offensive cooldowns wait for the next pull when this one is about to end. In raids that's trash only, because nothing comes right after a boss.</li>
        <li><b>Delay:</b> <code>/rot delay &lt;seconds&gt;</code> holds the major cooldowns for the first seconds of each fight. 0 is off, which is the default.</li>
        <li>If the helper is holding them by itself, press Hold cooldowns (or click the icon) to release them for that pull. On Ula'tek that release lasts only until the current burn window ends. The other burn holds stay released for the rest of the pull. Press it again to hold them yourself.</li>
        <li><b>DoTs:</b> no new DoT on a target under 7% health, or one about to die. On a boss, only when it's about to die. <code>/rot dotcutoff</code> changes the number; 0 turns it off.</li>
      </ul>
      <p class="hint">Automatic holds show on the cooldown chip as <b>hold: gather</b>, <b>hold: small</b>, <b>hold: ending</b>, <b>hold: adds</b> or <b>hold: burn</b>.</p>`],
      ['Boss fights', `<p>These are on by default. Switch any of them off in <code>/rot options</code> on the <b>Cooldowns</b> tab.</p>
        <ul>
        <li><b>Ula'tek</b> (Heroic): a cooldown that becomes ready waits for the next burn window when that burn is close enough. Specs with a preset: Feral, Frost Death Knight, Unholy, Fury, Guardian, Blood and Vengeance.</li>
        <li><b>Adderis and Aspix:</b> one of the two is always immune, so the helper counts one enemy fewer while both live.</li>
        <li><b>Kystia Manaheart:</b> for the whole fight, Auto focuses Nibbles. Specs with a priority style play Priority target; the others play single target. A short hold (up to 15 seconds) also waits for Destabilized as Nibbles nears 20%.</li>
        <li><b>Entombed Sentinels:</b> the two bosses are tanked far apart, so at most one of them counts. Adds still count.</li>
        <li><b>Ziekket:</b> dormant Lightspawn Lashers aren't counted. Big cooldowns also wait up to 8 seconds for the next lasher wave.</li>
        <li><b>Short burn holds</b> for damage specs, then they release if the burn hasn't started: Kystia Manaheart and The Coiled Altar up to 15 seconds (45 second and longer cooldowns), Kith'ix up to 10 seconds (45 second and longer), Xathuux the Annihilator and Sszorak up to 8 seconds (90 second and longer). If you release one of these yourself, they stay released for the rest of the pull. On Ula'tek a release lasts only until the current burn window ends.</li>
      </ul>`],
      ['Setting it up', `<ul>
        <li>Pick a spot in <code>/rot options</code> on the <b>Display</b> tab, under <b>Where it sits</b>, such as <b>Middle of the screen, under your character</b>.</li>
        <li>Cooldown Manager setup adds the missing Tracked Buffs, Tracked Bars <b>and</b> Essential Cooldowns in a new layout. Your own layout isn't changed. Type <code>/reload</code> when it asks. Each row is offered once per character and spec: a talent change only adds rows it never offered before, and rows you remove stay removed. <code>/rot cdm setup</code> does it again now, <code>/rot cdm check</code> only shows what it would add, and <code>/rot cdm undo</code> goes back. Turn automatic setup off in <code>/rot options</code> on the <b>Cooldowns</b> tab.</li>
        <li><code>/rot cdm</code> lists the rows your spec's engine reads, and warns you if a whole section is hidden.</li>
        <li><code>/rot cdm hide</code> or <code>/rot cdm hide on</code> makes the Cooldown Manager invisible while the helper keeps reading it. <code>off</code> brings it back.</li>
        <li><code>/rot &lt;spec&gt; macro on</code> (every engine but Feral): if your potion, racial and trinkets are in a macro with the spec's burst spell, this stops it suggesting them separately.</li>
        <li><code>/rot feral tf off</code> stops it suggesting Tiger's Fury, if you macro it into your other buttons.</li>
        <li><code>/rot options</code> for everything else. The guide below lists the tabs on that window.</li>
      </ul>`],
      ['Options', `      <p>Type <code>/rot options</code>, or go to Esc &rarr; Options &rarr; AddOns &rarr; Rotation and press <b>Open Rotation Options</b>. Hover over an option for details. Scroll within a tab to see the rest.</p>

      <h4>General</h4>

      <figure class="ad-inline ad-wide"><a href="addons/img/rotation-options-1-general.png?v=0.100.14b" target="_blank" rel="noopener"><img src="addons/img/rotation-options-1-general.png?v=0.100.14b" alt="Illustration of the General tab in the Rotation settings window" loading="lazy"></a><figcaption class="hint">Illustration of the settings window, drawn from the addon, not an in-game screenshot. Tap the picture to open it larger.</figcaption></figure>

      <ul><li>A quick introduction, plus <b>Unlock &amp; Move</b> and <b>Reset position</b>.</li>
      <li><b>Main settings:</b> turn the helper on or off for this spec (on by default), choose the priority source (default: spec engine / SimulationCraft order + personal tuning), and choose the targeting mode (default: Auto).</li>
      <li><b>Recommended presets:</b> <b>Restore Recommended Cooldown Defaults</b>, <b>Reset Priority to Recommended</b>, and <b>Set Up Cooldown Manager</b>. The bottom line shows the current status.</li>
      </ul>

      <h4>Display</h4>

      <figure class="ad-inline ad-wide"><a href="addons/img/rotation-options-2-display.png?v=0.100.18" target="_blank" rel="noopener"><img src="addons/img/rotation-options-2-display.png?v=0.100.18" alt="Illustration of the Display tab in the Rotation settings window" loading="lazy"></a><figcaption class="hint">Illustration of the settings window, drawn from the addon, not an in-game screenshot. Tap the picture to open it larger.</figcaption></figure>

      <ul><li><b>Placement:</b> <b>Where it sits</b> and, for the center placement, its height. Default: Center stack when that exists, otherwise wherever you drag it.</li>
      <li><b>Position and scale:</b> unlock or lock the helper, reset its position, and change the overall scale (default 100%).</li>
      <li><b>Icons:</b> number of icons, first icon size, other icons size and spacing. Defaults: 3, 44, 34 and 4.</li>
      <li><b>When and what to show:</b> when the helper appears (default: in combat or with an enemy targeted). <b>Show keybinds</b> and <b>Include keys from your macros</b> are both on, and the macro option is unavailable while keybinds are off.</li>
      <li>Also here: red when out of range, procs first, orange border when big cooldowns are ready, the full combo point warning, trinkets and combat potion, and the clickable icons beside the helper (all on by default). Blizzard's highlight on the action bar button is off by default.</li>
      </ul>

      <h4>Specs</h4>

      <figure class="ad-inline ad-wide"><a href="addons/img/rotation-options-3-specs.png?v=0.100.14b" target="_blank" rel="noopener"><img src="addons/img/rotation-options-3-specs.png?v=0.100.14b" alt="Illustration of the Specs tab in the Rotation settings window" loading="lazy"></a><figcaption class="hint">Illustration of the settings window, drawn from the addon, not an in-game screenshot. Tap the picture to open it larger.</figcaption></figure>

      <ul><li><b>Spec engine and priority:</b> whether the first icon comes from Rotation's priority and whether to use the spec engine (both on). Area list from 3 enemies by default. No new DoTs under 7% health by default; 0 turns that off.</li>
      <li><b>Per spec:</b> a card for each supported spec. Options under a card appear while you play that spec.
      <ul><li><b>Frost Death Knight:</b> keep cooldowns together (on by default), how many seconds after Pillar of Frost its partners can still go (default 5), and the small-pack hold (off by default for Frost). <b>Show Rime's Howling Blast in the main row</b> is on by default. Turn it off, or type <code>/rot frost rime off</code>, for a separate free icon.</li>
      <li><b>Unholy Death Knight:</b> Putrefy applies the plagues on packs instead of Outbreak. <b>On by default for San'layn, off by default for Rider of the Apocalypse.</b> Not used in PvP. <code>/rot unholy putrefy on</code> or <code>off</code> does the same.</li>
      <li><b>Guardian:</b> Heart of the Wild cat weave. Default: a reminder on the left. Other choices: in the queue, or off.</li>
      <li>Feral, Fury, Blood and Vengeance cards list their commands.</li>
      </ul>
      </li>
      <li><b>Never suggest (this spec):</b> tick spells you press another way, such as through a macro. Nothing is ticked to start with.</li>
      </ul>

      <h4>Cooldowns</h4>

      <figure class="ad-inline ad-wide"><a href="addons/img/rotation-options-4-cooldowns.png?v=0.100.14b" target="_blank" rel="noopener"><img src="addons/img/rotation-options-4-cooldowns.png?v=0.100.14b" alt="Illustration of the Cooldowns tab in the Rotation settings window" loading="lazy"></a><figcaption class="hint">Illustration of the settings window, drawn from the addon, not an in-game screenshot. Tap the picture to open it larger.</figcaption></figure>

      <ul><li><b>Major cooldowns:</b> show cooldowns in the main rotation (off by default; they stay small icons above the press). Hold major cooldowns now, release that hold when the fight ends (off by default), and delay cooldowns after combat starts (default 0 seconds).</li>
      <li><b>End of a pull:</b> hold offensive cooldowns when the pull is about to end (on), with the time left (default 20 seconds) and the raid setting (default: trash only).</li>
      <li><b>Dungeon packs:</b> hold while a pack is being gathered, and save big cooldowns for bigger packs (both on; bigger pack default 4 enemies). <b>Restore recommended defaults</b> resets these and several spec settings, including Rime and Putrefy.</li>
      <li><b>Encounters and burn phases:</b> Adderis and Aspix, Kystia Manaheart, Entombed Sentinels, Ziekket, and the short burn holds for Kystia, The Coiled Altar, Xathuux, Sszorak and Kith'ix. All on by default. The burn-phase hold cap defaults to 0, which uses each boss's own cap.</li>
      <li><b>Ula'tek (Heroic):</b> hold cooldowns for the burn windows (on by default), adjust your spec's holds, or reset to the preset.</li>
      <li><b>Cooldown Manager:</b> set it up automatically (on by default), <b>Set up now</b>, and <b>Undo</b>. <b>Keep the Cooldown Manager panels invisible</b> is off by default; you turn it on yourself here or with <code>/rot cdm hide on</code>. Setup changes apply after <code>/reload</code>.</li>
      <li><b>Commands:</b> the cooldown commands and keybindings.</li>
      </ul>

      <h4>Targeting</h4>

      <figure class="ad-inline ad-wide"><a href="addons/img/rotation-options-5-targeting.png?v=0.100.14b" target="_blank" rel="noopener"><img src="addons/img/rotation-options-5-targeting.png?v=0.100.14b" alt="Illustration of the Targeting tab in the Rotation settings window" loading="lazy"></a><figcaption class="hint">Illustration of the settings window, drawn from the addon, not an in-game screenshot. Tap the picture to open it larger.</figcaption></figure>

      <ul><li><b>Priority targeting:</b> preset (default Recommended), style (default Balanced), Unholy's Epidemic threshold (default 6 enemies), and going back to Auto after combat (on).</li>
      <li><b>Automatic switching:</b> off by default. You choose Priority mode yourself. If you turn automatic switching on, choose the triggers: raid marker (on), boss in a pack, elite in a pack, or a mob that outlives the pack (all off), plus the minimum number of enemies (default 2) and the delay before leaving (default 2 seconds). A button resets priority to the recommended settings.</li>
      <li><b>Defensives, interrupts, crowd control:</b> defensive icon (on), active mitigation (off), and interrupts and stuns (on).</li>
      <li><b>Keybindings:</b> shows your keys for <b>Hold Major Cooldowns</b> and <b>Cycle Targeting Mode</b>, with a button to open the game's keybindings.</li>
      </ul>

      <h4>Macros</h4>

      <figure class="ad-inline ad-wide"><a href="addons/img/rotation-options-7-macros.png?v=1" target="_blank" rel="noopener"><img src="addons/img/rotation-options-7-macros.png?v=1" alt="Illustration of the Macros tab in the Rotation settings window" loading="lazy"></a><figcaption class="hint">Illustration of the settings window, drawn from the addon, not an in-game screenshot. Tap the picture to open it larger.</figcaption></figure>

      <ul><li>Suggested PvE macros for Feral, Frost, Unholy, Fury, Guardian, Blood and Vengeance. Copy one into <code>/macro</code>, or press <b>Create macro</b> out of combat.</li></ul>

      <h4>Advanced</h4>

      <figure class="ad-inline ad-wide"><a href="addons/img/rotation-options-6-advanced.png?v=0.100.14b" target="_blank" rel="noopener"><img src="addons/img/rotation-options-6-advanced.png?v=0.100.14b" alt="Illustration of the Advanced tab in the Rotation settings window" loading="lazy"></a><figcaption class="hint">Illustration of the settings window, drawn from the addon, not an in-game screenshot. Tap the picture to open it larger.</figcaption></figure>

      <ul><li><b>PvP mode:</b> default Auto (arenas, battlegrounds, and enemy players with War Mode on). <b>PvP: burst when they're below</b> defaults to 50% health.</li>
      <li><b>Slash commands:</b> the list of <code>/rot</code> commands. <code>/rot &lt;spec&gt;</code> covers each spec's own settings.</li>
      <li><b>Help and supported specs:</b> more help and the specs Rotation supports.</li>
      </ul>`],
      ['Credits', `<p>Parts are ported from <a href="https://github.com/wealdly/JustAC" target="_blank" rel="noopener">JustAC</a> by wealdly. Licensed under GPL-3.0-or-later.</p>`],
    ],
  },
  {
    id: 'bars', name: 'Bars', zip: 'addons/Bars.zip', version: '0.100.13', updated: '2026-12-30', slash: '/bars',
    tagline: "Fades Blizzard's action bars, bags, micro menu and more until you mouse over them.",
    who: 'A cleaner screen',
    images: [],
    sections: [
      ['Quick start', `<ul>
        <li><code>/bars</code> opens the settings.</li>
        <li>Out of the box it fades Action Bars 4 to 8, the pet and stance bars, bags and the micro menu. Move the mouse over a faded bar to see it.</li>
        <li><code>/bars show</code> shows every faded bar. Type it again to fade them.</li>
      </ul>`],
      ['What it does', `<p>Pick which parts of the interface fade out. A faded bar turns invisible, but it still takes the mouse, so hovering it brings it back. You can fade Action Bars 1 to 8, the pet bar, the stance bar, bags, the micro menu, buffs, debuffs, and the Cooldown Manager's four sections. A faded Cooldown Manager stays readable for <b>Rotation</b>. If Rotation is already changing that opacity, Bars leaves that section alone.</p>
      <figure class="ad-inline"><a href="addons/img/bars-fade.png?v=2" target="_blank" rel="noopener"><img src="addons/img/bars-fade.png?v=2" alt="Illustration of a faded bar and the same bar on mouseover" loading="lazy"></a><figcaption class="hint">Illustration drawn from the addon, not an in-game screenshot. The faded bar is drawn faintly so you can see where it sits; at the default opacity it is invisible. Tap the picture to open it larger.</figcaption></figure>`],
      ['When bars show by themselves', `<ul>
        <li>While you drag a spell or a pet ability, or use Edit Mode or Quick Keybind mode, the faded bars show.</li>
        <li>A spell flyout keeps that bar shown while it is open.</li>
        <li>If Action Bar 1 is set to fade, it still shows while skyriding and in vehicles. Both are on by default.</li>
        <li><b>In combat</b> and <b>With a target</b> can show every faded bar. Both are off to start with.</li>
      </ul>`],
      ['Commands', `<table class="ad-cmds">
        <tr><td><code>/bars</code></td><td>open the settings (also Esc &rarr; Options &rarr; AddOns &rarr; Bars)</td></tr>
        <tr><td><code>/bars options</code></td><td>the same settings</td></tr>
        <tr><td><code>/bars show</code></td><td>show everything that's faded; type it again to go back</td></tr>
        <tr><td><code>/bars help</code></td><td>list the commands</td></tr>
      </table>`],
      ['Options', `<p>Open a group for what it does and the default.</p>
      <details class="ad-opt"><summary>Hide until mouseover</summary><ul>
        <li><b>Enabled.</b> On.</li>
        <li>Faded by default: Action Bars 4 to 8, Pet Bar, Stance Bar, Bags, Micro Menu.</li>
        <li>Shown by default: Action Bars 1 to 3, Buffs, Debuffs, and the four Cooldown Manager sections.</li>
      </ul>
      <figure class="ad-inline ad-wide"><a href="addons/img/bars-options.png?v=4" target="_blank" rel="noopener"><img src="addons/img/bars-options.png?v=4" alt="Illustration of the Bars options" loading="lazy"></a><figcaption class="hint">Illustration drawn from the addon, not an in-game screenshot. Tap the picture to open it larger.</figcaption></figure></details>
      <details class="ad-opt"><summary>Always show</summary><ul>
        <li><b>In combat.</b> Off.</li>
        <li><b>With a target.</b> Off.</li>
        <li><b>Main bar while skyriding</b> and <b>Main bar in vehicles.</b> Both on. They only matter if Action Bar 1 is set to fade.</li>
      </ul></details>
      <details class="ad-opt"><summary>Fading</summary><ul>
        <li><b>Fade together.</b> Off. On: hovering one faded bar shows all of them.</li>
        <li><b>Fade in</b> and <b>Fade out.</b> Both 0.1 seconds.</li>
        <li><b>Wait before fading out.</b> 1 second.</li>
        <li><b>Faded opacity.</b> 0%, fully invisible.</li>
        <li><b>Shown opacity.</b> 100%.</li>
        <li><b>Show all bars now.</b> Same as <code>/bars show</code>.</li>
      </ul></details>`],
      ['Good to know', `<ul>
        <li>Don't run it together with BlizzardBars_Mouseover, because both would control the same bars.</li>
        <li>The gamepad action bars from patch 12.1.7 are left as they are.</li>
      </ul>`],
      ['Credits', `<p>Parts are adapted from <a href="https://github.com/AvyAddons/BlizzardBars_Mouseover" target="_blank" rel="noopener">BlizzardBars_Mouseover</a> by Avyiel, used under its MIT-style license.</p>`],
    ],
  },
  {
    id: 'timeline', name: 'Boss Timeline', zip: 'addons/BossTimeline.zip', version: '0.100.18', updated: '2027-01-01', build: 4, slash: '/timeline',
    tagline: "Blizzard's boss timeline, easier to read: what's coming, when, and a big warning for the next ability.",
    who: 'Raids and dungeons, tanks most of all',
    images: [],
    sections: [
      ['Quick start', `<ul>
        <li><code>/timeline test</code> shows a preview with Blizzard's own test abilities.</li>
        <li><code>/timeline unlock</code>, drag each window where you want it (mouse wheel = size), then <code>/timeline lock</code>.</li>
        <li><code>/timeline</code> opens the settings.</li>
        <li>This download is new. It passed our tests outside the game, but this version hasn't been in a raid yet. Tell Kona if something looks wrong.</li>
      </ul>`],
      ['What it does', `<ul>
        <li><b>Timeline.</b> Boss abilities slide down a track as they get closer, with their name and the seconds left. The last seconds get more room. Tank, healer and deadly markers come from Blizzard.</li>
        <li><b>Coming up.</b> An ability 5 seconds away also shows big with a countdown and a sound, and shows who the boss is targeting.</li>
        <li><b>Late casts.</b> If the time is up but the boss hasn't cast yet, the icon waits at the bottom and pulses until it goes off.</li>
        <li><b>Big warnings.</b> Blizzard's more serious boss warnings, large in the middle of the screen with a sound.</li>
        <li><b>Spoken calls.</b> A voice says what matters to your role: tank hits about 5 seconds early in a tank spec, "Healing needed" in a healer spec, and "Dispel" when your spec can remove the effect. You can also turn on a "Danger" call for deadly abilities. There are four voices to pick from.</li>
        <li><b>Break timer.</b> A countdown bar for the whole group.</li>
      </ul>
      <figure class="ad-inline ad-wide"><a href="addons/img/timeline-track.png?v=3" target="_blank" rel="noopener"><img src="addons/img/timeline-track.png?v=3" alt="Illustration of the boss timeline and the coming-up icon" loading="lazy"></a><figcaption class="hint">Illustration drawn from the addon, not an in-game screenshot. Tap the picture to open it larger.</figcaption></figure>`],
      ['Break timer', `<p><code>/break 5</code> starts a 5-minute break and says it in group chat. <code>/break 0</code> cancels it. In a raid, only the leader and assistants can do this. Anyone with Boss Timeline, BigWigs or DBM sees the bar, and a break they start shows here too. It can't be started during a boss fight.</p>
        <p>If you use DBM or BigWigs, <code>/break</code> stays theirs. Use <code>/timeline break 5</code> instead.</p>
        <figure class="ad-inline"><a href="addons/img/timeline-break.png?v=2" target="_blank" rel="noopener"><img src="addons/img/timeline-break.png?v=2" alt="Illustration of the break timer bar" loading="lazy"></a><figcaption class="hint">Illustration drawn from the addon, not an in-game screenshot. Tap the picture to open it larger.</figcaption></figure>`],
      ['Commands', `<table class="ad-cmds">
        <tr><td><code>/timeline</code></td><td>open the settings (also Esc &rarr; Options &rarr; AddOns &rarr; Boss Timeline)</td></tr>
        <tr><td><code>/timeline test</code></td><td>preview it</td></tr>
        <tr><td><code>/timeline unlock</code> / <code>lock</code></td><td>move its windows, then lock them</td></tr>
        <tr><td><code>/timeline break 5</code></td><td>a 5-minute break; <code>0</code> cancels</td></tr>
        <tr><td><code>/timeline help</code></td><td>list the commands</td></tr>
      </table>`],
      ['Options', `<p>Open a group for what it does and the default.</p>
      <details class="ad-opt"><summary>Timeline</summary><ul>
        <li><b>Enabled</b> and <b>Show the timeline.</b> Both on.</li>
        <li><b>Lock it to my player frame.</b> Off. On: it sits just above your player frame. Unlocking the windows turns this off.</li>
        <li><b>Hide Blizzard's own timeline.</b> On. Blizzard's keeps running underneath, because this one reads it.</li>
        <li><b>Timeline height.</b> 300.</li>
      </ul></details>
      <details class="ad-opt"><summary>Coming up and warnings</summary><ul>
        <li><b>Show what's about to happen big</b> and its <b>sound.</b> Both on, 5 seconds before.</li>
        <li><b>Big boss warnings.</b> On.</li>
        <li><b>Show who the boss is targeting.</b> On.</li>
        <li><b>Callout voice.</b> Heart. Also Bella, Michael and Classic (the original voice).</li>
        <li><b>Say "Tank hit" before tank hits.</b> On, only in a tank spec.</li>
        <li><b>Say "Healing needed" before healer abilities.</b> On, only in a healer spec.</li>
        <li><b>Say "Dispel" before debuffs or enrages my spec can remove.</b> On. It follows your spec and talents.</li>
        <li><b>Say "Danger" before deadly abilities.</b> Off.</li>
        <li><b>Recommended callouts</b> puts these back to the defaults. <b>Hear them</b> plays the chosen voice.</li>
      </ul></details>
      <details class="ad-opt"><summary>Break</summary><ul>
        <li><b>Say a break in group chat too.</b> On.</li>
      </ul></details>`],
      ['Good to know', `<ul>
        <li>It shows what Blizzard's own boss timeline shows. A fight without a Blizzard timeline stays empty.</li>
        <li>It can run next to DBM or BigWigs, but you will then see two sets of timers.</li>
      </ul>`],
      ['Credits', `<p>The Heart, Bella and Michael voices are made with <a href="https://huggingface.co/hexgrad/Kokoro-82M" target="_blank" rel="noopener">Kokoro-82M</a> (Apache 2.0). The Classic voice is made with <a href="https://github.com/rhasspy/piper" target="_blank" rel="noopener">Piper</a>, trained on <a href="https://www.openslr.org/60/" target="_blank" rel="noopener">LibriTTS</a> (CC BY 4.0).</p>`],
    ],
  },
  {
    id: 'meters', name: 'Damage Meters', zip: 'addons/DamageMeters.zip', version: '0.99.0', updated: '2026-12-31', build: 3, slash: '/meters',
    tagline: 'One meter window: a row per player, with a bar in each category: damage, healing, threat, damage taken and more.',
    who: 'Everything in one meter',
    images: [],
    sections: [
      ['Quick start', `<ul>
        <li><b>Keep Blizzard's damage meter switched on:</b> Esc &rarr; Options &rarr; Gameplay &rarr; Damage Meter. The numbers come from it. This addon hides Blizzard's windows for you.</li>
        <li><code>/meters unlock</code>, drag it where you want it (mouse wheel = size), then <code>/meters lock</code>.</li>
        <li><code>/meters</code> shows or hides the window. <code>/meters options</code> opens the settings.</li>
        <li>This download is new. It passed our tests outside the game, but this version hasn't been in a raid yet. Tell Kona if something looks wrong.</li>
      </ul>`],
      ['The columns', `<ul>
        <li><b>Each category has its own bars.</b> Every damage, healing, threat, taken and avoidable number gets a bar, measured against the top player in that column. Deaths, interrupts and dispels are numbers only.</li>
        <li><b>Damage</b> and <b>Healing</b> for this pull, and <b>All</b> for overall, each with the amount per second in brackets.</li>
        <li><b>Dmg 3P</b> and <b>Heal 3P:</b> the total over your last 3 finished pulls.</li>
        <li><b>Deaths:</b> what killed them. <b>Threat:</b> on your target.</li>
        <li><b>Taken, Avoid, Int, Disp:</b> damage taken, avoidable damage, interrupts and dispels.</li>
        <li>The <b>Columns</b> button on top turns each one on or off and moves it left or right.</li>
      </ul>
      <figure class="ad-inline ad-wide"><a href="addons/img/meters-window.png?v=4" target="_blank" rel="noopener"><img src="addons/img/meters-window.png?v=4" alt="Illustration of the Damage Meters window" loading="lazy"></a><figcaption class="hint">Illustration drawn from the addon, not an in-game screenshot. Tap the picture to open it larger.</figcaption></figure>
      <figure class="ad-inline ad-wide"><a href="addons/img/meters-columns.png?v=4" target="_blank" rel="noopener"><img src="addons/img/meters-columns.png?v=4" alt="Illustration of the Columns list" loading="lazy"></a><figcaption class="hint">Illustration drawn from the addon, not an in-game screenshot. Tap the picture to open it larger.</figcaption></figure>`],
      ['Using it', `<ul>
        <li>Click a column header to sort by it. Click again to flip the order.</li>
        <li>Click a number to see that player's spells.</li>
        <li><b>Pull / Overall</b> switches Taken, Avoid, Int, Disp and Deaths between this pull and overall. <b>Reset</b> clears the meter. <b>-</b> shrinks the window to its headers.</li>
        <li>Scroll for more players, or hold the small tab on top and drag up to see more rows.</li>
        <li>You are always on the list. If you're further down, your row takes the last spot.</li>
      </ul>`],
      ['Commands', `<table class="ad-cmds">
        <tr><td><code>/meters</code></td><td>show or hide the meter</td></tr>
        <tr><td><code>/meters options</code></td><td>settings (also Esc &rarr; Options &rarr; AddOns &rarr; Damage Meters)</td></tr>
        <tr><td><code>/meters unlock</code> / <code>lock</code></td><td>move the window, then lock it</td></tr>
        <tr><td><code>/meters help</code></td><td>list the commands</td></tr>
      </table>`],
      ['Options', `<p>Open a group for what it does and the default.</p>
      <details class="ad-opt"><summary>Columns</summary><ul>
        <li>All 12 columns are on to start with. Turn them off or move them here, or with the <b>Columns</b> button.</li>
        <li><b>Pulls to total (3P).</b> 3.</li>
      </ul></details>
      <details class="ad-opt"><summary>Look</summary><ul>
        <li><b>Rows.</b> 5. <b>Row height.</b> 15. <b>Name width.</b> 105.</li>
        <li><b>Background.</b> 30%. <b>Bar opacity.</b> 55%. <b>Lines between columns.</b> 25%.</li>
        <li><b>Always show me.</b> On.</li>
        <li><b>Hide Blizzard's meter windows.</b> On.</li>
      </ul></details>
      <details class="ad-opt"><summary>Column bars</summary><ul>
        <li><b>Bar color.</b> Class color, or each column's own color.</li>
        <li><b>Bar texture.</b> Flat, smooth or Blizzard.</li>
        <li><b>Bar: (column).</b> All on. Turn one off to see only its numbers.</li>
      </ul></details>`],
      ['Good to know', `<ul>
        <li>During a fight the game hides some names from addons. A <b>?</b> means it can't tell two players of the same class apart until combat ends.</li>
      </ul>`],
    ],
  },
  {
    id: 'raidtools', name: 'Raid Tools', zip: 'addons/RaidTools.zip', version: '0.99.0', updated: '2026-12-31', build: 2, slash: '/raidtools',
    tagline: 'For raid leaders: officers get assistant by themselves, and a planner splits the raid into two even halves.',
    who: 'Raid leaders and assistants',
    images: [],
    sections: [
      ['Quick start', `<ul>
        <li><code>/raidtools</code> opens the settings. Check which guild ranks should get assistant.</li>
        <li><code>/raidtools planner</code> opens the split planner. Lock anyone to a side or a group first, if you like.</li>
        <li><code>/raidtools split</code> shows the split in chat. Nobody is moved yet.</li>
        <li><code>/raidtools split go</code> moves everyone into it.</li>
        <li>This download is new. It passed our tests outside the game, but this version hasn't been in a raid yet. Tell Kona if something looks wrong.</li>
      </ul>`],
      ['Automatic assistant', `<p>While you lead a raid, guild members with the ranks you picked get raid assistant when they join. It starts with <b>Guild Mascot</b> and <b>Officer</b>. Tick <b>Officer Alts</b> too, or press <b>Use recommended ranks</b>, if you want it for them. Ranks are matched by name, so moving them around in game keeps your choices. Friend &amp; Family and Alts never get it. It does nothing when someone else leads.</p>`],
      ['Odds and evens split', `<ul>
        <li>The raid is split into odd groups (1, 3, 5) and even groups (2, 4, 6).</li>
        <li>The first tank goes to group 1 and the second to group 2. Healers take turns.</li>
        <li>Each side gets about the same number of melee and ranged. Then damage dealers are shared out by their damage on the last boss, so both halves do about the same.</li>
        <li><b>The planner</b> lets you lock a tank, healer or damage dealer to odds, evens or a group. You can keep a set of locks for each boss.</li>
        <li>You need to be raid leader or assistant, and out of combat.</li>
      </ul>
      <figure class="ad-inline ad-wide"><a href="addons/img/raidtools-split.png?v=3" target="_blank" rel="noopener"><img src="addons/img/raidtools-split.png?v=3" alt="Illustration of the raid split in chat" loading="lazy"></a><figcaption class="hint">Illustration drawn from the addon, not an in-game screenshot. Tap the picture to open it larger.</figcaption></figure>
      <figure class="ad-inline ad-wide"><a href="addons/img/raidtools-planner.png?v=1" target="_blank" rel="noopener"><img src="addons/img/raidtools-planner.png?v=1" alt="Illustration of the Raid Tools split planner" loading="lazy"></a><figcaption class="hint">Illustration drawn from the addon, not an in-game screenshot. Tap the picture to open it larger.</figcaption></figure>`],
      ['Commands', `<table class="ad-cmds">
        <tr><td><code>/raidtools</code></td><td>open the settings (also Esc &rarr; Options &rarr; AddOns &rarr; Raid Tools)</td></tr>
        <tr><td><code>/raidtools planner</code></td><td>open or close the split planner</td></tr>
        <tr><td><code>/raidtools split</code></td><td>show the split in chat</td></tr>
        <tr><td><code>/raidtools split go</code></td><td>move everyone</td></tr>
        <tr><td><code>/raidtools help</code></td><td>list the commands</td></tr>
      </table>`],
      ['Options', `<ul>
        <li><b>Enabled.</b> On.</li>
        <li><b>Auto-promote these guild ranks to assistant when I lead a raid.</b> On, for Guild Mascot and Officer.</li>
        <li><b>Say in chat when someone is promoted.</b> On. Only you see it.</li>
        <li><b>Balance melee and ranged on each side.</b> On. <b>Count healers in that balance.</b> Off.</li>
        <li><b>Learn specs by inspecting raid members.</b> On. It uses this to tell melee from ranged.</li>
      </ul>
      <figure class="ad-inline ad-wide"><a href="addons/img/raidtools-options.png?v=4" target="_blank" rel="noopener"><img src="addons/img/raidtools-options.png?v=4" alt="Illustration of the Raid Tools settings" loading="lazy"></a><figcaption class="hint">Illustration drawn from the addon, not an in-game screenshot. Tap the picture to open it larger.</figcaption></figure>`],
      ['Good to know', `<ul>
        <li>The damage numbers come from Blizzard's damage meter. Keep it switched on under Esc &rarr; Options &rarr; Gameplay &rarr; Damage Meter.</li>
      </ul>`],
    ],
  },
  {
    id: 'party', name: 'Party Cooldowns', zip: 'addons/PartyCooldowns.zip', version: '0.99.0', updated: '2026-12-31', build: 3, slash: '/partycds',
    tagline: "Your party's interrupts, big defensives and damage cooldowns, as icons on Blizzard's party frames.",
    who: 'Mythic+ groups',
    images: [],
    sections: [
      ['Quick start', `<ul>
        <li>There's nothing to set up. In a Mythic+ key, the icons show on Blizzard's party frames by themselves.</li>
        <li>To see them outside a key, join a party and type <code>/partycds test</code>. Type it again to turn it off.</li>
        <li><code>/partycds</code> opens the settings.</li>
        <li>This download is new. It passed our tests outside the game, but this version hasn't been in a key yet. Tell Kona if something looks wrong.</li>
      </ul>`],
      ['What it does', `<ul>
        <li><b>Interrupts.</b> Each party member's interrupt, with its cooldown and how many times they used it this key.</li>
        <li><b>Big cooldowns.</b> Damage cooldowns and defensives, picked for their spec. An icon lights up while the buff is up on them: <b>gold</b> for damage, <b>blue</b> for defensive.</li>
        <li><b>Cast on them by someone else.</b> Power Infusion, Pain Suppression, Ironbark, Life Cocoon and similar show at the end of the row while they have it.</li>
        <li>If your party frames are side by side, the interrupt sits above each frame and the cooldowns are centered under it. If they're stacked, everything goes beside each frame.</li>
      </ul>
      <figure class="ad-inline"><a href="addons/img/party-frames.png?v=4" target="_blank" rel="noopener"><img src="addons/img/party-frames.png?v=4" alt="Illustration of stacked party frames with cooldown icons" loading="lazy"></a><figcaption class="hint">Illustration drawn from the addon, not an in-game screenshot. Tap the picture to open it larger.</figcaption></figure>
      <figure class="ad-inline ad-wide"><a href="addons/img/party-frames-side.png?v=4" target="_blank" rel="noopener"><img src="addons/img/party-frames-side.png?v=4" alt="Illustration of party frames side by side with interrupts above" loading="lazy"></a><figcaption class="hint">Illustration drawn from the addon, not an in-game screenshot. Tap the picture to open it larger.</figcaption></figure>`],
      ['How exact is it?', `<ul>
        <li>Your own cooldowns are exact.</li>
        <li><b>In keys,</b> the game hides other players' buffs and spells from addons. Their big cooldowns still light up while the buff is on them. The time until they're ready again isn't shown there, so the icons stay grey in between.</li>
        <li>In other dungeons, that time starts when they cast it.</li>
        <li>A few give no buff to look for, such as Frozen Orb, Revival and Healing Tide Totem. Those don't show in keys.</li>
        <li>Their interrupts are matched with Blizzard's own damage meter, and by timing if that doesn't say. A few can be missed. <code>/partycds how</code> shows how they were worked out.</li>
        <li>The times are each spec's normal cooldown. Talents can make them shorter.</li>
      </ul>`],
      ['Commands', `<table class="ad-cmds">
        <tr><td><code>/partycds</code></td><td>open the settings (also Esc &rarr; Options &rarr; AddOns &rarr; Party Cooldowns)</td></tr>
        <tr><td><code>/partycds test</code></td><td>show the icons outside a key, while you're in a party</td></tr>
        <tr><td><code>/partycds why</code></td><td>why it isn't showing</td></tr>
        <tr><td><code>/partycds how</code></td><td>how this key's interrupts were worked out</td></tr>
        <tr><td><code>/partycds help</code></td><td>list the commands</td></tr>
      </table>`],
      ['Options', `<ul>
        <li><b>Enabled.</b> On.</li>
        <li><b>Only in Mythic+ keys.</b> On. Off: every dungeon.</li>
        <li><b>Also their major cooldowns.</b> On, with separate switches for damage and defensive ones.</li>
        <li><b>Icon size.</b> 24. The interrupt can have its own size.</li>
        <li><b>Layout style.</b> Grouped and centered, or Classic (the old layout). <b>Recommended layout</b> puts everything back.</li>
        <li><b>Interrupt position.</b> Above, below, left, right or inside the frame, with offsets to nudge it.</li>
        <li><b>Group order</b>, <b>spacing</b>, <b>gap</b> and <b>lines</b> for the cooldowns under each frame.</li>
        <li><b>Side.</b> Right of stacked party frames, or left.</li>
      </ul>`],
      ['Good to know', `<ul>
        <li>It needs Blizzard's own party frames. It doesn't work with party frames from other addons.</li>
        <li>Keep Blizzard's damage meter switched on (Esc &rarr; Options &rarr; Gameplay &rarr; Damage Meter). It helps find out who interrupted.</li>
        <li>It doesn't show in raids.</li>
      </ul>`],
    ],
  },
];
let adOpen = '';                      // which read-me is open (none to start with)
let adSpec = '';                       // the class / spec picked under Rotation
const adRacial = store('apoAddonRacial', {});   // { r: 'Blood Fury' }

/* One card per addon: what it is, its read-me and its download. The read-me opens underneath. */
function addonsRender() {
  const el = document.getElementById('addons-body'); if (!el) return;
  const tile = a => `<div class="ad-tile${adOpen === a.id ? ' on' : ''}">
    <div class="ad-tile-top"><h3>${esc(a.name)}</h3><span class="hint">v${a.version} &middot; updated ${a.updated}</span></div>
    <p>${a.tagline}</p>
    <p class="hint ad-who">For: ${esc(a.who)}</p>
    <div class="ad-actions">
      <button type="button" class="rb-btn big ad-read" data-ad="${a.id}" aria-expanded="${adOpen === a.id}" aria-controls="ad-panel">${adOpen === a.id ? 'Close read-me' : 'Read-me'}</button>
      <a class="rb-btn big" href="${a.zip}?d=${a.updated}${a.build ? '-' + a.build : ''}" download="${esc(a.name)}.zip">&#11015; Download</a>
    </div></div>`;
  const a = ADDONS.find(x => x.id === adOpen);
  el.innerHTML = `<div class="card"><div class="card-head"><h2>Guild addons</h2></div>
    <p class="lead">Addons made for Apotheosis.</p>
    <div class="ad-tiles">${ADDONS.map(tile).join('')}</div></div>
    <div id="ad-panel">${a ? `${a.id === 'rotation' ? `<div class="card">${specsHtml()}</div>` : ''}
    <div class="card"><div class="card-head"><h2>${esc(a.name)} read-me</h2></div>
      <div class="ad-sec"><h3>Installing</h3>${a.id === 'rotation' ? `<ol>
        <li>If you already have this helper under a different folder name, delete that old folder from <code>World of Warcraft\\_retail_\\Interface\\AddOns\\</code> first. This version's folder is <b>Rotation</b>.</li>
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
    ${ROT_ULATEK[key] ? `<p>${ROT_ULATEK[key]} Change any of that in <code>/rot options</code> on the <b>Cooldowns</b> tab.</p>` : ''}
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
