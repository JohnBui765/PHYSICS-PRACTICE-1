/* The lessons, terms, formulas, rules and problems: read from data/zone-*.json the first time Kelvin starts,
   then kept offline by the service worker. No DOM. */

/* The six zones of release 1, in the order of the Vietnamese programme (GDPT 2018).
   Zone ids are saved with progress: never rename them. tint is an index into the Atlat pastels (kit.js). */
export const ZONE_IDS = ['foundations', 'kinematics', 'forces', 'energy', 'thermal', 'gas'];

export const C = {
  zones: [], zone: {}, lessons: [], lesson: {}, terms: [], term: {}, formulas: [], formula: {},
  rules: [], rule: {}, problems: [], problem: {}, ready: false
};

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
}

let loading = null;
export function loadContent() {
  if (loading) return loading;
  loading = Promise.all(ZONE_IDS.map(id => fetch('./data/zone-' + id + '.json').then(r => {
    if (!r.ok) throw new Error('data/zone-' + id + '.json: ' + r.status);
    return r.json();
  }))).then(list => { list.forEach(addZone); sortZones(); C.ready = true; return C; });
  return loading;
}

/* the lesson a term, formula or rule belongs to (the first lesson that lists it) */
export function lessonOf(kind, id) {
  const key = kind === 'term' ? 'terms' : kind === 'formula' ? 'formulas' : 'rules';
  return C.lessons.find(l => (l[key] || []).indexOf(id) > -1) || null;
}
