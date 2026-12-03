// =====================================================================
//  save.js — 4 ranuras de guardado (localStorage), autoguardado,
//  exportar a archivo .json e importar desde archivo
// =====================================================================
const SAVE_KEY = n => 'ms_slot_' + n;
function snapshot() {
  const p = player;
  return { v: 3, game: 'GTA Madrid Stories', date: Date.now(), mode: G.mode, diff: G.diff == null ? 1 : G.diff, story: { next: STORY.next, done: STORY.done.slice() }, unlocked: G.unlocked, hour: G.hour, wx: WX.cur, playTime: G.playTime,
    p: { x: p.x, z: p.z, h: p.h, cash: p.cash, bank: p.bank, exp: p.exp, level: p.level, hp: p.hp, armor: p.armor, owned: Object.assign({}, p.owned), ammo: Object.assign({}, p.ammo), mag: Object.assign({}, p.mag), wid: p.wid, look: Object.assign({}, p.look), stats: Object.assign({}, p.stats) } };
}
function snapshotLife(d) { d.p.skills = Object.assign({}, player.skills || {}); d.p.garage = (player.garage || []).slice(); d.p.props = Object.assign({}, player.props || {}); d.p.shares = Object.assign({}, player.shares || {}); d.p.friends = Object.assign({}, player.friends || {}); d.p.turf = Object.assign({}, player.turf || {}); d.p.hunger = player.hunger; d.p.fatigue = player.fatigue; d.p.ach = Object.assign({}, player.ach || {}); d.p.cnt = Object.assign({}, player.cnt || {}); d.p.decimos = (player.decimos || []).slice(); d.p.radar = player.radar || 0; d.p.puntos = player.puntos == null ? 12 : player.puntos; d.p.phoneSkin = player.phoneSkin || 0; d.p.buds = player.buds || 0; return d; }
function validSave(d) { return d && typeof d === 'object' && d.p && typeof d.p.x === 'number' && (d.mode === 'story' || d.mode === 'sandbox'); }
function canSave() { if (MISSION.active) return 'No puedes guardar durante una misión.'; if (G.wanted) return 'No puedes guardar con la policía buscándote.'; if (player.veh && player.veh.d.air && player.veh.y > 2) return 'No puedes guardar volando.'; if (player.dead) return 'No puedes guardar ahora.'; return null; }
function saveSlot(n) { const why = canSave(); if (why) { notify(why); return false; } const ok = store.set(SAVE_KEY(n), snapshotLife(snapshot())); G.slot = n; if (store.persistent()) notify('Partida guardada en la ranura ' + n + '.'); else { notify('💾 Guardada en la ranura ' + n + '. Tu navegador bloquea el almacenamiento, así que te descargo una copia (.json). Para seguir otro día: Cargar → Importar.', 8); exportSlot(n); } return ok; }
function readSlot(n) { const d = store.get(SAVE_KEY(n), null); return validSave(d) ? d : null; }
function deleteSlot(n) { store.del(SAVE_KEY(n)); }
function autoSave() { if (G.state !== 'play') return; setTimeout(() => { if (canSave()) return; store.set(SAVE_KEY(G.slot || 1), snapshotLife(snapshot())); store.set('ms_last', G.slot || 1); UI.toast('💾 Autoguardado (ranura ' + (G.slot || 1) + ')'); }, 6000); }
function exportSlot(n) {
  const d = readSlot(n); if (!d) { notify('La ranura ' + n + ' está vacía.'); return; }
  const blob = new Blob([JSON.stringify(d, null, 1)], { type: 'application/json' }), a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'madrid-stories-ranura' + n + '.json'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function importSlot(n, done) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
  inp.onchange = () => {
    const f = inp.files[0]; if (!f) return; const r = new FileReader();
    r.onload = () => { try { const d = JSON.parse(r.result); if (!validSave(d)) throw 0; store.set(SAVE_KEY(n), d); UI.toast('Partida importada en la ranura ' + n); done && done(); } catch (e) { UI.toast('⚠ Archivo de partida no válido'); } };
    r.readAsText(f);
  };
  inp.click();
}
function slotInfo(d) {
  if (!d) return null;
  const M = d.mode === 'story' ? (MISSIONS.find(m => m.id === d.story.next) || { title: 'Historia completada' }) : null;
  const t = Math.floor((d.playTime || 0) / 60);
  return { mode: d.mode === 'story' ? 'Historia' : 'Sandbox', mission: M ? (M.id ? 'Siguiente: ' + M.title : M.title) : 'Juego libre', cash: d.p.cash, level: d.p.level || 1, date: new Date(d.date).toLocaleString('es-ES'), time: (t / 60 | 0) + 'h ' + (t % 60) + 'min', pct: d.mode === 'story' ? Math.round(d.story.done.length / MISSIONS.length * 100) : null };
}
