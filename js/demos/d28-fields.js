/* Demonstration 28: Magnetic fields (Vật lí 12, Bài 14). Three sources of a magnetic field, chosen in the panel:
   - a bar magnet: field lines leave the N pole, curve round outside and enter the S pole, then run from S to N inside
     the magnet, so every line is a closed loop and no two lines cross;
   - a straight wire carrying a current: seen from above, the lines are circles round the wire (⊙ current out of the
     page, ⊗ into it); seen from the side, B goes into the page on one side and comes out on the other. The right-hand
     grip rule: thumb along the current, the fingers curl the way B goes;
   - a solenoid: a uniform field along the axis inside, a bar-magnet field outside; the end where the current, seen from
     that end, flows anticlockwise is the N pole (grip rule for a coil: fingers along the current, thumb points to N).
   Compass needles turn to line up with B (their N end points along B). Drag the big compass, or press Play and it glides
   along a field line. Practice shows all three side by side, still. The field lines are traced numerically from a
   two-pole model (outside a magnet or solenoid) and from B ∝ 1/r round the wire, so their shapes are right. */
import { C, NPOLE, SPOLE, el, layer, part, label, sym, line, rect, circle, path, arrow, handle, readout, note, loop } from './kit.js';
import { wire as cwire, cell, current } from './ckit.js';

const H = 300;                                   /* every mode is drawn on a 360 × 300 canvas (practice: four at half size) */
const COPPER = C.m;
/* the bar magnet: centre, length and thickness; its two poles sit just inside the ends */
const BX = 180, BY = 150, BL = 120, BH = 30;
const BAR_POLES = [[BX + BL / 2 - 8, BY, 1], [BX - BL / 2 + 8, BY, -1]];
/* the wire seen from above (centre) and from the side (x) */
const WX = 104, WY = 150, SX = 292;
/* the solenoid: ends, axis, radius; its outside field is that of two charged end faces */
const S0 = 104, S1 = 256, SY = 128, SR = 28, TURNS = 9, LEAD = 262;
const SOL_POLES = [];
[-22, -11, 0, 11, 22].forEach(o => { SOL_POLES.push([S1 - 2, SY + o, 0.2]); SOL_POLES.push([S0 + 2, SY + o, -0.2]); });

const inBar = (x, y) => x > BX - BL / 2 && x < BX + BL / 2 && y > BY - BH / 2 && y < BY + BH / 2;
const inSol = (x, y) => x > S0 && x < S1 && y > SY - SR && y < SY + SR;
function poles(x, y, list) {
  let bx = 0, by = 0;
  for (const [px, py, q] of list) { const dx = x - px, dy = y - py, r2 = dx * dx + dy * dy + 4, f = q / (r2 * Math.sqrt(r2)); bx += f * dx; by += f * dy; }
  return [bx, by];
}
/* the field's direction (not to scale) at (x, y) in canvas units, for a mode and a sign (+1 as drawn, −1 reversed) */
function field(mode, sg, x, y) {
  if (mode === 'bar') { const b = poles(x, y, BAR_POLES); return [sg * b[0], sg * b[1]]; }
  if (mode === 'wire') { const dx = x - WX, dy = y - WY, r2 = dx * dx + dy * dy + 1; return [sg * dy / r2, -sg * dx / r2]; }   /* sg = +1: ⊙, anticlockwise on the screen */
  if (inSol(x, y)) return [sg, 0];
  const b = poles(x, y, SOL_POLES); return [sg * b[0], sg * b[1]];
}
/* a field line from a seed, followed forwards (s = +1) or backwards (s = −1) until it meets the body or leaves the canvas */
function trace(mode, x, y, s, stop) {
  const pts = [[x, y]];
  for (let i = 0; i < 700; i++) {
    let b = field(mode, 1, x, y), m = Math.hypot(b[0], b[1]) || 1;
    const hx = x + s * b[0] / m * 1.5, hy = y + s * b[1] / m * 1.5;
    b = field(mode, 1, hx, hy); m = Math.hypot(b[0], b[1]) || 1;
    x += s * b[0] / m * 3; y += s * b[1] / m * 3;
    pts.push([x, y]);
    if (stop(x, y) || x < -40 || x > 400 || y < -40 || y > H + 40) break;
  }
  return pts;
}
/* a whole line through a seed point, in the direction of B (as drawn with sign +1) */
function lineThrough(mode, x, y, stop) {
  const back = trace(mode, x, y, -1, stop).reverse(), fwd = trace(mode, x, y, 1, stop);
  return back.concat(fwd.slice(1));
}
const rev = pts => pts.slice().reverse();
const deg = r => r * 180 / Math.PI;

