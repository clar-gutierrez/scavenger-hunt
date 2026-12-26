import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../engine.js';
import { COURSES, ALL } from '../data.js';
const T = Date.parse('2027-01-09T11:15:00-08:00'); // a Saturday
const hunt = (o = {}) => E.deal({ mode: 'timed', limit: 180, now: T, ...o });

test('collection is sound', () => {
  const reach = { walk: 1000, run: 3000, coast: 8000 }; // metres from the start
  for (const [k, c] of Object.entries(COURSES)) {
    const list = [...c.items, ...c.mystery];
    assert.equal(new Set(list.map((i) => i.id)).size, list.length, k);
    for (const i of list) {
      assert.equal(ALL[i.id], i, `${i.id} has one definition`);
      assert.ok(i.title && i.clue && i.counts); if (i.source) assert.ok(i.checked);
      if (i.at) assert.ok(E.distance(i.at, c.start) < reach[k], i.id);
      if (i.zone) assert.ok(c.zones[i.zone], i.id);
    }
  }
});
test('run and drive hunts are full, visit every part and use the compass', () => {
  for (const way of ['run', 'coast']) for (const [limit, n, pts] of [[120, 8, 230], [180, 10, 280]]) for (let k = 0; k < 40; k++) {
    const h = hunt({ way, limit }), c = COURSES[way], own = [...c.items, ...c.mystery].map((i) => i.id);
    assert.equal(h.items.length, n); assert.equal(E.available(h), pts); assert.equal(h.mystery.length, 2);
    assert.ok(ids(h).every((i) => own.includes(i)));
    for (const z of Object.keys(c.zones)) assert.ok(h.items.filter((i) => ALL[i.id].zone === z).length >= 2, `${way} ${z}`);
    assert.ok(h.items.filter((i) => ALL[i.id].at).length >= (limit === 120 ? 1 : 2), `${way} compass`);
  }
});
test('two full 3 hour runs or drives in a row share at most two', () => {
  for (const way of ['run', 'coast']) for (let k = 0; k < 40; k++) { const a = end(hunt({ way })), b = hunt({ way, history: [a] }); assert.ok(same(ids(a), ids(b)).length <= 2, `${way} ${same(ids(a), ids(b))}`); }
});
test('hunts saved before runs existed are walks', () => assert.equal(E.course({ id: '1' }), COURSES.walk));
test('Coyote Point is left out before it opens', () => { for (let k = 0; k < 40; k++) assert.ok(!ids(hunt({ way: 'run', limit: 120, now: Date.parse('2027-01-09T05:00:00-08:00') })).some((i) => ALL[i].zone === 'coyote')); });
test('medals for a 280 point hunt', () => { const h = hunt(); assert.equal(E.available(h), 280); assert.deepEqual(E.medals(h).map((m) => m.at), [110, 170, 220]); });
const same = (a, b) => a.filter((x) => b.includes(x));
const ids = (h) => [...h.items, ...h.mystery].map((i) => i.id);
const end = (h) => { h.items.concat(h.mystery).forEach((i) => (i.foundAt = T)); return E.finish(h, T + 1); };
test('longer hunts have more to find', () => {
  for (let k = 0; k < 40; k++) for (const [limit, n, pts, min] of [[120, 8, 230, 1], [180, 10, 280, 2], [240, 12, 330, 2]]) {
    const h = hunt({ limit }), c = h.items.filter((i) => ALL[i.id].at).length;
    assert.equal(h.items.length, n); assert.equal(E.available(h), pts); assert.equal(new Set(ids(h)).size, n + 2); assert.ok(c >= min && c <= 4, `${c} compass`);
    if (limit === 120) assert.ok(!ids(h).includes('camp'));
  }
});
test('three full 3 hour hunts in a row share nothing', () => {
  for (let k = 0; k < 40; k++) { const past = []; for (let n = 0; n < 3; n++) { const h = hunt({ history: past }); assert.deepEqual(same(ids(h), past.flatMap(ids)), [], `hunt ${n + 1}`); past.push(end(h)); } }
});
test('try-outs do not use anything up', () => assert.deepEqual(E.ranks([end(hunt({ practice: true }))]), {}));
test('finishing somewhere else costs 25, only on a timed hunt', () => {
  const f = (o, away) => { const h = hunt(o); h.items.forEach((i) => E.find(h, i.id, T)); return E.score(E.finish(h, T + 1, away), T + 1); };
  assert.equal(f({}, false), 180); assert.equal(f({}, true), 155); assert.equal(f({ mode: 'relaxed' }, true), 180);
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
  assert.equal(E.score(h, d), 180); assert.equal(E.score(h, d + 2.5 * E.MIN), 170); assert.equal(E.score(h, d + 999 * E.MIN), 30);
  assert.equal(E.find(h, h.mystery[0].id, E.cutoff(h)), false);
  E.finish(h, d + 999 * E.MIN); assert.equal(h.endedAt, E.cutoff(h)); assert.equal(E.lateMinutes(h), 30);
  const e = hunt(); assert.equal(E.score(e, d + 20 * E.MIN), 0);
});
test('relaxed has no clock, penalty or medal', () => { const h = hunt({ mode: 'relaxed' }); E.find(h, h.items[0].id, T); assert.equal(E.score(h, T + 1e9), 10); assert.equal(E.medal(h, T), null); assert.equal(E.deadline(h), null); });
test('garden is left out when closed', () => {
  const has = (iso, o) => Array.from({ length: 60 }, () => hunt({ now: Date.parse(iso), ...o })).some((h) => [...ids(h), ...Object.values(h.spares).flat()].includes('pagoda'));
  assert.ok(has('2027-01-09T11:15:00-08:00')); assert.ok(!has('2027-01-09T15:30:00-08:00')); assert.ok(!has('2026-12-25T12:00:00-08:00'));
  assert.ok(has('2027-01-11T10:00:00-08:00')); assert.ok(has('2026-12-25T22:00:00-08:00', { practice: true }));
  assert.equal(E.available(hunt({ now: Date.parse('2026-12-25T12:00:00-08:00') })), 280);
});
test('each item swaps once for the same points', () => {
  const h = hunt(), a = h.items.find((i) => ALL[i.id].pts === 20).id, n = E.swap(h, a);
  assert.equal(ALL[n].pts, 20); assert.equal(E.swap(h, n), null); assert.equal(E.available(h), 280);
  const b = h.items[0].id; E.find(h, b, T); assert.equal(E.swap(h, b), null);
});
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
