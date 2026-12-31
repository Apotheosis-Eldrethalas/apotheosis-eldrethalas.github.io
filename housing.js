/* Housing tab: the guild neighborhood map with numbered plots.
   The map is our own drawing (housing-map.svg: plots in their in-game places, lanes and scenery made up); officers can upload another picture instead.
   Officers assign plots, mark them Moved in, move or free them. Members sending their own choices comes next, so there is no public form right now.
   Data: STATE.housing = { map, name, plots: [{ n, x, y, status, name, realm, player, note, at }], members: [{ n, c }] } */
let hsSel = '', hsEdit = false, hsMove = '', hsMsg = '', hsOffMsg = '', hsImg = '', hsBusy = false, hsFilter = 'all';
let hsQueue = Promise.resolve(), hsPending = 0;
const HS_CLASS = { 1: 'Warrior', 2: 'Paladin', 3: 'Hunter', 4: 'Rogue', 5: 'Priest', 6: 'Death Knight', 7: 'Shaman', 8: 'Mage', 9: 'Warlock', 10: 'Monk', 11: 'Druid', 12: 'Demon Hunter', 13: 'Evoker' };
const HS_STATUS = { Free: 'free', Reserved: 'res', 'Moved in': 'home' };
// The game's neighborhood areas and their plots
const HS_AREAS = { 'Brumewood Hollow': [0, 2, 6, 8, 10, 15, 17, 18, 20, 21, 33, 38, 41], 'Gilded Oaks': [1, 5, 13, 14, 26, 30, 35, 36, 37], "Mear's Farm": [7, 9, 27, 34, 39, 42, 44, 45],
  'Small Aerie': [11, 16, 46, 47, 48, 49, 51, 53, 54], 'Stoneveil Ridge': [3, 22, 23, 31, 32], 'The Outer Banks': [4, 12, 19, 24, 25, 28, 29, 40, 43, 50, 52] };
