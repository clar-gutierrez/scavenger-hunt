import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../engine.js';
import { ITEMS, MYSTERY, SPARES, ALL } from '../data.js';
const T = Date.parse('2027-01-09T11:15:00-08:00'); // a Saturday
const hunt = (o = {}) => E.deal({ mode: 'timed', limit: 180, now: T, ...o });

test('collection is sound', () => {
  const ids = [...ITEMS, ...MYSTERY, ...SPARES].map((i) => i.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const i of Object.values(ALL)) { assert.ok(i.title && i.clue && i.counts); if (i.source) assert.ok(i.checked); if (i.at) assert.ok(E.distance(i.at, { lat: 37.5628, lng: -122.3222 }) < 1000); }
});
test('medals for a 280 point hunt', () => { const h = hunt(); assert.equal(E.available(h), 280); assert.deepEqual(E.medals(h).map((m) => m.at), [110, 170, 220]); });
test('2 hour hunt is shorter', () => { const h = hunt({ limit: 120 }); assert.equal(h.items.length, 8); assert.equal(E.available(h), 230); });
test('mystery items open after 4 and 7 finds', () => {
  const h = hunt();
  assert.equal(E.find(h, 'pumphouse', T), false);
  h.items.slice(0, 4).forEach((i) => assert.ok(E.find(h, i.id, T + 1)));
  assert.ok(E.isOpen(h, 'pumphouse')); assert.ok(!E.isOpen(h, 'poster'));
  E.find(h, 'pumphouse', T + 1); E.find(h, h.items[4].id, T + 1); assert.ok(!E.isOpen(h, 'poster'));
  E.find(h, h.items[5].id, T + 1); assert.ok(E.isOpen(h, 'poster'));
  assert.equal(E.find(h, 'pumphouse', T + 2), false, 'no double scoring');
});
test('late cost, cutoff and floor', () => {
  const h = hunt(), d = E.deadline(h);
  h.items.forEach((i) => E.find(h, i.id, T + 1));
  assert.equal(E.score(h, d), 180); assert.equal(E.score(h, d + 2.5 * E.MIN), 170); assert.equal(E.score(h, d + 999 * E.MIN), 30);
  assert.equal(E.find(h, 'pumphouse', E.cutoff(h)), false);
  E.finish(h, d + 999 * E.MIN); assert.equal(h.endedAt, E.cutoff(h)); assert.equal(E.lateMinutes(h), 30);
  const e = hunt(); assert.equal(E.score(e, d + 20 * E.MIN), 0);
});
test('relaxed has no clock, penalty or medal', () => { const h = hunt({ mode: 'relaxed' }); E.find(h, 'giraffe', T); assert.equal(E.score(h, T + 1e9), 10); assert.equal(E.medal(h, T), null); assert.equal(E.deadline(h), null); });
test('garden is left out when closed', () => {
  const has = (iso, o) => hunt({ now: Date.parse(iso), ...o }).items.some((i) => i.id === 'pagoda');
  assert.ok(has('2027-01-09T11:15:00-08:00')); assert.ok(!has('2027-01-09T15:30:00-08:00')); assert.ok(!has('2026-12-25T12:00:00-08:00'));
  assert.ok(has('2027-01-11T10:00:00-08:00')); assert.ok(has('2026-12-25T22:00:00-08:00', { practice: true }));
  assert.equal(E.available(hunt({ now: Date.parse('2026-12-25T12:00:00-08:00') })), 280);
});
test('found items are replaced next time, and none repeat', () => {
  const h = hunt({ seen: ['giraffe', 'shadow', 'dog', 'poppy', 'pagoda', 'reflection'] }), ids = h.items.map((i) => i.id);
  assert.ok(!ids.includes('giraffe') && !ids.includes('dog') && !ids.includes('poppy')); assert.equal(new Set(ids).size, 10); assert.equal(E.available(h), 280);
});
test('each item swaps once for the same points', () => {
  const h = hunt(), n = E.swap(h, 'dog');
  assert.equal(ALL[n].pts, 20); assert.equal(E.swap(h, n), null); assert.equal(E.available(h), 280);
  E.find(h, 'roof', T); assert.equal(E.swap(h, 'roof'), null);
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
  assert.equal(E.walkBack(s), 0); assert.ok(E.walkBack(ALL.camp.at) > 5 && E.walkBack(ALL.camp.at) < 15);
});
