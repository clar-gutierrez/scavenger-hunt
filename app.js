import * as E from './engine.js';
import * as S from './store.js';
import { ALL, COURSES } from './data.js';
import { KINDS } from './puzzles.js';

const app = document.getElementById('app'), sayBox = document.getElementById('say'), camera = document.getElementById('camera');
const st = S.load();
let view = { name: st.current ? 'list' : 'home' };
let form = { way: 'walk', mode: 'timed', limit: 180, practice: false };
let pos = null, near = null, posNote = '', heading = null, watch = null;
let spotted = null;         // where they were when they tapped the camera
let shot = null;            // the photo being judged: { id, blob, url }
let urls = [];              // object URLs on the current screen
let shareFiles = [], posAt = 0, posAcc = 0, sayTimer, offline = false, sure = '';

const course = () => E.course(st.current ?? form); // the hunt being played, or the one being picked
// Your own start is kept in this phone's storage and nowhere else.
const OWN = { name: 'Your own start', detail: 'Saved on this phone' };
const ownFor = (way) => (st.useOwn && st.own && E.fits(way, st.own) ? st.own : null);
const start = () => { const own = st.current ? st.current.start : ownFor(form.way); return own ? { ...OWN, ...own } : course().start; };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const clock = (t) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Los_Angeles' });
const day = (t) => new Date(t).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'America/Los_Angeles' });
const left = (ms) => { const m = Math.ceil(ms / E.MIN), h = Math.floor(m / 60); return h ? `${h} h${m % 60 ? ` ${m % 60} m` : ''}` : `${m} min`; };
function say(t) { sayBox.textContent = t; clearTimeout(sayTimer); sayTimer = setTimeout(() => (sayBox.textContent = ''), 5000); }
function persist() { try { S.save(st); return true; } catch { say('This phone would not save. Free up some space before you go on.'); return false; } }
function go(name, extra = {}) { sayBox.textContent = ''; view = { name, ...extra }; sure = ''; draw(); scrollTo(0, 0); app.querySelector('h1')?.focus({ preventScroll: true }); }

const flag = (s) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M2 2H22V22Z" fill="#E8602C"/><path d="M2 2V22H22Z" fill="#fff"/><rect x="1" y="1" width="22" height="22" fill="none" stroke="#E8602C" stroke-width="2"/></svg>`;
const box = (d) => `<svg aria-hidden="true" width="24" height="24" viewBox="0 0 22 22"><rect x="1" y="1" width="20" height="20" rx="4" fill="${d ? '#12402E' : '#fff'}" stroke="#12402E" stroke-width="2"/>${d ? '<path d="M6 11L10 15L16 7" fill="none" stroke="#fff" stroke-width="2.5"/>' : ''}</svg>`;
const dial = '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#12402E"/><path d="M17 7L13.6 13.6L10.4 10.4Z" fill="#FF9A6C"/><path d="M7 17L10.4 10.4L13.6 13.6Z" fill="#fff"/></svg>';
const key = '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#12402E"/><circle cx="12" cy="9.5" r="3.5" fill="#FF9A6C"/><path d="M10.6 11.5L9 18H15L13.4 11.5Z" fill="#FF9A6C"/></svg>';
const tiles = (l, more) => `<div class="tiles" role="img" aria-label="${l.length ? `Letters so far: ${l.join(', ')}` : 'No letters yet'}. ${more} still to find.">${l.map((c) => `<b>${c}</b>`).join('')}${'<b>?</b>'.repeat(more)}</div>`;
const spot = (label, more = '', s = start()) => `<div class="spot">${flag(40)}<div><small>${label}</small><b>${s.name}</b><span>${s.detail}</span>${more}</div></div>`;
const h1 = (t) => `<h1 tabindex="-1" style="outline:0">${t}</h1>`;

function timeText(h) {
  if (!h.limit) return ['Relaxed hunt', 'No clock'];
  const ms = E.deadline(h) - Date.now();
  return [`Back by ${clock(E.deadline(h))}`, ms > 0 ? `${left(ms)} left` : `${E.lateMinutes(h, Date.now())} min late`];
}
function top(h) {
  const [a, b] = timeText(h);
  return `<div class="top"><div><small>${a}</small><div class="big" id="time">${b}</div></div><div><small>Points</small><div class="big" id="pts">${E.score(h, Date.now())}</div></div></div>`;
}
function medalBar(h) {
  if (!h.limit) return '';
  const max = E.available(h);
  return `<div class="medals"><div class="bar"><i></i><i id="fill" style="width:${(E.score(h, Date.now()) / max) * 100}%"></i>${E.medals(h).map((m) => `<u style="left:${(m.at / max) * 100}%"></u><span style="left:${(m.at / max) * 100}%">${m.name} ${m.at}</span>`).join('')}</div></div>`;
}
function turnBack(h) {
  if (!h.limit) return '';
  const ms = E.deadline(h) - Date.now();
  if (ms <= 0) return `You are late. Each minute costs ${E.LATE_COST} points, and the hunt ends at ${clock(E.cutoff(h))}.`;
  if (!pos) return ms < 25 * E.MIN ? 'Think about heading back to the finish.' : '';
  const back = E.timeBack(pos, h);
  if (h.practice && back > 60) return '';
  if (near) return '';
  if (ms / E.MIN <= back + 3) return `Time to turn around. The finish is about ${back} minutes away.`;
  return `The finish is about ${back} minute${back === 1 ? '' : 's'} away.`;
}

