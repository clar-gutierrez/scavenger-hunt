import * as E from './engine.js';
import * as S from './store.js';
import { ALL, START } from './data.js';

const app = document.getElementById('app'), sayBox = document.getElementById('say'), camera = document.getElementById('camera');
const st = S.load();
let view = { name: st.current ? 'list' : 'home' };
let form = { mode: 'timed', limit: 180, practice: false };
let pos = null, posNote = '', heading = null, watch = null;
let shot = null;            // the photo being judged: { id, blob, url }
let urls = [];              // object URLs on the current screen
let shareFiles = [], sayTimer, offline = false, sure = '';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const clock = (t) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Los_Angeles' });
const day = (t) => new Date(t).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'America/Los_Angeles' });
const left = (ms) => { const m = Math.ceil(ms / E.MIN), h = Math.floor(m / 60); return h ? `${h} h${m % 60 ? ` ${m % 60} m` : ''}` : `${m} min`; };
function say(t) { sayBox.textContent = t; clearTimeout(sayTimer); sayTimer = setTimeout(() => (sayBox.textContent = ''), 5000); }
function persist() { try { S.save(st); return true; } catch { say('This phone would not save. Free up some space before you go on.'); return false; } }
function go(name, extra = {}) { sayBox.textContent = ''; view = { name, ...extra }; sure = ''; draw(); scrollTo(0, 0); app.querySelector('h1')?.focus({ preventScroll: true }); }

const flag = (s) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M2 2H22V22Z" fill="#E8602C"/><path d="M2 2V22H22Z" fill="#fff"/><rect x="1" y="1" width="22" height="22" fill="none" stroke="#E8602C" stroke-width="2"/></svg>`;
const box = (d) => `<svg aria-hidden="true" width="24" height="24" viewBox="0 0 22 22"><rect x="1" y="1" width="20" height="20" rx="4" fill="${d ? '#12402E' : '#fff'}" stroke="#12402E" stroke-width="2"/>${d ? '<path d="M6 11L10 15L16 7" fill="none" stroke="#fff" stroke-width="2.5"/>' : ''}</svg>`;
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
  const back = E.walkBack(pos);
  if (back < 2) return 'You are at the finish spot.';
  if (ms / E.MIN <= back + 3) return `Time to turn around. The finish is about ${back} minutes away.`;
  return `The finish is about ${back} minutes' walk from here.`;
}

