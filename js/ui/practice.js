/* Practice: Map Learning's modes on pictures (Find it, Name it, Rebuild, Sprint, Daily review), plus
   true/false sets as in the national exam and Compute problems on Drill's keypad. */
import { S, save, rng, shuffle, pick } from '../engine/core.js';
import { C } from '../engine/content.js';
import { sameValue, tiles as toTiles } from '../engine/expr.js';
import { deal, judge, readTyped, fmt } from '../engine/check.js';
import { record, isDue, tried, bumpStreak, boxOf } from '../engine/mastery.js';
import { $, esc, mx, show, onShow, onLeave, feedback, tintOf, speakBtn } from './ui.js';
import { say, SPEECH } from './speech.js';
import { mountDemo } from './stage.js';
import { R, paraHtml } from './reallife.js';

/* ---------- modes ---------- */
export const MODES = [
  { id: 'review', name: 'Daily review', desc: 'What’s due today, plus up to 6 new items.', ico: '↻' },
  { id: 'find', name: 'Find it', desc: 'A term appears. Tap that part of the picture.', ico: '◎' },
  { id: 'name', name: 'Name it', desc: 'A part lights up. Name it.', ico: 'Aa' },
  { id: 'label', name: 'Rebuild a picture', desc: 'Find every labelled part of one picture, against the clock.', ico: '⌖' },
  { id: 'tiles', name: 'Rebuild a formula', desc: 'Make a quantity the subject, with tiles.', ico: '=' },
  { id: 'meaning', name: 'Meaning', desc: 'An English word: choose its Vietnamese, or the other way round.', ico: 'A→Ă' },
  { id: 'spell', name: 'Spell it', desc: 'The Vietnamese and the meaning: type the English word.', ico: 'abc' },
  { id: 'listen', name: 'Listen', desc: 'Hear a word, then choose it.', ico: '♪', speech: true },
  { id: 'decode', name: 'Decode the problem', desc: 'A phrase from a problem: what does it tell you?', ico: '→' },
  { id: 'order', name: 'Put the stages in order', desc: 'An everyday process from In real life: tap its stages in order.', ico: '1·2·3' },
  { id: 'where', name: 'Where does the law apply?', desc: 'Tap the stage where the law does its work.', ico: '✦' },
  { id: 'fill', name: 'Fill the paragraph', desc: 'A model IELTS Task 1 paragraph: choose the missing passive verb.', ico: '¶' },
  { id: 'meter', name: 'Read the meter', desc: 'An ammeter, voltmeter or galvanometer dial: read it, or find its smallest division.', ico: '◔' },
  { id: 'way', name: 'Which way?', desc: 'Directions in magnetism: the right-hand grip rule, the left-hand rule and Lenz\u2019s law.', ico: '↻' },
  { id: 'tf', name: 'True or false', desc: 'Four statements about one rule, as in the exam.', ico: 'Đ/S' },
  { id: 'compute', name: 'Compute', desc: 'Number problems on the keypad, with units.', ico: '7' },
  { id: 'sprint', name: 'Sprint', desc: '60 seconds. As many as you can.', ico: '60' }
];
const LEN = { review: 12, find: 10, name: 10, tiles: 8, tf: 5, compute: 8, lesson: 10, meaning: 10, spell: 8, listen: 10, decode: 8, order: 6, where: 8, fill: 8, meter: 8, way: 8 };

/* ---------- what is in scope ---------- */
const inScope = z => !S.cfg.scope || S.cfg.scope === 'all' || z === S.cfg.scope;
/* Find it and Name it use the key terms on pictures; the word modes use every word */
const pictured = () => C.terms.filter(t => t.demo && t.part && t.group === 'Key terms' && inScope(t.zone));
const wordsIn = () => C.terms.filter(t => inScope(t.zone));
const phrases = () => C.terms.filter(t => t.group === 'Problem phrases' && t.means && inScope(t.zone));
const formulaItems = () => C.formulas.filter(f => inScope(f.zone)).flatMap(f => Object.keys(f.solve || {}).map(v => ({ f, v })));
const rules = () => C.rules.filter(r => inScope(r.zone) && (r.tf || []).length >= 4);
const problems = () => C.problems.filter(p => inScope(p.zone));
/* In real life: the processes in scope (or just one, from its page) */
const procs = opt => R.list.filter(p => (opt && opt.real ? p.id === opt.real : inScope(p.zone)));
/* Read the meter: the dials of the school lab (Vật lí 11, Bài 22–26). min/max of the scale, div the smallest division,
   lab the labelled steps, mid the longer ticks between them */
export const METERS = [
  { id: 'ammeter-3', name: 'ammeter', vi: 'ampe kế', letter: 'A', unit: 'A', min: 0, max: 3, div: 0.1, lab: 1, mid: 0.5 },
  { id: 'ammeter-06', name: 'ammeter', vi: 'ampe kế', letter: 'A', unit: 'A', min: 0, max: 0.6, div: 0.02, lab: 0.2, mid: 0.1 },
  { id: 'milliammeter-100', name: 'milliammeter', vi: 'miliampe kế', letter: 'mA', unit: 'mA', min: 0, max: 100, div: 2, lab: 20, mid: 10 },
  { id: 'voltmeter-3', name: 'voltmeter', vi: 'vôn kế', letter: 'V', unit: 'V', min: 0, max: 3, div: 0.1, lab: 1, mid: 0.5 },
  { id: 'voltmeter-6', name: 'voltmeter', vi: 'vôn kế', letter: 'V', unit: 'V', min: 0, max: 6, div: 0.2, lab: 2, mid: 1 },
  { id: 'voltmeter-15', name: 'voltmeter', vi: 'vôn kế', letter: 'V', unit: 'V', min: 0, max: 15, div: 0.5, lab: 5, mid: 2.5 },
  { id: 'galvanometer-50', name: 'galvanometer', vi: 'điện kế', letter: 'G', unit: 'μA', min: -50, max: 50, div: 5, lab: 25, mid: 0 }
];
const near = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
const onStep = (x, st) => st > 0 && near(Math.round(x / st) * st, x);
/* the dial as SVG: an arc of 120°, minor ticks every div, longer ticks at mid, numbers at lab */
export function meterSvg(m, value) {
  const cx = 160, cy = 176, R = 132, span = Math.PI * 2 / 3;
  const ang = x => -span / 2 + (x - m.min) / (m.max - m.min) * span;
  const P = (a, r) => [cx + r * Math.sin(a), cy - r * Math.cos(a)];
  const r2 = x => Math.round(x * 100) / 100;
  let ticks = '';
  const n = Math.round((m.max - m.min) / m.div);
  for (let k = 0; k <= n; k++) {
    const x = m.min + k * m.div, a = ang(x), big = onStep(x - m.min, m.lab) || near(x, 0), md = m.mid && onStep(x - m.min, m.mid);
    const [x1, y1] = P(a, R), [x2, y2] = P(a, R - (big ? 16 : md ? 11 : 7));
    ticks += `<line x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}" stroke="#3f4b57" stroke-width="${big ? 1.8 : 1}"/>`;
    if (big) { const [tx, ty] = P(a, R - 30); ticks += `<text x="${r2(tx)}" y="${r2(ty)}" font-size="13" font-weight="600" text-anchor="middle" dominant-baseline="middle" fill="#1f2b33">${fmt(x, 3)}</text>`; }
  }
  const [a0x, a0y] = P(-span / 2, R), [a1x, a1y] = P(span / 2, R), [nx, ny] = P(ang(value), R - 8);
  return `<svg class="meter" viewBox="0 0 320 214" width="100%" role="img" aria-label="The dial of a ${esc(m.name)}">
    <rect x="4" y="4" width="312" height="206" rx="18" fill="#fff" stroke="#3f4b57" stroke-width="1.5"/>
    <path d="M${r2(a0x)} ${r2(a0y)}A${R} ${R} 0 0 1 ${r2(a1x)} ${r2(a1y)}" fill="none" stroke="#3f4b57" stroke-width="1.5"/>${ticks}
    <circle cx="${cx}" cy="${cy - 30}" r="17" fill="none" stroke="#3f4b57" stroke-width="1.5"/><text x="${cx}" y="${cy - 30}" font-size="${m.letter.length > 1 ? 12 : 15}" font-weight="700" text-anchor="middle" dominant-baseline="central" fill="#1f2b33">${esc(m.letter)}</text>
    <text x="${cx}" y="${cy + 24}" font-size="12" text-anchor="middle" fill="#5b6870">${esc(m.unit)}</text>
    <line x1="${cx}" y1="${cy}" x2="${r2(nx)}" y2="${r2(ny)}" stroke="#c0631b" stroke-width="2.6" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="5" fill="#3f4b57"/></svg>`;
}
const qMeter = (m, kind) => {
  const n = Math.round((m.max - m.min) / m.div);
  let k; do { k = 1 + Math.floor(rng() * (n - 1)); } while (near(m.min + k * m.div, 0));
  return { kind: 'meter', key: 'meter:' + m.id + (kind === 'div' ? ':div' : ''), m, ask: kind, value: Math.round((m.min + k * m.div) * 1e6) / 1e6 };
};
const meters = () => (inScope('circuits') ? METERS : []);
/* Which way? Directions as vectors: x right, y up the screen, z out of the page. All answers come from cross products:
   the field of a straight wire at P is along I × r (right-hand grip rule), the force on a wire is along I × B (left-hand rule). */
