/* Guild intro, guild member list, Mythic+ > Guild scores, and small handlers for the layered tabs.
   Uses app.js globals (STATE, esc, nameHtml, classHex, classIcon, profileLinks, scoreColor, render). */
let gmSearch = '', gmRank = 'all', mgRole = 'all';
const GM_CLASS = { 1: 'Warrior', 2: 'Paladin', 3: 'Hunter', 4: 'Rogue', 5: 'Priest', 6: 'Death Knight', 7: 'Shaman', 8: 'Mage', 9: 'Warlock', 10: 'Monk', 11: 'Druid', 12: 'Demon Hunter', 13: 'Evoker' };
const armoryUrl = (name, realm) => `https://worldofwarcraft.blizzard.com/en-us/worldsoul/us/armory/character/${encodeURIComponent(realm || 'eldrethalas')}/${encodeURIComponent(String(name).toLowerCase())}`;

/* ---------------- Guild intro ---------------- */
function guildIntroHtml() {
  const d = (STATE.guild || {}).discord;
  return `<div class="gi-wrap"><img class="gi-logo" src="apple-touch-icon.png?v=1" alt="">
    <div class="gi-text"><h2>Welcome to Apotheosis</h2>
      <p class="gi-lead">We're a US <b>Heroic raiding guild</b> on <b>Eldre'Thalas-A</b> (connected with Akama, Antonidas, Dragonmaw, Korialstrasz, Mug'thol and Uldum).
        Think of us as the grown-ups' table: an adult, inclusive bunch who laugh at the wipes, roast the floor-tank, and still show up with flasks, food and the fight already watched.
        We take raiding seriously so the rest of the week doesn't have to be.</p>
      <div class="gi-points">
        <div class="gi-pt"><span class="gi-ic">&#9876;</span><div><b>3 hours, once a week</b><span>Tuesdays, 8&ndash;11pm EST. Get in, clear the raid, go live your life.</span></div></div>
        <div class="gi-pt"><span class="gi-ic">&#9203;</span><div><b>Weekly Mythic+ groups</b><span>Keys every week so your vault never comes up empty.</span></div></div>
        <div class="gi-pt"><span class="gi-ic">&#128218;</span><div><b>A community that helps</b><span>Strats, sims, loot planning and a Discord full of people happy to answer questions.</span></div></div>
      </div>
      <p class="gi-cta">Sound like home? Reach out to any member${d ? ` or say hi on <a href="${esc(d)}" target="_blank" rel="noopener">Discord</a>` : ''}. <span class="gi-sign">&mdash; Apotheosis Leadership</span></p>
    </div></div>`;
}

/* ---------------- Guild members (in-game roster, by rank; click opens the Armory) ---------------- */
function guildMembersHtml() {
  const all = ((STATE.housing || {}).members || []), names = ((STATE.guild || {}).rankNames || []);
  const rankName = r => names[r] || (r === 0 ? 'Guild Master' : 'Rank ' + r);
  if (!all.length) return '<p class="empty">The member list loads with the next refresh.</p>';
  const q = gmSearch.trim().toLowerCase();
  const ranks = [...new Set(all.map(m => m.r))].filter(r => r != null).sort((a, b) => a - b);
  const shown = all.filter(m => (gmRank === 'all' || String(m.r) === gmRank) && (!q || m.n.toLowerCase().includes(q)));
  const chips = `<div class="gm-tools"><input id="gm-search" type="search" placeholder="Find a member&hellip;" value="${esc(gmSearch)}" autocomplete="off">
    <div class="filters">${[['all', 'All ranks', all.length]].concat(ranks.map(r => [String(r), rankName(r), all.filter(m => m.r === r).length]))
      .map(([k, l, n]) => `<button type="button" class="chip${gmRank === k ? ' on' : ''}" data-gmrank="${esc(k)}">${esc(l)} <span class="hint">${n}</span></button>`).join('')}</div></div>`;
  const groups = ranks.filter(r => shown.some(m => m.r === r)).map(r => {
    const ms = shown.filter(m => m.r === r).sort((a, b) => a.n.localeCompare(b.n));
    return `<div class="gm-group"><div class="gm-rank"><b>${esc(rankName(r))}</b><span class="hint">${ms.length}</span></div><div class="gm-list">${ms.map(m => {
      const base = m.n.split('-')[0], cls = GM_CLASS[m.c] || '';
      return `<a class="gm-m" href="${armoryUrl(base, m.rl)}" target="_blank" rel="noopener noreferrer" style="color:${classHex(cls)}" data-tip="${esc(m.n + (cls ? ' &middot; ' + cls : '') + ' &middot; ' + rankName(m.r) + '<br>Opens the Armory')}">${cls ? classIcon(cls, 'sm') : ''}${esc(m.n)}</a>`; }).join('')}</div></div>`;
  }).join('');
  return chips + `<div id="gm-groups">${groups || '<p class="empty">Nobody matches.</p>'}</div>`;
}

