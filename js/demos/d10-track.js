/* Demonstration 10: Track. A ball rolls on a valley-and-hill track. The bars show kinetic energy Wđ,
   potential energy Wt and thermal energy Q (made by friction); their sum, the total, never changes. */
import { C, GROUND, el, layer, part, label, line, rect, circle, arrow, path, slider, toggle, readout, note, loop, rest, fmt } from './kit.js';

const G = 9.8, MU = 0.04;
const KEYS = [[0, 4], [3, 0.3], [5.5, 2.4], [7.5, 0.8], [10, 4]];   /* (x m, h m), joined by cosine curves */
const X0 = 14, PXX = 23, BASE = 222, PXH = 34;                       /* picture scale */
const BX = 254, BW = 18, BGAP = 23, BTOP = 52, BH = 150;              /* energy bars */

function h(x) {
  x = Math.max(0, Math.min(10, x));
  for (let i = 0; i < KEYS.length - 1; i++) {
    const [xa, ha] = KEYS[i], [xb, hb] = KEYS[i + 1];
    if (x <= xb) { const u = (x - xa) / (xb - xa); return ha + (hb - ha) * (1 - Math.cos(Math.PI * u)) / 2; }
  }
  return 4;
}
const slope = x => (h(x + 0.001) - h(x - 0.001)) / 0.002;
const sx = x => X0 + x * PXX, sy = y => BASE - y * PXH;
/* where the first slope has height hh (0.3 < hh ≤ 4) */
const startX = hh => 3 * Math.acos(1 - 2 * (4 - hh) / 3.7) / Math.PI;

