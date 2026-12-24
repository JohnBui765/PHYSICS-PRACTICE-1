/* Expressions: the only way text becomes maths in Kelvin (never eval or new Function).
   A recursive-descent parser, grown from Drill's: numbers, letters (variables), + − × ÷, ^ (powers),
   brackets and a few functions. Trigonometry is in DEGREES, as in school physics: sin(30) = 0.5.
   Content files write formulas in plain ASCII: "m*c*dT", "sqrt(2*g*h)", "v0*sin(a)".

   parse(text) -> a tree; compile(text) -> f(vars) that returns a number (NaN when something is missing). */

const FUNCS = {
  sqrt: Math.sqrt, abs: Math.abs, ln: Math.log, log: Math.log10, exp: Math.exp,
  sin: d => Math.sin(d * Math.PI / 180), cos: d => Math.cos(d * Math.PI / 180), tan: d => Math.tan(d * Math.PI / 180),
  asin: x => Math.asin(x) * 180 / Math.PI, acos: x => Math.acos(x) * 180 / Math.PI, atan: x => Math.atan(x) * 180 / Math.PI
};
const CONSTS = { pi: Math.PI };

export function tokenize(src) {
  const s = String(src).replace(/[×·]/g, '*').replace(/[÷]/g, '/').replace(/[−–]/g, '-').replace(/²/g, '^2').replace(/³/g, '^3').replace(/√/g, 'sqrt');
  const t = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/[0-9.]/.test(c)) {
      let j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++;
      if (s[j] === 'e' && /[-+0-9]/.test(s[j + 1] || '')) { j++; if (/[-+]/.test(s[j])) j++; while (j < s.length && /[0-9]/.test(s[j])) j++; }
      const raw = s.slice(i, j), v = Number(raw);
      if (!isFinite(v)) throw new Error('"' + raw + '" is not a number');
      t.push({ t: 'n', v }); i = j; continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      let j = i; while (j < s.length && /[A-Za-z0-9_]/.test(s[j])) j++;
      t.push({ t: 'id', v: s.slice(i, j) }); i = j; continue;
    }
    if ('+-*/^(),'.indexOf(c) > -1) { t.push({ t: c }); i++; continue; }
    throw new Error('cannot read "' + c + '"');
  }
  return t;
}

/* grammar: expr = term (± term)*; term = unary ((*|/) unary | implicit product)*; unary = -unary | power;
   power = atom (^ unary)?; atom = number | name | name(args) | (expr) */
export function parse(src) {
  const tk = tokenize(src);
  let p = 0;
  const peek = () => tk[p], eat = k => (tk[p] && tk[p].t === k ? (p++, true) : false);
  function atom() {
    const x = tk[p];
    if (!x) throw new Error('the expression ends too early');
    if (x.t === 'n') { p++; return { k: 'n', v: x.v }; }
    if (x.t === 'id') {
      p++;
      if (eat('(')) {
        if (!FUNCS[x.v]) throw new Error('unknown function ' + x.v);
        const a = expr();
        if (!eat(')')) throw new Error('a bracket is not closed');
        return { k: 'f', f: x.v, a };
      }
      return CONSTS[x.v] != null ? { k: 'n', v: CONSTS[x.v] } : { k: 'v', v: x.v };
    }
    if (eat('(')) { const e = expr(); if (!eat(')')) throw new Error('a bracket is not closed'); return e; }
    throw new Error('unexpected "' + x.t + '"');
  }
  function power() { const b = atom(); if (eat('^')) return { k: '^', a: b, b: unary() }; return b; }
  function unary() { if (eat('-')) return { k: 'neg', a: unary() }; if (eat('+')) return unary(); return power(); }
  function term() {
    let v = unary();
    for (;;) {
      const x = peek();
      if (x && (x.t === '*' || x.t === '/')) { p++; v = { k: x.t, a: v, b: unary() }; continue; }
      if (x && (x.t === 'id' || x.t === '(' || x.t === 'n')) { v = { k: '*', a: v, b: unary() }; continue; }   /* 2g, m(v) */
      return v;
    }
  }
  function expr() {
    let v = term();
    while (peek() && (peek().t === '+' || peek().t === '-')) { const o = tk[p++].t; v = { k: o, a: v, b: term() }; }
    return v;
  }
  const out = expr();
  if (p < tk.length) throw new Error('something is left over');
  return out;
}

