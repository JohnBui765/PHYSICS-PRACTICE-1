/* Demonstration 12: Pendulum. Energy swaps between kinetic Wđ (fastest at the lowest point) and potential
   Wt (largest at the ends). With air resistance the mechanical energy falls and thermal energy Q grows. */
import { C, ATLAS, el, layer, part, label, line, rect, circle, arrow, path, slider, toggle, readout, note, loop, rest, fmt } from './kit.js';

const G = 9.8, L = 1.5, PX = 92, PIV = [128, 26], DAMP = 0.05;
const BX = 262, BW = 18, BGAP = 26, BTOP = 52, BH = 160;

export const demo = {
  id: 'd12', name: 'Pendulum', vi: 'Con lắc đơn', zone: 'energy', h: 260,
  parts: [
    { id: 'bob', en: 'the bob (mass m)' },
    { id: 'string', en: 'the string (length l)' },
    { id: 'release-angle', en: 'release angle α₀' },
    { id: 'lowest-point', en: 'lowest point (reference level)' },
    { id: 'velocity', en: 'velocity' },
    { id: 'ke-bar', en: 'kinetic energy' },
    { id: 'pe-bar', en: 'gravitational potential energy' },
    { id: 'equilibrium-position', en: 'equilibrium position (the string hangs straight down)' }
  ],
  mount(st) {
    const s = Object.assign({ a0: 40, m: 0.5, air: false }, st.setup);
    let th, w, E0, Emech;
    const pe = t => s.m * G * L * (1 - Math.cos(t));
    const reset = () => { th = s.a0 * Math.PI / 180; w = 0; E0 = pe(th); Emech = E0; };
    reset();
    if (st.mode === 'practice') { th = th * 0.45; w = -Math.sqrt(2 * (E0 - pe(th)) / (s.m * L * L)); }

    const bg = layer(st.svg), fg = layer(st.svg), bars = layer(st.svg);
    rect(bg, PIV[0] - 40, PIV[1] - 8, 80, 8, { fill: '#d9d5d0' });
    line(bg, PIV[0] - 40, PIV[1], PIV[0] + 40, PIV[1], C.ax, { w: 1.5 });
    label(bg, BX + BGAP + BW / 2, 26, 'Energy (J)', { size: 10, colour: C.ax });
    const pos = t => [PIV[0] + L * PX * Math.sin(t), PIV[1] + L * PX * Math.cos(t)];

    function draw() {
      fg.replaceChildren(); bars.replaceChildren();
      const a0 = s.a0 * Math.PI / 180, [rx, ry] = pos(a0), [lx, ly] = pos(0), [x, y] = pos(th);
      /* release position (dashed) and the angle α₀ */
      const rg = part(el(fg, 'g'), 'release-angle');
      line(rg, PIV[0], PIV[1], rx, ry, C.ax, { dash: '4 4', w: 1 });
      circle(rg, rx, ry, 10, { stroke: C.m, w: 1, fill: 'none' });
      line(part(el(fg, 'g'), 'equilibrium-position'), PIV[0], PIV[1], lx, ly + 14, C.ax, { dash: '2 4', w: 1.2, opacity: 0.7 });
      const arc = [];
      for (let i = 0; i <= 14; i++) { const t = a0 * i / 14; arc.push([PIV[0] + 34 * Math.sin(t), PIV[1] + 34 * Math.cos(t)]); }
      path(rg, arc, C.ax, { w: 1.5 });
      label(rg, PIV[0] + 46 * Math.sin(a0 / 2), PIV[1] + 46 * Math.cos(a0 / 2), 'α₀', { size: 12, italic: true, colour: C.ax });
      /* lowest point and its height above it */
      const lp = part(el(fg, 'g'), 'lowest-point');
      line(lp, lx - 50, ly + 11, lx + 50, ly + 11, C.ax, { dash: '4 3', w: 1 });
      label(lp, lx - 52, ly + 11, 'h = 0', { size: 10, anchor: 'end', colour: C.ax });
      if (y < ly - 4) { line(fg, x, y + 10, x, ly + 11, C.s, { w: 1.2, dash: '3 3' }); label(fg, x + (th > 0 ? 6 : -6), (y + ly) / 2 + 6, 'h', { size: 11, italic: true, colour: C.s, anchor: th > 0 ? 'start' : 'end' }); }
      /* string, bob, velocity (tangent to the circle) */
      line(fg, PIV[0], PIV[1], x, y, C.ax, { w: 1.6, part: 'string' });
      label(fg, (PIV[0] + x) / 2 + (th >= 0 ? -8 : 8), (PIV[1] + y) / 2, 'l', { size: 11, italic: true, colour: C.ax });
      const b = part(el(fg, 'g'), 'bob');
      circle(b, x, y, 10, { fill: ATLAS[3], stroke: C.m, w: 2 });
      const v = L * w, k = 12;
      arrow(fg, x, y, x + v * k * Math.cos(th), y - v * k * Math.sin(th), C.v, { part: 'velocity', label: 'v', side: v > 0 ? 1 : -1 });
      /* bars */
      const ke = Math.max(0, Emech - pe(th)), p = pe(th), Q = E0 - Emech, sc = BH / E0;
      const bar = (i, val, fill, op, pid, sy) => {
        const g = part(el(bars, 'g'), pid), x0 = BX + i * BGAP;
        rect(g, x0, BTOP, BW, BH, { stroke: C.hair, w: 1, fill: '#fff' });
        rect(g, x0, BTOP + BH - val * sc, BW, val * sc, { fill, opacity: op });
        label(g, x0 + BW / 2, BTOP + BH + 12, sy, { size: 11, italic: true, colour: fill });
      };
      bar(0, ke, C.E, 1, 'ke-bar', 'Wđ');
      bar(1, p, C.E, 0.5, 'pe-bar', 'Wt');
      if (s.air || Q > 1e-6) bar(2, Q, C.Q, 0.8, null, 'Q');
      ro.set('v', fmt(Math.abs(v), 3) + ' m/s'); ro.set('ke', fmt(ke, 3) + ' J'); ro.set('pe', fmt(p, 3) + ' J');
      ro.set('eff', fmt(100 * Emech / E0, 3) + ' %');
    }

    slider(st.panel, { label: 'Release angle α₀', min: 10, max: 70, step: 5, value: s.a0, unit: '°', colour: C.ax, onInput: v2 => { s.a0 = v2; reset(); draw(); } });
    toggle(st.panel, { label: 'Air resistance', value: s.air, onChange: on => { s.air = on; } });
    const ro = readout(st.panel, [{ key: 'v', label: 'Speed', colour: C.v }, { key: 'ke', label: 'Kinetic Wđ', colour: C.E }, { key: 'pe', label: 'Potential Wt', colour: C.E }, { key: 'eff', label: 'Mechanical energy left', colour: C.ax }]);
    note(st.panel, 'm = 0.5 kg, l = 1.5 m. Wđ is greatest at the lowest point, Wt at the ends. With air resistance, the mechanical energy left (like an efficiency) falls.');

    /* with air resistance the swing dies away: once almost still, it is released again */
    const wait = rest(st, 1.2);
    const run = loop(st, dt => {
      for (let i = 0; i < 10; i++) {
        const d = dt / 10;
        w += -(G / L) * Math.sin(th) * d - (s.air ? DAMP * w * d : 0);
        th += w * d;
        if (s.air) Emech -= DAMP * s.m * L * L * w * w * d;
        /* keep Wđ + Wt exactly equal to the mechanical energy */
        const ke = Emech - pe(th);
        if (ke > 0) w = Math.sign(w || 1) * Math.sqrt(2 * ke / (s.m * L * L));
      }
      if (s.air && Emech < 0.03 * E0 && wait(dt)) reset();
      draw();
    });
    run.button(st.panel, [{ label: 'Reset', onClick: () => { run.pause(); reset(); draw(); } }]);
    draw();
    return { destroy() { run.pause(); } };
  }
};