export const demo = {
  id: 'd10', name: 'Track', vi: 'Viên bi trên máng', zone: 'energy', h: 260,
  parts: [
    { id: 'ball', en: 'the ball (mass m)' },
    { id: 'height', en: 'height above the reference level' },
    { id: 'velocity', en: 'velocity' },
    { id: 'ke-bar', en: 'kinetic energy' },
    { id: 'pe-bar', en: 'gravitational potential energy' },
    { id: 'thermal-bar', en: 'thermal energy from friction' },
    { id: 'total', en: 'total energy' },
    { id: 'mechanical', en: 'mechanical energy (Wđ + Wt)' },
    { id: 'efficiency', en: 'efficiency H (useful share of the energy)' }
  ],
  mount(st) {
    const s = Object.assign({ m: 1, h0: 3.6, friction: false }, st.setup);
    let x, dir, E0, Q;
    const reset = () => { x = startX(s.h0); dir = 1; E0 = s.m * G * h(x); Q = 0; };
    reset();
    if (st.mode === 'practice') x = 1.9;

    const bg = layer(st.svg), fg = layer(st.svg), bars = layer(st.svg);
    /* track, ground and the reference level h = 0 */
    const pts = [];
    for (let xx = 0; xx <= 10.001; xx += 0.1) pts.push([sx(xx), sy(h(xx))]);
    path(bg, pts.concat([[sx(10), BASE + 30], [sx(0), BASE + 30]]), C.ax, { fill: GROUND, close: true });
    path(bg, pts, '#a99d87', { w: 2.5 });
    line(bg, 4, BASE, 250, BASE, C.ax, { w: 1, dash: '4 3' });
    label(bg, 30, BASE + 12, 'h = 0', { size: 10, colour: C.ax });
    label(bg, BX + 1.5 * BGAP + BW / 2, 26, 'Energy (J)', { size: 10, colour: C.ax });

    const mech = () => Math.max(0, E0 - Q);
    const speed = () => Math.sqrt(Math.max(0, 2 * (mech() - s.m * G * h(x)) / s.m));

    function draw() {
      fg.replaceChildren(); bars.replaceChildren();
      const bx = sx(x), byT = sy(h(x)), sl = slope(x), ang = Math.atan(sl * PXH / PXX);
      const nx = -Math.sin(ang), ny = -Math.cos(ang), r = 9;
      const cx = bx + nx * r, cy = byT + ny * r;
      /* height marker */
      const hg = part(el(fg, 'g'), 'height');
      line(hg, cx, cy, cx, BASE, C.s, { dash: '4 3', w: 1.5 });
      const left = dir > 0 ? x > 1.2 : x > 8.6;
      label(hg, cx + (left ? -6 : 6), (cy + BASE) / 2 + 4, 'h = ' + fmt(h(x), 2) + ' m', { size: 10, colour: C.s, anchor: left ? 'end' : 'start' });
      /* ball */
      const b = part(el(fg, 'g'), 'ball');
      circle(b, cx, cy, r, { fill: '#f7c98b', stroke: C.m, w: 2 });
      /* velocity along the track */
      const v = speed(), L = Math.min(60, v * 7), ux = Math.cos(ang) * dir, uy = -Math.sin(ang) * dir;
      arrow(fg, cx, cy, cx + ux * L, cy + uy * L, C.v, { part: 'velocity', label: 'v', side: -dir });
      /* bars */
      const ke = 0.5 * s.m * v * v, pe = s.m * G * h(x), k = BH / E0;
      const bar = (i, val, fill, pid, sym, op) => {
        const g = part(el(bars, 'g'), pid), x0 = BX + i * BGAP;
        rect(g, x0, BTOP, BW, BH, { stroke: C.hair, w: 1, fill: '#fff' });
        rect(g, x0, BTOP + BH - val * k, BW, val * k, { fill, opacity: op });
        label(g, x0 + BW / 2, BTOP + BH + 12, sym, { size: 11, colour: fill === C.Q ? C.Q : C.E, italic: true });
      };
      bar(0, ke, C.E, 'ke-bar', 'Wđ', 1);
      bar(1, pe, C.E, 'pe-bar', 'Wt', 0.5);
      bar(2, Q, C.Q, 'thermal-bar', 'Q', 0.8);
      /* the total: the three stacked, always the same height */
      const tg = part(el(bars, 'g'), 'total'), x3 = BX + 3 * BGAP;
      let y = BTOP + BH;
      [[ke, C.E, 1], [pe, C.E, 0.5], [Q, C.Q, 0.8]].forEach(([val, c, op]) => { rect(tg, x3, y - val * k, BW, val * k, { fill: c, opacity: op }); y -= val * k; });
      rect(tg, x3, BTOP, BW, BH, { stroke: C.ax, w: 1.2 });
      label(tg, x3 + BW / 2, BTOP + BH + 12, 'W', { size: 11, colour: C.ax, italic: true });
      label(tg, x3 + BW / 2, BTOP - 9, fmt(E0, 3), { size: 10, colour: C.ax });
      /* mechanical energy: a bracket beside the total, over the Wđ and Wt parts */
      const mg = part(el(bars, 'g'), 'mechanical'), mx = x3 + BW + 5, my = BTOP + BH - (ke + pe) * k;
      rect(mg, mx - 3, my, 12, (ke + pe) * k, { fill: 'transparent' });
      path(mg, [[mx - 2, my + 1], [mx + 1, my + 1], [mx + 1, BTOP + BH - 1], [mx - 2, BTOP + BH - 1]], C.E, { w: 1.5 });
      label(mg, mx + 6, (my + BTOP + BH) / 2, 'Wđ + Wt', { size: 9, colour: C.E }).setAttribute('transform', `rotate(-90 ${(mx + 6).toFixed(1)} ${((my + BTOP + BH) / 2).toFixed(1)})`);
      /* efficiency: the share of the starting energy that is still mechanical (useful) */
      const eg = part(el(bars, 'g'), 'efficiency');
      rect(eg, 14, 12, 92, 24, { fill: '#fff', stroke: C.E, w: 1.5, r: 12 });
      label(eg, 60, 24, 'H = ' + fmt(100 * mech() / E0, 3) + ' %', { size: 11, colour: C.E });
      ro.set('ke', fmt(ke, 3) + ' J'); ro.set('pe', fmt(pe, 3) + ' J'); ro.set('q', fmt(Q, 3) + ' J'); ro.set('w', fmt(E0, 3) + ' J');
    }

    slider(st.panel, { label: 'Release height h₀', min: 1, max: 4, step: 0.1, value: s.h0, unit: 'm', colour: C.s, onInput: v => { s.h0 = v; reset(); draw(); } });
    slider(st.panel, { label: 'Mass m', min: 0.5, max: 4, step: 0.5, value: s.m, unit: 'kg', colour: C.m, onInput: v => { s.m = v; reset(); draw(); } });
    toggle(st.panel, { label: 'Friction', value: s.friction, onChange: on => { s.friction = on; } });
    const ro = readout(st.panel, [{ key: 'ke', label: 'Kinetic Wđ', colour: C.E }, { key: 'pe', label: 'Potential Wt', colour: C.E }, { key: 'q', label: 'Thermal Q', colour: C.Q }, { key: 'w', label: 'Total', colour: C.ax }]);
    note(st.panel, 'Without friction Wđ + Wt (the mechanical energy) stays the same. With friction some of it becomes thermal energy, but the total is still the same.');

    /* with friction the cart comes to rest at the bottom: after a moment it starts again from the top */
    const wait = rest(st, 1.4);
    let still = 0;
    function step(dt) {
      for (let i = 0; i < 8; i++) {
        const d = dt / 8, v = Math.max(0.05, speed());
        const nxp = x + dir * v * d / Math.sqrt(1 + slope(x) ** 2);
        if (nxp <= 0 || nxp >= 10 || s.m * G * h(nxp) > mech()) { dir = -dir; continue; }
        if (s.friction) Q += MU * s.m * G * Math.abs(nxp - x) * Math.sqrt(1 + slope(x) ** 2);
        x = nxp;
        if (E0 - Q < s.m * G * h(x)) Q = E0 - s.m * G * h(x);   /* came to rest: keep the sum exact */
      }
      still = s.friction && mech() - s.m * G * h(x) < 0.01 * E0 ? still + dt : 0;
      if (still > 0.8 && wait(dt)) { still = 0; reset(); }
      draw();
    }
    const run = loop(st, step);
    run.button(st.panel, [{ label: 'Reset', onClick: () => { run.pause(); reset(); draw(); } }]);
    draw();
    return { destroy() { run.pause(); } };
  }
};
