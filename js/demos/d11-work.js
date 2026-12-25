/* Demonstration 11: Work and the F–s graph. A box is pulled steadily by a force F at an angle α. Only the
   part along the motion, F cos α, does work: A = F s cos α, the shaded area under the graph. P = A ÷ t. */
import { C, ATLAS, GROUND, el, layer, part, label, sym, line, rect, path, arrow, graph, slider, readout, note, loop, rest, fmt } from './kit.js';

const FLOOR = 112, X0 = 22, PX = 22, SMAX = 10, BOXW = 36, BOXH = 28;

export const demo = {
  id: 'd11', name: 'Work and the F–s graph', vi: 'Công và đồ thị F–s', zone: 'energy', h: 280,
  parts: [
    { id: 'box', en: 'the box' },
    { id: 'force', en: 'pulling force F' },
    { id: 'angle', en: 'angle α between force and displacement' },
    { id: 'force-component', en: 'component of the force along the motion (F cos α)' },
    { id: 'displacement', en: 'displacement s' },
    { id: 'fs-graph', en: 'force–displacement graph' },
    { id: 'area-work', en: 'area under the graph = work done' },
    { id: 'work-value', en: 'the work done A, in joules' },
    { id: 'power', en: 'power P = A ÷ t, in watts' },
    { id: 'friction', en: 'friction (does resistive work)' }
  ],
  mount(st) {
    const s = Object.assign({ F: 30, a: 30, v: 1 }, st.setup);
    let d = st.mode === 'practice' ? 6 : 0;

    const bg = layer(st.svg), fg = layer(st.svg), gl = layer(st.svg);
    rect(bg, 0, FLOOR, 360, 26, { fill: GROUND });
    line(bg, 0, FLOOR, 360, FLOOR, '#a99d87', { w: 1.5 });
    for (let m = 0; m <= SMAX; m += 2) {
      line(bg, X0 + m * PX, FLOOR, X0 + m * PX, FLOOR + 5, C.ax, { w: 1 });
      label(bg, X0 + m * PX, FLOOR + 14, m + ' m', { size: 10, weight: 400, colour: C.muted, cls: 'tick' });
    }

    function draw() {
      fg.replaceChildren(); gl.replaceChildren();
      const bx = X0 + d * PX, top = FLOOR - BOXH, rad = s.a * Math.PI / 180, k = 1.6;
      const b = part(el(fg, 'g'), 'box');
      rect(b, bx - BOXW / 2, top, BOXW, BOXH, { fill: ATLAS[3], stroke: C.m, r: 3 });
      /* the force, pulled from the front of the box */
      const ox = bx + BOXW / 2, oy = top + BOXH / 2, L = s.F * k;
      const fx = ox + L * Math.cos(rad), fy = oy - L * Math.sin(rad);
      arrow(fg, ox, oy, fx, fy, C.F, { part: 'force', label: 'F', side: -1, labelAt: 0.9 });
      arrow(fg, ox, oy, ox + L * Math.cos(rad), oy, C.F, { part: 'force-component', dash: '5 3', w: 2 });
      label(fg, ox + L * Math.cos(rad) / 2 + 4, oy + 10, 'F cos α', { size: 10, colour: C.F, italic: true });
      if (s.a > 0) line(fg, fx, fy, fx, oy, C.F, { w: 1, dash: '2 3', opacity: 0.6 });
      /* friction: the box moves at a steady speed, so friction balances F cos α and does resistive work */
      const fl = s.F * Math.cos(rad) * k, fry = FLOOR - 4;
      arrow(fg, bx - BOXW / 2, fry, bx - BOXW / 2 - fl, fry, C.F, { part: 'friction', w: 2 });
      if (fl > 4) label(fg, bx - BOXW / 2 - fl / 2, fry - 10, 'Fms', { size: 10, colour: C.F, italic: true });
      /* the angle α */
      const ag = part(el(fg, 'g'), 'angle'), r = 22, ar = [];
      for (let i = 0; i <= 12; i++) { const t = rad * i / 12; ar.push([ox + r * Math.cos(t), oy - r * Math.sin(t)]); }
      if (s.a > 0) path(ag, ar, C.ax, { w: 1.5 }); else line(ag, ox + r, oy - 3, ox + r, oy + 3, C.ax);
      label(ag, ox + (r + 9) * Math.cos(rad / 2) + 2, oy - (r + 9) * Math.sin(rad / 2), 'α', { size: 12, italic: true, colour: C.ax });
      /* displacement so far */
      arrow(fg, X0, FLOOR + 30, X0 + d * PX, FLOOR + 30, C.s, { part: 'displacement', label: 's', side: 1 });

      /* the F–s graph: F cos α against s; its area is the work */
      const Fc = s.F * Math.cos(rad), A = Fc * d, t = d / s.v;
      const gr = graph(gl, { x: 46, y: 180, w: 270, h: 70, xmin: 0, xmax: SMAX, ymin: 0, ymax: 50, xlabel: 's (m)', ylabel: 'F cos α (N)', xticks: [0, 2, 4, 6, 8], yticks: [0, 25, 50], part: 'fs-graph' });
      const area = part(el(gl, 'g'), 'area-work');
      rect(area, gr.px(0), gr.py(Fc), Math.max(1.5, gr.px(d) - gr.px(0)), gr.py(0) - gr.py(Fc), { fill: C.E, opacity: 0.28 });
      if (d > 0.8 && Fc > 6) label(area, (gr.px(0) + gr.px(d)) / 2, (gr.py(Fc) + gr.py(0)) / 2, 'A', { size: 13, italic: true, colour: C.E });
      gr.plot([[0, Fc], [SMAX, Fc]], C.F, { w: 2 });
      line(gl, gr.px(d), gr.py(0), gr.px(d), gr.py(Fc), C.s, { w: 1.5, dash: '3 3' });
      const wv = part(el(gl, 'g'), 'work-value'), pw = part(el(gl, 'g'), 'power');
      rect(wv, 266, 149, 86, 22, { fill: '#fff', stroke: C.E, w: 1.5, r: 11 });
      label(wv, 309, 160, 'A = ' + fmt(A, 3) + ' J', { size: 11, colour: C.E });
      rect(pw, 172, 149, 86, 22, { fill: '#fff', stroke: C.E, w: 1.5, r: 11 });
      label(pw, 215, 160, 'P = ' + fmt(Fc * s.v, 3) + ' W', { size: 11, colour: C.E });
      ro.set('fc', fmt(Fc, 3) + ' N'); ro.set('A', fmt(A, 3) + ' J'); ro.set('t', fmt(t, 3) + ' s'); ro.set('P', fmt(Fc * s.v, 3) + ' W');   /* P = A ÷ t = F v cos α at a steady speed */
    }

    slider(st.panel, { label: 'Force F', min: 0, max: 50, step: 1, value: s.F, unit: 'N', colour: C.F, onInput: v => { s.F = v; draw(); } });
    slider(st.panel, { label: 'Angle α', min: 0, max: 90, step: 5, value: s.a, unit: '°', colour: C.ax, onInput: v => { s.a = v; draw(); } });
    slider(st.panel, { label: 'Speed', min: 0.5, max: 2, step: 0.25, value: s.v, unit: 'm/s', colour: C.v, onInput: v => { s.v = v; draw(); } });
    const ro = readout(st.panel, [{ key: 'fc', label: 'F cos α', colour: C.F }, { key: 'A', label: 'Work A', colour: C.E }, { key: 't', label: 'Time t', colour: C.ax }, { key: 'P', label: 'Power P', colour: C.E }]);
    note(st.panel, 'A = F s cos α. At α = 90° the force does no work. Power P = A ÷ t: the same work done faster means more power.');

    /* at the end: stop (Reduce Motion, or no autoplay), or rest a moment and pull again */
    const wait = rest(st, 1.6);
    const run = loop(st, dt => {
      if (d >= SMAX) { if (!st.autoplay) { d = 0; draw(); } else if (wait(dt)) { d = 0; draw(); } return; }
      d = Math.min(SMAX, d + s.v * dt); if (d >= SMAX && !st.autoplay) run.pause(); draw();
    });
    run.button(st.panel, [{ label: 'Reset', onClick: () => { run.pause(); d = 0; draw(); } }]);
    draw();
    return { destroy() { run.pause(); } };
  }
};
