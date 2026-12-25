/* Demonstration 26: A real cell. Inside the dashed box, the cell's emf ℰ and its internal resistance r; outside, a
   rheostat R, an ammeter in series and a voltmeter across the terminals. I = ℰ ÷ (R + r) and the terminal voltage
   U = ℰ − Ir: the reading is a point on the U–I line, which meets the U axis at ℰ and has slope −r. With setup
   { practical: true } it is the practical of Bài 26: a protective resistor R₀ in series, ℰ and r hidden, and
   "Take a reading" puts each (I, U) on the graph; the best-fit line then gives ℰ and r.
   Play (kelvin-v6): dots of charge flow round with the current. One charge (+) is followed: the cell's emf lifts it
   from the − terminal to ℰ, it loses Ir across r inside the cell and leaves the + terminal at U = ℰ − Ir, then loses
   IR = U in the rheostat; a level bar beside the graph shows its potential (0 at the − terminal), on the graph's
   U scale. In the practical the rheostat slides down step by step, each (I, U) reading is plotted, and at the end the
   best-fit line is carried on to I = 0, where it meets the U axis at ℰ; then it starts again. */
import { C, el, layer, part, label, sym, line, rect, circle, graph, slider, toggle, buttons, readout, note, loop, rest, fmt } from './kit.js';
import { wire, dot, cell, resistor, rheostat, meter, current } from './ckit.js';

