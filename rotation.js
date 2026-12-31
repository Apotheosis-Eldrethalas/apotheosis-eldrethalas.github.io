/* Raid > Informational > Rotation: like Kona's addon tuning, each raider's casts per minute per ability on the guild's
   newest kill of each boss, against the top-ranked players of the same spec on that boss (Warcraft Logs).
   DPS / tanks: one match score + their opener vs the top players'. Healers: a Healing score (vs the top healing logs) and a
   Damage score (their damage spells vs the top damage logs of their spec), plus the top healers' damage filler.
   One tile per raider; open it for what to work on. Data: STATE.rotation = { fetched, left, kills, top, abil } (Apps Script refreshRotation). */
let rotOpen = new Set(), rotRole = 'all';
const rotPretty = s => String(s || '').replace(/([a-z])([A-Z])/g, '$1 $2');
// Spell names / icons: from the logs, else looked up on Wowhead (opener casts can use a different spell id than the casts table)
let rotWH = (() => { try { return JSON.parse(localStorage.getItem('apoRotWH') || '{}'); } catch (e) { return {}; } })();
const rotWHq = new Set(); let rotWHt = null;
function rotLookup(g) {
  if (rotWH[g] || rotWHq.has(g) || !/^\d+$/.test(String(g))) return;
  rotWHq.add(g);
  fetch('https://nether.wowhead.com/tooltip/spell/' + g + '?dataEnv=1&locale=0').then(r => r.ok ? r.json() : null).then(j => {
    if (j && j.name) rotWH[g] = [j.name, j.icon ? j.icon + '.jpg' : ''];
  }).catch(() => {}).finally(() => { clearTimeout(rotWHt); rotWHt = setTimeout(() => { try { localStorage.setItem('apoRotWH', JSON.stringify(rotWH)); } catch (e) { /* full */ } rotationRender(); }, 300); });
}
const rotAbil = g => { const a = ((STATE.rotation || {}).abil || {})[g]; if (a && a[0]) return a; if (rotWH[g]) return rotWH[g]; rotLookup(g); return null; };
const rotIcon = g => { const a = rotAbil(g); return a && a[1] ? `<img class="rot-ic" src="https://wow.zamimg.com/images/wow/icons/medium/${esc(a[1])}" alt="" onerror="this.style.visibility='hidden'">` : '<span class="rot-ic"></span>'; };
const rotName = g => (rotAbil(g) || ['Spell ' + g])[0];
const rotF = v => v >= 10 ? v.toFixed(0) : v.toFixed(1);
const rotLc = s => String(s || '').toLowerCase();
/* Real button presses only: the cast events also log each hit of a spell (Fracture x3, Felblade x2) and procs like
   Soul Fragment / Shattered Souls. A spell counts if it is in a casts table (what you actually press), or it's a potion. */
let rotPressSrc = null, rotPressSet = new Set();
function rotIsPress(g) {
  const R = STATE.rotation || {};
  if (rotPressSrc !== R) { rotPressSrc = R; rotPressSet = new Set();
    Object.values(R.kills || {}).forEach(k => Object.values(k.players || {}).forEach(p => Object.keys(p.c || {}).forEach(x => rotPressSet.add(x))));
    Object.values(R.top || {}).forEach(t => Object.keys(t.cpm || {}).forEach(x => rotPressSet.add(x))); }
  return rotPressSet.has(String(g)) || /potion/i.test(rotName(g));
}
/* Potions and trinkets are off the GCD: not opener steps, they ride along on the step they were used on */
const ROT_ITEM_IC = /trinket|alchemy|potion|augment|_misc_herb|archaeology|necklace|_stone_|_ring_/i;
let rotItemSrc = null, rotNotItem = new Set();
function rotItemKind(g) {
  const a = rotAbil(g) || [], nm = a[0] || '', ic = a[1] || '';
  if (/potion|augment|flask|phial/i.test(nm) || /alchemy|potion/i.test(ic)) return 'Potion';
  if (!ROT_ITEM_IC.test(ic)) return null;
  const R = STATE.rotation || {};
  if (rotItemSrc !== R) { rotItemSrc = R; rotNotItem = new Set();   // a name that also has a normal spell icon is a class spell (Reaver's Glaive)
    Object.values(R.abil || {}).forEach(x => { if (x && x[0] && x[1] && !ROT_ITEM_IC.test(x[1])) rotNotItem.add(x[0]); }); }
  return rotNotItem.has(nm) ? null : 'Trinket';
}
function rotOpSteps(op) {
  const steps = [], pre = [];
  (op || []).map(String).filter(rotIsPress).forEach(g => {
    if (rotItemKind(g)) { (steps.length ? steps[steps.length - 1].it : pre).push(g); return; }
    if (steps.length < 10) steps.push({ g, it: steps.length ? [] : pre });
  });
  if (!steps.length && pre.length) steps.push({ g: null, it: pre });
  return steps.filter(x => x.g);
}
const rotOp = op => rotOpSteps(op).map(x => x.g);
const rotItems = it => it.length ? it.map(g => `<span class="ro-item" data-tip="${esc(rotItemKind(g) + ': ' + rotName(g))}">${rotIcon(g)}</span>`).join('') : '';

