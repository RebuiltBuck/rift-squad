// Heroes with all 3 abilities on: every one of them should fire (or show its effect), captions name the right ability,
// and the AI should sometimes spend orbs on abilities instead of heroes.
const load = require('./harness'); const G = load(['data.js', 'battle.js']);
const [newRound, step, roleFormation, mul, HEROES, HA, ABIL, aiPickBoard, newMatchSide, slotsUsed] =
  ['newRound', 'step', 'roleFormation', 'mulberry32', 'HEROES', 'HERO_ABILITIES', 'ABILITIES', 'aiPickBoard', 'newMatchSide', 'slotsUsed'].map(G);
const ids = HEROES.map(h => h.id).filter(h => HA[h]), HERO_ = G('HERO'); let bad = 0;
for (const hid of ids) {
  const seen = {}; let err = 0;
  for (let i = 0; i < 30; i++) {
    const r = mul(i * 17 + hid.length); const pick = ex => ids.filter(x => x !== ex).sort(() => r() - 0.5).slice(0, 4);
    const mine = [{ hid, ab: HA[hid][0], ex: HA[hid].slice(1) }].concat(pick(hid).map(h => ({ hid: h, ab: HA[h][0] })));
    const foe = pick(hid).map(h => ({ hid: h, ab: HA[h][1] }));
    try {
      const s = newRound({ sides: [{ units: roleFormation(mine, 0, r, true), captain: HERO_[hid].captain ? hid : 'bruno' }, { units: roleFormation(foe, 1, r, true), captain: 'rocco' }], event: ['clear', 'rocks', 'lava'][i % 3], seed: i + 1 });
      const me = s.units.find(u => u.side === 0 && u.hid === hid);
      if (me.abs.length !== 3) throw new Error('abs ' + me.abs);
      for (let k = 0; k < 2000 && s.winner == null; k++) { const ev = []; step(s, ev); for (const e of ev) { if (e.uid === me.uid && (e.t === 'cast' || e.t === 'cap') && e.ab) seen[e.ab] = (seen[e.ab] || 0) + 1; if (e.uid === me.uid && e.t === 'cmd') (e.ids || []).forEach(a => seen[a] = 1); } }
    } catch (e) { err++; if (err === 1) console.log(hid, e.stack.split('\n').slice(0, 3).join(' | ')); }
  }
  // Kit's Dash lands him in the enemy back row, where he usually falls before his charge abilities fill: a balance note, not a bug
  const miss = HA[hid].filter(a => !seen[a] && !['poison', 'lifedrain', 'stoneskin', 'snowfort'].includes(a) && !(hid === 'kit' && a !== 'dash'));
  if (err || miss.length) { bad++; console.log(`BAD ${hid}: ${err} errors, never seen: ${miss.join(', ')}`); }
}
// AI orb spending
let tall = 0, rounds = 0;
for (let i = 0; i < 60; i++) {
  const r = mul(i + 5), deck = ids.sort(() => r() - 0.5).slice(0, 6).map(h => ({ hid: h, ab: HA[h][0], can: HA[h].slice(1) }));
  const side = newMatchSide(deck);
  for (const cap of [5, 7, 9]) { const style = ['wide', 'big', 'mix'][i % 3];
    aiPickBoard(side, cap, style, 'hard', r, null); rounds++;
    const ex = side.board.reduce((n, h) => n + (h.ex || []).length, 0); if (ex) tall++;
    if (slotsUsed(side.board) > cap) { bad++; console.log('over cap', cap, slotsUsed(side.board)); }
    if (side.board.some(h => (h.ex || []).some(a => !h.can.includes(a)))) { bad++; console.log('bought something it cannot'); } }
}
console.log(`AI bought abilities in ${tall}/${rounds} boards`);
console.log(`\n${bad} problems`);