const DIRS = { right: [1, 0, 0], left: [-1, 0, 0], up: [0, 1, 0], down: [0, -1, 0], out: [0, 0, 1], into: [0, 0, -1] };
const DIR_NAME = { right: '→ to the right', left: '← to the left', up: '↑ up', down: '↓ down', out: '⊙ out of the page', into: '⊗ into the page' };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dirOf = v => Object.keys(DIRS).find(k => DIRS[k].every((x, i) => Math.sign(x) === Math.sign(v[i]) && (x !== 0) === (v[i] !== 0)));
export const WAYS = ['wire', 'wire-end', 'solenoid', 'force', 'force-end', 'lenz'];
function qWay(type) {
  const q = { kind: 'way', key: 'way:' + type, type };
  if (type === 'wire') { q.I = pick(['up', 'down']); q.side = pick(['left', 'right']); q.ans = dirOf(cross(DIRS[q.I], DIRS[q.side])); q.opts = ['into', 'out', 'up', 'down']; }
  if (type === 'wire-end') { q.I = pick(['out', 'into']); q.side = pick(['left', 'right', 'up', 'down']); q.ans = dirOf(cross(DIRS[q.I], DIRS[q.side])); q.opts = ['up', 'down', 'left', 'right']; }
  if (type === 'solenoid') { q.front = pick(['up', 'down']); q.ans = q.front === 'down' ? 'right' : 'left'; q.opts = ['left', 'right']; }
  if (type === 'force') { q.B = pick(['into', 'out']); q.I = pick(['right', 'left', 'up', 'down']); q.ans = dirOf(cross(DIRS[q.I], DIRS[q.B])); q.opts = ['up', 'down', 'left', 'right']; }
  if (type === 'force-end') { q.B = pick(['right', 'left']); q.I = pick(['out', 'into']); q.ans = dirOf(cross(DIRS[q.I], DIRS[q.B])); q.opts = ['up', 'down', 'left', 'right']; }
  if (type === 'lenz') { q.pole = pick(['N', 'S']); q.move = pick(['in', 'out']); q.ans = q.move === 'in' ? q.pole : (q.pole === 'N' ? 'S' : 'N'); q.opts = ['N', 'S']; }
  return q;
}
const ways = () => (inScope('magnetism') ? WAYS : []);
/* the pictures for Which way? (plain SVG; current in amber-brown, field in indigo, as in the demonstrations) */
const WI = '#c0631b', WB = '#4c5fd5', WK = '#3f4b57';
const dot = (x, y, r, col) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${col}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${r * 0.28}" fill="${col}"/>`;
const crossMark = (x, y, r, col) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${col}" stroke-width="2"/><path d="M${x - r * 0.6} ${y - r * 0.6}L${x + r * 0.6} ${y + r * 0.6}M${x + r * 0.6} ${y - r * 0.6}L${x - r * 0.6} ${y + r * 0.6}" stroke="${col}" stroke-width="2"/>`;
const arr = (x1, y1, x2, y2, col, w = 3) => { const a = Math.atan2(y2 - y1, x2 - x1), h = 10; return `<line x1="${x1}" y1="${y1}" x2="${x2 - Math.cos(a) * h * 0.8}" y2="${y2 - Math.sin(a) * h * 0.8}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><path d="M${x2} ${y2}L${x2 - h * Math.cos(a - 0.45)} ${y2 - h * Math.sin(a - 0.45)}L${x2 - h * Math.cos(a + 0.45)} ${y2 - h * Math.sin(a + 0.45)}Z" fill="${col}"/>`; };
const txt = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 14}" font-weight="${o.w || 700}" fill="${o.col || '#1f2b33'}" text-anchor="${o.a || 'middle'}" dominant-baseline="middle"${o.i ? ' font-style="italic"' : ''}>${t}</text>`;
const V = { right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1] };
function waySvg(q) {
  let b = '';
  if (q.type === 'wire') {
    b += `<line x1="160" y1="20" x2="160" y2="200" stroke="${WK}" stroke-width="6" stroke-linecap="round"/>` + (q.I === 'up' ? arr(160, 140, 160, 70, WI, 4) : arr(160, 70, 160, 140, WI, 4)) + txt(176, 105, 'I', { col: WI, i: 1, a: 'start' });
    const px = q.side === 'right' ? 250 : 70;
    b += `<circle cx="${px}" cy="110" r="5" fill="#1f2b33"/>` + txt(px, 132, 'P') + txt(160, 222, 'a long straight wire in the plane of the page', { size: 11, w: 400, col: '#5b6870' });
  }
  if (q.type === 'wire-end') {
    b += (q.I === 'out' ? dot(160, 110, 20, WI) : crossMark(160, 110, 20, WI)) + txt(160, 146, 'I', { col: WI, i: 1 });
    const [dx, dy] = V[q.side], px = 160 + dx * 95, py = 110 + dy * 70;
    b += `<circle cx="${px}" cy="${py}" r="5" fill="#1f2b33"/>` + txt(px + (dx ? 0 : 18), py + (dx ? 20 : 0), 'P', { a: dx ? 'middle' : 'start' }) + txt(160, 222, 'the wire seen end on: the current ' + (q.I === 'out' ? 'comes out of' : 'goes into') + ' the page', { size: 11, w: 400, col: '#5b6870' });
  }
  if (q.type === 'solenoid') {
    for (let k = 0; k < 6; k++) { const x = 90 + k * 28; b += `<ellipse cx="${x}" cy="110" rx="10" ry="46" fill="none" stroke="#8a5a2b" stroke-width="2" opacity=".35"/><path d="M${x} 64A10 46 0 0 1 ${x} 156" fill="none" stroke="#8a5a2b" stroke-width="3"/>`; }
    for (let k = 0; k < 6; k += 2) { const x = 100 + k * 28; b += q.front === 'down' ? arr(x, 92, x, 128, WI, 3) : arr(x, 128, x, 92, WI, 3); }
    b += txt(60, 110, 'left end', { size: 12, w: 600, col: '#5b6870', a: 'end' }) + txt(258, 110, 'right end', { size: 12, w: 600, col: '#5b6870', a: 'start' }) + txt(160, 188, 'the arrows show the current on the front of each turn', { size: 11, w: 400, col: '#5b6870' }) + txt(176, 46, 'I', { col: WI, i: 1 });
  }
  if (q.type === 'force') {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = 70 + i * 60, y = 50 + j * 60; b += q.B === 'out' ? dot(x, y, 9, WB) : crossMark(x, y, 9, WB); }
    const [dx, dy] = V[q.I];
    b += `<line x1="${160 - dx * 130 - (dy ? 0 : 0)}" y1="${110 - dy * 90}" x2="${160 + dx * 130}" y2="${110 + dy * 90}" stroke="${WK}" stroke-width="6" stroke-linecap="round"/>` + arr(160 - dx * 40, 110 - dy * 40, 160 + dx * 40, 110 + dy * 40, WI, 4) + txt(160 + dy * 18 + dx * 4, 110 - dx * 18, 'I', { col: WI, i: 1 }) + txt(292, 22, 'B', { col: WB, i: 1 }) + txt(160, 222, 'magnetic field ' + (q.B === 'out' ? 'out of' : 'into') + ' the page', { size: 11, w: 400, col: '#5b6870' });
  }
  if (q.type === 'force-end') {
    const s = q.B === 'right' ? 1 : -1;
    for (let j = 0; j < 4; j++) { const y = 40 + j * 46; b += arr(160 - s * 140, y, 160 + s * 140, y, WB, 2); }
    b += (q.I === 'out' ? dot(160, 110, 18, WI) : crossMark(160, 110, 18, WI)) + txt(160, 145, 'I', { col: WI, i: 1 }) + txt(s > 0 ? 300 : 20, 22, 'B', { col: WB, i: 1 }) + txt(160, 222, 'the wire seen end on, in a magnetic field', { size: 11, w: 400, col: '#5b6870' });
  }
  if (q.type === 'lenz') {
    const near = q.pole, far = q.pole === 'N' ? 'S' : 'N', fill = c => (c === 'N' ? '#f3b9d6' : '#cfe6f0');
    b += `<rect x="20" y="92" width="50" height="36" rx="4" fill="${fill(far)}" stroke="${WK}"/><rect x="70" y="92" width="50" height="36" rx="4" fill="${fill(near)}" stroke="${WK}"/>` + txt(45, 110, far) + txt(95, 110, near);
    b += (q.move === 'in' ? arr(50, 150, 110, 150, '#2e8b57', 3) : arr(110, 150, 50, 150, '#2e8b57', 3)) + txt(80, 170, q.move === 'in' ? 'moving in' : 'moving out', { size: 11, w: 600, col: '#2e8b57' });
    for (let k = 0; k < 6; k++) { const x = 180 + k * 22; b += `<ellipse cx="${x}" cy="110" rx="8" ry="40" fill="none" stroke="#8a5a2b" stroke-width="2.5"/>`; }
    b += txt(180, 56, '?', { size: 18 }) + txt(220, 186, 'coil (a closed circuit)', { size: 11, w: 400, col: '#5b6870' });
  }
  return `<svg class="waysvg" viewBox="0 0 320 236" width="100%" role="img" aria-label="Which way? picture"><rect x="2" y="2" width="316" height="232" rx="16" fill="#fff" stroke="rgba(31,43,51,.14)"/>${b}</svg>`;
}
const gapsOf = p => [...p.para.matchAll(/\{\{(.+?)\}\}/g)].map(m => m[1]);

