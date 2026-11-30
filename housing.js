/* Housing tab: the guild neighborhood map with numbered plots.
   Officers upload a screenshot of the in-game neighborhood map and click to drop a pin per plot.
   Anyone in the guild picks a free plot and reserves it; officers mark it Moved in, reassign or free it.
   Data: STATE.housing = { map, name, plots: [{ n, x, y, status, name, realm, player, note, at }], members: [{ n, c }] } */
let hsSel = '', hsEdit = false, hsMove = '', hsMsg = '', hsOffMsg = '', hsImg = '', hsBusy = false, hsFilter = 'all';
let hsQueue = Promise.resolve(), hsPending = 0;
const HS_CLASS = { 1: 'Warrior', 2: 'Paladin', 3: 'Hunter', 4: 'Rogue', 5: 'Priest', 6: 'Death Knight', 7: 'Shaman', 8: 'Mage', 9: 'Warlock', 10: 'Monk', 11: 'Druid', 12: 'Demon Hunter', 13: 'Evoker' };
const HS_STATUS = { Free: 'free', Reserved: 'res', 'Moved in': 'home' };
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
  const h = hsData(), plots = hsPlots(), off = !!officerKey;
  if (!off) { hsEdit = false; hsMove = ''; }
  const cnt = { Free: 0, Reserved: 0, 'Moved in': 0 }; plots.forEach(p => { cnt[p.status] = (cnt[p.status] || 0) + 1; });
  const sel = hsFind(hsSel);
  const pin = p => `<button type="button" class="hs-pin ${HS_STATUS[p.status] || 'free'}${String(p.n) === String(hsSel) ? ' sel' : ''}${hsMove === String(p.n) ? ' moving' : ''}"
      style="left:${p.x}%;top:${p.y}%" data-hspin="${esc(p.n)}" data-tip="${esc('Plot ' + p.n + ': ' + (p.status === 'Free' ? 'free' : p.name + ' (' + p.status.toLowerCase() + ')'))}">${esc(p.n)}</button>`;
  const mapHtml = h.map
    ? `<div class="hs-map${hsEdit ? ' editing' : ''}" id="hs-map"><img src="${esc(h.map)}" alt="Neighborhood map" draggable="false">${plots.map(pin).join('')}</div>
       ${hsEdit ? `<p class="hint hs-edit-hint">${hsMove ? `Click the map where plot <b>${esc(hsMove)}</b> should go. <a href="#housing" data-hsmovecancel="1">Cancel</a>` : `Edit mode: click the map to add plot <b>${esc(hsNextVal())}</b>; click a pin to pick it.`}</p>` : ''}`
    : `<div class="hs-nomap"><p>No neighborhood map yet.</p><p class="hint">${off ? 'Take a screenshot of the neighborhood map in game (Housing Dashboard → your neighborhood), then upload it below.' : 'An officer will add the map soon.'}</p></div>`;

  // Right-hand panel: the picked plot
  let panel;
  if (!sel) panel = `<div class="hs-panel"><h3>Pick a plot</h3><p class="hint">Click a numbered pin on the map${plots.length ? ' or a row in the list below' : ''}.</p>
      <div class="hs-legend"><span class="hs-dot free"></span> Free <span class="hs-dot res"></span> Reserved <span class="hs-dot home"></span> Moved in</div></div>`;
  else {
    const free = sel.status === 'Free';
    const reserve = free ? `<form class="hs-form" id="hs-reserve"><label>Your character<input name="name" list="hs-members" placeholder="Name (or Name-Realm)" autocomplete="off" required></label>
        <label>Note <span class="hint">(optional)</span><input name="note" maxlength="80" placeholder="e.g. next to my friend"></label>
        <button type="submit" class="toggle-btn" ${hsBusy ? 'disabled' : ''}>Reserve plot ${esc(sel.n)}</button>
        <p class="hint">Anyone in the guild can reserve one plot. Officers confirm it once you have moved in.</p></form>` : '';
    const offForm = off ? `<form class="hs-form hs-off" id="hs-set"><div class="sec-title"><span>Officer</span></div>
        <label>Status<select name="status">${['Free', 'Reserved', 'Moved in'].map(s => `<option${s === sel.status ? ' selected' : ''}>${s}</option>`).join('')}</select></label>
        <label>Character<input name="name" list="hs-members" value="${esc(sel.name ? sel.name + (sel.realm && sel.realm !== (STATE.guild || {}).realm ? '-' + sel.realm : '') : '')}" autocomplete="off"></label>
        <label>Note<input name="note" maxlength="80" value="${esc(sel.note)}"></label>
        <div class="hs-btns"><button type="submit" class="toggle-btn">Save</button>
        <button type="button" class="toggle-btn" data-hsmove="${esc(sel.n)}">Move pin</button>
        <button type="button" class="toggle-btn danger" data-hsremove="${esc(sel.n)}">Remove plot</button></div></form>` : '';
    panel = `<div class="hs-panel"><div class="hs-ph"><h3>Plot ${esc(sel.n)}</h3><span class="hs-pill ${HS_STATUS[sel.status]}">${esc(sel.status)}</span></div>
      ${free ? '<p class="hint" style="margin:4px 0 10px">This plot is free.</p>'
        : `<div class="hs-owner">${hsWho(sel)}${sel.player && sel.player.toLowerCase() !== sel.name.toLowerCase() ? ` <span class="hint">(${esc(sel.player)})</span>` : ''}</div>
           ${sel.note ? `<p class="hs-note">${esc(sel.note)}</p>` : ''}<p class="hint">${sel.status === 'Reserved' ? 'Reserved' : 'Moved in'}${sel.at ? ' &middot; ' + esc(sel.at) : ''}</p>`}
      ${reserve}${hsMsg ? `<p class="hs-msg">${esc(hsMsg)}</p>` : ''}${offForm}</div>`;
  }

  // Officer bar: edit pins, upload the map, name the neighborhood
  const offBar = off ? `<div class="card hs-offbar"><div class="card-head"><h2>&#128275; Officer: map &amp; plots</h2></div>${hsOffMsg ? `<p class="hs-msg" style="margin:0 0 8px">${esc(hsOffMsg)}</p>` : ''}
      <div class="hs-offrow">${h.map ? `<button type="button" class="toggle-btn${hsEdit ? ' on' : ''}" data-hsedit="1">${hsEdit ? 'Done editing pins' : 'Edit pins'}</button>
        ${hsEdit ? `<label>Next plot # <input id="hs-next" value="${esc(hsNextVal())}" size="4"></label>` : ''}` : ''}
      <form id="hs-mapform" class="hs-offrow"><label>${h.map ? 'Replace map' : 'Map screenshot'} <input type="file" id="hs-file" accept="image/*"></label>
        <label>Neighborhood name <input id="hs-name" value="${esc(h.name)}" placeholder="e.g. Apotheosis Hollow"></label>
        <button type="submit" class="toggle-btn" ${hsBusy ? 'disabled' : ''}>Save</button>${hsImg ? ' <span class="hint">picture ready</span>' : ''}</form></div></div>` : '';

  // List of plots, and raid players who don't have one yet
  const list = plots.filter(p => hsFilter === 'all' || p.status === hsFilter);
  const team = typeof raidPlayers === 'function' ? raidPlayers() : [];
  const housed = new Set(plots.filter(p => p.status !== 'Free').flatMap(p => [String(p.player).toLowerCase(), String(p.name).toLowerCase()]));
  const homeless = team.filter(p => !housed.has(String(p.player).toLowerCase()) && ![p.main].concat(p.alts || []).some(t => housed.has(String(t.name).toLowerCase())));
  el.innerHTML = `${offBar}
    <div class="card"><div class="card-head"><h2>${esc(h.name || 'Guild neighborhood')}</h2><span class="hs-counts"><b>${plots.length}</b> plots <span class="hs-dot free"></span><b>${cnt.Free}</b> free <span class="hs-dot res"></span><b>${cnt.Reserved}</b> reserved <span class="hs-dot home"></span><b>${cnt['Moved in']}</b> moved in</span></div>
      <div class="hs-wrap"><div class="hs-left">${mapHtml}</div>${panel}</div></div>
    <div class="card"><div class="card-head"><h2>All plots</h2><span class="hs-filters">${[['all', 'All'], ['Free', 'Free'], ['Reserved', 'Reserved'], ['Moved in', 'Moved in']].map(([k, l]) => `<button type="button" class="chip${hsFilter === k ? ' on' : ''}" data-hsfilter="${k}">${l}</button>`).join('')}</span></div>
      ${list.length ? `<table class="logs-table hs-table"><thead><tr><th>Plot</th><th>Status</th><th>Character</th><th>Player</th><th>Note</th><th>Since</th></tr></thead><tbody>${list.map(p => `<tr data-hsrow="${esc(p.n)}"${String(p.n) === String(hsSel) ? ' class="sel"' : ''}>
        <td><b>${esc(p.n)}</b></td><td><span class="hs-pill ${HS_STATUS[p.status]}">${esc(p.status)}</span></td><td>${hsWho(p) || '<span class="hint">-</span>'}</td><td>${esc(p.player || '')}</td><td class="hint">${esc(p.note)}</td><td class="hint">${p.status === 'Free' ? '' : esc(p.at)}</td></tr>`).join('')}</tbody></table>`
        : `<p class="empty">${plots.length ? 'No plots here.' : 'No plots on the map yet.'}</p>`}
      ${plots.length && homeless.length ? `<p class="hint" style="margin:10px 0 0"><b>Raid team without a plot (${homeless.length}):</b> ${homeless.map(p => nameHtml(p.main)).join(' &middot; ')}</p>` : ''}</div>
    <datalist id="hs-members">${h.members.map(m => `<option value="${esc(m.n)}">`).join('')}</datalist>`;
}
function hsNextVal() { const i = document.getElementById('hs-next'); return (i && i.value.trim()) || hsNext(); }

