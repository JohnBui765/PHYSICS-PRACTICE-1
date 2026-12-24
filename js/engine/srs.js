/* Spaced repetition */
import { S, addDays, today } from './core.js';

/* ==========================================================
   SPACED REPETITION — item level (copied from Drill), boxes [0, 1, 3, 7, 21] days
   S.srs[key] = [box, 'YYYY-MM-DD' due]; box 5 = retired.
   A right answer slower than the fact's target keeps its box:
   the aim is fast recall, not just recall.
   ========================================================== */
export const INTERVALS = [0, 1, 3, 7, 21], RETIRED = 5, SRS_MAX = 5000;

export function srsUpdate(key, ok, ms, target) {
  const t = today(), e = S.srs[key], box = e ? e[0] : 0;
  let next;
  if (!ok) next = [0, t];
  else if (ms > target) next = box >= RETIRED ? [4, addDays(t, INTERVALS[4])] : [box, addDays(t, Math.max(1, INTERVALS[box]))];
  else next = box >= 4 ? [RETIRED, t] : [box + 1, addDays(t, INTERVALS[box + 1])];
  S.srs[key] = next;
  return next;
}
/* Version 1 facts: weak ones are due today, the rest in 3 days. */
export function seedSrs(facts) {
  const t = today(), out = {};
  Object.keys(facts || {}).forEach(k => {
    const f = facts[k]; if (!f || !f.n) return;
    out[k] = f.ok / f.n < 0.8 ? [0, t] : [2, addDays(t, 3)];
  });
  return out;
}
/* Over the cap: drop retired facts first, then those due furthest away. */
export function srsPrune() {
  if (!S.srs) return;
  const keys = Object.keys(S.srs);
  if (keys.length <= SRS_MAX) return;
  keys.sort((a, b) => (S.srs[b][0] - S.srs[a][0]) || (S.srs[a][1] < S.srs[b][1] ? 1 : -1));
  keys.slice(0, keys.length - SRS_MAX).forEach(k => { delete S.srs[k]; });
}
