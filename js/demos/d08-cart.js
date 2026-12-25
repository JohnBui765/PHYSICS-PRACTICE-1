/* Demonstration 8: Cart and push. Newton's second law seen, not stated: a pulling force F on a cart of
   mass m, with friction; the resultant force gives the acceleration a = (F − Fms) / m. A dot is left every
   0.5 s, so the growing gaps show the speeding up. This file is the worked example of the kit's contract. */
import { C, ATLAS, GROUND, el, layer, part, label, sym, line, rect, circle, arrow, slider, toggle, readout, note, loop, fmt } from './kit.js';

const G = 9.8;          /* m/s², as Vietnamese textbooks take it */
const PX = 18;          /* pixels per metre on the track */
const TRACK_Y = 188, X0 = 30, X_END = 330;

export const demo = {
  id: 'd08', name: 'Cart and push', vi: 'Xe đẩy và lực kéo', zone: 'forces', h: 240,
  parts: [
    { id: 'cart', en: 'the cart (mass m)' },
    { id: 'pull', en: 'pulling force' },
    { id: 'friction', en: 'friction' },
    { id: 'weight', en: 'weight' },
    { id: 'normal', en: 'normal force' },
    { id: 'resultant', en: 'resultant force' },
    { id: 'accel', en: 'acceleration' },
    { id: 'velocity', en: 'velocity' },
    { id: 'trail', en: 'positions every 0.5 s' },
    { id: 'surface', en: 'the surface of the track' }
  ],
  mount(st) {
    const s = Object.assign({ F: 12, m: 2, mu: 0.1, friction: true }, st.setup);
    /* with no pull (the first-law lesson) the cart has already been pushed: it glides on at a steady 1.5 m/s */
    const v0 = st.setup.v0 != null ? st.setup.v0 : (s.F === 0 ? 1.5 : 0);
    let x = 0, v = v0, dots = [0], since = 0;
    if (st.mode === 'practice') {   /* a still frame mid-run */
      if (v0 > 0 && s.F === 0 && !s.friction) { v = v0; x = 4 * 0.5 * v0; dots = [0, 1, 2, 3, 4].map(i => i * 0.5 * v0); }
      else { v = 2.4; x = 4.2; dots = [0, 0.3, 1.1, 2.4, 4.2]; }
    }

    const bg = layer(st.svg), trail = layer(st.svg), fg = layer(st.svg);
    /* the track and a scale in metres */
    const sf = part(el(bg, 'g'), 'surface');
    rect(sf, 0, TRACK_Y, 360, 70, { fill: GROUND });
    line(sf, 0, TRACK_Y, 360, TRACK_Y, '#a99d87', { w: 1.5 });
    for (let mtr = 0; X0 + mtr * PX <= X_END; mtr += 2) {
      line(bg, X0 + mtr * PX, TRACK_Y, X0 + mtr * PX, TRACK_Y + 5, C.ax, { w: 1 });
      label(bg, X0 + mtr * PX, TRACK_Y + 13, mtr + ' m', { size: 8, weight: 400, colour: C.muted, cls: 'tick' });
    }

    /* friction: static (as large as needed, up to μmg) while the cart is at rest, sliding (μmg) once it moves */
    const fs = () => (!s.friction ? 0 : v > 0 ? s.mu * s.m * G : Math.min(s.F, s.mu * s.m * G));
    /* at rest, friction can't pull the cart backwards; moving, sliding friction slows it (it stops at v = 0) */
    const acc = () => (v > 0 ? (s.F - fs()) / s.m : Math.max(0, (s.F - fs()) / s.m));

    function draw() {
      trail.replaceChildren(); fg.replaceChildren();
      const tg = part(el(trail, 'g'), 'trail');
      dots.forEach(d => circle(tg, X0 + d * PX + 20, TRACK_Y + 26, 2.6, { fill: C.s }));
      const cx = X0 + x * PX, w = 40, hgt = 24, top = TRACK_Y - 6 - hgt;
      /* the cart */
      const cart = part(el(fg, 'g'), 'cart');
      rect(cart, cx, top, w, hgt, { fill: ATLAS[3], stroke: C.m, r: 4 });
      circle(cart, cx + 9, TRACK_Y - 4, 4, { fill: C.ink });
      circle(cart, cx + w - 9, TRACK_Y - 4, 4, { fill: C.ink });
      label(cart, cx + w / 2, top + hgt / 2, fmt(s.m, 2) + ' kg', { size: 9 });
      const mx = cx + w / 2, my = top + hgt / 2, k = 3.2;   /* pixels per newton */
      /* forces from the cart's centre */
      arrow(fg, cx + w, my, cx + w + s.F * k, my, C.F, { part: 'pull', label: 'F', side: -1 });
      if (s.friction) arrow(fg, cx, TRACK_Y - 3, cx - fs() * k, TRACK_Y - 3, C.F, { part: 'friction', label: 'Fms', dash: null, side: 1 });
      const P = s.m * G;
      arrow(fg, mx, my, mx, my + Math.min(42, P * 1.3), C.F, { part: 'weight', label: 'P', side: -1 });
      arrow(fg, mx, top, mx, top - Math.min(42, P * 1.3), C.F, { part: 'normal', label: 'N', side: -1 });
      /* the resultant, drawn above the cart, dashed */
      const R = acc() * s.m;   /* the resultant: F − Fms (negative while friction slows a cart that is not pulled) */
      arrow(fg, mx, top - 70, mx + R * k, top - 70, C.F, { part: 'resultant', label: 'ΣF', dash: '5 3', side: -1 });
      /* acceleration and velocity, above the resultant */
      arrow(fg, mx, top - 92, mx + acc() * 9, top - 92, C.a, { part: 'accel', label: 'a', side: -1 });
      arrow(fg, mx, top - 112, mx + v * 9, top - 112, C.v, { part: 'velocity', label: 'v', side: -1 });
      ro.set('a', fmt(acc(), 3) + ' m/s²'); ro.set('v', fmt(v, 3) + ' m/s'); ro.set('R', fmt(R, 3) + ' N');
    }

    /* panel: controls, numbers and the rule in words */
    slider(st.panel, { label: 'Pulling force F', min: 0, max: 30, step: 1, value: s.F, unit: 'N', colour: C.F, onInput: v2 => { s.F = v2; draw(); } });
    slider(st.panel, { label: 'Mass m', min: 1, max: 8, step: 0.5, value: s.m, unit: 'kg', colour: C.m, onInput: v2 => { s.m = v2; draw(); } });
    toggle(st.panel, { label: 'Friction (μ = 0.1)', value: s.friction, onChange: on => { s.friction = on; draw(); } });
    const ro = readout(st.panel, [{ key: 'R', label: 'Resultant force', colour: C.F }, { key: 'a', label: 'Acceleration', colour: C.a }, { key: 'v', label: 'Velocity', colour: C.v }]);
    note(st.panel, 'a = ΣF ÷ m: double the resultant force and the acceleration doubles; double the mass and it halves.');

    const run = loop(st, dt => {
      v = Math.max(0, v + acc() * dt); x += v * dt; since += dt;
      if (since >= 0.5) { since -= 0.5; dots.push(x); }
      if (X0 + x * PX + 40 > X_END || (v === 0 && s.F === 0 && since > 0.45)) { x = 0; v = v0; dots = [0]; since = 0; }
      draw();
    });
    run.button(st.panel, [{ label: 'Reset', onClick: () => { run.pause(); x = 0; v = v0; dots = [0]; since = 0; draw(); } }]);
    draw();
    return { destroy() { run.pause(); } };
  }
};