/* ---------------- Mythic+ > Guild: every active member's score ---------------- */
function mguildHtml() {
  const t = STATE.top10 || {}, list = (t.list || []).slice().sort((a, b) => b.score - a.score);
  if (!list.length) return `<div class="card"><p class="empty">${t.error ? esc(t.error) : 'Loads after the first refresh (once a day).'}</p></div>`;
  const roleOf = x => /tank/i.test(x.role) ? 'Tank' : /heal/i.test(x.role) ? 'Healer' : 'DPS';
  const shown = list.filter(x => mgRole === 'all' || roleOf(x) === mgRole);
  const avg = shown.length ? shown.reduce((a, x) => a + x.score, 0) / shown.length : 0;
  const best = shown[0];
  const tiers = [[3000, '3,000+'], [2500, '2,500+'], [2000, '2,000+']].map(([v, l]) => ({ l, n: shown.filter(x => x.score >= v).length, c: scoreColor(v) }));
  const podium = list.slice(0, 3).map((x, i) => `<div class="mg-pod p${i + 1}"><span class="mg-medal">${['&#129351;', '&#129352;', '&#129353;'][i]}</span>${nameHtml(x)}<b style="color:${esc(x.color || scoreColor(x.score))}">${f1(x.score)}</b><span class="hint">${esc(x.spec || '')} ${esc(x.cls || '')}</span></div>`).join('');
  return `<div class="card"><div class="card-head"><h2>Guild Mythic+ scores</h2><span class="hint">Raider.io, this season &middot; members active in the last 45 days</span></div>
      <div class="mg-podium">${podium}</div>
      <div class="mg-stats"><div class="stat"><div class="k">Members with a score</div><div class="v">${shown.length}</div></div>
        <div class="stat"><div class="k">Average</div><div class="v" style="color:${scoreColor(avg)}">${avg ? Math.round(avg).toLocaleString() : '-'}</div></div>
        ${tiers.map(x => `<div class="stat"><div class="k">${x.l}</div><div class="v" style="color:${x.c}">${x.n}</div></div>`).join('')}
        <div class="stat"><div class="k">Top score</div><div class="v" style="color:${best ? esc(best.color || '#fff') : ''}">${best ? f1(best.score) : '-'}</div></div></div>
      <div class="filters" style="margin:12px 0">${['all', 'Tank', 'Healer', 'DPS'].map(r => `<button type="button" class="chip${mgRole === r ? ' on' : ''}" data-mgrole="${r}">${r === 'all' ? 'Everyone' : roleIcon(r) + ' ' + ({ Tank: 'Tanks', Healer: 'Healers', DPS: 'DPS' })[r]}</button>`).join('')}</div>
      <table class="logs-table mg-table"><thead><tr><th>#</th><th>Character</th><th>Spec</th><th>Role</th><th>Score</th><th></th></tr></thead><tbody>${shown.map((x, i) => {
        const pct = list[0] ? x.score / list[0].score * 100 : 0;
        return `<tr><td class="rk">${i + 1}</td><td>${nameHtml(x)}</td><td class="hint">${esc(x.spec || '')} ${esc(x.cls || '')}</td><td>${roleIcon(roleOf(x))}</td>
          <td class="mg-score"><span class="mg-bar"><span style="width:${pct.toFixed(1)}%;background:${esc(x.color || scoreColor(x.score))}"></span></span><b style="color:${esc(x.color || scoreColor(x.score))}">${f1(x.score)}</b></td>
          <td>${profileLinks(x.name, x.realm)}</td></tr>`; }).join('')}</tbody></table></div>`;
}

function revampRender() {
  const gi = document.getElementById('guild-intro'); if (gi) gi.innerHTML = guildIntroHtml();
  const gm = document.getElementById('guild-members');
  if (gm && !(document.activeElement && document.activeElement.id === 'gm-search')) gm.innerHTML = guildMembersHtml();
  const n = ((STATE.housing || {}).members || []).length, h = document.getElementById('gm-hint');
  if (h) h.textContent = n ? n.toLocaleString() + ' characters in the guild' : '';
  const mg = document.getElementById('mguild-body'); if (mg) mg.innerHTML = mguildHtml();
}

// Member search: only the list re-draws, so the box keeps focus while typing
document.addEventListener('input', e => {
  if (e.target.id !== 'gm-search') return;
  gmSearch = e.target.value;
  const tmp = document.createElement('div'); tmp.innerHTML = guildMembersHtml();
  const fresh = tmp.querySelector('#gm-groups'), cur = document.getElementById('gm-groups');
  if (fresh && cur) cur.replaceWith(fresh);
});
document.addEventListener('click', e => {
  const r = e.target.closest('[data-gmrank]'); if (r) { gmRank = r.dataset.gmrank; revampRender(); return; }
  const m = e.target.closest('[data-mgrole]'); if (m) { mgRole = m.dataset.mgrole; revampRender(); return; }
});
document.addEventListener('change', e => {
  if (e.target.dataset && e.target.dataset.lootneeded) { lootNeededOnly = e.target.checked; save('apoLootNeeded', lootNeededOnly); render(); }
});
// Back / forward and typed links: follow the hash to its tab
window.addEventListener('hashchange', () => { const h = (location.hash || '#guild').slice(1).split('/')[0], leaf = navLeaf(h);
  if (leaf !== tab) { tab = leaf; render(); } });
if (typeof STATE !== 'undefined' && STATE) render();
