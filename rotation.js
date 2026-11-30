/* Raid > Informational > Rotational: like Kona's addon tuning, each raider's casts per minute per ability on the guild's
   newest kill of each boss, against the top-ranked players of the same spec on that boss (Warcraft Logs).
   One tile per raider; open it for what to work on. Data: STATE.rotation = { fetched, left, kills, top, abil } (Apps Script refreshRotation). */
let rotOpen = new Set(), rotRole = 'all';
const rotPretty = s => String(s || '').replace(/([a-z])([A-Z])/g, '$1 $2');
const rotIcon = g => { const a = ((STATE.rotation || {}).abil || {})[g]; return a && a[1] ? `<img class="rot-ic" src="https://wow.zamimg.com/images/wow/icons/medium/${esc(a[1])}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">` : '<span class="rot-ic"></span>'; };
const rotName = g => (((STATE.rotation || {}).abil || {})[g] || ['Spell ' + g])[0];
const rotF = v => v >= 10 ? v.toFixed(0) : v.toFixed(1);

/* Everything we know about one raider: their character's kills that have top-player numbers, averaged per ability */
function rotPlayer(p) {
  const R = STATE.rotation || {}, keys = toonsOfP(p).concat(p.extras || []).map(t => t.name.toLowerCase() + '|' + t.realm);
  const entries = [];
  Object.keys(R.kills || {}).forEach(boss => { const k = R.kills[boss];
    keys.forEach(key => { const me = k.players[key]; if (!me) return;
      const top = (R.top || {})[me.spec + '|' + me.cls + '|' + boss];
      entries.push({ boss, k, me, top: top && top.n ? top : null }); }); });
  if (!entries.length) return null;
  // The character + spec they logged most
  const cnt = {}; entries.forEach(e => { const s = e.me.n + '|' + e.me.spec; cnt[s] = (cnt[s] || 0) + 1; });
  const main = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
  const mine = entries.filter(e => e.me.n + '|' + e.me.spec === main), withTop = mine.filter(e => e.top);
  const me0 = mine[0].me;
  const ab = {}, n = withTop.length;
  withTop.forEach(e => { const mins = e.k.dur / 60000;
    const all = new Set(Object.keys(e.me.c).concat(Object.keys(e.top.cpm)));
    all.forEach(g => { const x = ab[g] = ab[g] || { g, m: 0, t: 0 }; x.m += (e.me.c[g] || 0) / mins / n; x.t += (e.top.cpm[g] || 0) / n; }); });
  const list = Object.values(ab).filter(x => x.m >= 0.1 || x.t >= 0.1).sort((a, b) => Math.max(b.m, b.t) - Math.max(a.m, a.t));
  const big = list.filter(x => Math.max(x.m, x.t) >= 0.3);
  const match = n && big.length ? Math.round(big.reduce((a, x) => a + Math.min(x.m, x.t), 0) / big.reduce((a, x) => a + Math.max(x.m, x.t), 0) * 100) : null;
  const totM = list.reduce((a, x) => a + x.m, 0), totT = n ? withTop.reduce((a, e) => a + (e.top.tot || 0), 0) / n : 0;
  const act = mine.filter(e => e.me.act != null), actAvg = act.length ? Math.round(act.reduce((a, e) => a + e.me.act, 0) / act.length) : null;
  return { p, name: me0.n, cls: rotPretty(me0.cls), spec: rotPretty(me0.spec), role: me0.role, entries: mine, n, list, match, totM, totT, act: actAvg, tips: rotTips(list, totM, totT, actAvg) };
}

