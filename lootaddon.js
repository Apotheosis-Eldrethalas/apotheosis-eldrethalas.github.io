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
  const text = '# Apotheosis roster for KonasAddon Rolling (' + new Date().toISOString().slice(0, 10) + ')\n' + lines.map(x => x.k + ':' + x.g).join('\n');
  const LABEL = { primary: 'Core: primary mains', secondary: 'Core: secondary mains', initiate: 'Initiates', casual: 'Everyone else (Casual / alts)' };
  el.innerHTML = `<div class="card"><div class="card-head"><h2>Loot addon import</h2><span class="hint">${lines.length} characters from the roster</span></div>
    <p class="lead">For the loot master running <b>KonasAddon &rarr; Gargul / Rolling</b>. Copy this, then in game: <b>/kona</b> &rarr; Gargul / Rolling &rarr; <b>Import from the guild site</b> &rarr; paste &rarr; Accept. It tells the addon who is a primary main, secondary main, Initiate or anyone else, so rolls are ranked by the loot rules. Re-import after roster changes.</p>
    <p><button type="button" class="rb-btn big" data-copy="${esc(text)}">Copy the import</button></p>
    <div class="la-groups">${['primary', 'secondary', 'initiate', 'casual'].map(g => `<div class="la-g"><h4>${LABEL[g]} <span class="hint">${by(g).length}</span></h4>
      <div class="la-names">${by(g).map(x => nameHtml(x.t)).join('') || '<span class="hint">none</span>'}</div></div>`).join('')}</div>
    <details style="margin-top:10px"><summary class="hint">Show the text</summary><textarea class="la-text" readonly rows="10">${esc(text)}</textarea></details></div>`;
}