/* Average casts per minute per ability over the kills that have top numbers; keep(guid) filters the abilities */
function rotCompare(list, keep) {
  const n = list.length, ab = {};
  list.forEach(({ e, top }) => { const mins = e.k.dur / 60000;
    new Set(Object.keys(e.me.c).concat(Object.keys(top.cpm))).forEach(g => { if (keep && !keep(g)) return;
      const x = ab[g] = ab[g] || { g, m: 0, t: 0 }; x.m += (e.me.c[g] || 0) / mins / n; x.t += (top.cpm[g] || 0) / n; }); });
  const rows = Object.values(ab).filter(x => x.m >= 0.1 || x.t >= 0.1).sort((a, b) => Math.max(b.m, b.t) - Math.max(a.m, a.t));
  const big = rows.filter(x => Math.max(x.m, x.t) >= 0.3), hi = big.reduce((a, x) => a + Math.max(x.m, x.t), 0);
  return { n, rows, match: n && hi ? Math.round(big.reduce((a, x) => a + Math.min(x.m, x.t), 0) / hi * 100) : null };
}

/* Everything we know about one raider (the character + spec they logged most) */
function rotPlayer(p, toon) {
  const R = STATE.rotation || {}, keys = (toon ? [toon] : toonsOfP(p).concat(p.extras || [])).map(t => t.name.toLowerCase() + '|' + t.realm);
  const entries = [];
  Object.keys(R.kills || {}).forEach(boss => { const k = R.kills[boss];
    keys.forEach(key => { const me = k.players[key]; if (!me) return;
      const base = me.spec + '|' + me.cls + '|' + boss, top = (R.top || {})[base], dtop = (R.top || {})[base + '|dps'];
      entries.push({ boss, k, me, top: top && top.n ? top : null, dtop: dtop && dtop.n ? dtop : null }); }); });
  if (!entries.length) return null;
  const cnt = {}; entries.forEach(e => { const s = e.me.n + '|' + e.me.spec; cnt[s] = (cnt[s] || 0) + 1; });
  const main = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
  const mine = entries.filter(e => e.me.n + '|' + e.me.spec === main), me0 = mine[0].me, healer = me0.role === 'healers';
  // Healers: spells that did damage (theirs or the top damage healers') go in the damage comparison only
  const dl = healer ? mine.filter(e => e.dtop).map(e => ({ e, top: e.dtop })) : [];
  const dmgSet = new Set(); if (healer) mine.forEach(e => (e.me.dn || []).concat((e.dtop || {}).dn || []).forEach(nm => dmgSet.add(rotLc(nm))));
  const healKeep = healer ? g => !dmgSet.has(rotLc(rotName(g))) : null, dmgKeep = g => dmgSet.has(rotLc(rotName(g)));
  const main1 = rotCompare(mine.filter(e => e.top).map(e => ({ e, top: e.top })), healKeep);
  const totM = main1.rows.reduce((a, x) => a + x.m, 0), withTop = mine.filter(e => e.top);
  const totT = withTop.length ? withTop.reduce((a, e) => a + (e.top.tot || 0), 0) / withTop.length : 0;
  const act = mine.filter(e => e.me.act != null), actAvg = act.length ? Math.round(act.reduce((a, e) => a + e.me.act, 0) / act.length) : null;
  const x = { key: p.player + '|' + (toon ? toon.name : ''), kind: !toon || toon === p.main ? 'main' : (p.alts || []).includes(toon) ? 'secondary' : 'alt', healKeep, dmgKeep, p, name: me0.n, cls: rotPretty(me0.cls), spec: rotPretty(me0.spec), role: me0.role, healer, entries: mine, n: main1.n, list: main1.rows, match: main1.match, totM, totT, act: actAvg };
  if (healer) {
    const dmg = rotCompare(dl, dmgKeep);   // damage spells vs the top damage logs of the spec
    x.dmg = dmg;
    x.overall = x.match == null && dmg.match == null ? null : Math.min(100, (x.match || 0) + (dmg.match || 0));   // healing + damage share of their time
    x.filler = dmg.rows.filter(r => r.t >= 0.3).sort((a, b) => b.t - a.t).slice(0, 5);   // the top damage healers' most-cast damage spells
    x.tips = rotTips(main1.rows, 0, 0, null, 'heal').concat(rotTips(dmg.rows, 0, 0, null, 'dmg')).sort((a, b) => b.w - a.w).slice(0, 5);
  } else {
    x.opener = rotOpenerOf(mine);
    x.tips = rotTips(main1.rows, totM, totT, actAvg, '');
    if (x.opener && x.opener.missing.length >= 2) x.tips.push({ w: 2.5, k: 'open', h: 'Opener', t: `<b>Opener:</b> top players start with ${x.opener.missing.slice(0, 3).map(g => `${rotIcon(g)}<b>${esc(rotName(g))}</b>`).join(', ')}, which you don't press early in the pull. See the opener below.` });
    x.tips = x.tips.sort((a, b) => b.w - a.w).slice(0, 5);
  }
  return x;
}