/* ⊙ (out of the page) and ⊗ (into the page) */
function dotCross(g, x, y, r, into, colour, w = 1.6) {
  circle(g, x, y, r, { fill: '#fff', stroke: colour, w });
  if (into) { const q = r * 0.62; line(g, x - q, y - q, x + q, y + q, colour, { w }); line(g, x - q, y + q, x + q, y - q, colour, { w }); }
  else circle(g, x, y, Math.max(1.6, r * 0.3), { fill: colour });
}
/* an arrowhead in the middle of a polyline (field line direction) */
function headAt(g, pts, colour, at = 0.5, size = 6) {
  if (pts.length < 3) return;
  let tot = 0; const d = [0];
  for (let i = 1; i < pts.length; i++) { tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); d.push(tot); }
  const want = tot * at; let i = 1; while (i < d.length - 1 && d[i] < want) i++;
  const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L;
  const cx = x0 + ux * (want - d[i - 1]), cy = y0 + uy * (want - d[i - 1]), hw = size * 0.6;
  el(g, 'path', { d: `M${cx + ux * size} ${cy + uy * size}L${cx - ux * size * 0.5 - uy * hw} ${cy - uy * size * 0.5 + ux * hw}L${cx - ux * size * 0.5 + uy * hw} ${cy - uy * size * 0.5 - ux * hw}Z`, fill: colour });
}
/* the runs of a polyline that lie outside a body (so a line stops at the magnet's surface) */
function outside(pts, inside) {
  const runs = []; let cur = [];
  pts.forEach(p => { if (inside(p[0], p[1])) { if (cur.length > 1) runs.push(cur); cur = []; } else cur.push(p); });
  if (cur.length > 1) runs.push(cur);
  return runs;
}
const FL = { w: 1.4, dash: '5 4', opacity: 0.85 };

/* a compass: a round case and a needle whose N half (rose, with the letter N on the big one) points along B */
function compass(g, x, y, a, big, k) {
  const r = big ? 21 : 11, len = r - 2, w = big ? 5 : 3.4;
  const c = el(g, 'g', { transform: `translate(${x.toFixed(2)} ${y.toFixed(2)})` });
  circle(c, 0, 0, r, { fill: '#fff', stroke: C.ax, w: big ? 1.6 : 1.2 });
  const nd = el(c, 'g', { transform: `rotate(${a.toFixed(1)})` });
  el(nd, 'path', { d: `M${len} 0L0 ${-w}L0 ${w}Z`, fill: NPOLE, stroke: C.ink, 'stroke-width': 1 });
  el(nd, 'path', { d: `M${-len} 0L0 ${-w}L0 ${w}Z`, fill: '#fff', stroke: C.ink, 'stroke-width': 1 });
  if (big) label(nd, len + 8, 0, 'N', { size: Math.max(9.5, 9.5 / k), weight: 700, colour: C.ink });
  circle(c, 0, 0, 1.6, { fill: C.ink });
  return c;
}
/* the right-hand grip rule as a sign: a straight arrow (the thumb) and a curled arrow round it (the fingers).
   o: { x, y, axis: 'v' | 'h', thumb: +1 | −1 (up/right or down/left), curl: +1 | −1 (front of the curl moves right/down or left/up),
        thumbColour, curlColour } */
