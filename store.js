// Everything stays on this phone: hunts in localStorage, photos in IndexedDB.
const KEY = 'scavenger-hunt';
export function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.v === 1) return s; } catch { /* start fresh */ }
  return { v: 1, current: null, history: [], agreed: false };
}
export function save(s) { localStorage.setItem(KEY, JSON.stringify(s)); }

let db;
function open() {
  db ??= new Promise((ok, no) => {
    const r = indexedDB.open(KEY, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('photos');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  }).catch((e) => { db = null; throw e; });
  return db;
}
async function run(mode, fn) {
  const d = await open();
  return new Promise((ok, no) => {
    const t = d.transaction('photos', mode), r = fn(t.objectStore('photos'));
    t.oncomplete = () => ok(r.result);
    t.onerror = t.onabort = () => no(t.error);
  });
}
// Bytes, not Blobs: some iPhones lose stored Blobs.
export const putPhoto = async (hunt, id, blob) => { const b = await blob.arrayBuffer(); return run('readwrite', (s) => s.put(b, `${hunt}/${id}`)); };
export const getPhoto = async (hunt, id) => { const b = await run('readonly', (s) => s.get(`${hunt}/${id}`)); return b ? new Blob([b], { type: 'image/jpeg' }) : null; };
export const dropPhotos = (hunt) => run('readwrite', (s) => s.delete(IDBKeyRange.bound(`${hunt}/`, `${hunt}/\uffff`)));

export async function shrink(file, max = 1600) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return await new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('No image'))), 'image/jpeg', 0.85));
  } finally { URL.revokeObjectURL(url); }
}