/* A few plain tips, biggest first */
function rotTips(list, totM, totT, act) {
  const tips = [];
  if (totT && totM < totT * 0.85) tips.push({ w: (totT - totM) * 1.2, k: 'abc', h: 'Press more buttons', t: `<b>Press more buttons.</b> You average ${rotF(totM)} casts a minute, top players ${rotF(totT)}${act != null && act < 92 ? ` (you were active ${act}% of the fight)` : ''}. Keep casting while you move and between mechanics.` });
  list.forEach(x => { const nm = `${rotIcon(x.g)}<b>${esc(rotName(x.g))}</b>`;
    if (x.t >= 0.5 && x.m < 0.1) tips.push({ w: x.t * 1.2, k: 'miss', h: 'Not using ' + rotName(x.g), t: `${nm}: you didn't use it. Top players cast it <b>${rotF(x.t)}</b> times a minute (check your talents if you don't have it).` });
    else if (x.t >= 0.8 && x.m / x.t < 0.75) tips.push({ w: x.t - x.m, k: 'low', h: 'Use ' + rotName(x.g) + ' more', t: `${nm}: cast it more, <b>${rotF(x.m)}</b> vs <b>${rotF(x.t)}</b> a minute (about ${Math.round((x.t - x.m) * 5)} more in a 5-minute fight). If it has a cooldown, use it as soon as it's ready.` });
    else if (x.m >= 1 && x.t < 0.1) tips.push({ w: x.m * 0.6, k: 'extra', h: 'Less ' + rotName(x.g), t: `${nm}: top players hardly press it (you: <b>${rotF(x.m)}</b> a minute). Those casts could go to the buttons above.` });
    else if (x.m >= 1.5 && x.m > x.t * 1.5 + 0.5) tips.push({ w: (x.m - x.t) * 0.5, k: 'high', h: 'Less ' + rotName(x.g), t: `${nm}: more than the top players (<b>${rotF(x.m)}</b> vs <b>${rotF(x.t)}</b> a minute). Usually a filler taking time from stronger spells.` });
  });
  return tips.sort((a, b) => b.w - a.w).slice(0, 5);
}

const rotMatchCls = m => m == null ? '' : m >= 85 ? 'good' : m >= 70 ? 'ok' : 'low';
function rotTile(x) {
  const key = x.p.player, open = rotOpen.has(key), c = { name: x.name, cls: x.cls };
  const head = x.tips.length ? x.tips.slice(0, 2).map(t => t.h).join(' · ') + (x.tips.length > 2 ? ` · +${x.tips.length - 2} more` : '') : (x.n ? 'Close to the top players' : 'Waiting for top-player numbers');
  const roleN = x.role === 'tanks' ? 'Tank' : x.role === 'healers' ? 'Healer' : 'DPS';
  return `<div class="rot-tile${open ? ' open' : ''}" style="--accent:${accentFor(x.cls)}">
    <div class="rot-top" data-rotopen="${esc(key)}">${classIcon(x.cls)}<div class="rot-who"><span class="rot-n" style="color:${classHex(x.cls)}">${esc(x.name)}</span><small>${roleIcon(roleN)} ${esc(x.spec)}</small></div>
      <div class="rot-match ${rotMatchCls(x.match)}" data-tip="How close your casts per minute are to the top players' (100% = the same)">${x.match == null ? '&ndash;' : x.match + '%'}<small>match</small></div><span class="dc-caret">${open ? '&#9652;' : '&#9662;'}</span></div>
    <div class="rot-head" data-rotopen="${esc(key)}">${x.tips.length ? `<span class="rot-dot ${x.tips[0].k}"></span>` : '<span class="rot-dot ok"></span>'}${esc(head)}<span class="hint"> &middot; ${x.n} boss${x.n === 1 ? '' : 'es'} compared</span></div>
    ${open ? rotDetail(x) : ''}</div>`;
}
function rotDetail(x) {
  const tips = !x.n ? '<p class="hint">The top players\' numbers for your spec aren\'t in yet: check back in a few minutes.</p>'
    : x.tips.length ? `<ul class="rot-tips">${x.tips.map(t => `<li class="${t.k}">${t.t}</li>`).join('')}</ul>` : '<p class="rot-good">Your casts line up with the top players. Keep it up!</p>';
  const max = Math.max(1, ...x.list.map(a => Math.max(a.m, a.t)));
  const rows = x.list.filter(a => Math.max(a.m, a.t) >= 0.3).slice(0, 14).map(a => `<tr><td class="rot-ab">${rotIcon(a.g)}${esc(rotName(a.g))}</td><td class="r"><b>${rotF(a.m)}</b></td><td class="r hint">${rotF(a.t)}</td>
    <td class="rot-bars"><span class="rb me" style="width:${(a.m / max * 100).toFixed(1)}%"></span><span class="rb top" style="width:${(a.t / max * 100).toFixed(1)}%"></span></td></tr>`).join('');
  const bosses = x.entries.map(e => { const top = e.top, mins = e.k.dur / 60000;
    let m = null; if (top) { const gs = new Set(Object.keys(e.me.c).concat(Object.keys(top.cpm))); let lo = 0, hi = 0;
      gs.forEach(g => { const a = (e.me.c[g] || 0) / mins, b = top.cpm[g] || 0; if (Math.max(a, b) >= 0.3) { lo += Math.min(a, b); hi += Math.max(a, b); } }); m = hi ? Math.round(lo / hi * 100) : null; }
    return `<span class="rot-boss"><b>${esc(e.boss)}</b> <span class="rot-mini ${rotMatchCls(m)}">${m == null ? 'no top data yet' : m + '%'}</span>
      <a href="https://www.warcraftlogs.com/reports/${esc(e.k.code)}#fight=${e.k.fight}" target="_blank" rel="noopener">log</a> &middot; <a href="https://wowanalyzer.com/report/${esc(e.k.code)}/${e.k.fight}" target="_blank" rel="noopener">WoWAnalyzer</a></span>`; }).join('');
  const who = [...new Set(x.entries.filter(e => e.top).flatMap(e => e.top.who || []))].slice(0, 8);
  return `<div class="rot-more">
    <div class="sec-title"><span>What to work on</span><span class="hint">from your latest Heroic kills</span></div>${tips}
    <div class="sec-title" style="margin-top:12px"><span>Casts per minute</span><span class="hint"><span class="rb-key me"></span>you <span class="rb-key top"></span>top ${esc(x.spec)} ${esc(x.cls)} players</span></div>
    ${x.list.length ? `<table class="logs-table rot-table"><thead><tr><th>Ability</th><th class="r">You</th><th class="r">Top</th><th></th></tr></thead><tbody>${rows}</tbody></table>` : '<p class="empty">No casts recorded.</p>'}
    <div class="sec-title" style="margin-top:12px"><span>Per boss</span></div><div class="rot-bosses">${bosses}</div>
    ${who.length ? `<p class="hint" style="margin:8px 0 0">Compared with: ${who.map(esc).join(', ')} (top Heroic logs of your spec on each boss).</p>` : ''}</div>`;
}

