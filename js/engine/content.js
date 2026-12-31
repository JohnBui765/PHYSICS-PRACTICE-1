/* The lessons, terms, formulas, rules and problems: read from data/zone-*.json the first time Kelvin starts,
   then kept offline by the service worker. No DOM. */

/* The zones, in the order of the Vietnamese programme (GDPT 2018): six from release 1 (Vật lí 10 and the
   thermal and gas topics of Vật lí 12), then electric field and current and circuits (Vật lí 11, kelvin-v4), then magnetism and induction (Vật lí 12, kelvin-v5), then electricity at home (kelvin-v7).
   Zone ids are saved with progress: never rename them. tint is an index into the Atlat pastels (kit.js). */
export const ZONE_IDS = ['foundations', 'kinematics', 'forces', 'energy', 'thermal', 'gas', 'electric', 'circuits', 'magnetism', 'home'];

import { parseWords, parseSay, short, number } from './words.js';

export const C = {
  zones: [], zone: {}, lessons: [], lesson: {}, terms: [], term: {}, formulas: [], formula: {},
  rules: [], rule: {}, problems: [], problem: {}, say: { units: {}, mistakes: {} }, ready: false
};
/* one zone's word list (data/words-<zone>.txt): its entries become the zone's terms */
export function addWords(text, zoneId) {
  const w = parseWords(text, zoneId);
  w.terms.forEach(t => { C.terms.push(t); C.term[t.id] = t; });
  return w;
}

/* Index one zone's file. Exported so tests can index files read from disk. */
export function addZone(z) {
  C.zones.push(z); C.zone[z.id] = z;
  (z.lessons || []).forEach(l => { l.zone = z.id; C.lessons.push(l); C.lesson[l.id] = l; });
  (z.terms || []).forEach(t => { t.zone = z.id; C.terms.push(t); C.term[t.id] = t; });
  (z.formulas || []).forEach(f => { f.zone = z.id; C.formulas.push(f); C.formula[f.id] = f; });
  (z.rules || []).forEach(r => { r.zone = z.id; C.rules.push(r); C.rule[r.id] = r; });
  (z.problems || []).forEach(p => { p.zone = z.id; C.problems.push(p); C.problem[p.id] = p; });
}
export function sortZones() {
  C.zones.sort((a, b) => ZONE_IDS.indexOf(a.id) - ZONE_IDS.indexOf(b.id));
  C.lessons.sort((a, b) => ZONE_IDS.indexOf(a.zone) - ZONE_IDS.indexOf(b.zone));
  C.terms.forEach(t => { t.cls = short(t); });
  number(C.terms, C.zones);
}

let loading = null;
export function loadContent() {
  if (loading) return loading;
  const get = (url, kind) => fetch(url).then(r => { if (!r.ok) throw new Error(url + ': ' + r.status); return kind === 'json' ? r.json() : r.text(); });
  loading = Promise.all([
    Promise.all(ZONE_IDS.map(id => get('./data/zone-' + id + '.json', 'json'))),
    Promise.all(ZONE_IDS.map(id => get('./data/words-' + id + '.txt'))),
    get('./data/say-units.txt'), get('./data/say-mistakes.txt')
  ]).then(([zones, words, units, mistakes]) => {
    zones.forEach(addZone);
    words.forEach((t, i) => addWords(t, ZONE_IDS[i]));
    C.say = { units: parseSay(units), mistakes: parseSay(mistakes) };
    sortZones(); C.ready = true; return C;
  });
  return loading;
}

/* the lesson a term, formula or rule belongs to (the first lesson that lists it) */
export function lessonOf(kind, id) {
  const key = kind === 'term' ? 'terms' : kind === 'formula' ? 'formulas' : 'rules';
  return C.lessons.find(l => (l[key] || []).indexOf(id) > -1) || null;
}