/* Clicks: pins, the map (edit mode), list rows, filters, officer buttons */
document.addEventListener('click', e => {
  if (!e.target.closest || !e.target.closest('#tab-housing')) return;
  const t = e.target;
  const pinEl = t.closest('[data-hspin]');
  if (pinEl) { e.preventDefault(); hsSel = pinEl.dataset.hspin; hsMsg = ''; if (hsMove && hsMove !== hsSel) hsMove = ''; housingRender(); return; }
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
  const row = t.closest('[data-hsrow]');
  if (row) { hsSel = row.dataset.hsrow; hsMsg = ''; housingRender(); const m = document.getElementById('hs-map'); if (m) m.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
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
  if (id === 'hs-reserve') {
    e.preventDefault(); const f = new FormData(e.target), plot = hsSel;
    hsBusy = true; hsMsg = 'Reserving…'; housingRender();
    fetch(WEBAPP_URL, { method: 'POST', body: JSON.stringify({ action: 'housingReserve', plot, name: String(f.get('name') || '').trim(), note: String(f.get('note') || '').trim() }) })
      .then(r => r.json()).then(out => { hsMsg = out.ok ? '✓ ' + out.message : 'Not reserved: ' + out.error; if (out.ok) return load(); })
      .catch(err => { hsMsg = 'Not reserved: ' + err.message; })
      .finally(() => { hsBusy = false; housingRender(); });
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
if (typeof STATE !== 'undefined' && STATE) housingRender();
