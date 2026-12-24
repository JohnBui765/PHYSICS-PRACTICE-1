/* Demonstration 13: Particles in a solid, a liquid and a gas. Solid: particles vibrate about fixed places.
   Liquid: close together, sliding past each other. Gas: far apart and fast. Warmer means faster particles,
   so the kinetic part of the internal energy U grows. */
import { C, el, layer, part, label, line, rect, circle, arrow, slider, readout, note, loop, fmt } from './kit.js';

const BOX = [[8, 96], [132, 96], [256, 96]], TOP = 44, BH = 120, R = 5;
const TMIN = 100, TMAX = 600;
function rng(seed) { let x = seed; return () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; }

export const demo = {
  id: 'd13', name: 'Particles in solids, liquids and gases', vi: 'Mô hình động học phân tử', zone: 'thermal', h: 260,
  parts: [
    { id: 'particle', en: 'a particle (molecule or atom)' },
    { id: 'solid', en: 'solid' },
    { id: 'liquid', en: 'liquid' },
    { id: 'gas', en: 'gas' },
    { id: 'spacing', en: 'distance between particles' },
    { id: 'thermometer', en: 'thermometer (temperature)' },
    { id: 'internal-energy', en: 'internal energy' },
    { id: 'kelvin-scale', en: 'Kelvin scale (above the thermometer)' },
    { id: 'celsius-scale', en: 'Celsius scale (below the thermometer)' }
  ],
  mount(st) {
    const s = Object.assign({ T: 300 }, st.setup);
    const rnd = rng(13);
    const bg = layer(st.svg), pl = layer(st.svg), fg = layer(st.svg);
    const names = [['solid', 'Solid'], ['liquid', 'Liquid'], ['gas', 'Gas']];
    BOX.forEach(([x, w], i) => {
      const g = part(el(bg, 'g'), names[i][0]);
      rect(g, x, TOP, w, BH, { fill: '#fff', stroke: C.ax, w: 1.5, r: 4 });
      label(g, x + w / 2, TOP - 12, names[i][1], { size: 12, colour: C.ax });
    });
    /* particles: solid on a grid, liquid packed in the lower part, gas spread out */
    const P = [];
    const add = (box, x, y, vx, vy) => { const c = circle(pl, x, y, R, { fill: C.m, opacity: 0.85 }); P.push({ box, x, y, x0: x, y0: y, vx, vy, ph: rnd() * 6.28, c }); };
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) add(0, BOX[0][0] + 16 + c * 16, TOP + 28 + r * 16, 0, 0);
    for (let i = 0; i < 22; i++) add(1, BOX[1][0] + 9 + (i % 7) * 13 + rnd() * 2, TOP + BH - 8 - Math.floor(i / 7) * 11 - rnd() * 2, rnd() - 0.5, rnd() - 0.5);
    for (let i = 0; i < 9; i++) add(2, BOX[2][0] + 12 + rnd() * (BOX[2][1] - 24), TOP + 12 + rnd() * (BH - 24), rnd() - 0.5, rnd() - 0.5);
    P.forEach(p => { const n = Math.hypot(p.vx, p.vy) || 1; p.vx /= n; p.vy /= n; });
    part(P[12].c, 'particle');
    /* spacing between two neighbours in the solid */
    const sp = part(el(bg, 'g'), 'spacing'), sy = TOP + BH + 12;
    line(sp, BOX[0][0] + 16, sy, BOX[0][0] + 32, sy, C.s, { w: 1.5 });
    line(sp, BOX[0][0] + 16, sy - 4, BOX[0][0] + 16, sy + 4, C.s, { w: 1.5 });
    line(sp, BOX[0][0] + 32, sy - 4, BOX[0][0] + 32, sy + 4, C.s, { w: 1.5 });
    label(sp, BOX[0][0] + 38, sy, 'd (small)', { size: 10, anchor: 'start', colour: C.s });
    label(bg, BOX[1][0] + 48, sy, 'close together', { size: 10, colour: C.muted });
    label(bg, BOX[2][0] + 48, sy, 'far apart', { size: 10, colour: C.muted });

    /* thermometer (lying down) and the internal-energy bar, under the boxes */
    const thermo = part(el(bg, 'g'), 'thermometer'), TX = 30, TY = 210, TL = 130;
    rect(thermo, TX, TY - 5, TL, 10, { fill: '#fff', stroke: C.ax, w: 1.2, r: 5 });
    circle(thermo, TX - 2, TY, 9, { fill: C.Q, stroke: C.ax, w: 1.2 });
    const merc = rect(thermo, TX, TY - 2.5, 10, 5, { fill: C.Q, r: 2 });
    const tLab = label(bg, TX + TL / 2, TY + 36, '', { size: 10, colour: C.Q });
    /* a double scale: kelvin above, Celsius below; the same marks, 273 apart */
    const tx = T => TX + 8 + (T - TMIN) / (TMAX - TMIN) * (TL - 10);
    const ks = part(el(bg, 'g'), 'kelvin-scale'), cs = part(el(bg, 'g'), 'celsius-scale');
    [173, 273, 373, 473, 573].forEach((T, i) => {
      line(ks, tx(T), TY - 5, tx(T), TY - 10, C.ax, { w: 1 });
      line(cs, tx(T), TY + 5, tx(T), TY + 10, C.ax, { w: 1 });
      if (i % 2) { label(ks, tx(T), TY - 17, T + ' K', { size: 9, weight: 500, colour: C.ax }); label(cs, tx(T), TY + 17, (T - 273) + ' °C', { size: 9, weight: 500, colour: C.ax }); }
    });
    /* internal energy bar: kinetic part (grows with T) + potential part */
    const ue = part(el(bg, 'g'), 'internal-energy'), UX = 200, UL = 140;
    rect(ue, UX, TY - 7, UL, 14, { fill: '#fff', stroke: C.ax, w: 1.2, r: 3 });
    const uk = rect(ue, UX, TY - 7, 10, 14, { fill: C.E });
    const up = rect(ue, UX, TY - 7, 10, 14, { fill: C.E, opacity: 0.45 });
    label(ue, UX + UL / 2, TY - 18, 'Internal energy U', { size: 10, colour: C.E });
    const uLab = label(bg, UX + UL / 2, TY + 18, 'kinetic + potential', { size: 10, colour: C.E });

    const f = () => Math.sqrt(s.T / 300);
    function drawStatic() {
      const u = (s.T - TMIN) / (TMAX - TMIN);
      merc.setAttribute('width', (8 + u * (TL - 10)).toFixed(1));
      tLab.textContent = 'T = ' + fmt(s.T, 3) + ' K';
      const kin = 20 + u * 80, pot = 30;
      uk.setAttribute('width', kin.toFixed(1)); up.setAttribute('x', (UX + kin).toFixed(1)); up.setAttribute('width', pot.toFixed(1));
      uLab.textContent = 'Wđ (kinetic) + Wt (potential)';
      ro.set('t', fmt(s.T - 273, 3) + ' °C'); ro.set('T', fmt(s.T, 3) + ' K');
    }
    function step(dt, t) {
      const k = f();
      P.forEach(p => {
        if (p.box === 0) { p.x = p.x0 + 1.6 * k * Math.sin(17 * t + p.ph); p.y = p.y0 + 1.6 * k * Math.cos(13 * t + p.ph * 1.7); }
        else {
          const sp2 = (p.box === 1 ? 14 : 70) * k, [bx, bw] = BOX[p.box], top = p.box === 1 ? TOP + 46 : TOP;
          p.x += p.vx * sp2 * dt; p.y += p.vy * sp2 * dt;
          if (p.box === 1) { p.vx += (rnd() - 0.5) * 0.6; p.vy += (rnd() - 0.5) * 0.6 + 0.08; const n = Math.hypot(p.vx, p.vy) || 1; p.vx /= n; p.vy /= n; }
          if (p.x < bx + R) { p.x = bx + R; p.vx = Math.abs(p.vx); } if (p.x > bx + bw - R) { p.x = bx + bw - R; p.vx = -Math.abs(p.vx); }
          if (p.y < top + R) { p.y = top + R; p.vy = Math.abs(p.vy); } if (p.y > TOP + BH - R) { p.y = TOP + BH - R; p.vy = -Math.abs(p.vy); }
        }
      });
      /* liquid particles can't overlap: push touching pairs apart */
      for (let i = 25; i < 47; i++) for (let j = i + 1; j < 47; j++) {
        const a = P[i], b = P[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d > 0 && d < 2 * R + 1) { const o = (2 * R + 1 - d) / 2 / d; a.x -= dx * o; a.y -= dy * o; b.x += dx * o; b.y += dy * o; }
      }
      P.forEach(p => { if (p.box === 1) { p.x = Math.max(BOX[1][0] + R, Math.min(BOX[1][0] + BOX[1][1] - R, p.x)); p.y = Math.min(TOP + BH - R, p.y); } p.c.setAttribute('cx', p.x.toFixed(1)); p.c.setAttribute('cy', p.y.toFixed(1)); });
    }

    slider(st.panel, { label: 'Temperature T', min: TMIN, max: TMAX, step: 10, value: s.T, unit: 'K', colour: C.Q, onInput: v => { s.T = v; drawStatic(); } });
    const ro = readout(st.panel, [{ key: 'T', label: 'Kelvin', colour: C.Q }, { key: 't', label: 'Celsius', colour: C.Q }]);
    note(st.panel, 'A model of the three states. Warmer: every particle moves faster, so the internal energy (kinetic + potential energy of all the particles) is larger. T = t + 273.');
    const run = loop(st, step);
    run.button(st.panel);
    if (!st.reduced) run.play();
    drawStatic();
    if (st.mode === 'practice') step(0, 0.4);
    return { destroy() { run.pause(); } };
  }
};
