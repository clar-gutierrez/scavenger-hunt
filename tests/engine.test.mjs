import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../engine.js';
import { COURSES, ALL } from '../data.js';
import { PUZZLES } from '../puzzles.js';
const T = Date.parse('2027-01-09T11:15:00-08:00'); // a Saturday
const hunt = (o = {}) => E.deal({ mode: 'timed', limit: 180, now: T, ...o });

test('collection is sound', () => {
  const reach = { walk: 1000, run: 3000, coast: 8000 }; // metres from the start
  for (const [k, c] of Object.entries(COURSES)) {
    const list = [...c.items, ...c.mystery, ...c.puzzles];
    assert.equal(new Set(list.map((i) => i.id)).size, list.length, k);
    for (const i of list) {
      assert.equal(ALL[i.id], i, `${i.id} has one definition`);
      assert.ok(i.title && (i.clue || i.ask) && i.counts); if (i.source) assert.ok(i.checked);
      if (i.at) assert.ok(E.distance(i.at, c.start) < reach[k], i.id);
      if (i.zone) assert.ok(c.zones[i.zone], i.id);
    }
  }
});
test('run and drive hunts are full, visit every part and use the compass', () => {
  for (const way of ['run', 'coast']) for (const [limit, n, pts] of [[120, 7, 310], [180, 8, 360]]) for (let k = 0; k < 40; k++) {
    const h = hunt({ way, limit }), c = COURSES[way], own = [...c.items, ...c.mystery, ...c.puzzles].map((i) => i.id);
    assert.equal(h.items.length, n); assert.equal(E.available(h), pts); assert.equal(h.mystery.length, 2);
    assert.ok(ids(h).every((i) => own.includes(i)));
    for (const z of Object.keys(c.zones)) assert.ok(h.items.filter((i) => ALL[i.id].zone === z).length >= 2, `${way} ${z}`);
    assert.ok([...h.items, ...h.puzzles].filter((i) => ALL[i.id].at).length >= (limit === 120 ? 1 : 2), `${way} compass`);
  }
});
test('walks are mostly downtown, with some of the park', () => {
  for (const limit of [120, 180, 240]) { const past = []; for (let k = 0; k < 20; k++) {
    const h = hunt({ limit, history: past.slice(-2) }), n = (z) => h.items.filter((i) => ALL[i.id].zone === z).length; past.push(end(h));
    assert.ok(n('downtown') >= h.items.length / 2, `${limit}: ${n('downtown')} downtown`); assert.ok(n('park') >= 1 && n('park') <= 2, `${limit}: ${n('park')} park`);
  } }
});
test('two full 3 hour runs or drives in a row share at most two', () => {
  for (const way of ['run', 'coast']) for (let k = 0; k < 40; k++) { const a = end(hunt({ way })), b = hunt({ way, history: [a] }); assert.ok(same(ids(a), ids(b)).length <= 2, `${way} ${same(ids(a), ids(b))}`); }
});
test('hunts saved before runs existed are walks', () => assert.equal(E.course({ id: '1' }), COURSES.walk));
test('Coyote Point is left out before it opens', () => { for (let k = 0; k < 40; k++) assert.ok(!ids(hunt({ way: 'run', limit: 120, now: Date.parse('2027-01-09T05:00:00-08:00') })).some((i) => ALL[i].zone === 'coyote')); });
test('medals for a 360 point hunt', () => { const h = hunt(); assert.equal(E.available(h), 360); assert.deepEqual(E.medals(h).map((m) => m.at), [140, 220, 290]); });
const same = (a, b) => a.filter((x) => b.includes(x));
const ids = (h) => E.all(h).map((i) => i.id);
const end = (h) => { E.all(h).forEach((i) => (i.foundAt = T)); return E.finish(h, T + 1); };
test('longer hunts have more to find', () => {
  for (let k = 0; k < 40; k++) for (const [limit, n, pts, min, puz] of [[120, 7, 310, 1, 1], [180, 8, 360, 2, 2], [240, 10, 450, 2, 3]]) {
    const h = hunt({ limit }), c = [...h.items, ...h.puzzles].filter((i) => ALL[i.id].at).length;
    assert.equal(h.items.length, n); assert.equal(E.available(h), pts); assert.equal(new Set(ids(h)).size, n + 3 + puz); assert.ok(c >= min && c <= 4, `${c} compass`);
    if (limit === 120) assert.ok(!ids(h).includes('camp'));
  }
});
test('three full 3 hour walks in a row share nothing, except perhaps a puzzle or a mystery in the third', () => {
  for (let k = 0; k < 40; k++) { const past = []; for (let n = 0; n < 3; n++) { const h = hunt({ history: past }); const again = same(ids(h), past.flatMap(ids)); assert.ok(again.length <= (n < 2 ? 0 : 2) && again.every((i) => ALL[i].kind || ALL[i].pts === 50), `hunt ${n + 1}: ${again}`); past.push(end(h)); } }
});
test('try-outs do not use anything up', () => assert.deepEqual(E.ranks([end(hunt({ practice: true }))]), {}));
test('finishing somewhere else costs 25, only on a timed hunt', () => {
  const f = (o, away) => { const h = hunt(o); h.items.forEach((i) => E.find(h, i.id, T)); return E.score(E.finish(h, T + 1, away), T + 1); };
  assert.equal(f({}, false), 130); assert.equal(f({}, true), 105); assert.equal(f({ mode: 'relaxed' }, true), 130);
});
test('mystery items open after 4 and 7 finds', () => {
  const h = hunt();
  const [m1, m2] = h.mystery.map((i) => i.id);
  assert.equal(E.find(h, m1, T), false);
  h.items.slice(0, 4).forEach((i) => assert.ok(E.find(h, i.id, T + 1)));
  assert.ok(E.isOpen(h, m1)); assert.ok(!E.isOpen(h, m2));
  E.find(h, m1, T + 1); E.find(h, h.items[4].id, T + 1); assert.ok(!E.isOpen(h, m2));
  E.find(h, h.items[5].id, T + 1); assert.ok(E.isOpen(h, m2));
  assert.equal(E.find(h, m1, T + 2), false, 'no double scoring');
});
test('late cost, cutoff and floor', () => {
  const h = hunt(), d = E.deadline(h);
  h.items.forEach((i) => E.find(h, i.id, T + 1));
  assert.equal(E.score(h, d), 130); assert.equal(E.score(h, d + 2.5 * E.MIN), 120); assert.equal(E.score(h, d + 999 * E.MIN), 0);
  assert.equal(E.find(h, h.mystery[0].id, E.cutoff(h)), false);
  E.finish(h, d + 999 * E.MIN); assert.equal(h.endedAt, E.cutoff(h)); assert.equal(E.lateMinutes(h), 30);
  const e = hunt(); assert.equal(E.score(e, d + 20 * E.MIN), 0);
});
test('relaxed has no clock, penalty or medal', () => { const h = hunt({ mode: 'relaxed' }); E.find(h, h.items[0].id, T); assert.equal(E.score(h, T + 1e9), 10); assert.equal(E.medal(h, T), null); assert.equal(E.deadline(h), null); });
test('garden is left out when closed', () => {
  const has = (iso, o) => Array.from({ length: 60 }, () => hunt({ now: Date.parse(iso), ...o })).some((h) => [...ids(h), ...Object.values(h.spares).flat()].includes('pagoda'));
  assert.ok(has('2027-01-09T11:15:00-08:00')); assert.ok(!has('2027-01-09T15:30:00-08:00')); assert.ok(!has('2026-12-25T12:00:00-08:00'));
  assert.ok(has('2027-01-11T10:00:00-08:00')); assert.ok(has('2026-12-25T22:00:00-08:00', { practice: true }));
  assert.equal(E.available(hunt({ now: Date.parse('2026-12-25T12:00:00-08:00') })), 360);
});
test('each item swaps once for the same points', () => {
  const h = hunt(), a = h.items.find((i) => ALL[i.id].pts === 20).id, n = E.swap(h, a);
  assert.equal(ALL[n].pts, 20); assert.equal(E.swap(h, n), null); assert.equal(E.available(h), 360);
  const b = h.items[0].id; E.find(h, b, T); assert.equal(E.swap(h, b), null);
});
test('puzzles: every answer works, every cipher decodes, clashes are real', () => {
  const all = Object.values(PUZZLES).flat(), kinds = ['riddle', 'code', 'secret', 'thread'];
  for (const [way, list] of Object.entries(PUZZLES)) for (const k of kinds) assert.ok(list.filter((p) => p.kind === k).length >= 2, `${way} ${k}`);
  for (const p of all) {
    for (const c of p.clash ?? []) assert.ok(ALL[c], `${p.id} clashes with unknown ${c}`);
    assert.ok(p.hints.length === 3 && p.hints[2].includes(p.answers[0]));
    const row = { id: p.id, foundAt: null, solvedAt: null, hints: 0 }, h = { items: [], mystery: [], puzzles: [row], limit: null };
    assert.ok(!E.solve(h, p.id, 'definitely wrong', T)); assert.ok(!E.solve(h, p.id, ' ', T)); assert.ok(!E.find(h, p.id, T), 'photo needs a solution');
    for (const a of p.answers) { row.solvedAt = null; assert.ok(E.solve(h, p.id, ` The ${a.toUpperCase()}! `, T), a); }
    assert.ok(E.find(h, p.id, T));
  }
  const back = (t, key) => { let n = 0; return t.replace(/[A-Z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 65 + 26 - key[n++ % key.length]) % 26) + 65)); };
  for (const [id, key] of [['r-prize', [1, 9, 2, 2]], ['w-fifth', [4]], ['w-doorman', [8]], ['r-hold', [7]], ['r-dance', [9]], ['c-mugshot', [2]], ['c-hold', [1, 9, 0, 6]]]) assert.equal(back(ALL[id].cipher, key), ALL[id].answers[0]);
  assert.equal(ALL['w-well'].answers[0], String(240 - 35)); assert.equal(ALL['w-camp'].answers[0], String(3 * 47)); assert.equal(ALL['w-corner'].answers[0], String((1883 - 1875) * (1887 - 1883))); assert.equal(ALL['r-fare'].answers[0], String((80 - 45) * 7));
  assert.equal(ALL['r-pier'].answers[0], String(3200 - 468 + 90)); assert.equal(ALL['c-years'].answers[0], String(1896 - 1872)); assert.equal(ALL['c-signs'].answers[0], String(1906 - 1853));
});
test('nothing in a hunt spoils its puzzles, and the letters spell the thread', () => {
  for (const [way, c] of Object.entries(COURSES)) for (const limit of c.limits) for (let k = 0; k < 40; k++) {
    const h = hunt({ way, limit }), dealt = [...ids(h), ...Object.values(h.spares).flat()], last = h.puzzles.at(-1);
    for (const p of h.puzzles) assert.deepEqual(same(ALL[p.id].clash ?? [], dealt), [], p.id);
    assert.equal(ALL[last.id].kind, 'thread'); assert.equal(h.puzzles.filter((p) => ALL[p.id].kind === 'thread').length, 1);
    if (limit === 180) assert.equal(new Set(h.puzzles.map((p) => ALL[p.id].kind)).size, 3, 'two different kinds and the thread');
    const sorted = (l) => [...l].sort().join('');
    assert.equal(sorted(h.items.map((i) => i.letter ?? '').join('')), sorted(ALL[last.id].answers[0]));
    assert.equal(E.letters(h).length, 0); h.items.forEach((i) => E.find(h, i.id, T)); assert.equal(E.letters(h).length, ALL[last.id].answers[0].length); assert.equal(E.lettersLeft(h), 0);
  }
});
test('a hint costs 5 and there are three', () => {
  const h = hunt(), p = h.puzzles[0]; h.items.forEach((i) => E.find(h, i.id, T));
  assert.ok(E.hint(h, p.id)); assert.equal(E.score(h, T), 125); assert.ok(E.hint(h, p.id)); assert.ok(E.hint(h, p.id)); assert.ok(!E.hint(h, p.id)); assert.equal(E.score(h, T), 115);
  assert.ok(E.solve(h, p.id, ALL[p.id].answers[0], T)); assert.ok(E.find(h, p.id, T)); assert.equal(E.score(h, T), 155);
});
test('a swapped item keeps its letter', () => { const h = hunt(), i = h.items.find((x) => x.letter && E.swapFor(h, x.id)), l = i.letter; E.swap(h, i.id); assert.equal(i.letter, l); });
const OWN = { lat: 37.568, lng: -122.324 }; // San Mateo station, standing in for a start the players set
test('an own start must be close enough', () => {
  assert.ok(E.fits('walk', OWN)); assert.ok(E.fits('run', OWN)); assert.ok(!E.fits('coast', OWN)); assert.ok(!E.fits('walk', { lat: 37.6, lng: -122.4 })); assert.ok(!E.fits('run', { lat: 37.55, lng: -122.32 }));
});
test('a hunt keeps its own start, and drives ignore it', () => {
  const h = hunt({ own: OWN }); assert.deepEqual(E.startOf(h), OWN); assert.equal(E.timeBack(OWN, h), 0); assert.equal(h.part, undefined);
  assert.equal(E.startOf(hunt({ way: 'coast', own: OWN })), COURSES.coast.start); assert.equal(E.startOf(hunt()), COURSES.walk.start); assert.equal(E.startOf({}), COURSES.walk.start);
});
test('runs from an own start are full, visit one part and take turns', () => {
  for (const [limit, n, pts, puz] of [[120, 7, 310, 1], [180, 8, 360, 2]]) for (let k = 0; k < 60; k++) {
    const a = hunt({ way: 'run', limit, own: OWN }), b = hunt({ way: 'run', limit, own: OWN, history: [end(a)] });
    assert.notEqual(a.part, b.part);
    for (const h of [a, b]) {
      const dealt = [...ids(h), ...Object.values(h.spares).flat()];
      assert.ok(dealt.every((i) => (!ALL[i].zone || ALL[i].zone === h.part) && ALL[i].not !== h.part));
      assert.equal(h.items.length, n); assert.equal(h.puzzles.length, puz + 1); assert.equal(E.available(h), pts);
      assert.ok(h.items.filter((i) => ALL[i.id].zone === h.part).length >= 2);
    }
  }
});
test('the path skips bad and tiny moves, and marks gaps', () => {
  const h = hunt(), p = (m) => ({ lat: OWN.lat + m / 111320, lng: OWN.lng });
  assert.ok(E.track(h, p(0), 10, T)); assert.ok(!E.track(h, p(5), 10, T + 5000)); assert.ok(!E.track(h, p(50), 200, T + 9000)); assert.ok(E.track(h, p(50), 10, T + 40000)); assert.ok(E.track(h, p(100), 10, T + 80000));
  assert.ok(E.track(h, p(600), 10, T + 600000)); assert.ok(E.track(h, p(650), 10, T + 640000));
  const x = E.pieces(h.trail); assert.deepEqual(x.map((q) => q.gap), [false, true, false]); assert.ok(Math.abs(E.length(x[0].points) - 100) < 3);
  assert.deepEqual(E.pieces([]), []); assert.deepEqual(E.pieces(undefined), []); assert.deepEqual(E.simplify([]), []);
});
test('a finished path is smaller but the same shape, with the same gaps', () => {
  const trail = []; let t = 0;
  for (let k = 0; k <= 300; k++) { t += k === 150 ? 900 : 12; trail.push([37.56 + (k * 15 + (k >= 150 ? 400 : 0)) / 111320, -122.32 + Math.sin(k / 30) / 1000, t]); }
  const s = E.simplify(trail), sum = (l) => E.pieces(l).filter((x) => !x.gap).reduce((a, x) => a + E.length(x.points), 0);
  assert.ok(s.length < 120, `${s.length}`); assert.equal(E.pieces(s).filter((x) => x.gap).length, 1); assert.ok(Math.abs(sum(s) - sum(trail)) < sum(trail) * 0.02);
});
test('a find remembers where it was', () => { const h = hunt(); E.find(h, h.items[0].id, T, OWN); E.find(h, h.items[1].id, T); assert.deepEqual(h.items[0].where, [37.568, -122.324]); assert.equal(h.items[1].where, undefined); });
test('retired places are never dealt, but past hunts can still name them', () => {
  const gone = Object.values(ALL).filter((i) => i.retired).map((i) => i.id); assert.deepEqual(gone.sort(), ['arrow', 'liar', 'w-older']);
  for (let k = 0; k < 100; k++) { const h = hunt({ limit: 240 }); assert.deepEqual(same(gone, [...ids(h), ...Object.values(h.spares).flat()]), []); }
});
test('the bank arrow points at the bank', () => assert.ok(E.distance(ALL.bank.at, { lat: 37.566267, lng: -122.323555 }) < 15));
test('sunset in San Mateo', () => {
  const near = (a, iso) => assert.ok(Math.abs(a - Date.parse(iso)) < 4 * E.MIN, new Date(a).toISOString());
  near(E.sunset(T), '2027-01-09T17:09:00-08:00'); near(E.sunset(Date.parse('2027-06-21T12:00:00-07:00')), '2027-06-21T20:34:00-07:00');
  near(E.sunset(Date.parse('2026-12-25T21:00:00-08:00')), '2026-12-25T16:56:00-08:00');
  assert.equal(E.startProblem('timed', 180, T), ''); assert.equal(E.startProblem('timed', 240, T + 180 * E.MIN), 'sunset');
  assert.equal(E.startProblem('relaxed', null, Date.parse('2027-01-09T21:00:00-08:00')), 'dark');
  assert.equal(E.startProblem('relaxed', null, Date.parse('2027-01-09T05:00:00-08:00')), 'dark');
});
test('directions', () => {
  const s = { lat: 37.5628, lng: -122.3222 };
  assert.equal(E.compass(E.bearing(s, ALL.pumphouse.at)), 'south-east'); assert.equal(E.compass(E.bearing(s, ALL.phone.at)), 'north'); assert.equal(E.compass(E.bearing(s, ALL.camp.at)), 'west');
  assert.equal(E.timeBack(s, {}), 0); assert.ok(E.timeBack(ALL.camp.at, {}) > 5 && E.timeBack(ALL.camp.at, {}) < 15);
  const coast = E.timeBack(ALL['c-memorial'].at, { way: 'coast' }), run = E.timeBack(ALL['r-pacific'].at, { way: 'run' });
  assert.ok(coast >= 20 && coast <= 35, `harbor ${coast}`); assert.ok(run >= 20 && run <= 35, `run ${run}`);
});
