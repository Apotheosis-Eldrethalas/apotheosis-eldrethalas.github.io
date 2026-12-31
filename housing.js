/* Housing tab: the guild neighborhood map with numbered plots.
   The map is our own drawing (housing-map.svg: plots in their in-game places, lanes and scenery made up); officers can upload another picture instead.
   Members send up to three choices; officers assign the plots, mark them Moved in, move or free them.
   Each member gets a private code (kept in this browser) to change the choices or give up the plot.
   Data: STATE.housing = { map, name, plots: [{ n, x, y, status, name, realm, player, note, at }], members: [{ n, c }],
     choices: [{ name, realm, player, c: [plots], note, at }] } */
let hsSel = '', hsEdit = false, hsMove = '', hsMsg = '', hsOffMsg = '', hsImg = '', hsBusy = false, hsFilter = 'all';
let hsQueue = Promise.resolve(), hsPending = 0;
const HS_CLASS = { 1: 'Warrior', 2: 'Paladin', 3: 'Hunter', 4: 'Rogue', 5: 'Priest', 6: 'Death Knight', 7: 'Shaman', 8: 'Mage', 9: 'Warlock', 10: 'Monk', 11: 'Druid', 12: 'Demon Hunter', 13: 'Evoker' };
const HS_STATUS = { Free: 'free', Reserved: 'res', 'Moved in': 'home' };
// The game's neighborhood areas and their plots
const HS_AREAS = { 'Brumewood Hollow': [0, 2, 6, 8, 10, 15, 17, 18, 20, 21, 33, 38, 41], 'Gilded Oaks': [1, 5, 13, 14, 26, 30, 35, 36, 37], "Mear's Farm": [7, 9, 27, 34, 39, 42, 44, 45],
  'Small Aerie': [11, 16, 46, 47, 48, 49, 51, 53, 54], 'Stoneveil Ridge': [3, 22, 23, 31, 32], 'The Outer Banks': [4, 12, 19, 24, 25, 28, 29, 40, 43, 50, 52] };