/* Opener: the top players' typical first casts (newest kill that has one) and whether this raider presses each spell early */
function rotOpenerOf(mine) {
  const withOp = mine.filter(e => e.top && rotOp(e.top.op).length);
  if (!withOp.length) return null;
  const ref = withOp[0], steps = rotOp(ref.top.op).slice(0, 8), ours = mine.filter(e => rotOp(e.me.op).length);
  const early = g => ours.length > 0 && ours.filter(e => rotOp(e.me.op).indexOf(String(g)) >= 0).length * 2 >= ours.length;
  const uniq = [...new Set(steps.map(String))];
  return { boss: ref.boss, steps: steps.map(g => ({ g, ok: early(g) })), mine: rotOp(((rotOp(ref.me.op).length ? ref.me : (ours[0] || {}).me) || {}).op),
    missing: ours.length ? uniq.filter(g => !early(g)) : [], has: ours.length };
}

/* A few plain tips, biggest first. kind: '' (DPS / tank), 'heal' (healer casts), 'dmg' (healer damage spells) */
function rotTips(list, totM, totT, act, kind) {
  const tips = [], D = kind === 'dmg';
  if (totT && totM < totT * 0.85) tips.push({ w: (totT - totM) * 1.2, k: 'abc', h: kind === 'heal' ? 'Cast more' : 'Press more buttons', t: `<b>${kind === 'heal' ? 'Cast more.' : 'Press more buttons.'}</b> You average ${rotF(totM)} casts a minute, top players ${rotF(totT)}${act != null && act < 92 ? ` (you were active ${act}% of the fight)` : ''}. ${kind === 'heal' ? 'When nobody needs healing, put out damage (see below).' : 'Keep casting while you move and between mechanics.'}` });
  list.forEach(x => { const nm = `${rotIcon(x.g)}<b>${esc(rotName(x.g))}</b>`, pre = D ? '<span class="rot-tag dmg">Damage</span> ' : kind === 'heal' ? '<span class="rot-tag heal">Healing</span> ' : '';
    const item = /^inv_/.test(((((STATE.rotation || {}).abil || {})[x.g]) || [])[1] || '') && !/[Ss]hot|[Ss]trike|[Cc]ounter/.test(rotName(x.g));   // trinkets / on-use items
    if (x.t >= 0.5 && x.m < 0.1 && !item) tips.push({ w: x.t * (D ? 0.9 : 1.2), k: 'miss', h: 'Not using ' + rotName(x.g), t: `${pre}${nm}: you didn't use it. Top ${D ? 'damage ' : ''}players cast it <b>${rotF(x.t)}</b> times a minute${D ? '' : ' (check your talents if you don\'t have it)'}.` });
    else if (x.t >= 0.8 && x.m / x.t < 0.75) tips.push({ w: (x.t - x.m) * (D ? 0.8 : 1), k: 'low', h: 'Use ' + rotName(x.g) + ' more', t: `${pre}${nm}: cast it more, <b>${rotF(x.m)}</b> vs <b>${rotF(x.t)}</b> a minute (about ${Math.round((x.t - x.m) * 5)} more in a 5-minute fight).${D ? ' A good filler when the raid is topped off.' : ''}` });
    else if (!D && x.m >= 1 && x.t < 0.1) tips.push({ w: x.m * 0.6, k: 'extra', h: 'Less ' + rotName(x.g), t: `${pre}${nm}: top players hardly press it (you: <b>${rotF(x.m)}</b> a minute). Those casts could go to the buttons above.` });
    else if (!D && x.m >= 1.5 && x.m > x.t * 1.5 + 0.5) tips.push({ w: (x.m - x.t) * 0.5, k: 'high', h: 'Less ' + rotName(x.g), t: `${pre}${nm}: more than the top players (<b>${rotF(x.m)}</b> vs <b>${rotF(x.t)}</b> a minute). Usually a filler taking time from stronger spells.` });
  });
  return tips.sort((a, b) => b.w - a.w).slice(0, 5);
}

