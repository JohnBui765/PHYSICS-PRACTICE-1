/* Numbers: showing them, reading what was typed, judging an answer, and dealing a Compute problem. No DOM. */
import { compile } from './expr.js';

/* ---------- showing numbers ----------
   fmt(x, sf) rounds to sf significant figures (default 3) and writes very large or small numbers as
   a × 10ⁿ. dec is the decimal mark the person chose: '.' or ','. Trailing zeros of the rounding are kept
   only when keep is true (an answer to "2 significant figures" shows 2.0, not 2). */
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export const sup = n => String(n).split('').map(c => SUP[c] || c).join('');
export function fmt(x, sf = 3, dec = '.', keep = false) {
  if (!isFinite(x)) return '—';
  if (x === 0) return '0';
  const neg = x < 0, a = Math.abs(x), e = Math.floor(Math.log10(a));
  let out;
  if (e >= 6 || e <= -4) {
    let m = a / Math.pow(10, e), ee = e;
    let ms = m.toFixed(Math.max(0, sf - 1));
    if (+ms >= 10) { ee++; ms = (m / 10).toFixed(Math.max(0, sf - 1)); }
    if (!keep) ms = ms.replace(/\.?0+$/, '');
    out = ms + ' × 10' + sup(ee);
  } else {
    const places = Math.max(0, sf - 1 - e);
    const q = e + 1 > sf ? Math.pow(10, e + 1 - sf) : 1;   /* 12 345.6 to 3 sf is 12 300 */
    out = (q > 1 ? Math.round(a / q) * q : a).toFixed(places);
    if (!keep && out.indexOf('.') > -1) out = out.replace(/\.?0+$/, '');
    /* thousands with a thin space, as in the SI Brochure, only from 10 000 up */
    const [ip, fp] = out.split('.');
    const ip2 = ip.length > 4 ? ip.replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009') : ip;
    out = fp != null ? ip2 + '.' + fp : ip2;
  }
  if (dec === ',') out = out.replace('.', ',');
  return (neg ? '−' : '') + out;
}

/* ---------- reading the keypad ----------
   typed = { m: mantissa text such as "-3.20", e: exponent text such as "8" or "" (no ×10ⁿ) } */
export function readTyped(typed) {
  const m = String(typed.m || '').replace(',', '.');
  if (!m || m === '-' || m === '.' || m === '-.') return NaN;
  const v = Number(m), e = typed.e === '' || typed.e == null ? 0 : Number(typed.e);
  if (!isFinite(v) || !isFinite(e)) return NaN;
  return v * Math.pow(10, e);
}
/* the significant figures in a typed mantissa. "1200" is 2, 3 or 4: both ends are returned. */
export function sigFigs(m) {
  let s = String(m).replace(',', '.').replace(/^[-+]/, '');
  if (!/\d/.test(s)) return [0, 0];
  if (s.indexOf('.') > -1) {
    const digits = s.replace('.', '').replace(/^0+/, '');
    return [digits.length, digits.length];
  }
  const t = s.replace(/^0+/, '');
  if (!t) return [1, 1];
  const core = t.replace(/0+$/, '');
  return [core.length, t.length];
}

/* ---------- judging ----------
   ok: within tolerance (relative tol, default 1%, or half a unit in the last place the question asks for).
   nearly: the value is right but the number has the wrong count of significant figures. */
export function judge(value, exact, opt = {}) {
  const tol = opt.tol != null ? opt.tol : 0.01;
  if (!isFinite(value)) return { ok: false };
  let allow = Math.abs(exact) * tol;
  if (opt.sf && exact !== 0) allow = Math.max(allow, 0.5 * Math.pow(10, Math.floor(Math.log10(Math.abs(exact))) - opt.sf + 1));
  if (exact === 0) allow = Math.max(allow, 1e-9);
  const ok = Math.abs(value - exact) <= allow * (1 + 1e-9);
  let nearly = false;
  if (ok && opt.sf && opt.mantissa != null) {
    const [lo, hi] = sigFigs(opt.mantissa);
    nearly = !(opt.sf >= lo && opt.sf <= hi);
  }
  return { ok, nearly };
}

/* ---------- Compute problems ----------
   A problem in a zone file:
   { id, lesson, text: "A {m} kg box…", vars: { m: [lo, hi, step] or { pick: [..] } },
     given: { name: "expr" } (worked out from vars, may be shown in the text),
     answer: "expr", unit: "m/s²", sf: 2 (optional), tol: 0.01 (optional), solution: "a = F ÷ m = {F} ÷ {m} = {ans} m/s²" }
   deal(problem, random) -> { text, answer, values, solution } with numbers shown with the person's decimal mark. */
const decimals = step => { const s = String(step); return s.indexOf('.') < 0 ? 0 : s.length - s.indexOf('.') - 1; };
export function dealValues(pr, random) {
  const v = {};
  Object.keys(pr.vars || {}).forEach(k => {
    const r = pr.vars[k];
    if (Array.isArray(r)) {
      const [lo, hi, step = 1] = r, n = Math.round((hi - lo) / step);
      v[k] = +(lo + step * Math.floor(random() * (n + 1))).toFixed(decimals(step));
    } else if (r && Array.isArray(r.pick)) v[k] = r.pick[Math.floor(random() * r.pick.length)];
    else v[k] = +r;
  });
  Object.keys(pr.given || {}).forEach(k => { v[k] = compile(pr.given[k])(v); });
  return v;
}
export function showVal(x, dec) {
  if (typeof x === 'string') return x;
  /* dealt values print as dealt (up to 4 sf), derived ones to 3 sf */
  const s = Math.abs(x) >= 1e6 || (Math.abs(x) < 1e-3 && x !== 0) ? fmt(x, 3, dec) : String(+x.toPrecision(4));
  return dec === ',' ? s.replace('.', ',') : s.replace(/^-/, '−');
}
export function fill(text, v, dec) {
  return String(text).replace(/\{(\w+)\}/g, (m, k) => (k in v ? showVal(v[k], dec) : m));
}
export function deal(pr, random, dec = '.') {
  const v = dealValues(pr, random);
  const answer = compile(pr.answer)(v);
  const ansText = fmt(answer, pr.sf || 3, dec, !!pr.sf);
  const out = {
    text: fill(pr.text, v, dec), answer, values: v, unit: pr.unit || '', sf: pr.sf || 0, tol: pr.tol,
    ansText, solution: pr.solution ? fill(pr.solution, v, dec).replace(/\{ans\}/g, ansText) : ''
  };
  v.ans = answer;
  return out;
}
