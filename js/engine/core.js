/* Version, seeded random numbers, dates, saved data and settings (no DOM in this file) */
import { srsPrune } from './srs.js';

export const VERSION = 'kelvin-v3';   /* keep in step with VERSION in sw.js (the tests check) */
export const APP = 'Kelvin';

/* ---------- randomness: one seedable source; ?seed=N replays a session ---------- */
function mulberry32(a) {
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export let rng;   /* set in init() */
export let SEED;
/* a printed sheet takes its own seed; the app's sequence carries on afterwards */
export function withSeed(seed, fn) { const keep = rng; rng = mulberry32(seed); try { return fn(); } finally { rng = keep; } }
export const rnd = (lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
export const pick = arr => arr[Math.floor(rng() * arr.length)];
export function shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------- dates: local calendar days, never UTC ---------- */
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export const today = () => ymd(new Date());
export const addDays = (s, n) => { const p = s.split('-'); return ymd(new Date(+p[0], +p[1] - 1, +p[2] + n)); };

/* ---------- storage ----------
   Saved data lives in IndexedDB (database "physics-practice-1", store "kv"), and Kelvin asks the browser to
   keep it (navigator.storage.persist). Every value is JSON text under its phys.* key. Store.open() runs once
   at start-up and copies the database into memory, so get() and set() stay instant. Each change is also
   noted in localStorage under "physics-practice-1:unsaved:" + key until the database has it, and open()
   saves any note left over. If IndexedDB can't open, localStorage is used; if that is blocked too, memory.
   This is Drill's Store with Kelvin's own names: nothing here reads or writes Drill's data. */
export let Store;   /* set in init() */

/* ---------- settings and progress ---------- */
const DEFAULTS = {
  decimal: 'point',     /* the keypad's decimal key: 'point' (2.5) or 'comma' (2,5) */
  typeNames: false,     /* Name it: false = word buttons, true = type the English term */
  labels: true,         /* Learn: labels on the pictures */
  sound: true, haptics: true
};
export let S = null;
export function loadState() {
  S = {
    cfg: Object.assign({}, DEFAULTS, Store.get('phys.cfg', {})),
    srs: Store.get('phys.srs', {}),        /* item key -> [box, due] (srs.js) */
    stats: Store.get('phys.stats', {}),    /* item key -> [right, tries] */
    best: Store.get('phys.best', {}),      /* mode:scope -> best result */
    seen: Store.get('phys.seen', {}),      /* lesson id -> date first opened */
    streak: Store.get('phys.streak', { last: null, n: 0 })
  };
}
const KEYS = ['cfg', 'srs', 'stats', 'best', 'seen', 'streak'];
export function save(...which) {
  if (!which.length) which = KEYS;
  if (which.indexOf('srs') > -1) srsPrune();
  which.forEach(k => Store.set('phys.' + k, S[k]));
}
export { KEYS as SAVED_KEYS };

export function init() {
  const m = /[?&]seed=(\d+)/.exec(typeof location !== 'undefined' ? location.search : '');
  SEED = m ? +m[1] : (Date.now() ^ Math.floor(performance.now() * 1000)) >>> 0;
  rng = mulberry32(SEED);
  Store = (() => {
    const DB = 'physics-practice-1', OS = 'kv', MOVED = '__moved';   /* MOVED: when localStorage was copied in */
    const UNSAVED = 'physics-practice-1:unsaved:', GONE = '\u0000removed', NOTE_MAX = 200000;   /* bigger values aren't noted */
    const mem = {};
    let mode = 'memory', db = null;
    const lsOk = (() => { try { localStorage.setItem('__t', '1'); localStorage.removeItem('__t'); return true; } catch (e) { return false; } })();
    const lsKeys = () => {
      const out = [];
      try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.indexOf('phys.') === 0) out.push(k); } } catch (e) { /* none */ }
      return out;
    };
    const done = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    const ended = t => new Promise((res, rej) => { t.oncomplete = () => res(); t.onerror = t.onabort = () => rej(t.error); });
    function connect() {
      return new Promise((res, rej) => {
        if (typeof indexedDB === 'undefined') { rej(new Error('no IndexedDB')); return; }
        const q = indexedDB.open(DB, 1);
        q.onupgradeneeded = () => q.result.createObjectStore(OS);
        q.onsuccess = () => res(q.result);
        q.onerror = () => rej(q.error);
        q.onblocked = () => rej(new Error('blocked'));
        setTimeout(() => rej(new Error('IndexedDB did not answer')), 4000);
      });
    }
    /* one change to the database, noted in localStorage until the database has it */
    function write(k, s) {
      let noted = false;
      if (lsOk && s.length <= NOTE_MAX) { try { localStorage.setItem(UNSAVED + k, s); noted = true; } catch (e) { /* full: not noted */ } }
      const t = db.transaction(OS, 'readwrite'), w = t.objectStore(OS);
      if (s === GONE) w.delete(k); else w.put(s, k);
      if (noted) t.oncomplete = () => { try { if (localStorage.getItem(UNSAVED + k) === s) localStorage.removeItem(UNSAVED + k); } catch (e) { /* kept: saved again next start */ } };
    }
    return {
      get live() { return mode !== 'memory'; },
      get mode() { return mode; },
      async open() {
        try {
          db = await connect();
          /* another tab (or a test) wants to delete or upgrade the database: let it, and stop writing */
          db.onversionchange = () => { db.close(); db = null; mode = 'closed'; };
          const st = db.transaction(OS, 'readonly').objectStore(OS);
          const [keys, vals] = await Promise.all([done(st.getAllKeys()), done(st.getAll())]);
          keys.forEach((k, i) => { mem[k] = vals[i]; });
          if (!(MOVED in mem)) {
            const t = db.transaction(OS, 'readwrite'), w = t.objectStore(OS);
            lsKeys().forEach(k => { const v = localStorage.getItem(k); if (v != null) { w.put(v, k); mem[k] = v; } });
            mem[MOVED] = new Date().toISOString(); w.put(mem[MOVED], MOVED);
            await ended(t);
          }
          /* changes the database never received (the app closed mid-write): save them now */
          const notes = [];
          try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.indexOf(UNSAVED) === 0) notes.push([k.slice(UNSAVED.length), localStorage.getItem(k)]); } } catch (e) { /* none */ }
          if (notes.length) {
            const t = db.transaction(OS, 'readwrite'), w = t.objectStore(OS);
            notes.forEach(([k, v]) => { if (v === GONE) { w.delete(k); delete mem[k]; } else { w.put(v, k); mem[k] = v; } });
            await ended(t);
            notes.forEach(([k]) => localStorage.removeItem(UNSAVED + k));
          }
          mode = 'idb';
          if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
        } catch (e) {
          db = null;
          if (lsOk) { mode = 'local'; lsKeys().forEach(k => { mem[k] = localStorage.getItem(k); }); } else mode = 'memory';
        }
      },
      get(k, d) {
        try { const v = mem[k]; return v == null ? d : JSON.parse(v); }
        catch (e) { return d; }
      },
      set(k, v) {
        const s = JSON.stringify(v);
        mem[k] = s;
        if (mode === 'idb' && db) { try { write(k, s); return; } catch (e) { mode = lsOk ? 'local' : 'memory'; } }
        if (mode === 'local') try { localStorage.setItem(k, s); } catch (e) { /* full: kept in memory */ }
      },
      remove(k) {
        delete mem[k];
        if (mode === 'idb' && db) { try { write(k, GONE); return; } catch (e) { mode = lsOk ? 'local' : 'memory'; } }
        if (mode === 'local') try { localStorage.removeItem(k); } catch (e) { /* nothing to do */ }
      },
      /* what is really saved under k, read back from the database (tests use it) */
      saved(k) {
        if (mode !== 'idb' || !db) return Promise.resolve(mode === 'local' ? localStorage.getItem(k) : null);
        return done(db.transaction(OS, 'readonly').objectStore(OS).get(k)).then(v => (v === undefined ? null : v));
      }
    };
  })();
}

/* for tests outside the browser */
export function seedOnly(seed) { SEED = seed; rng = mulberry32(seed); }
