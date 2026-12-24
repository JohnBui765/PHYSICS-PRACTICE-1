/* Circuit symbols for the current-and-circuits demonstrations (d23–d27), in the style of the Vietnamese and British
   textbooks, built on kit.js's el/line/rect/circle/label. Importing it does nothing: every function is a declaration.

   Each component sits on a straight piece of wire from (x1, y1) to (x2, y2), horizontal or vertical: the wire is drawn
   up to the symbol on both sides and the symbol in the middle. o.part marks the whole thing as a tappable part.
   Words go through label(), so Find it and Name it can hide them.
     wire(g, pts)                      a polyline of connecting wire
     dot(g, x, y)                      a junction dot (nút)
     cell(g, x1, y1, x2, y2, o)        one cell: long thin plate (+) and short thick plate (−); o.flip puts + on the other
                                       side, o.n = 2 draws a battery of two cells; + and − are written beside the plates
                                       (o.signs false leaves them out, when the terminals carry them)
     resistor(g, …, o)                 a box; o.text writes R₁ (etc.) beside it
     rheostat(g, …, o)                 a resistor with an arrow across it (variable resistor)
     lamp(g, …, o)                     a circle with a cross; o.glow (0–1) draws its brightness as a soft halo
                                       (o.glowPart makes the halo a part of its own)
     sw(g, …, o)                       a switch, o.closed true or false
     meter(g, …, letter, o)            an ammeter (A) or a voltmeter (V): a circle with the letter
     current(g, x1, y1, x2, y2, o)     the conventional-current arrowhead (C.I) on a wire, from (x1, y1) towards (x2, y2),
                                       with o.label (I, I₁ …) beside it
   o.side: −1 (default) puts words above a horizontal wire or left of a vertical one, +1 below or right. */
import { C, ATLAS, el, line, rect, circle, label, sym } from './kit.js';

const n2 = x => Math.round(x * 100) / 100;
export const WIRE = 2;

export function wire(g, pts, o = {}) {
  const d = 'M' + pts.map(p => n2(p[0]) + ' ' + n2(p[1])).join('L');
  return el(g, 'path', { d, fill: 'none', stroke: o.colour || C.ink, 'stroke-width': o.w || WIRE, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'data-part': o.part || null });
}
export const dot = (g, x, y, o = {}) => circle(g, x, y, 3.2, { fill: C.ink, part: o.part });

/* the frame of a component on a segment: wire up to the symbol, then a local group (x along the wire, 0 at the
   centre) rotated to the segment's direction */
function seg(g, x1, y1, x2, y2, half, o) {
  const grp = el(g, 'g', { 'data-part': o.part || null });
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
  if (L / 2 > half) {
    line(grp, x1, y1, cx - ux * half, cy - uy * half, C.ink, { w: WIRE });
    line(grp, cx + ux * half, cy + uy * half, x2, y2, C.ink, { w: WIRE });
  }
  const ang = Math.atan2(dy, dx) * 180 / Math.PI;
  const loc = el(grp, 'g', { transform: `translate(${n2(cx)} ${n2(cy)}) rotate(${n2(ang)})` });
  /* a point on the wire's line, a px along it from the centre (b moves it sideways) */
  const at = (a, b) => [cx + ux * a - uy * b, cy + uy * a + ux * b];
  return { grp, loc, at, vertical: Math.abs(dy) > Math.abs(dx) };
}
/* where a label beside a segment goes: o.side −1 (default) above a horizontal wire / left of a vertical one */
function beside(s, a, k, dist) { const p = s.at(a, 0); if (s.vertical) p[0] += k * dist; else p[1] += k * dist; return p; }
function side(s, o, dist) { return beside(s, 0, o.side || -1, s.vertical ? dist - 4 : dist); }
/* text beside a vertical wire starts at the wire's side; above or below a horizontal one it is centred */
const anc = (s, o) => o.anchor || (s.vertical ? ((o.side || -1) > 0 ? 'start' : 'end') : 'middle');

