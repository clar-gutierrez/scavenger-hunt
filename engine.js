// Game rules, with no screen or storage code, so they can be tested on their own.
import { ALL, START, COURSES } from './data.js';

export const MIN = 60000;
export const LATE_COST = 5;
export const LATE_MAX = 30;
export const AWAY_COST = 25; // finishing a timed hunt somewhere other than the finish
export const NEAR = 100;     // metres that count as being there
const UNLOCK = [4, 7];       // finds needed to open each mystery item
export const HINT_COST = 5;
// How many 10, 20 and 30 point items each hunt gets, how many should use the compass, and how many puzzles come with them.
export const SIZES = { 120: { 10: 3, 20: 3, 30: 1, compass: 1, puzzles: 1 }, 180: { 10: 4, 20: 3, 30: 1, compass: 2, puzzles: 2 }, 240: { 10: 4, 20: 4, 30: 2, compass: 2, puzzles: 3 } };
const ZONE_MIN = 2;           // finds dealt in each part of a longer route
export const course = (h) => COURSES[h?.way] ?? COURSES.walk; // hunts saved before runs existed were all walks
const TZ = 'America/Los_Angeles';

function local(t) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: TZ, hourCycle: 'h23', weekday: 'short', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(t).map((x) => [x.type, x.value]));
  return { md: `${p.month}-${p.day}`, weekend: p.weekday === 'Sat' || p.weekday === 'Sun', hour: +p.hour + +p.minute / 60 };
}

// Hours the place is open during the hunt. Places without hours are always open.
export function openHours(item, start, hours) {
  if (!item.hours) return Infinity;
  const l = local(start);
  if (item.hours.closed?.includes(l.md)) return 0;
  const [open, close] = l.weekend ? item.hours.weekend : item.hours.weekday;
  return Math.max(0, Math.min(close, l.hour + hours) - Math.max(open, l.hour));
}

export function sunset(t, lat = START.lat, lng = START.lng) { return sun(t, lat, lng, 1); }
export function sunrise(t, lat = START.lat, lng = START.lng) { return sun(t, lat, lng, -1); }
function sun(t, lat, lng, side) {
  const r = Math.PI / 180;
  const n = Math.round(t / 86400000 + 2440587.5 - 2451545 - 0.0009 + lng / 360);
  const noon = n + 0.0009 - lng / 360;
  const M = (357.5291 + 0.98560028 * noon) % 360;
  const C = 1.9148 * Math.sin(M * r) + 0.02 * Math.sin(2 * M * r) + 0.0003 * Math.sin(3 * M * r);
  const L = (M + C + 282.9372) % 360;
  const transit = noon + 0.0053 * Math.sin(M * r) - 0.0069 * Math.sin(2 * L * r);
  const dec = Math.asin(Math.sin(L * r) * Math.sin(23.44 * r));
  const w = Math.acos((Math.sin(-0.833 * r) - Math.sin(lat * r) * Math.sin(dec)) / (Math.cos(lat * r) * Math.cos(dec))) / r;
  return (transit + side * w / 360 + 2451545 - 2440587.5) * 86400000;
}

// Why a hunt can't start now, or '' when it can.
export function startProblem(mode, limit, now) {
  const set = sunset(now);
  if (now < sunrise(now) || now > set) return 'dark';
  if (mode === 'timed' ? now + limit * MIN > set : set - now < 60 * MIN) return 'sunset';
  return '';
}