function run(n, vars) {
  switch (n.k) {
    case 'n': return n.v;
    case 'v': return Object.prototype.hasOwnProperty.call(vars, n.v) ? +vars[n.v] : NaN;
    case 'neg': return -run(n.a, vars);
    case '+': return run(n.a, vars) + run(n.b, vars);
    case '-': return run(n.a, vars) - run(n.b, vars);
    case '*': return run(n.a, vars) * run(n.b, vars);
    case '/': return run(n.a, vars) / run(n.b, vars);
    case '^': return Math.pow(run(n.a, vars), run(n.b, vars));
    case 'f': return FUNCS[n.f](run(n.a, vars));
  }
  return NaN;
}
export function names(n, out = new Set()) {
  if (n.k === 'v') out.add(n.v);
  ['a', 'b'].forEach(k => { if (n[k]) names(n[k], out); });
  return out;
}
const cache = new Map();
export function compile(src) {
  if (!cache.has(src)) { const tree = parse(src); cache.set(src, tree); }
  const tree = cache.get(src);
  const f = vars => run(tree, vars || {});
  f.vars = [...names(tree)];
  return f;
}
export const evaluate = (src, vars) => compile(src)(vars);

/* Do two expressions agree? Both are evaluated at `tries` points drawn from the ranges (each [lo, hi]),
   so 2*s/t, s*2/t and (2*s)/t all pass. Points where either side is not finite are skipped. */
export function sameValue(a, b, ranges, random, tries = 6) {
  let fa, fb;
  try { fa = compile(a); fb = compile(b); } catch (e) { return false; }
  let checked = 0;
  for (let i = 0; i < tries * 4 && checked < tries; i++) {
    const v = {};
    Object.keys(ranges).forEach(k => { const r = ranges[k]; v[k] = r[0] + (r[1] - r[0]) * random(); });
    const x = fa(v), y = fb(v);
    if (!isFinite(x) || !isFinite(y)) continue;
    checked++;
    if (Math.abs(x - y) > 1e-9 * Math.max(1, Math.abs(x), Math.abs(y))) return false;
  }
  return checked > 0;
}

/* An expression written for people: * → ×, / → ÷, sqrt → √, ^2 → ², names → their symbols (symOf(name)).
   Also used to build Rebuild's tiles: tiles(src, symOf) gives one tile per token. */
const SUPS = { 2: '²', 3: '³' };
export function tiles(src, symOf = n => n) {
  const tk = tokenize(src), out = [];
  for (let i = 0; i < tk.length; i++) {
    const x = tk[i];
    if (x.t === 'n') out.push({ show: String(x.v), code: String(x.v), kind: 'num' });
    else if (x.t === 'id') {
      if (FUNCS[x.v] && tk[i + 1] && tk[i + 1].t === '(') out.push({ show: x.v === 'sqrt' ? '√(' : x.v + '(', code: x.v + '(', kind: 'op' }), i++;
      else if (x.v === 'pi') out.push({ show: 'π', code: 'pi', kind: 'num' });
      else out.push({ show: symOf(x.v), code: x.v, kind: 'var' });
    } else if (x.t === '^' && tk[i + 1] && tk[i + 1].t === 'n' && SUPS[tk[i + 1].v]) { out.push({ show: SUPS[tk[i + 1].v], code: '^' + tk[i + 1].v, kind: 'op' }); i++; }
    else out.push({ show: { '*': '×', '/': '÷', '-': '−', '+': '+', '^': '^', '(': '(', ')': ')', ',': ',' }[x.t], code: x.t, kind: 'op' });
  }
  return out;
}
export function pretty(src, symOf) {
  return tiles(src, symOf).map(t => (t.kind === 'op' && /^[×÷−+]$/.test(t.show) ? ' ' + t.show + ' ' : t.show)).join('').replace(/\s+/g, ' ').trim();
}
