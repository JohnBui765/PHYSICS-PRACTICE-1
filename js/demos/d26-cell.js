/* Demonstration 26: A real cell. Inside the dashed box, the cell's emf ℰ and its internal resistance r; outside, a
   rheostat R, an ammeter in series and a voltmeter across the terminals. I = ℰ ÷ (R + r) and the terminal voltage
   U = ℰ − Ir: the reading is a point on the U–I line, which meets the U axis at ℰ and has slope −r. With setup
   { practical: true } it is the practical of Bài 26: a protective resistor R₀ in series, ℰ and r hidden, and
   "Take a reading" puts each (I, U) on the graph; the best-fit line then gives ℰ and r. */
import { C, el, layer, part, label, sym, line, rect, circle, graph, slider, toggle, buttons, readout, note, fmt } from './kit.js';
import { wire, dot, cell, resistor, rheostat, meter, current } from './ckit.js';

const L = 30, R = 330, T = 44, B = 150, VY = 100, JA = 74, JB = 286, BX0 = 104, BX1 = 256;
function rng(seed) { let x = seed; return () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; }
/* a "nice" axis top and step: 1, 2 or 5 × 10ⁿ, about 4 steps */
function nice(max) {
  const raw = max / 4, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p;
  const step = (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
  return { step, top: Math.ceil(max / step - 1e-9) * step };
}
/* the least-squares line U = a + bI through the readings */
function fit(pts) {
  const n = pts.length; if (n < 2) return null;
  const mx = pts.reduce((a, p) => a + p.I, 0) / n, my = pts.reduce((a, p) => a + p.U, 0) / n;
  let sxy = 0, sxx = 0; pts.forEach(p => { sxy += (p.I - mx) * (p.U - my); sxx += (p.I - mx) * (p.I - mx); });
  if (sxx < 1e-12) return null;
  const b = sxy / sxx; return { a: my - b * mx, b };
}

export const demo = {
  id: 'd26', name: 'A real cell', vi: 'Nguồn điện có điện trở trong', zone: 'circuits', h: 340,
  parts: [
    { id: 'cell', en: 'the cell (power source)' },
    { id: 'emf', en: 'emf ℰ' },
    { id: 'internal-resistance', en: 'internal resistance r' },
    { id: 'terminals', en: 'terminals (+ and −)' },
    { id: 'external-resistor', en: 'external resistance R (rheostat)' },
    { id: 'ammeter', en: 'ammeter' },
    { id: 'voltmeter', en: 'voltmeter (terminal voltage U)' },
    { id: 'current', en: 'current I' },
    { id: 'ui-graph', en: 'U–I graph' },
    { id: 'ui-line', en: 'the U–I line of the cell' },
    { id: 'intercept', en: 'ℰ: where the line meets the U axis' },
    { id: 'slope', en: 'the slope of the line, −r' },
    { id: 'reading-point', en: 'the present reading (I, U)' }
  ],
  mount(st) {
    const pr = !!(st.setup && st.setup.practical);
    const s = Object.assign(pr ? { emf: 1.5, r: 1.2, R: 6, R0: 1 } : { emf: 6, r: 1, R: 5, R0: 0 }, st.setup);
    let pts = [], truth = false;
    const rnd = rng(26);
    const calc = (Rx = s.R) => { const I = s.emf / (Rx + s.R0 + s.r); return { I, U: s.emf - I * s.r }; };
    /* a reading as the meters show it: U to 0.01 V and I to 0.01 A, with a little scatter */
    const reading = () => { const c = calc(); return { I: Math.round((c.I + (rnd() - 0.5) * 0.008) * 100) / 100, U: Math.round((c.U + (rnd() - 0.5) * 0.012) * 100) / 100 }; };
    if (pr) { const keep = s.R; (st.mode === 'practice' ? [20, 10, 6, 3, 1.5, 0.5] : [20, 8]).forEach(x => { s.R = x; pts.push(reading()); }); s.R = st.mode === 'practice' ? 3 : keep; }

    const circ = layer(st.svg), gr = layer(st.svg);
    function drawCircuit() {
      circ.replaceChildren();
      const { I, U } = calc(), short = !pr && s.R < 0.5;
      wire(circ, [[BX0 - 14, T], [L, T], [L, B], [R, B], [R, T], [BX1 + 14, T]]);
      wire(circ, [[JA, T], [JA, VY], [150, VY]]); wire(circ, [[210, VY], [JB, VY], [JB, T]]);
      dot(circ, JA, T); dot(circ, JB, T);
      /* the cell: emf and internal resistance inside a dashed box */
      const cg = part(el(circ, 'g'), 'cell');
      el(cg, 'rect', { x: BX0, y: T - 26, width: BX1 - BX0, height: 58, rx: 8, fill: '#f4f1ea', stroke: C.ax, 'stroke-width': 1.3, 'stroke-dasharray': '5 4' });
      line(cg, BX0 - 14, T, BX0 + 6, T, C.ink, { w: 2 });
      cell(part(el(cg, 'g'), 'emf'), BX0 + 6, T, 186, T, { text: 'ℰ = ' + (pr && !truth ? '?' : fmt(s.emf, 3) + ' V'), size: 10, side: -1, signs: false });
      resistor(part(el(cg, 'g'), 'internal-resistance'), 186, T, BX1 - 6, T, { len: 26, text: 'r = ' + (pr && !truth ? '?' : fmt(s.r, 2) + ' Ω'), side: 1, size: 10 });
      line(cg, BX1 - 6, T, BX1 + 14, T, C.ink, { w: 2 });
      const tg = part(el(circ, 'g'), 'terminals');
      circle(tg, BX0 - 14, T, 3.6, { fill: '#fff', stroke: C.ink, w: 1.6 }); circle(tg, BX1 + 14, T, 3.6, { fill: '#fff', stroke: C.ink, w: 1.6 });
      label(tg, BX0 - 16, T - 13, '+', { size: 13, weight: 700, colour: C.pos }); label(tg, BX1 + 16, T - 13, '−', { size: 14, weight: 700, colour: C.neg });
      meter(part(el(circ, 'g'), 'voltmeter'), 150, VY, 210, VY, 'V', { reading: fmt(U, 3) + ' V', side: 1 });
      meter(part(el(circ, 'g'), 'ammeter'), L, B, 122, B, 'A', { reading: fmt(I, 3) + ' A', side: 1 });
      const rg = part(el(circ, 'g'), 'external-resistor');
      rheostat(rg, 122, B, 258, B, { len: 36, text: 'R = ' + fmt(s.R, 2) + ' Ω', side: 1 });
      if (pr) resistor(circ, R, 104, R, B, { len: 26, text: 'R₀ = ' + fmt(s.R0, 2) + ' Ω', side: -1, size: 10 });
      const ig = part(el(circ, 'g'), 'current');
      current(ig, L, 88, L, 106, { label: 'I', side: -1 });
      current(ig, 278, B, 298, B, {});
      current(ig, R, 80, R, 62, {});
      if (short) {
        rect(circ, 92, B + 30, 176, 22, { fill: '#fbe9e7', stroke: C.bad, r: 6, w: 1.2 });
        label(circ, 180, B + 41, 'Short circuit! I = ℰ ÷ r = ' + fmt(s.emf / s.r, 3) + ' A', { size: 10.5, colour: C.bad, weight: 700 });
      }
    }
    function drawGraph() {
      gr.replaceChildren();
      const Isc = s.emf / s.r, ua = nice(s.emf * 1.12), ia = nice(pr ? s.emf / (s.R0 + s.r) * 1.15 : Isc * 1.02);
      const tk = a => { const t = []; for (let v = 0; v <= a.top + 1e-9; v += a.step) t.push(+v.toFixed(6)); return t; };
      const g = graph(gr, { x: 46, y: 204, w: 262, h: 106, xmin: 0, xmax: ia.top * 1.16, ymin: 0, ymax: ua.top, xticks: tk(ia), yticks: tk(ua), xlabel: 'I (A)', ylabel: 'U (V)', part: 'ui-graph' });
      /* in the practical the line, ℰ and r come from the readings (best fit), not from the hidden true values */
      const f = fit(pts), useFit = pr && !truth && f;
      const E0 = useFit ? f.a : s.emf, r0 = useFit ? -f.b : s.r;
      const lg = part(el(gr, 'g'), 'ui-line'), iEnd = Math.min(E0 / r0, ia.top * 1.12);
      g.plot([[0, E0], [iEnd, E0 - iEnd * r0]], useFit ? C.I : C.ax, { w: 2, into: lg, dash: useFit ? '6 4' : null });
      /* ℰ at the intercept */
      const ig = part(el(gr, 'g'), 'intercept');
      circle(ig, g.px(0), g.py(E0), 4.5, { fill: '#fff', stroke: C.ax, w: 2 });
      sym(ig, g.px(0) + 14, g.py(E0) - 10, 'ℰ', C.ax, { anchor: 'start' });
      /* the slope triangle */
      const sg = part(el(gr, 'g'), 'slope');
      const i1 = iEnd * 0.55, i2 = iEnd * 0.8, u1 = E0 - i1 * r0, u2 = E0 - i2 * r0;
      line(sg, g.px(i1), g.py(u1), g.px(i2), g.py(u1), C.muted, { w: 1.2, dash: '3 3' });
      line(sg, g.px(i2), g.py(u1), g.px(i2), g.py(u2), C.muted, { w: 1.2, dash: '3 3' });
      label(sg, g.px(i2) + 5, g.py((u1 + u2) / 2), 'slope −r', { size: 9.5, anchor: 'start', colour: C.muted, weight: 600 });
      /* readings and their best-fit line (practical) */
      pts.forEach(p => circle(gr, g.px(p.I), g.py(p.U), 3.4, { fill: C.I }));
      if (pr && truth && f) { const xe = Math.min(ia.top * 1.12, f.a / -f.b || ia.top); g.plot([[0, f.a], [xe, f.a + f.b * xe]], C.I, { w: 1.6, dash: '6 4', opacity: 0.8 }); }
      /* the present reading */
      const { I, U } = calc(), rp = part(el(gr, 'g'), 'reading-point');
      line(rp, g.px(I), g.py(U), g.px(I), g.py(0), C.I, { w: 1, dash: '2 3', opacity: 0.7 });
      line(rp, g.px(I), g.py(U), g.px(0), g.py(U), C.I, { w: 1, dash: '2 3', opacity: 0.7 });
      circle(rp, g.px(I), g.py(U), 5.5, { fill: '#fff', stroke: C.I, w: 2.2 });
      return f;
    }
    function draw() {
      drawCircuit(); const f = drawGraph();
      const { I, U } = calc();
      ro.set('I', fmt(I, 3) + ' A'); ro.set('U', fmt(U, 3) + ' V');
      if (pr) {
        ro.set('E', f ? fmt(f.a, 3) + ' V' : 'take 2 readings'); ro.set('r', f ? fmt(-f.b, 2) + ' Ω' : '—');
        nt.set('Take five or more readings over the whole range of R, then read ℰ where the best-fit line meets the U axis and r from its slope (ignore the minus sign). R₀ stops a short circuit.' + (truth ? ' True values: ℰ = ' + fmt(s.emf, 3) + ' V, r = ' + fmt(s.r, 2) + ' Ω.' : ''));
      } else {
        ro.set('drop', fmt(I * s.r, 3) + ' V');
        nt.set(s.R < 0.5 ? 'With R almost 0 the only resistance is r: I = ℰ ÷ r is very large, U falls to almost 0 and the cell heats up. Never short-circuit a battery.'
          : 'I = ℰ ÷ (R + r) and U = ℰ − Ir. Lower R: I rises, more voltage is lost inside the cell (Ir), so U falls. With no current, U = ℰ.');
      }
    }
    const sR = slider(st.panel, { label: 'Rheostat R', min: 0, max: 20, step: pr ? 0.5 : 0.2, value: s.R, unit: 'Ω', onInput: v => { s.R = v; draw(); } });
    if (!pr) {
      slider(st.panel, { label: 'emf ℰ', min: 1.5, max: 12, step: 0.5, value: s.emf, unit: 'V', onInput: v => { s.emf = v; draw(); } });
      slider(st.panel, { label: 'Internal resistance r', min: 0.2, max: 4, step: 0.1, value: s.r, unit: 'Ω', onInput: v => { s.r = v; draw(); } });
    }
    const ro = readout(st.panel, pr
      ? [{ key: 'I', label: 'Ammeter I', colour: C.I }, { key: 'U', label: 'Voltmeter U' }, { key: 'E', label: 'ℰ from the line' }, { key: 'r', label: 'r from the slope' }]
      : [{ key: 'I', label: 'I = ℰ ÷ (R + r)', colour: C.I }, { key: 'U', label: 'U = ℰ − Ir' }, { key: 'drop', label: 'Lost inside, Ir' }]);
    const nt = note(st.panel, '');
    if (pr) {
      buttons(st.panel, [{ label: 'Take a reading', onClick: () => { pts.push(reading()); draw(); } }, { label: 'Clear', onClick: () => { pts = []; draw(); } }]);
      toggle(st.panel, { label: 'Show the true ℰ and r', value: false, onChange: on => { truth = on; draw(); } });
    }
    draw();
    void sR;
    return { destroy() {} };
  }
};