const screens = {
  home() {
    const now = Date.now(), prob = form.practice ? '' : E.startProblem(form.mode, form.limit, now);
    const best = bestFor(form.limit);
    const why = { dark: 'Hunts run in daylight. You can still try one out at home.', sunset: `Sunset is at ${clock(E.sunset(now))}. ${form.mode === 'timed' ? 'Pick a shorter hunt or start earlier.' : 'There is not enough daylight left to start.'}` }[prob];
    const pick = (name, opts, cur) => `<div class="pick">${opts.map(([v, t, off]) => `<label><input type="radio" name="${name}" value="${v}" ${String(cur) === String(v) ? 'checked' : ''} ${off ? 'disabled' : ''}><span>${t}</span></label>`).join('')}</div>`;
    return `<div class="hero">${flag(48)}<div><small>${day(now)}</small>${h1('Today’s hunt')}</div></div><div class="pad">
<fieldset><legend>How are you getting around?</legend>${pick('way', [['walk', 'Walk'], ['run', 'Run', 1], ['drive', 'Drive', 1]], 'walk')}<p class="mut" style="padding-top:6px">Run and drive hunts are still being made.</p></fieldset>
<fieldset><legend>With a clock, or without?</legend>${pick('mode', [['timed', 'Timed'], ['relaxed', 'Relaxed']], form.mode)}</fieldset>
${form.mode === 'timed' ? `<fieldset><legend>How long have you got?</legend>${pick('limit', [[120, '2 hours'], [180, '3 hours'], [240, '4 hours']], form.limit)}</fieldset>` : '<p>No medals and nothing lost for time. Finish whenever you like.</p>'}
<div class="box"><b>Central Park and downtown San Mateo</b>Start and finish at the corner of 5th and Laurel. ${esc(START.parking)}</div>
${form.mode === 'timed' && best != null ? `<p>Best ${form.limit / 60} hour walk so far: <b>${best}</b></p>` : ''}
${form.practice ? '<div class="box y"><b>Trying it out</b>This hunt ignores daylight and opening hours, and won’t count towards your best score.</div>' : ''}
${why ? `<div class="box y">${why}</div>` : ''}
<div class="end"><button data-act="start" ${prob ? 'disabled' : ''}>${form.practice ? 'Start a try-out' : form.mode === 'timed' ? `Start the ${form.limit / 60} hour hunt` : 'Start a relaxed hunt'}</button>
<button class="link" data-act="practice">${form.practice ? 'Back to a real hunt' : 'Try it out at home'}</button>
${st.history.length ? '<button class="link" data-act="history">Past hunts and photos</button>' : ''}
<p class="mut" id="ready">${readyText()}</p></div></div>`;
  },
  rules() {
    return `<div class="hero">${flag(48)}<div>${h1('Before you go')}</div></div><div class="pad"><div class="box"><b>You two are in charge</b>These places were checked from published sources, not in person. Things close, move and change.</div>
<p>Obey posted signs. Stay on public paths and sidewalks, and cross at signals.</p><p>If something looks closed, private or unsafe, skip it or swap it.</p><p>Don’t climb, pick or move anything, and keep strangers out of your photos.</p><p>Look up from the phone when you walk.</p>
<div class="box"><b>Your location</b>The phone will ask to use it, for directions and the walk back. It stays on this phone. You can say no and still play.</div>
<div class="end"><button data-act="agree">We’re ready</button><button class="alt" data-act="home">Not yet</button></div></div>`;
  },
  list() {
    const h = st.current;
    const row = (i, m) => {
      const it = ALL[i.id], open = E.isOpen(h, i.id), d = !!i.foundAt;
      if (!open) return `<li><button disabled>${flag(24)}<span><b>Mystery item</b> opens after ${it.after} finds</span><b>${it.pts}</b></button></li>`;
      return `<li><button data-act="item" data-id="${i.id}" class="${d ? 'done' : ''}">${m && !d ? flag(24) : box(d)}<span>${esc(it.title)}${d ? '<span class="hid">, found</span>' : ''}</span><b>${it.pts}</b></button></li>`;
    };
    return `${top(h)}${medalBar(h)}<div class="pad" style="padding-top:8px"><p id="back" class="mut" style="padding-top:6px">${turnBack(h)}</p>
<h1 class="mut" tabindex="-1" style="font:400 16px Barlow,sans-serif;outline:0">${E.available(h)} points to find. You don’t need them all.</h1>
<ul class="list">${h.items.map((i) => row(i)).join('')}${h.mystery.map((i) => row(i, true)).join('')}</ul>
<div class="end">${sure === 'finish' ? `<div class="box y"><b>${finishWarning(h)}</b></div><button data-act="finish">Yes, finish the hunt</button><button class="alt" data-act="keep">Keep hunting</button>` : `<button class="alt" data-act="finish">${h.limit ? 'We’re back, finish' : 'Finish'}</button>`}</div></div>`;
  },
  item() {
    const h = st.current, it = ALL[view.id], got = [...h.items, ...h.mystery].find((i) => i.id === view.id), sw = E.swapFor(h, view.id);
    const hrs = it.hours && !h.practice ? `<p class="mut">Open until ${clockHour(it)} today.</p>` : '';
    return `${top(h)}<div class="pad"><button class="link" data-act="list" style="width:auto;align-self:flex-start;padding:0">Back to the list</button>${h1(esc(it.title))}<p>${esc(it.clue)}</p>${hrs}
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
    return `<div class="pad dark" style="padding-top:calc(48px + env(safe-area-inset-top));padding-inline:24px">${flag(96)}<p style="color:var(--soft)">That’s ${E.finds(h)} finds. You’ve opened a mystery item.</p>${h1(esc(it.title))}<p>${esc(it.clue)}</p><div class="big" style="font-size:48px;color:var(--y)">${it.pts} points</div>
<div class="end btns">${h.limit ? `<p style="color:var(--soft)">${timeText(h)[1]}</p>` : ''}<button data-act="item" data-id="${it.id}">Go for it</button><button class="alt" data-act="list">Save it for later</button></div></div>`;
  },
  result() {
    const h = st.history.find((x) => x.id === view.id), now = h.endedAt, late = E.lateMinutes(h), m = E.medal(h, now), all = [...h.items, ...h.mystery];
    const sum = (l) => l.filter((i) => i.foundAt).reduce((s, i) => s + ALL[i.id].pts, 0), n = (l) => l.filter((i) => i.foundAt).length;
    const missed = all.filter((i) => !i.foundAt && E.isOpen(h, i.id)), next = h.limit && E.medals(h).find((x) => x.at > E.score(h, now));
    const col = { Gold: ['#D99A1C', '#F6C445'], Silver: ['#8E9896', '#D5DCDA'], Bronze: ['#8F4F22', '#CC8046'] }[m];
    const medalSvg = m ? `<svg role="img" aria-label="${m} medal" width="104" height="122" viewBox="0 0 120 140" style="flex:none"><path d="M30 0H58L72 50H48Z" fill="#E8602C"/><path d="M90 0H62L48 50H72Z" fill="#fff"/><circle cx="60" cy="90" r="46" fill="${col[0]}"/><circle cx="60" cy="90" r="37" fill="${col[1]}"/><path d="M60 66V114M60 68L84 78L60 90Z" fill="#12402E" stroke="#12402E" stroke-width="4"/></svg>` : flag(80);
    const best = bestFor(h.limit), s = E.score(h, now), found = n(all);
    return `<div class="hero" style="align-items:center;padding-top:calc(28px + env(safe-area-inset-top))">${medalSvg}<div><small>${m ? `${m} medal` : h.limit ? 'Hunt finished' : 'Relaxed hunt finished'}</small>${h1(`<span style="font-size:72px;line-height:1">${s}</span><br><span style="font:400 17px Barlow">points</span>`)}</div></div>
<div class="pad"><p class="mut">${day(h.startedAt)}, ${clock(h.startedAt)} to ${clock(h.endedAt)}${h.practice ? '. Try-out' : ''}</p>
<div><div class="row"><span>Regular finds: ${n(h.items)}</span><b>${sum(h.items)}</b></div><div class="row"><span>Mystery items: ${n(h.mystery)}</span><b>${sum(h.mystery)}</b></div>${late ? `<div class="row" style="color:var(--o)"><span>${late} minute${late > 1 ? 's' : ''} late</span><b>−${late * E.LATE_COST}</b></div>` : ''}</div>
${next ? `<p>${next.name} was ${next.at - s} points away.</p>` : ''}${h.limit && !h.practice && best != null ? `<p>Best ${h.limit / 60} hour walk so far: <b>${best}</b></p>` : ''}
${missed.length ? `<div class="box"><b>The ones that got away</b>${missed.map((i) => esc(ALL[i.id].title)).join('. ')}.</div>` : ''}
<div class="grid" id="grid"></div>
<div class="end">${found ? '<button data-act="share">Save or share our photos</button><p class="mut">Phones can clear website data when space runs low, so save the ones you love.</p>' : ''}<button class="alt" data-act="home">Done</button>
${sure === 'delete' ? `<div class="box y">Delete this hunt, its score and its photos from this phone? This can’t be undone.</div><button data-act="delete">Yes, delete it</button>` : '<button class="link" data-act="delete">Delete this hunt</button>'}</div></div>`;
  },
  history() {
    return `<div class="hero"><div>${h1('Past hunts')}</div></div><div class="pad"><ul class="list">${st.history.map((h) => `<li><button data-act="open" data-id="${h.id}"><span>${day(h.startedAt)}<br><span class="mut">${h.limit ? `${h.limit / 60} hour walk` : 'Relaxed walk'}${h.practice ? ', try-out' : ''}${E.medal(h, h.endedAt) ? `, ${E.medal(h, h.endedAt).toLowerCase()}` : ''}</span></span><b>${E.score(h, h.endedAt)}</b></button></li>`).join('')}</ul><div class="end"><button class="alt" data-act="home">Back</button></div></div>`;
  },
};
const readyText = () => (offline ? 'Saved on this phone. It will work without signal.' : 'Keep this open for a moment so it can save for use without signal.');
const bestFor = (limit) => { const l = st.history.filter((h) => !h.practice && h.limit === limit && limit); return l.length ? Math.max(...l.map((h) => E.score(h, h.endedAt))) : null; };
function clockHour(it) { const wk = ['Sat', 'Sun'].includes(new Date().toLocaleDateString('en-US', { weekday: 'short', timeZone: 'America/Los_Angeles' })); const c = (wk ? it.hours.weekend : it.hours.weekday)[1]; return `${c > 12 ? c - 12 : c} ${c >= 12 ? 'PM' : 'AM'}`; }
function finishWarning(h) {
  if (pos && h.limit) { const d = E.distance(pos, START); if (d > 150) return `You look to be ${E.far(d)} from the finish. Finish anyway?`; }
  return 'Finish this hunt now?';
}
function way(it) {
  const from = pos ?? START, d = E.distance(from, it.at), b = E.bearing(from, it.at), turn = heading == null ? b : b - heading;
  const canAsk = typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function' && heading == null;
  const note = pos ? (heading == null ? 'North is at the top of the dial.' : 'Hold the phone flat. The arrow points the way.') : `Measured from the start, at 5th and Laurel. ${posNote}`;
  return `<svg role="img" aria-label="Arrow pointing ${E.compass(b)}" viewBox="0 0 290 290"><circle cx="145" cy="145" r="138" fill="#fff" stroke="#12402E" stroke-width="5"/><g transform="rotate(${heading == null ? 0 : -heading} 145 145)" font-family="Barlow,sans-serif" font-weight="700" font-size="22" fill="#17241D" text-anchor="middle"><path d="M145 14V30M145 260V276M14 145H30M260 145H276" stroke="#12402E" stroke-width="3"/><text x="145" y="54">N</text><text x="145" y="252">S</text><text x="46" y="153">W</text><text x="244" y="153">E</text></g><g transform="rotate(${turn} 145 145)"><path d="M145 60L170 150H120Z" fill="#E8602C"/><path d="M145 60L170 150H145Z" fill="#B5431A"/><path d="M120 150H170L145 212Z" fill="#B9C4BC"/></g><circle cx="145" cy="145" r="8" fill="#17241D"/></svg>
${pos && d < 25 ? '<div class="big">Very close</div><div>Look around you.</div>' : `<div class="big">${E.far(d)}</div><div>${E.compass(b)}, in a straight line</div>`}<p class="mut">${note}</p>${canAsk ? '<button class="alt" data-act="compass">Turn on the compass</button>' : ''}`;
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
  for (const i of [...h.items, ...h.mystery].filter((x) => x.foundAt).sort((a, b) => a.foundAt - b.foundAt)) {
    const b = await S.getPhoto(h.id, i.id).catch(() => null);
    if (!grid.isConnected) return;
    if (!b) continue;
    shareFiles.push(new File([b], `hunt-${i.id}.jpg`, { type: 'image/jpeg' }));
    const u = URL.createObjectURL(b); urls.push(u);
    const f = document.createElement('figure'), img = new Image(); img.src = u; img.alt = ''; f.append(img, ALL[i.id].title); grid.append(f);
  }
}

function tick() {
  const h = st.current; if (!h) { if (view.name === 'home') { const r = document.getElementById('ready'); if (r) r.textContent = readyText(); } return; }
  if (h.limit && Date.now() >= E.cutoff(h)) { end(); say('The hunt ended 30 minutes after your time was up.'); return; }
  const set = (id, t) => { const e = document.getElementById(id); if (e && e.textContent !== String(t)) e.textContent = t; };
  set('time', timeText(h)[1]); set('pts', E.score(h, Date.now())); set('back', turnBack(h));
  const f = document.getElementById('fill'); if (f) f.style.width = `${(E.score(h, Date.now()) / E.available(h)) * 100}%`;
}
function drawWay() {
  const w = document.getElementById('way');
  if (w && view.name === 'item' && !w.contains(document.activeElement)) w.innerHTML = way(ALL[view.id]);
}
function locate() {
  if (watch != null || !navigator.geolocation || !st.current) return;
  watch = navigator.geolocation.watchPosition(
    (p) => { pos = { lat: p.coords.latitude, lng: p.coords.longitude }; posNote = ''; drawWay(); tick(); },
    (e) => { posNote = e.code === 1 ? 'Location is off for this site.' : 'Looking for your location.'; if (e.code === 1) { pos = null; stopLocate(); } drawWay(); },
    { enableHighAccuracy: true, maximumAge: 10000, timeout: 30000 });
}
function stopLocate() { if (watch != null) navigator.geolocation.clearWatch(watch); watch = null; }
let lastTurn = 0;
function turned(e) {
  const v = e.webkitCompassHeading ?? (e.absolute && e.alpha != null ? 360 - e.alpha : null);
  if (v == null || Date.now() - lastTurn < 150) return;
  lastTurn = Date.now(); heading = (v + (screen.orientation?.angle ?? 0)) % 360; drawWay();
}
function listenCompass() { addEventListener('deviceorientationabsolute', turned); addEventListener('deviceorientation', turned); }

function end() {
  const h = E.finish(st.current, Date.now());
  st.history.unshift(h); st.current = null; persist(); stopLocate(); pos = null; clearShot();
  go('result', { id: h.id });
}
function clearShot() { if (shot) URL.revokeObjectURL(shot.url); shot = null; }

const acts = {
  home: () => go('home'), list: () => { clearShot(); go('list'); }, history: () => go('history'), keep: () => { sure = ''; draw(); },
  practice() { form.practice = !form.practice; draw(); },
  start() { if (!form.practice && E.startProblem(form.mode, form.limit, Date.now())) return draw(); go('rules'); },
  agree() {
    if (!form.practice && E.startProblem(form.mode, form.limit, Date.now())) return go('home');
    const seen = st.history.filter((h) => !h.practice).flatMap((h) => [...h.items, ...h.mystery]).filter((i) => i.foundAt).map((i) => i.id);
    st.current = E.deal({ ...form, now: Date.now(), seen });
    if (!persist()) { st.current = null; return; }
    navigator.storage?.persist?.().catch(() => {});
    locate(); go('list');
  },
  item: (b) => go('item', { id: b.dataset.id }), open: (b) => go('result', { id: b.dataset.id }),
  camera() { camera.value = ''; camera.click(); },
  discard() { const id = shot.id; clearShot(); go('item', { id }); },
  async accept(b) {
    b.disabled = true;
    const h = st.current, { id, blob } = shot, now = Date.now();
    const before = h.mystery.filter((i) => E.isOpen(h, i.id)).length;
    try { await S.putPhoto(h.id, id, blob); } catch { b.disabled = false; return say('The photo would not save. Free up some space and try again.'); }
    if (st.current !== h || !E.find(h, id, now)) { clearShot(); return st.current && go('list'); }
    persist(); clearShot();
    const opened = h.mystery.filter((i) => E.isOpen(h, i.id));
    if (opened.length > before) return go('mystery', { id: opened.at(-1).id });
    go('list');
    say(E.finds(h) === h.items.length + h.mystery.length ? 'You found everything! Head for the finish.' : `${ALL[id].pts} points added.`);
  },
  swap() {
    if (sure !== 'swap') { sure = 'swap'; return draw(); }
    const id = E.swap(st.current, view.id); persist(); if (id) { go('item', { id }); say('Swapped.'); }
  },
  finish() { if (sure !== 'finish') { sure = 'finish'; draw(); app.querySelector('[data-act=finish]').scrollIntoView({ block: 'center' }); } else end(); },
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
app.addEventListener('change', (e) => {
  const { name, value } = e.target;
  if (name === 'mode') form.mode = value; else if (name === 'limit') form.limit = +value; else return;
  draw(); app.querySelector(`input[name="${name}"][value="${value}"]`)?.focus();
});
camera.addEventListener('change', async () => {
  const f = camera.files[0], id = view.name === 'judge' ? shot.id : view.id; if (!f || !id || !st.current) return;
  say('Getting your photo ready.');
  try { const blob = await S.shrink(f); clearShot(); shot = { id, blob, url: URL.createObjectURL(blob) }; sayBox.textContent = ''; go('judge'); } catch { say('That photo could not be opened. Please try again.'); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) stopLocate(); else { tick(); locate(); } });
setInterval(tick, 1000);

if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission !== 'function') listenCompass();
draw(); tick(); locate();
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => { offline = true; tick(); }).catch(() => {});
}