const HS_AREA = {}; Object.keys(HS_AREAS).forEach(a => HS_AREAS[a].forEach(n => { HS_AREA[n] = a; }));
const HS_MAP = 'housing-map.svg?v=1', HS_ZOOMS = [1, 1.5, 2.2, 3.2];
let hsArea = '', hsNames = false, hsZoom = 1, hsScroll = null;
/* Zoom around the middle of what is on screen (or around a point of the window) */
function hsZoomTo(z, px, py) {
  const box = document.getElementById('hs-scroll'), map = document.getElementById('hs-map'); if (!box || !map) return;
  z = Math.max(1, Math.min(4, z)); const r = box.getBoundingClientRect(), dx = px == null ? box.clientWidth / 2 : px - r.left, dy = py == null ? box.clientHeight / 2 : py - r.top;
  const fx = (box.scrollLeft + dx) / map.offsetWidth, fy = (box.scrollTop + dy) / map.offsetHeight;
  hsZoom = z; map.style.width = z * 100 + '%'; map.classList.toggle('far', z < 1.4); map.classList.toggle('mid', z >= 1.4 && z < 1.9);
  box.scrollLeft = fx * map.offsetWidth - dx; box.scrollTop = fy * map.offsetHeight - dy;
  hsZoomBtns();
}
function hsZoomBtns() { document.querySelectorAll('[data-hszoom]').forEach(b => { b.disabled = b.dataset.hszoom === 'in' ? hsZoom >= HS_ZOOMS[3] : hsZoom <= 1; }); }
/* Bring a plot to the middle of the map window */
function hsCenter(n) {
  const box = document.getElementById('hs-scroll'), map = document.getElementById('hs-map'), p = hsFind(n); if (!box || !map || !p) return;
  box.scrollLeft = p.x / 100 * map.offsetWidth - box.clientWidth / 2; box.scrollTop = p.y / 100 * map.offsetHeight - box.clientHeight / 2;
}
const hsData = () => (STATE && STATE.housing) || { map: '', name: '', plots: [], members: [] };
const hsNum = n => { const v = parseFloat(n); return isNaN(v) ? 1e9 : v; };
const hsPlots = () => hsData().plots.slice().sort((a, b) => hsNum(a.n) - hsNum(b.n) || String(a.n).localeCompare(String(b.n)));
const hsFind = n => hsData().plots.find(p => String(p.n) === String(n));
// Class colour: from the page roster if we know the character, else from the guild list
function hsCls(p) {
  const key = (p.name + '-' + (p.realm || '')).toLowerCase();
  for (const r of (STATE.roster || [])) for (const t of [r.main].concat(r.alts || [], r.extras || []))
    if (t && (t.name + '-' + t.realm).toLowerCase() === key) return t.cls;
  const m = hsData().members.find(x => x.n.split('-')[0].toLowerCase() === String(p.name).toLowerCase());
  return m ? HS_CLASS[m.c] || '' : '';
}
/* Members' choices. The draft is what is being filled in; hsMe is who this browser sent choices for */
let hsMe = store('apoHousing', null), hsDraft = { name: (hsMe || {}).name || '', note: '', code: '', c: [] }, hsNew = '', hsHave = false, hsFilled = false;
const hsOrd = ['1st', '2nd', '3rd'];
const hsKey = x => (x.name + '-' + (x.realm || (STATE.guild || {}).realm || 'eldrethalas')).toLowerCase();
const hsTyped = t => { const i = String(t).lastIndexOf('-'); return i > 0 ? { name: t.slice(0, i).trim(), realm: t.slice(i + 1).trim().toLowerCase().replace(/'/g, '').replace(/\s+/g, '-') } : { name: String(t).trim(), realm: '' }; };
const hsChoices = () => hsData().choices || [];
const hsOwned = x => hsData().plots.find(p => p.status !== 'Free' && hsKey(p) === hsKey(x));
const hsWaiting = () => hsChoices().filter(c => !hsOwned(c));                      // choices of people who have no plot yet
const hsWants = n => hsWaiting().map(c => ({ c, i: c.c.map(String).indexOf(String(n)) })).filter(x => x.i >= 0).sort((a, b) => a.i - b.i || String(a.c.at).localeCompare(String(b.c.at)));
const hsFull = x => x.name + (x.realm ? '-' + x.realm : '');
/* This browser's member on the live data: by the name the server used */
const hsMine = () => { if (!hsMe) return null; const t = hsTyped(hsMe.name), hit = x => String(x.name).toLowerCase() === t.name.toLowerCase() && (!t.realm || x.realm === t.realm);
  return { plot: hsData().plots.find(p => p.status !== 'Free' && hit(p)), ch: hsChoices().find(hit) }; };
function hsMineHtml() {
  const me = hsMine(), plots = hsPlots(); if (!plots.length || !('choices' in hsData())) return '';
  if (me && me.ch && !hsFilled) { hsFilled = true; if (!hsDraft.c.length) hsDraft.c = me.ch.c.map(String); if (!hsDraft.note) hsDraft.note = me.ch.note || ''; }   // start from what was sent
  const code = hsNew ? `<div class="hs-code"><p><b>Your private code: <span class="hs-codeval">${esc(hsNew)}</span></b> <button type="button" class="toggle-btn" data-hscopy="${esc(hsNew)}">Copy</button></p>
      <p class="hint">Write it down or save it. You need it to change your choices or give up your plot. This browser remembers it, but it is not shown again after you leave the page.</p></div>` : '';
  const msg = hsMsg ? `<p class="hs-msg" role="status">${esc(hsMsg)}</p>` : '';
  if (me && me.plot) return `<div class="card" id="hs-mine"><div class="card-head"><h2>Your plot</h2></div>${code}
      <p>${hsWho(me.plot)} has <a href="#housing" data-hsgo="${esc(me.plot.n)}">plot ${esc(me.plot.n)}</a>${HS_AREA[me.plot.n] ? ' in ' + esc(HS_AREA[me.plot.n]) : ''}.</p>
      <div class="hs-btns"><button type="button" class="toggle-btn danger" data-hsgiveup="plot" ${hsBusy ? 'disabled' : ''}>Give up this plot</button><button type="button" class="toggle-btn" data-hsforget="1">I'm someone else</button></div>${msg}</div>`;
  const sent = me && me.ch, d = hsDraft;
  const slots = hsOrd.map((o, i) => { const n = d.c[i], p = n != null && hsFind(n); return `<li class="${p ? 'on' : ''}"><span class="hs-ord">${o}</span>${p ? `<a href="#housing" data-hsgo="${esc(n)}">Plot ${esc(n)}</a> <span class="hint">${esc(HS_AREA[n] || '')}</span>
      <span class="hs-slotb">${i ? `<button type="button" class="toggle-btn" data-hsup="${i}" aria-label="Move plot ${esc(n)} up">&uarr;</button>` : ''}<button type="button" class="toggle-btn" data-hsdel="${i}" aria-label="Take plot ${esc(n)} off">&times;</button></span>` : '<span class="hint">pick a free plot on the map</span>'}</li>`; }).join('');
  return `<div class="card" id="hs-mine"><div class="card-head"><h2>Get a plot</h2><span class="hint">pick up to 3, officers assign them</span></div>${code}
      ${sent ? `<p>${hsWho(sent)} is waiting for: ${sent.c.map((n, i) => `${hsOrd[i]} <b>plot ${esc(n)}</b>`).join(', ')}. <span class="hint">You can change that below.</span></p>` : ''}
      <form class="hs-form" id="hs-choose"><ol class="hs-slots">${slots}</ol>
        <label>Your character<input name="name" list="hs-members" value="${esc(d.name)}" placeholder="Name (or Name-Realm)" autocomplete="off" required></label>
        <label>Note <span class="hint">(optional, everyone can see it)</span><input name="note" maxlength="80" value="${esc(d.note)}" placeholder="e.g. next to my friend"></label>
        ${hsHave || (hsMe && !hsMe.code) ? `<label>Private code<input name="code" value="${esc(d.code)}" placeholder="ABCD-2345" autocomplete="off" autocapitalize="characters" maxlength="12"></label>` : ''}
        <div class="hs-btns"><button type="submit" class="toggle-btn" ${hsBusy || !d.c.length ? 'disabled' : ''}>${sent ? 'Save choices' : 'Send choices'}</button>
          ${sent ? `<button type="button" class="toggle-btn danger" data-hsgiveup="choices" ${hsBusy ? 'disabled' : ''}>Take back my choices</button>` : ''}
          ${hsHave ? `<button type="button" class="toggle-btn" data-hslogin="1" ${hsBusy ? 'disabled' : ''}>Show my plot</button>` : ''}
          ${hsMe ? '<button type="button" class="toggle-btn" data-hsforget="1">I\'m someone else</button>' : hsHave ? '' : '<button type="button" class="toggle-btn" data-hshave="1">I have a code</button>'}</div></form>${msg}</div>`;
}
function hsWaitHtml(off) {
  const w = hsWaiting(); if (!w.length) return '';
  const cell = (c, i) => { const n = c.c[i]; if (n == null) return '<td class="hint">-</td>'; const p = hsFind(n), free = p && p.status === 'Free';
    return `<td><a href="#housing" data-hsgo="${esc(n)}"${free ? '' : ' class="hs-gone" title="Taken"'}>${esc(n)}</a>${off && free ? ` <button type="button" class="toggle-btn" data-hsassign="${esc(n)}" data-who="${esc(hsFull(c))}">Assign</button>` : ''}</td>`; };
  return `<div class="card" id="hs-wait"><div class="card-head"><h2>Waiting for a plot</h2><span class="hint">${w.length} member${w.length === 1 ? '' : 's'}</span></div>
    <div class="table-wrap"><table class="logs-table hs-table"><thead><tr><th>Character</th><th>1st</th><th>2nd</th><th>3rd</th><th class="hs-x">Note</th><th class="hs-x">Since</th>${off ? '<th></th>' : ''}</tr></thead><tbody>${w.map(c =>
      `<tr><td>${hsWho(c)}${c.player && c.player.toLowerCase() !== c.name.toLowerCase() ? ` <span class="hint">(${esc(c.player)})</span>` : ''}</td>${[0, 1, 2].map(i => cell(c, i)).join('')}<td class="hint hs-x">${esc(c.note)}</td><td class="hint hs-x">${esc(c.at)}</td>
       ${off ? `<td class="hs-btns"><button type="button" class="toggle-btn" data-hscode="${esc(hsFull(c))}">New code</button><button type="button" class="toggle-btn danger" data-hsdrop="${esc(hsFull(c))}">Remove</button></td>` : ''}</tr>`).join('')}</tbody></table></div></div>`;
}
/* Public posts: no officer key */
function hsPost(body, busy, done) {
  hsBusy = true; hsMsg = busy; housingRender();
  fetch(WEBAPP_URL, { method: 'POST', body: JSON.stringify(body) }).then(r => r.json())
    .then(out => { hsMsg = out.ok ? '\u2713 ' + out.message : 'Not saved: ' + out.error; if (out.ok) { done(out); return load(); } })
    .catch(() => { hsMsg = 'Not saved: could not reach the server. Try again in a minute.'; })
    .finally(() => { hsBusy = false; housingRender(); });
}
const hsWho = p => p.name ? `<span style="color:${classHex(hsCls(p))}">${esc(p.name)}</span>` : '';
const hsNext = () => { const nums = hsData().plots.map(p => parseInt(p.n, 10)).filter(n => !isNaN(n)); return String(nums.length ? Math.max(...nums) + 1 : 1); };

/* Officer edits go one after another (each one rebuilds the page data on the server); the map updates straight away */
function hsQueuePost(body, after) {
  hsPending++; hsOffMsg = 'Saving…';
  hsQueue = hsQueue.then(() => officerPost(body)).then(m => { hsOffMsg = '✓ ' + m; if (after) after(); })
    .catch(e => { if (e.confirm && !body.force && confirm(e.message)) { hsQueuePost(Object.assign({}, body, { force: true }), after); return; } hsOffMsg = 'Not saved: ' + e.message; })
    .finally(() => { if (--hsPending === 0) load(); else housingRender(); });
  housingRender();
}

function housingRender() {
  const el = document.getElementById('housing-body');
  if (!el || !STATE) return;
  const h = hsData(), plots = hsPlots(), off = !!officerKey, was = document.getElementById('hs-scroll');
  if (was && was.clientWidth) hsScroll = [was.scrollLeft, was.scrollTop];
  const mapSrc = h.map || (plots.length ? HS_MAP : '');
  if (!off) { hsEdit = false; hsMove = ''; }
  const cnt = { Free: 0, Reserved: 0, 'Moved in': 0 }; plots.forEach(p => { cnt[p.status] = (cnt[p.status] || 0) + 1; });
  const sel = hsFind(hsSel);
  const pin = p => `<button type="button" class="hs-pin ${HS_STATUS[p.status] || 'free'}${String(p.n) === String(hsSel) ? ' sel' : ''}${hsMove === String(p.n) ? ' moving' : ''}${hsArea && HS_AREA[p.n] !== hsArea ? ' dim' : ''}"
      style="left:${p.x}%;top:${p.y}%" data-hspin="${esc(p.n)}" data-tip="${esc('Plot ' + p.n + ': ' + (p.status === 'Free' ? 'free' : p.name + ' (' + p.status.toLowerCase() + ')') + (HS_AREA[p.n] ? ' - ' + HS_AREA[p.n] : ''))}" aria-label="Plot ${esc(p.n)}${p.name ? ', ' + esc(p.name) : ', free'}">${esc(p.n)}${p.status === 'Free' && hsWants(p.n).length ? `<span class="hs-want" aria-hidden="true">${hsWants(p.n).length}</span>` : ''}${hsNames && p.name ? `<span class="hs-tag">${hsWho(p)}</span>` : ''}</button>`;
  const mapHtml = mapSrc
    ? `<div class="hs-bar"><button type="button" class="toggle-btn" data-hszoom="out" aria-label="Zoom out">&minus;</button><button type="button" class="toggle-btn" data-hszoom="in" aria-label="Zoom in">+</button>
         <button type="button" class="toggle-btn${hsNames ? ' on' : ''}" data-hsnames="1" aria-pressed="${hsNames}">Names</button>
         <label class="hs-area-l">Area <select id="hs-area"><option value="">All areas</option>${Object.keys(HS_AREAS).map(a => `<option${a === hsArea ? ' selected' : ''}>${esc(a)}</option>`).join('')}</select></label></div>
       <div class="hs-scroll" id="hs-scroll"><div class="hs-map${hsEdit ? ' editing' : ''}${hsZoom < 1.4 ? ' far' : hsZoom < 1.9 ? ' mid' : ''}" id="hs-map" style="width:${hsZoom * 100}%"><img src="${esc(mapSrc)}" alt="Neighborhood map" draggable="false">${plots.map(pin).join('')}</div></div>
       ${hsEdit ? `<p class="hint hs-edit-hint">${hsMove ? `Click the map where plot <b>${esc(hsMove)}</b> should go. <a href="#housing" data-hsmovecancel="1">Cancel</a>` : `Edit mode: click the map to add plot <b>${esc(hsNextVal())}</b>; click a pin to pick it.`}</p>` : ''}`
    : `<div class="hs-nomap"><p>No neighborhood map yet.</p><p class="hint">${off ? 'Take a screenshot of the neighborhood map in game (Housing Dashboard → your neighborhood), then upload it below.' : 'An officer will add the map soon.'}</p></div>`;

  // Right-hand panel: the picked plot
  let panel;
  if (!sel) panel = `<div class="hs-panel"><h3>Pick a plot</h3><p class="hint">Tap a numbered pin on the map (on a phone, pinch or press + to zoom in)${plots.length ? ' or a row in the list below' : ''}.</p>
      <div class="hs-legend"><span class="hs-dot free"></span> Free <span class="hs-dot res"></span> Reserved <span class="hs-dot home"></span> Moved in</div>
      <p class="hint" style="margin:8px 0 0">A small number on a free plot shows how many members want it.</p></div>`;
  else {
    const free = sel.status === 'Free';
    const wants = free ? hsWants(sel.n) : [], at = hsDraft.c.map(String).indexOf(String(sel.n)), mine = hsMine();
    const reserve = !free || (mine && mine.plot) || !('choices' in h) ? '' : at >= 0 ? `<p class="hint">This is your ${hsOrd[at]} choice. ${hsDraft.c.length < 3 ? 'Pick more plots, or send' : 'Send'} your choices below.</p>`
      : hsDraft.c.length >= 3 ? '<p class="hint">You already picked 3 plots. Take one off below to pick this one.</p>' : `<button type="button" class="toggle-btn" data-hspick="${esc(sel.n)}">Make this my ${hsOrd[hsDraft.c.length]} choice</button>`;
    const wantHtml = wants.length ? `<div class="hs-wants"><p class="hint" style="margin:0 0 4px">Wanted by</p>${wants.map(x => `<div>${hsWho(x.c)} <span class="hint">${hsOrd[x.i]} choice${x.c.note ? ' &middot; ' + esc(x.c.note) : ''}</span>${off ? ` <button type="button" class="toggle-btn" data-hsassign="${esc(sel.n)}" data-who="${esc(hsFull(x.c))}">Assign</button>` : ''}</div>`).join('')}</div>` : '';
    const offForm = off ? `<form class="hs-form hs-off" id="hs-set"><div class="sec-title"><span>Officer</span></div>
        <label>Status<select name="status">${['Free', 'Reserved', 'Moved in'].map(s => `<option${s === sel.status ? ' selected' : ''}>${s}</option>`).join('')}</select></label>
        <label>Character<input name="name" list="hs-members" value="${esc(sel.name ? sel.name + (sel.realm && sel.realm !== (STATE.guild || {}).realm ? '-' + sel.realm : '') : '')}" autocomplete="off"></label>
        <label>Note<input name="note" maxlength="80" value="${esc(sel.note)}"></label>
        <div class="hs-btns"><button type="submit" class="toggle-btn">Save</button>
        <button type="button" class="toggle-btn" data-hsmove="${esc(sel.n)}">Move pin</button>${free ? '' : `
        <button type="button" class="toggle-btn" data-hscode="${esc(hsFull(sel))}">New private code</button>`}
        <button type="button" class="toggle-btn danger" data-hsremove="${esc(sel.n)}">Remove plot</button></div></form>` : '';
    panel = `<div class="hs-panel"><div class="hs-ph"><h3>Plot ${esc(sel.n)}</h3><span class="hs-pill ${HS_STATUS[sel.status]}">${esc(sel.status)}</span></div>
      ${HS_AREA[sel.n] ? `<p class="hint" style="margin:0 0 6px">${esc(HS_AREA[sel.n])}</p>` : ''}
      ${free ? '<p class="hint" style="margin:4px 0 10px">This plot is free.</p>'
        : `<div class="hs-owner">${hsWho(sel)}${sel.player && sel.player.toLowerCase() !== sel.name.toLowerCase() ? ` <span class="hint">(${esc(sel.player)})</span>` : ''}</div>
           ${sel.note ? `<p class="hs-note">${esc(sel.note)}</p>` : ''}<p class="hint">${sel.status === 'Reserved' ? 'Reserved' : 'Moved in'}${sel.at ? ' &middot; ' + esc(sel.at) : ''}</p>`}
      ${wantHtml}${reserve}${offForm}</div>`;
  }

  // Officer bar: edit pins, upload the map, name the neighborhood
  const offBar = off ? `<div class="card hs-offbar"><div class="card-head"><h2>&#128275; Officer: map &amp; plots</h2></div>${hsOffMsg ? `<p class="hs-msg" style="margin:0 0 8px">${esc(hsOffMsg)}</p>` : ''}
      <div class="hs-offrow">${mapSrc ? `<button type="button" class="toggle-btn${hsEdit ? ' on' : ''}" data-hsedit="1">${hsEdit ? 'Done editing pins' : 'Edit pins'}</button>
        ${hsEdit ? `<label>Next plot # <input id="hs-next" value="${esc(hsNextVal())}" size="4"></label>` : ''}` : ''}
      <form id="hs-mapform" class="hs-offrow"><label>${h.map ? 'Replace map' : 'Map screenshot'} <input type="file" id="hs-file" accept="image/*"></label>
        <label>Neighborhood name <input id="hs-name" value="${esc(h.name)}" placeholder="e.g. Apotheosis Hollow"></label>
        <button type="submit" class="toggle-btn" ${hsBusy ? 'disabled' : ''}>Save</button>${hsImg ? ' <span class="hint">picture ready</span>' : ''}</form></div></div>` : '';

  // List of plots, and raid players who don't have one yet
  const list = plots.filter(p => (hsFilter === 'all' || p.status === hsFilter) && (!hsArea || HS_AREA[p.n] === hsArea));
  const team = typeof raidPlayers === 'function' ? raidPlayers() : [];
  const housed = new Set(plots.filter(p => p.status !== 'Free').flatMap(p => [String(p.player).toLowerCase(), String(p.name).toLowerCase()]));
  const homeless = team.filter(p => !housed.has(String(p.player).toLowerCase()) && ![p.main].concat(p.alts || []).some(t => housed.has(String(t.name).toLowerCase())));
  el.innerHTML = `${offBar}
    <div class="card"><div class="card-head"><h2>${esc(h.name || 'Guild neighborhood')}</h2><span class="hs-counts"><b>${plots.length}</b> plots <span class="hs-dot free"></span><b>${cnt.Free}</b> free <span class="hs-dot res"></span><b>${cnt.Reserved}</b> reserved <span class="hs-dot home"></span><b>${cnt['Moved in']}</b> moved in</span></div>
      <div class="hs-wrap"><div class="hs-left">${mapHtml}</div>${panel}</div></div>
    ${hsMineHtml()}${hsWaitHtml(off)}
    <div class="card"><div class="card-head"><h2>${hsArea ? esc(hsArea) : 'All plots'}</h2><span class="hs-filters">${[['all', 'All'], ['Free', 'Free'], ['Reserved', 'Reserved'], ['Moved in', 'Moved in']].map(([k, l]) => `<button type="button" class="chip${hsFilter === k ? ' on' : ''}" data-hsfilter="${k}">${l}</button>`).join('')}</span></div>
      ${list.length ? `<div class="table-wrap"><table class="logs-table hs-table"><thead><tr><th>Plot</th><th class="hs-x">Area</th><th>Status</th><th>Character</th><th class="hs-x">Player</th><th class="hs-x">Note</th><th class="hs-x">Since</th></tr></thead><tbody>${list.map(p => `<tr data-hsrow="${esc(p.n)}"${String(p.n) === String(hsSel) ? ' class="sel"' : ''}>
        <td><b>${esc(p.n)}</b></td><td class="hint hs-x">${esc(HS_AREA[p.n] || '')}</td><td><span class="hs-pill ${HS_STATUS[p.status]}">${esc(p.status)}</span></td><td>${hsWho(p) || '<span class="hint">-</span>'}</td><td class="hs-x">${esc(p.player || '')}</td><td class="hint hs-x">${esc(p.note)}</td><td class="hint hs-x">${p.status === 'Free' ? '' : esc(p.at)}</td></tr>`).join('')}</tbody></table></div>`
        : `<p class="empty">${plots.length ? 'No plots here.' : 'No plots on the map yet.'}</p>`}
      ${plots.length && homeless.length ? `<p class="hint" style="margin:10px 0 0"><b>Raid team without a plot (${homeless.length}):</b> ${homeless.map(p => nameHtml(p.main)).join(' &middot; ')}</p>` : ''}</div>
    <datalist id="hs-members">${h.members.map(m => `<option value="${esc(m.n)}">`).join('')}</datalist>`;
  const box = document.getElementById('hs-scroll'); if (box && hsScroll) { box.scrollLeft = hsScroll[0]; box.scrollTop = hsScroll[1]; }
  hsZoomBtns();
}
function hsNextVal() { const i = document.getElementById('hs-next'); return (i && i.value.trim()) || hsNext(); }

/* Clicks: pins, the map (edit mode), list rows, filters, officer buttons */
document.addEventListener('click', e => {
  if (!e.target.closest || !e.target.closest('#tab-housing')) return;
  const t = e.target;
  const pinEl = t.closest('[data-hspin]');
  if (pinEl) { e.preventDefault(); hsSel = pinEl.dataset.hspin; hsMsg = ''; if (hsMove && hsMove !== hsSel) hsMove = ''; housingRender();
    if (window.innerWidth < 900) { const pn = document.querySelector('.hs-panel'); if (pn) pn.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } return; }
  const map = t.closest('#hs-map');
  if (map && hsEdit && officerKey) {
    const r = map.getBoundingClientRect(), x = +((e.clientX - r.left) / r.width * 100).toFixed(2), y = +((e.clientY - r.top) / r.height * 100).toFixed(2);
    const h = hsData();
    if (hsMove) { const p = hsFind(hsMove); if (p) { p.x = x; p.y = y; } const n = hsMove; hsMove = ''; hsSel = n; hsQueuePost({ action: 'housingPin', plot: n, x, y }); return; }
    const n = hsNextVal();
    if (hsFind(n)) { hsOffMsg = 'Plot ' + n + ' is already on the map: pick it and use Move pin'; housingRender(); return; }
    h.plots.push({ n, x, y, status: 'Free', name: '', realm: '', player: '', note: '', at: '' });
    hsSel = n; const nx = String((parseInt(n, 10) || 0) + 1);
    hsQueuePost({ action: 'housingPin', plot: n, x, y });
    const inp = document.getElementById('hs-next'); if (inp && !isNaN(parseInt(n, 10))) inp.value = nx;
    return;
  }
  const go = t.closest('[data-hsgo]');
  if (go) { e.preventDefault(); hsSel = go.dataset.hsgo; housingRender(); const m = document.getElementById('hs-scroll'); if (m) { hsCenter(hsSel); m.scrollIntoView({ behavior: 'smooth', block: 'center' }); } return; }
  const pick = t.closest('[data-hspick]'); if (pick) { hsDraft.c.push(pick.dataset.hspick); hsMsg = ''; housingRender(); return; }
  const up = t.closest('[data-hsup]'); if (up) { const i = +up.dataset.hsup; hsDraft.c.splice(i - 1, 0, hsDraft.c.splice(i, 1)[0]); housingRender(); return; }
  const del = t.closest('[data-hsdel]'); if (del) { hsDraft.c.splice(+del.dataset.hsdel, 1); housingRender(); return; }
  if (t.closest('[data-hshave]')) { hsHave = true; hsMsg = 'Type your character and your code, then Show my plot.'; housingRender(); return; }
  if (t.closest('[data-hsforget]')) { hsMe = null; hsNew = ''; hsHave = false; hsMsg = ''; hsDraft = { name: '', note: '', code: '', c: [] }; save('apoHousing', null); housingRender(); return; }
  if (t.closest('[data-hslogin]')) { if (!hsDraft.name.trim() || !hsDraft.code.trim()) { hsMsg = 'Type your character and your code first.'; housingRender(); return; }
    hsMe = { name: hsDraft.name.trim(), code: hsDraft.code.trim() }; const me = hsMine();
    if (!me.plot && !me.ch) { hsMe = null; hsMsg = 'No plot or choices found for ' + hsDraft.name.trim() + '.'; } else { save('apoHousing', hsMe); hsHave = false; hsMsg = ''; if (me.ch) hsDraft.c = me.ch.c.map(String); } housingRender(); return; }
  const cp = t.closest('[data-hscopy]'); if (cp) { if (navigator.clipboard) navigator.clipboard.writeText(cp.dataset.hscopy).then(() => { cp.textContent = 'Copied'; }).catch(() => {}); return; }
  const gu = t.closest('[data-hsgiveup]');
  if (gu && hsMe) { const me = hsMine(), who = hsFull((me && (me.plot || me.ch)) || hsTyped(hsMe.name)); let code = hsMe.code || hsDraft.code;
    if (!confirm(gu.dataset.hsgiveup === 'plot' ? 'Give up plot ' + me.plot.n + '? Someone else can get it then.' : 'Take back your choices?')) return;
    if (!code) code = prompt('Your private code (an officer can make you one):') || ''; if (!code) return;
    hsPost({ action: 'housingGiveUp', name: who, code }, 'Saving\u2026', () => { hsMe = null; hsNew = ''; save('apoHousing', null); hsDraft.c = []; hsDraft.code = ''; }); return; }
  const as = t.closest('[data-hsassign]');
  if (as && officerKey) { const w = hsTyped(as.dataset.who), p = hsFind(as.dataset.hsassign); if (!confirm('Assign plot ' + as.dataset.hsassign + ' to ' + w.name + '?')) return;
    if (p) Object.assign(p, { status: 'Reserved', name: w.name, realm: w.realm }); hsQueuePost({ action: 'housingSet', plot: as.dataset.hsassign, status: 'Reserved', name: as.dataset.who, note: '' }); return; }
  const dr = t.closest('[data-hsdrop]');
  if (dr && officerKey) { if (!confirm('Remove the choices of ' + hsTyped(dr.dataset.hsdrop).name + '?')) return; hsQueuePost({ action: 'housingDrop', name: dr.dataset.hsdrop }); return; }
  const nc = t.closest('[data-hscode]');
  if (nc && officerKey) { if (!confirm('Make a new private code for ' + hsTyped(nc.dataset.hscode).name + '? An older code stops working.')) return; hsQueuePost({ action: 'housingCode', name: nc.dataset.hscode }); return; }
  const zb = t.closest('[data-hszoom]');
  if (zb) { hsZoomTo(zb.dataset.hszoom === 'in' ? HS_ZOOMS.find(z => z > hsZoom + .05) || HS_ZOOMS[3] : HS_ZOOMS.slice().reverse().find(z => z < hsZoom - .05) || 1); return; }
  if (t.closest('[data-hsnames]')) { hsNames = !hsNames; housingRender(); return; }
  const row = t.closest('[data-hsrow]');
  if (row) { hsSel = row.dataset.hsrow; hsMsg = ''; housingRender(); const m = document.getElementById('hs-scroll'); if (m) { hsCenter(hsSel); m.scrollIntoView({ behavior: 'smooth', block: 'center' }); } return; }
  const f = t.closest('[data-hsfilter]'); if (f) { hsFilter = f.dataset.hsfilter; housingRender(); return; }
  if (t.closest('[data-hsedit]')) { hsEdit = !hsEdit; hsMove = ''; housingRender(); return; }
  if (t.closest('[data-hsmovecancel]')) { e.preventDefault(); hsMove = ''; housingRender(); return; }
  const mv = t.closest('[data-hsmove]'); if (mv) { hsEdit = true; hsMove = mv.dataset.hsmove; housingRender(); return; }
  const rm = t.closest('[data-hsremove]');
  if (rm) { const n = rm.dataset.hsremove; if (!confirm('Remove plot ' + n + ' from the map?' + (hsFind(n) && hsFind(n).name ? ' ' + hsFind(n).name + ' loses the reservation.' : ''))) return;
    const h = hsData(); h.plots = h.plots.filter(p => String(p.n) !== String(n)); hsSel = '';
    hsQueuePost({ action: 'housingPin', plot: n, remove: true }); return; }
});
document.addEventListener('change', e => {
  if (e.target.id === 'hs-area') { hsArea = e.target.value; housingRender(); return; }
  if (e.target.id !== 'hs-file') return;
  const file = e.target.files[0]; if (!file || !/^image\//.test(file.type)) return;
  const r = new FileReader();
  r.onload = () => { const img = new Image(); img.onload = () => {
    const scale = Math.min(1, 2000 / img.width), c = document.createElement('canvas');
    c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    hsImg = file.type === 'image/png' && file.size < 1500000 && scale === 1 ? r.result : c.toDataURL('image/jpeg', 0.88);
    hsOffMsg = 'Picture ready: click Save'; housingRender(); }; img.src = r.result; };
  r.readAsDataURL(file);
});
document.addEventListener('input', e => { const f = e.target.closest && e.target.closest('#hs-choose'); if (f && e.target.name in hsDraft) hsDraft[e.target.name] = e.target.value; });
document.addEventListener('submit', e => {
  const id = e.target.id;
  if (id === 'hs-choose') {
    e.preventDefault(); if (hsBusy || !hsDraft.c.length) return;
    const name = hsDraft.name.trim(), same = hsMe && hsTyped(hsMe.name).name.toLowerCase() === hsTyped(name).name.toLowerCase(), code = hsDraft.code.trim() || (same ? hsMe.code : '') || '';
    hsPost({ action: 'housingChoose', name, note: hsDraft.note.trim(), choices: hsDraft.c, code }, 'Sending\u2026', out => { hsNew = out.code || hsNew; hsHave = false; hsMe = { name, code: out.code || code }; save('apoHousing', hsMe); hsDraft.code = ''; });
    return;
  }
  if (id === 'hs-set') {
    e.preventDefault(); const f = new FormData(e.target), body = { action: 'housingSet', plot: hsSel, status: f.get('status'), name: String(f.get('name') || '').trim(), note: String(f.get('note') || '').trim() };
    if (body.status !== 'Free' && !body.name) { hsOffMsg = 'Type the character name (or set the plot to Free)'; housingRender(); return; }
    const p = hsFind(hsSel); if (p) Object.assign(p, body.status === 'Free' ? { status: 'Free', name: '', realm: '', player: '', note: '' } : { status: body.status, name: body.name.split('-')[0], note: body.note });
    hsQueuePost(body); return;
  }
  if (id === 'hs-mapform') {
    e.preventDefault(); const name = document.getElementById('hs-name').value.trim();
    hsBusy = true; hsOffMsg = hsImg ? 'Uploading the map…' : 'Saving…'; housingRender();
    officerPost(Object.assign({ action: 'housingMap', name }, hsImg ? { image: hsImg } : {}))
      .then(m => { hsOffMsg = '✓ ' + m; hsImg = ''; return load(); })
      .catch(err => { hsOffMsg = 'Not saved: ' + err.message; })
      .finally(() => { hsBusy = false; housingRender(); });
  }
});
/* Two fingers zoom the map */
let hsPinch = null;
const hsTwo = e => { const [a, b] = e.touches; return { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 }; };
document.addEventListener('touchstart', e => { if (e.touches.length === 2 && e.target.closest && e.target.closest('#hs-scroll')) hsPinch = Object.assign(hsTwo(e), { z: hsZoom }); }, { passive: true });
document.addEventListener('touchmove', e => { if (!hsPinch || e.touches.length !== 2) return; e.preventDefault(); const t = hsTwo(e); hsZoomTo(hsPinch.z * t.d / hsPinch.d, t.x, t.y); }, { passive: false });
document.addEventListener('touchend', e => { if (e.touches.length < 2) hsPinch = null; });
if (typeof STATE !== 'undefined' && STATE) housingRender();