const screens = {
  home() {
    const now = Date.now(), prob = form.practice ? '' : E.startProblem(form.mode, form.limit, now);
    const c = course(), best = bestFor(form.way, form.limit);
    const why = { dark: 'Hunts run in daylight. You can still try one out at home.', sunset: `Sunset is at ${clock(E.sunset(now))}. ${form.mode === 'timed' ? 'Pick a shorter hunt or start earlier.' : 'There is not enough daylight left to start.'}` }[prob];
    const pick = (name, opts, cur) => `<div class="pick">${opts.map(([v, t, off]) => `<label><input type="radio" name="${name}" value="${v}" ${String(cur) === String(v) ? 'checked' : ''} ${off ? 'disabled' : ''}><span>${t}</span></label>`).join('')}</div>`;
    return `<div class="hero">${flag(48)}<div><small>${day(now)}</small>${h1('Today’s hunt')}</div></div><div class="pad">
<fieldset><legend>How are you getting around?</legend>${pick('way', Object.entries(COURSES).map(([k, x]) => [k, x.name]), form.way)}<p class="mut" style="padding-top:6px">${ownFor(form.way) ? c.own.about : c.about}</p></fieldset>
<fieldset><legend>With a clock, or without?</legend>${pick('mode', [['timed', 'Timed'], ['relaxed', 'Relaxed']], form.mode)}</fieldset>
${form.mode === 'timed' ? `<fieldset><legend>How long have you got?</legend>${pick('limit', c.limits.map((l) => [l, `${l / 60} hours`]), form.limit)}<p class="mut" style="padding-top:6px">${count(form.limit)}</p></fieldset>` : '<p>No medals and nothing lost for time. Finish whenever you like.</p>'}
${c.own ? `<fieldset><legend>Where do you start and finish?</legend>${pick('own', [['no', 'Usual spot'], ['yes', 'My own spot']], st.useOwn ? 'yes' : 'no')}</fieldset>` : ''}
${c.own && st.useOwn && !ownFor(form.way) ? `<div class="box"><b>${st.own ? 'Your spot is too far away for this one' : 'Set your own start'}</b>${st.own ? `This ${c.label} would get too long from there. Use the usual spot, or save a closer one.` : 'Stand where you want to start and finish, then tap the button. It is saved only on this phone.'}</div><button class="alt" data-act="saveOwn">Use where I am now</button>`
  : `${spot('Start and finish', start().map ? `<a href="${start().map}" target="_blank" rel="noopener">Open in Maps</a>` : '')}
${start().parking ? `<p class="mut">${esc(start().parking)}</p>` : sure === 'own' ? '<div class="box y">Replace your saved start with where you are standing now?</div><button class="alt" data-act="saveOwn">Yes, use this spot</button><button class="link" data-act="dropOwn">Forget my spot</button>' : '<button class="link" data-act="changeOwn">Change or forget my spot</button>'}`}
${form.mode === 'timed' && best != null ? `<p>Best ${form.limit / 60} hour ${c.label} so far: <b>${best}</b></p>` : ''}
${form.practice ? '<div class="box y"><b>Trying it out</b>This hunt ignores daylight and opening hours, and won’t count towards your best score.</div>' : ''}
${why ? `<div class="box y">${why}</div>` : ''}
<div class="end"><button data-act="start" ${prob || (c.own && st.useOwn && !ownFor(form.way)) ? 'disabled' : ''}>${form.practice ? 'Start a try-out' : form.mode === 'timed' ? `Start the ${form.limit / 60} hour hunt` : 'Start a relaxed hunt'}</button>
<button class="link" data-act="practice">${form.practice ? 'Back to a real hunt' : 'Try it out at home'}</button>
${st.history.length ? '<button class="link" data-act="history">Past hunts and photos</button>' : ''}
<p class="mut" id="ready">${readyText()}</p></div></div>`;
  },
  rules() {
    return `<div class="hero">${flag(48)}<div>${h1('Before you go')}</div></div><div class="pad"><div class="box"><b>You two are in charge</b>These places were checked from published sources, not in person. Things close, move and change.</div>
<p>Obey posted signs. Stay on public paths and sidewalks, and cross at signals.</p><p>If something looks closed, private or unsafe, skip it or swap it.</p><p>Don’t climb, pick or move anything, and keep strangers out of your photos.</p><p>Look up from the phone when you move.</p>${rules().length ? `<div class="box"><b>On this ${course().label}</b>${rules().map((t) => `<p>${t}</p>`).join('')}</div>` : ''}
<div class="box"><b>Your location</b>The phone will ask to use it, for directions, the way back and a map of where you went. It all stays on this phone. You can say no and still play.</div>
<div class="end"><button data-act="toStart">Next: go to the start</button><button class="alt" data-act="home">Not yet</button></div></div>`;
  },
  begin() {
    const away = pos && !form.practice && !near;
    return `<div class="hero">${flag(48)}<div><small>${form.mode === 'timed' ? `${form.limit / 60} hour hunt` : 'Relaxed hunt'}</small>${h1('Go to the start')}</div></div><div class="pad">${spot('Start here', start().map ? `<a href="${start().map}" target="_blank" rel="noopener">Open in Maps</a>` : '')}
${form.practice ? '<p>On a real hunt you would go here first. For a try-out, just start.</p>' : near ? '<div class="box"><b>You’re at the start</b></div>' : `<div class="way" id="way">${pos ? way(start()) : ''}</div>`}
<p>${form.mode === 'timed' ? `The clock starts when you tap the button. Be back at this same spot before it runs out. Finishing anywhere else costs ${E.AWAY_COST} points.` : 'There is no clock. This is also the finish, but you can stop anywhere.'}</p>
<div class="end"><button data-act="agree" class="${away ? 'alt' : ''}">${away ? 'Start from here anyway' : form.mode === 'timed' ? 'Start the clock' : 'Start the hunt'}</button><button class="link" data-act="home">Cancel</button></div></div>`;
  },
  finish() {
    const h = st.current, known = pos && !h.practice, lose = `<button class="alt" data-act="endAway">Finish somewhere else, lose ${E.AWAY_COST} points</button>`;
    const btns = !h.limit ? '<button data-act="endHere">Finish the hunt</button>'
      : !known ? `<button data-act="endHere">We’re at the finish</button>${lose}`
      : near ? '<div class="box"><b>You made it back</b></div><button data-act="endHere">Finish the hunt</button>'
      : `<div class="box y"><b>You’re not at the finish yet</b>Finishing here costs ${E.AWAY_COST} points.</div>${lose}`;
    return `${top(h)}<div class="pad"><button class="link" data-act="list" style="width:auto;align-self:flex-start;padding:0">Back to the list</button>${h1('The finish')}${spot('Finish here')}
${known && near ? '' : `<div class="way" id="way">${pos ? way(start()) : ''}</div>`}${known || !h.limit ? '' : '<p class="mut">Your phone can’t tell if you are there, so it’s up to you to be honest.</p>'}
<p id="back" class="mut">${turnBack(h)}</p><div class="end">${btns}</div></div>`;
  },
  list() {
    const h = st.current;
    const row = (i, m) => {
      const it = ALL[i.id], d = !!i.foundAt;
      if (!E.isOpen(h, i.id)) return `<li><button disabled>${flag(24)}<span>Opens after ${E.opensAfter(h, i.id)} finds</span><b>${it.pts}</b></button></li>`;
      const from = pos ?? start(), sub = d ? (i.letter ? `<small>Letter ${i.letter}</small>` : '') : it.kind ? `<small>${it.kind === 'thread' ? `${E.letters(h).length} of ${E.letters(h).length + E.lettersLeft(h)} letters` : KINDS[it.kind]}${i.solvedAt ? ', solved' : ''}</small>` : it.at && !d ? `<small>${E.far(E.distance(from, it.at))} ${E.compass(E.bearing(from, it.at))}${pos ? '' : ' of the start'}</small>` : it.zone && !d ? `<small>${course().zones[it.zone]}</small>` : '';
      return `<li><button data-act="item" data-id="${i.id}" class="${d ? 'done' : ''}">${d ? box(1) : it.kind ? key : it.at ? dial : m ? flag(24) : box(0)}<span>${esc(it.title)}${d ? '<span class="hid">, found</span>' : ''}${sub}</span><b>${it.pts}</b></button></li>`;
    };
    const spotIt = h.items.filter((i) => !ALL[i.id].at), compass = h.items.filter((i) => ALL[i.id].at);
    const group = (icon, name, note, l, m) => (l.length ? `<section><h2>${icon}${name}</h2><p class="mut">${note}</p><ul class="list">${l.map((i) => row(i, m)).join('')}</ul></section>` : '');
    const back = pos && !(h.practice && E.timeBack(pos, h) > 60) ? (near ? 'You are at the finish spot.' : `${E.far(E.distance(pos, start()))} ${E.compass(E.bearing(pos, start()))}`) : start().detail;
    return `${top(h)}${medalBar(h)}<div class="pad"><h1 class="hid" tabindex="-1">Your list</h1>
<button class="spot" data-act="toFinish">${flag(40)}<div><small>${h.limit ? `Finish here by ${clock(E.deadline(h))}` : 'Start and finish'}</small><b>${start().name}</b><span>${back}</span></div><i aria-hidden="true">›</i></button>
<p id="back">${turnBack(h)}</p>
${group(box(0), 'Spot it', 'Use the clue to work out where to look.', spotIt)}
${group(dial, 'Follow the compass', 'We give you a direction and a distance. You find the way.', compass)}
${group(key, 'Crack it', `Solve it first, then take the photo. A hint costs ${E.HINT_COST} points.`, h.puzzles ?? [])}
${group(flag(24), 'Mystery items', 'Find more to open these.', h.mystery, true)}
<p class="mut">${E.available(h)} points to find. You don’t need them all.</p>
<div class="end"><button class="alt" data-act="toFinish">${h.limit ? 'Go to the finish' : 'Finish'}</button></div></div>`;
  },
  item() {
    const h = st.current, it = ALL[view.id], got = E.all(h).find((i) => i.id === view.id), sw = E.swapFor(h, view.id);
    if (it.kind) return puzzle(h, it, got);
    const hrs = it.hours && it.hours.weekday[1] < 24 && !h.practice ? `<p class="mut">Open until ${clockHour(it)} today.</p>` : '';
    return `${top(h)}<div class="pad"><button class="link" data-act="list" style="width:auto;align-self:flex-start;padding:0">Back to the list</button>${it.at ? `<p class="tag">${dial} Follow the compass</p>` : ''}${h1(esc(it.title))}${it.zone ? `<p class="mut">${course().zones[it.zone]}</p>` : ''}<p>${esc(it.clue)}</p>${hrs}
${it.at && !got.foundAt ? `<div class="way" id="way">${way(it)}</div>` : ''}${got.foundAt ? '<img class="photo" id="kept" alt="Your photo for this item">' : ''}
<div class="box"><b>What counts</b>${esc(it.counts)}</div>
<div class="end">${got.foundAt ? `<p>Found at ${clock(got.foundAt)}, ${it.pts} points.</p>` : `<button data-act="camera">Found it, take a photo</button>`}
${sw ? (sure === 'swap' ? `<div class="box y">Swap this for another ${it.pts} point item? You can’t swap back.</div><button data-act="swap">Yes, swap it</button>` : '<button class="link" data-act="swap">Closed, blocked or not safe? Swap it</button>') : ''}</div></div>`;
  },
  judge() {
    const h = st.current, it = ALL[shot.id];
    return `${top(h)}<div class="pad"><div>${h1(esc(it.title))}</div><img class="photo" src="${shot.url}" alt="The photo you just took"><div class="box"><b>What counts</b>${esc(it.counts)}</div>
<div class="end"><button data-act="accept">It counts, add ${it.pts} points</button><button class="alt" data-act="camera">Retake photo</button><button class="link" data-act="discard">Cancel</button></div></div>`;
  },
  mystery() {
    const h = st.current, it = ALL[view.id];
    return `<div class="pad dark" style="padding-top:calc(48px + env(safe-area-inset-top));padding-inline:24px">${flag(96)}<p style="color:var(--soft)">That’s ${E.finds(h)} finds. You’ve opened a mystery item.</p>${h1(esc(it.title))}${it.at ? `<p class="tag" style="background:#fff;color:var(--ink)">${dial} Follow the compass</p>` : ''}<p>${esc(it.clue)}</p><div class="big" style="font-size:48px;color:var(--y)">${it.pts} points</div>
<div class="end btns">${h.limit ? `<p style="color:var(--soft)">${timeText(h)[1]}</p>` : ''}<button data-act="item" data-id="${it.id}">Go for it</button><button class="alt" data-act="list">Save it for later</button></div></div>`;
  },
  result() {
    const h = st.history.find((x) => x.id === view.id), now = h.endedAt, late = E.lateMinutes(h), m = E.medal(h, now), all = E.all(h);
    const sum = (l) => l.filter((i) => i.foundAt).reduce((s, i) => s + ALL[i.id].pts, 0), n = (l) => l.filter((i) => i.foundAt).length;
    const missed = all.filter((i) => !i.foundAt && E.isOpen(h, i.id)), next = h.limit && E.medals(h).find((x) => x.at > E.score(h, now));
    const col = { Gold: ['#D99A1C', '#F6C445'], Silver: ['#8E9896', '#D5DCDA'], Bronze: ['#8F4F22', '#CC8046'] }[m];
    const medalSvg = m ? `<svg role="img" aria-label="${m} medal" width="104" height="122" viewBox="0 0 120 140" style="flex:none"><path d="M30 0H58L72 50H48Z" fill="#E8602C"/><path d="M90 0H62L48 50H72Z" fill="#fff"/><circle cx="60" cy="90" r="46" fill="${col[0]}"/><circle cx="60" cy="90" r="37" fill="${col[1]}"/><path d="M60 66V114M60 68L84 78L60 90Z" fill="#12402E" stroke="#12402E" stroke-width="4"/></svg>` : flag(80);
    const best = bestFor(h.way, h.limit), s = E.score(h, now), found = n(all);
    return `<div class="hero" style="align-items:center;padding-top:calc(28px + env(safe-area-inset-top))">${medalSvg}<div><small>${m ? `${m} medal` : h.limit ? 'Hunt finished' : 'Relaxed hunt finished'}</small>${h1(`<span style="font-size:72px;line-height:1">${s}</span><br><span style="font:400 17px Barlow">points</span>`)}</div></div>
<div class="pad"><p class="mut">${day(h.startedAt)}, ${clock(h.startedAt)} to ${clock(h.endedAt)}${h.practice ? '. Try-out' : ''}</p>
<div><div class="row"><span>Regular finds: ${n(h.items)}</span><b>${sum(h.items)}</b></div>${h.puzzles ? `<div class="row"><span>Puzzles: ${n(h.puzzles)}</span><b>${sum(h.puzzles)}</b></div>` : ''}<div class="row"><span>Mystery items: ${n(h.mystery)}</span><b>${sum(h.mystery)}</b></div>${late ? `<div class="row" style="color:var(--o)"><span>${late} minute${late > 1 ? 's' : ''} late</span><b>−${late * E.LATE_COST}</b></div>` : ''}${E.hintCost(h) ? `<div class="row" style="color:var(--o)"><span>Hints: ${E.hintCost(h) / E.HINT_COST}</span><b>−${E.hintCost(h)}</b></div>` : ''}${E.awayCost(h) ? `<div class="row" style="color:var(--o)"><span>Finished somewhere else</span><b>−${E.AWAY_COST}</b></div>` : ''}</div>
${next ? `<p>${next.name} was ${next.at - s} points away.</p>` : ''}${h.limit && !h.practice && best != null ? `<p>Best ${h.limit / 60} hour ${E.course(h).label} so far: <b>${best}</b></p>` : ''}
${missed.length ? `<div class="box"><b>The ones that got away</b>${missed.map((i) => esc(ALL[i.id].title)).join('. ')}.</div>` : ''}
${map(h)}
<div class="grid" id="grid"></div>
<div class="end">${found ? '<button data-act="share">Save or share our photos</button><p class="mut">Phones can clear website data when space runs low, so save the ones you love.</p>' : ''}<button class="alt" data-act="home">Done</button>
${sure === 'delete' ? `<div class="box y">Delete this hunt, its score and its photos from this phone? This can’t be undone.</div><button data-act="delete">Yes, delete it</button>` : '<button class="link" data-act="delete">Delete this hunt</button>'}</div></div>`;
  },
  history() {
    return `<div class="hero"><div>${h1('Past hunts')}</div></div><div class="pad"><ul class="list">${st.history.map((h) => `<li><button data-act="open" data-id="${h.id}"><span>${day(h.startedAt)}<br><span class="mut">${h.limit ? `${h.limit / 60} hour ${E.course(h).label}` : `Relaxed ${E.course(h).label}`}${h.practice ? ', try-out' : ''}${E.medal(h, h.endedAt) ? `, ${E.medal(h, h.endedAt).toLowerCase()}` : ''}</span></span><b>${E.score(h, h.endedAt)}</b></button></li>`).join('')}</ul><div class="end"><button class="alt" data-act="home">Back</button></div></div>`;
  },
};
const count = (l) => { const z = E.SIZES[l]; return `${z[10] + z[20] + z[30]} things to find, ${z.puzzles} puzzle${z.puzzles > 1 ? 's' : ''} and 3 mysteries.`; };
// Drawn from the hunt's own points. Nothing is fetched, so nobody else learns where they were.
function map(h) {
  const begin = E.startOf(h), pins = E.all(h).filter((i) => i.where).sort((a, b) => a.foundAt - b.foundAt), parts = E.pieces(h.trail);
  if (!pins.length && !parts.length) return h.trail && !h.practice ? '<div class="box"><b>No map this time</b>The phone didn’t record where you were.</div>' : '';
  const nearStart = [...pins.map((i) => i.where), ...(h.trail ?? [])].some((p) => E.distance(begin, { lat: p[0], lng: p[1] }) < 15000); // a try-out may be far away
  const pts = [...(nearStart ? [[begin.lat, begin.lng]] : []), ...pins.map((i) => i.where), ...parts.flatMap((x) => x.points)];
  const k = Math.cos((pts[0][0] * Math.PI) / 180), xs = pts.map((p) => p[1] * k), ys = pts.map((p) => p[0]), mid = (l) => (Math.min(...l) + Math.max(...l)) / 2;
  const W = 350, H = 350, span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 0.0015), z = 270 / span, cx = mid(xs), cy = mid(ys);
  const xy = (p) => [W / 2 + (p[1] * k - cx) * z, H / 2 - (p[0] - cy) * z].map((v) => Math.round(v * 10) / 10);
  const line = (l, extra) => `<polyline points="${l.map((p) => xy(p).join(',')).join(' ')}" fill="none" stroke="#12402E" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const guess = 'stroke-dasharray="1 9" stroke-opacity=".6"';
  // With no path at all, join the finds in order.
  const path = parts.length ? parts.map((x) => line(x.points, x.gap ? guess : '')).join('') : line(pins.map((i) => i.where), guess);
  let leads = ''; // short lines from a moved pin to its real place, drawn under all the pins
  const taken = [], pin = (i, n) => { // move pins apart when finds are close together
    const [x, y] = xy(i.where); let a = x, b = y;
    for (let t = 0; t < 24 && taken.some(([u, v]) => Math.hypot(a - u, b - v) < 23); t++) { const r = 24 + 12 * Math.floor(t / 8), g = (t % 8) * Math.PI / 4; a = Math.min(W - 14, Math.max(14, x + r * Math.cos(g))); b = Math.min(H - 14, Math.max(14, y + r * Math.sin(g))); }
    taken.push([a, b]);
    if (a !== x || b !== y) leads += `<path d="M${x} ${y}L${a} ${b}" stroke="#B5431A" stroke-width="2"/><circle cx="${x}" cy="${y}" r="3" fill="#B5431A"/>`;
    return `<circle cx="${a}" cy="${b}" r="12" fill="#B5431A" stroke="#fff" stroke-width="2"/><text x="${a}" y="${b + 5}" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">${n + 1}</text>`;
  };
  const steps = [0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10], px = z / 111320 * 1609.34, bar = steps.filter((m) => m * px <= 120).pop() ?? 0.05;
  const [sx, sy] = xy([begin.lat, begin.lng]); if (nearStart) taken.push([sx, sy]);
  const pinArt = pins.map(pin).join(''), walked = parts.filter((x) => !x.gap).reduce((s, x) => s + E.length(x.points), 0), gaps = parts.some((x) => x.gap);
  return `<section><h2>Where you went</h2><svg class="map" role="img" aria-label="Map of your route with ${pins.length} finds" viewBox="0 0 ${W} ${H}" font-family="Barlow,sans-serif"><rect width="${W}" height="${H}" rx="12" fill="#EDF2E7"/>${path}${nearStart ? `<g transform="translate(${sx - 12} ${sy - 12})">${flag(24)}</g>` : ''}${leads}${pinArt}<path d="M326 34V14M320 21L326 13L332 21" fill="none" stroke="#17241D" stroke-width="2.5"/><text x="326" y="50" text-anchor="middle" font-size="14" font-weight="700" fill="#17241D">N</text><path d="M14 330V336H${14 + bar * px}V330" fill="none" stroke="#17241D" stroke-width="2"/><text x="14" y="324" font-size="13" fill="#17241D">${bar} mile${bar > 1 ? 's' : ''}</text></svg>
${walked > 100 ? `<p><b>${(walked / 1609.34).toFixed(1)} miles</b> recorded.${gaps ? ' Dotted lines are stretches the phone missed, because the app wasn’t on screen.' : ''}</p>` : parts.length ? '' : '<p class="mut">Dotted lines join your finds in order. The path between them wasn’t recorded.</p>'}
${pins.length ? `<ol class="pins">${pins.map((i) => `<li>${esc(ALL[i.id].title)}</li>`).join('')}</ol>` : ''}<p class="mut">This map stays on this phone. It isn’t included when you share photos.</p></section>`;
}
const readyText = () => (offline ? 'Saved on this phone. It will work without signal.' : 'Keep this open for a moment so it can save for use without signal.');
const bestFor = (way, limit) => { const l = st.history.filter((h) => !h.practice && E.course(h) === E.course({ way }) && h.limit === limit && limit); return l.length ? Math.max(...l.map((h) => E.score(h, h.endedAt))) : null; };
function clockHour(it) { const wk = ['Sat', 'Sun'].includes(new Date().toLocaleDateString('en-US', { weekday: 'short', timeZone: 'America/Los_Angeles' })); const c = (wk ? it.hours.weekend : it.hours.weekday)[1]; return `${c > 12 ? c - 12 : c} ${c >= 12 ? 'PM' : 'AM'}`; }
const rules = () => [...(ownFor(form.way) ? course().own.rules ?? [] : []), ...course().rules];
function puzzle(h, it, got) {
  const back = '<button class="link" data-act="list" style="width:auto;align-self:flex-start;padding:0">Back to the list</button>', hints = it.hints.slice(0, got.hints), zone = it.zone && (it.kind !== 'thread' || got.solvedAt) ? `<p class="mut">${course().zones[it.zone]}</p>` : '';
  const head = `${top(h)}<div class="pad">${back}<p class="tag">${key} ${it.kind === 'thread' ? 'Mystery' : KINDS[it.kind]}</p>${h1(esc(it.title))}${zone}`;
  if (got.solvedAt) return `${head}<div class="box"><b>You solved it</b>${esc(it.answers[0])}</div><p>${esc(it.task)}</p>${got.foundAt ? '<img class="photo" id="kept" alt="Your photo for this puzzle">' : ''}<div class="box"><b>What counts</b>${esc(it.counts)}</div>
<div class="end">${got.foundAt ? `<p>Found at ${clock(got.foundAt)}, ${it.pts} points.</p>` : '<button data-act="camera">Take the photo</button>'}</div></div>`;
  return `${head}<p>${esc(it.ask)}</p>${it.cipher ? `<p class="cipher">${it.cipher}</p>` : ''}${it.kind === 'thread' ? tiles(E.letters(h), E.lettersLeft(h)) : ''}
${it.at ? `<div class="way" id="way">${way(it)}</div>` : ''}${hints.map((t, i) => `<div class="box"><b>${i === it.hints.length - 1 ? 'Answer' : `Hint ${i + 1}`}</b>${esc(t)}</div>`).join('')}
<form id="solve"><label for="guess">Your answer</label><input id="guess" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" ${it.kind === 'code' ? 'inputmode="numeric"' : ''}><button>Check it</button></form>
<div class="end">${got.hints >= it.hints.length ? '' : sure === 'hint' ? `<div class="box y">${got.hints === it.hints.length - 1 ? 'See the answer' : 'Open a hint'} for ${E.HINT_COST} points?</div><button class="alt" data-act="hint">Yes, show me</button>` : `<button class="link" data-act="hint">${got.hints === it.hints.length - 1 ? 'Give up and see the answer' : got.hints ? 'Get another hint' : 'Get a hint'}, ${E.HINT_COST} points</button>`}<p class="mut">Wrong guesses are free. Worth ${it.pts} points.</p></div></div>`;
}
function way(it) {
  const to = it.at ?? it, from = pos ?? start(), d = E.distance(from, to), b = E.bearing(from, to), turn = heading == null ? b : b - heading;
  const canAsk = typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function' && heading == null;
  const note = pos ? (heading == null ? 'North is at the top of the dial.' : 'Hold the phone flat. The arrow points the way.') : `Measured from ${st.current?.start ? 'your own start' : course().from}. ${posNote}`;
  return `<svg role="img" aria-label="Arrow pointing ${E.compass(b)}" viewBox="0 0 290 290"><circle cx="145" cy="145" r="138" fill="#fff" stroke="#12402E" stroke-width="5"/><g transform="rotate(${heading == null ? 0 : -heading} 145 145)" font-family="Barlow,sans-serif" font-weight="700" font-size="22" fill="#17241D" text-anchor="middle"><path d="M145 14V30M145 260V276M14 145H30M260 145H276" stroke="#12402E" stroke-width="3"/><text x="145" y="54">N</text><text x="145" y="252">S</text><text x="46" y="153">W</text><text x="244" y="153">E</text></g><g transform="rotate(${turn} 145 145)"><path d="M145 60L170 150H120Z" fill="#E8602C"/><path d="M145 60L170 150H145Z" fill="#B5431A"/><path d="M120 150H170L145 212Z" fill="#B9C4BC"/></g><circle cx="145" cy="145" r="8" fill="#17241D"/></svg>
${pos && d < E.CLOSE ? `<div class="big">Very close</div><div>${it.spot ? `Look for ${it.spot}.` : 'Put the arrow away and look around you.'}</div>` : `<div class="big">${E.far(d)}</div><div>${E.compass(b)}, in a straight line</div>`}<p class="mut">${note}</p>${canAsk ? '<button class="alt" data-act="compass">Turn on the compass</button>' : ''}`;
}