/* ---------- making questions ---------- */
const qFind = t => ({ kind: 'find', key: 'term:' + t.id, t });
const qName = t => ({ kind: 'name', key: 'term:' + t.id, t });
const qTiles = (f, v) => ({ kind: 'tiles', key: 'formula:' + f.id + ':' + v, f, v });
const qTf = r => ({ kind: 'tf', key: 'rule:' + r.id, r, set: shuffle(r.tf).slice(0, 4) });
const qCompute = p => ({ kind: 'compute', key: 'problem:' + p.id, p });
const qMeaning = t => ({ kind: 'meaning', key: 'term:' + t.id, t, toVi: rng() < 0.6 });
const qSpell = t => ({ kind: 'spell', key: 'term:' + t.id, t });
const qListen = t => ({ kind: 'listen', key: 'term:' + t.id, t });
const qDecode = t => ({ kind: 'decode', key: 'term:' + t.id, t });
const qOrder = p => ({ kind: 'order', key: 'real:' + p.id + ':order', pr: p });
const qWhere = p => ({ kind: 'where', key: 'real:' + p.id + ':where', pr: p });
const qFill = (p, k) => ({ kind: 'fill', key: 'real:' + p.id + ':fill' + k, pr: p, k });
function fromKey(key) {
  const [kind, id, v] = key.split(':');
  if (kind === 'term' && C.term[id]) {
    const t = C.term[id];
    if (t.demo && t.group === 'Key terms') return rng() < 0.5 ? qFind(t) : qName(t);
    if (t.group === 'Problem phrases' && t.means) return qDecode(t);
    return rng() < 0.6 ? qMeaning(t) : qSpell(t);
  }
  if (kind === 'formula' && C.formula[id] && (C.formula[id].solve || {})[v]) return qTiles(C.formula[id], v);
  if (kind === 'rule' && C.rule[id]) return qTf(C.rule[id]);
  if (kind === 'problem' && C.problem[id]) return qCompute(C.problem[id]);
  if (kind === 'way' && WAYS.includes(id)) return qWay(id);
  if (kind === 'meter') { const m = METERS.find(x => x.id === id); if (m) return qMeter(m, v === 'div' ? 'div' : 'read'); }
  if (kind === 'real' && R.by[id]) {
    const p = R.by[id];
    if (v === 'order') return qOrder(p);
    if (v === 'where') return qWhere(p);
    const k = +String(v).replace('fill', ''); if (/^fill\d+$/.test(v) && k < gapsOf(p).length) return qFill(p, k);
  }
  return null;
}
/* weaker and newer first, then a shuffle so the order still varies */
const byNeed = list => shuffle(list).sort((a, b) => boxOf(a.key) - boxOf(b.key));

function build(mode, opt) {
  if (mode === 'find') return byNeed(pictured().map(qFind)).slice(0, LEN.find);
  if (mode === 'name') return byNeed(pictured().map(qName)).slice(0, LEN.name);
  if (mode === 'tiles') return byNeed(formulaItems().map(x => qTiles(x.f, x.v))).slice(0, LEN.tiles);
  if (mode === 'tf') return byNeed(rules().map(qTf)).slice(0, LEN.tf);
  if (mode === 'compute') return byNeed(problems().map(qCompute)).slice(0, LEN.compute);
  if (mode === 'meaning') return byNeed(wordsIn().map(qMeaning)).slice(0, LEN.meaning);
  if (mode === 'spell') return byNeed(wordsIn().filter(t => t.en.length <= 32).map(qSpell)).slice(0, LEN.spell);
  if (mode === 'listen') return byNeed(wordsIn().filter(t => t.group !== 'Problem phrases').map(qListen)).slice(0, LEN.listen);
  if (mode === 'decode') return byNeed(phrases().map(qDecode)).slice(0, LEN.decode);
  if (mode === 'way') return byNeed(ways().flatMap(t => [qWay(t), qWay(t)])).slice(0, LEN.way);
  if (mode === 'meter') return byNeed(meters().flatMap(m => [qMeter(m, 'read'), qMeter(m, 'read'), qMeter(m, 'div')])).slice(0, LEN.meter);
  if (mode === 'order') return byNeed(procs(opt).map(qOrder)).slice(0, LEN.order);
  if (mode === 'where') return byNeed(procs(opt).map(qWhere)).slice(0, LEN.where);
  if (mode === 'fill') return byNeed(procs(opt).flatMap(p => gapsOf(p).map((g, k) => qFill(p, k)))).slice(0, LEN.fill);
  if (mode === 'label') {
    const demos = [...new Set(pictured().map(t => t.demo))];
    const d = opt.demo || pick(demos);
    const ts = pictured().filter(t => t.demo === d);
    const seen = new Set();
    return shuffle(ts).filter(t => (seen.has(t.part) ? false : seen.add(t.part))).map(t => Object.assign(qFind(t), { label: true }));
  }
  if (mode === 'sprint') {
    const pool = pictured().flatMap(t => [qFind(t), qName(t)]).concat(rules().flatMap(r => r.tf.map(s => ({ kind: 'tf1', key: 'rule:' + r.id, r, s }))));
    return shuffle(pool).slice(0, 80);
  }
  if (mode === 'lesson') {
    const l = C.lesson[opt.lesson];
    const out = [];
    (l.terms || []).map(id => C.term[id]).filter(Boolean).forEach(t => out.push(t.demo && t.group === 'Key terms' ? (rng() < 0.5 ? qFind(t) : qName(t)) : qMeaning(t)));
    (l.formulas || []).map(id => C.formula[id]).filter(Boolean).forEach(f => Object.keys(f.solve || {}).slice(0, 2).forEach(v => out.push(qTiles(f, v))));
    (l.rules || []).map(id => C.rule[id]).filter(r => r && r.tf.length >= 4).forEach(r => out.push(qTf(r)));
    C.problems.filter(p => p.lesson === l.id).forEach(p => out.push(qCompute(p)));
    return shuffle(out).slice(0, LEN.lesson);
  }
  /* review: what's due, then new items (pictured terms first) */
  const real = procs().flatMap(p => ['real:' + p.id + ':order', 'real:' + p.id + ':where'].concat(gapsOf(p).map((g, k) => 'real:' + p.id + ':fill' + k))).filter(tried);
  const wayKeys = ways().map(t => 'way:' + t).filter(tried);
  const meterKeys = meters().flatMap(m => ['meter:' + m.id, 'meter:' + m.id + ':div']).filter(tried);
  const all = wordsIn().map(t => 'term:' + t.id).concat(formulaItems().map(x => 'formula:' + x.f.id + ':' + x.v), rules().map(r => 'rule:' + r.id), problems().map(p => 'problem:' + p.id), real, meterKeys, wayKeys);
  const due = shuffle(all.filter(isDue));
  const fresh = all.filter(k => !tried(k)).slice(0, 6);
  return due.concat(fresh).slice(0, LEN.review).map(fromKey).filter(Boolean);
}

