/* Demonstration 6: Projectile motion. A ball launched at speed v₀ and angle α from a height h. Dots mark
   its position every 0.2 s. The horizontal velocity vx stays the same (no air resistance); the vertical
   velocity vy changes by g every second. Angle 0 is a horizontal throw (ném ngang). */
import { C, ATLAS, GROUND, el, layer, part, label, sym, line, rect, circle, path, arrow, slider, readout, note, loop, rest, fmt } from './kit.js';

const G = 9.8, GY = 210, X0 = 30, KV = 1.7, DT = 0.2;

export const demo = {
  id: 'd06', name: 'Projectile', vi: 'Chuyển động ném', zone: 'kinematics', h: 236,
  parts: [
    { id: 'path', en: 'path (trajectory) with positions every 0.2 s' },
    { id: 'ball', en: 'the ball' },
    { id: 'vx', en: 'horizontal velocity vx' },
    { id: 'vy', en: 'vertical velocity vy' },
    { id: 'initial-velocity', en: 'initial velocity v₀' },
    { id: 'launch-angle', en: 'launch angle α' },
    { id: 'max-height', en: 'maximum height H' },
    { id: 'range', en: 'range L' },
    { id: 'launcher', en: 'the launcher' },
    { id: 'landing-point', en: 'where the ball lands' }
  ],
  mount(st) {
    const s = Object.assign({ v: 16, ang: 45, h: 0 }, st.setup);
    const stat = layer(st.svg), dyn = layer(st.svg);
    let tb = 0, T = 0, K = 6;
    const P = (x, h) => [X0 + x * K, GY - h * K];
    const calc = () => {
      const a = s.ang * Math.PI / 180, vx = s.v * Math.cos(a), vy = s.v * Math.sin(a);
      T = (vy + Math.sqrt(vy * vy + 2 * G * s.h)) / G;
      return { vx, vy, T, L: vx * T, H: s.h + vy * vy / (2 * G), ta: vy / G };
    };
    let q = calc();
    tb = 0.3 * T;
    const pos = tt => [q.vx * tt, s.h + q.vy * tt - 0.5 * G * tt * tt];

    function drawStatic() {
      stat.replaceChildren();
      q = calc();
      const fit = Math.min(310 / Math.max(q.L, 1), 160 / Math.max(q.H, 1));
      K = [14, 12, 10, 8, 7, 6, 5, 4.5, 4].find(k => k <= fit) || 4;
      rect(stat, 0, GY, 360, 30, { fill: GROUND });
      line(stat, 0, GY, 360, GY, C.ax, { w: 1.2 });
      if (s.h > 0) rect(stat, -2, GY - s.h * K, X0 + 2, s.h * K, { fill: GROUND, stroke: '#a99d87', w: 1 });
      for (let m = K >= 8 ? 5 : 10; X0 + m * K < 340; m += K >= 8 ? 5 : 10) { line(stat, X0 + m * K, GY, X0 + m * K, GY + 4, C.ax, { w: 1 }); label(stat, X0 + m * K, GY + 21, m + ' m', { size: 9, weight: 400, colour: C.muted, cls: 'tick' }); }
      const [lx, ly] = P(0, s.h), a = s.ang * Math.PI / 180;
      /* the path and dots */
      const pg = part(el(stat, 'g'), 'path'), pts = [];
      for (let i = 0; i <= 60; i++) pts.push(P(...pos(q.T * i / 60)));
      path(pg, pts, C.s, { w: 1.6, dash: '5 3' });
      for (let k = 0; k * DT <= q.T + 1e-9; k++) {
        const [x, y] = P(...pos(k * DT));
        circle(pg, x, y, 2.6, { fill: C.s });
        if (k % 2 === 0 && k > 0) {   /* components every 0.4 s, thin */
          const vy = q.vy - G * k * DT;
          arrow(stat, x, y, x + q.vx * KV, y, C.v, { w: 1.2 });
          arrow(stat, x, y, x, y - vy * KV, C.v, { w: 1.2 });
        }
      }
      /* the launcher */
      const ca = Math.cos(a), sa = Math.sin(a), bw = 7;
      path(part(el(stat, 'g'), 'launcher'), [[lx - sa * bw, ly - ca * bw], [lx + ca * 22 - sa * bw, ly - sa * 22 - ca * bw], [lx + ca * 22 + sa * bw * 0.3, ly - sa * 22 + ca * bw * 0.3], [lx + sa * bw * 0.3, ly + ca * bw * 0.3]], C.ax, { fill: '#b8c2c9', stroke: true, close: true, w: 1 });
      /* angle and initial velocity */
      const ag = part(el(stat, 'g'), 'launch-angle');
      line(ag, lx, ly, lx + 46, ly, C.ax, { w: 1, dash: '3 3' });
      const arc = []; for (let i = 0; i <= 12; i++) { const t = a * i / 12; arc.push([lx + 30 * Math.cos(t), ly - 30 * Math.sin(t)]); }
      path(ag, arc.length > 1 && s.ang > 0 ? arc : [[lx + 30, ly], [lx + 30, ly - 1]], C.ax, { w: 1.4 });
      sym(ag, lx + 40 * Math.cos(a / 2) + 2, ly - 40 * Math.sin(a / 2) + (s.ang < 12 ? 6 : 0), 'α', C.ax);
      arrow(stat, lx, ly, lx + ca * s.v * 3, ly - sa * s.v * 3, C.v, { w: 2.6, part: 'initial-velocity', label: 'v₀', side: -1, labelAt: 0.8 });
      /* maximum height and range */
      const [axp, ayp] = P(q.vx * q.ta, q.H);
      const hg = part(el(stat, 'g'), 'max-height');
      line(hg, axp, GY, axp, ayp, C.ax, { w: 1.2, dash: '4 3' });
      line(hg, axp - 6, ayp, axp + 6, ayp, C.ax, { w: 1.4 });
      sym(hg, axp + 9, (GY + ayp) / 2, 'H', C.ax);
      rect(hg, axp - 6, ayp, 12, GY - ayp, { fill: 'transparent' });
      const rg = part(el(stat, 'g'), 'range'), xe = X0 + q.L * K;
      line(rg, X0, GY + 10, xe, GY + 10, C.ax, { w: 1.4 });
      line(rg, X0, GY + 5, X0, GY + 15, C.ax, { w: 1.4 }); line(rg, xe, GY + 5, xe, GY + 15, C.ax, { w: 1.4 });
      sym(rg, (X0 + xe) / 2, GY + 10, 'L', C.ax);
      const lg = part(el(stat, 'g'), 'landing-point');
      circle(lg, xe, GY, 5, { stroke: C.s, w: 1.6, fill: 'none' });
      line(lg, xe - 8, GY, xe + 8, GY, C.s, { w: 1.6 });
      ro.set('L', fmt(q.L, 3) + ' m'); ro.set('H', fmt(q.H, 3) + ' m'); ro.set('T', fmt(q.T, 3) + ' s');
    }
    function draw() {
      dyn.replaceChildren();
      const t = Math.min(tb, q.T), [x, y] = P(...pos(t)), vy = q.vy - G * t;
      /* strobe: a faint image of the ball every 0.2 s so far, with its vx: equal steps across, growing steps down */
      const sg = el(dyn, 'g', { opacity: 0.4 });
      for (let k = 0; k * DT < t - 0.04; k++) {
        const [gx, gy] = P(...pos(k * DT));
        circle(sg, gx, gy, 6, { fill: ATLAS[3], stroke: C.m, w: 0.8 });
        line(sg, gx, gy, gx, GY, C.s, { w: 0.8, dash: '1 3' });
      }
      circle(part(el(dyn, 'g'), 'ball'), x, y, 6, { fill: ATLAS[3], stroke: C.m, w: 1.2 });
      arrow(dyn, x, y, x + q.vx * KV * 1.6, y, C.v, { w: 2.4, part: 'vx', label: 'vx', side: 1, labelAt: 0.85 });
      arrow(dyn, x, y, x, y - vy * KV * 1.6, C.v, { w: 2.4, part: 'vy', label: 'vy', side: vy >= 0 ? -1 : 1, labelAt: 0.7 });
      ro.set('vx', fmt(q.vx, 3) + ' m/s'); ro.set('vy', fmt(vy, 3) + ' m/s');
    }

    const re = () => { run.pause(); drawStatic(); tb = 0.3 * q.T; draw(); };
    slider(st.panel, { label: 'Launch speed v₀', min: 5, max: 20, step: 0.5, value: s.v, unit: 'm/s', colour: C.v, onInput: v => { s.v = v; re(); } });
    slider(st.panel, { label: 'Launch angle α', min: 0, max: 80, step: 1, value: s.ang, unit: '°', onInput: v => { s.ang = v; re(); } });
    slider(st.panel, { label: 'Launch height h', min: 0, max: 15, step: 1, value: s.h, unit: 'm', colour: C.s, onInput: v => { s.h = v; re(); } });
    const ro = readout(st.panel, [{ key: 'L', label: 'Range L' }, { key: 'H', label: 'Max height H' }, { key: 'T', label: 'Time of flight' },
      { key: 'vx', label: 'vx', colour: C.v }, { key: 'vy', label: 'vy (up +)', colour: C.v }]);
    note(st.panel, 'No air resistance. vx = v₀cos α never changes; vy = v₀sin α − gt falls by 9.8 m/s every second. At the top vy = 0.');
    /* at the end: stop (Reduce Motion, or no autoplay), or rest a moment and throw again */
    const wait = rest(st, 1.6);
    const run = loop(st, dt => {
      if (tb >= q.T) { if (!st.autoplay) run.pause(); else if (wait(dt)) { tb = 0; draw(); } return; }
      tb += dt; if (tb >= q.T) { tb = q.T; if (!st.autoplay) run.pause(); } draw();
    });
    run.button(st.panel);
    const play0 = run.play; run.play = () => { if (tb >= q.T) tb = 0; play0(); };
    drawStatic(); tb = 0.3 * q.T; draw();
    return { destroy() { run.pause(); } };
  }
};
