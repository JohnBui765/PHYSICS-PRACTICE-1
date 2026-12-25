/* Demonstration 4: Motion strip. A car leaves a dot every second; its s–t and v–t graphs are drawn as it
   goes. The gradient of v–t is the acceleration; the area under v–t is the displacement. With a negative
   acceleration the car slows down and stops (the brakes then hold it). */
import { C, ATLAS, GROUND, el, layer, part, label, sym, line, rect, circle, path, arrow, graph, slider, readout, note, loop, rest, fmt } from './kit.js';

const T = 8, RX0 = 30, RX1 = 330, RY = 58;
const GS = { x: 36, y: 140, w: 128, h: 132 }, GV = { x: 214, y: 140, w: 128, h: 132 };
function nice(x) { const p = Math.pow(10, Math.floor(Math.log10(x))); for (const k of [1, 2, 2.5, 5, 10]) if (k * p >= x - 1e-9) return k * p; return 10 * p; }

export const demo = {
  id: 'd04', name: 'Motion strip', vi: 'Chuyển động và đồ thị', zone: 'kinematics', h: 300,
  parts: [
    { id: 'car', en: 'the car' },
    { id: 'dots', en: 'positions every second' },
    { id: 'velocity', en: 'velocity' },
    { id: 'acceleration', en: 'acceleration' },
    { id: 'st-graph', en: 'displacement–time graph' },
    { id: 'vt-graph', en: 'velocity–time graph' },
    { id: 'gradient', en: 'gradient of the v–t graph (= acceleration)' },
    { id: 'area', en: 'area under the v–t graph (= displacement)' },
    { id: 'initial-velocity', en: 'initial velocity v₀' },
    { id: 'distance', en: 'distance travelled' },
    { id: 'displacement', en: 'displacement s' }
  ],
  mount(st) {
    const s = Object.assign({ v0: 2, a: 1 }, st.setup);
    let t = 5;
    const stat = layer(st.svg), dyn = layer(st.svg);
    const tStop = () => (s.a < 0 ? s.v0 / -s.a : Infinity);
    const vAt = tt => (tt >= tStop() ? 0 : s.v0 + s.a * tt);
    const sAt = tt => { const u = Math.min(tt, tStop()); return s.v0 * u + 0.5 * s.a * u * u; };
    let gs, gv, k;

    function drawStatic() {
      stat.replaceChildren();
      const sMax = nice(Math.max(4, sAt(T))), vMax = nice(Math.max(2, s.v0, vAt(T)));
      k = (RX1 - RX0) / sMax;
      /* road with a scale */
      rect(stat, 0, RY, 360, 12, { fill: GROUND });
      for (let i = 0; i <= 4; i++) {
        const x = RX0 + i * (RX1 - RX0) / 4;
        line(stat, x, RY + 12, x, RY + 16, C.ax, { w: 1 });
        label(stat, x, RY + 23, fmt(i * sMax / 4, 3) + (i === 4 ? ' m' : ''), { size: 9, weight: 400, colour: C.muted, cls: 'tick' });
      }
      gs = graph(stat, Object.assign({ xmin: 0, xmax: T, ymin: 0, ymax: sMax, xticks: [0, 2, 4, 6], yticks: [0, sMax / 2, sMax], xlabel: 't (s)', ylabel: 's (m)' }, GS));
      gv = graph(stat, Object.assign({ xmin: 0, xmax: T, ymin: 0, ymax: vMax, xticks: [0, 2, 4, 6], yticks: [0, vMax / 2, vMax], xlabel: 't (s)', ylabel: 'v (m/s)' }, GV));
      /* the whole run, faint, so the shape is visible ahead */
      const pts = n => Array.from({ length: n + 1 }, (_, i) => i * T / n);
      gs.plot(pts(40).map(u => [u, sAt(u)]), C.s, { w: 1, dash: '2 3', opacity: 0.5 });
      gv.plot(pts(40).map(u => [u, vAt(u)]), C.v, { w: 1, dash: '2 3', opacity: 0.5 });
      /* the gradient triangle, inside the part of the run where the car moves */
      const tEnd = Math.min(T, tStop()), t1 = tEnd * 0.3, t2 = tEnd * 0.75;
      const gg = part(el(stat, 'g'), 'gradient');
      const p1 = [gv.px(t1), gv.py(vAt(t1))], p2 = [gv.px(t2), gv.py(vAt(t1))], p3 = [gv.px(t2), gv.py(vAt(t2))];
      path(gg, [p1, p2, p3], C.a, { w: 1.6 });
      sym(gg, (p1[0] + p2[0]) / 2, p2[1] + (s.a >= 0 ? 9 : -9), 'Δt', C.a, { size: 10 });
      if (Math.abs(p3[1] - p2[1]) > 6) sym(gg, p2[0] + 11, (p2[1] + p3[1]) / 2, 'Δv', C.a, { size: 10 });
      /* v0 on the v axis */
      const ig = part(el(stat, 'g'), 'initial-velocity');
      circle(ig, gv.px(0), gv.py(s.v0), 4, { fill: C.v, stroke: C.paper, w: 1.5 });
      sym(ig, gv.px(0) + 12, gv.py(s.v0) - 9, 'v₀', C.v, { size: 11 });
    }

    function carShape(g, x, faint) {
      path(g, [[x - 30, RY - 2], [x - 30, RY - 12], [x - 22, RY - 13], [x - 15, RY - 22], [x - 3, RY - 22], [x + 3, RY - 12], [x, RY - 2]], C.m, { fill: faint ? 'none' : ATLAS[1], stroke: true, close: true, w: faint ? 1 : 1.2 });
      circle(g, x - 23, RY - 1, faint ? 2.5 : 4, { fill: C.ink }); circle(g, x - 7, RY - 1, faint ? 2.5 : 4, { fill: C.ink });
    }
    function draw() {
      dyn.replaceChildren();
      const x = RX0 + sAt(t) * k, v = vAt(t);
      /* distance travelled (a length along the road) and displacement (an arrow from the start) */
      const dsg = part(el(dyn, 'g'), 'distance');
      line(dsg, RX0, RY + 37, x, RY + 37, C.s, { w: 1.4, dash: '4 3' });
      line(dsg, RX0, RY + 33, RX0, RY + 41, C.s, { w: 1.4 }); line(dsg, x, RY + 33, x, RY + 41, C.s, { w: 1.4 });
      label(dsg, x + 4, RY + 37, 'distance', { size: 9, anchor: 'start', colour: C.s });
      const dpg = arrow(dyn, RX0, RY + 55, x, RY + 55, C.s, { w: 2.2, part: 'displacement' });
      sym(dpg, x + 9, RY + 55, 's', C.s, { size: 11 });
      /* dots every second */
      const dg = part(el(dyn, 'g'), 'dots');
      for (let i = 0; i <= Math.floor(t + 1e-9); i++) circle(dg, RX0 + sAt(i) * k, RY + 6, 2.8, { fill: C.s });
      /* strobe: a faint image of the car at every whole second, so equal times show the spacing */
      const ghost = el(dyn, 'g', { opacity: 0.22 });
      for (let i = 0; i <= Math.floor(t + 1e-9); i++) if (t - i > 0.15) carShape(ghost, RX0 + sAt(i) * k, true);
      /* the car */
      const cg = part(el(dyn, 'g'), 'car');
      carShape(cg, x, false);
      const vg = arrow(dyn, x - 15, RY - 32, x - 15 + v * 5, RY - 32, C.v, { part: 'velocity' });
      sym(vg, x - 15 - (v >= 0 ? 9 : -9), RY - 32, 'v', C.v);
      const ag2 = arrow(dyn, x - 15, 12, x - 15 + s.a * 12, 12, C.a, { part: 'acceleration' });
      sym(ag2, x - 15 - (s.a >= 0 ? 9 : -9), 12, 'a', C.a);
      /* the graphs so far */
      const n = 30, u = Array.from({ length: n + 1 }, (_, i) => i * t / n);
      const ag = part(el(dyn, 'g'), 'area');
      path(ag, [[gv.px(0), gv.py(0)]].concat(u.map(w => [gv.px(w), gv.py(vAt(w))]), [[gv.px(t), gv.py(0)]]), C.s, { fill: C.s, opacity: 0.18, close: true });
      gv.plot(u.map(w => [w, vAt(w)]), C.v, { w: 2.4, part: 'vt-graph', into: dyn });
      gs.plot(u.map(w => [w, sAt(w)]), C.s, { w: 2.4, part: 'st-graph', into: dyn });
      line(dyn, gs.px(t), GS.y, gs.px(t), GS.y + GS.h, C.muted, { w: 1, dash: '3 3' });
      line(dyn, gv.px(t), GV.y, gv.px(t), GV.y + GV.h, C.muted, { w: 1, dash: '3 3' });
      circle(dyn, gs.px(t), gs.py(sAt(t)), 3.5, { fill: C.s }); circle(dyn, gv.px(t), gv.py(v), 3.5, { fill: C.v });
      ro.set('t', fmt(t, 2) + ' s'); ro.set('v', fmt(v, 3) + ' m/s'); ro.set('s', fmt(sAt(t), 3) + ' m');
      nt.set(t >= tStop() ? 'The car has stopped: v = 0, so the v–t graph lies on the t-axis and the area stops growing.'
        : 'Gradient of v–t = Δv ÷ Δt = a = ' + fmt(s.a, 2) + ' m/s². Shaded area = displacement = ' + fmt(sAt(t), 3) + ' m.');
    }

    slider(st.panel, { label: 'Initial velocity v₀', min: 0, max: 10, step: 0.5, value: s.v0, unit: 'm/s', colour: C.v, onInput: v => { s.v0 = v; drawStatic(); draw(); } });
    slider(st.panel, { label: 'Acceleration a', min: -3, max: 3, step: 0.25, value: s.a, unit: 'm/s²', colour: C.a, onInput: v => { s.a = v; drawStatic(); draw(); } });
    const ro = readout(st.panel, [{ key: 't', label: 'Time t' }, { key: 'v', label: 'Velocity v', colour: C.v }, { key: 's', label: 'Displacement s', colour: C.s }]);
    const nt = note(st.panel, '');
    /* at the end: stop (Reduce Motion, or no autoplay), or rest a moment and run again */
    const wait = rest(st, 1.6);
    const run = loop(st, dt => {
      if (t >= T) { if (!st.autoplay) run.pause(); else if (wait(dt)) { t = 0; draw(); } return; }
      t = Math.min(T, t + dt); draw(); if (t >= T && !st.autoplay) run.pause();
    });
    run.button(st.panel, [{ label: 'From the start', onClick: () => { t = 0; draw(); run.play(); } }]);
    const play0 = run.play; run.play = () => { if (t >= T) t = 0; play0(); };
    drawStatic(); draw();
    return { destroy() { run.pause(); } };
  }
};