function draw() {
  urls.forEach((u) => URL.revokeObjectURL(u)); urls = [];
  app.innerHTML = screens[view.name]();
  if (view.name === 'item') showKept();
  if (view.name === 'result') showGrid();
}
async function showKept() {
  const el = document.getElementById('kept'); if (!el) return;
  const b = await S.getPhoto(st.current.id, view.id).catch(() => null);
  if (b && el.isConnected) { const u = URL.createObjectURL(b); urls.push(u); el.src = u; } else el.remove();
}
async function showGrid() {
  const h = st.history.find((x) => x.id === view.id), grid = document.getElementById('grid'); shareFiles = [];
  for (const i of E.all(h).filter((x) => x.foundAt).sort((a, b) => a.foundAt - b.foundAt)) {
    const b = await S.getPhoto(h.id, i.id).catch(() => null);
    if (!grid.isConnected) return;
    if (!b) continue;
    shareFiles.push(new File([b], `hunt-${i.id}.jpg`, { type: 'image/jpeg' }));
    const u = URL.createObjectURL(b); urls.push(u);
    const f = document.createElement('figure'), img = new Image(); img.src = u; img.alt = ''; f.append(img, ALL[i.id].title); grid.append(f);
  }
}

function tick() {
  if (pos && Date.now() - posAt > 120000) forget(); // too old to trust
  const h = st.current; if (!h) { if (view.name === 'home') { const r = document.getElementById('ready'); if (r) r.textContent = readyText(); } return; }
  if (h.limit && Date.now() >= E.cutoff(h)) { end(!h.practice && near === false); say('The hunt ended 30 minutes after your time was up.'); return; }
  const set = (id, t) => { const e = document.getElementById(id); if (e && e.textContent !== String(t)) e.textContent = t; };
  set('time', timeText(h)[1]); set('pts', E.score(h, Date.now())); set('back', turnBack(h));
  const f = document.getElementById('fill'); if (f) f.style.width = `${(E.score(h, Date.now()) / E.available(h)) * 100}%`;
}
function drawWay() {
  const w = document.getElementById('way');
  if (!w || w.contains(document.activeElement)) return;
  if (view.name === 'item') w.innerHTML = way(ALL[view.id]);
  else if (pos) w.innerHTML = way(start());
}
function locate() {
  if (watch != null || !navigator.geolocation || !(st.current || view.name === 'begin')) return;
  watch = navigator.geolocation.watchPosition(
    (p) => {
      const was = near;
      pos = { lat: p.coords.latitude, lng: p.coords.longitude }; posNote = ''; posAt = Date.now(); posAcc = p.coords.accuracy;
      if (st.current && E.track(st.current, pos, p.coords.accuracy, posAt) && st.current.trail.length % 5 === 0) persist();
      near = E.distance(pos, start()) - Math.min(p.coords.accuracy || 0, 100) <= E.NEAR;
      if (was !== near && (view.name === 'begin' || view.name === 'finish')) draw(); else drawWay();
      tick();
    },
    (e) => { posNote = e.code === 1 ? 'Location is off for this site.' : 'Looking for your location.'; if (e.code === 1) { stopLocate(); forget(); } drawWay(); },
    { enableHighAccuracy: true, maximumAge: 10000, timeout: 30000 });
}
function stopLocate() { if (watch != null) navigator.geolocation.clearWatch(watch); watch = null; }
let lastTurn = 0;
function forget() { pos = near = null; if (view.name === 'begin' || view.name === 'finish') draw(); }
function turned(e) {
  const v = e.webkitCompassHeading ?? (e.absolute && e.alpha != null ? 360 - e.alpha : null);
  if (v == null || Date.now() - lastTurn < 150) return;
  lastTurn = Date.now(); heading = (v + (screen.orientation?.angle ?? 0)) % 360; drawWay();
}
function listenCompass() { addEventListener('deviceorientationabsolute', turned); addEventListener('deviceorientation', turned); }

