/* Progress: every answer updates the item's spaced-review box (Drill's srs.js) and its right/tries count.
   Item keys (saved: never rename): term:<id>  formula:<id>:<variable>  rule:<id>  problem:<id>
   A lesson's mastery is the mean box of its items (0–5, 5 = retired) over 5. No DOM. */
import { S, save, today } from './core.js';
import { srsUpdate, RETIRED } from './srs.js';
import { C } from './content.js';

export function record(key, ok) {
  const st = S.stats[key] || [0, 0];
  st[0] += ok ? 1 : 0; st[1]++;
  S.stats[key] = st;
  srsUpdate(key, ok, 0, 1e9);   /* no speed target in Kelvin: a right answer always moves up a box */
  save('stats', 'srs');
}
export const boxOf = key => (S.srs[key] ? Math.min(RETIRED, S.srs[key][0]) : 0);
export const isDue = key => !!S.srs[key] && S.srs[key][0] < RETIRED && S.srs[key][1] <= today();
export const tried = key => !!S.stats[key];

/* the item keys a lesson teaches */
export function lessonItems(l) {
  const out = [];
  (l.terms || []).forEach(id => { const t = C.term[id]; if (t && t.demo) out.push('term:' + id); });
  (l.formulas || []).forEach(id => { const f = C.formula[id]; if (f) Object.keys(f.solve || {}).forEach(v => out.push('formula:' + id + ':' + v)); });
  (l.rules || []).forEach(id => { if (C.rule[id]) out.push('rule:' + id); });
  C.problems.filter(p => p.lesson === l.id).forEach(p => out.push('problem:' + p.id));
  return out;
}
export function lessonMastery(l) {
  const items = lessonItems(l);
  if (!items.length) return 0;
  return items.reduce((a, k) => a + boxOf(k), 0) / (items.length * RETIRED);
}
/* 0 none, 1 started, 2 growing, 3 strong, 4 mastered: how full the lesson's colour is on the concept map */
export function level(m) { return m >= 0.9 ? 4 : m >= 0.6 ? 3 : m >= 0.3 ? 2 : m > 0 ? 1 : 0; }

export function bumpStreak() {
  const t = today(), s = S.streak;
  if (s.last === t) return;
  const y = new Date(); y.setDate(y.getDate() - 1);
  const ys = y.getFullYear() + '-' + String(y.getMonth() + 1).padStart(2, '0') + '-' + String(y.getDate()).padStart(2, '0');
  s.n = s.last === ys ? s.n + 1 : 1; s.last = t;
  save('streak');
}