/* ---------- the session ---------- */
let ses = null, stage = null, stageKey = '', timer = 0;
export function startSession(mode, opt = {}) {
  const qs = build(mode, opt);
  ses = { mode, opt, qs, i: 0, right: 0, done: 0, misses: [], t0: performance.now(), errors: 0, ends: mode === 'sprint' ? performance.now() + 60000 : 0 };
  show('session');
  const m = MODES.find(x => x.id === mode);
  $('#sesMode').textContent = mode === 'lesson' ? 'Lesson: ' + C.lesson[opt.lesson].name : m.name;
  if (!qs.length) {
    $('#sesBody').innerHTML = `<div class="card"><p>${mode === 'review' ? 'Nothing is due today, and you have tried everything new in this scope. Come back tomorrow, or pick another mode.' : 'There is nothing to practise here yet.'}</p><div class="btnrow"><button class="btn" type="button" id="sesDone">Back</button></div></div>`;
    $('#sesDone').onclick = () => show('practice');
    return;
  }
  bumpStreak();
  if (mode === 'sprint') tickSprint();
  next();
}
function tickSprint() {
  clearInterval(timer);
  timer = setInterval(() => {
    if (!ses || ses.mode !== 'sprint') return clearInterval(timer);
    const left = Math.max(0, ses.ends - performance.now());
    $('#sesMeta').textContent = Math.ceil(left / 1000) + ' s · ' + ses.right;
    $('#sesBar').style.width = (100 - left / 600) + '%';
    if (left <= 0) { clearInterval(timer); finish(); }
  }, 200);
}
function meta() {
  if (ses.mode === 'sprint') return;
  if (ses.mode === 'label') $('#sesMeta').textContent = (ses.i) + ' / ' + ses.qs.length + ' · ' + ses.errors + ' wrong';
  else $('#sesMeta').textContent = Math.min(ses.i + 1, ses.qs.length) + ' / ' + ses.qs.length;
  $('#sesBar').style.width = (ses.i / ses.qs.length * 100) + '%';
}
function next() {
  if (!ses) return;
  if (ses.i >= ses.qs.length) return finish();
  meta();
  const q = ses.qs[ses.i];
  ({ find: askFind, name: askName, tiles: askTiles, tf: askTf, tf1: askTf1, compute: askCompute, meaning: askMeaning, spell: askSpell, listen: askListen, decode: askDecode, order: askOrder, where: askWhere, fill: askFill, meter: askMeter, way: askWay })[q.kind](q);
}
function answered(q, ok, o = {}) {
  ses.done++;
  if (ok) ses.right++; else ses.misses.push(q);
  if (!o.noRecord) record(q.key, ok);
  feedback(ok);
}
const advance = (ms = 0) => { if (!ses) return; const s = ses; setTimeout(() => { if (ses === s) { ses.i++; next(); } }, ms); };
function nextBtn(label = 'Next') {
  const b = document.createElement('div'); b.className = 'btnrow';
  b.innerHTML = `<button class="btn primary" type="button" id="qNext">${label}</button>`;
  $('#sesBody').appendChild(b);
  $('#qNext').onclick = () => advance(0);
  $('#qNext').focus({ preventScroll: true });
}
function slip(kicker, html) {
  return `<div class="slip material qcard"><div class="kicker">${kicker}</div><div class="prompt">${html}</div><div class="fb" id="fb" aria-live="polite"></div></div>`;
}
async function withStage(demoId, onPart) {
  const host = document.getElementById('qStage');
  if (stage) { try { stage.destroy(); } catch (e) { /* gone */ } stage = null; }
  const s = await mountDemo(host, demoId, { mode: 'practice', setup: {}, labels: true, onPart });
  /* hide the names of this picture's parts and terms, so the words don't give the answer away */
  s.hideNames(s.demo.parts.map(p => p.en).concat(C.terms.filter(t => t.demo === demoId).map(t => t.en)));
  stage = s; stageKey = demoId;
  return s;
}
function dropStage() { if (stage) { try { stage.destroy(); } catch (e) { /* gone */ } stage = null; stageKey = ''; } }

/* ----- Find it ----- */
function askFind(q) {
  const t = q.t;
  $('#sesBody').innerHTML = slip(q.label ? 'Rebuild: tap each part' : 'Find it', `Tap: <span class="hlw">${esc(t.en)}</span><div class="small">${esc(t.vi)}</div>`) + '<div id="qStage"></div>';
  let done = false;
  withStage(t.demo, pid => {
    if (done || !ses || ses.qs[ses.i] !== q) return;
    const ok = pid === t.part;
    if (!ok && q.label) {   /* Rebuild: a wrong tap counts, and you keep looking */
      ses.errors++; feedback(false); stage.flash(pid, false); meta();
      $('#fb').className = 'fb bad'; $('#fb').textContent = 'Not that one. Look again.';
      return;
    }
    done = true;
    stage.flash(ok ? pid : pid, ok);
    answered(q, ok, { noRecord: false });
    if (ok) { $('#fb').className = 'fb ok'; $('#fb').textContent = 'Right.'; advance(q.label ? 450 : 750); }
    else {
      $('#fb').className = 'fb bad'; $('#fb').textContent = 'It’s here.';
      setTimeout(() => stage && stage.highlight(t.part, 'ping'), 500);
      nextBtn();
    }
  });
}

