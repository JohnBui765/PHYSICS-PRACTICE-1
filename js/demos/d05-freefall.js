/* Demonstration 5: Free fall. Ball A is dropped from rest; ball B is thrown up or down from the same height
   at the same moment. No air resistance, so both have the same acceleration g = 9.8 m/s² downwards and
   their velocities change by 0.98 m/s every 0.1 s. Faint images every 0.2 s are the strobe photo. */
import { C, ATLAS, GROUND, el, layer, part, label, sym, line, rect, circle, arrow, slider, buttons, readout, note, loop, rest, fmt } from './kit.js';

const G = 9.8, H0 = 20, GY = 272, K = 9.6, XA = 150, XB = 250, KV = 3, R = 8, SLOW = 0.5;
const y = h => GY - h * K;

export const demo = {
  id: 'd05', name: 'Free fall', vi: 'Rơi tự do', zone: 'kinematics', h: 296,
  parts: [
    { id: 'ball', en: 'the dropped ball' },
    { id: 'thrown-ball', en: 'the thrown ball' },
    { id: 'velocity', en: 'velocity of the dropped ball' },
    { id: 'acceleration-g', en: 'acceleration of free fall g' },
    { id: 'strobe', en: 'positions every 0.2 s (strobe)' },
    { id: 'height-scale', en: 'height scale' },
    { id: 'ground', en: 'the ground' },
    { id: 'release-height', en: 'the height the balls start from' }
  ],
  mount(st) {
    const s = Object.assign({ vB: 8 }, st.setup);
    let t = st.mode === 'practice' ? 1.2 : 1;
    const bg = layer(st.svg), ghosts = layer(st.svg), fg = layer(st.svg);
    const gr = part(el(bg, 'g'), 'ground');
    rect(gr, 0, GY, 360, 24, { fill: GROUND });
    line(gr, 0, GY, 360, GY, C.ax, { w: 1.2 });
    const hs = part(el(bg, 'g'), 'height-scale');
    line(hs, 46, y(0), 46, y(25), C.ax, { w: 1.4 });
    for (let h = 0; h <= 25; h += 1) {
      line(hs, 46, y(h), h % 5 ? 50 : 54, y(h), C.ax, { w: 1 });
      if (h % 5 === 0) label(hs, 41, y(h), h + (h === 25 ? ' m' : ''), { size: 10, weight: 400, colour: C.muted, anchor: 'end', cls: 'tick' });
    }
    rect(hs, 20, y(25), 36, 25 * K, { fill: 'transparent' });
    const rh = part(el(bg, 'g'), 'release-height');
    line(rh, 60, y(H0), 330, y(H0), C.muted, { w: 1, dash: '4 3' });
    rect(rh, 60, y(H0) - 5, 270, 10, { fill: 'transparent' });
    label(bg, XA, 14, 'dropped', { size: 10, colour: C.muted });
    label(bg, XB, 14, 'thrown', { size: 10, colour: C.muted });

    const tLand = v0 => (v0 + Math.sqrt(v0 * v0 + 2 * G * H0)) / G;
    const at = (v0, tt) => { const u = Math.min(tt, tLand(v0)); return { h: Math.max(0, H0 + v0 * u - 0.5 * G * u * u), v: tt >= tLand(v0) ? 0 : v0 - G * u, landed: tt >= tLand(v0) }; };

    function ball(g, x, st2, fill, partV, partG) {
      circle(g, x, y(st2.h) - R, R, { fill, stroke: C.m, w: 1.2 });
      return st2;
    }
    function draw() {
      ghosts.replaceChildren(); fg.replaceChildren();
      const sg = part(el(ghosts, 'g'), 'strobe'), sgB = el(ghosts, 'g');
      for (let k = 0; k * 0.2 <= t + 1e-9; k++) {
        const a = at(0, k * 0.2), b = at(s.vB, k * 0.2);
        if (k * 0.2 <= tLand(0) + 0.2) circle(sg, XA, y(a.h) - R, R, { fill: ATLAS[3], opacity: 0.35, stroke: C.m, w: 0.8 });
        if (k * 0.2 <= tLand(s.vB) + 0.2) circle(sgB, XB, y(b.h) - R, R, { fill: ATLAS[4], opacity: 0.35, stroke: C.m, w: 0.8 });
      }
      const A = at(0, t), B = at(s.vB, t);
      ball(part(el(fg, 'g'), 'ball'), XA, A, ATLAS[3]);
      ball(part(el(fg, 'g'), 'thrown-ball'), XB, B, ATLAS[4]);
      /* velocity (green) from the centre; g (orange) to the side, the same for both */
      [[XA, A, 'velocity', 'acceleration-g'], [XB, B, null, null]].forEach(([x, b, pv, pg]) => {
        const cy = y(b.h) - R;
        const vg = arrow(fg, x, cy, x, cy - b.v * KV, C.v, { part: pv, w: 2.6 });
        sym(vg, x - 14, cy - b.v * KV * 0.5 + (Math.abs(b.v) < 3 ? -12 : 0), 'v', C.v);
        if (!b.landed) {
          const gg = arrow(fg, x + 20, cy - 12, x + 20, cy - 12 + G * 2.6, C.a, { part: pg, w: 2 });
          sym(gg, x + 30, cy + 2, 'g', C.a);
        } else if (pg) {
          const gg = arrow(fg, x + 20, GY - 44, x + 20, GY - 44 + G * 2.6, C.a, { part: pg, w: 2, dash: '3 3' });
          sym(gg, x + 30, GY - 30, 'g', C.a);
        }
      });
      ro.set('t', fmt(t, 2) + ' s'); ro.set('a', fmt(A.v, 3) + ' m/s'); ro.set('b', fmt(B.v, 3) + ' m/s');
    }

    slider(st.panel, { label: 'Ball B thrown at', min: -8, max: 8, step: 1, value: s.vB, unit: 'm/s', colour: C.v, onInput: v => { s.vB = v; draw(); } });
    const ro = readout(st.panel, [{ key: 't', label: 'Time t' }, { key: 'a', label: 'v of A (up +)', colour: C.v }, { key: 'b', label: 'v of B (up +)', colour: C.v }]);
    note(st.panel, 'No air resistance. Both balls have the same acceleration g = 9.8 m/s² downwards, so each velocity changes by 0.98 m/s every 0.1 s. Positive B is thrown up.');
    const done = () => t >= Math.max(tLand(0), tLand(s.vB));
    /* at the end: stop (Reduce Motion, or no autoplay), or rest a moment and drop again */
    const wait = rest(st, 1.6);
    const run = loop(st, dt => {
      if (done()) { if (!st.autoplay) run.pause(); else if (wait(dt)) { t = 0; draw(); } return; }
      t += dt * SLOW; if (done() && !st.autoplay) run.pause(); draw();
    });
    run.button(st.panel, [
      { label: 'Step +0.1 s', onClick: () => { run.pause(); t = Math.round(t * 10) / 10 + 0.1; draw(); } },
      { label: 'Reset', onClick: () => { run.pause(); t = 0; draw(); } }
    ]);
    const play0 = run.play; run.play = () => { if (done()) t = 0; play0(); };
    draw();
    return { destroy() { run.pause(); } };
  }
};