const rotMatchCls = m => m == null ? '' : m >= 85 ? 'good' : m >= 70 ? 'ok' : 'low';
const rotBadge = (m, label, tip) => `<div class="rot-match ${rotMatchCls(m)}" data-tip="${esc(tip)}">${m == null ? '&ndash;' : m + '%'}<small>${label}</small></div>`;
function rotTile(x) {
  const key = x.key, open = rotOpen.has(key);
  const head = x.tips.length ? x.tips.slice(0, 2).map(t => t.h).join(' · ') + (x.tips.length > 2 ? ` · +${x.tips.length - 2} more` : '') : (x.n ? 'Close to the top players' : 'Waiting for top-player numbers');
  const roleN = x.role === 'tanks' ? 'Tank' : x.healer ? 'Healer' : 'DPS';
  const badges = x.healer
    ? `<span class="rot-role">Healer</span>${rotBadge(x.overall, 'overall', 'Healing + damage together (up to 100%): healers split their time, healing when there is damage to heal and doing damage in the downtime')}<div class="rot-split"><span class="${rotMatchCls(x.match)}" data-tip="Healing casts vs the top healing logs of your spec">${x.match == null ? '&ndash;' : x.match + '%'} <small>heal</small></span><span class="${rotMatchCls(x.dmg ? x.dmg.match : null)}" data-tip="Damage spells vs the top damage logs of your spec">${x.dmg && x.dmg.match != null ? x.dmg.match + '%' : '&ndash;'} <small>dmg</small></span></div>`
    : rotBadge(x.match, 'match', "How close your casts per minute are to the top players' (100% = the same)");
  return `<div class="rot-tile${open ? ' open' : ''}" style="--accent:${accentFor(x.cls)}">
    <div class="rot-top" data-rotopen="${esc(key)}">${classIcon(x.cls)}<div class="rot-who"><span class="rot-n" style="color:${classHex(x.cls)}">${esc(x.name)}</span>${x.kind !== 'main' ? `<span class="rot-sec">${x.kind === 'secondary' ? 'Secondary main' : 'Alt'}</span>` : ''}<small>${roleIcon(roleN)} ${esc(x.spec)}</small></div>
      ${badges}<span class="dc-caret">${open ? '&#9652;' : '&#9662;'}</span></div>
    <div class="rot-head" data-rotopen="${esc(key)}">${x.tips.length ? `<span class="rot-dot ${x.tips[0].k}"></span>` : '<span class="rot-dot ok"></span>'}${esc(head)}<span class="hint"> &middot; ${x.n} boss${x.n === 1 ? '' : 'es'} compared</span></div>
    ${open ? rotDetail(x) : ''}</div>`;
}
/* Opener: the top players' first casts down the left, with a mark per spell (green = you pressed it at the same step,
   orange = within 3 steps, red = not at all); your casts on the right, one per row stepping down like a timeline. */