const HS_AREA = {}; Object.keys(HS_AREAS).forEach(a => HS_AREAS[a].forEach(n => { HS_AREA[n] = a; }));
const HS_MAP = 'housing-map.svg?v=1', HS_ZOOMS = [1, 1.5, 2.2, 3.2];
let hsArea = '', hsNames = false, hsZoom = window.innerWidth < 640 ? 2.2 : 1, hsScroll = null;
/* Zoom around the middle of what is on screen (or around a point of the window) */
function hsZoomTo(z, px, py) {
  const box = document.getElementById('hs-scroll'), map = document.getElementById('hs-map'); if (!box || !map) return;
  z = Math.max(1, Math.min(4, z)); const r = box.getBoundingClientRect(), dx = px == null ? box.clientWidth / 2 : px - r.left, dy = py == null ? box.clientHeight / 2 : py - r.top;
  const fx = (box.scrollLeft + dx) / map.offsetWidth, fy = (box.scrollTop + dy) / map.offsetHeight;
  hsZoom = z; map.style.width = z * 100 + '%';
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
const hsWho = p => p.name ? `<span style="color:${classHex(hsCls(p))}">${esc(p.name)}</span>` : '';
const hsNext = () => { const nums = hsData().plots.map(p => parseInt(p.n, 10)).filter(n => !isNaN(n)); return String(nums.length ? Math.max(...nums) + 1 : 1); };

/* Officer edits go one after another (each one rebuilds the page data on the server); the map updates straight away */
function hsQueuePost(body, after) {
  hsPending++; hsOffMsg = 'Saving…';
  hsQueue = hsQueue.then(() => officerPost(body)).then(m => { hsOffMsg = '✓ ' + m; if (after) after(); })
    .catch(e => { hsOffMsg = 'Not saved: ' + e.message; })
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
      style="left:${p.x}%;top:${p.y}%" data-hspin="${esc(p.n)}" data-tip="${esc('Plot ' + p.n + ': ' + (p.status === 'Free' ? 'free' : p.name + ' (' + p.status.toLowerCase() + ')') + (HS_AREA[p.n] ? ' - ' + HS_AREA[p.n] : ''))}" aria-label="Plot ${esc(p.n)}${p.name ? ', ' + esc(p.name) : ', free'}">${esc(p.n)}${hsNames && p.name ? `<span class="hs-tag">${hsWho(p)}</span>` : ''}</button>`;
  const mapHtml = mapSrc
    ? `<div class="hs-bar"><button type="button" class="toggle-btn" data-hszoom="out" aria-label="Zoom out">&minus;</button><button type="button" class="toggle-btn" data-hszoom="in" aria-label="Zoom in">+</button>
         <button type="button" class="toggle-btn${hsNames ? ' on' : ''}" data-hsnames="1" aria-pressed="${hsNames}">Names</button>
         <label class="hs-area-l">Area <select id="hs-area"><option value="">All areas</option>${Object.keys(HS_AREAS).map(a => `<option${a === hsArea ? ' selected' : ''}>${esc(a)}</option>`).join('')}</select></label></div>
       <div class="hs-scroll" id="hs-scroll"><div class="hs-map${hsEdit ? ' editing' : ''}" id="hs-map" style="width:${hsZoom * 100}%"><img src="${esc(mapSrc)}" alt="Neighborhood map" draggable="false">${plots.map(pin).join('')}</div></div>
       ${hsEdit ? `<p class="hint hs-edit-hint">${hsMove ? `Click the map where plot <b>${esc(hsMove)}</b> should go. <a href="#housing" data-hsmovecancel="1">Cancel</a>` : `Edit mode: click the map to add plot <b>${esc(hsNextVal())}</b>; click a pin to pick it.`}</p>` : ''}`
    : `<div class="hs-nomap"><p>No neighborhood map yet.</p><p class="hint">${off ? 'Take a screenshot of the neighborhood map in game (Housing Dashboard → your neighborhood), then upload it below.' : 'An officer will add the map soon.'}</p></div>`;

  // Right-hand panel: the picked plot
  let panel;
  if (!sel) panel = `<div class="hs-panel"><h3>Pick a plot</h3><p class="hint">Tap a numbered pin on the map${plots.length ? ' or a row in the list below' : ''}.</p>
      <div class="hs-legend"><span class="hs-dot free"></span> Free <span class="hs-dot res"></span> Reserved <span class="hs-dot home"></span> Moved in</div></div>`;
  else {
    const free = sel.status === 'Free';
    const reserve = free && !off ? '<p class="hint">Want this plot? Ask an officer for now. Soon you can send your top 3 choices right here.</p>' : '';
    const offForm = off ? `<form class="hs-form hs-off" id="hs-set"><div class="sec-title"><span>Officer</span></div>
        <label>Status<select name="status">${['Free', 'Reserved', 'Moved in'].map(s => `<option${s === sel.status ? ' selected' : ''}>${s}</option>`).join('')}</select></label>
        <label>Character<input name="name" list="hs-members" value="${esc(sel.name ? sel.name + (sel.realm && sel.realm !== (STATE.guild || {}).realm ? '-' + sel.realm : '') : '')}" autocomplete="off"></label>
        <label>Note<input name="note" maxlength="80" value="${esc(sel.note)}"></label>
        <div class="hs-btns"><button type="submit" class="toggle-btn">Save</button>
        <button type="button" class="toggle-btn" data-hsmove="${esc(sel.n)}">Move pin</button>
        <button type="button" class="toggle-btn danger" data-hsremove="${esc(sel.n)}">Remove plot</button></div></form>` : '';
    panel = `<div class="hs-panel"><div class="hs-ph"><h3>Plot ${esc(sel.n)}</h3><span class="hs-pill ${HS_STATUS[sel.status]}">${esc(sel.status)}</span></div>
      ${HS_AREA[sel.n] ? `<p class="hint" style="margin:0 0 6px">${esc(HS_AREA[sel.n])}</p>` : ''}
      ${free ? '<p class="hint" style="margin:4px 0 10px">This plot is free.</p>'
        : `<div class="hs-owner">${hsWho(sel)}${sel.player && sel.player.toLowerCase() !== sel.name.toLowerCase() ? ` <span class="hint">(${esc(sel.player)})</span>` : ''}</div>
           ${sel.note ? `<p class="hs-note">${esc(sel.note)}</p>` : ''}<p class="hint">${sel.status === 'Reserved' ? 'Reserved' : 'Moved in'}${sel.at ? ' &middot; ' + esc(sel.at) : ''}</p>`}
      ${reserve}${hsMsg ? `<p class="hs-msg">${esc(hsMsg)}</p>` : ''}${offForm}</div>`;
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
    <div class="card"><div class="card-head"><h2>${hsArea ? esc(hsArea) : 'All plots'}</h2><span class="hs-filters">${[['all', 'All'], ['Free', 'Free'], ['Reserved', 'Reserved'], ['Moved in', 'Moved in']].map(([k, l]) => `<button type="button" class="chip${hsFilter === k ? ' on' : ''}" data-hsfilter="${k}">${l}</button>`).join('')}</span></div>
      ${list.length ? `<div class="table-wrap"><table class="logs-table hs-table"><thead><tr><th>Plot</th><th>Area</th><th>Status</th><th>Character</th><th>Player</th><th>Note</th><th>Since</th></tr></thead><tbody>${list.map(p => `<tr data-hsrow="${esc(p.n)}"${String(p.n) === String(hsSel) ? ' class="sel"' : ''}>
        <td><b>${esc(p.n)}</b></td><td class="hint">${esc(HS_AREA[p.n] || '')}</td><td><span class="hs-pill ${HS_STATUS[p.status]}">${esc(p.status)}</span></td><td>${hsWho(p) || '<span class="hint">-</span>'}</td><td>${esc(p.player || '')}</td><td class="hint">${esc(p.note)}</td><td class="hint">${p.status === 'Free' ? '' : esc(p.at)}</td></tr>`).join('')}</tbody></table></div>`
        : `<p class="empty">${plots.length ? 'No plots here.' : 'No plots on the map yet.'}</p>`}
      ${plots.length && homeless.length ? `<p class="hint" style="margin:10px 0 0"><b>Raid team without a plot (${homeless.length}):</b> ${homeless.map(p => nameHtml(p.main)).join(' &middot; ')}</p>` : ''}</div>
    <datalist id="hs-members">${(off ? h.members : []).map(m => `<option value="${esc(m.n)}">`).join('')}</datalist>`;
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
document.addEventListener('submit', e => {
  const id = e.target.id;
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