/* ----- Name it ----- */
function choicesFor(t) {
  const same = C.terms.filter(x => x.id !== t.id && x.en !== t.en && x.demo === t.demo && x.part !== t.part);
  const zone = C.terms.filter(x => x.id !== t.id && x.en !== t.en && x.zone === t.zone && x.demo !== t.demo);
  const others = shuffle(same).concat(shuffle(zone)).filter((x, i, a) => a.findIndex(y => y.en === x.en) === i).slice(0, 3);
  return shuffle([t].concat(others));
}
function askName(q) {
  const t = q.t;
  const typing = S.cfg.typeNames;
  $('#sesBody').innerHTML = slip('Name it', 'What is the highlighted part called?') + '<div id="qStage"></div>' +
    (typing ? `<input class="typed" id="nameIn" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type the English term"><div class="btnrow"><button class="btn primary" type="button" id="nameGo">Check</button></div>`
      : `<div class="choices" id="choices">${choicesFor(t).map(x => `<button class="btn" type="button" data-id="${esc(x.id)}">${esc(x.en)}</button>`).join('')}</div>`);
  withStage(t.demo, () => {}).then(s => s.highlight(t.part, 'ping'));
  const finishName = (ok, picked) => {
    answered(q, ok);
    $('#fb').className = 'fb ' + (ok ? 'ok' : 'bad');
    $('#fb').innerHTML = ok ? `Right: ${esc(t.en)} · <span class="vi">${esc(t.vi)}</span>` : `It is <b>${esc(t.en)}</b> · <span class="vi">${esc(t.vi)}</span>`;
    if (ok) advance(900); else nextBtn();
  };
  if (typing) {
    const go = () => {
      const v = $('#nameIn').value.trim().toLowerCase().replace(/\s+/g, ' ');
      if (!v) return;
      $('#nameIn').disabled = true; $('#nameGo').disabled = true;
      const accept = [t.en].concat(t.also || []).map(x => x.toLowerCase());
      finishName(accept.indexOf(v) > -1 || accept.indexOf(v.replace(/^the /, '')) > -1);
    };
    $('#nameGo').onclick = go;
    $('#nameIn').addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  } else {
    $('#choices').querySelectorAll('button').forEach(b => b.onclick = () => {
      const ok = b.dataset.id === t.id;
      $('#choices').querySelectorAll('button').forEach(x => { x.disabled = true; if (x.dataset.id === t.id) x.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      finishName(ok);
    });
  }
}

/* ----- Rebuild a formula (tiles) ----- */
function askTiles(q) {
  dropStage();
  const f = q.f, v = q.v, sym = n => (f.vars[n] ? f.vars[n].sym : n);
  const want = toTiles(f.solve[v], sym);
  /* two extra tiles that don't belong: another quantity and an operator */
  const extra = [];
  const otherVar = Object.keys(f.vars).find(k => k !== v && !want.some(w => w.code === k));
  if (otherVar) extra.push({ show: sym(otherVar), code: otherVar, kind: 'var' });
  else extra.push({ show: sym(v), code: v, kind: 'var' });
  extra.push(want.some(w => w.code === '*') ? { show: '÷', code: '/', kind: 'op' } : { show: '×', code: '*', kind: 'op' });
  const pool = shuffle(want.concat(extra)).map((t, i) => Object.assign({ i }, t));
  const built = [];
  $('#sesBody').innerHTML = slip('Rebuild a formula', `<span class="fbox">${mx(f.show)}</span><div>Make <b><i>${mx(sym(v))}</i></b> (${esc(f.vars[v].en)}) the subject.</div>`) +
    `<div class="built" id="built"></div><div class="tiles" id="pool"></div><div class="btnrow"><button class="btn" type="button" id="tClear">Clear</button><button class="btn primary" type="button" id="tGo">Check</button></div>`;
  const paint = () => {
    $('#built').innerHTML = `<span class="lhs"><i>${mx(sym(v))}</i> =</span>` + built.map((t, k) => `<button class="tile ${t.kind === 'op' ? 'op' : ''}" type="button" data-k="${k}">${mx(t.show)}</button>`).join('');
    $('#pool').innerHTML = pool.map(t => built.indexOf(t) > -1 ? '' : `<button class="tile ${t.kind === 'op' ? 'op' : ''}" type="button" data-i="${t.i}">${mx(t.show)}</button>`).join('');
    $('#built').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { built.splice(+b.dataset.k, 1); paint(); });
    $('#pool').querySelectorAll('[data-i]').forEach(b => b.onclick = () => { built.push(pool.find(t => t.i === +b.dataset.i)); paint(); });
  };
  paint();
  $('#tClear').onclick = () => { built.length = 0; paint(); };
  $('#tGo').onclick = () => {
    if (!built.length) return;
    const ranges = {}; Object.keys(f.vars).forEach(k => { ranges[k] = f.vars[k].range; });
    const ok = sameValue(built.map(t => t.code).join(' '), f.solve[v], ranges, rng);
    $('#tGo').disabled = true; $('#tClear').disabled = true;
    $('#pool').querySelectorAll('button').forEach(b => { b.disabled = true; });
    answered(q, ok);
    $('#fb').className = 'fb ' + (ok ? 'ok' : 'bad');
    $('#fb').innerHTML = (ok ? 'Right: ' : 'One answer: ') + `<i>${mx(sym(v))}</i> = ${mx(want.map(t => t.show).join(' '))}`;
    if (ok) advance(1100); else nextBtn();
  };
}

/* ----- True or false (4 statements) ----- */
function askTf(q) {
  dropStage();
  const r = q.r, picks = q.set.map(() => null);
  $('#sesBody').innerHTML = slip('True or false · ' + esc(r.name), `${esc(r.statement)}<div class="small">${esc(r.vi)}</div>`) +
    `<div class="card" id="tfList">${q.set.map((s, k) => `<div class="tf"><div class="s">${'abcd'[k]}) ${esc(s.s)}</div>
      <div class="seg" data-k="${k}"><button type="button" data-a="1" aria-pressed="false">True</button><button type="button" data-a="0" aria-pressed="false">False</button></div>
      <div class="why" hidden></div></div>`).join('')}</div><div class="btnrow"><button class="btn primary" type="button" id="tfGo" disabled>Check</button></div>`;
  $('#tfList').querySelectorAll('.seg').forEach(seg => seg.querySelectorAll('button').forEach(b => b.onclick = () => {
    picks[+seg.dataset.k] = b.dataset.a === '1';
    seg.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    $('#tfGo').disabled = picks.some(p => p === null);
  }));
  $('#tfGo').onclick = () => {
    let n = 0;
    $('#tfList').querySelectorAll('.tf').forEach((row, k) => {
      const s = q.set[k], ok = picks[k] === s.a;
      if (ok) n++;
      row.querySelectorAll('.seg button').forEach(b => { b.disabled = true; const val = b.dataset.a === '1'; if (val === s.a) b.classList.add('right'); else if (val === picks[k]) b.classList.add('wrong'); });
      const w = row.querySelector('.why'); w.hidden = false; w.textContent = (s.a ? 'True. ' : 'False. ') + s.why;
    });
    $('#tfGo').disabled = true;
    answered(q, n === 4);
    /* the exam's scale: 1 right 0.1, 2 right 0.25, 3 right 0.5, all 4 right 1 point */
    $('#fb').className = 'fb ' + (n === 4 ? 'ok' : n >= 2 ? 'close' : 'bad');
    $('#fb').textContent = n + ' of 4 right · ' + [0, 0.1, 0.25, 0.5, 1][n] + ' of 1 point on the exam’s scale';
    nextBtn();
  };
}
/* ----- one statement (Sprint) ----- */
function askTf1(q) {
  dropStage();
  $('#sesBody').innerHTML = slip('True or false', esc(q.s.s)) + `<div class="choices"><button class="btn" type="button" data-a="1">True</button><button class="btn" type="button" data-a="0">False</button></div>`;
  $('#sesBody').querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
    const ok = (b.dataset.a === '1') === q.s.a;
    $('#sesBody').querySelectorAll('[data-a]').forEach(x => { x.disabled = true; if ((x.dataset.a === '1') === q.s.a) x.classList.add('right'); });
    if (!ok) b.classList.add('wrong');
    answered(q, ok, { noRecord: true });
    $('#fb').className = 'fb ' + (ok ? 'ok' : 'bad'); $('#fb').textContent = q.s.why;
    advance(ok ? 600 : 1500);
  });
}

