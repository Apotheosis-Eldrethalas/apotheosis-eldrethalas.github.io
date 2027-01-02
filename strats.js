/* Raid Boss Strats tab + officer Strat Notes tab.
   Guides come from strats.json (this folder). Officer notes, pictures and edited cliff notes come from the sheet
   ("Strat Notes" tab) through the web app: STATE.strat = { notes: { bossId: [{id, text, img, at}] }, cliff: { bossId: [5] } }.
   Loaded after app.js and uses its helpers (esc, $, officerPost, officerKey, render, artOf, load). */

let STRATS = null, stratErr = '';
let stratPick = (location.hash.split('/')[1] || '');       // boss id from #strats/<id>
let stratSeason = '', stratRaid = '';
let snPick = '', snMsg = '', snImg = null, snEdit = '', snBusy = false;  // officer form state
let ABIL = null, abilLoading = false, apImg = null, apPick = '';          // Adventure Guide abilities (from the web app, ?part=abil)
function loadAbil() {
  if (ABIL || abilLoading || typeof WEBAPP_URL === 'undefined' || !WEBAPP_URL) return;
  abilLoading = true;
  fetch(WEBAPP_URL + '?part=abil').then(r => r.json()).then(j => { ABIL = j.bosses || {}; abilLoading = false; stratsRender(); stratNotesTabRender(); })
    .catch(() => { ABIL = {}; abilLoading = false; });
}
// Icons + descriptions for boss spells come from Wowhead's public tooltip feed (Blizzard's API has none for boss spells), kept in this browser
let whCache = {}; try { whCache = JSON.parse(localStorage.getItem('apoWH') || '{}'); } catch (e) { whCache = {}; }
Object.keys(whCache).forEach(k => { if (!whCache[k] || !whCache[k].i) delete whCache[k]; });            // drop blanks saved by the first version
function saveWhCache() {
  let stored = {};
  try { stored = JSON.parse(localStorage.getItem('apoWH') || '{}'); } catch (e) { stored = {}; }
  Object.keys(stored).forEach(k => { if (stored[k] && stored[k].i && !(whCache[k] && whCache[k].i)) whCache[k] = stored[k]; });
  Object.keys(whCache).forEach(k => { if (whCache[k] && whCache[k].i) stored[k] = whCache[k]; });
  try { localStorage.setItem('apoWH', JSON.stringify(stored)); } catch (e) { /* full */ }
}
const whQueue = [], whQueued = new Set(), whTries = {}; let whActive = 0, whTimer = 0;
const abIcon = n => n ? 'https://wow.zamimg.com/images/wow/icons/large/' + n + '.jpg' : '';  // Wowhead's icon server has the newest icons
function whFill(list) {
  list.forEach(a => { if (a.s && !whCache[a.s] && !whQueued.has(a.s) && (whTries[a.s] || 0) < 3) { whQueued.add(a.s); whQueue.push(a.s); } });
  whPump();
}
function whPump() {
  while (whActive < 6 && whQueue.length) {
    const id = whQueue.shift(); whActive++;
    fetch('https://nether.wowhead.com/tooltip/spell/' + id + '?dataEnv=1&locale=0').then(r => r.ok ? r.json() : fetch('https://nether.wowhead.com/tooltip/spell/' + id + '?dataEnv=10&locale=0').then(r2 => { if (!r2.ok) throw new Error(r2.status); return r2.json(); })).then(j => {
      const div = document.createElement('div'); div.innerHTML = String(j.tooltip || '').replace(/<br\s*\/?>/gi, ' ');
      const q = div.querySelector('.q'); whCache[id] = { i: j.icon || '', d: ((q || div).textContent || '').replace(/\s+/g, ' ').trim().slice(0, 420) };
    }).catch(() => { whTries[id] = (whTries[id] || 0) + 1; }).finally(() => {
      whActive--; whQueued.delete(id);
      if (!whCache[id] && (whTries[id] || 0) < 3) setTimeout(() => { whQueued.add(id); whQueue.push(id); whPump(); }, 1500 * (whTries[id] || 1));
      clearTimeout(whTimer);
      whTimer = setTimeout(() => { saveWhCache(); abRxBoss = ''; stratsRender(); }, 300);
      whPump();
    });
  }
}
const abilsOf = b => {
  if (!ABIL) return [];
  const raw = (ABIL[b.journal || b.name] || ABIL[b.name] || []).filter(a => a.s);
  whFill(raw);
  return raw.map(a => { const w = whCache[a.s] || {}; return { n: a.n, s: a.s, i: a.i || w.i || '', d: a.d || w.d || '' }; });
};
const abilPic = (b, n) => (((STATE && STATE.strat && STATE.strat.pics) || {})[b.id] || {})[n] || '';
const abilTip = (b, a) => `<div class="abtip"><div class="abt-h">${a.i ? `<img src="${abIcon(esc(a.i))}" alt="">` : ''}<b>${esc(a.n)}</b></div>${a.d ? `<p>${esc(a.d)}</p>` : ''}${abilPic(b, a.n) ? `<img class="abt-pic" src="${esc(abilPic(b, a.n))}" alt="">` : ''}</div>`;
// Wrap known ability names in already-escaped guide text with an icon + hover tooltip
let abRx = null, abRxBoss = '', abMap = {};
function abilLink(b, html) {
  const list = abilsOf(b); if (!list.length) return html;
  if (abRxBoss !== b.id) {
    abMap = {}; list.forEach(a => { if (a.n.length >= 4) abMap[esc(a.n).toLowerCase()] = a; });
    const keys = Object.keys(abMap).sort((x, y) => y.length - x.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    abRx = keys.length ? new RegExp('(^|[^A-Za-z])(' + keys.join('|') + ')(?![A-Za-z])', 'gi') : null; abRxBoss = b.id;
  }
  if (!abRx) return html;
  return html.replace(abRx, (m, pre, name) => { const a = abMap[name.toLowerCase()]; if (!a) return m;
    const icon = a.i ? `<img src="${abIcon(esc(a.i))}" alt="">` : '';
    const tip = ` data-tip="${esc(abilTip(b, a))}"`;
    const cls = `ab${abilPic(b, a.n) ? ' has-pic' : ''}`;
    if (a.s) return pre + `<a class="${cls}" href="https://www.wowhead.com/spell=${esc(a.s)}" target="_blank" rel="noopener"${a.i ? ' data-wh-iconize-link="false"' : ''}${tip}>${icon}${name}</a>`;
    return pre + `<span class="${cls}"${tip}>${icon}${name}</span>`; });
}

// Newest season first. Coming Soon seasons stay listed, but the tab still opens on the newest live season.
const seasonNum = s => { const m = (String(s.id || '') + ' ' + String(s.name || '')).match(/\d+/); return m ? Number(m[0]) : 0; };
const seasonComingSoon = s => !!(s && s.comingSoon);
fetch('strats.json?v=16', { cache: 'no-cache' }).then(r => r.json()).then(j => { (j.seasons || []).sort((a, b) => seasonNum(b) - seasonNum(a)); STRATS = j; if (typeof render === 'function' && STATE) render(); else stratsRender(); })
  .catch(e => { stratErr = e.message; stratsRender(); });

const stratAll = () => (STRATS ? STRATS.seasons : []).flatMap(s => s.raids.flatMap(r => r.bosses.map(b => ({ s, r, b }))));
const stratFind = id => stratAll().find(x => x.b.id === id);
const stratNotes = id => ((STATE && STATE.strat && STATE.strat.notes) || {})[id] || [];
// Officer cliff notes: 5 lines, then the Hero call as a 6th entry
const stratCliff = b => { const c = ((STATE && STATE.strat && STATE.strat.cliff) || {})[b.id], custom = !!(c && c.some(Boolean));  // eslint-disable-line
  return { lines: (custom ? c.slice(0, 5) : (b.cliff || [])).filter(Boolean), hero: (custom && c[5]) || b.hero || '', custom }; };
const HERO_ICON = `<img class="hero-ic" src="${ICON_BASE}ability_shaman_heroism.jpg" alt="" onerror="this.style.display='none'">`;
// Cliff note roles: a line can start with [T], [H], [D] or a mix ("[TH] text")
const cliffParse = line => { const m = String(line || '').match(/^\s*\[([THD]{1,3})\]\s*/i); return { roles: m ? m[1].toUpperCase() : '', text: m ? String(line).slice(m[0].length) : String(line || '') }; };
const CLIFF_ROLES = [['T', 'Tank', 'Tanks'], ['H', 'Healer', 'Healers'], ['D', 'DPS', 'DPS']];
const cliffIcons = roles => roles === 'THD' || !roles ? `<span class="cl-roles all" data-tip="Everyone">${CLIFF_ROLES.map(r => roleIcon(r[1])).join('')}</span>`
  : `<span class="cl-roles" data-tip="${CLIFF_ROLES.filter(r => roles.includes(r[0])).map(r => r[2]).join(' &amp; ')}">${CLIFF_ROLES.filter(r => roles.includes(r[0])).map(r => roleIcon(r[1])).join('')}</span>`;
// Guide lines starting with "HC: " are Heroic additions
const HC_TAG = '<span class="hc-tag" data-tip="Heroic addition: not on Normal">Heroic</span>';
let glBoss = null;
const gl = x => { const h = /^HC:\s*/.test(x), t = esc(String(x).replace(/^HC:\s*/, '')); return `<li${h ? ' class="hc"' : ''}>${h ? HC_TAG : ''}<span>${glBoss ? abilLink(glBoss, t) : t}</span></li>`; };
const stratArt = b => STATE ? (artOf(b.journal || b.name) || artOf(b.name)) : '';
const linkify = s => esc(s).replace(/(https:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\n/g, '<br>');
const statusTag = b => b.status === 'ready' ? '' : b.status === 'draft' ? '<span class="st-tag draft">draft</span>' : '<span class="st-tag todo">guide coming</span>';

function stratCurrent() {
  const all = stratAll(); if (!all.length) return null;
  let cur = stratPick && stratFind(stratPick);
  if (!cur && stratRaid) cur = all.find(x => x.r.id === stratRaid);
  if (!cur && stratSeason) cur = all.find(x => x.s.id === stratSeason);
  if (!cur) cur = all.find(x => !seasonComingSoon(x.s)) || all[0];
  stratSeason = cur.s.id; stratRaid = cur.r.id; stratPick = cur.b.id;
  return cur;
}
function comingSoonInfo(season) {
  const c = season && season.comingSoon;
  if (!c) return null;
  return c === true ? { title: (season.name || 'Season') + ' Coming Soon' } : c;
}
function comingSoonHtml(season) {
  const info = comingSoonInfo(season); if (!info) return '';
  const facts = [
    info.patch && ['Patch', info.patch],
    info.patchDate && ['Expected patch', info.patchDate],
    info.raidOpens && ['Raid opens', info.raidOpens]
  ].filter(Boolean);
  return `<div class="card st-soon"><div class="card-head"><h2>${esc(info.title || ((season.name || 'Season') + ' Coming Soon'))}</h2></div>
    ${facts.length ? `<div class="sb-facts st-soon-facts">${facts.map(([k, v]) => `<span><b>${esc(k)}</b> ${esc(v)}</span>`).join('')}</div>` : ''}
    <p class="lead">${esc(info.note || 'Based on PTR testing - may change.')}</p></div>`;
}
function stratSourceLabel(u, title) {
  if (title) return title;
  if (/worldcore-raid-overview/i.test(u)) return 'ConquestCapped: raid overview (PTR)';
  if (/worldcore-boss-tactics/i.test(u)) return 'ConquestCapped tactics (PTR)';
  if (/wowhead\.com\/news\/patch-12-2-dungeon-journal/i.test(u)) return 'Wowhead: PTR dungeon journal (datamined)';
  if (/gamingcy\.com\/blog\/the-worldcore-raid-guide/i.test(u)) return 'GamingCy';
  return u.replace(/^https?:\/\/(www\.)?/, '');
}
function stratSourcesHtml(b) {
  const links = b.links || [], titleOf = u => ((links.find(l => l.u === u) || {}).t) || '';
  const items = [], seen = new Set();
  (b.sources || []).forEach(u => { if (!u || seen.has(u)) return; seen.add(u); items.push({ t: stratSourceLabel(u, titleOf(u)), u }); });
  links.forEach(l => { if (!l || !l.u || seen.has(l.u)) return; seen.add(l.u); items.push({ t: stratSourceLabel(l.u, l.t), u: l.u }); });
  if (!items.length) return '';
  const label = (b.sources && b.sources.length) ? 'Sources' : 'Full guides';
  return `<p class="sg-links">${label}: ${items.map(l => `<a href="${esc(l.u)}" target="_blank" rel="noopener">${esc(l.t)}</a>`).join(' &middot; ')}</p>`;
}

function noteHtml(n, b, canEdit, i, total) {
  return `<div class="sn-note">
    ${n.text ? `<div class="sn-text">${linkify(n.text)}</div>` : ''}
    ${n.img ? `<a href="${esc(n.img)}" target="_blank" rel="noopener" class="sn-img"><img src="${esc(n.img)}" alt="" loading="lazy"></a>` : ''}
    ${canEdit ? `<div class="sn-tools"><span class="hint">${n.at ? new Date(n.at).toLocaleDateString([], { month: 'short', day: 'numeric' }) : ''}</span>
      ${i > 0 ? `<button type="button" data-snmove="${esc(n.id)}|-1" title="Move up">&#9650;</button>` : ''}${i < total - 1 ? `<button type="button" data-snmove="${esc(n.id)}|1" title="Move down">&#9660;</button>` : ''}
      <button type="button" data-snedit="${esc(n.id)}|${esc(b.id)}">Edit</button><button type="button" class="danger" data-sndel="${esc(n.id)}">Remove</button></div>` : ''}
  </div>`;
}

/* ---------- Overhead maps (our own simple diagrams, not to scale) ----------
   b.map = [{t: panel title, floor: 'circle'|'rect'|'none', n: caption, s: [shapes]}] on a 100 x 70 grid.
   Shapes: {k:'boss'|'add'|'T'|'H'|'D'|'raid'|'zone'|'ring'|'arrow'|'x'|'text'|'line', x, y, ...} */
const MAPC = { red: '#e5484d', green: '#46a758', blue: '#3e8ef7', purple: '#a26cf0', gold: '#f0c24b', orange: '#f08a3c', teal: '#2fb5a8', grey: '#8b8b8b', white: '#e6e6e6' };
const mc = c => MAPC[c] || c || MAPC.grey;
const mtx = (x, y, l, o) => l ? `<text x="${x}" y="${y}" text-anchor="${(o && o.a) || 'middle'}" font-size="${(o && o.fs) || 3.4}" fill="${(o && o.fill) || '#ddd'}" font-weight="${(o && o.fw) || 600}" paint-order="stroke" stroke="#111" stroke-width=".9">${esc(l)}</text>` : '';
function mapShape(z) {
  const c = mc(z.c);
  switch (z.k) {
    case 'boss': return `<circle cx="${z.x}" cy="${z.y}" r="${z.r || 5}" fill="#6b1d1d" stroke="#ff6b6b" stroke-width=".8"/><text x="${z.x}" y="${z.y + 1.4}" text-anchor="middle" font-size="4" fill="#fff">💀</text>${mtx(z.x, z.y - (z.r || 5) - 1.5, z.l, { fill: '#ffb4b4' })}`;
    case 'add': return `<circle cx="${z.x}" cy="${z.y}" r="${z.r || 2.6}" fill="${c}" fill-opacity=".85" stroke="#111" stroke-width=".4"/>${mtx(z.x, z.y + (z.r || 2.6) + 3.6, z.l, { fs: 3 })}`;
    case 'T': case 'H': case 'D': { const col = { T: '#3e8ef7', H: '#46a758', D: '#e5484d' }[z.k];
      return `<circle cx="${z.x}" cy="${z.y}" r="2.6" fill="${col}" stroke="#111" stroke-width=".4"/><text x="${z.x}" y="${z.y + 1.2}" text-anchor="middle" font-size="3.2" font-weight="700" fill="#fff">${z.k}</text>${mtx(z.x, z.y + 6, z.l, { fs: 3 })}`; }
    case 'raid': { const r = z.r || 6, dots = [[0, 0], [-.5, -.45], [.5, -.45], [-.55, .4], [.55, .4], [0, -.85], [0, .8]];
      return `<circle cx="${z.x}" cy="${z.y}" r="${r}" fill="${c}" fill-opacity=".14" stroke="${c}" stroke-width=".5" stroke-dasharray="1.2 1"/>${dots.map(d => `<circle cx="${z.x + d[0] * r * .7}" cy="${z.y + d[1] * r * .7}" r=".95" fill="${c}"/>`).join('')}${mtx(z.x, z.y + r + 3.6, z.l, { fs: 3 })}`; }
    case 'zone': return `<rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="1.5" fill="${c}" fill-opacity="${z.o || .22}" stroke="${c}" stroke-width=".5"${z.dash ? ' stroke-dasharray="1.5 1"' : ''}/>${mtx(z.x + z.w / 2, z.y + z.h / 2 + 1.2, z.l, { fs: 3 })}`;
    case 'ring': return `<circle cx="${z.x}" cy="${z.y}" r="${z.r}" fill="${c}" fill-opacity="${z.o == null ? .15 : z.o}" stroke="${c}" stroke-width=".6"${z.dash ? ' stroke-dasharray="1.5 1"' : ''}/>${mtx(z.x, z.y + (z.ly || 1.2), z.l, { fs: 3 })}`;
    case 'line': return `<line x1="${z.x}" y1="${z.y}" x2="${z.x2}" y2="${z.y2}" stroke="${c}" stroke-width="${z.w || .7}"${z.dash ? ' stroke-dasharray="1.6 1.2"' : ''}/>${mtx((z.x + z.x2) / 2, (z.y + z.y2) / 2 - 1.5, z.l, { fs: 3 })}`;
    case 'arrow': return `<line x1="${z.x}" y1="${z.y}" x2="${z.x2}" y2="${z.y2}" stroke="${c}" stroke-width="${z.w || .8}" marker-end="url(#ah-${(z.c || 'grey')})"${z.dash ? ' stroke-dasharray="1.6 1.2"' : ''}/>${mtx((z.x + z.x2) / 2 + (z.lx || 0), (z.y + z.y2) / 2 + (z.ly || -1.6), z.l, { fs: 3 })}`;
    case 'x': return `<text x="${z.x}" y="${z.y + 2}" text-anchor="middle" font-size="6" font-weight="800" fill="${MAPC.red}">✕</text>${mtx(z.x, z.y + 6.5, z.l, { fs: 2.9, fill: '#ffb4b4' })}`;
    case 'text': return mtx(z.x, z.y, z.l, { fs: z.fs || 3.2, a: z.a, fill: z.c ? c : '#bbb', fw: 500 });
  }
  return '';
}
function stratMapHtml(b) {
  if (!b.map || !b.map.length) return '';
  const markers = Object.keys(MAPC).map(k => `<marker id="ah-${k}" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L6 3L0 6z" fill="${MAPC[k]}"/></marker>`).join('');
  const floor = p => p.floor === 'none' ? '' : p.floor === 'rect' ? '<rect x="3" y="3" width="94" height="64" rx="4" fill="#1c1d22" stroke="#3a3b42" stroke-width=".6"/>' : '<circle cx="50" cy="35" r="32" fill="#1c1d22" stroke="#3a3b42" stroke-width=".6"/>';
  return `<div class="card strat-map"><div class="card-head"><h2>🗺️ Positioning map</h2><span class="hint">simple overhead view &middot; not to scale</span></div>
    <div class="map-row">${b.map.map((p, i) => `<figure class="map-panel"><figcaption><span class="map-n">${i + 1}</span>${esc(p.t)}</figcaption>
      <svg viewBox="0 0 100 70" role="img" aria-label="${esc(p.t)}"><defs>${markers}</defs>${floor(p)}${(p.s || []).map(mapShape).join('')}</svg>
      ${p.n ? `<p>${abilLink(b, esc(p.n))}</p>` : ''}</figure>`).join('')}</div>
    <div class="map-key"><span><i style="background:#3e8ef7">T</i>Tank</span><span><i style="background:#46a758">H</i>Healer</span><span><i style="background:#e5484d">D</i>DPS</span><span><i class="dots"></i>Raid / group</span><span><b style="color:#ff6b6b">💀</b>Boss</span><span><b style="color:#e5484d">✕</b>Don't stand here</span></div></div>`;
}

/* ---------- Positioning diagrams (shape language, see docs/positioning-format.md) ----------
   b.positions = [{ title, phase, note, ptr, untested, disagree, room, zones, units, markers, arrows, labels }]
   Coordinates are 0–100 on both axes. The renderer draws our own top-down SVG; officers never hand-write SVG. */
let posIdx = {}, posBoss = '', posBig = false, mechBig = null, mechClip = -1;
const POS_MARK = {
  star: '#ffe14a', circle: '#ff9a2e', diamond: '#c45cff', triangle: '#3dcc5a',
  moon: '#7ec8ff', square: '#3d7dff', cross: '#ff4d4d', skull: '#f2f2f2'
};
const POS_ZONE = {
  danger: ['#e5484d', .28], safe: ['#46a758', .22], pool: ['#a26cf0', .32],
  spread: ['#3e8ef7', .12], stack: ['#46a758', .16], eclipse: ['#3a1848', .55],
  beam: ['#e5484d', .34], lane: ['#f0c24b', .16], cone: ['#e5484d', .28]
};
const posN = (v, d) => { const n = Number(v); return Number.isFinite(n) ? n : d; };
let posLabelQ = null, posObs = null;
const posTxtDraw = (x, y, l, o) => {
  const a = (o && o.a) || 'middle', fs = (o && o.fs) || 3.1, fill = (o && o.fill) || '#e8f2eb';
  return `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${fs}" font-weight="${(o && o.fw) || 700}" fill="${fill}" paint-order="stroke" stroke="#07110c" stroke-width=".85">${esc(l)}</text>`;
};
const posTxt = (x, y, l, o) => {
  if (!l) return '';
  if (posLabelQ) { posLabelQ.push({ x: posN(x, 50), y: posN(y, 46), l: String(l), o: o || {} }); return ''; }
  return posTxtDraw(x, y, l, o);
};
const posBox = (x, y, l, fs, anchor) => {
  const w = Math.max(2.4, String(l).length * fs * 0.56), h = fs * 1.2;
  const left = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
  return { x: left, y: y - h + 0.35, w, h };
};
const posOverlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const posHitsCircle = (box, c) => {
  const nx = Math.max(box.x, Math.min(c.x, box.x + box.w)), ny = Math.max(box.y, Math.min(c.y, box.y + box.h));
  const dx = c.x - nx, dy = c.y - ny;
  return dx * dx + dy * dy < (c.r + 0.35) * (c.r + 0.35);
};
function posPlaceLabels(labels, circles) {
  const placed = [];
    const steps = [[0, 0], [0, 2.4], [0, -2.4], [3.2, 0], [-3.2, 0], [0, 4.6], [0, -4.6], [4.4, 2.2], [-4.4, 2.2], [4.4, -2.2], [-4.4, -2.2], [0, 6.8], [0, -6.8], [6.5, 0], [-6.5, 0], [0, 9], [6.5, 4], [-6.5, 4], [0, 12], [9, 0], [-9, 0], [9, 6], [-9, 6], [0, -10]];
  labels.forEach(lb => {
    const fs = (lb.o && lb.o.fs) || 3.1, anchor = (lb.o && lb.o.a) || 'middle';
    let chosen = null;
    for (const [dx, dy] of steps) {
      const x = Math.max(3, Math.min(97, lb.x + dx)), y = Math.max(4, Math.min(90, lb.y + dy));
      const box = posBox(x, y, lb.l, fs, anchor);
      if (box.x < 1 || box.x + box.w > 99 || box.y < 1 || box.y + box.h > 91) continue;
      if (placed.some(p => posOverlap(box, p))) continue;
      if (circles.some(c => posHitsCircle(box, c))) continue;
      chosen = { x, y, box }; break;
    }
    if (!chosen) {
      let best = null;
      for (let dy = -16; dy <= 16; dy += 2) for (let dx = -18; dx <= 18; dx += 3) {
        const x = Math.max(4, Math.min(96, lb.x + dx)), y = Math.max(5, Math.min(89, lb.y + dy));
        const box = posBox(x, y, lb.l, fs, anchor);
        const hits = placed.filter(p => posOverlap(box, p)).length + circles.filter(c => posHitsCircle(box, c)).length;
        if (!best || hits < best.hits) best = { x, y, box, hits };
        if (!hits) break;
      }
      chosen = best;
    }
    placed.push(chosen.box);
    lb.px = chosen.x; lb.py = chosen.y;
  });
  return labels.map(lb => posTxtDraw(lb.px, lb.py, lb.l, lb.o)).join('');
}
function posGroupCircle(u) {
  const k = u.k, x = posN(u.x, 50), y = posN(u.y, 46);
  if (k === 'melee') return { x, y, r: posN(u.r, 6.2) };
  if (k === 'ranged') return { x, y, r: posN(u.r, 6.4) };
  if (k === 'healer' || k === 'H') return { x, y, r: posN(u.r, 5.2) };
  if (k === 'raid') return { x, y, r: posN(u.r, 7) };
  if (k === 'boss') return { x, y, r: posN(u.r, 4.6) + 0.8 };
  if (k === 'T1' || k === 'T2' || k === 'T') return { x, y, r: 3.2 };
  return null;
}
const POS_TERRAIN = {
  floor: { fill: '#101814', stroke: '#3d6a4e' },
  platform: { fill: '#1c2c22', stroke: '#8fbf9c' },
  ledge: { fill: '#24362b', stroke: '#c5d7cb' },
  bridge: { fill: '#2a3a30', stroke: '#d5e4da' },
  venom: { fill: '#1a4a28', stroke: '#3d8a4a' },
  water: { fill: '#16344a', stroke: '#4a8aaa' },
  void: { fill: '#1a1224', stroke: '#7a5a8a' },
  wall: { fill: 'none', stroke: '#6d8a76' },
  pillar: { fill: '#3a4a40', stroke: '#c5d7cb' },
  door: { fill: '#4a3a22', stroke: '#e3c272' }
};
function posPts(pts) { return (pts || []).map(p => posN(p[0], 0) + ',' + posN(p[1], 0)).join(' '); }
function posArea(a) {
  const k = a.k || 'floor', tone = POS_TERRAIN[k] || POS_TERRAIN.floor;
  const fill = a.fill || tone.fill, stroke = a.stroke || tone.stroke, sw = posN(a.sw, k === 'wall' ? 1.1 : .55);
  let g = '';
  if (a.pts) g = `<polygon points="${posPts(a.pts)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${a.dash ? ' stroke-dasharray="1.4 1"' : ''}/>`;
  else if (a.d) g = `<path d="${esc(a.d)}" fill="${a.fill || (k === 'wall' || k === 'door' ? 'none' : fill)}" stroke="${stroke}" stroke-width="${sw}"${a.dash ? ' stroke-dasharray="1.4 1"' : ''} stroke-linejoin="round"/>`;
  else if (a.r != null && a.w == null) g = `<circle cx="${posN(a.x, 50)}" cy="${posN(a.y, 46)}" r="${posN(a.r, 3)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  else if (a.w != null) g = `<rect x="${posN(a.x, 0)}" y="${posN(a.y, 0)}" width="${posN(a.w, 10)}" height="${posN(a.h, 8)}" rx="${posN(a.rx, 1)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  if (a.l) posTxt(posN(a.lx, a.x != null ? a.x : 50), posN(a.ly, a.y != null ? a.y : 46), a.l, { fs: a.fs || 2.4, fill: a.lf || '#d5e6da', fw: 600 });
  return g;
}
function posRoom(room) {
  const r = typeof room === 'string' ? { shape: room } : (room || { shape: 'circle' });
  const shape = r.shape || 'circle', fill = '#101814', stroke = '#3d6a4e';
  if (shape === 'areas' || (r.areas && r.areas.length)) {
    const parts = (r.areas || []).map(posArea).join('');
    const marks = (r.marks || []).map(m => {
      if (m.k === 'entrance') return `<path d="M${posN(m.x, 50)} ${posN(m.y, 86)} l-2.2 -3.4 h4.4 z" fill="#e3c272"/>` + posTxt(posN(m.x, 50), posN(m.y, 86) + 3.2, m.l || 'in', { fs: 2.3, fill: '#e3c272' });
      return posArea(m);
    }).join('');
    return parts + marks;
  }
  let body = '';
  if (shape === 'none') body = '';
  else if (shape === 'polygon') body = `<polygon points="${posPts(r.pts)}" fill="${fill}" stroke="${stroke}" stroke-width=".7"/>`;
  else if (shape === 'path') body = `<path d="${esc(r.d || '')}" fill="${r.fill || fill}" stroke="${r.stroke || stroke}" stroke-width=".7"/>`;
  else if (shape === 'rect') body = `<rect x="5" y="6" width="90" height="78" rx="3" fill="${fill}" stroke="${stroke}" stroke-width=".7"/>`;
  else if (shape === 'ellipse') body = `<ellipse cx="50" cy="46" rx="43" ry="34" fill="${fill}" stroke="${stroke}" stroke-width=".7"/>`;
  else if (shape === 'bridge') body = `<rect x="4" y="22" width="92" height="48" rx="2" fill="${fill}" stroke="${stroke}" stroke-width=".7"/><rect x="4" y="22" width="92" height="4" fill="#1a2c22"/><rect x="4" y="66" width="92" height="4" fill="#1a2c22"/>`;
  else if (shape === 'octagon') body = `<polygon points="28,6 72,6 94,28 94,64 72,86 28,86 6,64 6,28" fill="${fill}" stroke="${stroke}" stroke-width=".7"/>`;
  else body = `<circle cx="50" cy="46" r="38" fill="${fill}" stroke="${stroke}" stroke-width=".7"/>`;
  return body;
}
function posMarker(m) {
  const k = m.k || 'star', c = POS_MARK[k] || POS_MARK.star, x = posN(m.x, 50), y = posN(m.y, 46), s = posN(m.s, 2.4);
  let g = '';
  if (k === 'circle') g = `<circle cx="${x}" cy="${y}" r="${s}" fill="${c}" stroke="#111" stroke-width=".35"/>`;
  else if (k === 'square') g = `<rect x="${x - s}" y="${y - s}" width="${s * 2}" height="${s * 2}" fill="${c}" stroke="#111" stroke-width=".35"/>`;
  else if (k === 'diamond') g = `<polygon points="${x},${y - s * 1.15} ${x + s},${y} ${x},${y + s * 1.15} ${x - s},${y}" fill="${c}" stroke="#111" stroke-width=".35"/>`;
  else if (k === 'triangle') g = `<polygon points="${x},${y - s * 1.2} ${x + s * 1.15},${y + s} ${x - s * 1.15},${y + s}" fill="${c}" stroke="#111" stroke-width=".35"/>`;
  else if (k === 'cross') g = `<path d="M${x - s} ${y - s} L${x + s} ${y + s} M${x + s} ${y - s} L${x - s} ${y + s}" stroke="${c}" stroke-width="1.3" stroke-linecap="round"/>`;
  else if (k === 'moon') g = `<path d="M${x + s * .2} ${y - s} A${s} ${s} 0 1 0 ${x + s * .2} ${y + s} A${s * .72} ${s * .72} 0 1 1 ${x + s * .2} ${y - s}" fill="${c}" stroke="#111" stroke-width=".3"/>`;
  else if (k === 'skull') g = `<circle cx="${x}" cy="${y - .3}" r="${s}" fill="${c}" stroke="#111" stroke-width=".3"/><circle cx="${x - .7}" cy="${y - .5}" r=".45" fill="#111"/><circle cx="${x + .7}" cy="${y - .5}" r=".45" fill="#111"/><rect x="${x - .7}" y="${y + .7}" width="1.4" height=".7" fill="#111"/>`;
  else g = `<polygon points="${x},${y - s * 1.2} ${x + s * .38},${y - s * .28} ${x + s * 1.15},${y - s * .22} ${x + s * .52},${y + s * .28} ${x + s * .72},${y + s * 1.15} ${x},${y + s * .55} ${x - s * .72},${y + s * 1.15} ${x - s * .52},${y + s * .28} ${x - s * 1.15},${y - s * .22} ${x - s * .38},${y - s * .28}" fill="${c}" stroke="#111" stroke-width=".3"/>`;
  return g + posTxt(x, y + s + 3.3, m.l, { fs: 2.6, fill: c });
}
function posZone(z, uid) {
  const spec = POS_ZONE[z.k] || POS_ZONE.danger, c = z.c || spec[0], o = z.o == null ? spec[1] : z.o;
  const x = posN(z.x, 50), y = posN(z.y, 46);
  if (z.k === 'wave') {
    const x2 = posN(z.x2, x + 20), y2 = posN(z.y2, y), dx = x2 - x, dy = y2 - y, len = Math.hypot(dx, dy) || 1;
    const px = -dy / len, py = dx / len, half = posN(z.spread, 16), n = Math.max(2, Math.round(posN(z.n, 4)));
    const gaps = new Set(z.gaps || []);
    let g = '';
    for (let i = 0; i < n; i++) {
      if (gaps.has(i)) continue;
      const t = (i + 0.5) / n, cx = x + dx * t, cy = y + dy * t;
      g += `<line x1="${cx - px * half}" y1="${cy - py * half}" x2="${cx + px * half}" y2="${cy + py * half}" stroke="${c}" stroke-width="1.3" stroke-linecap="round" opacity=".9"/>`;
    }
    g += `<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width=".45" marker-end="url(#pos-ah-wave-${uid || 'a'})" opacity=".8"/>`;
    return g + posTxt((x + x2) / 2 + posN(z.lx, 0), (y + y2) / 2 + posN(z.ly, -2.2), z.l, { fs: 2.6, fill: c });
  }
  if (z.k === 'cone' || (z.x2 != null && z.k === 'beam' && z.w == null && z.r == null)) {
    const x2 = posN(z.x2, x), y2 = posN(z.y2, y), dx = x2 - x, dy = y2 - y, len = Math.hypot(dx, dy) || 1;
    const px = -dy / len, py = dx / len, w = posN(z.spread, z.k === 'cone' ? 10 : 3.2);
    return `<polygon points="${x},${y} ${x2 + px * w},${y2 + py * w} ${x2 - px * w},${y2 - py * w}" fill="${c}" fill-opacity="${o}" stroke="${c}" stroke-width=".45"/>` + posTxt((x + x2) / 2, (y + y2) / 2, z.l, { fs: 2.7 });
  }
  if (z.w != null || z.h != null) {
    const w = posN(z.w, 12), h = posN(z.h, 8);
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.2" fill="${c}" fill-opacity="${o}" stroke="${c}" stroke-width=".45"${z.dash ? ' stroke-dasharray="1.4 1"' : ''}/>` + posTxt(x + w / 2, y + h / 2 + 1, z.l, { fs: 2.7 });
  }
  const r = posN(z.r, 8), dash = z.k === 'spread' || z.k === 'stack' || z.dash;
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" fill-opacity="${o}" stroke="${c}" stroke-width=".55"${dash ? ' stroke-dasharray="1.5 1.1"' : ''}/>` + posTxt(x, y + (z.ly == null ? 1 : z.ly), z.l, { fs: 2.7 });
}
function posGroup(x, y, r, col, label) {
  const dots = [[0, 0], [-.48, -.38], [.48, -.38], [-.5, .36], [.5, .36], [0, -.78], [0, .72]];
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" fill-opacity=".14" stroke="${col}" stroke-width=".5" stroke-dasharray="1.2 1"/>` +
    dots.map(d => `<circle cx="${x + d[0] * r * .72}" cy="${y + d[1] * r * .72}" r=".85" fill="${col}"/>`).join('') +
    posTxt(x, y + r + 4.6, label, { fs: 2.7, fill: col });
}
function posUnit(u) {
  const k = u.k || 'object', x = posN(u.x, 50), y = posN(u.y, 46), l = u.l;
  if (k === 'boss') {
    const r = posN(u.r, 4.6);
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#6b1d1d" stroke="#ff7a7a" stroke-width=".7"/>` +
      `<text x="${x}" y="${y + 1.3}" text-anchor="middle" font-size="3.6" fill="#fff">B</text>` + posTxt(x, y - r - 3.4, l || 'Boss', { fs: 2.8, fill: '#ffb4b4' });
  }
  if (k === 'T1' || k === 'T2' || k === 'T') {
    const tag = k === 'T' ? 'T' : k;
      return `<rect x="${x - 2.5}" y="${y - 2.5}" width="5" height="5" rx=".6" fill="#2f6fdb" stroke="#d6e6ff" stroke-width=".35"/>` +
      `<text x="${x}" y="${y + 1.15}" text-anchor="middle" font-size="2.5" font-weight="800" fill="#fff">${tag}</text>` + posTxt(x, y + 6.4, l, { fs: 2.5 });
  }
  if (k === 'melee') return posGroup(x, y, posN(u.r, 6.2), '#e5484d', l || 'Melee');
  if (k === 'ranged') return posGroup(x, y, posN(u.r, 6.4), '#f0a14a', l || 'Ranged');
  if (k === 'healer' || k === 'H') return posGroup(x, y, posN(u.r, 5.2), '#46a758', l || 'Healers');
  if (k === 'raid') return posGroup(x, y, posN(u.r, 7), '#d7e4db', l || 'Raid');
  if (k === 'add') {
    const r = posN(u.r, 2.7);
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#7a4ad6" stroke="#e0d0ff" stroke-width=".35"/>` + posTxt(x, y + r + 3.2, l, { fs: 2.6, fill: '#d7c4ff' });
  }
  if (k === 'crystal') {
    const s = posN(u.r, 2.5);
    return `<polygon points="${x},${y - s * 1.2} ${x + s},${y} ${x},${y + s * 1.2} ${x - s},${y}" fill="#f0c24b" stroke="#fff3c4" stroke-width=".35"/>` + posTxt(x, y + s + 3.2, l, { fs: 2.5, fill: '#f0d58a' });
  }
  if (k === 'orb') {
    const r = posN(u.r, 2.2);
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#6b3ad6" fill-opacity=".85" stroke="#d7c4ff" stroke-width=".4"/>` + posTxt(x, y + r + 3.1, l, { fs: 2.5, fill: '#d7c4ff' });
  }
  if (k === 'cannon') {
    return `<rect x="${x - 3.4}" y="${y - 2.2}" width="6.8" height="4.4" rx=".6" fill="#8a9098" stroke="#e6eaee" stroke-width=".35"/>` + posTxt(x, y + 5.6, l || 'Cannon', { fs: 2.5, fill: '#d5dde4' });
  }
  const r = posN(u.r, 2.3);
  return `<rect x="${x - r}" y="${y - r}" width="${r * 2}" height="${r * 2}" rx=".5" fill="#2fb5a8" stroke="#c8fff8" stroke-width=".3"/>` + posTxt(x, y + r + 3.1, l, { fs: 2.5, fill: '#b7f3ec' });
}
function posArrow(a, uid) {
  const c = a.c || '#f0c24b', x = posN(a.x, 0), y = posN(a.y, 0), x2 = posN(a.x2, 0), y2 = posN(a.y2, 0);
  return `<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${posN(a.w, .7)}" marker-end="url(#pos-ah-${uid})"${a.dash ? ' stroke-dasharray="1.5 1.1"' : ''}/>` +
    posTxt((x + x2) / 2 + posN(a.lx, 0), (y + y2) / 2 + posN(a.ly, -1.5), a.l, { fs: 2.6, fill: c });
}
function posLegend(p) {
  const items = [], seen = new Set();
  const add = (key, html) => { if (!seen.has(key)) { seen.add(key); items.push(html); } };
  (p.units || []).forEach(u => {
    if (u.k === 'boss') add('boss', '<span><i class="pos-sw boss"></i>Boss</span>');
    else if (u.k === 'T1' || u.k === 'T2' || u.k === 'T') add('tank', '<span><i class="pos-sw tank"></i>Tank</span>');
    else if (u.k === 'melee') add('melee', '<span><i class="pos-sw melee"></i>Melee</span>');
    else if (u.k === 'ranged') add('ranged', '<span><i class="pos-sw ranged"></i>Ranged</span>');
    else if (u.k === 'healer' || u.k === 'H') add('healer', '<span><i class="pos-sw healer"></i>Healers</span>');
    else if (u.k === 'raid') add('raid', '<span><i class="pos-sw raid"></i>Raid</span>');
    else if (u.k === 'add') add('add', '<span><i class="pos-sw add"></i>Add</span>');
    else if (u.k === 'crystal') add('crystal', '<span><i class="pos-sw crystal"></i>Crystal / object</span>');
    else if (u.k === 'orb') add('orb', '<span><i class="pos-sw orb"></i>Orb</span>');
    else if (u.k === 'cannon') add('cannon', '<span><i class="pos-sw cannon"></i>Cannon</span>');
    else add('object', '<span><i class="pos-sw object"></i>Object</span>');
  });
  (p.zones || []).forEach(z => {
    if (z.k === 'spread') add('spread', '<span><i class="pos-sw spread"></i>Spread</span>');
    else if (z.k === 'stack') add('stack', '<span><i class="pos-sw stack"></i>Stack / soak</span>');
    else if (z.k === 'safe') add('safe', '<span><i class="pos-sw safe"></i>Safe ground</span>');
    else if (z.k === 'pool') add('pool', '<span><i class="pos-sw pool"></i>Pool</span>');
    else if (z.k === 'eclipse') add('eclipse', '<span><i class="pos-sw eclipse"></i>Eclipse</span>');
    else if (z.k === 'wave') add('wave', '<span><i class="pos-sw wave"></i>Wave</span>');
    else add('danger', '<span><i class="pos-sw danger"></i>Danger</span>');
  });
  const room = typeof p.room === 'string' ? {} : (p.room || {});
  const kinds = new Set((room.areas || []).map(a => a.k));
  if (kinds.has('venom')) add('venom', '<span><i class="pos-sw venom"></i>Venom</span>');
  if (kinds.has('water')) add('water', '<span><i class="pos-sw water"></i>Water</span>');
  if (kinds.has('void')) add('void', '<span><i class="pos-sw void"></i>Drop / void</span>');
  if (kinds.has('platform') || kinds.has('ledge')) add('platform', '<span><i class="pos-sw platform"></i>Platform</span>');
  if (kinds.has('bridge')) add('bridge', '<span><i class="pos-sw bridge"></i>Bridge</span>');
  if ((p.arrows || []).length) add('arrow', '<span><i class="pos-sw arrow"></i>Move</span>');
  (p.markers || []).forEach(m => add('mk-' + m.k, `<span><i class="pos-sw mark" style="background:${POS_MARK[m.k] || POS_MARK.star}"></i>${esc((m.k || 'star').replace(/^./, c => c.toUpperCase()))}</span>`));
  return items.join('');
}
function posSvg(p, uid) {
  uid = uid || 'a';
  posLabelQ = []; posObs = (p.units || []).map(posGroupCircle).filter(Boolean);
  const room = typeof p.room === 'string' ? { shape: p.room } : (p.room || {});
  if (room.label) posTxt(50, 5.2, room.label, { fs: 3, fill: '#9cb5a6', fw: 600 });
  const body = `${posRoom(Object.assign({}, room, { label: '' }))}
    ${(p.zones || []).map(z => posZone(z, uid)).join('')}
    ${(p.arrows || []).map(a => posArrow(a, uid)).join('')}
    ${(p.units || []).map(posUnit).join('')}
    ${(p.markers || []).map(posMarker).join('')}
    ${(p.labels || []).map(lb => posTxt(posN(lb.x, 50), posN(lb.y, 10), lb.l, { fs: lb.fs || 2.8, a: lb.a, fill: lb.fill || '#c5d7cb', fw: 600 })).join('')}`;
  const labels = posPlaceLabels(posLabelQ, posObs);
  posLabelQ = null; posObs = null;
  return `<svg class="pos-svg" viewBox="0 0 100 92" role="img" aria-label="${esc(p.title || 'Positioning')}">
    <defs><marker id="pos-ah-${uid}" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M0 0L6 3L0 6z" fill="#f0c24b"/></marker><marker id="pos-ah-wave-${uid}" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0 0L6 3L0 6z" fill="#3dcc5a"/></marker></defs>
    <rect x="0" y="0" width="100" height="92" fill="#0b120e"/>
    ${body}${labels}
  </svg>`;
}
function stratPosHtml(b, season) {
  const list = b.positions; if (!list || !list.length) return '';
  if (posBoss !== b.id) { posBoss = b.id; posBig = false; if (mechBig && mechBig.boss !== b.id) { mechBig = null; mechClip = -1; } }
  let i = posIdx[b.id] || 0; if (i >= list.length) i = 0; posIdx[b.id] = i;
  const p = list[i], ptr = !!(p.ptr || (season && season.id === 's3'));
  const untested = !!(p.untested || (b.ptr && b.ptr.tested === false));
  const tabs = list.map((d, n) => `<button type="button" class="pos-tab${n === i ? ' on' : ''}" data-pos="${n}">${esc(d.phase || d.title)}</button>`).join('');
  const flags = `${ptr ? '<span class="pos-flag ptr">PTR, may change</span>' : ''}${untested ? '<span class="pos-flag untested">untested</span>' : ''}${p.disagree ? '<span class="pos-flag disagree">sources disagree</span>' : ''}`;
  return `<div class="card strat-pos"><div class="card-head"><h2>Positioning</h2><span class="hint">our schematic, not to scale &middot; tap the diagram to enlarge</span></div>
    <div class="pos-flags">${flags}</div>
    ${list.length > 1 ? `<div class="pos-tabs">${tabs}</div>` : ''}
    <div class="pos-stage">
      <div class="pos-nav">${list.length > 1 ? `<button type="button" class="pos-step" data-posstep="-1" aria-label="Previous diagram">&#8249;</button>` : ''}<b>${esc(p.title || p.phase || 'Positioning')}</b>${list.length > 1 ? `<button type="button" class="pos-step" data-posstep="1" aria-label="Next diagram">&#8250;</button>` : ''}</div>
      <button type="button" class="pos-shot" data-posbig="1" aria-label="Enlarge diagram">${posSvg(p, 'card')}</button>
      <div class="pos-legend">${posLegend(p)}</div>
      ${p.note ? `<p class="pos-note">${abilLink(b, esc(p.note))}</p>` : ''}
      ${mechStrip(b)}
      ${p.disagree ? `<p class="pos-warn">${esc(p.disagree)}</p>` : ''}
      ${untested ? `<p class="pos-warn">Untested. Drawn only from the encounter journal. Live play can change every spot on this diagram.</p>` : ''}
    </div>
    ${posBig ? `<div class="pos-big" data-posclose="1"><div class="pos-big-in" data-poskeep="1"><button type="button" class="pos-x" data-posclose="1" aria-label="Close">&#10005;</button>${posSvg(p, 'big')}<p>${esc(p.title || '')}</p></div></div>` : ''}
    ${mechBig && mechBig.boss === b.id ? mechLightbox(b, mechBig.i) : ''}
  </div>`;
}
function mechOf(b) { return (b && b.mechanics) || []; }
function mechMatch(b, text) {
  const t = String(text || '').toLowerCase();
  return mechOf(b).map((m, i) => ({ m, i })).filter(x => t.includes(String(x.m.name || '').toLowerCase()));
}
function mechThumb(b, i, compact) {
  const m = mechOf(b)[i]; if (!m) return '';
  const iconName = m.icon || (m.spell && whCache[m.spell] && whCache[m.spell].i) || '';
  const icon = iconName ? `<img src="${abIcon(esc(iconName))}" alt="">` : '';
  return `<button type="button" class="mech-thumb${compact ? ' compact' : ''}" data-mech="${esc(b.id)}|${i}" aria-label="Open ${esc(m.name)}">${icon}${mechArt(m, compact ? 36 : 52)}<span>${esc(m.name)}</span></button>`;
}
function mechStrip(b) {
  const list = mechOf(b); if (!list.length) return '';
  if (list.some(m => m.spell && !m.icon)) whFill(list.map(m => ({ s: m.spell })));
  return `<div class="mech-strip"><b>Mechanic pictures</b><div class="mech-row">${list.map((m, i) => mechThumb(b, i)).join('')}</div></div>`;
}
function mechInline(b, text) {
  const hits = mechMatch(b, text); if (!hits.length) return '';
  return `<span class="mech-inline">${hits.map(x => mechThumb(b, x.i, true)).join('')}</span>`;
}
function mechArt(m, size) {
  const c = m.color || '#7dcc4a', kind = m.kind || 'circle';
  let g = `<rect x="1" y="1" width="62" height="62" rx="6" fill="#0b120e" stroke="#2a4a37"/>`;
  if (kind === 'wave') g += `<path d="M6 40 Q16 28 26 40 T46 40 T66 40" fill="none" stroke="${c}" stroke-width="3"/><path d="M6 50 Q16 38 26 50 T46 50 T66 50" fill="none" stroke="${c}" stroke-width="2" opacity=".7"/><path d="M48 18 l10 6 -10 6" fill="none" stroke="${c}" stroke-width="2"/>`;
  else if (kind === 'cone') g += `<path d="M32 50 L12 16 A28 28 0 0 1 52 16 Z" fill="${c}" opacity=".35" stroke="${c}" stroke-width="1.5"/><circle cx="32" cy="52" r="3" fill="#ff7a7a"/>`;
  else if (kind === 'soak') g += `<circle cx="32" cy="32" r="16" fill="none" stroke="${c}" stroke-width="2.4"/><circle cx="32" cy="32" r="4" fill="${c}"/><circle cx="24" cy="28" r="2.2" fill="#d7e4db"/><circle cx="40" cy="28" r="2.2" fill="#d7e4db"/><circle cx="32" cy="40" r="2.2" fill="#d7e4db"/>`;
  else if (kind === 'pool') g += `<ellipse cx="32" cy="36" rx="18" ry="12" fill="${c}" opacity=".45" stroke="${c}"/><ellipse cx="28" cy="32" rx="6" ry="3" fill="#fff" opacity=".2"/>`;
  else if (kind === 'beam') g += `<rect x="8" y="28" width="48" height="8" rx="2" fill="${c}" opacity=".8"/><path d="M50 24 l8 8 -8 8" fill="none" stroke="${c}" stroke-width="2"/>`;
  else if (kind === 'spread') g += `<circle cx="32" cy="32" r="18" fill="none" stroke="${c}" stroke-width="1.6" stroke-dasharray="3 2"/><circle cx="22" cy="28" r="2.4" fill="#d7e4db"/><circle cx="42" cy="36" r="2.4" fill="#d7e4db"/>`;
  else if (kind === 'stack') g += `<circle cx="32" cy="32" r="12" fill="none" stroke="${c}" stroke-width="2" stroke-dasharray="2 1.5"/><circle cx="29" cy="30" r="2.2" fill="#d7e4db"/><circle cx="35" cy="30" r="2.2" fill="#d7e4db"/><circle cx="32" cy="36" r="2.2" fill="#d7e4db"/>`;
  else if (kind === 'ring') g += `<circle cx="32" cy="32" r="8" fill="none" stroke="${c}" stroke-width="2"/><circle cx="32" cy="32" r="16" fill="none" stroke="${c}" stroke-width="1.6" opacity=".7"/><circle cx="32" cy="32" r="24" fill="none" stroke="${c}" stroke-width="1.2" opacity=".4"/>`;
  else g += `<circle cx="32" cy="32" r="14" fill="${c}" opacity=".28" stroke="${c}" stroke-width="2"/><path d="M22 22 l20 20 M42 22 l-20 20" stroke="${c}" stroke-width="1.6"/>`;
  return `<svg class="mech-art" viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">${g}</svg>`;
}
function mechClips(m) {
  const raw = !m ? [] : Array.isArray(m.clip) ? m.clip : (m.clip ? [m.clip] : []);
  return raw.filter(c => c && c.youtube);
}
function mechClipHtml(m) {
  const clips = mechClips(m); if (!clips.length) return '';
  return `<div class="mech-clips">${clips.map((c, n) => {
    const watch = `https://www.youtube.com/watch?v=${encodeURIComponent(c.youtube)}&t=${Number(c.start) || 0}`;
    const credit = c.credit ? `<a href="${esc(watch)}" target="_blank" rel="noopener">${esc(c.credit)}</a>` : '';
    const label = c.label || 'Watch it';
    if (mechClip !== n) return `<div class="mech-clip"><button type="button" class="mech-watch" data-mechclip="${n}">${esc(label)}</button>${credit}</div>`;
    const src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(c.youtube)}?start=${Number(c.start) || 0}&end=${Number(c.end) || 0}&autoplay=1`;
    return `<div class="mech-clip"><iframe class="mech-frame" src="${esc(src)}" title="${esc(m.name)} clip" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>${credit}</div>`;
  }).join('')}</div>`;
}
function mechLightbox(b, i) {
  const m = mechOf(b)[i]; if (!m) return '';
  const wh = m.spell ? `https://www.wowhead.com/spell=${m.spell}` : '';
  const iconName = m.icon || (m.spell && whCache[m.spell] && whCache[m.spell].i) || '';
  const icon = iconName ? `<img src="${abIcon(esc(iconName))}" alt="">` : '';
  const title = wh ? `<a href="${wh}" target="_blank" rel="noopener"${iconName ? ' data-wh-iconize-link="false"' : ''}>${icon}${esc(m.name)}</a>` : `${icon}${esc(m.name)}`;
  const pic = m.image ? `<img class="mech-shot" src="${esc(m.image)}" alt="${esc(m.name)}">` : mechArt(m, 220);
  const see = m.video ? `<a href="${esc(m.video)}" target="_blank" rel="noopener">See it${m.t ? ' at ' + esc(m.t) : ''}</a>` : '';
  return `<div class="pos-big mech-big" data-mechclose="1"><div class="pos-big-in mech-big-in" data-mechkeep="1">
    <button type="button" class="pos-x" data-mechclose="1" aria-label="Close">&#10005;</button>
    <div class="mech-big-art">${pic}</div>
    <p>${title}</p>
    <p class="mech-desc">${esc(m.desc || '')}</p>
    <p class="mech-links">${wh ? `<a href="${wh}" target="_blank" rel="noopener">Wowhead</a>` : ''}${see}</p>
    ${mechClipHtml(m)}
  </div></div>`;
}
/* ---------- Ground effects: every soak / dodge / line / pool / spread / stack the guide mentions ----------
   Built from the guide text: each sentence that names an ability is sorted by what it asks you to do. */
const GE_TYPES = [
  ['soak', 'Soak', '#f0c24b', /\b(soak|soaks|soaked|soakers?|step(ping)? on|collect|pick up|grab)\b/i],
  ['line', 'Line / frontal', '#e5484d', /\b(line|lines|beam|laser|frontal|cone|breath|charge|arrow)\b/i],
  ['pool', 'Pool / puddle', '#a26cf0', /\b(pool|pools|puddle|puddles|patch|patches|goo)\b/i],
  ['spread', 'Spread', '#3e8ef7', /\bspread\b/i],
  ['stack', 'Stack', '#46a758', /\b(pixel-)?stack(ed)?\b(?! of)/i],
  ['dodge', 'Dodge', '#f08a3c', /\b(dodge|avoid|swirls?|circles?|waves?|tornado(es)?|don't stand|stay out|step out|run out|move off|out of)\b/i]
];
const GE_GLYPH = {
  soak: '<circle cx="20" cy="20" r="15" fill="#f0c24b33" stroke="#f0c24b" stroke-width="1.5"/><circle cx="15" cy="17" r="2.2" fill="#fff"/><circle cx="24" cy="16" r="2.2" fill="#fff"/><circle cx="20" cy="24" r="2.2" fill="#fff"/><circle cx="13" cy="25" r="2.2" fill="#fff"/><circle cx="27" cy="24" r="2.2" fill="#fff"/>',
  line: '<circle cx="8" cy="20" r="5" fill="#6b1d1d" stroke="#ff6b6b"/><path d="M12 20 L37 9 L37 31 Z" fill="#e5484d44" stroke="#e5484d" stroke-width="1.2"/><circle cx="25" cy="34" r="2.4" fill="#46a758"/>',
  pool: '<ellipse cx="15" cy="16" rx="9" ry="6" fill="#a26cf066" stroke="#a26cf0"/><ellipse cx="27" cy="27" rx="8" ry="5.5" fill="#a26cf066" stroke="#a26cf0"/><circle cx="31" cy="11" r="2.4" fill="#46a758"/>',
  spread: '<circle cx="20" cy="20" r="2.4" fill="#3e8ef7"/><path d="M20 20 L7 8 M20 20 L33 8 M20 20 L7 32 M20 20 L33 32" stroke="#3e8ef7" stroke-width="1.4" stroke-dasharray="2 2"/><circle cx="7" cy="8" r="2.4" fill="#fff"/><circle cx="33" cy="8" r="2.4" fill="#fff"/><circle cx="7" cy="32" r="2.4" fill="#fff"/><circle cx="33" cy="32" r="2.4" fill="#fff"/>',
  stack: '<circle cx="20" cy="20" r="7" fill="#46a75844" stroke="#46a758"/><circle cx="18" cy="18" r="2" fill="#fff"/><circle cx="22" cy="18" r="2" fill="#fff"/><circle cx="20" cy="22" r="2" fill="#fff"/><path d="M5 5 L12 12 M35 5 L28 12 M5 35 L12 28 M35 35 L28 28" stroke="#46a758" stroke-width="1.4"/>',
  dodge: '<circle cx="18" cy="18" r="11" fill="#f08a3c33" stroke="#f08a3c" stroke-width="1.4" stroke-dasharray="3 2"/><path d="M14 14 L22 22 M22 14 L14 22" stroke="#e5484d" stroke-width="2"/><circle cx="33" cy="33" r="2.6" fill="#46a758"/><path d="M26 27 L31 31" stroke="#46a758" stroke-width="1.3"/>'
};
function groundOf(b) {
  const list = abilsOf(b); if (!list.length) return [];
  const lines = [];
  (b.phases || []).forEach(p => p.items.forEach(x => lines.push(x)));
  ['raid', 'tank', 'healer'].forEach(k => (b[k] || []).forEach(x => lines.push(x)));
  (b.cliff || []).forEach(x => lines.push(cliffParse(x).text));
  const sents = [];
  lines.forEach(l => { const hc = /^HC:\s*/.test(l); String(l).replace(/^HC:\s*/, '').split(/(?<=[.;!?])\s+|:\s+(?=[A-Z])/).forEach(t => t.trim() && sents.push({ t: t.trim(), hc })); });
  const out = [];
  list.forEach(a => {
    if (a.n.length < 4) return;
    const rx = new RegExp('(^|[^A-Za-z])' + a.n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![A-Za-z])', 'i');
    const hits = sents.filter(x => rx.test(x.t)); if (!hits.length) return;
    for (const [k, label, col, re] of GE_TYPES) { const h = hits.find(x => re.test(x.t)); if (h) { out.push({ a, k, label, col, do: h.t, hc: h.hc }); return; } }
  });
  return out.sort((x, y) => GE_TYPES.findIndex(t => t[0] === x.k) - GE_TYPES.findIndex(t => t[0] === y.k));
}
const GE_GROUP = { soak: 'Soaks', line: 'Lines & frontals', pool: 'Pools & puddles', spread: 'Spreads', stack: 'Stacks', dodge: 'Dodges' };
function groundHtml(b) {
  const g = groundOf(b); if (!g.length) return '';
  const tile = x => { const pic = abilPic(b, x.a.n);
    return `<div class="ge"><div class="ge-top"><span class="ge-type">${({ soak: 'Soak', line: 'Line', pool: 'Pool', spread: 'Spread', stack: 'Stack', dodge: 'Dodge' })[x.k]}</span>${x.hc ? HC_TAG : ''}</div>
      <div class="ge-name">${x.a.s ? `<a class="ab" href="https://www.wowhead.com/spell=${esc(x.a.s)}" target="_blank" rel="noopener"${x.a.i ? ' data-wh-iconize-link="false"' : ''} data-tip="${esc(abilTip(b, x.a))}">` : `<span class="ab" data-tip="${esc(abilTip(b, x.a))}">`}${x.a.i ? `<img src="${abIcon(esc(x.a.i))}" alt="">` : ''}${esc(x.a.n)}${x.a.s ? '</a>' : '</span>'}</div>
      <div class="ge-look">${pic ? `<img src="${esc(pic)}" alt="${esc(x.a.n)}" loading="lazy">` : `<svg viewBox="0 0 40 40">${GE_GLYPH[x.k]}</svg><span>${officerKey ? 'No screenshot yet' : 'Screenshot coming'}</span>`}</div>
      <p class="ge-do">${esc(x.do)}</p></div>`; };
  const groups = GE_TYPES.map(t => ({ t, items: g.filter(x => x.k === t[0]) })).filter(x => x.items.length);
  return `<div class="card ground"><div class="card-head"><h2>🎯 Ground effects</h2><span class="hint">every soak, dodge, line and pool in this guide &middot; hover the name for the in-game text${officerKey ? ' &middot; add screenshots in Strat Notes → Ability pictures' : ''}</span></div>
    <div class="ge-groups">${groups.map(({ t, items }) => `<div class="ge-group" style="--ge:${t[2]}"><div class="ge-gh"><svg viewBox="0 0 40 40">${GE_GLYPH[t[0]]}</svg><h3>${GE_GROUP[t[0]]}</h3><span class="ge-count">${items.length}</span></div>
      <div class="ge-grid">${items.map(tile).join('')}</div></div>`).join('')}</div></div>`;
}
function stratBossHtml(cur) {
  loadAbil(); glBoss = cur.b;
  const b = cur.b, notes = stratNotes(b.id), cl = stratCliff(b), art = stratArt(b);
  const list = (title, items, cls) => items && items.length ? `<div class="sg-sec ${cls || ''}"><h3>${title}</h3><ul>${items.map(gl).join('')}</ul></div>` : '';
  const df = b.diff, meta = STRATS.metas && STRATS.metas[cur.s.id];
  const diffHtml = df ? `<div class="diff-tiles">${[['normal', 'Normal', 'What\'s easier or missing'], ['heroic', 'Heroic', 'What Heroic adds: this guide'], ['mythic', 'Mythic', 'For reference only']].map(([k, l, h]) =>
    `<div class="diff-tile ${k}"><div class="dt-head"><b>${l}</b><span class="hint">${h}</span></div><ul>${(df[k] || []).map(x => `<li>${esc(x)}</li>`).join('') || '<li class="hint">No changes listed.</li>'}</ul></div>`).join('')}</div>` : '';
  const ach = b.ach ? `<div class="card ach-card"><div class="card-head"><h2>&#127942; Achievement: ${esc(b.ach.name)}</h2><span class="hint">${meta ? 'part of ' + esc(meta.name) : ''}</span></div>
      <p class="ach-req">${esc(b.ach.req)}</p>
      ${b.ach.pace ? `<div class="ach-pace ${esc(b.ach.pace.k)}"><span class="pace-chip">${({ burn: '🔥', hold: '✋', slow: '🐢', normal: '✅' })[b.ach.pace.k] || ''} ${esc(b.ach.pace.l)}</span><p><b>What to expect:</b> ${esc(b.ach.pace.t)}</p></div>` : ''}
      <div class="ach-pre"><h3>&#128230; Pre-encounter</h3>${(b.ach.pre || []).length ? `<ul>${b.ach.pre.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="hint">Nothing to grab or click before the pull.</p>'}</div>
      <h3>During the fight</h3><ol class="ach-how">${b.ach.how.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      ${b.ach.note ? `<p class="hint">&#9432; ${esc(b.ach.note)}</p>` : ''}
      ${meta ? `<p class="ach-meta">${esc(meta.name)}: ${esc(meta.note)} Reward: <b>${esc(meta.reward)}</b>.</p>` : ''}</div>` : '';
  const facts = [b.setup && ['Setup', b.setup], b.lust && ['Lust', b.lust], b.style && ['Fight', b.style], b.wing && ['Wing', b.wing]].filter(Boolean);
  const ptrUntested = b.ptr && b.ptr.tested === false;
  const abs = abilsOf(b);
  const ptrBoss = !!(b.ptr || seasonComingSoon(cur.s));
  const abilCard = abs.length ? `<div class="card"><div class="card-head"><h2>Boss abilities</h2><span class="hint">from the Adventure Guide &middot; hover for details${officerKey ? ' &middot; add pictures in Strat Notes' : ''}</span></div>
      <div class="ab-grid">${abs.map(a => { const inner = `${a.i ? `<img src="${abIcon(esc(a.i))}" alt="">` : ''}${esc(a.n)}${mechInline(b, a.n)}`; const tip = ` data-tip="${esc(abilTip(b, a))}"`; const cls = `ab chip${abilPic(b, a.n) ? ' has-pic' : ''}`; return a.s ? `<a class="${cls}" href="https://www.wowhead.com/spell=${esc(a.s)}" target="_blank" rel="noopener"${a.i ? ' data-wh-iconize-link="false"' : ''}${tip}>${inner}</a>` : `<span class="${cls}"${tip}>${inner}</span>`; }).join('')}</div></div>`
    : ptrBoss ? `<div class="card"><div class="card-head"><h2>Boss abilities</h2></div><p class="empty">Ability list arrives with the patch.</p></div>`
    : ABIL ? '' : `<div class="card"><p class="empty">Loading boss abilities…</p></div>`;
  return `<div class="sb-head${art ? ' has-art' : ''}"${art ? ` style="--art:url('${esc(art)}')"` : ''}>
      <div class="sb-title"><span class="hint">${esc(cur.s.name)} &middot; ${esc(cur.r.name)}</span><h2>${esc(b.name)} ${statusTag(b)}</h2>
        ${facts.length ? `<div class="sb-facts">${facts.map(([k, v]) => `<span><b>${k}</b> ${esc(v)}</span>`).join('')}</div>` : ''}</div>
    </div>
    ${ptrUntested ? `<div class="card st-ptr"><p><b>Not tested on the PTR.</b> ${esc(String((b.ptr && b.ptr.note) || 'Journal only, untested, may change.').replace(/^Not tested on the PTR\.\s*/i, ''))}</p></div>` : ''}
    <div class="sb-top">
      <div class="card cliff-card"><div class="card-head"><h2>&#9889; Before the pull</h2><span class="hint">${cl.custom ? 'officer version' : 'say these every pull'}</span></div>
        ${cl.hero ? `<div class="hero-line">${HERO_ICON}<div><b>Heroism / Bloodlust</b><span>${esc(cl.hero)}</span></div></div>` : ''}
        ${cl.lines.length ? `<ol class="cliff">${cl.lines.map(x => { const c = cliffParse(x), hc = /^HC:\s*/.test(c.text), text = hc ? c.text.replace(/^HC:\s*/, '') : c.text; return `<li>${hc ? HC_TAG : ''}<span class="cl-text">${abilLink(b, esc(text))}${mechInline(b, text)}</span>${cliffIcons(c.roles)}</li>`; }).join('')}</ol>` : '<p class="empty">No cliff notes yet.</p>'}
        ${officerKey ? `<a class="hint" data-tab="stratnotes" data-snboss="${esc(b.id)}" href="#stratnotes">Edit cliff notes</a>` : ''}</div>
      <div class="card notes-card"><div class="card-head"><h2>&#128221; Officer notes</h2><span class="hint">${notes.length ? notes.length + ' note' + (notes.length === 1 ? '' : 's') : 'our own strat'}</span></div>
        ${notes.length ? notes.map((n, i) => noteHtml(n, b, !!officerKey, i, notes.length)).join('') : '<p class="empty">No officer notes for this boss yet.</p>'}
        ${officerKey ? `<a class="toggle-btn sn-add" data-tab="stratnotes" data-snboss="${esc(b.id)}" href="#stratnotes">+ Add a note or picture</a>` : ''}</div>
    </div>
    ${stratPosHtml(b, cur.s)}
    ${diffHtml}
    ${stratMapHtml(b)}
    ${groundHtml(b)}
    ${b.summary ? `<div class="card"><div class="card-head"><h2>Overview</h2><span class="hint">Heroic guide &middot; ${HC_TAG} = Heroic addition</span></div><p class="lead">${esc(b.summary)}</p>
      ${(b.phases || []).map(p => `<div class="sg-phase"><h3>${esc(p.t)}</h3><ul>${p.items.map(gl).join('')}</ul></div>`).join('')}</div>` : ''}
    ${(b.tank || b.healer || b.raid) ? `<div class="sg-roles">
      ${list(`${roleIcon('Tank')} Tanks <span class="hint">cooldowns &amp; swaps</span>`, b.tank, 'tank')}
      ${list(`${roleIcon('Healer')} Healers <span class="hint">cooldowns &amp; dispels</span>`, b.healer, 'healer')}
      ${list(`${roleIcon('DPS')} Raid &amp; DPS <span class="hint">soaks, positioning, adds</span>`, b.raid, 'dps')}</div>` : ''}
    ${typeof cdRaidHtml === 'function' ? cdRaidHtml(b.name) : ''}
    ${b.wipes && b.wipes.length ? `<div class="card wipes"><div class="card-head"><h2>&#9888; What wipes us</h2></div><ul>${b.wipes.map(gl).join('')}</ul></div>` : ''}
    ${ach}
    ${abilCard}
    ${b.status !== 'ready' ? `<div class="card"><p class="empty">${b.status === 'draft' ? 'This guide is a short draft.' : 'The full guide for this boss isn\'t written yet.'} ${((b.links || []).length || (b.sources || []).length) ? 'In the meantime, the guides below cover it.' : ''}</p></div>` : ''}
    ${stratSourcesHtml(b)}`;
}

/* ---------- Export raid notes (APONOTES v1) for Raid Tools / Boss Timeline ----------
   Format: docs/raid-notes-export.md. Plain text, one record per line, '~' fields, no '|'. */
const SX_MAX = 249;   // each line stays under 250 characters
let sxOpen = false, sxHeroic = true, sxRoles = true, sxOfficer = true, sxCopied = false;
const sxSafe = s => {
  const raw = String(s ?? '');
  let t = raw;
  if (/<[a-z/!]/i.test(raw)) { const d = document.createElement('div'); d.innerHTML = raw; t = d.textContent || ''; }
  return t.replace(/\|/g, '/').replace(/~/g, '-').replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim();
};
const sxHc = line => { const s = String(line || ''), hc = /^HC:\s*/.test(s); return { hc, text: hc ? s.replace(/^HC:\s*/, '') : s }; };
const sxCliffRole = roles => {
  const r = String(roles || '').toUpperCase();
  if (!r || r === 'THD' || r.length > 1) return 'all';
  return r === 'T' ? 'tank' : r === 'H' ? 'healer' : r === 'D' ? 'dps' : 'all';
};
function sxPushL(lines, bossId, kind, role, hc, text) {
  const body = sxSafe(text); if (!body) return;
  const prefix = `L~${sxSafe(bossId)}~${kind}~${role}~${hc ? 1 : 0}~`;
  const budget = Math.max(8, SX_MAX - prefix.length);
  let rest = body;
  while (rest.length) {
    if (rest.length <= budget) { lines.push(prefix + rest); break; }
    let cut = rest.lastIndexOf(' ', budget);
    if (cut < Math.floor(budget * 0.4)) cut = budget;
    lines.push(prefix + rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
}
function sxGuideLine(lines, bossId, kind, role, raw, opt) {
  const { hc, text } = sxHc(raw);
  if (hc && !opt.heroic) return;
  sxPushL(lines, bossId, kind, role, hc, text);
}
function raidNotesExport(season, raid, opt) {
  opt = opt || {};
  const heroic = opt.heroic !== false, roles = opt.roles !== false;
  const officer = !!(opt.officer && typeof officerKey !== 'undefined' && officerKey);
  const date = opt.date || new Date().toISOString().slice(0, 10);
  const lines = [`APONOTES~1~${sxSafe(season.id)}~${sxSafe(raid.id)}~${sxSafe(raid.name)}~${date}`];
  (raid.bosses || []).forEach((b, i) => {
    const order = i + 1, id = b.id;
    lines.push(`BOSS~${sxSafe(id)}~${order}~${sxSafe(b.name)}`);
    const cl = stratCliff(b);
    cl.lines.forEach(raw => {
      const parsed = cliffParse(raw), { hc, text } = sxHc(parsed.text);
      if (hc && !heroic) return;
      sxPushL(lines, id, 'cliff', sxCliffRole(parsed.roles), hc, text);
    });
    if (cl.hero) sxPushL(lines, id, 'lust', 'all', 0, cl.hero);
    if (roles) {
      (b.tank || []).forEach(x => sxGuideLine(lines, id, 'role', 'tank', x, { heroic }));
      (b.healer || []).forEach(x => sxGuideLine(lines, id, 'role', 'healer', x, { heroic }));
      (b.raid || []).forEach(x => sxGuideLine(lines, id, 'role', 'dps', x, { heroic }));
    }
    (b.wipes || []).forEach(x => sxGuideLine(lines, id, 'wipe', 'all', x, { heroic }));
    if (officer) stratNotes(id).forEach(n => { if (n && n.text) sxPushL(lines, id, 'officer', 'all', 0, n.text); });
  });
  lines.push(`END~${lines.length + 1}`);
  return lines.join('\n');
}
function sxCurrentRaid() {
  if (!STRATS) return null;
  const season = STRATS.seasons.find(s => s.id === stratSeason), raid = season && season.raids.find(r => r.id === stratRaid);
  return season && raid ? { season, raid } : null;
}
function sxExportText() {
  const cur = sxCurrentRaid(); if (!cur) return '';
  return raidNotesExport(cur.season, cur.raid, { heroic: sxHeroic, roles: sxRoles, officer: sxOfficer && !!officerKey });
}
function sxPanelHtml() {
  if (!sxOpen) return '';
  const cur = sxCurrentRaid(); if (!cur) return '';
  const text = sxExportText();
  const off = typeof officerKey !== 'undefined' && officerKey;
  return `<div class="card st-export" id="st-export">
    <div class="card-head"><h2>Export raid notes</h2><span class="hint">${esc(cur.raid.name)} &middot; paste into Raid Tools or Boss Timeline</span></div>
    <p class="lead">Every boss in this raid, in pull order: cliff notes, Hero call, role points and wipe lines. The text is safe for a WoW edit box.</p>
    <div class="st-export-opts">
      ${off ? `<label><input type="checkbox" data-sxopt="officer"${sxOfficer ? ' checked' : ''}> Include officer notes</label>` : ''}
      <label><input type="checkbox" data-sxopt="heroic"${sxHeroic ? ' checked' : ''}> Include Heroic lines</label>
      <label><input type="checkbox" data-sxopt="roles"${sxRoles ? ' checked' : ''}> Include role notes</label>
    </div>
    <textarea id="st-export-text" class="st-export-text" readonly spellcheck="false" rows="14">${esc(text)}</textarea>
    <div class="st-export-bar">
      <button type="button" class="toggle-btn" data-sxcopy="1">${sxCopied ? 'Copied' : 'Copy'}</button>
      <button type="button" class="toggle-btn" data-sxclose="1">Close</button>
      <span class="hint">${text.split('\n').length} lines</span>
    </div>
  </div>`;
}
function sxCopy() {
  const ta = document.getElementById('st-export-text'), text = ta ? ta.value : sxExportText();
  const done = () => { sxCopied = true; stratsRender(); setTimeout(() => { sxCopied = false; const b = document.querySelector('[data-sxcopy]'); if (b) b.textContent = 'Copy'; }, 1500); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done).catch(() => { if (ta) { ta.focus(); ta.select(); } try { document.execCommand('copy'); done(); } catch (e) { prompt('Copy this (Ctrl+C):', text); } });
  else { if (ta) { ta.focus(); ta.select(); } try { document.execCommand('copy'); done(); } catch (e) { prompt('Copy this (Ctrl+C):', text); } }
}

function stratsRender() {
  const el = document.getElementById('strats-body'); if (!el) return;
  if (!STRATS) { el.innerHTML = `<div class="card"><p class="empty">${stratErr ? 'Could not load the guides: ' + esc(stratErr) : 'Loading guides…'}</p></div>`; return; }
  const cur = stratCurrent(), season = STRATS.seasons.find(s => s.id === stratSeason), raid = season.raids.find(r => r.id === stratRaid);
  const notesN = id => stratNotes(id).length;
  el.innerHTML = `<div class="st-nav">
      <div class="st-row">${STRATS.seasons.map(s => `<a class="st-chip big${s.id === stratSeason ? ' on' : ''}${seasonComingSoon(s) ? ' soon' : ''}" data-stseason="${s.id}">${esc(s.name)}${seasonComingSoon(s) ? ' <span class="soon-lbl">Coming Soon</span>' : ''}</a>`).join('')}</div>
      ${comingSoonHtml(season)}
      <div class="st-row">${season.raids.map(r => `<a class="st-chip${r.id === stratRaid ? ' on' : ''}" data-straid="${r.id}">${esc(r.name)} <span class="n">${r.bosses.length}</span></a>`).join('')}<button type="button" class="st-chip st-export-btn${sxOpen ? ' on' : ''}" data-sxopen="1">${sxOpen ? 'Hide export' : 'Export raid notes'}</button></div>
    </div>
    ${sxPanelHtml()}
    <div class="st-bosses">${raid.bosses.map((b, i) => { const art = stratArt(b);
      return `<a class="st-boss${b.id === stratPick ? ' on' : ''}${art ? ' has-art' : ''}" data-stboss="${b.id}"${art ? ` style="--art:url('${esc(art)}')"` : ''}>
        <span class="num">${i + 1}</span><span class="nm">${esc(b.name)}</span>${b.status !== 'ready' ? '<span class="dot" title="Guide coming"></span>' : ''}${notesN(b.id) ? `<span class="nn" title="Officer notes">&#128221; ${notesN(b.id)}</span>` : ''}</a>`; }).join('')}</div>
    ${stratBossHtml(cur)}`;
  if (typeof tidyHeads === 'function') tidyHeads();
  if (window.$WowheadPower && typeof $WowheadPower.refreshLinks === 'function') $WowheadPower.refreshLinks();
}

/* ---------------- Officer tab: Strat Notes ---------------- */
function snBoss() { const all = stratAll(); return stratFind(snPick) || stratFind(stratPick) || all[0]; }
function stratNotesTabRender() {
  const el = document.getElementById('sn-body'); if (!el) return;
  if (!STRATS) { el.innerHTML = '<div class="card"><p class="empty">Loading guides…</p></div>'; return; }
  const cur = snBoss(); if (!cur) return;
  snPick = cur.b.id;
  const season = cur.s, raid = cur.r, b = cur.b, notes = stratNotes(b.id), cl = stratCliff(b);
  const editing = snEdit && notes.find(n => n.id === snEdit);
  const opt = (v, l, on) => `<option value="${esc(v)}"${on ? ' selected' : ''}>${esc(l)}</option>`;
  el.innerHTML = `<div class="card"><div class="card-head"><h2>Strat notes</h2><span class="hint">notes and pictures show at the top of the boss's page &middot; Saved on the sheet's Strat Notes tab</span></div>
    <div class="sn-pick">
      <label>Season<select data-snsel="season">${STRATS.seasons.map(s => opt(s.id, s.name, s.id === season.id)).join('')}</select></label>
      <label>Raid<select data-snsel="raid">${season.raids.map(r => opt(r.id, r.name, r.id === raid.id)).join('')}</select></label>
      <label>Boss<select data-snsel="boss">${raid.bosses.map(x => opt(x.id, x.name + (stratNotes(x.id).length ? ` (${stratNotes(x.id).length})` : ''), x.id === b.id)).join('')}</select></label>
      <a class="hint" data-tab="strats" data-stboss="${esc(b.id)}" href="#strats/${esc(b.id)}">Open ${esc(b.name)}'s page &rarr;</a>
    </div>
    ${snMsg ? `<p class="msg-line" style="margin:10px 0 0">${esc(snMsg)}</p>` : ''}</div>
    <div class="sn-grid">
      <div class="card"><div class="card-head"><h2>${editing ? 'Edit note' : 'Add a note'}</h2>${editing ? '<a class="hint" data-sncancel="1">cancel</a>' : ''}</div>
        <form id="sn-form" class="req-form sn-form">
          <label class="wide">Note<textarea name="text" rows="6" placeholder="Our strat for this boss: assignments, positions, cooldown plan… Paste a picture here too (Ctrl+V).">${editing ? esc(editing.text) : ''}</textarea></label>
          <div class="sn-drop wide" id="sn-drop">${snImg ? `<img src="${snImg}" alt=""><button type="button" data-snclear="1">Remove picture</button>`
            : editing && editing.img ? `<img src="${esc(editing.img)}" alt=""><span class="hint">Current picture. Choose a new one to replace it.</span>` : '<span>Drop a picture here, paste it, or</span>'}
            <label class="toggle-btn">Choose picture<input type="file" accept="image/*" id="sn-file" style="display:none"></label></div>
          <label class="wide">or a picture link <span class="hint">(https://…)</span><input name="imageUrl" placeholder="https://"></label>
          <div class="wide"><button type="submit" class="toggle-btn"${snBusy ? ' disabled' : ''}>${snBusy ? 'Saving…' : editing ? 'Save changes' : 'Add note'}</button></div>
        </form></div>
      <div class="card"><div class="card-head"><h2>&#9889; Cliff notes</h2><span class="hint">${cl.custom ? 'officer version' : 'website default'}</span></div>
        <p class="hint" style="margin:0 0 8px">5 short lines to say before every pull: catchy, and the things that wipe us if we forget them. Tick the roles each one is for.</p>
        <form id="cliff-form" class="cliff-form">${[0, 1, 2, 3, 4].map(i => { const c = cliffParse(cl.lines[i]), r = c.text ? (c.roles || 'THD') : 'THD';
          return `<div class="cl-row"><b>${i + 1}</b><input name="l${i}" maxlength="120" value="${esc(c.text)}"><span class="cl-pick">${CLIFF_ROLES.map(x => `<label title="${x[2]}"><input type="checkbox" name="r${i}${x[0]}"${r.includes(x[0]) ? ' checked' : ''}>${roleIcon(x[1])}</label>`).join('')}</span></div>`; }).join('')}
          <div class="cl-row hero-edit">${HERO_ICON}<input name="hero" maxlength="120" placeholder="When to pop Hero, e.g. On pull, or Phase 3 start (~40%)" value="${esc(cl.hero)}"></div>
          <div><button type="submit" class="toggle-btn">Save cliff notes</button>${cl.custom ? ' <button type="button" class="toggle-btn" data-cliffreset="1">Back to default</button>' : ''}</div></form></div>
    </div>
    ${abilPicCard(b)}
    <div class="card"><div class="card-head"><h2>${esc(b.name)}: notes on the page</h2><span class="hint">${notes.length}</span></div>
      ${notes.length ? notes.map((n, i) => noteHtml(n, b, true, i, notes.length)).join('') : '<p class="empty">None yet.</p>'}</div>`;
}

function abilPicCard(b) {
  loadAbil();
  const list = abilsOf(b), pics = ((STATE && STATE.strat && STATE.strat.pics) || {})[b.id] || {};
  if (!list.length) return `<div class="card"><div class="card-head"><h2>Ability pictures</h2></div><p class="empty">${ABIL ? 'No Adventure Guide abilities loaded for this boss yet (Apotheosis → Load boss abilities now).' : 'Loading abilities…'}</p></div>`;
  if (!apPick || !list.some(a => a.n === apPick)) apPick = (groundOf(b)[0] || { a: list[0] }).a.n;
  const cur = pics[apPick];
  return `<div class="card"><div class="card-head"><h2>Ability pictures</h2><span class="hint">what it looks like in game &middot; shows in the hover tooltip</span></div>
    <form id="ap-form" class="ap-form">
      <label>Ability<select data-appick="1">${(() => { const ge = groundOf(b), gn = new Set(ge.map(x => x.a.n)), opt = (a, extra) => `<option value="${esc(a.n)}"${a.n === apPick ? ' selected' : ''}>${esc(a.n)}${extra || ''}${pics[a.n] ? ' ✓' : ''}</option>`;
        return (ge.length ? `<optgroup label="Ground effects">${ge.map(x => opt(x.a, ' (' + x.label.toLowerCase() + ')')).join('')}</optgroup>` : '') + `<optgroup label="All abilities">${list.filter(a => !gn.has(a.n)).map(a => opt(a)).join('')}</optgroup>`; })()}</select></label>
      <div class="sn-drop" id="ap-drop">${apImg ? `<img src="${apImg}" alt=""><button type="button" data-apclear="1">Remove</button>` : cur ? `<img src="${esc(cur)}" alt=""><span class="hint">Current picture</span>` : '<span>Drop or paste a screenshot, or</span>'}
        <label class="toggle-btn">Choose picture<input type="file" accept="image/*" id="ap-file" style="display:none"></label></div>
      <label>or a picture link<input name="imageUrl" placeholder="https://"></label>
      <div><button type="submit" class="toggle-btn">Save picture</button>${cur ? ' <button type="button" class="toggle-btn" data-apdel="1">Remove picture</button>' : ''}</div>
    </form>
    ${Object.keys(pics).length ? `<p class="hint" style="margin:8px 0 0">With pictures: ${Object.keys(pics).map(esc).join(', ')}</p>` : ''}</div>`;
}
/* Shrink pictures before upload (max 1600 px wide) */
function snReadImage(file, target) {
  if (!file || !/^image\//.test(file.type)) return;
  const r = new FileReader();
  r.onload = () => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 1600 / img.width), c = document.createElement('canvas');
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      const out = file.type === 'image/png' && file.size < 900000 && scale === 1 ? r.result : c.toDataURL('image/jpeg', 0.86);
      if (target === 'ap') apImg = out; else snImg = out;
      stratNotesTabRender();
    };
    img.src = r.result;
  };
  r.readAsDataURL(file);
}
async function snPost(body, okMsg) {
  snBusy = true; snMsg = 'Saving…'; stratNotesTabRender();
  try { const m = await officerPost(body); snMsg = '✓ ' + (okMsg || m); await load(); }
  catch (e) { snMsg = 'Not saved: ' + e.message; }
  snBusy = false; render();
}

document.addEventListener('click', e => {
  const t = e.target;
  const posTab = t.closest('[data-pos]'); if (posTab) { e.preventDefault(); posIdx[stratPick] = Number(posTab.dataset.pos) || 0; posBig = false; stratsRender(); return; }
  const posStep = t.closest('[data-posstep]'); if (posStep) { e.preventDefault(); const list = (stratFind(stratPick) || {}).b && stratFind(stratPick).b.positions || []; const n = list.length || 1; posIdx[stratPick] = ((posIdx[stratPick] || 0) + Number(posStep.dataset.posstep) + n) % n; posBig = false; stratsRender(); return; }
  if (t.closest('[data-posbig]')) { e.preventDefault(); posBig = true; stratsRender(); return; }
  if (t.closest('[data-posclose]') && !t.closest('[data-poskeep]')) { e.preventDefault(); posBig = false; stratsRender(); return; }
  if (t.closest('.pos-x') && !t.closest('[data-mechclose]')) { e.preventDefault(); posBig = false; stratsRender(); return; }
  const mech = t.closest('[data-mech]'); if (mech) { e.preventDefault(); e.stopPropagation(); const [id, n] = mech.dataset.mech.split('|'); mechBig = { boss: id, i: Number(n) || 0 }; mechClip = -1; stratsRender(); return; }
  const clipBtn = t.closest('[data-mechclip]'); if (clipBtn) { e.preventDefault(); e.stopPropagation(); mechClip = Number(clipBtn.dataset.mechclip) || 0; stratsRender(); return; }
  if (t.closest('[data-mechclose]') && !t.closest('[data-mechkeep]')) { e.preventDefault(); mechBig = null; mechClip = -1; stratsRender(); return; }
  if (t.closest('[data-mechclose]') && t.closest('.pos-x')) { e.preventDefault(); mechBig = null; mechClip = -1; stratsRender(); return; }
  const s = t.closest('[data-stseason]'); if (s) { e.preventDefault(); stratSeason = s.dataset.stseason; stratRaid = ''; stratPick = ''; stratCurrent(); history.replaceState(null, '', '#strats/' + stratPick); stratsRender(); return; }
  const r = t.closest('[data-straid]'); if (r) { e.preventDefault(); stratRaid = r.dataset.straid; stratPick = ''; stratCurrent(); history.replaceState(null, '', '#strats/' + stratPick); stratsRender(); return; }
  if (t.closest('[data-sxopen]')) { e.preventDefault(); sxOpen = !sxOpen; sxCopied = false; stratsRender(); return; }
  if (t.closest('[data-sxclose]')) { e.preventDefault(); sxOpen = false; sxCopied = false; stratsRender(); return; }
  if (t.closest('[data-sxcopy]')) { e.preventDefault(); sxCopy(); return; }
  const bo = t.closest('[data-stboss]');
  if (bo) { e.preventDefault(); stratPick = bo.dataset.stboss; stratRaid = ''; stratSeason = ''; stratCurrent(); if (bo.dataset.tab) { tab = 'strats'; render(); } history.replaceState(null, '', '#strats/' + stratPick); stratsRender(); window.scrollTo({ top: document.getElementById('tab-strats').offsetTop - 10, behavior: 'smooth' }); e.stopImmediatePropagation(); return; }
  const sb = t.closest('[data-snboss]'); if (sb) { snPick = sb.dataset.snboss; snEdit = ''; snImg = null; snMsg = ''; }   // the tab switch itself is handled by app.js
  const dl = t.closest('[data-sndel]'); if (dl) { if (confirm('Remove this note?')) snPost({ action: 'stratDelete', id: dl.dataset.sndel }); return; }
  const mv = t.closest('[data-snmove]'); if (mv) { const [id, d] = mv.dataset.snmove.split('|'); snPost({ action: 'stratMove', id, dir: Number(d) }, 'Moved'); return; }
  const ed = t.closest('[data-snedit]'); if (ed) { e.preventDefault(); const [id, boss] = ed.dataset.snedit.split('|'); snPick = boss; snEdit = id; snImg = null; snMsg = ''; tab = 'stratnotes'; history.replaceState(null, '', '#stratnotes'); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  if (t.closest('[data-sncancel]')) { snEdit = ''; snImg = null; stratNotesTabRender(); return; }
  if (t.closest('[data-snclear]')) { snImg = null; stratNotesTabRender(); return; }
  if (t.closest('[data-apclear]')) { apImg = null; stratNotesTabRender(); return; }
  if (t.closest('[data-apdel]')) { if (confirm('Remove the picture for ' + apPick + '?')) snPost({ action: 'stratAbilPic', boss: snPick, abil: apPick, imageUrl: '' }); return; }
  if (t.closest('[data-cliffreset]')) { if (confirm('Go back to the website\'s cliff notes for this boss?')) snPost({ action: 'stratCliff', boss: snPick, lines: [] }); return; }
}, true);

document.addEventListener('change', e => {
  const sel = e.target.dataset && e.target.dataset.snsel;
  if (sel) {
    const all = stratAll(), v = e.target.value;
    const hit = sel === 'season' ? all.find(x => x.s.id === v) : sel === 'raid' ? all.find(x => x.r.id === v) : stratFind(v);
    if (hit) snPick = hit.b.id;
    snEdit = ''; snImg = null; snMsg = ''; stratNotesTabRender(); return;
  }
  if (e.target.id === 'sn-file') snReadImage(e.target.files[0]);
  if (e.target.id === 'ap-file') snReadImage(e.target.files[0], 'ap');
  if (e.target.dataset && e.target.dataset.appick) { apPick = e.target.value; apImg = null; stratNotesTabRender(); }
  const sx = e.target.dataset && e.target.dataset.sxopt;
  if (sx) {
    if (sx === 'heroic') sxHeroic = e.target.checked;
    if (sx === 'roles') sxRoles = e.target.checked;
    if (sx === 'officer') sxOfficer = e.target.checked;
    sxCopied = false; stratsRender();
  }
});
document.addEventListener('paste', e => {
  if (tab !== 'stratnotes') return;
  const f = [...(e.clipboardData && e.clipboardData.files || [])].find(x => /^image\//.test(x.type));
  if (f) { e.preventDefault(); snReadImage(f, document.activeElement && document.activeElement.closest && document.activeElement.closest('#ap-form') ? 'ap' : ''); }
});
// an enlarged diagram or mechanic picture: Escape closes it, and so does going to another tab
const posShut = () => { if (!posBig && !mechBig) return; posBig = false; mechBig = null; mechClip = -1; stratsRender(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape') posShut(); });
window.addEventListener('hashchange', posShut);
document.addEventListener('dragover', e => { if (e.target.closest && e.target.closest('#sn-drop, #ap-drop')) e.preventDefault(); });
document.addEventListener('drop', e => { const z = e.target.closest && e.target.closest('#sn-drop, #ap-drop'); if (!z) return; e.preventDefault(); snReadImage(e.dataTransfer.files[0], z.id === 'ap-drop' ? 'ap' : ''); });
document.addEventListener('submit', e => {
  if (e.target.id === 'sn-form') {
    e.preventDefault(); if (snBusy) return;
    const f = new FormData(e.target), body = { action: 'stratNote', boss: snPick, text: String(f.get('text') || ''), imageUrl: String(f.get('imageUrl') || '') };
    if (snImg) body.image = snImg;
    if (snEdit) body.id = snEdit;
    snPost(body).then(() => { if (!/^Not saved/.test(snMsg)) { snEdit = ''; snImg = null; render(); } });
  }
  if (e.target.id === 'ap-form') {
    e.preventDefault();
    const f = new FormData(e.target), body = { action: 'stratAbilPic', boss: snPick, abil: apPick, imageUrl: String(f.get('imageUrl') || '') };
    if (apImg) body.image = apImg;
    if (!apImg && !body.imageUrl) { snMsg = 'Choose a picture first.'; stratNotesTabRender(); return; }
    snPost(body).then(() => { if (!/^Not saved/.test(snMsg)) { apImg = null; render(); } });
  }
  if (e.target.id === 'cliff-form') {
    e.preventDefault();
    const f = new FormData(e.target);
    snPost({ action: 'stratCliff', boss: snPick, lines: [0, 1, 2, 3, 4].map(i => { const t = String(f.get('l' + i) || '').trim(), r = CLIFF_ROLES.filter(x => f.get('r' + i + x[0])).map(x => x[0]).join('');
      return t ? (r ? '[' + r + '] ' : '') + t : ''; }).concat([String(f.get('hero') || '').trim()]) });
  }
}, true);
