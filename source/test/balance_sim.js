// Rough balance check: AI vs AI matches with random squads. Prints captain and hero win rates.
// node test/balance_sim.js [matches] [seed]
const load = require('./harness'); const G = load(['data.js', 'battle.js']);
const [simulateMatch, HA, HEROES, HERO, mul] = ['simulateMatch', 'HERO_ABILITIES', 'HEROES', 'HERO', 'mulberry32'].map(G);
const N = +(process.argv[2] || 600), SEED = +(process.argv[3] || 1);
const all = HEROES.filter(h => !h.boss && HA[h.id]).map(h => h.id), caps = all.filter(h => HERO[h].captain);
const st = {}; const add = (h, w) => { const o = st[h] = st[h] || { n: 0, w: 0, capN: 0, capW: 0 }; o.n++; o.w += w; };
const capSt = {}; let rounds = 0, len = 0; const events = ['clear', 'rocks', 'lava', 'ice', 'storm'];
for (let i = 0; i < N; i++) {
  const r = mul(SEED * 7919 + i);
  const deck = () => { const c = caps[Math.floor(r() * caps.length)], rest = all.filter(h => h !== c).sort(() => r() - 0.5).slice(0, 5);
    return [c, ...rest].map((h, k) => ({ hid: h, ab: HA[h][Math.floor(r() * 3)], can: k === 0 ? HA[h] : [] })).map(d => (d.can = d.can.filter(a => a !== d.ab), d)); };
  const d0 = deck(), d1 = deck();
  const styles = ['mix', 'wide', 'big']; const res = simulateMatch(d0, d1, 'hard', 'hard', { event: events[i % events.length], variant: 0, styles: [styles[i % 3], styles[(i + 1) % 3]] }, i + 1);
  const w0 = res.winner === 0 ? 1 : res.winner === 1 ? 0 : 0.5;
  d0.forEach(d => add(d.hid, w0)); d1.forEach(d => add(d.hid, 1 - w0));
  for (const [d, w] of [[d0, w0], [d1, 1 - w0]]) { const c = capSt[d[0].hid] = capSt[d[0].hid] || { n: 0, w: 0, ab: {} }; c.n++; c.w += w; const a = c.ab[d[0].ab] = c.ab[d[0].ab] || { n: 0, w: 0 }; a.n++; a.w += w; }
  if (res.rounds) { rounds += res.rounds.length || 0; }
}
const pct = (w, n) => (n ? Math.round(w / n * 100) : 0) + '%';
console.log('CAPTAINS (as captain)');
Object.entries(capSt).sort((a, b) => b[1].w / b[1].n - a[1].w / a[1].n).forEach(([h, o]) => console.log(`  ${h.padEnd(7)} ${pct(o.w, o.n).padStart(4)} of ${o.n}   free ability: ${Object.entries(o.ab).map(([a, x]) => a + ' ' + pct(x.w, x.n)).join(', ')}`));
console.log('HEROES (in squad)');
Object.entries(st).sort((a, b) => b[1].w / b[1].n - a[1].w / a[1].n).forEach(([h, o]) => console.log(`  ${h.padEnd(7)} ${pct(o.w, o.n).padStart(4)} of ${o.n}  cost ${HERO[h].cost} hp ${HERO[h].hp} dmg ${HERO[h].dmg} as ${HERO[h].as} rng ${HERO[h].rng}`));