/* ----- the word modes ----- */
/* three other words of the same kind: same group, same topic first */
function others(t, n = 3, key = x => x.en) {
  const pool = C.terms.filter(x => x.id !== t.id && key(x) && key(x) !== key(t));
  const near = shuffle(pool.filter(x => x.group === t.group && x.zone === t.zone)), far = shuffle(pool.filter(x => x.group === t.group && x.zone !== t.zone));
  return near.concat(far).filter((x, i, a) => a.findIndex(y => key(y) === key(x)) === i).slice(0, n);
}
function choose(q, prompt, opts, right, show2, after) {
  dropStage();
  $('#sesBody').innerHTML = slip(prompt.kicker, prompt.html) + `<div class="choices" id="choices">${opts.map((x, i) => `<button class="btn" type="button" data-i="${i}" ${x.lang ? 'lang="' + x.lang + '"' : ''}>${x.html}</button>`).join('')}</div>`;
  $('#choices').querySelectorAll('button').forEach(b => b.onclick = () => {
    const ok = +b.dataset.i === right;
    $('#choices').querySelectorAll('button').forEach(x => { x.disabled = true; if (+x.dataset.i === right) x.classList.add('right'); });
    if (!ok) b.classList.add('wrong');
    answered(q, ok);
    $('#fb').className = 'fb ' + (ok ? 'ok' : 'bad');
    $('#fb').innerHTML = show2 + (after || '');
    if (ok) advance(1100); else nextBtn();
  });
}
const wordLine = t => `<b lang="en-GB">${esc(t.en)}</b> <span class="small">(${esc(t.posName)})</span> <span class="ipa">${esc(t.ipa)}</span> · <span class="vi" lang="vi">${esc(t.vi)}</span>`;
function askMeaning(q) {
  const t = q.t, list = shuffle([t].concat(others(t, 3, q.toVi ? x => x.vi : x => x.en)));
  const opts = list.map(x => (q.toVi ? { html: esc(x.vi), lang: 'vi' } : { html: esc(x.en), lang: 'en-GB' }));
  const prompt = q.toVi
    ? { kicker: 'Meaning · choose the Vietnamese', html: `<span lang="en-GB">${esc(t.en)}</span> <span class="small">(${esc(t.posName)})</span> ${speakBtn(t.en)}<div class="small">${esc(t.def)}</div>` }
    : { kicker: 'Meaning · choose the English', html: `<span lang="vi">${esc(t.vi)}</span><div class="small" lang="vi">${esc(t.viDef)}</div>` };
  choose(q, prompt, opts, list.indexOf(t), wordLine(t));
}
function askDecode(q) {
  const t = q.t, list = shuffle([t].concat(others(t, 3, x => x.means)));
  choose(q, { kicker: 'Decode the problem', html: `“<span class="hlw" lang="en-GB">${esc(t.en)}</span>” tells you…` },
    list.map(x => ({ html: mx(x.means) })), list.indexOf(t), `${wordLine(t)}<div class="why">${esc(t.ex)}</div>`);
}
function askListen(q) {
  const t = q.t, list = shuffle([t].concat(others(t, 3)));
  choose(q, { kicker: 'Listen', html: `Which word do you hear? <button class="btn small" type="button" data-say="${esc(t.en)}">Play again</button>` },
    list.map(x => ({ html: esc(x.en), lang: 'en-GB' })), list.indexOf(t), wordLine(t));
  setTimeout(() => say(t.en), 250);
}
const norm = s => String(s).toLowerCase().replace(/[‘’]/g, "'").replace(/[-‐–]/g, ' ').replace(/\s+/g, ' ').replace(/^(the|a|an) /, '').trim();
function askSpell(q) {
  dropStage();
  const t = q.t;
  $('#sesBody').innerHTML = slip('Spell it', `<span lang="vi">${esc(t.vi)}</span> <span class="small">(${esc(t.posName)})</span><div class="small">${esc(t.def)}</div><div class="small">${t.en.split(' ').map(w => w[0] + '·'.repeat(Math.max(0, w.length - 1))).join(' ')}</div>`) +
    `<input class="typed" id="spellIn" lang="en-GB" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Type the English word"><div class="btnrow"><button class="btn" type="button" id="spellHint">Hear it</button><button class="btn primary" type="button" id="spellGo">Check</button></div>`;
  $('#spellHint').onclick = () => say(t.en);
  if (!SPEECH) $('#spellHint').hidden = true;
  const go = () => {
    const v = norm($('#spellIn').value);
    if (!v) return;
    $('#spellIn').disabled = true; $('#spellGo').disabled = true; $('#spellHint').disabled = true;
    const ok = [t.en].concat(t.also || []).some(a => norm(a) === v);
    answered(q, ok);
    $('#fb').className = 'fb ' + (ok ? 'ok' : 'bad');
    $('#fb').innerHTML = (ok ? 'Right: ' : 'It is ') + wordLine(t);
    if (ok) advance(1200); else nextBtn();
  };
  $('#spellGo').onclick = go;
  $('#spellIn').addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  setTimeout(() => { const i = $('#spellIn'); if (i) i.focus({ preventScroll: true }); }, 50);
}

/* ----- Compute: the keypad ----- */
let pad = null;
function askCompute(q) {
  dropStage();
  const dec = S.cfg.decimal === 'comma' ? ',' : '.';
  const d = deal(q.p, rng, dec);
  pad = { m: '', e: null, q, d, locked: false };
  $('#sesBody').innerHTML = slip('Compute', esc(d.text)) +
    `<div class="answer-line" id="ansLine" aria-live="polite"></div>
    <div class="keypad" id="keypad">
      <button class="key" data-k="7">7</button><button class="key" data-k="8">8</button><button class="key" data-k="9">9</button><button class="key fn" data-k="del" aria-label="Delete">⌫</button>
      <button class="key" data-k="4">4</button><button class="key" data-k="5">5</button><button class="key" data-k="6">6</button><button class="key fn" data-k="exp" aria-label="Times ten to the power">×10ⁿ</button>
      <button class="key" data-k="1">1</button><button class="key" data-k="2">2</button><button class="key" data-k="3">3</button><button class="key go" data-k="go" aria-label="Check">↵</button>
      <button class="key fn" data-k="neg" aria-label="Plus or minus">±</button><button class="key" data-k="0">0</button><button class="key fn" data-k="dot" aria-label="Decimal mark">${dec}</button>
    </div>`;
  $('#keypad').querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => press(b.dataset.k)));
  paintAns();
}
function paintAns() {
  if (!pad) return;
  const dec = S.cfg.decimal === 'comma' ? ',' : '.';
  const m = pad.m.replace('.', dec).replace(/^-/, '−');
  const e = pad.e == null ? '' : ' × 10<sup>' + esc(pad.e.replace(/^-/, '−') || '▢') + '</sup>';
  $('#ansLine').innerHTML = `<span>${esc(m) || '<span class="small">your answer</span>'}${e}</span>${pad.locked ? '' : '<span class="caret"></span>'}<span class="unit">${esc(pad.d.unit)}</span>`;
}
function press(k) {
  if (!pad || pad.locked) return;
  const inExp = pad.e != null;
  if (/^\d$/.test(k)) { if (inExp) { if (pad.e.replace('-', '').length < 3) pad.e += k; } else if (pad.m.replace(/[-.]/g, '').length < 12) pad.m += k; }
  else if (k === 'dot') { if (!inExp && pad.m.indexOf('.') < 0) pad.m = (pad.m === '' || pad.m === '-' ? pad.m + '0' : pad.m) + '.'; }
  else if (k === 'neg') { if (inExp) pad.e = pad.e[0] === '-' ? pad.e.slice(1) : '-' + pad.e; else pad.m = pad.m[0] === '-' ? pad.m.slice(1) : '-' + pad.m; }
  else if (k === 'exp') { if (!inExp && pad.m && pad.m !== '-') pad.e = ''; }
  else if (k === 'del') { if (inExp) { if (pad.e === '') pad.e = null; else pad.e = pad.e.slice(0, -1); } else pad.m = pad.m.slice(0, -1); }
  else if (k === 'go') return checkCompute();
  paintAns();
}
function checkCompute() {
  const v = readTyped(pad);
  if (!isFinite(v) || (pad.e === '')) return;
  pad.locked = true;
  const q = pad.q, d = pad.d;
  const r = judge(v, d.answer, { sf: d.sf, tol: d.tol, mantissa: pad.m });
  paintAns();
  answered(q, r.ok);
  $('#keypad').querySelectorAll('button').forEach(b => { b.disabled = true; });
  $('#fb').className = 'fb ' + (r.ok ? (r.nearly ? 'close' : 'ok') : 'bad');
  $('#fb').innerHTML = (r.ok ? (r.nearly ? `Right value, but give it to ${d.sf} significant figures: ` : 'Right: ') : 'The answer is ') + `<b>${esc(d.ansText)} ${esc(d.unit)}</b>` +
    (d.solution ? `<div class="why">${esc(d.solution)}</div>` : '');
  nextBtn();
}