const rotOpBoss = {};
function rotOpenerGrid(x) {
  const both = x.entries.filter(e => e.top && rotOp(e.top.op).length && rotOp(e.me.op).length);
  const anyTop = x.entries.filter(e => e.top && rotOp(e.top.op).length);
  if (!anyTop.length) return '';
  const key = x.key, list = both.length ? both : anyTop;
  const pick = list.find(e => e.boss === rotOpBoss[key]) || list[0];
  const topS = rotOpSteps(pick.top.op), mineS = rotOpSteps(pick.me.op), top = topS.map(x => x.g), mine = mineS.map(x => x.g);
  const mark = (g, i) => { if (!mine.length) return '';
    const at = mine.indexOf(g), near = mine.some((m, j) => m === g && Math.abs(j - i) <= 3);
    return mine[i] === g ? '<b class="om ok" data-tip="Pressed at the same step">&#10003;</b>'
      : near ? '<b class="om mid" data-tip="Pressed, but out of order">&#10003;</b>'
      : at >= 0 ? '<b class="om mid" data-tip="Pressed, but much later">&#10003;</b>' : '<b class="om no" data-tip="Not pressed in your opener">&#10007;</b>'; };
  const yourCls = (g, i) => top[i] === g ? 'ok' : top.indexOf(g) >= 0 ? 'mid' : 'no';
  const rows = Math.max(top.length, mine.length);
  const chips = list.length > 1 ? `<div class="filters ro-bosses">${list.map(e => `<button type="button" class="chip${e === pick ? ' on' : ''}" data-ropboss="${esc(key + '|' + e.boss)}">${esc(e.boss)}</button>`).join('')}</div>` : '';
  return `<div class="sec-title" style="margin-top:12px"><span>Opener</span><span class="hint">${esc(pick.boss)} &middot; first ${top.length} GCDs of the pull</span></div>${chips}
    <div class="ro-grid"><div class="ro-h">Top opener</div><div class="ro-h ro-ith" data-tip="Potions and trinkets: off the GCD, so not a step of their own">Pot / Trinket</div><div class="ro-h">Your opener</div>
    ${Array.from({ length: rows }, (_, i) => `<div class="ro-top">${top[i] ? `<span class="ro-n">${i + 1}</span>${rotIcon(top[i])}<span class="ro-nm">${esc(rotName(top[i]))}</span>${mark(top[i], i)}` : ''}</div>
      <div class="ro-it">${topS[i] ? rotItems(topS[i].it) : ''}</div>
      <div class="ro-you">${mine[i] ? `<span class="ro-cast ${yourCls(mine[i], i)}" style="margin-left:${Math.min(i, 9) * 18}px" data-tip="${esc('Your cast ' + (i + 1) + ': ' + rotName(mine[i]))}">${rotIcon(mine[i])}<span>${esc(rotName(mine[i]))}</span></span>${mineS[i].it.length ? `<span class="ro-it-you">+ ${rotItems(mineS[i].it)}</span>` : ''}` : ''}</div>`).join('')}</div>
    ${mine.length ? '' : '<p class="hint">Your opener on this boss wasn\'t in the log.</p>'}
    <p class="hint ro-key"><b class="om ok">&#10003;</b> same step <b class="om mid">&#10003;</b> out of order <b class="om no">&#10007;</b> not pressed</p>`;
}
function rotTable(rows, title, hint) {
  const shown = rows.filter(a => Math.max(a.m, a.t) >= 0.3).slice(0, 14), max = Math.max(1, ...shown.map(a => Math.max(a.m, a.t)));
  return `<div class="sec-title" style="margin-top:12px"><span>${title}</span><span class="hint"><span class="rb-key me"></span>you <span class="rb-key top"></span>${esc(hint)}</span></div>
    ${shown.length ? `<table class="logs-table rot-table"><thead><tr><th>Ability</th><th class="r">You</th><th class="r">Top</th><th></th></tr></thead><tbody>${shown.map(a => `<tr><td class="rot-ab">${rotIcon(a.g)}${esc(rotName(a.g))}</td><td class="r"><b>${rotF(a.m)}</b></td><td class="r hint">${rotF(a.t)}</td>
      <td class="rot-bars"><span class="rb me" style="width:${(a.m / max * 100).toFixed(1)}%"></span><span class="rb top" style="width:${(a.t / max * 100).toFixed(1)}%"></span></td></tr>`).join('')}</tbody></table>` : '<p class="empty">Not enough data yet.</p>'}`;
}
function rotDetail(x) {
  const tips = !x.n ? '<p class="hint">The top players\' numbers for your spec aren\'t in yet: check back in a few minutes.</p>'
    : x.tips.length ? `<ul class="rot-tips">${x.tips.map(t => `<li class="${t.k}">${t.t}</li>`).join('')}</ul>` : '<p class="rot-good">Your casts line up with the top players. Keep it up!</p>';
  const op = x.opener;
  const opener = op ? rotOpenerGrid(x) : '';
  const filler = x.healer && x.filler && x.filler.length ? `<div class="sec-title" style="margin-top:12px"><span>Damage between heals</span><span class="hint">what the top damage ${esc(x.spec)}s press most</span></div>
      <div class="rot-op">${x.filler.map(r => `<span class="rot-fill">${rotIcon(r.g)}${esc(rotName(r.g))} <small>${rotF(r.t)}/min</small></span>`).join('<span class="rot-arrow">&rsaquo;</span>')}</div>
      <p class="hint" style="margin:4px 0 0">When nobody needs healing, keep these going instead of standing idle (most used first).</p>` : '';
  const tables = x.healer
    ? rotTable(x.list, 'Healing: casts per minute', `top healing ${x.spec} ${x.cls}s`) + (x.dmg ? rotTable(x.dmg.rows, 'Damage: casts per minute', `top damage ${x.spec} ${x.cls}s`) : '')
    : rotTable(x.list, 'Casts per minute', `top ${x.spec} ${x.cls} players`);
  const bossRow = e => { const one = (top, keep) => top ? rotCompare([{ e, top }], keep).match : null, m = one(e.top, x.healKeep), dm = x.healer ? one(e.dtop, x.dmgKeep) : null;
    const pct = x.healer && (m != null || dm != null) ? Math.min(100, (m || 0) + (dm || 0)) : m;
    return `<div class="rb-row"><span class="rb-name">${esc(e.boss)}</span><span class="rot-mini ${rotMatchCls(pct)}"${x.healer && pct != null ? ` data-tip="heal ${m == null ? '-' : m + '%'} + dmg ${dm == null ? '-' : dm + '%'}"` : ''}>${pct == null ? '&ndash;' : pct + '%'}</span>
      <a href="https://www.warcraftlogs.com/reports/${esc(e.k.code)}#fight=${e.k.fight}" target="_blank" rel="noopener">log</a><a href="https://wowanalyzer.com/report/${esc(e.k.code)}/${e.k.fight}" target="_blank" rel="noopener">WoWAnalyzer</a></div>`; };
  const raidsOf = [...new Set(x.entries.map(e => raidOf(e.boss) || 'Other'))].sort(raidOrder);
  const bosses = raidsOf.map(r => `<div class="rb-col"><div class="rb-raid">${esc(r)}</div>${x.entries.filter(e => (raidOf(e.boss) || 'Other') === r).sort((a, b) => bossIdx(a.boss) - bossIdx(b.boss)).map(bossRow).join('')}</div>`).join('');
  const who = [...new Set(x.entries.filter(e => e.top).flatMap(e => e.top.who || []))].slice(0, 8);
  return `<div class="rot-more">
    <div class="sec-title"><span>What to work on</span><span class="hint">from your latest Heroic kills</span></div>${tips}
    ${opener}${typeof rotGuideHtml === 'function' ? rotGuideHtml(x) : ''}${filler}${typeof cdPlayerHtml === 'function' ? cdPlayerHtml(x) : ''}${tables}
    <div class="sec-title" style="margin-top:12px"><span>Per boss</span></div><div class="rb-cols">${bosses}</div>
    ${who.length ? `<p class="hint" style="margin:8px 0 0">Compared with: ${who.map(esc).join(', ')} (top Heroic logs of your spec on each boss).</p>` : ''}</div>`;
}

