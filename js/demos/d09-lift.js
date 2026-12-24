/* Demonstration 9: Lift. A person stands on bathroom scales in a lift. The scales show the normal force N
   (the apparent weight), not the weight P = mg. Newton's second law, upward positive: N − mg = ma, so
   N = m(g + a). Speeding up going up or slowing down going down (a up): N > P. The other way: N < P. */
import { C, ATLAS, SKY, GROUND, el, layer, part, label, sym, line, rect, circle, path, arrow, slider, readout, note, loop, fmt } from './kit.js';

const G = 9.8, FL = 60, PXM = 20;                    /* a floor every 3 m = 60 px */
const CAR = { x: 62, y: 52, w: 116, h: 176 }, FX = 292, FY = 140;
const RIDE = [[1.5, 2, 'speeding up, going up'], [2.5, 0, 'steady speed, going up'], [1.5, -2, 'slowing down, going up'], [1.5, 0, 'at rest'],
  [1.5, -2, 'speeding up, going down'], [2.5, 0, 'steady speed, going down'], [1.5, 2, 'slowing down, going down'], [1.5, 0, 'at rest']];
const CYCLE = RIDE.reduce((t, r) => t + r[0], 0);
function phase(t) { let u = t % CYCLE; for (const r of RIDE) { if (u < r[0]) return r; u -= r[0]; } return RIDE[0]; }