export function cell(g, x1, y1, x2, y2, o = {}) {
  const n = o.n || 1, gap = 7, pitch = 16, half = (n - 1) * pitch / 2 + gap / 2 + 2;
  const s = seg(g, x1, y1, x2, y2, half, o);
  const f = o.flip ? -1 : 1;
  for (let i = 0; i < n; i++) {
    const c = -((n - 1) * pitch) / 2 + i * pitch;
    /* + plate (long, thin) on the side of (x1, y1) unless flipped */
    el(s.loc, 'line', { x1: n2(c - f * gap / 2), y1: -13, x2: n2(c - f * gap / 2), y2: 13, stroke: C.ink, 'stroke-width': 1.8 });
    el(s.loc, 'line', { x1: n2(c + f * gap / 2), y1: -6.5, x2: n2(c + f * gap / 2), y2: 6.5, stroke: C.ink, 'stroke-width': 4.2 });
    if (i < n - 1) el(s.loc, 'line', { x1: n2(c + f * gap / 2), y1: 0, x2: n2(c + pitch - f * gap / 2), y2: 0, stroke: C.ink, 'stroke-width': 1.4, 'stroke-dasharray': n > 1 ? '2 2' : null });
    el(s.loc, 'rect', { x: n2(Math.min(c - gap / 2, c + gap / 2) - 1), y: -14, width: gap + 2, height: 28, fill: 'transparent' });
  }
  const k = o.side || -1, off = 20;
  const first = -((n - 1) * pitch) / 2, last = (n - 1) * pitch / 2;
  const pPlus = beside(s, f > 0 ? first - gap / 2 - 5 : last + gap / 2 + 5, k, off), pMinus = beside(s, f > 0 ? last + gap / 2 + 5 : first - gap / 2 - 5, k, off);
  if (o.signs !== false) {
    label(s.grp, pPlus[0], pPlus[1], '+', { size: 13, weight: 700, colour: C.pos });
    label(s.grp, pMinus[0], pMinus[1], '−', { size: 14, weight: 700, colour: C.neg });
  }
  if (o.text) { const p = beside(s, 0, -k, off + 2); label(s.grp, p[0], p[1], o.text, { size: o.size || 10.5, colour: o.colour || C.ink, italic: o.italic }); }
  return s.grp;
}

export function resistor(g, x1, y1, x2, y2, o = {}) {
  const w = o.len || 30, s = seg(g, x1, y1, x2, y2, w / 2, o);
  el(s.loc, 'rect', { x: -w / 2, y: -6, width: w, height: 12, fill: o.fill || '#fff', stroke: C.ink, 'stroke-width': 1.8 });
  if (o.text) { const p = side(s, o, 17); label(s.grp, p[0], p[1], o.text, { size: o.size || 10.5, colour: o.colour || C.ink, italic: o.italic, anchor: anc(s, o) }); }
  return s.grp;
}

export function rheostat(g, x1, y1, x2, y2, o = {}) {
  const w = o.len || 34, s = seg(g, x1, y1, x2, y2, w / 2, o);
  el(s.loc, 'rect', { x: -w / 2, y: -6, width: w, height: 12, fill: '#fff', stroke: C.ink, 'stroke-width': 1.8 });
  /* the arrow across it, from lower left to upper right */
  const a = w / 2 + 4;
  el(s.loc, 'line', { x1: -a, y1: 11, x2: a - 3, y2: -10, stroke: C.ink, 'stroke-width': 1.6, 'stroke-linecap': 'round' });
  const ang = Math.atan2(-21, 2 * a - 3);
  const hx = a - 3, hy = -10, L = 7, W = 3.4, cx = Math.cos(ang), cy = Math.sin(ang);
  el(s.loc, 'path', { d: `M${n2(hx + cx * 2)} ${n2(hy + cy * 2)}L${n2(hx - cx * L - cy * W)} ${n2(hy - cy * L + cx * W)}L${n2(hx - cx * L + cy * W)} ${n2(hy - cy * L - cx * W)}Z`, fill: C.ink });
  if (o.text) { const p = side(s, o, 20); label(s.grp, p[0], p[1], o.text, { size: o.size || 10.5, colour: o.colour || C.ink, italic: o.italic, anchor: anc(s, o) }); }
  return s.grp;
}

