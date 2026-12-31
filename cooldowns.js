/* Raid > Informational > Cooldowns: pre-planning big DPS cooldowns per fight. For each boss, every raider's spec gets a
   timeline of when the top Heroic players of that spec use their major damage cooldowns (Army of the Dead, Dark
   Transformation, ...), with the boss phases shaded behind it. Data: STATE.cooldowns from Lorrgs.io (Heroic only),
   = { fetched, left, bosses: [{ name, slug, raid, i }], spells: { spec: { id: [name, icon, cd, dur] } },
       fights: { 'spec|boss': { n, dur, ph: [[sec, phaseId]], cds: { id: [[sec, phaseId, %logs, %fight]] } } } } */
let cdBoss = store('apoCdBoss', '');
const cdSpecSlug = (cls, spec) => String(cls || '').toLowerCase().replace(/[^a-z0-9]/g, '') + '-' + String(spec || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const cdT = s => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
/* Phase names: whole numbers are phases (P1, P2), anything in between is an intermission */
const cdPhShort = n => { const m = String(n).match(/^(P\d+|Intermission(?:\s*\d+)?)/i); return m ? m[1] : n; };
let cdNames = null;   // Warcraft Logs phase names for the boss being drawn: { id: [name, isIntermission] }
const cdShortPh = n => String(n).replace(/^Stage\s+(One|Two|Three|Four|Five|\d+)\b:?\s*/i, (m, x) => 'P' + ({ one: 1, two: 2, three: 3, four: 4, five: 5 }[String(x).toLowerCase()] || x) + ' ').trim();
function cdPhaseName(id, ph) {
  if (cdNames && cdNames[id]) { const n = cdShortPh(cdNames[id][0]);
    return /^(P\d+|Intermission)/i.test(n) ? n : (cdNames[id][1] ? 'Intermission: ' : 'P' + id + ' ') + n; }
  if (Number.isInteger(id)) return 'P' + id;
  const ints = (ph || []).map(x => x[1]).filter(x => !Number.isInteger(x));
  const k = ints.indexOf(id);
  return 'Intermission' + (ints.length > 1 && k >= 0 ? ' ' + (k + 1) : '');
}
const CD_PH_COL = ['rgba(79,191,127,.10)', 'rgba(92,140,230,.12)', 'rgba(200,120,220,.12)', 'rgba(230,180,80,.12)', 'rgba(230,100,90,.12)'];
const cdIcon = (sp, cls) => `<img class="cd-ic ${cls || ''}" src="https://wow.zamimg.com/images/wow/icons/medium/${esc(sp[1])}" alt="" onerror="this.style.visibility='hidden'">`;

/* Which raiders play which spec (the spec they logged most on the latest kills) */
function cdRaiders() {
  const by = {};
  const HEAL = /^(restoration|holy|discipline|mistweaver|preservation)$/i;
  const add = (p, name, cls, spec, role) => { if (!cls || !spec) return; const s = cdSpecSlug(cls, spec);
    const r = by[s] = by[s] || { slug: s, cls, spec, role, who: [] }; if (!r.who.some(w => w.p === p)) r.who.push({ p, name, cls }); };
  (typeof raidPlayers === 'function' ? raidPlayers() : []).forEach(p => {
    const m = p.main || {};   // their main spec from the roster, plus the spec they logged on the latest kills if different
    add(p, m.name, m.cls, m.spec, HEAL.test(String(m.spec).replace(/\s/g, '')) ? 'healers' : m.role === 'TANK' ? 'tanks' : 'dps');
    (p.alts || []).forEach(a => add(p, a.name, a.cls, a.spec, HEAL.test(String(a.spec).replace(/\s/g, '')) ? 'healers' : a.role === 'TANK' ? 'tanks' : 'dps'));   // secondary mains
    if (typeof rotPlayer === 'function') toonsOfP(p).forEach(t => { const x = rotPlayer(p, t); if (x && x.entries.length) add(p, x.name, x.cls, x.spec, x.role); });
  });
  return by;
}

function cdBar(f, dur, ph, sp, want) {
  want = want || (k => k !== 'r');
  const W = v => Math.max(0, Math.min(100, v / dur * 100));
  const bands = (ph || []).map((x, i) => { const end = (ph[i + 1] || [dur])[0];
    return `<span class="cd-band" style="left:${W(x[0])}%;width:${W(end) - W(x[0])}%;background:${CD_PH_COL[i % CD_PH_COL.length]}"></span>`; }).join('');
  const marks = Object.keys(f.cds).filter(id => want((sp[id] || [])[4])).map(id => (f.cds[id] || []).map((u, i) => { const s = sp[id] || ['Spell ' + id, '']; const w = s[3] ? Math.max(1.2, s[3] / dur * 100) : 1.2;
    return `<span class="cd-mark" style="left:${W(u[0])}%" data-tip="${esc(`${s[0]} #${i + 1}: ${cdT(u[0])} (${cdPhaseName(u[1], ph)}, ${u[3]}% into the fight) · ${u[2]}% of top logs`)}"><span class="cd-dur" style="width:${w}cqw"></span>${cdIcon(s)}</span>`; }).join('')).join('');
  return `<div class="cd-bar">${bands}${marks}</div>`;
}

function cdRow(r, f, dur, ph, sp) {
  const ids = Object.keys(f.cds).filter(id => (sp[id] || [])[4] !== 'r').sort((a, b) => ((sp[b] || [])[2] || 0) - ((sp[a] || [])[2] || 0));
  const list = ids.map(id => { const s = sp[id] || ['Spell ' + id, ''];
    return `<div class="cd-line">${cdIcon(s)}<b>${esc(s[0])}</b>${s[2] ? `<small>${Math.round(s[2] / 60 * 10) / 10 >= 1 ? (s[2] / 60) + ' min' : s[2] + 's'} cd</small>` : ''}
      <span class="cd-uses">${f.cds[id].map(u => `<span class="cd-use" data-tip="${esc(cdPhaseName(u[1], ph) + ' · ' + u[2] + '% of the top logs used it this many times')}">${cdT(u[0])} <em>${esc(cdPhShort(cdPhaseName(u[1], ph)))}</em></span>`).join('')}</span></div>`; }).join('');
  return `<div class="cd-row" style="--accent:${accentFor(r.cls)}">
    <div class="cd-who">${classIcon(r.cls)}<div><b style="color:${classHex(r.cls)}">${esc(r.spec)} ${esc(r.cls)}</b></div><span class="hint">${f.n} logs</span></div>
    ${cdBar(f, dur, ph, sp)}
    <div class="cd-list">${list || '<p class="hint">No big cooldowns used by most top players.</p>'}</div></div>`;
}

function cooldownsRender() {
  const el = document.getElementById('cd-body'); if (!el) return;
  const C = STATE.cooldowns;
  const intro = `<div class="card"><div class="card-head"><h2>Cooldowns</h2><span class="hint">${C && C.fetched ? 'updated ' + new Date(C.fetched).toLocaleDateString([], { month: 'short', day: 'numeric' }) : ''}</span></div>
    <p class="lead">For planning your big damage cooldowns on each fight: when the <b>top Heroic players of your spec</b> use them (from <a href="https://lorrgs.io" target="_blank" rel="noopener">Lorrgs.io</a>, Heroic logs only). Each time is the middle of the top logs for that use, with the boss phase it lands in. Phases are shaded on the bar; hover an icon for details.</p>
    <p class="rot-disc"><b>A planning guide, not a script.</b> Your raid's kill time and pull timing won't match the top logs exactly, so line cooldowns up with the phase (and lust) rather than the exact second.</p>
    ${C && C.left ? `<p class="hint" style="margin:0">${C.left} spec/boss pairs are still waiting for new data. ${C.paused ? 'They will be tried again on Wednesday.' : 'They are being filled in automatically.'} Anything shown below is the last good version.</p>` : ''}</div>`;
  if (!C || !C.bosses || !C.bosses.length) { el.innerHTML = intro + '<div class="card"><p class="empty">Loads after the next weekly read.</p></div>'; return; }
  const raids = []; C.bosses.forEach(b => { let r = raids.find(x => x.name === b.raid); if (!r) raids.push(r = { name: b.raid, bosses: [] }); r.bosses.push(b); });
  const boss = C.bosses.find(b => b.slug === cdBoss) || C.bosses[0];
  cdNames = (C.phaseNames || {})[boss.slug] || null;
  const chips = raids.map(r => `<div class="cd-raid"><span class="cd-raid-n">${esc(r.name)}</span>${r.bosses.map(b => `<button type="button" class="chip${b === boss ? ' on' : ''}" data-cdboss="${esc(b.slug)}">${esc(b.name)}</button>`).join('')}</div>`).join('');
  const by = cdRaiders(), rows = [];
  Object.values(by).forEach(r => { const f = (C.fights || {})[r.slug + '|' + boss.slug], sp = C.spells[r.slug] || {};
    if (f && f.n && Object.keys(f.cds).some(id => (sp[id] || [])[4] !== 'r')) rows.push({ r, f }); });
  const order = { tanks: 0, dps: 1, healers: 2 };
  rows.sort((a, b) => (order[a.r.role] - order[b.r.role]) || a.r.cls.localeCompare(b.r.cls));
  const durs = rows.map(x => x.f.dur).sort((a, b) => a - b), dur = durs[Math.floor(durs.length / 2)] || 300;
  const phSrc = rows.map(x => x.f).filter(f => f.ph && f.ph.length).sort((a, b) => b.n - a.n)[0], ph = phSrc ? phSrc.ph : [];
  const legend = ph.length > 1 ? `<div class="cd-phases">${ph.map((x, i) => `<span><i style="background:${CD_PH_COL[i % CD_PH_COL.length].replace(/[\d.]+\)$/, '.5)')}"></i>${esc(cdPhaseName(x[1], ph))} <small>${cdT(x[0])}</small></span>`).join('')}</div>` : '';
  const axis = `<div class="cd-axis">${[0, .25, .5, .75, 1].map(v => `<span style="left:${v * 100}%">${cdT(dur * v)}</span>`).join('')}</div>`;
  const missing = Object.values(by).filter(r => !rows.some(x => x.r === r) && Object.values(C.spells[r.slug] || {}).some(x => x[4] !== 'r') && !(C.fights || {})[r.slug + '|' + boss.slug]);
  el.innerHTML = intro + `<div class="card"><div class="cd-bosses">${chips}</div>
    <div class="sec-title"><span>${esc(boss.name)}</span><span class="hint">usual Heroic kill ~${cdT(dur)}</span></div>${legend}
    ${rows.length ? `<div class="cd-rows">${axis}${rows.map(x => cdRow(x.r, x.f, dur, ph, C.spells[x.r.slug] || {})).join('')}</div>` : '<p class="empty">No cooldown data for this boss yet.</p>'}
    ${missing.length ? `<p class="hint">Not in yet: ${missing.map(r => esc(r.spec + ' ' + r.cls)).join(' &middot; ')}</p>` : ''}</div>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-cdboss]'); if (!b) return; cdBoss = b.dataset.cdboss; save('apoCdBoss', cdBoss); cooldownsRender(); });

/* Raid Boss Strats: the big raid cooldowns our classes have (Tranquility, Anti-Magic Zone, ...) and when the top Heroic
   players of those specs use them on this boss, phase by phase, with the boss ability they usually cover. */
const cdNorm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
function cdRaidHtml(bossName) {
  const C = STATE && STATE.cooldowns; if (!C || !C.bosses) return '';   // (the strategies can load before the site data)
  const boss = C.bosses.find(b => cdNorm(b.name) === cdNorm(bossName)); if (!boss) return '';
  cdNames = (C.phaseNames || {})[boss.slug] || null;
  const by = cdRaiders(), bs = (C.bossSpells || {})[boss.slug] || {}, uses = [];
  let ph = [], phN = 0; const durs = [];
  Object.values(by).forEach(r => { const f = (C.fights || {})[r.slug + '|' + boss.slug], sp = C.spells[r.slug] || {};
    if (!f || !f.n) return; durs.push(f.dur);
    if (f.ph && f.ph.length && f.n > phN) { ph = f.ph; phN = f.n; }
    Object.keys(f.cds).forEach(id => { const s = sp[id]; if (!s || s[4] !== 'r') return;
      f.cds[id].forEach((u, i) => uses.push({ r, s, id, i, t: u[0], p: u[1], pct: u[2], fp: u[3], with: u[4] && bs[u[4]] ? bs[u[4]] : null })); }); });
  if (!uses.length) return '';
  durs.sort((a, b) => a - b); const dur = durs[Math.floor(durs.length / 2)] || 300;
  if (!ph.length) ph = [[0, 1]];
  const W = v => Math.max(0, Math.min(100, v / dur * 100));
  const bands = ph.map((x, i) => `<span class="cd-band" style="left:${W(x[0])}%;width:${W((ph[i + 1] || [dur])[0]) - W(x[0])}%;background:${CD_PH_COL[i % CD_PH_COL.length]}"><em>${esc(cdPhaseName(x[1], ph))}</em></span>`).join('');
  const marks = uses.map(u => `<span class="cd-mark" style="left:${W(u.t)}%" data-tip="${esc(`${u.s[0]} (${u.r.who.map(w => w.name).join(', ')}): ${cdT(u.t)}${u.with ? ', for ' + u.with[0] : ''}`)}">${cdIcon(u.s)}</span>`).join('');
  // Group by the phase each use actually landed in (each spec's logs have their own fight length)
  const phIds = [...new Set(ph.map(x => x[1]).concat(uses.map(u => u.p)))].sort((a, b) => a - b);
  const phases = phIds.map((id, i) => { const k = ph.findIndex(x => x[1] === id), x = k >= 0 ? ph[k] : [null, id], end = k >= 0 ? (ph[k + 1] || [dur])[0] : null;
    const here = uses.filter(u => u.p === id).sort((a, b) => a.t - b.t);
    return `<div class="cdr-ph" style="--ph:${CD_PH_COL[i % CD_PH_COL.length].replace(/[\d.]+\)$/, '.6)')}"><div class="cdr-ph-h"><b>${esc(cdPhaseName(id, ph))}</b><span class="hint">${x[0] != null ? `~${cdT(x[0])} &ndash; ${cdT(end)}` : ''}</span></div>
      ${here.length ? `<ul>${here.map(u => `<li>${cdIcon(u.s)}<span class="cdr-t">${cdT(u.t)}</span><b>${esc(u.s[0])}</b> <span class="hint">${esc(u.r.who.map(w => w.name).join(', '))}</span>${u.with ? `<span class="cdr-with">&rarr; ${u.with[1] ? `<img class="cd-ic sm" src="https://wow.zamimg.com/images/wow/icons/medium/${esc(u.with[1])}" alt="">` : ''}${esc(u.with[0])}</span>` : ''}</li>`).join('')}</ul>` : '<p class="hint">No raid cooldowns usually go here.</p>'}</div>`; }).join('');
  const kinds = {}; uses.forEach(u => { kinds[u.id] = u; });
  return `<div class="card cdr-card"><div class="card-head"><h2>&#128737; Raid cooldowns</h2><span class="hint">our classes &middot; timing from top Heroic logs (Lorrgs.io) &middot; kill ~${cdT(dur)}</span></div>
    <p class="hint" style="margin-top:0">What we can bring: ${Object.values(kinds).map(u => `<span class="cdr-have">${cdIcon(u.s)}${esc(u.s[0])} <small>${esc(u.r.who.map(w => w.name).join(', '))}</small></span>`).join(' ')}</p>
    <div class="cd-bar cdr-bar">${bands}${marks}</div>
    <div class="cdr-phases">${phases}</div></div>`;
}

/* Rotation tiles: this raider's spec cooldowns on one boss (healers also get their raid cooldowns) */
const cdTileBoss = {};
function cdPlayerHtml(x) {
  const C = STATE.cooldowns; if (!C || !C.bosses || !x.entries.length) return '';
  const me = x.entries[0].me, slug = cdSpecSlug(me.cls, me.spec), sp = C.spells[slug] || {};
  const want = x.healer ? () => true : k => k !== 'r';
  const list = C.bosses.filter(b => { const f = (C.fights || {})[slug + '|' + b.slug]; return f && f.n && Object.keys(f.cds).some(id => want((sp[id] || [])[4])); });
  if (!list.length) return '';
  const key = x.key, mine = list.find(b => cdNorm(b.name) === cdNorm(x.entries[0].boss));
  const boss = list.find(b => b.slug === cdTileBoss[key]) || mine || list[0], f = C.fights[slug + '|' + boss.slug], ph = f.ph || [];
  cdNames = (C.phaseNames || {})[boss.slug] || null;
  const ids = Object.keys(f.cds).filter(id => want((sp[id] || [])[4])).sort((a, b) => ((sp[b] || [])[2] || 0) - ((sp[a] || [])[2] || 0));
  const chips = list.length > 1 ? `<div class="filters ro-bosses">${list.map(b => `<button type="button" class="chip${b === boss ? ' on' : ''}" data-cdtile="${esc(key + '|' + b.slug)}">${esc(b.name)}</button>`).join('')}</div>` : '';
  return `<div class="sec-title" style="margin-top:12px"><span>Cooldowns</span><span class="hint">${esc(boss.name)} &middot; when the top Heroic ${esc(x.spec)}s use them (${f.n} logs, ~${cdT(f.dur)} kill)</span></div>${chips}
    ${cdBar(f, f.dur, ph, sp, want)}
    ${ph.length > 1 ? `<div class="cd-phases">${ph.map((p, i) => `<span><i style="background:${CD_PH_COL[i % CD_PH_COL.length].replace(/[\d.]+\)$/, '.5)')}"></i>${esc(cdPhaseName(p[1], ph))} <small>${cdT(p[0])}</small></span>`).join('')}</div>` : ''}
    <div class="cd-list cd-list-tile">${ids.map(id => { const s = sp[id];
      return `<div class="cd-line">${cdIcon(s)}<b>${esc(s[0])}</b>${s[2] ? `<small>${s[2] >= 60 ? s[2] / 60 + ' min' : s[2] + 's'} cd</small>` : ''}
        <span class="cd-uses">${f.cds[id].map(u => `<span class="cd-use" data-tip="${esc(cdPhaseName(u[1], ph) + ' · ' + u[2] + '% of the top logs used it this many times')}">${cdT(u[0])} <em>${esc(cdPhShort(cdPhaseName(u[1], ph)))}</em></span>`).join('')}</span></div>`; }).join('')}</div>`;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-cdtile]'); if (!b) return; e.stopPropagation();
  const v = b.dataset.cdtile, i = v.lastIndexOf('|'); cdTileBoss[v.slice(0, i)] = v.slice(i + 1); if (typeof rotationRender === 'function') rotationRender(); });
