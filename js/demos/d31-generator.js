/* Demonstration 31: The AC generator (máy phát điện xoay chiều), and the transformer (máy biến áp).
   Generator: a rectangular coil of N turns and area S turns at angular speed ω between the N and S pole faces of a
   magnet (field B). The angle between the coil's normal n and B is α = ωt, so the flux is Φ = NBS cos(ωt) and the
   induced emf is e = −dΦ/dt = NBSω sin(ωt) = E₀ sin(ωt), with E₀ = NBSω, f = ω ÷ 2π and T = 1 ÷ f. Each end of the coil
   is joined to its own slip ring; brushes press on the rings and take the alternating current to a lamp. The emf is
   traced live on a graph with its peak E₀, its period T and its rms (effective) value. The coil's own resistance is
   neglected, so the lamp's voltage u equals e, U₀ = E₀ and U = U₀ ÷ √2.
   The coil is drawn in a view from slightly above: x across, the depth z drawn a little lower on the screen. A side
   of the coil at (x, z) moves with v; the force on its charges is along v × B, which is how the current arrows on the
   two long sides are chosen (they agree with the sign of e: e > 0 means the current leaves the coil by ring A).
   Transformer (setup { mode: 'transformer' }): an iron core with a primary coil of N₁ turns on an AC supply U₁ and a
   secondary coil of N₂ turns; the changing flux in the core induces U₂ = U₁N₂ ÷ N₁ (ideal: only the turns rule).
   Practice shows the generator and a small transformer, so that every part is in the picture. */
import { C, NPOLE, SPOLE, GROUND, el, layer, part, label, sym, line, rect, circle, path, arrow, graph, slider, readout, note, loop, fmt } from './kit.js';
import { wire, lamp, current } from './ckit.js';

const B = 0.2, S = 0.01;                          /* T; m² (a coil 10 cm × 10 cm) */
const CX = 140, YT = 52, YB = 132, HW = 50, TILT = 0.3;
const RA = 160, RB = 182, RX = 13, RY = 4, BAND = 5;   /* slip rings A (upper) and B (lower) */
const WT = 4;                                     /* the graph's time window (s) */
const NICE = [0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 15];
const COPPER = C.m, RING = '#e7c99a';
const sqrt2 = Math.SQRT2;

/* a small filled arrowhead at (x, y) pointing along (ux, uy) */
function head(g, x, y, ux, uy, colour, s = 5) {
  const L = Math.hypot(ux, uy) || 1, a = ux / L, b = uy / L;
  el(g, 'path', { d: `M${x + a * s} ${y + b * s}L${x - a * s - b * s * 0.7} ${y - b * s + a * s * 0.7}L${x - a * s + b * s * 0.7} ${y - b * s - a * s * 0.7}Z`, fill: colour });
}
/* an iron core (a square frame of laminated iron) with a coil on each side limb.
   k: { x, y, w, h, limb, n1, n2 (strands drawn), flux (−1…1, the direction and size of Φ now) } */
function core(g, k) {
  const cg = part(el(g, 'g'), 'iron-core');
  rect(cg, k.x, k.y, k.w, k.h, { fill: GROUND, stroke: C.ax, r: 3 });
  rect(cg, k.x + k.limb, k.y + k.limb, k.w - 2 * k.limb, k.h - 2 * k.limb, { fill: '#f4f1ea', stroke: C.ax, r: 2 });
  /* lamination lines along the limbs */
  for (let i = 1; i < 4; i++) {
    const d = k.limb * i / 4;
    path(cg, [[k.x + d, k.y + d], [k.x + k.w - d, k.y + d], [k.x + k.w - d, k.y + k.h - d], [k.x + d, k.y + k.h - d]], C.hair, { w: 1, close: true });
  }
  /* the flux in the core: arrows round the frame, clockwise on the screen when flux > 0 */
  if (Math.abs(k.flux) > 0.05) {
    const m = k.limb / 2, d = k.flux > 0 ? 1 : -1, op = 0.45 + 0.55 * Math.abs(k.flux), cx = k.x + k.w / 2, cy = k.y + k.h / 2, L = Math.min(k.w, k.h) * 0.16;
    const fg = el(cg, 'g', { opacity: op.toFixed(2) });
    arrow(fg, cx - d * L, k.y + m, cx + d * L, k.y + m, C.field, { w: 2 });
    arrow(fg, cx + d * L, k.y + k.h - m, cx - d * L, k.y + k.h - m, C.field, { w: 2 });
  }
  const coilOn = (x0, n, id) => {
    const pg = part(el(g, 'g'), id), y0 = k.y + k.limb + 6, y1 = k.y + k.h - k.limb - 6, pitch = (y1 - y0) / n;
    rect(pg, x0 - 3, y0 - 2, k.limb + 6, y1 - y0 + 4, { fill: '#efe0c8', opacity: 0.9, r: 3 });
    for (let i = 0; i < n; i++) {
      const yy = y0 + i * pitch;
      el(pg, 'path', { d: `M${x0 - 5} ${yy + pitch}L${x0 + k.limb + 5} ${yy}`, stroke: COPPER, 'stroke-width': Math.max(1.6, Math.min(2.6, pitch * 0.6)), 'stroke-linecap': 'round' });
    }
    return { top: [x0 - 5, y0], bottom: [x0 - 5, y1] };
  };
  const p = coilOn(k.x, k.n1, 'primary-coil'), q = coilOn(k.x + k.w - k.limb, k.n2, 'secondary-coil');
  return { p, q, right: [k.x + k.w + 5, 0] };
}