export function lamp(g, x1, y1, x2, y2, o = {}) {
  const r = o.r || 10, s = seg(g, x1, y1, x2, y2, r, o);
  const b = Math.max(0, Math.min(1, o.glow || 0));
  if (b > 0.01) {
    /* behind the wire stubs, so the wire stays crisp */
    const halo = el(null, 'g', { class: 'glow', 'data-part': o.glowPart || null, transform: s.loc.getAttribute('transform') });
    s.grp.insertBefore(halo, s.grp.firstChild);
    el(halo, 'circle', { r: n2(r + 6 + 16 * b), fill: ATLAS[0], opacity: n2(0.25 + 0.5 * b) });
    el(halo, 'circle', { r: n2(r + 3 + 7 * b), fill: ATLAS[0], opacity: n2(0.4 + 0.5 * b) });
  }
  el(s.loc, 'circle', { r, fill: b > 0.01 ? '#fffbe0' : '#fff', stroke: C.ink, 'stroke-width': 1.8 });
  const q = r * 0.7;
  el(s.loc, 'line', { x1: -q, y1: -q, x2: q, y2: q, stroke: C.ink, 'stroke-width': 1.6 });
  el(s.loc, 'line', { x1: -q, y1: q, x2: q, y2: -q, stroke: C.ink, 'stroke-width': 1.6 });
  if (o.text) { const p = side(s, o, r + 9 + 12 * b); label(s.grp, p[0], p[1], o.text, { size: o.size || 10.5, colour: o.colour || C.ink, italic: o.italic, anchor: anc(s, o) }); }
  return s.grp;
}

export function sw(g, x1, y1, x2, y2, o = {}) {
  const w = 26, s = seg(g, x1, y1, x2, y2, w / 2, o);
  el(s.loc, 'circle', { cx: -w / 2, cy: 0, r: 2.6, fill: '#fff', stroke: C.ink, 'stroke-width': 1.5 });
  el(s.loc, 'circle', { cx: w / 2, cy: 0, r: 2.6, fill: '#fff', stroke: C.ink, 'stroke-width': 1.5 });
  const tip = o.closed ? [w / 2 - 2, -1] : [w / 2 - 3, -12];
  el(s.loc, 'line', { x1: -w / 2 + 2, y1: -1, x2: tip[0], y2: tip[1], stroke: C.ink, 'stroke-width': 2, 'stroke-linecap': 'round' });
  el(s.loc, 'rect', { x: -w / 2 - 3, y: -14, width: w + 6, height: 20, fill: 'transparent' });
  if (o.text) { const p = side(s, o, 19); label(s.grp, p[0], p[1], o.text, { size: o.size || 10.5, colour: o.colour || C.ink, italic: o.italic, anchor: anc(s, o) }); }
  return s.grp;
}

export function meter(g, x1, y1, x2, y2, letter, o = {}) {
  const r = o.r || 11, s = seg(g, x1, y1, x2, y2, r, o);
  const c = s.at(0, 0);
  circle(s.grp, c[0], c[1], r, { fill: '#fff', stroke: C.ink, w: 1.8 });
  /* the letter is part of the symbol (Ⓐ, Ⓥ), so it stays in Find it: not a label */
  el(s.grp, 'text', { x: n2(c[0]), y: n2(c[1] + 0.5), 'text-anchor': 'middle', 'dominant-baseline': 'middle', 'font-size': 12.5, 'font-weight': 700, fill: C.ink }, letter);
  if (o.reading != null) { const p = side(s, o, r + 10); label(s.grp, p[0], p[1], o.reading, { size: o.size || 10.5, colour: o.colour || C.ink, anchor: anc(s, o) }); }
  return s.grp;
}

/* an arrowhead on a wire showing the conventional current, centred between the two points */
export function current(g, x1, y1, x2, y2, o = {}) {
  const grp = el(g, 'g', { 'data-part': o.part || null });
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2, h = o.size || 8, w = h * 0.62;
  el(grp, 'line', { x1: n2(cx - ux * 14), y1: n2(cy - uy * 14), x2: n2(cx + ux * 14), y2: n2(cy + uy * 14), stroke: 'transparent', 'stroke-width': 16, class: 'hit' });
  el(grp, 'path', { d: `M${n2(cx + ux * h)} ${n2(cy + uy * h)}L${n2(cx - ux * h * 0.4 - uy * w)} ${n2(cy - uy * h * 0.4 + ux * w)}L${n2(cx - ux * h * 0.4 + uy * w)} ${n2(cy - uy * h * 0.4 - ux * w)}Z`, fill: C.I });
  if (o.label) {
    const k = o.side || -1, d = o.dist || 12, vert = Math.abs(dy) > Math.abs(dx);
    sym(grp, vert ? cx + k * d : cx, vert ? cy : cy + k * d, o.label, C.I, { size: o.labelSize || 12 });
  }
  return grp;
}
