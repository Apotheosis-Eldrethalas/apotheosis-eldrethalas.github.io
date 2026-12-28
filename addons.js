/* Raid > Addons: the guild's own addons - a download chip for each, and a read-me on what it does,
   how it looks and how to use it. The zips live in addons/ next to this page; to update one, replace
   its zip (and bump `version` / `updated` below). */
const ADDONS = [
  {
    id: 'rolls', name: 'Rolls', zip: 'addons/Rolls.zip', version: '0.97.0', updated: '2026-12-27', slash: '/apoth roll',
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
        <tr><td><code>/konarolls options</code></td><td>settings (also Esc &rarr; Options &rarr; AddOns &rarr; Rolls)</td></tr>
      </table>`],
    ],
  },
  {
    id: 'rotation', name: 'Rotation', zip: 'addons/Rotation.zip', version: '0.97.0', updated: '2026-12-28', slash: '/konarot',
    tagline: 'A rotation helper: what to press next, with its own priority engine for eight specs, plus procs, cooldowns, trinkets and a PvP mode.',
    who: 'Anyone who wants a next-button helper',
    images: [],
    sections: [
      ['What it does', `<p>Shows the next few buttons to press, built on Blizzard's own suggestion plus a SimC-style priority for your spec, with procs, burst windows, defensives and interrupts.
        Eight specs have their own full priority engine: Feral (Wildstalker), Frost Death Knight, Unholy, Blood, Vengeance, Havoc, Guardian and Beast Mastery (Pack Leader).
        All but Feral have been checked against SimulationCraft. Every other spec just follows Blizzard's suggestion.</p>`],
      ['How it looks', `<ul>
        <li>A big icon for the next press, with the next two after it.</li>
        <li>Off-GCD cooldowns (like Incarnation or Pillar of Frost) sit as up to three small icons <b>above</b> the press they go with; trinkets and your potion ride along with your burst.</li>
        <li>Free procs (free Ferocious Bites, Rime Howling Blasts) show to the <b>left</b> of the big icon with a gold glow, one per stack, without changing the rotation.</li>
        <li>The finisher glows when you're at full combo points.</li>
      </ul>`],
      ['Setting it up', `<ul>
        <li><code>/konarot unlock</code> to drag it where you want it (mouse wheel = size), again to lock.</li>
        <li><code>/konarot cdm</code> lists the Cooldown Manager rows your spec's engine reads; make sure they're visible in Blizzard's Cooldown Manager.</li>
        <li><code>/konarot off</code> / <code>on</code> turns it off or on for the current spec only.</li>
        <li><code>/konarot &lt;spec&gt;</code> lists that spec's options. The specs are <code>feral</code>, <code>frost</code>, <code>unholy</code>, <code>blood</code>, <code>vengeance</code>, <code>havoc</code>, <code>guardian</code> and <code>bm</code>.</li>
        <li><code>/konarot &lt;spec&gt; macro on</code> (every engine but Feral): if your potion, racial and trinkets are in a macro with the spec's burst spell, this stops it suggesting them separately.</li>
        <li><code>/konarot feral tf off</code> stops it suggesting Tiger's Fury, if you macro it into your other buttons.</li>
        <li><code>/konarot options</code> for everything else.</li>
      </ul>`],
      ['Credits', `<p>Parts are ported from <a href="https://github.com/wealdly/JustAC" target="_blank" rel="noopener">JustAC</a> by wealdly. Licensed under GPL-3.0-or-later.</p>`],
    ],
  },
];
let adOpen = 'rolls';

function addonsRender() {
  const el = document.getElementById('addons-body'); if (!el) return;
  const chip = a => `<a class="st-chip big ad-chip" href="${a.zip}" download title="Download ${esc(a.name)} ${a.version}">&#11015; ${esc(a.name)} <span class="n">${a.version}</span></a>`;
  const card = a => `<div class="card ad-card${adOpen === a.id ? ' open' : ''}" id="ad-${a.id}">
    <div class="card-head ad-head" data-ad="${a.id}"><h2>${esc(a.name)}</h2><span class="hint">v${a.version} &middot; updated ${a.updated}</span></div>
    <p class="lead">${a.tagline} <span class="hint">For: ${esc(a.who)}.</span></p>
    <p class="ad-actions"><a class="rb-btn big" href="${a.zip}" download>&#11015; Download ${esc(a.name)}.zip</a>
      <button type="button" class="rb-btn big" data-ad="${a.id}">${adOpen === a.id ? 'Hide' : 'Show'} the read-me</button></p>
    ${adOpen === a.id ? `<div class="ad-readme">
      <div class="ad-sec"><h3>Installing</h3><ol>
        <li>Download <b>${esc(a.name)}.zip</b> and unzip it.</li>
        <li>Put the folder inside into <code>World of Warcraft\\_retail_\\Interface\\AddOns\\</code> (the folder goes straight in there, not inside another folder).</li>
        <li>Restart the game. It's listed as <b>${esc(a.name)}</b> under <b>Apotheosis</b> in the AddOns list on the character screen.</li>
        <li>Updating: download again and replace the folder. Your settings stay.</li></ol></div>
      ${a.images.length ? `<div class="ad-shots">${a.images.map(i => `<figure><a href="${i.src}" target="_blank" rel="noopener"><img src="${i.src}" alt="${esc(a.name)} screenshot" loading="lazy"></a><figcaption class="hint">${esc(i.cap)}</figcaption></figure>`).join('')}</div>` : ''}
      ${a.sections.map(([h, body]) => `<div class="ad-sec"><h3>${esc(h)}</h3>${body}</div>`).join('')}
    </div>` : ''}
  </div>`;
  el.innerHTML = `<div class="card"><div class="card-head"><h2>Guild addons</h2><span class="hint">click to download</span></div>
    <p class="lead">Addons made for Apotheosis. Click one to download it; the read-me for each is below.</p>
    <div class="ad-chips">${ADDONS.map(chip).join('')}</div></div>
    ${ADDONS.map(card).join('')}`;
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-ad]');
  if (!t || !document.getElementById('addons-body')) return;
  adOpen = adOpen === t.dataset.ad ? '' : t.dataset.ad;
  addonsRender();
});
addonsRender();