function end(away) {
  const h = E.finish(st.current, Date.now(), away);
  st.history.unshift(h); st.current = null; persist(); stopLocate(); pos = near = null; clearShot();
  go('result', { id: h.id });
}
const letter = (h, id) => { const l = h.items.find((i) => i.id === id)?.letter; return l ? ` You also found a letter: ${l}.` : ''; };
function clearShot() { if (shot) URL.revokeObjectURL(shot.url); shot = null; }

const acts = {
  list: () => { clearShot(); go('list'); }, history: () => go('history'),
  home() { stopLocate(); pos = near = null; go('home'); },
  toStart() { go('begin'); if (!form.practice) locate(); }, toFinish: () => go('finish'),
  endHere: () => end(false), endAway() { if (sure !== 'away') { sure = 'away'; say(`Tap again to finish and lose ${E.AWAY_COST} points.`); } else end(true); },
  changeOwn() { sure = 'own'; draw(); },
  dropOwn() { st.own = null; st.useOwn = false; persist(); sure = ''; draw(); say('Your spot is forgotten. Past hunts still have theirs until you delete them.'); },
  saveOwn(b) {
    if (!navigator.geolocation) return say('This phone can’t share its location.');
    b.disabled = true; say('Finding where you are.');
    navigator.geolocation.getCurrentPosition((p) => {
      if (view.name !== 'home') return;
      const here = { lat: p.coords.latitude, lng: p.coords.longitude };
      b.disabled = false;
      if (p.coords.accuracy > 60) return say('The phone isn’t sure where you are yet. Step outside and try again.');
      if (!E.fits(form.way, here)) return say(`That is too far away. This ${course().label} would get too long from here.`);
      st.own = here; persist(); sure = ''; draw(); say('Saved on this phone.');
    }, (e) => { b.disabled = false; say(e.code === 1 ? 'Location is off for this site. Turn it on in your phone’s settings.' : 'Couldn’t find where you are. Please try again.'); }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
  },
  practice() { form.practice = !form.practice; draw(); },
  start() { if (!form.practice && E.startProblem(form.mode, form.limit, Date.now())) return draw(); go('rules'); },
  agree() {
    if (!form.practice && E.startProblem(form.mode, form.limit, Date.now())) return go('home');
    st.current = E.deal({ ...form, own: ownFor(form.way), now: Date.now(), history: st.history });
    if (pos) E.track(st.current, pos, posAcc, Date.now()); // the first point of the path
    if (!persist()) { st.current = null; return; }
    navigator.storage?.persist?.().catch(() => {});
    locate(); go('list');
  },
  item: (b) => go('item', { id: b.dataset.id }), open: (b) => go('result', { id: b.dataset.id }),
  camera() { spotted = pos; camera.value = ''; camera.click(); },
  discard() { const id = shot.id; clearShot(); go('item', { id }); },
  async accept(b) {
    b.disabled = true;
    const h = st.current, { id, blob } = shot, now = Date.now();
    const before = h.mystery.filter((i) => E.isOpen(h, i.id)).length;
    try { await S.putPhoto(h.id, id, blob); } catch { b.disabled = false; return say('The photo would not save. Free up some space and try again.'); }
    if (st.current !== h || !E.find(h, id, now, spotted ?? pos)) { clearShot(); return st.current && go('list'); }
    persist(); clearShot();
    const opened = h.mystery.filter((i) => E.isOpen(h, i.id));
    if (opened.length > before) { go('mystery', { id: opened.at(-1).id }); if (letter(h, id)) say(letter(h, id).trim()); return; }
    go('list');
    say(E.finds(h) === E.all(h).length ? 'You found everything! Head for the finish.' : `${ALL[id].pts} points added.${letter(h, id)}`);
  },
  swap() {
    if (sure !== 'swap') { sure = 'swap'; return draw(); }
    const id = E.swap(st.current, view.id); persist(); if (id) { go('item', { id }); say('Swapped.'); }
  },
  hint() {
    if (sure !== 'hint') { sure = 'hint'; return draw(); }
    sure = ''; E.hint(st.current, view.id); persist(); draw();
  },
  async compass() {
    try { if ((await DeviceOrientationEvent.requestPermission()) === 'granted') { listenCompass(); say('Compass on.'); } else say('The compass stayed off. North is at the top.'); } catch { say('The compass is not available.'); }
    document.activeElement?.blur(); drawWay();
  },
  async share() {
    if (!shareFiles.length) return say('The photos are still loading, or this phone has cleared them.');
    if (navigator.canShare?.({ files: shareFiles })) { try { await navigator.share({ files: shareFiles }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    for (const f of shareFiles) { const a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60000); await new Promise((r) => setTimeout(r, 300)); }
    say('Photos sent to your downloads.');
  },
  async delete() {
    if (sure !== 'delete') { sure = 'delete'; return draw(); }
    const id = view.id;
    try { await S.dropPhotos(id); } catch { return say('That did not work. Please try again.'); }
    st.history = st.history.filter((h) => h.id !== id); persist(); go('home'); say('Hunt deleted.');
  },
};
app.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) acts[b.dataset.act]?.(b); });
app.addEventListener('submit', (e) => {
  e.preventDefault();
  const g = document.getElementById('guess');
  if (!g.value.trim()) return g.focus();
  if (!E.solve(st.current, view.id, g.value, Date.now())) { say('Not quite. Try again.'); return g.select(); }
  persist(); go('item', { id: view.id }); say('That’s it!');
});
app.addEventListener('change', (e) => {
  const { name, value } = e.target;
  if (name === 'way') { form.way = value; if (!course().limits.includes(form.limit)) form.limit = 180; } else if (name === 'own') { st.useOwn = value === 'yes'; sure = ''; persist(); } else if (name === 'mode') form.mode = value; else if (name === 'limit') form.limit = +value; else return;
  draw(); app.querySelector(`input[name="${name}"][value="${value}"]`)?.focus();
});
camera.addEventListener('change', async () => {
  const f = camera.files[0], id = view.name === 'judge' ? shot.id : view.id; if (!f || !id || !st.current) return;
  say('Getting your photo ready.');
  try { const blob = await S.shrink(f); clearShot(); shot = { id, blob, url: URL.createObjectURL(blob) }; sayBox.textContent = ''; go('judge'); } catch { say('That photo could not be opened. Please try again.'); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) { stopLocate(); if (st.current) persist(); } else { tick(); locate(); } });
setInterval(tick, 1000);

if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission !== 'function') listenCompass();
draw(); tick(); locate();
if ('serviceWorker' in navigator) {
  if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { if (view.name === 'home') location.reload(); });
  navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => { offline = true; tick(); }).catch(() => {});
}
