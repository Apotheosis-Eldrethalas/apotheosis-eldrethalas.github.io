/* Mythic+ Dungeon Guides tab.
   Guides come from dungeons.json (this folder). Loaded after app.js and uses its helpers (esc, $, render).
   Spell icons and tooltips come from Wowhead's public tooltip feed, the same way Raid Boss Strats does.
   Wrapped so tooltip helpers do not collide with strats.js globals. */
(function () {

let DUNGEONS = null, dgErr = '';
let dgSeason = 's2', dgPick = '';
let dgMapOpen = false, dgRouteKey = '', dgCopied = '';
const DG_SEASON_ORDER = ['s2', 's1', 's3'];
const DG_DISPEL_ORDER = ['poison', 'disease', 'curse', 'magic', 'bleed', 'enrage'];
const DG_DISPEL_LABEL = { poison: 'Poison', disease: 'Disease', curse: 'Curse', magic: 'Magic', bleed: 'Bleed', enrage: 'Enrage' };
const DG_NEED_ORDER = ['Stops / CC', 'Purge / Offensive Dispel', 'Tank Buster / Tank Danger', 'Utility / Positioning', 'CC Immunity', 'PTR Utility / Stops / Tuning'];
const DG_NEED_LABEL = {
  'Stops / CC': 'Stops / CC',
  'Purge / Offensive Dispel': 'Purges',
  'Tank Buster / Tank Danger': 'Tank busters',
  'Utility / Positioning': 'Utility',
  'CC Immunity': 'CC immunity',
  'PTR Utility / Stops / Tuning': 'PTR notes'
};

let whCache = {}; try { whCache = JSON.parse(localStorage.getItem('apoWH') || '{}'); } catch (e) { whCache = {}; }
Object.keys(whCache).forEach(k => { if (!whCache[k] || !whCache[k].i) delete whCache[k]; });
function saveWhCache() {
  let stored = {};
  try { stored = JSON.parse(localStorage.getItem('apoWH') || '{}'); } catch (e) { stored = {}; }
  Object.keys(stored).forEach(k => { if (stored[k] && stored[k].i && !(whCache[k] && whCache[k].i)) whCache[k] = stored[k]; });
  Object.keys(whCache).forEach(k => { if (whCache[k] && whCache[k].i) stored[k] = whCache[k]; });
  try { localStorage.setItem('apoWH', JSON.stringify(stored)); } catch (e) { /* full */ }
}
const whQueue = [], whQueued = new Set(), whTries = {}; let whActive = 0, whTimer = 0;
const abIcon = n => n ? 'https://wow.zamimg.com/images/wow/icons/large/' + n + '.jpg' : '';
const spellIdOf = u => { const m = String(u || '').match(/spell=(\d+)/); return m ? m[1] : ''; };
function whFill(ids) {
  ids.forEach(id => { if (id && !whCache[id] && !whQueued.has(id) && (whTries[id] || 0) < 3) { whQueued.add(id); whQueue.push(id); } });
  whPump();
}
function whPump() {
  while (whActive < 6 && whQueue.length) {
    const id = whQueue.shift(); whActive++;
    fetch('https://nether.wowhead.com/tooltip/spell/' + id + '?dataEnv=1&locale=0').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(j => {
      const div = document.createElement('div'); div.innerHTML = String(j.tooltip || '').replace(/<br\s*\/?>/gi, ' ');
      const q = div.querySelector('.q'); whCache[id] = { i: j.icon || '', d: ((q || div).textContent || '').replace(/\s+/g, ' ').trim().slice(0, 420) };
    }).catch(() => { whTries[id] = (whTries[id] || 0) + 1; }).finally(() => {
      whActive--; whQueued.delete(id);
      if (!whCache[id] && (whTries[id] || 0) < 3) setTimeout(() => { whQueued.add(id); whQueue.push(id); whPump(); }, 1500 * (whTries[id] || 1));
      clearTimeout(whTimer);
      whTimer = setTimeout(() => { saveWhCache(); dgPaintIcons(); }, 300);
      whPump();
    });
  }
}
function dgPaintIcons() {
  document.querySelectorAll('[data-dgspell]').forEach(el => {
    const id = el.dataset.dgspell, w = whCache[id]; if (!w) return;
    if (w.i && !el.querySelector('img')) {
      const img = document.createElement('img'); img.src = abIcon(w.i); img.alt = ''; el.insertBefore(img, el.firstChild);
    }
    if (w.i && el.tagName === 'A') {
      el.dataset.whIconizeLink = 'false';
      el.classList.remove('icontinyl', 'iconsmall', 'iconmedium', 'iconlarge');
      el.style.backgroundImage = '';
      el.style.paddingLeft = '';
    }
    const name = el.dataset.dgname || el.textContent;
    const tip = `<div class="abtip"><div class="abt-h">${w.i ? `<img src="${abIcon(esc(w.i))}" alt="">` : ''}<b>${esc(name)}</b></div>${w.d ? `<p>${esc(w.d)}</p>` : ''}</div>`;
    el.setAttribute('data-tip', tip);
  });
}

let dgLoading = false;
function dgOnTab() {
  if (typeof tab === 'string') return tab === 'dungeons';
  return ((location.hash || '').slice(1).split('/')[0] === 'dungeons');
}
function dgEnsureLoaded() {
  if (DUNGEONS || dgLoading || dgErr) return;
  dgLoading = true;
  fetch('dungeons.json?v=4', { cache: 'no-cache' }).then(r => r.json()).then(j => {
    DUNGEONS = j; dgLoading = false; dgFromHash();
    if (typeof render === 'function' && STATE) render(); else dungeonsRender();
  }).catch(e => { dgErr = e.message; dgLoading = false; dungeonsRender(); });
}

const dgSeasons = () => {
  const list = (DUNGEONS && DUNGEONS.seasons) || [];
  return DG_SEASON_ORDER.map(id => list.find(s => s.id === id)).filter(Boolean).concat(list.filter(s => !DG_SEASON_ORDER.includes(s.id)));
};
const dgSeasonOf = id => dgSeasons().find(s => s.id === id);
const dgFind = (seasonId, dungId) => {
  const s = dgSeasonOf(seasonId); if (!s) return null;
  const d = (s.dungeons || []).find(x => x.id === dungId);
  return d ? { s, d } : null;
};
const dgFindAny = dungId => {
  for (const s of dgSeasons()) { const hit = dgFind(s.id, dungId); if (hit) return hit; }
  return null;
};
function dgFromHash() {
  const parts = (location.hash || '').slice(1).split('/');
  if (parts[0] !== 'dungeons') return;
  if (parts[1] && dgSeasonOf(parts[1]) && parts[2]) { dgSeason = parts[1]; dgPick = parts[2]; }
  else if (parts[1] && dgFindAny(parts[1])) { const hit = dgFindAny(parts[1]); dgSeason = hit.s.id; dgPick = hit.d.id; }
}
function dgCurrent() {
  const seasons = dgSeasons(); if (!seasons.length) return null;
  let cur = dgPick && (dgFind(dgSeason, dgPick) || dgFindAny(dgPick));
  if (!cur) {
    const live = seasons.find(s => s.id === 's2') || seasons.find(s => s.status === 'live') || seasons[0];
    cur = { s: live, d: (live.dungeons || [])[0] };
  }
  if (!cur || !cur.d) return null;
  dgSeason = cur.s.id; dgPick = cur.d.id;
  return cur;
}
const dgPtr = s => !!(s && (s.status === 'ptr' || s.id === 's3'));
const dgSeasonLabel = s => s.id === 's3' ? 'Season 3' : (s.name || s.id);
const dgHash = () => '#dungeons/' + dgSeason + '/' + dgPick;
const mmssSec = n => { const t = Math.max(0, Math.round(Number(n) || 0)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
const clsFromWcl = raw => String(raw || '').replace(/([a-z])([A-Z])/g, '$1 $2');
function dgSpell(name, url) {
  const id = spellIdOf(url), label = name || 'Spell';
  if (!id) return esc(label);
  const w = whCache[id] || {};
  const tip = `<div class="abtip"><div class="abt-h">${w.i ? `<img src="${abIcon(esc(w.i))}" alt="">` : ''}<b>${esc(label)}</b></div>${w.d ? `<p>${esc(w.d)}</p>` : ''}</div>`;
  const inner = `${w.i ? `<img src="${abIcon(esc(w.i))}" alt="">` : ''}${esc(label)}`;
  return url
    ? `<a class="ab" href="${esc(url)}" target="_blank" rel="noopener"${w.i ? ' data-wh-iconize-link="false"' : ''} data-dgspell="${esc(id)}" data-dgname="${esc(label)}" data-tip="${esc(tip)}">${inner}</a>`
    : `<span class="ab" data-dgspell="${esc(id)}" data-dgname="${esc(label)}" data-tip="${esc(tip)}">${inner}</span>`;
}
function dgBadges(summary, tipMap) {
  const keys = DG_DISPEL_ORDER.filter(k => summary && summary[k]);
  if (!keys.length) return '';
  return `<span class="dg-badges">${keys.map(k => {
    const n = summary[k], label = DG_DISPEL_LABEL[k];
    const tip = (tipMap && tipMap[k]) || label;
    return `<span class="dg-badge ${k}" data-tip="${esc(tip)}">${esc(label)}${n > 1 ? ' ' + n : ''}</span>`;
  }).join('')}</span>`;
}
function dgCollectSpells(d) {
  const ids = [];
  dgSpellRows(d.interrupts).forEach(x => ids.push(spellIdOf(x.wowheadUrl)));
  dgSpellRows(d.dispels).forEach(x => ids.push(spellIdOf(x.wowheadUrl)));
  return ids.filter(Boolean);
}
function dgSourcesHtml(d) {
  const items = (d.sources || []).filter(x => x && x.url);
  if (!items.length) return '';
  return `<p class="sg-links">Sources: ${items.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label || l.url.replace(/^https?:\/\/(www\.)?/, ''))}</a>`).join(' &middot; ')}</p>`;
}

const dgPlaceholderSpell = s => /^(see ptr note|cast \(see note\)|debuff \(see note\))$/i.test(String(s || '').trim());
const dgSpellRows = rows => (rows || []).filter(x => !dgPlaceholderSpell(x.spell));
const dgPtrNotes = d => [...(d.interrupts || []), ...(d.dispels || [])].filter(x => dgPlaceholderSpell(x.spell) && x.note);
function dgInterruptsHtml(d) {
  const rows = dgSpellRows(d.interrupts);
  if (!rows.length) return `<div class="card"><div class="card-head"><h2>Must-interrupt</h2></div><p class="empty">No named interrupt list for this dungeon yet.</p></div>`;
  return `<div class="card"><div class="card-head"><h2>Must-interrupt</h2><span class="hint">hover a spell for the in-game text</span></div>
    <div class="table-wrap"><table class="logs-table dg-table"><thead><tr><th>Mob</th><th>Spell</th><th>Where</th><th>Note</th></tr></thead>
    <tbody>${rows.map(x => `<tr><td>${esc(x.mob || '')}</td><td>${dgSpell(x.spell, x.wowheadUrl)}</td><td>${esc(x.location || '')}</td><td>${esc(x.note || '')}</td></tr>`).join('')}</tbody></table></div></div>`;
}
function dgDispelsHtml(d, ref) {
  const rows = dgSpellRows(d.dispels);
  if (!rows.length) return `<div class="card"><div class="card-head"><h2>Dispels</h2></div><p class="empty">No named dispel list for this dungeon yet.</p></div>`;
  const groups = DG_DISPEL_ORDER.map(type => ({ type, items: rows.filter(x => x.type === type) })).filter(g => g.items.length);
  const extra = rows.filter(x => !DG_DISPEL_ORDER.includes(x.type));
  if (extra.length) groups.push({ type: extra[0].type || 'other', items: extra });
  return `<div class="card"><div class="card-head"><h2>Dispels</h2><span class="hint">by type, with the classes that cover them</span></div>
    ${groups.map(g => {
      const cover = (g.items.find(x => x.classes) || {}).classes || (ref && ref[g.type]) || '';
      return `<div class="dg-disp ${esc(g.type)}"><div class="dg-disp-h"><span class="dg-badge ${esc(g.type)}">${esc(DG_DISPEL_LABEL[g.type] || g.type)}</span>
        ${cover ? `<span class="hint">${esc(cover)}</span>` : ''}</div>
        <div class="table-wrap"><table class="logs-table dg-table"><thead><tr><th>Spell</th><th>Mob</th><th>Where</th><th>Note</th></tr></thead>
        <tbody>${g.items.map(x => `<tr><td>${dgSpell(x.spell, x.wowheadUrl)}</td><td>${esc(x.mob || '')}</td><td>${esc(x.location || '')}</td><td>${esc(x.note || '')}</td></tr>`).join('')}</tbody></table></div></div>`;
    }).join('')}</div>`;
}
function dgNeedsHtml(d) {
  const rows = d.otherNeeds || [];
  if (!rows.length) return `<div class="card"><div class="card-head"><h2>Other needs</h2></div><p class="empty">No extra utility notes for this dungeon yet.</p></div>`;
  const cats = [...new Set(rows.map(x => x.category).filter(Boolean))];
  cats.sort((a, b) => { const ia = DG_NEED_ORDER.indexOf(a), ib = DG_NEED_ORDER.indexOf(b); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); });
  return `<div class="card"><div class="card-head"><h2>Other needs</h2><span class="hint">stops, purges, tank busters, utility</span></div>
    ${cats.map(cat => `<div class="dg-need"><h3>${esc(DG_NEED_LABEL[cat] || cat)}</h3>
      <div class="table-wrap"><table class="logs-table dg-table"><thead><tr><th>Mob</th><th>Where</th><th>Note</th></tr></thead>
      <tbody>${rows.filter(x => x.category === cat).map(x => `<tr><td>${esc(x.mob || '')}</td><td>${esc(x.location || '')}</td><td>${esc(x.note || '')}</td></tr>`).join('')}</tbody></table></div></div>`).join('')}</div>`;
}
function dgBossesHtml(d) {
  const bosses = d.bosses || [];
  if (!bosses.length) return `<div class="card"><div class="card-head"><h2>Bosses</h2></div><p class="empty">Boss notes coming.</p></div>`;
  const role = (title, items, cls) => items && items.length ? `<div class="sg-sec ${cls}"><h3>${title}</h3><ul>${items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '';
  return bosses.map((b, i) => {
    const everyone = role('Everyone', b.everyone, 'everyone');
    const roles = [
      role(`${typeof roleIcon === 'function' ? roleIcon('Tank') : ''} Tanks`, b.tank, 'tank'),
      role(`${typeof roleIcon === 'function' ? roleIcon('Healer') : ''} Healers`, b.healer, 'healer'),
      role(`${typeof roleIcon === 'function' ? roleIcon('DPS') : ''} DPS`, b.dps, 'dps')
    ].filter(Boolean).join('');
    return `<div class="card dg-boss"><div class="card-head"><h2>${i + 1}. ${esc(b.name)}</h2></div>
    ${b.summary ? `<p class="lead">${esc(b.summary)}</p>` : ''}
    ${everyone}
    ${roles ? `<div class="sg-roles">${roles}</div>` : ''}</div>`;
  }).join('');
}
function dgTrashHtml(d) {
  const rows = d.dangerousTrash || [];
  if (!rows.length) return `<div class="card"><div class="card-head"><h2>Dangerous trash</h2></div><p class="empty">No trash notes for this dungeon yet.</p></div>`;
  const sections = [];
  rows.forEach(x => { const loc = x.location || 'Trash'; let s = sections.find(y => y.loc === loc); if (!s) { s = { loc, items: [] }; sections.push(s); } s.items.push(x); });
  return `<div class="card"><div class="card-head"><h2>Dangerous trash</h2><span class="hint">by section</span></div>
    ${sections.map(s => `<div class="dg-trash"><h3>${esc(s.loc)}</h3>
      ${s.items.map(x => `<div class="dg-trash-mob"><b>${esc(x.mob || '')}</b>${(x.notes || []).length ? `<ul>${x.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}</div>`).join('')}</div>`).join('')}</div>`;
}
function dgTeamHtml(team) {
  return (team || []).map(x => {
    const [clsRaw, spec] = String(x).split(':'), cls = clsFromWcl(clsRaw);
    const hex = typeof classHex === 'function' ? classHex(cls) : '#ddd';
    const ic = typeof classIcon === 'function' ? classIcon(cls, 'sm') : '';
    return `<span class="dg-comp" style="color:${hex}" data-tip="${esc((spec ? spec + ' ' : '') + cls)}">${ic}${esc(spec || cls)}</span>`;
  }).join('');
}
function dgRoutesHtml(d) {
  const routes = d.routes || {}, kg = routes.keystoneGuru || {}, mdt = routes.mdt, wcl = routes.warcraftLogs || {};
  const popular = kg.popularRoutes || [];
  const runs = wcl.topRuns || [];
  const picked = popular.find(r => r.publicKey === dgRouteKey) || popular[0];
  if (picked && !dgRouteKey) dgRouteKey = picked.publicKey;
  const wclHtml = runs.length ? `<div class="dg-wcl"><h3>Top Warcraft Logs runs</h3>
      <div class="table-wrap"><table class="logs-table dg-table"><thead><tr><th>Key</th><th>Time</th><th>Comp</th><th>Report</th></tr></thead>
      <tbody>${runs.map(r => `<tr><td>+${esc(r.keyLevel)}</td><td>${mmssSec(r.durationSec)}</td><td><span class="dg-comps">${dgTeamHtml(r.team)}</span></td>
        <td>${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">Report</a>` : '<span class="hint">private</span>'}</td></tr>`).join('')}</tbody></table></div></div>`
    : `<p class="empty">No Warcraft Logs runs listed yet.</p>`;
  const kgHtml = popular.length ? `<div class="dg-kg"><h3>Keystone Guru routes</h3>
      <p class="hint">Popular public routes. The map loads from Keystone Guru after you click Show route map.</p>
      <ul class="dg-kg-list">${popular.map(r => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.title)}</a>
        ${r.publicKey === (picked && picked.publicKey) ? ' <span class="hint">shown on the map</span>' : ` <button type="button" class="toggle-btn" data-dgroute="${esc(r.publicKey)}">Use this map</button>`}</li>`).join('')}</ul>
      ${kg.browseUrl ? `<p class="sg-links"><a href="${esc(kg.browseUrl)}" target="_blank" rel="noopener">All Keystone Guru routes for this dungeon</a></p>` : ''}
      <div class="dg-map-bar">
        <button type="button" class="toggle-btn" data-dgmap="1">${dgMapOpen ? 'Hide route map' : 'Show route map'}</button>
        ${picked ? `<span class="hint">${esc(picked.title)}</span>` : ''}
      </div>
      ${dgMapOpen && picked && picked.embedUrl ? `<div class="dg-embed"><iframe src="${esc(picked.embedUrl)}" title="${esc(picked.title)} route map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>` : ''}
    </div>`
    : `<div class="dg-kg"><h3>Keystone Guru routes</h3><p class="empty">${kg.available === false ? 'No public Keystone Guru routes for this dungeon yet.' : 'No Keystone Guru routes listed.'}${kg.browseUrl ? ` <a href="${esc(kg.browseUrl)}" target="_blank" rel="noopener">Browse Keystone Guru</a>` : ''}</p></div>`;
  const mdtHtml = mdt && mdt.importString ? `<div class="dg-mdt"><h3>MDT import</h3>
      <p>Copy this Mythic Dungeon Tools string, then import it in game. Route by <b>${esc(mdt.source || 'the listed author')}</b>${mdt.wagoUrl ? ` &middot; <a href="${esc(mdt.wagoUrl)}" target="_blank" rel="noopener">Wago source</a>` : ''}.</p>
      <button type="button" class="toggle-btn" data-dgmdt="1">${dgCopied === d.id ? 'Copied ✓' : 'Copy MDT import'}</button></div>`
    : `<div class="dg-mdt"><h3>MDT import</h3><p class="empty">No MDT import string for this dungeon yet.</p></div>`;
  return `<div class="card"><div class="card-head"><h2>Routes</h2><span class="hint">Warcraft Logs, Keystone Guru, MDT</span></div>
    ${wclHtml}${kgHtml}${mdtHtml}</div>`;
}

function dgDungeonHtml(cur) {
  const d = cur.d, s = cur.s, ref = (DUNGEONS && DUNGEONS.dispelClassReference) || {};
  whFill(dgCollectSpells(d));
  const facts = [
    ['Season', dgSeasonLabel(s) + (dgPtr(s) ? ' · PTR' : s.status === 'live' ? ' · Live' : s.status === 'past' ? ' · Past' : '')],
    d.bossCount && ['Bosses', String(d.bossCount)],
    d.shortName && ['Short', d.shortName]
  ].filter(Boolean);
  return `<div class="sb-head dg-head"><div class="sb-title"><span class="hint">${esc(dgSeasonLabel(s))}${dgPtr(s) ? ' · Coming Soon - PTR' : ''}</span>
      <h2>${esc(d.name)}${dgPtr(s) || d.status === 'ptr' ? ' <span class="st-tag todo">may change</span>' : ''}</h2>
      <div class="sb-facts">${facts.map(([k, v]) => `<span><b>${esc(k)}</b> ${esc(v)}</span>`).join('')}</div>
      ${dgBadges(d.dispelSummary, ref)}</div></div>
    ${dgPtr(s) || d.status === 'ptr' ? `<div class="card st-ptr"><p><b>PTR / Season 3.</b> This guide may change before the season goes live.</p></div>` : ''}
    ${dgPtrNotes(d).length ? `<div class="card"><div class="card-head"><h2>PTR notes</h2><span class="hint">may change</span></div><ul>${dgPtrNotes(d).map(x => `<li>${esc(x.note)}</li>`).join('')}</ul></div>` : ''}
    ${dgInterruptsHtml(d)}
    ${dgDispelsHtml(d, ref)}
    ${dgNeedsHtml(d)}
    <div class="section-title"><h2>Bosses</h2><span class="hint">tank, healer, DPS</span></div>
    ${dgBossesHtml(d)}
    ${dgTrashHtml(d)}
    ${dgRoutesHtml(d)}
    ${dgSourcesHtml(d)}`;
}

function dungeonsRender() {
  const el = document.getElementById('tab-dungeons'); if (!el) return;
  if (!dgOnTab()) return;
  if (!DUNGEONS) { dgEnsureLoaded(); el.innerHTML = `<div class="card"><p class="empty">${dgErr ? 'Could not load the dungeon guides: ' + esc(dgErr) : 'Loading dungeon guides…'}</p></div>`; return; }
  dgFromHash();
  const cur = dgCurrent(); if (!cur) { el.innerHTML = '<div class="card"><p class="empty">No dungeon guides yet.</p></div>'; return; }
  const season = cur.s, ref = DUNGEONS.dispelClassReference || {};
  el.innerHTML = `<div class="st-nav dg-nav">
      <div class="st-row">${dgSeasons().map(s => `<a class="st-chip big${s.id === dgSeason ? ' on' : ''}${dgPtr(s) ? ' soon' : ''}" data-dgseason="${esc(s.id)}">${esc(dgSeasonLabel(s))}${dgPtr(s) ? ' <span class="soon-lbl">Coming Soon - PTR</span>' : s.status === 'live' ? ' <span class="n">Live</span>' : ''}</a>`).join('')}</div>
      ${dgPtr(season) ? `<div class="card st-soon"><div class="card-head"><h2>Season 3 Coming Soon - PTR</h2></div>
        <p class="lead">Season 3 starts Feb 23, 2027 US. PTR notes may change.</p></div>` : ''}
    </div>
    <div class="dg-dungeons">${(season.dungeons || []).map(d => `<a class="dg-dung${d.id === dgPick ? ' on' : ''}" data-dgdung="${esc(d.id)}">
        <span class="nm">${esc(d.name)}</span><span class="sn">${esc(d.shortName || '')}</span>${dgBadges(d.dispelSummary, ref)}</a>`).join('')}</div>
    ${dgDungeonHtml(cur)}`;
  dgPaintIcons();
  if (typeof tidyHeads === 'function') tidyHeads();
}

document.addEventListener('click', e => {
  const t = e.target;
  const seasonBtn = t.closest('[data-dgseason]');
  if (seasonBtn) {
    e.preventDefault();
    dgSeason = seasonBtn.dataset.dgseason; dgPick = ''; dgMapOpen = false; dgRouteKey = ''; dgCopied = '';
    const s = dgSeasonOf(dgSeason); dgPick = s && s.dungeons && s.dungeons[0] ? s.dungeons[0].id : '';
    history.replaceState(null, '', dgHash()); dungeonsRender(); return;
  }
  const dungBtn = t.closest('[data-dgdung]');
  if (dungBtn) {
    e.preventDefault();
    dgPick = dungBtn.dataset.dgdung; dgMapOpen = false; dgRouteKey = ''; dgCopied = '';
    history.replaceState(null, '', dgHash()); dungeonsRender();
    const top = document.getElementById('tab-dungeons'); if (top) window.scrollTo({ top: top.offsetTop - 10, behavior: 'smooth' });
    return;
  }
  const routeBtn = t.closest('[data-dgroute]');
  if (routeBtn) { dgRouteKey = routeBtn.dataset.dgroute; if (dgMapOpen) dungeonsRender(); else { dgMapOpen = true; dungeonsRender(); } return; }
  if (t.closest('[data-dgmap]')) { dgMapOpen = !dgMapOpen; dungeonsRender(); return; }
  const mdtBtn = t.closest('[data-dgmdt]');
  if (mdtBtn) {
    const cur = dgCurrent(), str = cur && cur.d.routes && cur.d.routes.mdt && cur.d.routes.mdt.importString;
    if (!str) return;
    const done = () => { dgCopied = cur.d.id; mdtBtn.textContent = 'Copied ✓'; setTimeout(() => { if (dgCopied === cur.d.id) { dgCopied = ''; mdtBtn.textContent = 'Copy MDT import'; } }, 1500); };
    (navigator.clipboard ? navigator.clipboard.writeText(str).then(done) : Promise.reject()).catch(() => prompt('Copy this MDT import (Ctrl+C):', str));
    return;
  }
}, true);

window.addEventListener('hashchange', () => {
  const parts = (location.hash || '').slice(1).split('/');
  if (parts[0] !== 'dungeons') return;
  const before = dgSeason + '/' + dgPick;
  dgFromHash(); dgCurrent();
  if (before !== dgSeason + '/' + dgPick) { dgMapOpen = false; dgRouteKey = ''; dgCopied = ''; }
  dungeonsRender();
});

window.dungeonsRender = dungeonsRender;
})();