export const demo = {
  id: 'd31', name: 'AC generator and transformer', vi: 'Máy phát điện xoay chiều và máy biến áp', zone: 'magnetism', h: 380,
  parts: [
    { id: 'magnets', en: 'the magnet\u2019s N and S pole faces' },
    { id: 'coil', en: 'the coil that turns (N turns, area S)' },
    { id: 'rotation', en: 'the rotation of the coil (angular speed ω)' },
    { id: 'slip-rings', en: 'slip rings' },
    { id: 'brushes', en: 'brushes' },
    { id: 'emf-graph', en: 'the graph of the emf e = E₀ sin(ωt)' },
    { id: 'peak-emf', en: 'the peak emf E₀ = NBSω' },
    { id: 'rms-line', en: 'the rms (effective) value U = U₀ ÷ √2' },
    { id: 'period', en: 'the period T = 1 ÷ f' },
    { id: 'lamp', en: 'lamp' },
    { id: 'primary-coil', en: 'primary coil (N₁ turns)' },
    { id: 'secondary-coil', en: 'secondary coil (N₂ turns)' },
    { id: 'iron-core', en: 'iron core' }
  ],
  mount(st) {
    const practice = st.mode === 'practice';
    const s = Object.assign({ mode: 'generator', N: 200, f: 1, N1: 1100, N2: 120, U1: 220 }, st.setup);
    if (practice) Object.assign(s, { mode: 'generator', N: 200, f: 1, N1: 1100, N2: 120, U1: 220 });
    let th = Math.PI / 3, ths = th, tau = 0, pts = [];
    const w = () => 2 * Math.PI * s.f, E0 = () => s.N * B * S * w();
    const emf = a => E0() * Math.sin(a);
    const restart = () => { ths = th; tau = 0; pts = [[0, emf(th)]]; };
    restart();
    if (practice) { ths = th - w() * WT; tau = WT; pts = []; for (let i = 0; i <= 200; i++) { const tt = WT * i / 200; pts.push([tt, emf(ths + w() * tt)]); } }

    const g0 = layer(st.svg);
    /* ---------- the generator ---------- */
    function drawGenerator(gw) {
      const G = layer(g0);
      rect(G, 6, 8, 348, 204, { fill: '#f4f1ea', r: 14 });
      const e = emf(th), cos = Math.cos(th), sin = Math.sin(th);
      /* the magnet's pole faces and the field between them */
      const mg = part(el(G, 'g'), 'magnets');
      rect(mg, 16, 40, 40, 110, { fill: NPOLE, stroke: C.ax, r: 4 });
      rect(mg, 224, 40, 40, 110, { fill: SPOLE, stroke: C.ax, r: 4 });
      label(mg, 36, 95, 'N', { size: 16, weight: 700 });
      label(mg, 244, 95, 'S', { size: 16, weight: 700 });
      const fl = el(G, 'g', { opacity: 0.6 });
      [52, 74, 96, 118, 140].forEach(y => { line(fl, 60, y, 220, y, C.field, { w: 1.3, dash: '5 4' }); head(fl, 76, y, 1, 0, C.field, 4); head(fl, 206, y, 1, 0, C.field, 4); });
      sym(G, 212, 32, 'B', C.field);
      /* where a long side of the coil is: side 1 at (x, z) = HW(−sin α, cos α), side 2 opposite */
      const side = k => { const X = k * -HW * sin, Z = k * HW * cos; return { x: CX + X, top: YT + TILT * Z, bot: YB + TILT * Z, X, Z }; };
      const s1 = side(1), s2 = side(-1);
      /* the shaft, the leads to the rings, the rings, the brushes */
      line(G, CX, 20, CX, 196, '#8f989f', { w: 4 });
      const back = s1.Z < s2.Z ? s1 : s2, front = back === s1 ? s2 : s1;
      const leadTo = (sd, ry) => path(G, [[sd.x, sd.bot], [sd.x, sd.bot + 8], [CX + RX * 0.8 * sd.X / HW, ry + RY * sd.Z / HW]], COPPER, { w: 1.8 });
      leadTo(s2, RB); leadTo(s1, RA);
      const rg = part(el(G, 'g'), 'slip-rings');
      [RA, RB].forEach(y => {
        rect(rg, CX - RX, y, 2 * RX, BAND, { fill: RING });
        el(rg, 'ellipse', { cx: CX, cy: y + BAND, rx: RX, ry: RY, fill: RING, stroke: C.m, 'stroke-width': 1.3 });
        line(rg, CX - RX, y, CX - RX, y + BAND, C.m, { w: 1.3 }); line(rg, CX + RX, y, CX + RX, y + BAND, C.m, { w: 1.3 });
        el(rg, 'ellipse', { cx: CX, cy: y, rx: RX, ry: RY, fill: '#f1dcb8', stroke: C.m, 'stroke-width': 1.3 });
      });
      label(G, CX - RX - 6, RA + 4, 'ring A', { size: 9.5, anchor: 'end', colour: C.muted });
      label(G, CX - RX - 6, RB + 4, 'ring B', { size: 9.5, anchor: 'end', colour: C.muted });
      label(G, CX - RX - 6, RB + 20, 'slip rings', { size: 9.5, anchor: 'end', colour: C.ax });
      const bg = part(el(G, 'g'), 'brushes');
      rect(bg, CX + RX - 1, RA - 1.5, 14, 9, { fill: '#5b6870', r: 2 }); rect(bg, CX + RX - 1, RB - 1.5, 14, 9, { fill: '#5b6870', r: 2 });
      label(G, CX + 34, RB + 20, 'brushes', { size: 9.5, anchor: 'start', colour: C.ax });
      /* the coil: the far long side first, then the face, then the near side over the shaft */
      const cg = part(el(G, 'g'), 'coil');
      const poly = [[s1.x, s1.top], [s2.x, s2.top], [s2.x, s2.bot], [s1.x, s1.bot]];
      path(cg, poly, COPPER, { fill: '#e9c9a3', close: true, opacity: 0.35 });
      line(cg, back.x, back.top, back.x, back.bot, COPPER, { w: 2.4, opacity: 0.7 });
      line(cg, s1.x, s1.top, s2.x, s2.top, COPPER, { w: 3 });
      line(cg, s1.x, s1.bot, s2.x, s2.bot, COPPER, { w: 3 });
      line(cg, front.x, front.top, front.x, front.bot, COPPER, { w: 4 });
      label(cg, 62, 28, 'coil: N = ' + s.N + ' turns', { size: 9.5, colour: C.ax });
      /* the induced current on the long sides: down side 1 and up side 2 when e > 0 */
      if (Math.abs(e) > 0.02 * E0()) {
        const d = e > 0 ? 1 : -1, ym = (YT + YB) / 2;
        head(G, s1.x, ym + TILT * s1.Z, 0, d, C.I, 6); head(G, s2.x, ym + TILT * s2.Z, 0, -d, C.I, 6);
      }
      /* the normal n of the coil, at α = ωt from B */
      const ny = (YT + YB) / 2;
      arrow(G, CX, ny, CX + 40 * cos, ny + TILT * 40 * sin, C.ax, { w: 1.6 });
      sym(G, CX + 50 * cos, ny + TILT * 50 * sin - 7, 'n', C.ax, { size: 11 });
      /* rotation about the shaft: an arc seen from slightly above, in the sense in which α grows */
      const og = part(el(G, 'g'), 'rotation'), ry = 26, rrx = 24, rry = 6.5;
      const at = p => [CX + rrx * Math.cos(p), ry + rry * Math.sin(p)];
      const pts2 = []; for (let p = -200; p <= 50; p += 10) pts2.push(at(p * Math.PI / 180));
      path(og, pts2, C.ax, { w: 1.8 });
      const pe = 50 * Math.PI / 180, [hx, hy] = at(pe);
      head(og, hx, hy, -rrx * Math.sin(pe), rry * Math.cos(pe), C.ax, 5);
      sym(og, CX + rrx + 12, ry - 6, 'ω', C.ax);
      /* the outside circuit: ring A's brush, the lamp, back to ring B's brush */
      const bx = CX + RX + 13, ya = RA + 3, yb = RB + 3;
      wire(G, [[bx, ya], [300, ya], [300, 140]]);
      const glow = Math.min(1, Math.abs(e) / 5);
      lamp(G, 300, 140, 300, 84, { glow, part: 'lamp', text: 'lamp', side: 1 });
      wire(G, [[300, 84], [300, 56], [346, 56], [346, yb], [bx, yb]]);
      if (Math.abs(e) > 0.02 * E0()) {
        const d = e > 0 ? 1 : -1;
        current(G, 240 - d * 10, ya, 240 + d * 10, ya, { label: 'i', side: 1 });
        current(G, 346, 120 - d * 10, 346, 120 + d * 10, {});
      }
      label(G, 300, 30, 'e = ' + fmt(e, 3) + ' V', { size: 10.5, colour: C.I, weight: 700 });
      drawGraph(G, gw);
    }
    function drawGraph(G, gw) {
      const e0 = E0(), ymax = NICE.find(v => v >= 1.45 * e0) || NICE[NICE.length - 1], T = 1 / s.f;
      const gx = 36, gy = 240, gh = 108;
      const a = graph(G, { x: gx, y: gy, w: gw, h: gh, xmin: 0, xmax: WT, ymin: -ymax, ymax, xlabel: 't (s)', ylabel: 'e (V)', xticks: [1, 2, 3, 4], yticks: [-ymax, ymax], part: 'emf-graph' });
      label(G, gx + gw, 226, 'e = E₀ sin(ωt)', { size: 10.5, anchor: 'end', colour: C.I });
      /* the expected curve, faint, then what has been traced */
      const ref = []; for (let i = 0; i <= 240; i++) { const tt = WT * i / 240; ref.push([tt, emf(ths + w() * tt)]); }
      a.plot(ref, C.I, { w: 1.2, opacity: 0.3 });
      a.plot(pts, C.I, { w: 2.4 });
      if (pts.length) { const q = pts[pts.length - 1]; circle(G, a.px(q[0]), a.py(q[1]), 3.5, { fill: C.I }); }
      /* the peak */
      const pk = part(el(G, 'g'), 'peak-emf');
      line(pk, gx, a.py(e0), gx + gw, a.py(e0), C.ax, { w: 1.2, dash: '2 3' });
      line(pk, gx, a.py(-e0), gx + gw, a.py(-e0), C.ax, { w: 1.2, dash: '2 3', opacity: 0.5 });
      label(pk, gx + 4, a.py(e0) - 8, 'E₀ = ' + fmt(e0, 3) + ' V', { size: 9.5, anchor: 'start', colour: C.ax });
      /* the rms line */
      const rl = part(el(G, 'g'), 'rms-line');
      line(rl, gx, a.py(e0 / sqrt2), gx + gw, a.py(e0 / sqrt2), C.E, { w: 1.6, dash: '6 3' });
      label(rl, gx + gw - 2, a.py(e0 / sqrt2) + 9, 'U = U₀ ÷ √2 = ' + fmt(e0 / sqrt2, 3) + ' V', { size: 9.5, anchor: 'end', colour: C.E });
      /* the period, between two troughs next to each other (under the curve, clear of the labels above it) */
      const tq = (((1.5 * Math.PI - ths) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) / w();
      const pg = part(el(G, 'g'), 'period'), yb = a.py(-e0) + 6, x1 = a.px(tq), x2 = a.px(tq + T);
      line(pg, x1, a.py(-e0), x1, yb + 4, C.ax, { w: 1 }); line(pg, x2, a.py(-e0), x2, yb + 4, C.ax, { w: 1 });
      arrow(pg, (x1 + x2) / 2, yb, x2, yb, C.ax, { w: 1.4 }); arrow(pg, (x1 + x2) / 2, yb, x1, yb, C.ax, { w: 1.4 });
      label(pg, (x1 + x2) / 2, yb + 10, 'T = ' + fmt(T, 3) + ' s', { size: 9.5, colour: C.ax });
    }
    /* ---------- the small transformer in practice ---------- */
    function drawInset() {
      const G = layer(g0);
      rect(G, 228, 222, 126, 150, { fill: '#f4f1ea', r: 12 });
      label(G, 291, 236, 'transformer', { size: 9.5, colour: C.ax });
      const k = core(G, { x: 254, y: 248, w: 76, h: 76, limb: 16, n1: 7, n2: 4, flux: 0.8 });
      label(G, 262, 338, 'primary', { size: 9.5, colour: C.ax });
      label(G, 322, 338, 'secondary', { size: 9.5, colour: C.ax });
      label(G, 291, 358, 'U₂ = U₁N₂ ÷ N₁', { size: 9.5, colour: C.ink });
    }
    /* ---------- the transformer ---------- */
    function drawTransformer() {
      const G = layer(g0);
      rect(G, 6, 8, 348, 214, { fill: '#f4f1ea', r: 14 });
      const U2 = s.U1 * s.N2 / s.N1, kind = s.N2 > s.N1 ? 'step-up' : s.N2 < s.N1 ? 'step-down' : 'same voltage';
      const strands = n => Math.max(3, Math.min(16, Math.round(n / 140)));
      const fx = Math.sin(th);
      const k = core(G, { x: 112, y: 36, w: 136, h: 150, limb: 30, n1: strands(s.N1), n2: strands(s.N2), flux: fx });
      label(G, 180, 26, 'iron core', { size: 10, colour: C.ax });
      sym(G, 144, 51, 'Φ', C.field, { size: 11 });
      /* the AC supply on the primary */
      const sx = 46, sy = 111;
      wire(G, [[k.p.top[0], k.p.top[1]], [sx, k.p.top[1]], [sx, sy - 16]]);
      wire(G, [[k.p.bottom[0], k.p.bottom[1]], [sx, k.p.bottom[1]], [sx, sy + 16]]);
      circle(G, sx, sy, 16, { fill: '#fff', stroke: C.ink, w: 1.8 });
      el(G, 'path', { d: `M${sx - 9} ${sy}q4.5 -8 9 0t9 0`, fill: 'none', stroke: C.ink, 'stroke-width': 1.8 });
      label(G, sx, 200, 'U₁ = ' + s.U1 + ' V', { size: 10.5, weight: 700 });
      label(G, 126, 200, 'N₁ = ' + s.N1, { size: 10, colour: C.ax });
      label(G, 234, 200, 'N₂ = ' + s.N2, { size: 10, colour: C.ax });
      label(G, 126, 214, 'primary', { size: 9.5, colour: C.muted });
      label(G, 234, 214, 'secondary', { size: 9.5, colour: C.muted });
      /* the secondary and its lamp */
      const qx = 248 + 5, lx = 312;
      wire(G, [[qx, k.q.top[1]], [lx, k.q.top[1]], [lx, 88]]);
      wire(G, [[qx, k.q.bottom[1]], [lx, k.q.bottom[1]], [lx, 134]]);
      lamp(G, lx, 134, lx, 88, { glow: Math.min(1, U2 / 240) * Math.abs(fx) * 0.6 + Math.min(1, U2 / 240) * 0.4 });
      label(G, lx, 200, 'U₂ = ' + fmt(U2, 3) + ' V', { size: 10.5, weight: 700, colour: C.ink });
      /* the turns rule, worked */
      label(G, 180, 240, 'U₁ ÷ U₂ = N₁ ÷ N₂, so U₂ = U₁ × N₂ ÷ N₁', { size: 11, weight: 700 });
      label(G, 180, 258, 'U₂ = ' + s.U1 + ' × ' + s.N2 + ' ÷ ' + s.N1 + ' = ' + fmt(U2, 3) + ' V', { size: 11 });
      label(G, 180, 276, kind === 'same voltage' ? 'N₂ = N₁: the voltage is the same on both sides'
        : kind + ' transformer: N₂ ' + (kind === 'step-up' ? '>' : '<') + ' N₁, so U₂ ' + (kind === 'step-up' ? '>' : '<') + ' U₁', { size: 10.5, weight: 700, colour: C.ink });
      /* both voltages against time: the same frequency, different peaks */
      const top = Math.max(s.U1, U2) * sqrt2, ymax = top * 1.1;
      const a = graph(G, { x: 36, y: 300, w: 290, h: 58, xmin: 0, xmax: 2, ymin: -ymax, ymax, xlabel: 't', ylabel: 'u', grid: false });
      const c1 = [], c2 = []; for (let i = 0; i <= 160; i++) { const tt = 2 * i / 160; c1.push([tt, s.U1 * sqrt2 * Math.sin(2 * Math.PI * tt)]); c2.push([tt, U2 * sqrt2 * Math.sin(2 * Math.PI * tt)]); }
      a.plot(c1, C.ax, { w: 1.8 });
      a.plot(c2, C.ax, { w: 2.2, dash: '5 3' });
      label(G, 330, 304, 'u₁: solid', { size: 9.5, anchor: 'end', colour: C.ax });
      label(G, 330, 318, 'u₂: dashed', { size: 9.5, anchor: 'end', colour: C.ax });
    }

    function draw() {
      g0.replaceChildren();
      if (s.mode === 'transformer') drawTransformer();
      else { drawGenerator(practice ? 170 : 296); if (practice) drawInset(); }
      const e0 = E0();
      if (s.mode === 'transformer') { const U2 = s.U1 * s.N2 / s.N1; ro.set('a', fmt(U2, 3) + ' V'); ro.set('b', fmt(s.N1 / s.N2, 3)); ro.set('c', fmt(s.U1 / U2, 3)); }
      else { ro.set('a', fmt(e0, 3) + ' V'); ro.set('b', fmt(e0 / sqrt2, 3) + ' V'); ro.set('c', fmt(1 / s.f, 3) + ' s'); ro.set('d', fmt(s.N * B * S * Math.cos(th), 2) + ' Wb'); }
    }

    /* ---------- the panel ---------- */
    const gen = s.mode !== 'transformer';
    const ro = readout(st.panel, gen
      ? [{ key: 'a', label: 'E₀ = NBSω', colour: C.I }, { key: 'b', label: 'U = U₀ ÷ √2 (rms)', colour: C.E }, { key: 'c', label: 'T = 1 ÷ f' }, { key: 'd', label: 'Φ = NBS cos ωt', colour: C.field }]
      : [{ key: 'a', label: 'U₂ = U₁N₂ ÷ N₁' }, { key: 'b', label: 'N₁ ÷ N₂' }, { key: 'c', label: 'U₁ ÷ U₂' }]);
    if (gen) {
      note(st.panel, 'B = 0.2 T, S = 100 cm². A power-station generator turns 50 times a second (f = 50 Hz in Vietnam); this one turns slowly so that you can follow it. The lamp flickers twice in each turn.');
      slider(st.panel, { label: 'Turning speed f', min: 0.5, max: 1.5, step: 0.25, value: s.f, unit: 'Hz', onInput: v => { s.f = v; restart(); draw(); } });
      slider(st.panel, { label: 'Turns N', min: 50, max: 400, step: 50, value: s.N, onInput: v => { s.N = v; restart(); draw(); } });
    } else {
      note(st.panel, 'An ideal transformer: no energy is lost. U₁ and U₂ are rms values, and the frequency is the same on both sides. A transformer works only with alternating current: a steady current makes no changing flux.');
      slider(st.panel, { label: 'Primary turns N₁', min: 100, max: 2200, step: 100, value: s.N1, sf: 4, onInput: v => { s.N1 = v; draw(); } });
      slider(st.panel, { label: 'Secondary turns N₂', min: 20, max: 2200, step: 20, value: s.N2, sf: 4, onInput: v => { s.N2 = v; draw(); } });
      slider(st.panel, { label: 'Supply U₁', min: 10, max: 240, step: 10, value: s.U1, unit: 'V', onInput: v => { s.U1 = v; draw(); } });
    }
    const lp = loop(st, dt => {
      if (!dt) return;
      if (s.mode === 'transformer') { th += 2 * Math.PI * 0.5 * dt; draw(); return; }
      th += w() * dt; tau += dt;
      if (tau > WT) restart(); else pts.push([tau, emf(th)]);
      draw();
    });
    lp.button(st.panel);
    draw();
    return { destroy() { lp.pause(); } };
  }
};