/* ----- the end ----- */
function finish() {
  if (!ses) return;
  clearInterval(timer);
  dropStage();
  const s = ses, secs = Math.round((performance.now() - s.t0) / 1000);
  let line = `${s.right} of ${s.done} right`;
  const scope = s.mode === 'lesson' ? s.opt.lesson : (S.cfg.scope || 'all');
  if (s.mode === 'sprint') line = `${s.right} right in 60 seconds`;
  if (s.mode === 'label') line = `All ${s.qs.length} parts in ${secs} s, ${s.errors} wrong`;
  /* personal bests (Map Learning's): Sprint by score, Rebuild a picture by time */
  let best = '';
  if (s.mode === 'sprint') { const k = 'sprint:' + scope, b = S.best[k]; if (!b || s.right > b.score) { S.best[k] = { score: s.right, at: Date.now() }; best = 'A new best.'; save('best'); } else best = 'Best: ' + b.score + '.'; }
  if (s.mode === 'label' && s.qs[0]) { const k = 'label:' + s.qs[0].t.demo, b = S.best[k]; if (!b || secs < b.secs || (secs === b.secs && s.errors < b.err)) { S.best[k] = { secs, err: s.errors, at: Date.now() }; best = 'A new best for this picture.'; save('best'); } else best = 'Best: ' + b.secs + ' s, ' + b.err + ' wrong.'; }
  const misses = s.misses.filter((q, i, a) => q.key && a.findIndex(x => x.key === q.key) === i).slice(0, 8);
  $('#sesMeta').textContent = '';
  $('#sesBar').style.width = '100%';
  $('#sesBody').innerHTML = `<div class="slip material"><div class="kicker">Done</div><div class="big">${esc(line)}</div><p class="small">${esc(best)}</p></div>
    ${misses.length ? `<h3>To look at again</h3>${misses.map(q => `<div class="card small">${esc(missLine(q))}</div>`).join('')}` : ''}
    <div class="btnrow"><button class="btn" type="button" id="sesAgain">Again</button><button class="btn primary" type="button" id="sesDone">Done</button></div>`;
  $('#sesAgain').onclick = () => startSession(s.mode, s.opt);
  $('#sesDone').onclick = () => show('practice');
  ses = null;
}
function missLine(q) {
  if (q.kind === 'way') return 'Which way? ' + ({ wire: 'field of a straight wire', 'wire-end': 'field round a wire seen end on', solenoid: 'the N pole of a solenoid', force: 'force on a wire', 'force-end': 'force on a wire seen end on', lenz: 'Lenz\u2019s law' })[q.type];
  if (q.m) return q.m.name + ' 0 to ' + fmt(q.m.max, 3) + ' ' + q.m.unit + (q.ask === 'div' ? ': smallest division ' + fmt(q.m.div, 3) + ' ' + q.m.unit : ': read ' + fmt(q.value, 3) + ' ' + q.m.unit);
  if (q.pr) return q.pr.title + (q.kind === 'where' ? ' · the law works at: ' + q.pr.stages.find(x => x.law).name : q.kind === 'fill' ? ' · ' + gapsOf(q.pr)[q.k] : ' · ' + q.pr.stages.map(x => x.name).join(' → '));
  if (q.t) return q.t.en + ' · ' + q.t.vi + (q.t.means ? ' → ' + q.t.means : '');
  if (q.f) return q.f.name + ': ' + q.f.show;
  if (q.r) return q.r.name + ' · ' + q.r.vi;
  if (q.p) return (C.lesson[q.p.lesson] || {}).name + ': ' + q.p.text.replace(/\{\w+\}/g, '…');
  return '';
}

/* ----- In real life: Put the stages in order (a cycle may start at any stage, as long as the order goes round) ----- */
function rfig(p, cls) { return `<div class="rfig ${cls}" id="qFig">${p.svg()}</div>`; }
function askOrder(q) {
  dropStage();
  const p = q.pr, n = p.stages.length, pool = shuffle(p.stages.map((x, i) => i)), built = [];
  $('#sesBody').innerHTML = slip('Put the stages in order', `${esc(p.title)}<div class="small">Tap the stages from first to last.</div>`) + rfig(p, 'nonum') +
    `<div class="ordered" id="oBuilt"></div><div class="choices" id="oPool"></div><div class="btnrow"><button class="btn" type="button" id="oClear">Clear</button><button class="btn primary" type="button" id="oGo" disabled>Check</button></div>`;
  const paint = () => {
    $('#oBuilt').innerHTML = built.map((i, k) => `<button class="btn" type="button" data-k="${k}"><b>${k + 1}.</b>&nbsp;${esc(p.stages[i].name)}</button>`).join('');
    $('#oPool').innerHTML = pool.filter(i => built.indexOf(i) < 0).map(i => `<button class="btn" type="button" data-i="${i}">${esc(p.stages[i].name)} <span class="vi">· ${esc(p.stages[i].vi)}</span></button>`).join('');
    $('#oBuilt').querySelectorAll('[data-k]').forEach(b => b.onclick = () => { built.splice(+b.dataset.k, 1); paint(); });
    $('#oPool').querySelectorAll('[data-i]').forEach(b => b.onclick = () => { built.push(+b.dataset.i); paint(); });
    $('#oGo').disabled = built.length !== n;
  };
  paint();
  $('#oClear').onclick = () => { built.length = 0; paint(); };
  $('#oGo').onclick = () => {
    const at = built.indexOf(0);
    const ok = built.every((x, k) => x === k) || (p.cycle && at > -1 && built.every((x, k) => x === (k - at + n) % n));
    $('#oGo').disabled = true; $('#oClear').disabled = true;
    $('#sesBody').querySelectorAll('#oPool button, #oBuilt button').forEach(b => { b.disabled = true; });
    $('#qFig').classList.remove('nonum');
    answered(q, ok);
    $('#fb').className = 'fb ' + (ok ? 'ok' : 'bad');
    $('#fb').innerHTML = (ok ? 'Right: ' : 'The order: ') + p.stages.map((x, i) => `${i + 1}. ${esc(x.name)}`).join(' → ') + (p.cycle ? ' → back to 1' : '');
    if (ok) advance(1600); else nextBtn();
  };
}
/* ----- Where does the law apply? Tap a stage in the picture or in the list ----- */
function askWhere(q) {
  dropStage();
  const p = q.pr, r = C.rule[p.rule] || { name: p.rule }, right = p.stages.findIndex(x => x.law);
  $('#sesBody').innerHTML = slip('Where does the law apply?', `${esc(p.title)}<div>At which stage does this law do its work?</div><div class="small">${esc(r.name)} · ${mx(p.formula)}</div>`) + rfig(p, 'nolaw') +
    `<div class="choices" id="choices">${p.stages.map((x, i) => `<button class="btn" type="button" data-i="${i}">${i + 1}. ${esc(x.name)}</button>`).join('')}</div>`;
  let done = false;
  const pickStage = i => {
    if (done) return; done = true;
    const ok = i === right;
    $('#choices').querySelectorAll('button').forEach(x => { x.disabled = true; if (+x.dataset.i === right) x.classList.add('right'); if (+x.dataset.i === i && !ok) x.classList.add('wrong'); });
    $('#qFig').classList.remove('nolaw');
    $('#qFig').querySelectorAll('.rstage').forEach(g => g.classList.toggle('dim', +g.dataset.stage !== right + 1));
    answered(q, ok);
    $('#fb').className = 'fb ' + (ok ? 'ok' : 'bad');
    $('#fb').innerHTML = `${ok ? 'Right: ' : 'It is '}stage ${right + 1}, ${esc(p.stages[right].name)}. <span class="why">${mx(p.stages[right].text)}</span>`;
    if (ok) advance(2200); else nextBtn();
  };
  $('#choices').querySelectorAll('button').forEach(b => b.onclick = () => pickStage(+b.dataset.i));
  $('#qFig').querySelectorAll('.rstage').forEach(g => g.addEventListener('click', () => pickStage(+g.dataset.stage - 1)));
}
/* ----- Fill the paragraph: one passive verb is missing; the other choices are passive verbs from the same paragraph ----- */
function askFill(q) {
  const p = q.pr, gaps = gapsOf(p), want = gaps[q.k];
  const rest = [...new Set(gaps.filter(g => g !== want))];
  const list = shuffle([want].concat(shuffle(rest).slice(0, 2)));
  let k = -1;
  const html = paraHtml(p.para.replace(/\{\{(.+?)\}\}/g, (m, g) => (++k === q.k ? '\u0000' : m))).replace('\u0000', '<span class="gap">?</span>');
  choose(q, { kicker: 'Fill the paragraph · ' + esc(p.title), html: `<div class="gapq rpara" lang="en-GB">${html}</div>` },
    list.map(x => ({ html: esc(x), lang: 'en-GB' })), list.indexOf(want), `The missing words: <i>${esc(want)}</i>`);
}

