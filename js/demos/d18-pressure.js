/* Demonstration 18: Molecules and pressure. Gas molecules (nitrogen, N₂) fly about and hit the walls; each
   hit pushes on the wall, and many hits make the pressure p = ⅓ μ m v² (μ molecules per m³). A hotter gas
   has faster molecules: their mean kinetic energy is Wđ = 3/2 kT. The walls are at temperature T, so a
   molecule may leave a wall with a new speed: the histogram builds up the spread of speeds. */
import { C, el, layer, part, label, line, rect, circle, arrow, graph, slider, readout, note, loop, fmt } from './kit.js';

const K = 1.38e-23, M = 4.65e-26, ND = 2.5e25, SC = 0.12, N = 40, RAD = 3.5;
const BX0 = 12, BX1 = 232, BY0 = 22, BY1 = 182, BIN = 80, VMAX = 1600;
function rng(seed) { let x = seed; return () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; }

export const demo = {
  id: 'd18', name: 'Molecules and pressure', vi: 'Áp suất chất khí theo mô hình động học', zone: 'gas', h: 290,
  parts: [
    { id: 'particle', en: 'a gas molecule' },
    { id: 'wall', en: 'the wall of the container' },
    { id: 'collision', en: 'a collision with the wall (force on the wall)' },
    { id: 'pressure', en: 'pressure' },
    { id: 'temperature', en: 'temperature (thermometer)' },
    { id: 'histogram', en: 'spread of molecular speeds (histogram)' },
    { id: 'mean-speed', en: 'mean speed of the molecules' },
    { id: 'rms-speed', en: 'root-mean-square (rms) speed' }
  ],
  mount(st) {
    const s = Object.assign({ T: 300 }, st.setup);
    const rnd = rng(18);
    const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.2832 * rnd());
    const sig = () => Math.sqrt(K * s.T / M);
    const P = [];
    const newV = p => { const g = sig(); p.vx = g * gauss(); p.vy = g * gauss(); p.vz = g * gauss(); };
    const bg = layer(st.svg), pl = layer(st.svg), fg = layer(st.svg), hg = layer(st.svg);
    rect(bg, BX0, BY0, BX1 - BX0, BY1 - BY0, { fill: '#fff' });
    line(bg, BX0, BY0, BX1, BY0, C.ax, { w: 2 }); line(bg, BX0, BY1, BX1, BY1, C.ax, { w: 2 }); line(bg, BX0, BY0, BX0, BY1, C.ax, { w: 2 });
    const wall = part(el(bg, 'g'), 'wall');
    line(wall, BX1, BY0 - 1, BX1, BY1 + 1, C.ax, { w: 5 });
    label(wall, BX1 - 6, BY1 - 10, 'wall', { size: 10, anchor: 'end', colour: C.ax });
    for (let i = 0; i < N; i++) {
      const p = { x: BX0 + 8 + rnd() * (BX1 - BX0 - 16), y: BY0 + 8 + rnd() * (BY1 - BY0 - 16) }; newV(p);
      p.c = circle(pl, p.x, p.y, RAD, { fill: C.m, opacity: 0.85 }); P.push(p);
    }
    part(P[0].c, 'particle');
    let bins, samples, hits, hitTimes, lastHit, since, clock;
    const speed = p => Math.hypot(p.vx, p.vy, p.vz);
    const sample = () => P.forEach(p => { const b = Math.floor(speed(p) / BIN); if (b < bins.length) bins[b]++; samples.push(speed(p)); });
    function resetStats() {
      bins = new Array(VMAX / BIN).fill(0); samples = []; hits = 0; hitTimes = []; lastHit = (BY0 + BY1) / 2; since = 0; clock = 0;
      sample();
      if (st.mode === 'practice') for (let r = 0; r < 14; r++) { P.forEach(newV); sample(); }
    }
    resetStats();

    function drawFg() {
      fg.replaceChildren();
      arrow(fg, BX1 + 3, lastHit, BX1 + 20, lastHit, C.F, { part: 'collision', label: 'F', side: -1, w: 2 });
      if (st.mode !== 'practice') label(fg, BX1 - 6, BY0 + 11, 'hits: ' + hits, { size: 10, anchor: 'end', colour: C.F });
      /* pressure gauge, 0–300 kPa */
      const p = ND * K * s.T / 1000, g = part(el(fg, 'g'), 'pressure'), gx = 300, gy = 58, r = 30;
      circle(g, gx, gy, r, { fill: '#fff', stroke: C.ax, w: 2 });
      for (let k = 0; k <= 6; k++) { const a = (-120 + 40 * k) * Math.PI / 180; line(g, gx + (r - 6) * Math.sin(a), gy - (r - 6) * Math.cos(a), gx + r * Math.sin(a), gy - r * Math.cos(a), C.ax, { w: 1 }); }
      const a = (-120 + 240 * Math.min(1, p / 300)) * Math.PI / 180;
      line(g, gx, gy, gx + (r - 8) * Math.sin(a), gy - (r - 8) * Math.cos(a), C.F, { w: 2.5 });
      circle(g, gx, gy, 3, { fill: C.ax });
      label(g, gx, gy + r + 12, 'p = ' + fmt(p, 3) + ' kPa', { size: 10, colour: C.F });
      /* thermometer */
      const tg = part(el(fg, 'g'), 'temperature'), tx = 262, tb = 172, tl = 56;
      rect(tg, tx - 5, tb - tl, 10, tl, { fill: '#fff', stroke: C.ax, w: 1.2, r: 5 });
      circle(tg, tx, tb + 4, 8, { fill: C.Q, stroke: C.ax, w: 1.2 });
      const hh = s.T / 800 * (tl - 6);
      rect(tg, tx - 2.5, tb - hh, 5, hh + 2, { fill: C.Q });
      label(tg, tx + 14, tb - tl / 2, 'T = ' + fmt(s.T, 3) + ' K', { size: 10, anchor: 'start', colour: C.Q });
      ro.set('w', fmt(1.5 * K * s.T, 3) + ' J'); ro.set('rms', fmt(Math.sqrt(3 * K * s.T / M), 3) + ' m/s'); ro.set('p', fmt(p, 3) + ' kPa');
      const rate = hitTimes.filter(t => t > clock - 3).length / Math.min(3, Math.max(clock, 0.5));
      ro.set('hits', clock > 0.5 ? fmt(rate, 2) + ' /s' : '—');
    }
    function drawHist() {
      hg.replaceChildren();
      const top = Math.max(...bins, 1);
      const gr = graph(hg, { x: 40, y: 210, w: 286, h: 52, xmin: 0, xmax: VMAX, ymin: 0, ymax: top * 1.15, xlabel: 'v (m/s)', ylabel: 'number', xticks: [0, 400, 800, 1200], yticks: [] });
      const hb = part(el(hg, 'g'), 'histogram');
      bins.forEach((n, i) => { if (n) rect(hb, gr.px(i * BIN) + 0.5, gr.py(n), gr.px(BIN) - gr.px(0) - 1, gr.py(0) - gr.py(n), { fill: C.v, opacity: 0.45 }); });
      const mean = samples.reduce((a, b) => a + b, 0) / samples.length, mg = part(el(hg, 'g'), 'mean-speed');
      line(mg, gr.px(mean), gr.py(0), gr.px(mean), gr.py(top * 1.1), C.v, { w: 2, dash: '4 3' });
      label(mg, gr.px(mean) + 4, gr.py(top * 1.1) + 2, 'mean ' + fmt(mean, 3) + ' m/s', { size: 10, anchor: 'start', colour: C.v });
      const rms = Math.sqrt(samples.reduce((a, b) => a + b * b, 0) / samples.length), rg = part(el(hg, 'g'), 'rms-speed');
      line(rg, gr.px(rms), gr.py(0), gr.px(rms), gr.py(top * 0.8), C.v, { w: 2 });
      label(rg, gr.px(rms) + 4, gr.py(top * 0.62), 'rms ' + fmt(rms, 3) + ' m/s', { size: 10, anchor: 'start', colour: C.v });
      ro.set('mean', fmt(mean, 3) + ' m/s');
    }
    function place() { P.forEach(p => { p.c.setAttribute('cx', p.x.toFixed(1)); p.c.setAttribute('cy', p.y.toFixed(1)); }); }

    slider(st.panel, { label: 'Temperature T', min: 100, max: 800, step: 50, value: s.T, unit: 'K', colour: C.Q, onInput: v => {
      const f = Math.sqrt(v / s.T); s.T = v; P.forEach(p => { p.vx *= f; p.vy *= f; p.vz *= f; }); resetStats(); drawFg(); drawHist();
    } });
    const ro = readout(st.panel, [{ key: 'w', label: 'Wđ = 3/2 kT', colour: C.E }, { key: 'rms', label: 'v (rms)', colour: C.v }, { key: 'mean', label: 'Mean speed', colour: C.v }, { key: 'p', label: 'Pressure p', colour: C.F }, { key: 'hits', label: 'Hits on the wall', colour: C.F }]);
    note(st.panel, 'Nitrogen with μ = 2.5 × 10²⁵ molecules per m³. Hotter: faster molecules hit the wall more often and harder, so p = ⅓ μ m v² rises. Wđ = 3/2 kT, k = 1.38 × 10⁻²³ J/K.');

    const run = loop(st, dt => {
      clock += dt; since += dt;
      P.forEach(p => {
        p.x += p.vx * SC * dt; p.y += p.vy * SC * dt;
        if (p.x > BX1 - RAD) { p.x = BX1 - RAD; hits++; hitTimes.push(clock); lastHit = p.y; newV(p); p.vx = -Math.abs(p.vx); }
        if (p.x < BX0 + RAD) { p.x = BX0 + RAD; newV(p); p.vx = Math.abs(p.vx); }
        if (p.y < BY0 + RAD) { p.y = BY0 + RAD; p.vy = Math.abs(p.vy); }
        if (p.y > BY1 - RAD) { p.y = BY1 - RAD; p.vy = -Math.abs(p.vy); }
      });
      if (hitTimes.length > 400) hitTimes.splice(0, 200);
      place(); drawFg();
      if (since > 0.25) { since = 0; sample(); drawHist(); }
    });
    run.button(st.panel, [{ label: 'Reset count', onClick: () => { resetStats(); drawFg(); drawHist(); } }]);
    place(); drawFg(); drawHist();
    if (!st.reduced) run.play();
    return { destroy() { run.pause(); } };
  }
};
