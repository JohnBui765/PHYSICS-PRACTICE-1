/* Demonstration 25: Series and parallel. Two lamps on a 6 V battery, joined one after the other (series) or side by
   side (parallel). Each lamp's current, its voltage and its brightness (a glow, from P = UI) change with the way they
   are joined. The lamps are treated as fixed resistors and the battery as ideal (r = 0).
   Play (kelvin-v6): the switch closes, dots of charge flow round in the direction of the conventional current, at a
   speed in proportion to the current, so in parallel they split at the junction, go faster through the branch with
   more current, and join again; two ammeter needles (I and I₁) swing to their readings. */
import { C, el, layer, part, label, sym, line, rect, circle, slider, toggle, readout, note, loop, fmt } from './kit.js';
import { wire, dot, cell, lamp, sw, current } from './ckit.js';

const EMF = 6, L = 40, R = 320, T = 34;
const SB = 150;                 /* series: the bottom wire */
const P1 = 108, P2 = 208;       /* parallel: the two branches */

export const demo = {
  id: 'd25', name: 'Series and parallel', vi: 'Mạch nối tiếp và mạch song song', zone: 'circuits', h: 292,
  parts: [
    { id: 'battery', en: 'battery (6 V)' },
    { id: 'switch', en: 'switch' },
    { id: 'lamp-1', en: 'lamp 1 (resistance R₁)' },
    { id: 'lamp-2', en: 'lamp 2 (resistance R₂)' },
    { id: 'main-current', en: 'the main current I from the battery' },
    { id: 'branch-current', en: 'the current I₁ through lamp 1' },
    { id: 'voltage-1', en: 'the voltage U₁ across lamp 1' },
    { id: 'voltage-2', en: 'the voltage U₂ across lamp 2' },
    { id: 'glow', en: 'brightness of a lamp (its power)' },
    { id: 'total-resistance', en: 'total (equivalent) resistance' }
  ],
  mount(st) {
    const s = Object.assign({ R1: 6, R2: 12, parallel: false }, st.setup);
    const g0 = layer(st.svg), flow = layer(st.svg), dials = layer(st.svg);
    /* the animation: time since the switch closed (practice and Reduce Motion: closed long ago), the dots' travel, the needles */
    let tc = st.autoplay ? -0.6 : 9, travel = 0, nI = 0, nI1 = 0, wI = 0, wI1 = 0;
    if (!st.autoplay) { const c0 = calcRaw(); nI = c0.I; nI1 = c0.I1; }
    function calcRaw() {
      if (s.parallel) {
        const Rt = s.R1 * s.R2 / (s.R1 + s.R2), I1 = EMF / s.R1, I2 = EMF / s.R2;
        return { Rt, I: I1 + I2, I1, I2, U1: EMF, U2: EMF };
      }
      const Rt = s.R1 + s.R2, I = EMF / Rt;
      return { Rt, I, I1: I, I2: I, U1: I * s.R1, U2: I * s.R2 };
    }
    const calc = () => { const c = calcRaw(); if (tc < 0) return { Rt: c.Rt, I: 0, I1: 0, I2: 0, U1: 0, U2: 0 }; return c; };
    /* the lanes the dots run along, in the direction of the conventional current (from + round to −).
       Each lane: [points, hidden stretches (inside a symbol, by distance along the lane), which current] */
    function lanes() {
      if (!s.parallel) return [[[[100, T], [L, T], [L, SB], [R, SB], [R, T], [100, T]], 'I']];
      return [[[[R, P1], [R, T], [L, T], [L, P1]], 'I'], [[[L, P1], [R, P1]], 'I1'], [[[L, P1], [L, P2], [R, P2], [R, P1]], 'I2']];
    }
    /* centres of the symbols: dots are not drawn inside them */
    const hides = () => (s.parallel ? [[180, P1, 13], [180, P2, 13], [245, T, 16], [140, T, 16]] : [[130, SB, 13], [230, SB, 13], [245, T, 16], [140, T, 16]]);
    const GAP = 18, KV = 70;   /* dot spacing (px) and speed per ampere (px/s) */
    function drawFlow() {
      flow.replaceChildren();
      if (tc < 0) return;
      const c = calcRaw(), hs = hides();
      lanes().forEach(([pts, which]) => {
        const segs = []; let tot = 0;
        for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push([pts[i - 1], pts[i], tot, l]); tot += l; }
        const off = (travel * c[which] * KV) % GAP;
        for (let d = off; d < tot; d += GAP) {
          const sg = segs.find(q => d >= q[2] && d < q[2] + q[3]); if (!sg) continue;
          const f = (d - sg[2]) / sg[3], x = sg[0][0] + (sg[1][0] - sg[0][0]) * f, y = sg[0][1] + (sg[1][1] - sg[0][1]) * f;
          if (hs.some(h => Math.abs(x - h[0]) < h[2] && Math.abs(y - h[1]) < 8)) continue;
          circle(flow, x, y, 2.4, { fill: C.I, opacity: 0.85 });
        }
      });
    }
    /* two ammeter dials, 0–2 A: the main current I and the current I₁ through lamp 1 */
    function dial(cx, cy, val, name, reading) {
      const r = 22, FS = 2, ang = v => Math.PI * (1 - Math.max(0, Math.min(1.04, v / FS)));
      const arc = []; for (let i = 0; i <= 20; i++) { const a = Math.PI * (1 - i / 20); arc.push([cx + r * Math.cos(a), cy - r * Math.sin(a)]); }
      el(dials, 'path', { d: 'M' + arc.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z', fill: '#fff', stroke: C.ax, 'stroke-width': 1.3 });
      [0, 0.5, 1, 1.5, 2].forEach(v => { const a = ang(v); line(dials, cx + (r - 5) * Math.cos(a), cy - (r - 5) * Math.sin(a), cx + r * Math.cos(a), cy - r * Math.sin(a), C.ax, { w: 1 }); });
      label(dials, cx - r + 3, cy + 7, '0', { size: 8, weight: 400, colour: C.muted, cls: 'tick' });
      label(dials, cx + r - 3, cy + 7, '2', { size: 8, weight: 400, colour: C.muted, cls: 'tick' });
      el(dials, 'text', { x: cx, y: cy - 7, 'text-anchor': 'middle', 'dominant-baseline': 'middle', 'font-size': 9, 'font-weight': 700, fill: C.ink }, 'A');
      const a = ang(val);
      line(dials, cx, cy, cx + (r - 3) * Math.cos(a), cy - (r - 3) * Math.sin(a), C.I, { w: 1.8 });
      circle(dials, cx, cy, 2.2, { fill: C.ink });
      sym(dials, cx + r + 4, cy - 6, name, C.I, { size: 11, anchor: 'start' });
      label(dials, cx, cy + 18, reading, { size: 9.5, weight: 600, colour: C.ink, cls: 'tick' });
    }
    function drawDials() {
      dials.replaceChildren();
      const c = calc();
      dial(32, 262, nI, 'I', fmt(c.I, 3) + ' A');
      dial(100, 262, nI1, 'I₁', fmt(c.I1, 3) + ' A');
    }
    /* a bracket under a lamp with the voltage across it */
    function bracket(g, x, y, txt) {
      line(g, x - 24, y, x + 24, y, C.ax, { w: 1.2 });
      line(g, x - 24, y - 5, x - 24, y + 1, C.ax, { w: 1.2 }); line(g, x + 24, y - 5, x + 24, y + 1, C.ax, { w: 1.2 });
      label(g, x, y + 12, txt, { size: 10.5, colour: C.ax });
    }
    function drawCircuit() {
      g0.replaceChildren();
      const c = calc(), b1 = Math.min(1, Math.sqrt(c.U1 * c.I1 / 6)), b2 = Math.min(1, Math.sqrt(c.U2 * c.I2 / 6));
      const bat = part(el(g0, 'g'), 'battery'), swg = part(el(g0, 'g'), 'switch');
      wire(g0, [[100, T], [L, T]]);
      cell(bat, 100, T, 180, T, { n: 2, text: 'ℰ = 6 V', size: 10 });
      line(g0, 180, T, 220, T, C.ink, { w: 2 });
      sw(swg, 220, T, 270, T, { closed: tc >= 0, text: 'K', italic: true });
      line(g0, 270, T, R, T, C.ink, { w: 2 });
      const l1 = part(el(g0, 'g'), 'lamp-1'), l2 = part(el(g0, 'g'), 'lamp-2');
      const v1 = part(el(g0, 'g'), 'voltage-1'), v2 = part(el(g0, 'g'), 'voltage-2');
      const mc = part(el(g0, 'g'), 'main-current'), bc = part(el(g0, 'g'), 'branch-current');
      if (!s.parallel) {
        wire(g0, [[L, T], [L, SB], [80, SB]]); wire(g0, [[280, SB], [R, SB], [R, T]]);
        lamp(l1, 80, SB, 180, SB, { glow: b1, glowPart: 'glow', text: 'L₁' });
        lamp(l2, 180, SB, 280, SB, { glow: b2, glowPart: 'glow', text: 'L₂' });
        bracket(v1, 130, SB + 40, 'U₁ = ' + fmt(c.U1, 3) + ' V');
        bracket(v2, 230, SB + 40, 'U₂ = ' + fmt(c.U2, 3) + ' V');
        current(mc, L, 70, L, 92, { label: 'I', side: -1 });
        current(bc, 52, SB, 72, SB, { label: 'I₁', side: 1, dist: 13 });
        current(g0, R, 100, R, 80, {});
      } else {
        wire(g0, [[L, T], [L, P2], [130, P2]]); wire(g0, [[230, P2], [R, P2], [R, T]]);
        wire(g0, [[L, P1], [130, P1]]); wire(g0, [[230, P1], [R, P1]]);
        lamp(l1, 130, P1, 230, P1, { glow: b1, glowPart: 'glow', text: 'L₁' });
        lamp(l2, 130, P2, 230, P2, { glow: b2, glowPart: 'glow', text: 'L₂' });
        dot(g0, L, P1); dot(g0, R, P1);
        bracket(v1, 180, P1 + 42, 'U₁ = ' + fmt(c.U1, 3) + ' V');
        bracket(v2, 180, P2 + 42, 'U₂ = ' + fmt(c.U2, 3) + ' V');
        current(mc, L, 60, L, 82, { label: 'I', side: -1 });
        current(bc, 82, P1, 102, P1, { label: 'I₁', side: 1, dist: 13 });
        current(g0, 82, P2, 102, P2, { label: 'I₂', side: 1, dist: 13 });
        current(g0, R, 82, R, 60, {});
      }
      const tr = part(el(g0, 'g'), 'total-resistance');
      rect(tr, 252, 250, 98, 34, { fill: '#fff', stroke: C.ax, r: 8 });
      label(tr, 301, 260, s.parallel ? 'in parallel' : 'in series', { size: 9.5, weight: 400, colour: C.muted });
      label(tr, 301, 274, 'R = ' + fmt(c.Rt, 3) + ' Ω', { size: 11, weight: 700 });
      ro.set('R', fmt(c.Rt, 3) + ' Ω'); ro.set('I', fmt(c.I, 3) + ' A');
      ro.set('L1', fmt(c.I1, 3) + ' A, ' + fmt(c.U1, 3) + ' V, ' + fmt(c.U1 * c.I1, 2) + ' W');
      ro.set('L2', fmt(c.I2, 3) + ' A, ' + fmt(c.U2, 3) + ' V, ' + fmt(c.U2 * c.I2, 2) + ' W');
      nt.set(s.parallel
        ? 'Parallel: each lamp has the whole 6 V. The currents add up (I = I₁ + I₂) and 1/R = 1/R₁ + 1/R₂, so R is smaller than either lamp\u2019s.'
        : 'Series: the same current flows through both lamps. The voltages add up (U₁ + U₂ = 6 V) and R = R₁ + R₂. The lamp with the larger R has the larger share of U and glows more.');
    }
    toggle(st.panel, { label: 'In parallel', value: s.parallel, onChange: on => { s.parallel = on; draw(); } });
    slider(st.panel, { label: 'Lamp 1: R₁', min: 2, max: 30, step: 1, value: s.R1, unit: 'Ω', onInput: v => { s.R1 = v; draw(); } });
    slider(st.panel, { label: 'Lamp 2: R₂', min: 2, max: 30, step: 1, value: s.R2, unit: 'Ω', onInput: v => { s.R2 = v; draw(); } });
    const ro = readout(st.panel, [{ key: 'R', label: 'Total R' }, { key: 'I', label: 'Main current I', colour: C.I }, { key: 'L1', label: 'Lamp 1: I₁, U₁, P₁' }, { key: 'L2', label: 'Lamp 2: I₂, U₂, P₂' }]);
    const nt = note(st.panel, '');
    /* needles: a damped swing to the reading (when nothing plays they jump there) */
    function draw() { drawCircuit(); if (!run.running) { const c = calc(); nI = c.I; nI1 = c.I1; wI = wI1 = 0; } drawFlow(); drawDials(); }
    function settle() { const c = calc(); nI = c.I; nI1 = c.I1; wI = wI1 = 0; drawDials(); }
    const swing = (n, w, target, dt) => { const acc = -60 * (n - target) - 7 * w; w += acc * dt; return [n + w * dt, w]; };
    const run = loop(st, dt => {
      tc += dt; travel += dt;
      const c = calc();
      [nI, wI] = swing(nI, wI, c.I, dt); [nI1, wI1] = swing(nI1, wI1, c.I1, dt);
      if (tc >= 0 && tc - dt < 0) drawCircuit();
      drawFlow(); drawDials();
    });
    run.button(st.panel);
    draw();
    void sym;
    return { destroy() { run.pause(); } };
  }
};