/* ----- Read the meter: four choices; the wrong ones are one division off, a longer tick off, or a misread scale ----- */
function askMeter(q) {
  const m = q.m, u = ' ' + m.unit, f = x => fmt(Math.round(x * 1e6) / 1e6, 3);
  let right, cands, prompt;
  if (q.ask === 'div') {
    right = m.div;
    cands = [m.div, m.div * 2, m.mid || m.lab / 2, m.lab / 10, m.div / 2];
    prompt = `What is the smallest division of this ${esc(m.name)}'s scale?<div class="small">${esc(m.vi)} · độ chia nhỏ nhất</div>`;
  } else {
    right = q.value;
    cands = [q.value, q.value + m.div, q.value - m.div, q.value + (m.mid || m.lab / 2), q.value + 2 * m.div, q.value - 2 * m.div];
    prompt = `Read the ${esc(m.name)}.<div class="small">${esc(m.vi)} · scale ${f(m.min)} to ${f(m.max)}${u}</div>`;
  }
  const seen = new Set(), opts = [];
  cands.forEach(x => { const k = f(x); if (!seen.has(k) && x >= m.min - 1e-9 && x <= m.max + 1e-9 && (q.ask !== 'div' || x > 0)) { seen.add(k); opts.push(x); } });
  const list = shuffle(opts.slice(0, 4));
  if (list.indexOf(right) < 0) list[0] = right;
  const k = Math.round((q.value - m.min) / m.div), lastLab = Math.floor((q.value - m.min) / m.lab + 1e-9) * m.lab + m.min;
  const why = q.ask === 'div'
    ? `Between two numbers ${f(m.lab)}${u} apart there are ${Math.round(m.lab / m.div)} spaces, so each is ${f(m.div)}${u}.`
    : `The needle is ${Math.round((q.value - lastLab) / m.div)} divisions past ${f(lastLab)}, and each division is ${f(m.div)}${u}: ${f(lastLab)} + ${Math.round((q.value - lastLab) / m.div)} × ${f(m.div)} = ${f(q.value)}${u}.`;
  choose(q, { kicker: 'Read the meter', html: prompt + `<div class="meterbox">${meterSvg(m, q.value)}</div>` }, list.map(x => ({ html: esc(f(x) + u) })), list.indexOf(right), `${q.ask === 'div' ? 'Smallest division' : 'It reads'}: <b>${esc(f(right) + u)}</b><div class="why">${esc(why)}</div>`);
  void k;
}

/* ----- Which way? ----- */
const WAY_ASK = {
  wire: 'Which way is the magnetic field at P?', 'wire-end': 'Which way is the magnetic field at P?',
  solenoid: 'Which end of the solenoid is its N pole?', force: 'Which way is the force on the wire?',
  'force-end': 'Which way is the force on the wire?', lenz: 'As the magnet moves, which pole appears at the near end of the coil?'
};
const WAY_WHY = {
  wire: 'Right-hand grip rule (quy tắc nắm tay phải): thumb along the current, and the curled fingers show the field.',
  'wire-end': 'Right-hand grip rule: the field lines are circles round the wire, anticlockwise when the current comes out of the page.',
  solenoid: 'Seen from its N end, the current in a solenoid flows anticlockwise (right-hand grip rule).',
  force: 'Left-hand rule (quy tắc bàn tay trái): field into the palm, fingers along the current, the thumb gives the force.',
  'force-end': 'Left-hand rule: field into the palm, fingers along the current, the thumb gives the force (F along I × B).',
  lenz: 'Lenz\u2019s law: the induced current opposes the change, so an approaching pole is repelled (same pole) and a leaving pole is held back (opposite pole).'
};
function askWay(q) {
  const name = x => (q.type === 'lenz' ? x + ' pole' : q.type === 'solenoid' ? 'the ' + x + ' end' : DIR_NAME[x]);
  const list = shuffle(q.opts.slice());
  choose(q, { kicker: 'Which way?', html: `${esc(WAY_ASK[q.type])}<div class="meterbox">${waySvg(q)}</div>` },
    list.map(x => ({ html: esc(name(x)) })), list.indexOf(q.ans), `It is <b>${esc(name(q.ans))}</b>.<div class="why">${esc(WAY_WHY[q.type])}</div>`);
}

/* ---------- the Practice screen ---------- */
export function paintPractice() {
  const cur = S.cfg.scope || 'all';
  $('#scopeChips').innerHTML = `<button class="chip rc all" type="button" data-s="all" aria-pressed="${cur === 'all'}">All topics</button>` +
    C.zones.map((z, i) => `<button class="chip rc" type="button" data-s="${esc(z.id)}" aria-pressed="${cur === z.id}"><span class="num" style="background:${tintOf(z.id)}">${i + 1}</span><span>${esc(z.name)}</span></button>`).join('');
  $('#scopeChips').querySelectorAll('[data-s]').forEach(b => b.onclick = () => { S.cfg.scope = b.dataset.s; save('cfg'); paintPractice(); });
  $('#streak').textContent = S.streak.n ? S.streak.n + '-day streak' : '';
  const due = build('review', {}).length;
  $('#modeList').innerHTML = MODES.filter(m => !m.speech || SPEECH).map(m => `<button class="mode" type="button" data-m="${m.id}"><span class="ico" style="background:var(--fill)">${esc(m.ico)}</span>
    <span class="grow"><span class="t">${esc(m.name)}${m.id === 'review' && due ? ` · ${due}` : ''}</span><span class="s">${esc(m.desc)}</span></span></button>`).join('');
  $('#modeList').querySelectorAll('[data-m]').forEach(b => b.onclick = () => startSession(b.dataset.m));
}

export function init() {
  onShow('practice', paintPractice);
  onLeave('session', () => { clearInterval(timer); dropStage(); ses = null; pad = null; });
  $('#sesStop').onclick = () => { if (ses && ses.done) finish(); else show('practice'); };
  document.addEventListener('keydown', e => {
    if (!pad || pad.locked || !document.getElementById('keypad')) return;
    if (/^\d$/.test(e.key)) press(e.key);
    else if (e.key === '.' || e.key === ',') press('dot');
    else if (e.key === 'Backspace') press('del');
    else if (e.key === 'Enter') press('go');
    else if (e.key === '-') press('neg');
    else if (e.key === 'e' || e.key === 'E') press('exp');
    else return;
    e.preventDefault();
  });
}
/* test hooks */
export const _test = { build, current: () => (ses ? ses.qs[ses.i] : null), ses: () => ses, press: k => press(k), pad: () => pad };