// Things found before come back last, and things dealt but not found come back second to last.
export function ranks(history) {
  const r = {};
  for (const h of history) {
    if (h.practice) continue;
    for (const id of h.swapped ?? []) r[id] = Math.max(r[id] ?? 0, 1);
    for (const i of [...all(h)]) r[i.id] = Math.max(r[i.id] ?? 0, i.foundAt ? 3 : 1);
  }
  return r;
}
// One puzzle of each kind before a second of any kind, plus the thread that runs through the hunt.
function pickPuzzles(list, count, letters, order) {
  const thread = order(list.filter((p) => p.kind === 'thread' && p.answers[0].length <= letters))[0], picked = [thread];
  const fits = (p) => !picked.some((q) => q === p || q.clash?.includes(p.id) || p.clash?.includes(q.id));
  for (const p of order(list.filter((p) => p.kind !== 'thread'))) if (picked.length <= count && fits(p) && !picked.some((q) => q.kind === p.kind)) picked.push(p);
  for (const p of order(list.filter((p) => p.kind !== 'thread'))) if (picked.length <= count && fits(p)) picked.push(p);
  return [...picked.slice(1), thread];
}
export function deal({ way = 'walk', mode, limit, now, history = [], practice = false, random = Math.random }) {
  const { items: ITEMS, mystery: MYSTERY, puzzles: PUZZLES, zones } = COURSES[way];
  const size = SIZES[mode === 'timed' ? limit : 180], hours = mode === 'timed' ? limit / 60 : 4, rank = ranks(history);
  const open = (i) => (practice || openHours(i, now, hours) >= 0.75) && !(i.long && mode === 'timed' && limit === 120);
  const shuffled = (list) => list.map((i) => [(rank[i.id] ?? 0) * 10 + random(), i]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const puzzles = pickPuzzles(PUZZLES.filter(open), size.puzzles, size[10] + size[20] + size[30] - 1, shuffled);
  const spoilt = puzzles.flatMap((p) => p.clash ?? []);
  const usable = ITEMS.filter((i) => open(i) && !spoilt.includes(i.id));
  let best = null;
  for (let n = 0; n < 300; n++) { // deal many hands and keep the freshest, best mixed one
    const groups = [10, 20, 30].map((p) => shuffled(usable.filter((i) => i.pts === p)));
    if (n % 2) groups.forEach((g, k) => { const j = g.findIndex((i, x) => i.at && x >= size[(k + 1) * 10]); if (j > 0 && random() < 0.5) g.unshift(...g.splice(j, 1)); });
    const hand = groups.flatMap((g, k) => g.slice(0, size[(k + 1) * 10]));
    const compass = hand.filter((i) => i.at).length, anywhere = hand.filter((i) => i.anywhere).length;
    const cost = hand.reduce((s, i) => s + (rank[i.id] ?? 0) * 100, 0) + Math.max(0, size.compass - puzzles.filter((p) => p.at).length - compass) * 250 + Math.max(0, compass + puzzles.filter((p) => p.at).length - 3) * 40 + Math.max(0, Math.abs(anywhere - hand.length * 0.35) - 1) * 10
      + Object.keys(zones).reduce((s, z) => s + Math.max(0, ZONE_MIN - hand.filter((i) => i.zone === z).length) * 150, 0);
    if (!best || cost < best.cost) best = { cost, hand, spares: groups.map((g, k) => g.slice(size[(k + 1) * 10]).map((i) => i.id)) };
  }
  const row = (i) => ({ id: i.id, foundAt: null });
  // The thread's letters go to random finds, so their order gives nothing away.
  const word = puzzles.at(-1).answers[0], holders = best.hand.map((_, k) => [random(), k]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const letterFor = Object.fromEntries([...word].map((c, k) => [holders[k], c]));
  return {
    id: String(now), way, mode, limit: mode === 'timed' ? limit : null, practice, startedAt: now, endedAt: null, away: false,
    items: best.hand.map((i, k) => ({ ...row(i), ...(letterFor[k] ? { letter: letterFor[k] } : {}) })),
    puzzles: puzzles.map((i) => ({ ...row(i), solvedAt: null, hints: 0 })),
    mystery: shuffled(MYSTERY.filter((i) => open(i) && !spoilt.includes(i.id))).slice(0, 2).map((i, k) => ({ ...row(i), after: UNLOCK[k] })),
    spares: { 10: best.spares[0], 20: best.spares[1], 30: best.spares[2] },
    swapped: [],
  };
}

export const all = (h) => [...h.items, ...(h.puzzles ?? []), ...h.mystery];
export const finds = (h) => all(h).filter((i) => i.foundAt).length;
export const available = (h) => all(h).reduce((s, i) => s + ALL[i.id].pts, 0);
export const earned = (h) => all(h).reduce((s, i) => s + (i.foundAt ? ALL[i.id].pts : 0), 0);
export const opensAfter = (h, id) => { const k = h.mystery.findIndex((i) => i.id === id); return k < 0 ? 0 : h.mystery[k].after ?? UNLOCK[k]; };
export const isOpen = (h, id) => finds(h) >= opensAfter(h, id) || !!all(h).find((i) => i.id === id)?.foundAt;
export const deadline = (h) => (h.limit ? h.startedAt + h.limit * MIN : null);
export const cutoff = (h) => (h.limit ? deadline(h) + LATE_MAX * MIN : null);

export function lateMinutes(h, now) {
  if (!h.limit) return 0;
  return Math.min(LATE_MAX, Math.max(0, Math.floor(((h.endedAt ?? now) - deadline(h)) / MIN)));
}
export const awayCost = (h) => (h.limit && h.away ? AWAY_COST : 0);
export const hintCost = (h) => (h.puzzles ?? []).reduce((s, p) => s + p.hints, 0) * HINT_COST;
export const score = (h, now) => Math.max(0, earned(h) - hintCost(h) - lateMinutes(h, now) * LATE_COST - awayCost(h));
export function medals(h) {
  const t = available(h);
  return [['Bronze', 0.4], ['Silver', 0.6], ['Gold', 0.8]].map(([name, f]) => ({ name, at: Math.round((t * f) / 10) * 10 }));
}
export const medal = (h, now) => (h.limit ? medals(h).filter((m) => score(h, now) >= m.at).pop()?.name ?? null : null);

export function find(h, id, now) {
  if (h.endedAt || (h.limit && now >= cutoff(h))) return false;
  const it = all(h).find((i) => i.id === id);
  if (!it || it.foundAt || !isOpen(h, id) || (ALL[id].kind && !it.solvedAt)) return false;
  it.foundAt = now;
  return true;
}
// Capitals, spaces, punctuation and a leading "the" or "a" never make an answer wrong.
const plain = (s) => s.toLowerCase().replace(/^\s*((the|an|a)\s+)+/, '').replace(/[^a-z0-9]/g, '');
export function solve(h, id, guess, now) {
  const p = (h.puzzles ?? []).find((i) => i.id === id);
  if (!p || h.endedAt || !guess || !ALL[id].answers.some((a) => plain(a) === plain(guess))) return false;
  p.solvedAt ??= now;
  return true;
}
export function hint(h, id) {
  const p = (h.puzzles ?? []).find((i) => i.id === id);
  if (!p || h.endedAt || p.solvedAt || p.hints >= ALL[id].hints.length) return false;
  p.hints++;
  return true;
}
export const letters = (h) => h.items.filter((i) => i.letter && i.foundAt).sort((a, b) => a.foundAt - b.foundAt).map((i) => i.letter);
export const lettersLeft = (h) => h.items.filter((i) => i.letter && !i.foundAt).length;
export function swapFor(h, id) {
  const it = h.items.find((i) => i.id === id);
  if (!it || it.foundAt || h.swapped.includes(id)) return null;
  const next = h.spares?.[ALL[id].pts]?.find((s) => !h.swapped.includes(s));
  return next ? ALL[next] : null;
}
export function swap(h, id) {
  const s = swapFor(h, id);
  if (!s) return null;
  h.items.find((i) => i.id === id).id = s.id;
  h.swapped.push(id, s.id); // the replacement can't be swapped again
  return s.id;
}
export function finish(h, now, away = false) {
  if (!h.endedAt) { h.endedAt = h.limit ? Math.min(now, cutoff(h)) : now; h.away = !!h.limit && away; }
  return h;
}

export function distance(a, b) {
  const r = Math.PI / 180, x = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lng - a.lng) * r) / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(x));
}
export function bearing(a, b) {
  const r = Math.PI / 180, d = (b.lng - a.lng) * r;
  return (Math.atan2(Math.sin(d) * Math.cos(b.lat * r), Math.cos(a.lat * r) * Math.sin(b.lat * r) - Math.sin(a.lat * r) * Math.cos(b.lat * r) * Math.cos(d)) / r + 360) % 360;
}
export const compass = (deg) => ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(deg / 45) % 8];
export const far = (m) => { const y = m * 1.09361; return y < 1000 ? `${Math.max(10, Math.round(y / 10) * 10)} yards` : `${(m / 1609.34).toFixed(1)} miles`; };
// Minutes back to the finish. Paths bend, so allow a third more than the straight line. Longer trips on a
// drive hunt are by car, at a slow average speed with ten minutes for traffic and parking.
export function timeBack(pos, h) {
  const c = course(h), d = distance(pos, c.start);
  return c.drive && d > 1200 ? Math.ceil((d * 1.5) / 500) + 10 : Math.ceil((d * 1.35) / c.pace);
}
