/* Demonstration 16: The first law of thermodynamics, in the Vietnamese form ΔU = A + Q.
   Q > 0: the gas receives heat; A > 0: the gas receives work (it is compressed). Negative values mean the
   gas gives out heat or does work on the outside (it expands). */
import { C, SKY, el, layer, part, label, line, rect, circle, arrow, slider, toggle, readout, note, loop, fmt } from './kit.js';

const CX = 100, CW = 120, CTOP = 58, CBOT = 228, P0 = 132, N = 14;
function rng(seed) { let x = seed; return () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; }
const sg = x => (x > 0 ? '+' : x < 0 ? '−' : '') + fmt(Math.abs(x), 3);

export const demo = {
  id: 'd16', name: 'First law of thermodynamics', vi: 'Định luật I nhiệt động lực học', zone: 'thermal', h: 280,
  parts: [
    { id: 'gas', en: 'the gas (the system)' },
    { id: 'piston', en: 'piston' },
    { id: 'heat', en: 'heat Q' },
    { id: 'work', en: 'work A' },
    { id: 'delta-u', en: 'change in internal energy ΔU' },
    { id: 'sign-q', en: 'sign of Q' },
    { id: 'sign-a', en: 'sign of A' }
  ],
  mount(st) {
    const s = Object.assign({ Q: 200, A: -80, english: false }, st.setup);
    const rnd = rng(16), pts = [];
    for (let i = 0; i < N; i++) pts.push({ u: rnd(), v: rnd(), a: rnd() * 6.283 });
    const bg = layer(st.svg), gl = layer(st.svg), pl = layer(st.svg), fg = layer(st.svg);
    const dots = pts.map(() => circle(pl, 0, 0, 4, { fill: C.m, opacity: 0.85 }));
    pl.setAttribute('pointer-events', 'none');
    line(bg, CX, CTOP, CX, CBOT, C.ax, { w: 3 }); line(bg, CX + CW, CTOP, CX + CW, CBOT, C.ax, { w: 3 });
    line(bg, CX - 1.5, CBOT, CX + CW + 1.5, CBOT, C.ax, { w: 3 });
    let py = P0;

    function badge(g, x, y, txt, colour) {
      rect(g, x - 34, y - 11, 68, 22, { fill: '#fff', stroke: colour, r: 11 });
      label(g, x, y, txt, { size: 12, colour });
    }
    function draw() {
      gl.replaceChildren(); fg.replaceChildren();
      const dU = s.A + s.Q;
      py = P0 + s.A * 0.07;
      const gg = part(el(gl, 'g'), 'gas');
      rect(gg, CX + 1.5, py + 12, CW - 3, CBOT - py - 13.5, { fill: SKY, opacity: 0.6 });
      label(gg, CX + CW / 2, CBOT - 12, 'gas', { size: 11, colour: C.ax });
      const pg = part(el(fg, 'g'), 'piston');
      rect(pg, CX + 2, py, CW - 4, 12, { fill: '#d9d5d0', stroke: C.ax, r: 2 });
      line(pg, CX + CW / 2, py, CX + CW / 2, CTOP - 10, C.ax, { w: 4 });
      /* work: pushed in (A > 0) or the gas pushing out (A < 0) */
      const ax = CX + CW - 26, L = s.A ? 14 + Math.abs(s.A) * 0.12 : 0;
      if (s.A >= 0) arrow(fg, ax, py - 6 - L, ax, py - 4, C.E, { part: 'work', label: 'A', side: -1 });
      else arrow(fg, ax, py - 4, ax, py - 4 - L, C.E, { part: 'work', label: 'A', side: -1 });
      badge(part(el(fg, 'g'), 'sign-a'), 48, py - 20, s.A > 0 ? 'A > 0' : s.A < 0 ? 'A < 0' : 'A = 0', C.E);
      label(fg, 48, py + 4, s.A > 0 ? 'compressed' : s.A < 0 ? 'expands' : '', { size: 10, colour: C.E });
      /* heat: in from a hot plate (Q > 0) or out to a cold one (Q < 0) */
      rect(fg, CX - 6, CBOT + 4, CW + 12, 10, { fill: s.Q >= 0 ? '#f3b9d6' : SKY, stroke: s.Q >= 0 ? C.Q : C.cold, r: 3 });
      const hx = CX + 26, H = s.Q ? 20 + Math.abs(s.Q) * 0.15 : 0;
      if (s.Q >= 0) arrow(fg, hx, CBOT + 46, hx, CBOT + 46 - H, C.Q, { part: 'heat', label: 'Q', side: -1, labelAt: 0.25 });
      else arrow(fg, hx, CBOT - 34, hx, CBOT - 34 + H, C.Q, { part: 'heat', label: 'Q', side: -1, labelAt: 0.25 });
      badge(part(el(fg, 'g'), 'sign-q'), 48, CBOT - 18, s.Q > 0 ? 'Q > 0' : s.Q < 0 ? 'Q < 0' : 'Q = 0', C.Q);
      label(fg, 48, CBOT + 4, s.Q > 0 ? 'receives heat' : s.Q < 0 ? 'gives out heat' : '', { size: 10, colour: C.Q });
      /* ΔU bar, up from zero when the internal energy grows */
      const ug = part(el(fg, 'g'), 'delta-u'), ux = 290, uy = 150, k = 0.16;
      line(ug, ux - 18, uy, ux + 34, uy, C.ax, { w: 1.2 });
      rect(ug, ux, dU >= 0 ? uy - dU * k : uy, 18, Math.max(1.5, Math.abs(dU) * k), { fill: C.E });
      label(ug, ux + 9, dU >= 0 ? uy - dU * k - 12 : uy - 12, 'ΔU', { size: 12, italic: true, colour: C.E });
      label(fg, ux + 9, uy + (dU < 0 ? -dU * k + 12 : 12), sg(dU) + ' J', { size: 10, colour: C.E });
      /* the law with these numbers */
      label(fg, 180, 14, 'ΔU = A + Q', { size: 13, colour: C.ink });
      label(fg, 180, 32, `${sg(dU)} J = (${sg(s.A)} J) + (${sg(s.Q)} J)`, { size: 11, colour: C.ax });
      if (s.english) label(fg, 356, 268, 'English books: ΔU = Q − W, W = −A', { size: 10, anchor: 'end', colour: C.muted });
      ro.set('q', sg(s.Q) + ' J'); ro.set('a', sg(s.A) + ' J'); ro.set('u', sg(dU) + ' J');
      if (s.english) ro.set('w', sg(-s.A) + ' J');
    }
    function place(t) {
      const sp = 0.25 + 0.0004 * (s.A + s.Q + 400), top = py + 18, bot = CBOT - 6;
      pts.forEach((p, i) => {
        if (t != null) { p.u += Math.cos(p.a) * sp * 0.016; p.v += Math.sin(p.a) * sp * 0.016; p.a += (rnd() - 0.5) * 0.4; }
        if (p.u < 0 || p.u > 1) { p.u = Math.max(0, Math.min(1, p.u)); p.a = Math.PI - p.a; }
        if (p.v < 0 || p.v > 1) { p.v = Math.max(0, Math.min(1, p.v)); p.a = -p.a; }
        dots[i].setAttribute('cx', (CX + 8 + p.u * (CW - 16)).toFixed(1));
        dots[i].setAttribute('cy', (top + p.v * (bot - top)).toFixed(1));
      });
    }

    slider(st.panel, { label: 'Heat Q', min: -400, max: 400, step: 20, value: s.Q, unit: 'J', colour: C.Q, onInput: v => { s.Q = v; draw(); place(); } });
    slider(st.panel, { label: 'Work A', min: -400, max: 400, step: 20, value: s.A, unit: 'J', colour: C.E, onInput: v => { s.A = v; draw(); place(); } });
    const ro = readout(st.panel, [{ key: 'q', label: 'Q', colour: C.Q }, { key: 'a', label: 'A', colour: C.E }, { key: 'u', label: 'ΔU', colour: C.E }, { key: 'w', label: 'W (English)', colour: C.muted }]);
    toggle(st.panel, { label: 'Show the English convention', value: s.english, onChange: on => { s.english = on; if (!on) ro.set('w', '—'); draw(); } });
    note(st.panel, 'Q > 0: heat goes in; Q < 0: heat comes out. A > 0: the piston is pushed in (the gas receives work); A < 0: the gas pushes it out. Vietnamese books: ΔU = A + Q. Many English books write ΔU = Q − W, where W is the work done BY the gas, so W = −A. Same physics.');
    const run = loop(st, (dt, t) => place(t));
    run.button(st.panel);
    draw(); place();
    if (!st.reduced) run.play();
    return { destroy() { run.pause(); } };
  }
};