function gripSign(g, o) {
  const { x, y } = o, v = o.axis === 'v';
  if (v) {
    arrow(g, x, y + o.thumb * 24, x, y - o.thumb * 24, o.thumbColour, { w: 3.2 });
    el(g, 'path', { d: `M${x - 15} ${y}A15 5.5 0 0 1 ${x + 15} ${y}`, fill: 'none', stroke: o.curlColour, 'stroke-width': 1.6, opacity: 0.45 });
    el(g, 'path', { d: `M${x - 15} ${y}A15 5.5 0 0 0 ${x + 15} ${y}`, fill: 'none', stroke: o.curlColour, 'stroke-width': 2.4 });
    const hx = x + o.curl * 9, hy = y + 5.2, d = o.curl;
    el(g, 'path', { d: `M${hx + d * 7} ${hy - 0.8}L${hx - d * 1} ${hy - 4.6}L${hx - d * 1} ${hy + 3.4}Z`, fill: o.curlColour });
  } else {
    arrow(g, x - o.thumb * 26, y, x + o.thumb * 26, y, o.thumbColour, { w: 3.2 });
    el(g, 'path', { d: `M${x} ${y - 15}A5.5 15 0 0 0 ${x} ${y + 15}`, fill: 'none', stroke: o.curlColour, 'stroke-width': 1.6, opacity: 0.45 });
    el(g, 'path', { d: `M${x} ${y - 15}A5.5 15 0 0 1 ${x} ${y + 15}`, fill: 'none', stroke: o.curlColour, 'stroke-width': 2.4 });
    const hx = x + 5.2, hy = y + o.curl * 9, d = o.curl;
    el(g, 'path', { d: `M${hx - 0.8} ${hy + d * 7}L${hx - 4.6} ${hy - d * 1}L${hx + 3.4} ${hy - d * 1}Z`, fill: o.curlColour });
  }
}

/* fixed compasses for each mode (canvas units) */
const FIXED = {
  bar: [[54, 78], [180, 56], [306, 78], [54, 222], [180, 244], [306, 222], [30, 150], [330, 150]],
  wire: [[WX + 60, WY], [WX - 60, WY], [WX, WY - 60], [WX, WY + 60], [WX + 66, WY + 66], [WX - 66, WY - 66], [WX - 66, WY + 66]],
  solenoid: [[180, 70], [180, 188], [62, 82], [298, 82], [40, SY], [320, SY]]
};
const START = { bar: [258, 96], wire: [WX + 62, WY - 34], solenoid: [212, 92] };

