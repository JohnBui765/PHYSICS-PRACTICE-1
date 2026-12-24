/* Demonstration 23: Current in a wire. A piece of metal wire, magnified: positive ions stay in place while the free
   electrons drift slowly one way; the conventional current I points the other way. A counter at one cross-section adds
   up the charge Δq that passes in the time Δt, so I = Δq ÷ Δt, and the same current comes from I = Snve. Below, the
   whole circuit the piece belongs to: a cell, a lamp and an ammeter. */
import { C, ATLAS, el, layer, part, label, sym, line, rect, circle, arrow, slider, buttons, readout, note, loop, fmt } from './kit.js';
import { wire, cell, lamp, meter, current } from './ckit.js';

const E = 1.6e-19;
const YC = 72, X0 = 14, X1 = 346, XS = 196;     /* the wire's centre line and ends; the cross-section */
function rng(seed) { let x = seed; return () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; }

export const demo = {
  id: 'd23', name: 'Current in a wire', vi: 'Dòng điện trong dây kim loại', zone: 'circuits', h: 290,
  parts: [
    { id: 'wire', en: 'metal wire (magnified)' },
    { id: 'free-electron', en: 'free electrons (charge carriers)' },
    { id: 'positive-ion', en: 'positive ions (fixed in place)' },
    { id: 'conventional-current', en: 'conventional current I' },
    { id: 'drift-velocity', en: 'drift velocity of the electrons' },
    { id: 'cross-section', en: 'cross-section S' },
    { id: 'charge-counter', en: 'charge Δq through the cross-section in Δt' },
    { id: 'cell', en: 'cell (source)' },
    { id: 'lamp', en: 'lamp' },
    { id: 'ammeter', en: 'ammeter' }
  ],
  mount(st) {
    const s = Object.assign({ v: 0.1, n: 8.5, S: 1 }, st.setup);      /* v in mm/s, n in 10²⁸ per m³, S in mm² */
    const I = () => s.S * 1e-6 * s.n * 1e28 * s.v * 1e-3 * E;
    let dt0 = st.mode === 'practice' ? 2 : 0;                          /* Δt counted so far (s) */
    const rnd = rng(23);
    const pool = [];
    for (let i = 0; i < 90; i++) pool.push({ x: X0 + 8 + rnd() * (X1 - X0 - 16), y: rnd() * 2 - 1, ph: rnd() * 6.283, w: 2 + rnd() * 3 });

    const back = layer(st.svg), ions = layer(st.svg), els = layer(st.svg), fg = layer(st.svg), circ = layer(st.svg), box = layer(st.svg);
    const hh = () => 10 + 14 * Math.sqrt(s.S);
    let flash = 0;

    function drawWire() {
      back.replaceChildren(); ions.replaceChildren(); fg.replaceChildren();
      const h = hh();
      const wg = part(el(back, 'g'), 'wire');
      rect(wg, X0, YC - h, X1 - X0, 2 * h, { fill: '#efe7dc', stroke: C.m, r: h, w: 1.5 });
      label(wg, X0 + 16, YC - h - 12, 'copper wire', { size: 10, colour: C.m, anchor: 'start' });
      /* positive ions on a regular grid, + drawn as lines so they stay visible in Find it */
      const ig = part(el(ions, 'g'), 'positive-ion');
      const rows = Math.max(2, Math.round(h / 11));
      for (let r = 0; r < rows; r++) for (let x = X0 + 22 + (r % 2) * 11; x < X1 - 14; x += 22) {
        const y = YC - h + (r + 0.5) * (2 * h / rows);
        circle(ig, x, y, 4.6, { fill: ATLAS[1], opacity: 0.85 });
        line(ig, x - 2.6, y, x + 2.6, y, C.pos, { w: 1.4 }); line(ig, x, y - 2.6, x, y + 2.6, C.pos, { w: 1.4 });
      }
      /* the cross-section */
      const cs = part(el(fg, 'g'), 'cross-section');
      el(cs, 'ellipse', { cx: XS, cy: YC, rx: 7, ry: h, fill: flash > 0 ? 'rgba(192,99,27,.18)' : 'rgba(255,255,255,.35)', stroke: C.ax, 'stroke-width': 1.5, 'stroke-dasharray': '4 3' });
      sym(cs, XS + 14, YC + h + 10, 'S', C.ax, { size: 12 });
      /* the conventional current above, the electrons' drift below */
      const ca = part(el(fg, 'g'), 'conventional-current');
      arrow(ca, 118, YC - h - 14, 188, YC - h - 14, C.I, { w: 3 });
      sym(ca, 196, YC - h - 14, 'I', C.I, { anchor: 'start', size: 13 });
      label(ca, 208, YC - h - 14, 'conventional current', { size: 10, colour: C.I, anchor: 'start' });
      const dv = part(el(fg, 'g'), 'drift-velocity');
      const len = 30 + s.v * 220;
      arrow(dv, 300, YC + h + 13, 300 - len, YC + h + 13, C.v, { w: 2.4 });
      sym(dv, 300 - len - 8, YC + h + 13, 'v', C.v, { anchor: 'end' });
      label(dv, 306, YC + h + 13, 'electrons', { size: 10, colour: C.v, anchor: 'start' });
    }
    /* electrons: one small group each, moved every frame */
    const eg = part(el(els, 'g'), 'free-electron');
    const dots = pool.map(() => { const g = el(eg, 'g'); circle(g, 0, 0, 4.4, { fill: C.neg }); line(g, -2.4, 0, 2.4, 0, '#fff', { w: 1.5 }); return g; });
    function placeElectrons(t) {
      const N = Math.min(pool.length, Math.round(4 * s.n * s.S)), h = hh() - 6;
      dots.forEach((g, i) => {
        if (i >= N) { g.setAttribute('display', 'none'); return; }
        const p = pool[i];
        g.removeAttribute('display');
        const jx = Math.sin(t * 7 * p.w / 3 + p.ph) * p.w, jy = Math.cos(t * 6 + p.ph * 1.7) * p.w * 0.8;
        g.setAttribute('transform', `translate(${(p.x + jx).toFixed(1)} ${(YC + p.y * h + jy).toFixed(1)})`);
      });
    }
    function drawCircuit() {
      circ.replaceChildren();
      const L = 34, R = 166, T = 164, B = 268, i = I();
      wire(circ, [[L, T], [L, B], [R, B], [R, T]]);
      cell(part(el(circ, 'g'), 'cell'), L, T, R, T, { text: 'cell' });
      lamp(part(el(circ, 'g'), 'lamp'), L, T, L, B, { glow: Math.min(0.8, i / 3), text: 'lamp', side: 1 });
      meter(part(el(circ, 'g'), 'ammeter'), R, T, R, B, 'A', { reading: fmt(i, 3) + ' A', side: -1 });
      current(circ, L, 180, L, 196, {});
      current(circ, 120, B, 150, B, {});
      current(circ, R, 250, R, 234, {});
      /* the piece that is magnified above */
      el(circ, 'rect', { x: 60, y: B - 9, width: 44, height: 18, rx: 4, fill: 'none', stroke: C.muted, 'stroke-width': 1.2, 'stroke-dasharray': '3 3' });
      label(circ, 82, B + 16, 'magnified above', { size: 9.5, weight: 400, colour: C.muted });
    }
    function drawBox() {
      box.replaceChildren();
      const g = part(el(box, 'g'), 'charge-counter'), x = 190, y = 156, i = I();
      rect(g, x, y, 160, 118, { fill: '#fff', stroke: C.ax, r: 10 });
      label(g, x + 80, y + 15, 'At the cross-section S', { size: 10.5, colour: C.ax });
      label(g, x + 12, y + 37, 'Δt = ' + fmt(dt0, 3) + ' s', { size: 11, anchor: 'start' });
      label(g, x + 12, y + 56, 'Δq = ' + fmt(i * dt0, 3) + ' C', { size: 11, anchor: 'start', colour: C.I });
      label(g, x + 12, y + 77, 'I = Δq ÷ Δt = ' + (dt0 > 0 ? fmt(i, 3) : '—') + ' A', { size: 11, anchor: 'start', colour: C.I, weight: 700 });
      label(g, x + 12, y + 100, 'I = Snve = ' + fmt(i, 3) + ' A', { size: 11, anchor: 'start', colour: C.I, weight: 700 });
    }
    function show() {
      ro.set('I', fmt(I(), 3) + ' A');
      ro.set('q', fmt(I() * dt0, 3) + ' C in ' + fmt(dt0, 3) + ' s');
      ro.set('e', fmt(I() / E, 2) + ' /s');
    }
    function drawAll(t) { drawWire(); drawCircuit(); drawBox(); placeElectrons(t); show(); }

    slider(st.panel, { label: 'Drift speed v', min: 0.02, max: 0.3, step: 0.01, value: s.v, unit: 'mm/s', colour: C.v, onInput: x => { s.v = x; drawAll(tt); } });
    slider(st.panel, { label: 'Carriers n (10²⁸/m³)', min: 1, max: 10, step: 0.5, value: s.n, onInput: x => { s.n = x; drawAll(tt); } });
    slider(st.panel, { label: 'Cross-section S', min: 0.5, max: 2, step: 0.25, value: s.S, unit: 'mm²', onInput: x => { s.S = x; drawAll(tt); } });
    const ro = readout(st.panel, [{ key: 'I', label: 'Current I = Snve', colour: C.I }, { key: 'q', label: 'Charge Δq', colour: C.I }, { key: 'e', label: 'Electrons through S' }]);
    note(st.panel, 'The dots move thousands of times faster than real electrons: in a copper wire the drift speed is only about 0.1 mm/s. The current is the same all round the circuit.');

    let tt = 0;
    const lp = loop(st, dt => {
      tt += dt; dt0 += dt;
      const sp = s.v * 400;                       /* screen speed of the dots (px/s), for the eye only */
      let crossed = false;
      pool.forEach(p => { const old = p.x; p.x -= sp * dt; if (old >= XS && p.x < XS) crossed = true; if (p.x < X0 + 8) p.x += X1 - X0 - 16; });
      if (crossed) flash = 0.12; else flash = Math.max(0, flash - dt);
      drawAll(tt);
    });
    lp.button(st.panel, [{ label: 'Reset count', onClick: () => { dt0 = 0; drawAll(tt); } }]);
    drawAll(0);
    return { destroy() { lp.pause(); } };
  }
};