export const demo = {
  id: 'd09', name: 'Lift', vi: 'Người trong thang máy', zone: 'forces', h: 262,
  parts: [
    { id: 'person', en: 'the person (mass m)' },
    { id: 'scale-reading', en: 'the reading on the scales' },
    { id: 'weight', en: 'weight P on the person' },
    { id: 'normal', en: 'normal force N from the scales' },
    { id: 'lift-acceleration', en: 'acceleration of the lift' },
    { id: 'lift-velocity', en: 'velocity of the lift' },
    { id: 'tension', en: 'tension T in the cable' },
    { id: 'scales', en: 'the bathroom scales' },
    { id: 'lift-car', en: 'the lift car' },
    { id: 'free-body-diagram', en: 'free-body diagram of the person' }
  ],
  mount(st) {
    const s = Object.assign({ m: 60 }, st.setup);
    let t = 0.8, v = 1.6, pos = 0, a = 2, manual = false, name = RIDE[0][2];
    const bg = layer(st.svg), shaft = layer(st.svg), fg = layer(st.svg);
    /* the shaft walls */
    rect(bg, 30, 0, 180, 262, { fill: GROUND });
    rect(bg, 44, 0, 152, 262, { fill: '#ece9e4' });
    line(bg, CAR.x + CAR.w / 2, 0, CAR.x + CAR.w / 2, CAR.y, C.ax, { w: 1.5 });
    label(bg, FX, 18, 'Forces on the person', { size: 10, colour: C.muted });

    function draw() {
      shaft.replaceChildren(); fg.replaceChildren();
      /* floors slide past: going up, they move down */
      const off = ((pos * PXM) % FL + FL) % FL;
      for (let y = off - FL; y < 262; y += FL) { rect(shaft, 30, y, 14, 4, { fill: '#a99d87' }); rect(shaft, 196, y, 14, 4, { fill: '#a99d87' }); }
      /* the car */
      rect(fg, CAR.x, CAR.y, CAR.w, CAR.h, { fill: SKY, stroke: C.ax, w: 1.6, r: 4, part: 'lift-car' });
      const sy = CAR.y + CAR.h - 12;
      rect(fg, 92, sy, 56, 10, { fill: '#f2f2f0', stroke: C.ax, w: 1.2, r: 3, part: 'scales' });
      /* the cable pulls the car up: tension T (longer when the lift accelerates upwards) */
      const cx = CAR.x + CAR.w / 2, tl = Math.max(14, Math.min(44, 34 * (G + a) / G));
      arrow(fg, cx, CAR.y, cx, CAR.y - tl, C.F, { w: 2.4, part: 'tension', label: 'T', side: -1, labelAt: 0.6 });
      /* the person */
      const pg = part(el(fg, 'g'), 'person'), px = 120;
      circle(pg, px, sy - 92, 11, { fill: ATLAS[3], stroke: C.m, w: 1.2 });
      rect(pg, px - 14, sy - 79, 28, 44, { fill: ATLAS[4], stroke: C.m, w: 1.2, r: 6 });
      rect(pg, px - 11, sy - 37, 9, 37, { fill: ATLAS[3], stroke: C.m, w: 1, r: 3 });
      rect(pg, px + 2, sy - 37, 9, 37, { fill: ATLAS[3], stroke: C.m, w: 1, r: 3 });
      label(pg, px, sy - 58, fmt(s.m, 2) + ' kg', { size: 10 });
      const N = s.m * (G + a), P = s.m * G;
      /* the display on the scales, drawn in front of the car */
      const rg = part(el(fg, 'g'), 'scale-reading');
      rect(rg, 132, CAR.y + CAR.h + 6, 70, 22, { fill: C.paper, stroke: C.ax, w: 1.2, r: 5 });
      line(rg, 140, sy + 6, 150, CAR.y + CAR.h + 6, C.ax, { w: 1 });
      label(rg, 167, CAR.y + CAR.h + 17.5, fmt(N / G, 3) + ' kg', { size: 12, weight: 700, colour: C.ink, cls: 'tick' });
      /* the lift's velocity (left) and acceleration (right) */
      const my = CAR.y + CAR.h / 2;
      const vg = arrow(fg, 52, my, 52, my - v * 22, C.v, { part: 'lift-velocity', w: 2.6 });
      sym(vg, 40, my + (v >= 0 ? 10 : -10), 'v', C.v);
      const ag = arrow(fg, 188, my, 188, my - a * 18, C.a, { part: 'lift-acceleration', w: 2.6 });
      sym(ag, 202, my + (a >= 0 ? 8 : -8), a === 0 ? 'a = 0' : 'a', C.a, { anchor: 'start' });
      /* free-body diagram of the person */
      const k = 60 / P, fb = part(el(fg, 'g'), 'free-body-diagram');
      rect(fb, FX - 44, 30, 88, 196, { fill: 'transparent' });
      circle(fb, FX, FY, 5, { fill: ATLAS[3], stroke: C.m, w: 1.2 });
      arrow(fg, FX, FY, FX, FY + P * k, C.F, { part: 'weight', label: 'P', side: -1, w: 2.6 });
      arrow(fg, FX, FY, FX, FY - N * k, C.F, { part: 'normal', label: 'N', side: -1, w: 2.6 });
      line(fg, FX + 18, FY - P * k, FX + 34, FY - P * k, C.F, { w: 1, dash: '2 2' });
      label(fg, FX + 37, FY - P * k, 'mg', { size: 10, anchor: 'start', colour: C.muted, italic: true });
      label(fg, FX, 238, N > P + 1 ? 'N > P: feels heavier' : N < P - 1 ? 'N < P: feels lighter' : 'N = P', { size: 11, colour: C.ink });
      ro.set('ph', manual ? 'you set a' : name); ro.set('N', fmt(N, 3) + ' N'); ro.set('P', fmt(P, 3) + ' N');
    }

    const as = slider(st.panel, { label: 'Lift acceleration a (up +)', min: -4, max: 4, step: 0.5, value: a, unit: 'm/s²', colour: C.a, onInput: x => { run.pause(); manual = true; a = x; draw(); } });
    slider(st.panel, { label: 'Mass of the person', min: 30, max: 90, step: 5, value: s.m, unit: 'kg', colour: C.m, onInput: x => { s.m = x; draw(); } });
    const ro = readout(st.panel, [{ key: 'ph', label: 'The lift is' }, { key: 'N', label: 'Scale push N', colour: C.F }, { key: 'P', label: 'Weight P = mg', colour: C.F }]);
    note(st.panel, 'Up is positive. N − P = ma, so N = m(g + a). The scales show N ÷ g. At steady speed a = 0 and the reading equals the true mass.');
    const run = loop(st, dt => {
      if (manual) { manual = false; t = 0; v = 0; }
      t += dt; const r = phase(t); a = r[1]; name = r[2];
      v += a * dt; if (r[1] === 0 && r[2] === 'at rest') v = 0;
      pos += v * dt; as.set(a); draw();
    });
    run.button(st.panel, [{ label: 'Reset', onClick: () => { run.pause(); t = 0; v = 0; a = 0; manual = false; name = 'at rest'; as.set(0); draw(); } }]);
    draw();
    return { destroy() { run.pause(); } };
  }
};
