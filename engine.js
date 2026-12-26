// Game rules, with no screen or storage code, so they can be tested on their own.
import { ITEMS, MYSTERY, SPARES, SKIP_IN_2_HOURS, ALL, START } from './data.js';

export const MIN = 60000;
export const LATE_COST = 5;
export const LATE_MAX = 30;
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

export function deal({ mode, limit, now, seen = [], practice = false }) {
  const hours = mode === 'timed' ? limit / 60 : 4;
  let list = ITEMS.slice();
  if (mode === 'timed' && limit === 120) list = list.filter((i) => !SKIP_IN_2_HOURS.includes(i.id));
  const spares = SPARES.slice().sort((a, b) => seen.includes(a.id) - seen.includes(b.id));
  const items = list.map((item) => {
    const closed = !practice && openHours(item, now, hours) < 0.75;
    const old = seen.includes(item.id) && !item.at;
    if (!closed && !old) return item;
    const k = spares.findIndex((s) => s.pts === item.pts && (closed || !seen.includes(s.id)));
    return k < 0 ? item : spares.splice(k, 1)[0];
  });
  return {
    id: String(now), mode, limit: mode === 'timed' ? limit : null, practice, startedAt: now, endedAt: null,
    items: items.map((i) => ({ id: i.id, foundAt: null })),
    mystery: MYSTERY.map((i) => ({ id: i.id, foundAt: null })),
    swapped: [],
  };
}

const all = (h) => [...h.items, ...h.mystery];
export const finds = (h) => all(h).filter((i) => i.foundAt).length;
export const available = (h) => all(h).reduce((s, i) => s + ALL[i.id].pts, 0);
export const earned = (h) => all(h).reduce((s, i) => s + (i.foundAt ? ALL[i.id].pts : 0), 0);
export const isOpen = (h, id) => !(ALL[id].after > finds(h)) || !!all(h).find((i) => i.id === id)?.foundAt;
export const deadline = (h) => (h.limit ? h.startedAt + h.limit * MIN : null);
export const cutoff = (h) => (h.limit ? deadline(h) + LATE_MAX * MIN : null);

export function lateMinutes(h, now) {
  if (!h.limit) return 0;
  return Math.min(LATE_MAX, Math.max(0, Math.floor(((h.endedAt ?? now) - deadline(h)) / MIN)));
}
export const score = (h, now) => Math.max(0, earned(h) - lateMinutes(h, now) * LATE_COST);
export function medals(h) {
  const t = available(h);
  return [['Bronze', 0.4], ['Silver', 0.6], ['Gold', 0.8]].map(([name, f]) => ({ name, at: Math.round((t * f) / 10) * 10 }));
}
export const medal = (h, now) => (h.limit ? medals(h).filter((m) => score(h, now) >= m.at).pop()?.name ?? null : null);

export function find(h, id, now) {
  if (h.endedAt || (h.limit && now >= cutoff(h))) return false;
  const it = all(h).find((i) => i.id === id);
  if (!it || it.foundAt || !isOpen(h, id)) return false;
  it.foundAt = now;
  return true;
}
export function swapFor(h, id) {
  const it = h.items.find((i) => i.id === id);
  if (!it || it.foundAt || h.swapped.includes(id)) return null;
  const used = [...h.items.map((i) => i.id), ...h.swapped];
  return SPARES.find((s) => s.pts === ALL[id].pts && !used.includes(s.id)) ?? null;
}
export function swap(h, id) {
  const s = swapFor(h, id);
  if (!s) return null;
  h.items.find((i) => i.id === id).id = s.id;
  h.swapped.push(id, s.id); // the replacement can't be swapped again
  return s.id;
}
export function finish(h, now) {
  if (!h.endedAt) h.endedAt = h.limit ? Math.min(now, cutoff(h)) : now;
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
// Streets bend, so allow a third more than the straight line, at an easy 4.5 km an hour.
export const walkBack = (pos) => Math.ceil((distance(pos, START) * 1.35) / 75);