export const demo = {
  id: 'd28', name: 'Magnetic fields', vi: 'Từ trường của nam châm và dòng điện', zone: 'magnetism', h: H,
  parts: [
    { id: 'bar-magnet', en: 'bar magnet' },
    { id: 'n-pole', en: 'north pole (N)' },
    { id: 's-pole', en: 'south pole (S)' },
    { id: 'field-lines', en: 'magnetic field lines of the magnet' },
    { id: 'field-direction', en: 'direction of B at a point (along the tangent to the line)' },
    { id: 'compass', en: 'compass needle' },
    { id: 'wire', en: 'straight wire carrying a current' },
    { id: 'wire-current', en: 'current I in the wire' },
    { id: 'wire-end', en: 'the wire seen end-on (current ⊙ out of or ⊗ into the page)' },
    { id: 'circular-lines', en: 'circular field lines round the wire' },
    { id: 'field-into', en: 'B into the page (⊗)' },
    { id: 'field-out', en: 'B out of the page (⊙)' },
    { id: 'grip-rule', en: 'right-hand grip rule (for a straight wire)' },
    { id: 'solenoid', en: 'solenoid (a long coil)' },
    { id: 'coil-current', en: 'current in the turns of the solenoid' },
    { id: 'sol-field', en: 'uniform field inside the solenoid' },
    { id: 'sol-north', en: 'north end of the solenoid' },
    { id: 'sol-south', en: 'south end of the solenoid' },
    { id: 'coil-grip', en: 'right-hand grip rule for a solenoid' },
    { id: 'cell', en: 'cell (source)' }
  ],
  mount(st) {
    const s = Object.assign({ mode: 'bar', rev: false }, st.setup);
    if (['bar', 'wire', 'solenoid'].indexOf(s.mode) < 0) s.mode = 'bar';
    const practice = st.mode === 'practice';
    const sg = () => s.rev ? -1 : 1;

    const root = layer(st.svg), compLayer = layer(st.svg), top = layer(st.svg);
    /* the field lines of each mode as drawn with sign +1 (worked out once) */
    const cache = {};
    function lines(mode) {
      if (cache[mode]) return cache[mode];
      const out = [];
      if (mode === 'bar') {
        [28, 44, 66, 96, 134].forEach(o => [-1, 1].forEach(k => out.push({ pts: lineThrough('bar', BX, BY + k * o, inBar), seed: true })));
      } else if (mode === 'solenoid') {
        [[-1, 42], [-1, 60], [-1, 86], [-1, 118], [1, 44], [1, 62]].forEach(([k, o]) => out.push({ pts: lineThrough('solenoid', 180, SY + k * o, inSol), seed: true }));
      }
      return (cache[mode] = out);
    }

    /* ---------- the three pictures, each drawn into g in canvas units; k is the scale it will be shown at ---------- */
    const fs = (size, k) => Math.max(size, 9.6 / k);
    function drawBar(g, k) {
      const sgn = sg(), lg = part(el(g, 'g'), 'field-lines');
      lines('bar').forEach(L => {
        const pts = sgn > 0 ? L.pts : rev(L.pts);
        outside(pts, inBar).forEach(run => path(lg, run, C.field, FL));
        headAt(lg, pts, C.field, 0.5, 6);
      });
      /* along the axis: out of N to the edge, and from the edge into S */
      const nX = sgn > 0 ? BX + BL / 2 : BX - BL / 2, sX = sgn > 0 ? BX - BL / 2 : BX + BL / 2, e1 = sgn > 0 ? 360 : 0, e0 = sgn > 0 ? 0 : 360;
      line(lg, nX, BY, e1, BY, C.field, FL); line(lg, e0, BY, sX, BY, C.field, FL);
      headAt(lg, [[nX, BY], [e1, BY]], C.field, 0.6, 6); headAt(lg, [[e0, BY], [sX, BY]], C.field, 0.5, 6);
      /* the magnet, then the lines inside it (S to N) on top */
      const mg = part(el(g, 'g'), 'bar-magnet');
      const left = sgn > 0 ? 'S' : 'N', right = sgn > 0 ? 'N' : 'S';
      const lp = part(el(mg, 'g'), left === 'N' ? 'n-pole' : 's-pole'), rp = part(el(mg, 'g'), right === 'N' ? 'n-pole' : 's-pole');
      rect(lp, BX - BL / 2, BY - BH / 2, BL / 2, BH, { fill: left === 'N' ? NPOLE : SPOLE, stroke: C.ax, r: 3 });
      rect(rp, BX, BY - BH / 2, BL / 2, BH, { fill: right === 'N' ? NPOLE : SPOLE, stroke: C.ax, r: 3 });
      label(lp, BX - BL / 4, BY, left, { size: fs(15, k), weight: 700 });
      label(rp, BX + BL / 4, BY, right, { size: fs(15, k), weight: 700 });
      const inner = el(lg, 'g');
      [BY - 9, BY + 9].forEach(y => { line(inner, BX - BL / 2 + 4, y, BX + BL / 2 - 4, y, C.field, { w: 1.2, dash: '4 3', opacity: 0.7 }); headAt(inner, sgn > 0 ? [[BX - 40, y], [BX + 40, y]] : [[BX + 40, y], [BX - 40, y]], C.field, 0.5, 5); });
      g.appendChild(lg); g.appendChild(mg);   /* keep the magnet over the outside lines but the inner lines over the magnet */
      mg.appendChild(inner);
      /* B at one point: the tangent to the line through it */
      const px = BX, py = BY - 44, b = field('bar', sgn, px, py), m = Math.hypot(b[0], b[1]);
      const fd = part(el(g, 'g'), 'field-direction');
      circle(fd, px, py, 2.6, { fill: C.field });
      arrow(fd, px, py, px + b[0] / m * 34, py + b[1] / m * 34, C.field, { w: 2.6 });
      sym(fd, px + b[0] / m * 20, py - 12, 'B', C.field, { size: fs(13, k) });
      if (k === 1) label(g, 12, 16, 'Bar magnet', { size: 11, anchor: 'start', colour: C.muted });
    }
    function drawWire(g, k) {
      const sgn = sg();
      /* seen from above: circles round the wire */
      const cg = part(el(g, 'g'), 'circular-lines');
      [30, 52, 78, 104].forEach((r, i) => {
        circle(cg, WX, WY, r, { stroke: C.field, w: 1.4 });
        const a = [-60, 120, -30, 150][i] * Math.PI / 180, x = WX + r * Math.cos(a), y = WY + r * Math.sin(a);
        /* anticlockwise on the screen for ⊙: tangent (dy, −dx) */
        const tx = Math.sin(a) * sgn, ty = -Math.cos(a) * sgn;
        headAt(cg, [[x - tx * 4, y - ty * 4], [x + tx * 4, y + ty * 4]], C.field, 0.5, 6.5);
      });
      sym(cg, WX + 30, WY - 84, 'B', C.field, { size: fs(13, k) });
      const we = part(el(g, 'g'), 'wire-end');
      circle(we, WX, WY, 11, { fill: '#f1e6d6', stroke: COPPER, w: 2.2 });
      dotCross(we, WX, WY, 7, sgn < 0, C.I, 1.8);
      label(g, WX, k === 1 ? 36 : 26, k === 1 ? 'seen from above' : 'from above', { size: fs(10.5, k), colour: C.muted });
      if (k === 1) label(g, 12, 16, 'Straight wire', { size: 11, anchor: 'start', colour: C.muted });
      /* seen from the side: the wire in the page, B into the page on one side and out of it on the other */
      line(g, 214, 40, 214, 240, C.hair, { w: 1 });
      label(g, SX, 26, 'side view', { size: fs(10.5, k), colour: C.muted });
      const wg = part(el(g, 'g'), 'wire');
      rect(wg, SX - 4, 44, 8, 196, { fill: '#f1e6d6', stroke: COPPER, w: 1.6, r: 3 });
      const ig = part(el(g, 'g'), 'wire-current');
      arrow(ig, SX, sgn > 0 ? 190 : 94, SX, sgn > 0 ? 94 : 190, C.I, { w: 3 });
      sym(ig, SX + 14, 142, 'I', C.I, { size: fs(13, k) });
      /* current up: B comes out of the page on the left and goes into it on the right */
      const outX = sgn > 0 ? SX - 40 : SX + 40, inX = sgn > 0 ? SX + 40 : SX - 40;
      const og = part(el(g, 'g'), 'field-out'), xg = part(el(g, 'g'), 'field-into');
      [66, 112, 158, 204].forEach(y => { dotCross(og, outX, y, 7, false, C.field); dotCross(xg, inX, y, 7, true, C.field); });
      /* the grip rule: thumb along I, fingers curl the way B goes (anticlockwise from above when I is up) */
      const gg = part(el(g, 'g'), 'grip-rule');
      gripSign(gg, { x: 244, y: 266, axis: 'v', thumb: sgn, curl: sgn, thumbColour: C.I, curlColour: C.field });
      if (k === 1) { label(gg, 268, 258, 'right-hand', { size: 10, anchor: 'start', colour: C.ax }); label(gg, 268, 271, 'grip rule', { size: 10, anchor: 'start', colour: C.ax }); }
    }
    function drawSol(g, k) {
      const sgn = sg(), fl = el(g, 'g');   /* the outside lines: not a part of their own (field-lines is the magnet's) */
      lines('solenoid').forEach(L => {
        const pts = sgn > 0 ? L.pts : rev(L.pts);
        outside(pts, inSol).forEach(run => path(fl, run, C.field, FL));
        headAt(fl, pts, C.field, 0.5, 6);
      });
      const nX = sgn > 0 ? S1 : S0, sX = sgn > 0 ? S0 : S1, e1 = sgn > 0 ? 360 : 0, e0 = sgn > 0 ? 0 : 360;
      line(fl, nX, SY, e1, SY, C.field, FL); line(fl, e0, SY, sX, SY, C.field, FL);
      headAt(fl, [[nX, SY], [e1, SY]], C.field, 0.6, 6); headAt(fl, [[e0, SY], [sX, SY]], C.field, 0.5, 6);
      /* the coil: tube, back halves of the turns, the field inside, then the front halves with the current on them */
      const sol = part(el(g, 'g'), 'solenoid'), p = (S1 - S0) / TURNS;
      rect(sol, S0, SY - SR, S1 - S0, 2 * SR, { fill: '#ece6da', r: 4 });
      for (let i = 0; i < TURNS; i++) line(sol, S0 + i * p, SY + SR, S0 + (i + 0.5) * p, SY - SR, COPPER, { w: 2, opacity: 0.35 });
      const inside = part(el(g, 'g'), 'sol-field');
      [SY - 14, SY, SY + 14].forEach(y => { line(inside, S0 + 3, y, S1 - 3, y, C.field, { w: 1.6 }); headAt(inside, sgn > 0 ? [[S0, y], [S1, y]] : [[S1, y], [S0, y]], C.field, 0.62, 6); });
      const front = part(el(g, 'g'), 'solenoid');
      for (let i = 0; i < TURNS; i++) line(front, S0 + (i + 0.5) * p, SY - SR, S0 + (i + 1) * p, SY + SR, COPPER, { w: 3 });
      const cc = part(el(g, 'g'), 'coil-current');
      [1, 4, 7].forEach(i => { const x0 = S0 + (i + 0.5) * p, x1 = S0 + (i + 1) * p; current(cc, sgn > 0 ? x0 : x1, sgn > 0 ? SY - SR : SY + SR, sgn > 0 ? x1 : x0, sgn > 0 ? SY + SR : SY - SR, { size: 7 }); });
      /* the leads and the cell under the coil: + on the side the current leaves from */
      cwire(g, [[S0, SY + SR], [S0, LEAD], [150, LEAD]]);
      cwire(g, [[210, LEAD], [S1, LEAD], [S1, SY + SR]]);
      const cg = part(el(g, 'g'), 'cell');
      cell(cg, 150, LEAD, 210, LEAD, { flip: sgn < 0, side: 1, signs: k === 1 });
      if (k < 1) { label(cg, sgn > 0 ? 164 : 196, LEAD + 24, '+', { size: fs(13, k), weight: 700, colour: C.pos }); label(cg, sgn > 0 ? 196 : 164, LEAD + 24, '−', { size: fs(14, k), weight: 700, colour: C.neg }); }
      current(cc, S0, sgn > 0 ? 236 : 206, S0, sgn > 0 ? 206 : 236, { label: k === 1 ? 'I' : null, side: -1 });
      current(cc, S1, sgn > 0 ? 206 : 236, S1, sgn > 0 ? 236 : 206);
      /* the poles at its ends */
      const nG = part(el(g, 'g'), 'sol-north'), sG = part(el(g, 'g'), 'sol-south');
      const pole = (gg, x, t) => { circle(gg, x, SY - SR - 16, 11, { fill: t === 'N' ? NPOLE : SPOLE, stroke: C.ax, w: 1.2 }); label(gg, x, SY - SR - 16, t, { size: fs(12, k), weight: 700 }); };
      pole(nG, nX, 'N'); pole(sG, sX, 'S');
      /* grip rule for a coil: fingers curl with the current, the thumb points to the N end */
      const gg = part(el(g, 'g'), 'coil-grip');
      gripSign(gg, { x: 312, y: 214, axis: 'h', thumb: sgn, curl: sgn, thumbColour: C.field, curlColour: C.I });
      if (k === 1) { label(gg, 312, 244, 'grip rule:', { size: 9.5, colour: C.ax }); label(gg, 312, 256, 'thumb → N', { size: 9.5, colour: C.ax }); }
      if (k === 1) label(g, 12, 16, 'Solenoid', { size: 11, anchor: 'start', colour: C.muted });
    }
    const DRAW = { bar: drawBar, wire: drawWire, solenoid: drawSol };

    /* ---------- compasses ---------- */
    let comps = [], big = null, grip = null;
    const target = (mode, x, y) => { const b = field(mode, sg(), x, y); return deg(Math.atan2(b[1], b[0])); };
    function setComps() {
      /* new needles start pointing to the right and swing round to the field */
      comps = FIXED[s.mode].map(([x, y]) => ({ x, y, a: 0 }));
      const p = START[s.mode], m = s.mode === 'bar' && s.rev ? [360 - p[0], p[1]] : p;
      big = { x: m[0], y: m[1], a: big ? big.a : 0 };
    }
    const wrap = d => ((d % 360) + 540) % 360 - 180;
    function ease(dt) {
      let busy = false;
      comps.concat([big]).forEach(c => {
        const t = target(s.mode, c.x, c.y), d = wrap(t - c.a);
        if (st.reduced || Math.abs(d) < 0.3) c.a = t; else { c.a += d * Math.min(1, dt * 7); busy = true; }
      });
      return busy;
    }
    function drawComps() {
      compLayer.replaceChildren();
      comps.forEach(c => compass(compLayer, c.x, c.y, c.a, false, 1));
      part(compass(compLayer, big.x, big.y, big.a, true, 1), 'compass');
    }

    /* ---------- practice: all three at half size, and a key ---------- */
    if (practice) {
      const K = 0.5;
      const spots = { bar: [0, 0], wire: [180, 0], solenoid: [0, 150] };
      Object.keys(spots).forEach(mode => {
        const g = el(root, 'g', { transform: `translate(${spots[mode][0]} ${spots[mode][1]}) scale(${K})` });
        DRAW[mode](g, K);
        FIXED[mode].slice(0, mode === 'wire' ? 4 : 6).forEach(([x, y]) => compass(g, x, y, target(mode, x, y), false, K));
        if (mode === 'bar') { const [x, y] = START.bar; part(compass(g, x, y, target('bar', x, y), true, K), 'compass'); }
      });
      line(root, 180, 4, 180, 296, C.hair, { w: 1 }); line(root, 4, 150, 356, 150, C.hair, { w: 1 });
      const key = el(root, 'g');
      label(key, 192, 172, 'Key', { size: 10.5, anchor: 'start', colour: C.muted });
      compass(key, 204, 198, 0, false, 1); label(key, 222, 198, 'N end points along B', { size: 9.5, anchor: 'start', colour: C.ax, cls: 'tick' });
      dotCross(key, 204, 228, 7, true, C.field); label(key, 222, 228, 'into the page', { size: 9.5, anchor: 'start', colour: C.ax, cls: 'tick' });
      dotCross(key, 204, 254, 7, false, C.field); label(key, 222, 254, 'out of the page', { size: 9.5, anchor: 'start', colour: C.ax, cls: 'tick' });
      label(key, 192, 280, 'B: field lines · I: current', { size: 9.5, anchor: 'start', colour: C.ax, cls: 'tick' });
      return { destroy() {} };
    }

    /* ---------- learn: one picture at a time ---------- */
    function build() {
      root.replaceChildren();
      DRAW[s.mode](el(root, 'g'), 1);
    }
    /* the panel: which source, then Play / Reverse, readouts and the rule */
    const segRow = document.createElement('div'); segRow.className = 'seg'; segRow.style.margin = '4px 0 8px';
    const segBtns = {};
    [['bar', 'Bar magnet'], ['wire', 'Straight wire'], ['solenoid', 'Solenoid']].forEach(([k, t]) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = t;
      b.onclick = () => { if (s.mode === k) return; s.mode = k; setComps(); refresh(true); };
      segRow.appendChild(b); segBtns[k] = b;
    });
    st.panel.appendChild(segRow);
    const ro = readout(st.panel, [{ key: 'i', label: 'Current I', colour: C.I }, { key: 'b', label: 'Field B', colour: C.field }]);
    const nt = note(st.panel, '');

    const mv = loop(st, dt => {
      if (!dt) return;
      /* the big compass glides along B */
      const b = field(s.mode, sg(), big.x, big.y), m = Math.hypot(b[0], b[1]) || 1;
      const r0 = Math.hypot(big.x - WX, big.y - WY);
      big.x += b[0] / m * 60 * dt; big.y += b[1] / m * 60 * dt;
      if (s.mode === 'wire') { const r1 = Math.hypot(big.x - WX, big.y - WY) || 1; big.x = WX + (big.x - WX) * r0 / r1; big.y = WY + (big.y - WY) * r0 / r1; }
      const gone = big.x < 8 || big.x > 352 || big.y < 8 || big.y > H - 8 || (s.mode === 'bar' && inBar(big.x, big.y));
      if (gone) { const p = START[s.mode]; big.x = s.mode === 'bar' && s.rev ? 360 - p[0] : p[0]; big.y = p[1]; }
      grip.move(big.x, big.y);
      ease(dt); drawComps();
    });
    const settle = loop(st, dt => {
      if (!dt) return;
      if (mv.running) { settle.pause(); return; }
      const busy = ease(dt); drawComps();
      if (!busy) settle.pause();
    });
    const nudge = () => { if (st.reduced) { ease(1); drawComps(); } else if (!mv.running) settle.play(); };
    const ctl = mv.button(st.panel, [{ label: 'Reverse current', id: 'rev', onClick: () => { s.rev = !s.rev; refresh(false); } }]);

    function refresh(moved) {
      Object.keys(segBtns).forEach(k => segBtns[k].setAttribute('aria-pressed', String(k === s.mode)));
      build();
      if (moved && grip) grip.move(big.x, big.y);
      ctl.btn('rev').textContent = s.mode === 'bar' ? 'Turn the magnet round' : 'Reverse the current';
      const up = !s.rev;
      if (s.mode === 'bar') {
        ro.set('i', 'none: a permanent magnet'); ro.set('b', 'out of N, into S (outside)');
        nt.set('Outside the magnet the lines go from N to S; inside, from S back to N. Every line is a closed loop, and no two lines cross. Each compass needle lies along the line through it, its N end pointing along B.');
      } else if (s.mode === 'wire') {
        ro.set('i', up ? 'up the wire (⊙ seen from above)' : 'down the wire (⊗ seen from above)');
        ro.set('b', up ? 'anticlockwise seen from above' : 'clockwise seen from above');
        nt.set('Right-hand grip rule: hold the wire in your right hand with the thumb along the current; your fingers curl the way the field lines go. Closer to the wire the field is stronger.');
      } else {
        ro.set('i', up ? 'down the front of each turn' : 'up the front of each turn');
        ro.set('b', 'N at the ' + (up ? 'right' : 'left') + ' end; uniform inside');
        nt.set('Curl the fingers of your right hand the way the current goes round the turns: the thumb points to the N end. Seen from the N end, the current flows anticlockwise. Inside, the field is uniform.');
      }
      nudge();
    }

    setComps();
    grip = handle(st, top, big.x, big.y, (x, y) => {
      let nx = Math.max(14, Math.min(346, x)), ny = Math.max(14, Math.min(H - 14, y));
      if (s.mode === 'wire') { nx = Math.min(nx, 196); const d = Math.hypot(nx - WX, ny - WY); if (d < 24) { nx = WX + (nx - WX) / (d || 1) * 24; ny = WY + (ny - WY) / (d || 1) * 24; } }
      if (s.mode === 'bar' && inBar(nx, ny)) ny = ny < BY ? BY - BH / 2 - 2 : BY + BH / 2 + 2;
      big.x = nx; big.y = ny; grip.move(nx, ny); nudge(); drawComps();
    }, { colour: C.ax });
    /* start with every needle already lined up */
    comps.concat([big]).forEach(c => { c.a = target(s.mode, c.x, c.y); });
    refresh(false); drawComps();
    return { destroy() { mv.pause(); settle.pause(); } };
  }
};
