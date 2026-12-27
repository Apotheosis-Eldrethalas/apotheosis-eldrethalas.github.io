/* Officer > Loot addon: the roster as an import for KonasAddon's Rolling (Gargul) module, so the loot master's addon
   knows who is a Core primary main, a Core secondary main, an Initiate, or everyone else (Casual).
   Format, one per line:  name-realm:group   (realm as its slug; the addon matches it to in-game names).
   Groups: primary / secondary / initiate / casual. Super-roll = primary only; main-spec 100/99 = primary + secondary first,
   then everyone else (Initiates included); transmog = the same for everyone. */
function lootAddonLines() {
  const out = [], seen = new Set();
  const add = (t, g) => { if (!t || !t.name) return; const k = (t.name + '-' + (t.realm || 'eldrethalas')).toLowerCase();
    if (seen.has(k)) return; seen.add(k); out.push({ k, g, t }); };
  const roster = (STATE && STATE.roster) || [];
  roster.forEach(p => {
    if (p.raid && p.status !== 'Initiate') { add(p.main, 'primary'); (p.alts || []).forEach(a => add(a, 'secondary')); }
    else if (p.raid) { add(p.main, 'initiate'); (p.alts || []).forEach(a => add(a, 'initiate')); }
    else { add(p.main, 'casual'); (p.alts || []).forEach(a => add(a, 'casual')); }
  });
  roster.forEach(p => (p.extras || []).forEach(a => add(a, 'casual')));   // alts
  return out;
}

function lootAddonRender() {
  const el = document.getElementById('la-body'); if (!el || !STATE) return;
  const lines = lootAddonLines(), by = g => lines.filter(x => x.g === g);
  // Raidbots sim upgrades (best % per item over the guild's sims) and remaining BiS, only for characters on the list
  const extra = [];
  let nSim = 0, nBis = 0;
  lines.forEach(x => {
    const best = {};
    (typeof simsOf === 'function' ? simsOf(x.t) : []).forEach(sm => (sm.rows || []).forEach(r => { if (r.id && r.pct > 0 && (best[r.id] == null || r.pct > best[r.id])) best[r.id] = r.pct; }));
    const ids = Object.keys(best);
    if (ids.length) { extra.push('@sim ' + x.k + ':' + ids.map(id => id + '=' + (Math.round(best[id] * 100) / 100)).join(',')); nSim++; }
    const bis = ((x.t.bis && x.t.bis.need) || []).map(n => String(n.item || '').replace(/[|\r\n]/g, ' ').trim()).filter(Boolean);
    if (bis.length) { extra.push('@bis ' + x.k + ':' + bis.join('|')); nBis++; }
  });
  const text = '# Apotheosis roster for KonasAddon Rolling (' + new Date().toISOString().slice(0, 10) + ')\n' + lines.map(x => x.k + ':' + x.g).join('\n') + (extra.length ? '\n' + extra.join('\n') : '');
  const LABEL = { primary: 'Core: primary mains', secondary: 'Core: secondary mains', initiate: 'Initiates', casual: 'Everyone else (Casual / alts)' };
  el.innerHTML = `<div class="card"><div class="card-head"><h2>Loot addon import</h2><span class="hint">${lines.length} characters &middot; sims for ${nSim} &middot; BiS lists for ${nBis}</span></div>
    <p class="lead">For the loot master running the <a href="#addons" data-tab="addons">Rolls</a> addon (or Kona's Addon). Copy this, then in game: <b>/apoth roll</b> &rarr; <b>Import roster</b> &rarr; paste &rarr; Accept. It tells the addon who is a primary main, secondary main, Initiate or anyone else, so rolls are ranked by the loot rules. It also carries each character's <b>Raidbots sim %</b> per item and their <b>BiS list</b>, shown next to their roll. Re-import after roster changes or new sims.</p>
    <p><button type="button" class="rb-btn big" data-copy="${esc(text)}">Copy the import</button></p>
    <div class="la-groups">${['primary', 'secondary', 'initiate', 'casual'].map(g => `<div class="la-g"><h4>${LABEL[g]} <span class="hint">${by(g).length}</span></h4>
      <div class="la-names">${by(g).map(x => nameHtml(x.t)).join('') || '<span class="hint">none</span>'}</div></div>`).join('')}</div>
    <details style="margin-top:10px"><summary class="hint">Show the text</summary><textarea class="la-text" readonly rows="10">${esc(text)}</textarea></details></div>`;
}