const L = 30, R = 330, T = 44, B = 150, VY = 100, JA = 74, JB = 286, BX0 = 104, BX1 = 256;
const XR = 143, XE = 213;         /* centres of r (next to +) and of the emf (next to −) inside the cell */
/* the practical's readings, after the two it starts with: the rheostat steps down through these (Ω) */
const STEPS = [5, 3, 2, 1.2, 0.5];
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
    let reach = 1, pop = 0;   /* practical: how far the line is carried towards I = 0 (0–1); a newly plotted point grows, then shrinks */
    const rnd = rng(26);
    const calc = (Rx = s.R) => { const I = s.emf / (Rx + s.R0 + s.r); return { I, U: s.emf - I * s.r }; };
    /* a reading as the meters show it: U to 0.01 V and I to 0.01 A, with a little scatter */
    const reading = () => { const c = calc(); return { I: Math.round((c.I + (rnd() - 0.5) * 0.008) * 100) / 100, U: Math.round((c.U + (rnd() - 0.5) * 0.012) * 100) / 100 }; };
    if (pr) { const keep = s.R; (st.mode === 'practice' ? [20, 10, 6, 3, 1.5, 0.5] : [20, 8]).forEach(x => { s.R = x; pts.push(reading()); }); s.R = st.mode === 'practice' ? 3 : keep; }

    const circ = layer(st.svg), gr = layer(st.svg);
    /* the flow: the dots' travel (px) and the followed charge's distance along the loop */
    let travel = 0, follow = 0;
    /* the loop, from the − terminal through the cell to +, then round the outside back to −, with what each stretch does
       to the potential: 'emf' lifts by ℰ, 'r' drops by Ir, 'R' drops by IR (R₀ and R together), anything else: no change */
    const LOOP = [[[BX1 + 14, T], [XE + 20, T], null], [[XE + 20, T], [XE - 20, T], 'emf'], [[XE - 20, T], [XR + 16, T], null], [[XR + 16, T], [XR - 16, T], 'r'],
      [[XR - 16, T], [L, T], null], [[L, T], [L, B], null], [[L, B], [172, B], null], [[172, B], [208, B], 'R'], [[208, B], [R, B], null], [[R, B], [R, T], null], [[R, T], [BX1 + 14, T], null]];
    const seg = q => Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]);
    const LEN = LOOP.reduce((a, q) => a + seg(q), 0);
    follow = LOOP.slice(0, 5).reduce((a, q) => a + seg(q), 0) - 8;   /* still picture: just out of the + terminal, at U */
    /* where a distance d along the loop is, and the potential there (0 at the − terminal) */
    function along(d) {
      const { I, U } = calc();
      let V = 0, acc = 0; d = ((d % LEN) + LEN) % LEN;
      for (const [a, b, k] of LOOP) {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const dV = k === 'emf' ? s.emf : k === 'r' ? -I * s.r : k === 'R' ? -U : 0;
        if (d <= acc + l) { const f = (d - acc) / l; return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, V: V + dV * f, k }; }
        V += dV; acc += l;
      }
      return { x: LOOP[0][0][0], y: T, V: 0, k: null };
    }
    /* dots are not drawn inside a symbol: r and the emf on the top wire, the ammeter and the rheostat on the bottom one */
    const hidden = (x, y) => (Math.abs(y - T) < 4 && (Math.abs(x - XE) < 11 || Math.abs(x - XR) < 15))
      || (Math.abs(y - B) < 4 && (Math.abs(x - 76) < 12 || Math.abs(x - 190) < 19))
      || (pr && Math.abs(x - R) < 4 && Math.abs(y - 127) < 16);
    function drawFlow() {
      if (st.mode === 'practice') return;
      const { I } = calc(), GAP = 20, off = travel % GAP;
      for (let d = off; d < LEN; d += GAP) { const q = along(d); if (!hidden(q.x, q.y)) circle(circ, q.x, q.y, 2.3, { fill: C.I, opacity: 0.8 }); }
      if (!pr) {
        const q = along(follow);
        circle(circ, q.x, q.y, 6.5, { fill: C.pos, stroke: C.ink, w: 0.9 });
        label(circ, q.x, q.y + 0.4, '+', { size: 10, weight: 700, colour: '#fff', cls: 'sign' }).setAttribute('style', 'stroke:none');
      }
      void I;
    }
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
      resistor(part(el(cg, 'g'), 'internal-resistance'), BX0 + 6, T, 176, T, { len: 26, text: 'r = ' + (pr && !truth ? '?' : fmt(s.r, 2) + ' Ω'), side: 1, size: 10 });
      cell(part(el(cg, 'g'), 'emf'), 176, T, BX1 - 6, T, { text: 'ℰ = ' + (pr && !truth ? '?' : fmt(s.emf, 3) + ' V'), size: 10, side: -1, signs: false });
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
      drawFlow();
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
      /* while the practical takes its readings the line runs only through them; then it is carried on to I = 0 */
      const iLo = useFit && reach < 1 ? Math.min(...pts.map(p => p.I)) * (1 - reach) : 0;
      const iHi = useFit && reach < 1 ? Math.max(...pts.map(p => p.I)) + (iEnd - Math.max(...pts.map(p => p.I))) * reach : iEnd;
      g.plot([[iLo, E0 - iLo * r0], [iHi, E0 - iHi * r0]], useFit ? C.I : C.ax, { w: 2, into: lg, dash: useFit ? '6 4' : null });
      /* ℰ at the intercept */
      const ig = part(el(gr, 'g'), 'intercept');
      circle(ig, g.px(0), g.py(E0), 4.5 + (reach >= 1 && pr ? 2 * pop : 0), { fill: '#fff', stroke: C.ax, w: 2 });
      if (pr && reach < 1) ig.setAttribute('opacity', 0.25);
      sym(ig, g.px(0) + 14, g.py(E0) - 10, 'ℰ', C.ax, { anchor: 'start' });
      /* the slope triangle */
      const sg = part(el(gr, 'g'), 'slope');
      const i1 = iLo + (iHi - iLo) * 0.55, i2 = iLo + (iHi - iLo) * 0.8, u1 = E0 - i1 * r0, u2 = E0 - i2 * r0;
      line(sg, g.px(i1), g.py(u1), g.px(i2), g.py(u1), C.muted, { w: 1.2, dash: '3 3' });
      line(sg, g.px(i2), g.py(u1), g.px(i2), g.py(u2), C.muted, { w: 1.2, dash: '3 3' });
      label(sg, g.px(i2) + 5, g.py((u1 + u2) / 2), 'slope −r', { size: 9.5, anchor: 'start', colour: C.muted, weight: 600 });
      /* readings and their best-fit line (practical) */
      pts.forEach((p, i) => circle(gr, g.px(p.I), g.py(p.U), 3.4 + (i === pts.length - 1 ? 3 * pop : 0), { fill: C.I }));
      if (pr && truth && f) { const xe = Math.min(ia.top * 1.12, f.a / -f.b || ia.top); g.plot([[0, f.a], [xe, f.a + f.b * xe]], C.I, { w: 1.6, dash: '6 4', opacity: 0.8 }); }
      /* the potential of the followed charge, on the U scale: a level bar to the right of the graph */
      if (!pr && st.mode === 'learn') {
        const { I: i0, U: u0 } = calc(), q = along(follow), bx = 324, Vq = Math.max(0, q.V);
        line(gr, bx, g.py(0), bx, g.py(s.emf), C.hair, { w: 8 });
        rect(gr, bx - 4, g.py(Vq), 8, g.py(0) - g.py(Vq), { fill: C.E, opacity: 0.55 });
        line(gr, bx - 7, g.py(Vq), bx + 7, g.py(Vq), C.E, { w: 2 });
        label(gr, bx, g.py(s.emf) - 12, 'V', { size: 10, italic: true, colour: C.E, cls: 'axis' });
        const br = (v1, v2, txt, on) => {
          line(gr, bx + 10, g.py(v1), bx + 10, g.py(v2), on ? C.E : C.muted, { w: on ? 2 : 1.2 });
          label(gr, bx + 14, (g.py(v1) + g.py(v2)) / 2, txt, { size: 9.5, anchor: 'start', colour: on ? C.E : C.muted, italic: true });
        };
        if (i0 * s.r > 0.05) br(s.emf, u0, 'Ir', q.k === 'r');
        br(u0, 0, 'IR', q.k === 'R');
        line(gr, bx - 8, g.py(s.emf), bx + 8, g.py(s.emf), q.k === 'emf' ? C.E : C.muted, { w: 1.2, dash: '2 2' });
      }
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
    /* Play. Electric circuit: the dots flow, the + charge goes round once every few seconds. Practical: a cycle of readings. */
    const wait = rest(st, 1.6);
    let k = 0, ph = 0, Rfrom = s.R, manual = false;
    const begin = () => { pts = []; [20, 8].forEach(x => { s.R = x; pts.push(reading()); }); k = 0; ph = 0; Rfrom = s.R; reach = 0; pop = 0; sR.set(s.R); };
    const run = loop(st, dt => {
      const { I } = calc();
      /* speed in proportion to I: 120 px/s for the current with R = 5 Ω */
      const v = Math.min(200, 90 * I / (s.emf / (s.r + s.R0 + 5)));
      travel += dt * v;
      if (!pr) { follow = (follow + dt * v) % LEN; draw(); return; }
      pop = Math.max(0, pop - dt * 2.5);
      if (manual) { draw(); return; }
      ph += dt;
      if (k < STEPS.length) {
        /* the rheostat slides to the next value, then a reading is taken */
        const f = Math.min(1, ph / 0.9); s.R = Rfrom + (STEPS[k] - Rfrom) * (f * f * (3 - 2 * f)); sR.set(Math.round(s.R * 2) / 2);
        if (ph >= 1.3) { s.R = STEPS[k]; pts.push(reading()); pop = 1; k++; ph = 0; Rfrom = s.R; }
      } else if (reach < 1) { reach = Math.min(1, reach + dt / 1.2); if (reach >= 1) pop = 1; }
      else if (!st.autoplay) { run.pause(); }
      else if (wait(dt)) begin();
      draw();
    });
    run.button(st.panel);
    if (pr) {
      /* a reading taken by hand, or Clear, stops the automatic readings (Play then starts them again) */
      st.panel.querySelectorAll('.ctl-row button').forEach(b => { if (!/Play|Pause/.test(b.textContent)) b.addEventListener('click', () => { manual = true; reach = 1; }); });
      sR.el.querySelector('input').addEventListener('input', () => { manual = true; reach = 1; });
      const play0 = run.play;
      run.play = () => { if (manual || k >= STEPS.length) { manual = false; begin(); } else if (k === 0) reach = 0; play0(); };
      if (st.autoplay) begin();
    }
    draw();
    void sR;
    return { destroy() { run.pause(); } };
  }
};