function rotationRender() {
  const el = document.getElementById('rot-body');
  if (!el || !STATE) return;
  const R = STATE.rotation;
  const day = ms => new Date(ms).toLocaleDateString([], { month: 'short', day: 'numeric' });
  const killAt = Object.values((R && R.kills) || {}).map(k => k.at).filter(Boolean).sort((a, b) => a - b);
  const killDays = killAt.length ? [...new Set([day(killAt[0]), day(killAt[killAt.length - 1])])].join(' to ') : '';
  const intro = `<div class="card"><div class="card-head"><h2>Rotation</h2><span class="hint">${R && R.fetched ? 'updated ' + new Date(R.fetched).toLocaleDateString([], { month: 'short', day: 'numeric' }) : ''}</span></div>
    <p class="lead">Your casts per minute on the guild's latest Heroic kill of each boss, next to the <b>top-ranked players of your spec</b> on the same boss (Warcraft Logs). DPS and tanks also get the top players' <b>opener</b>. Healers get an <b>overall</b> score = <b>healing</b> (vs the top healers) + <b>damage</b> (vs the top damage logs of their spec), up to 100%: you can only heal what there is to heal, so damage in the downtime counts too. Click a raider for what to work on.</p>
    <p class="rot-disc"><b>This is a comparison guide, not a rulebook.</b> It shows how your casts line up with the top players', which can differ for good reasons (fight role, talents, mechanics). For any spell with a cooldown, the general rule is to use it as soon as it's ready unless you're saving it for a specific moment.
      <span class="info" data-tip="Match = how close your casts per minute are to the top players' across all your abilities.<br>Tips list the biggest differences: buttons you skip, under-use or over-use.<br>Fight length and mechanics change things, so treat it as a nudge, not a grade. For a deep dive open the log in WoWAnalyzer.">i</span></p>
    ${killDays ? `<p class="hint" style="margin:0 0 4px">Guild kills shown are from ${killDays}.</p>` : ''}
    ${R && R.left ? `<p class="hint" style="margin:0">Some comparisons (${R.left}) are still waiting for new data. ${R.paused ? 'They will be tried again on Wednesday.' : 'They are being filled in automatically.'}</p>` : ''}
    <div class="filters" style="margin-top:10px">${[['all', 'Everyone'], ['tanks', 'Tanks'], ['healers', 'Healers'], ['dps', 'DPS']].map(([k, l]) => `<button type="button" class="chip${rotRole === k ? ' on' : ''}" data-rotrole="${k}">${l}</button>`).join('')}</div></div>`;
  if (!R || !R.kills || !Object.keys(R.kills).length) { el.innerHTML = intro + '<div class="card"><p class="empty">Loads after the next weekly read of the raid logs.</p></div>'; return; }
  const ord = { tanks: 0, healers: 1, dps: 2 };
  // One tile per character: the main, then each secondary main (and raid alts) that shows up in the latest kills
  const kindOrd = { main: 0, secondary: 1, alt: 2 };
  const per = raidPlayers().map(p => toonsOfP(p).concat(p.extras || []).map(t => rotPlayer(p, t)).filter(Boolean));
  const all = per.flat().filter(x => rotRole === 'all' || x.role === rotRole)
    .sort((a, b) => (ord[a.role] - ord[b.role]) || (kindOrd[a.kind] - kindOrd[b.kind]) || a.name.localeCompare(b.name));
  const missing = raidPlayers().filter((p, i) => !per[i].length);
  el.innerHTML = intro + `<div class="rot-grid">${all.map(rotTile).join('') || '<p class="empty">Nobody here yet.</p>'}</div>` +
    (missing.length && rotRole === 'all' ? `<p class="hint">Not in the latest kills: ${missing.map(p => nameHtml(p.main)).join(' &middot; ')}</p>` : '');
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-rotopen]');
  if (t && !e.target.closest('a')) { const k = t.dataset.rotopen; rotOpen.has(k) ? rotOpen.delete(k) : rotOpen.add(k); rotationRender(); return; }
  const ob = e.target.closest('[data-ropboss]'); if (ob) { const v = ob.dataset.ropboss, i = v.lastIndexOf('|'); rotOpBoss[v.slice(0, i)] = v.slice(i + 1); rotationRender(); return; }
  const r = e.target.closest('[data-rotrole]'); if (r) { rotRole = r.dataset.rotrole; rotationRender(); }
});
if (typeof STATE !== 'undefined' && STATE) rotationRender();