function rotationRender() {
  const el = document.getElementById('rot-body');
  if (!el || !STATE) return;
  const R = STATE.rotation;
  const intro = `<div class="card"><div class="card-head"><h2>Rotational</h2><span class="hint">${R && R.fetched ? 'updated ' + new Date(R.fetched).toLocaleDateString([], { month: 'short', day: 'numeric' }) : ''}</span></div>
    <p class="lead">Your casts per minute on the guild's latest Heroic kill of each boss, next to the <b>top-ranked players of your spec</b> on the same boss (Warcraft Logs). Click a raider for what to work on.
      <span class="info" data-tip="Match = how close your casts per minute are to the top players' across all your abilities.<br>Tips list the biggest differences: buttons you skip, under-use or over-use.<br>Fight length and mechanics change things, so treat it as a nudge, not a grade. For a deep dive open the log in WoWAnalyzer.">i</span></p>
    ${R && R.left ? `<p class="hint" style="margin:0">Still collecting top-player numbers for ${R.left} spec/boss pairs: more fills in over the next few minutes.</p>` : ''}
    <div class="filters" style="margin-top:10px">${[['all', 'Everyone'], ['tanks', 'Tanks'], ['healers', 'Healers'], ['dps', 'DPS']].map(([k, l]) => `<button type="button" class="chip${rotRole === k ? ' on' : ''}" data-rotrole="${k}">${l}</button>`).join('')}</div></div>`;
  if (!R || !R.kills || !Object.keys(R.kills).length) { el.innerHTML = intro + '<div class="card"><p class="empty">Loads after the next weekly read of the raid logs.</p></div>'; return; }
  const all = raidPlayers().map(rotPlayer).filter(Boolean).filter(x => rotRole === 'all' || x.role === rotRole)
    .sort((a, b) => ({ tanks: 0, healers: 1, dps: 2 }[a.role] - { tanks: 0, healers: 1, dps: 2 }[b.role]) || a.name.localeCompare(b.name));
  const missing = raidPlayers().filter(p => !rotPlayer(p));
  el.innerHTML = intro + `<div class="rot-grid">${all.map(rotTile).join('') || '<p class="empty">Nobody here yet.</p>'}</div>` +
    (missing.length && rotRole === 'all' ? `<p class="hint">Not in the latest kills: ${missing.map(p => nameHtml(p.main)).join(' &middot; ')}</p>` : '');
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-rotopen]');
  if (t && !e.target.closest('a')) { const k = t.dataset.rotopen; rotOpen.has(k) ? rotOpen.delete(k) : rotOpen.add(k); rotationRender(); return; }
  const r = e.target.closest('[data-rotrole]'); if (r) { rotRole = r.dataset.rotrole; rotationRender(); }
});
if (typeof STATE !== 'undefined' && STATE) rotationRender();
