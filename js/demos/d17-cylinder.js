/* Demonstration 17: Gas in a cylinder. Change the volume V (piston), the temperature T and the amount n;
   pV = nRT gives the pressure. The state is a dot on p–V, p–T and V–T graphs. Lock T, p or V and the dot
   traces an isotherm (Boyle), an isobar (Charles) or an isochore (p/T = constant).
   Play (kelvin-v6) also changes the free quantity slowly to and fro, so the dot traces the lesson's law by itself:
   T locked: the piston moves (V); p or V locked: the gas is heated and cooled (T); nothing locked: V and T both.
   Moving a slider stops this; choosing a lock starts it again from where the gas is. */
import { C, SKY, el, layer, part, label, line, rect, circle, path, graph, slider, readout, note, loop, fmt } from './kit.js';

const R = 8.31, CY0 = 40, CY1 = 120, CXL = 12, PMAX = 600, VMAX = 4;
const LIM = { V: [0.5, 4], T: [100, 600], n: [0.05, 0.2] };
function rng(seed) { let x = seed; return () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; }
const pOf = (n, T, V) => n * R * T / (V * 1e-3) / 1000;          /* kPa, with V in litres */
const NOTES = {
  '': 'pV = nRT with R = 8.31 J/(mol·K) and T in kelvin. Lock one quantity to see a gas law.',
  T: 'T locked: isothermal process (đẳng nhiệt). Boyle\'s law: pV = constant, so p ∝ 1/V.',
  p: 'p locked: isobaric process (đẳng áp). Charles\'s law: V/T = constant, so V ∝ T (kelvin).',
  V: 'V locked: isochoric process (đẳng tích): p/T = constant. Older Vietnamese books call this định luật Sác-lơ; English books often say Gay-Lussac\'s (pressure) law.'
};

export const demo = {
  id: 'd17', name: 'Gas in a cylinder', vi: 'Khối khí trong xi lanh', zone: 'gas', h: 300,
  parts: [
    { id: 'gas', en: 'the gas' },
    { id: 'piston', en: 'piston' },
    { id: 'gauge', en: 'pressure gauge' },
    { id: 'thermometer', en: 'thermometer' },
    { id: 'pv-graph', en: 'p–V graph' },
    { id: 'pt-graph', en: 'p–T graph' },
    { id: 'vt-graph', en: 'V–T graph' },
    { id: 'state-dot', en: 'the state of the gas (p, V, T)' },
    { id: 'isotherm', en: 'isotherm (constant temperature)' },
    { id: 'isochore', en: 'isochore (constant volume) on the p–T graph' },
    { id: 'isobar', en: 'isobar (constant pressure) on the V–T graph' },
    { id: 'absolute-zero', en: 'absolute zero (0 K), where the line meets the axis' }
  ],
  mount(st) {
    const s = Object.assign({ V: 1.5, T: 300, n: 0.1, lock: '' }, st.setup);
    let trace = [];
    if (st.mode === 'practice') { s.lock = 'T'; s.V = 1.2; for (let v = 2.6; v >= 1.2; v -= 0.1) trace.push({ V: v, T: s.T, n: s.n }); }
    const rnd = rng(17), pts = [];
    for (let i = 0; i < 40; i++) pts.push({ u: rnd(), v: rnd(), a: rnd() * 6.283 });
    const left = layer(st.svg), gl = layer(st.svg), pl = layer(st.svg), fg = layer(st.svg), gr = layer(st.svg);
    const dots = pts.map(() => circle(pl, -10, -10, 3.2, { fill: C.m, opacity: 0.85 }));
    pl.setAttribute('pointer-events', 'none');
    line(left, CXL, CY0, 160, CY0, C.ax, { w: 3 }); line(left, CXL, CY1, 160, CY1, C.ax, { w: 3 }); line(left, CXL, CY0 - 1.5, CXL, CY1 + 1.5, C.ax, { w: 3 });
    line(left, 52, CY1 + 1.5, 52, 162, C.ax, { w: 3 });   /* tube to the gauge */
    const px = () => CXL + s.V / VMAX * 140;

    function drawLeft() {
      fg.replaceChildren(); gl.replaceChildren();
      const x = px(), p = pOf(s.n, s.T, s.V);
      const gg = part(el(gl, 'g'), 'gas');
      rect(gg, CXL + 1.5, CY0 + 1.5, x - CXL - 1.5, CY1 - CY0 - 3, { fill: SKY, opacity: 0.55 });
      label(gg, (CXL + x) / 2, CY0 - 10, 'V = ' + fmt(s.V, 2) + ' L', { size: 10, colour: C.s });
      const pg = part(el(fg, 'g'), 'piston');
      rect(pg, x, CY0 + 2, 8, CY1 - CY0 - 4, { fill: '#d9d5d0', stroke: C.ax, r: 2 });
      line(pg, x + 8, (CY0 + CY1) / 2, 172, (CY0 + CY1) / 2, C.ax, { w: 4 });
      /* gauge: 0–600 kPa over 240° */
      const g = part(el(fg, 'g'), 'gauge'), gx = 52, gy = 196, r = 32;
      circle(g, gx, gy, r, { fill: '#fff', stroke: C.ax, w: 2 });
      for (let k = 0; k <= 6; k++) { const a = (-120 + 40 * k) * Math.PI / 180; line(g, gx + (r - 6) * Math.sin(a), gy - (r - 6) * Math.cos(a), gx + r * Math.sin(a), gy - r * Math.cos(a), C.ax, { w: 1 }); }
      const a = (-120 + 240 * Math.min(1, p / PMAX)) * Math.PI / 180;
      line(g, gx, gy, gx + (r - 8) * Math.sin(a), gy - (r - 8) * Math.cos(a), C.F, { w: 2.5 });
      circle(g, gx, gy, 3, { fill: C.ax });
      label(g, gx, gy + r + 13, 'p = ' + fmt(p, 3) + ' kPa', { size: 10, colour: C.F });
      /* thermometer */
      const tg = part(el(fg, 'g'), 'thermometer'), tx = 136, tb = 262, tl = 104;
      rect(tg, tx - 5, tb - tl, 10, tl, { fill: '#fff', stroke: C.ax, w: 1.2, r: 5 });
      circle(tg, tx, tb + 4, 8, { fill: C.Q, stroke: C.ax, w: 1.2 });
      const hh = s.T / 600 * (tl - 6);
      rect(tg, tx - 2.5, tb - hh, 5, hh + 2, { fill: C.Q });
      label(tg, tx - 10, tb - tl + 8, 'T = ' + fmt(s.T, 3) + ' K', { size: 10, colour: C.Q, anchor: 'end' });
      ro.set('p', fmt(p, 3) + ' kPa'); ro.set('pv', fmt(p * s.V, 3) + ' J'); ro.set('n', fmt(s.n, 2) + ' mol');
    }
    function drawGraphs() {
      gr.replaceChildren();
      const p = pOf(s.n, s.T, s.V), X = 204, Wd = 138, H = 58;
      const a = graph(gr, { x: X, y: 20, w: Wd, h: H, xmin: 0, xmax: VMAX, ymin: 0, ymax: PMAX, xlabel: 'V (L)', ylabel: 'p (kPa)', xticks: [0, 1, 2, 3], yticks: [0, 300, 600], part: 'pv-graph' });
      const b = graph(gr, { x: X, y: 116, w: Wd, h: H, xmin: 0, xmax: 600, ymin: 0, ymax: PMAX, xlabel: 'T (K)', ylabel: 'p (kPa)', xticks: [0, 200, 400], yticks: [0, 300, 600], part: 'pt-graph' });
      const c = graph(gr, { x: X, y: 212, w: Wd, h: H, xmin: 0, xmax: 600, ymin: 0, ymax: VMAX, xlabel: 'T (K)', ylabel: 'V (L)', xticks: [0, 200, 400], yticks: [0, 2, 4], part: 'vt-graph' });
      /* guides through the state: isotherm, isochore, isobar */
      const iso = []; for (let v = Math.max(0.25, s.n * R * s.T / PMAX); v <= VMAX + 1e-9; v += 0.05) iso.push([v, pOf(s.n, s.T, v)]);
      const ig = part(el(gr, 'g'), 'isotherm');
      a.plot(iso, C.muted, { w: 1.5, dash: '4 3', into: ig });
      label(ig, a.px(VMAX) - 2, a.py(iso[iso.length - 1][1]) - 9, 'T = ' + fmt(s.T, 3) + ' K', { size: 10, anchor: 'end', colour: C.muted });
      const Tp = Math.min(600, PMAX * s.V * 1e-3 * 1000 / (s.n * R));
      const ic = part(el(gr, 'g'), 'isochore');
      b.plot([[0, 0], [Tp, pOf(s.n, Tp, s.V)]], C.muted, { w: 1.5, dash: '4 3', into: ic });
      label(ic, b.px(Tp) - 2, b.py(pOf(s.n, Tp, s.V)) - 9, 'V = const', { size: 10, anchor: 'end', colour: C.muted });
      const Vp = T => s.n * R * T / (p * 1000) * 1000, Tv = Math.min(600, VMAX / Vp(1));
      const ib = part(el(gr, 'g'), 'isobar');
      c.plot([[0, 0], [Tv, Vp(Tv)]], C.muted, { w: 1.5, dash: '4 3', into: ib });
      label(ib, c.px(Tv) - 2, c.py(Vp(Tv)) - 9, 'p = const', { size: 10, anchor: 'end', colour: C.muted });
      /* absolute zero: the V–T line, followed back, meets the T axis at 0 K */
      const az = part(el(gr, 'g'), 'absolute-zero');
      circle(az, c.px(0), c.py(0), 5, { fill: C.paper, stroke: C.Q, w: 2 });
      label(az, c.px(0) + 4, c.py(0) + 21, '0 K = −273 °C', { size: 9, anchor: 'start', colour: C.Q });
      /* the path traced while a quantity is locked */
      if (trace.length > 1) {
        a.plot(trace.map(q => [q.V, pOf(q.n, q.T, q.V)]), C.ink, { w: 2.5 });
        b.plot(trace.map(q => [q.T, pOf(q.n, q.T, q.V)]), C.ink, { w: 2.5 });
        c.plot(trace.map(q => [q.T, q.V]), C.ink, { w: 2.5 });
      }
      circle(gr, a.px(s.V), a.py(p), 4.5, { fill: C.ink, stroke: C.paper, w: 1.5, part: 'state-dot' });
      circle(gr, b.px(s.T), b.py(p), 4.5, { fill: C.ink, stroke: C.paper, w: 1.5 });
      circle(gr, c.px(s.T), c.py(s.V), 4.5, { fill: C.ink, stroke: C.paper, w: 1.5 });
    }
    function placeDots(dt) {
      const N = Math.round(s.n * 200), x0 = CXL + 6, x1 = px() - 5, sp = 0.5 * Math.sqrt(s.T / 300);
      pts.forEach((q, i) => {
        if (i >= N) { dots[i].setAttribute('cx', -10); return; }
        if (dt) { q.u += Math.cos(q.a) * sp * dt * 140 / (x1 - x0 + 1); q.v += Math.sin(q.a) * sp * dt * 1.6; }
        if (q.u < 0 || q.u > 1) { q.u = Math.max(0, Math.min(1, q.u)); q.a = Math.PI - q.a; }
        if (q.v < 0 || q.v > 1) { q.v = Math.max(0, Math.min(1, q.v)); q.a = -q.a; }
        dots[i].setAttribute('cx', (x0 + q.u * (x1 - x0)).toFixed(1));
        dots[i].setAttribute('cy', (CY0 + 6 + q.v * (CY1 - CY0 - 12)).toFixed(1));
      });
    }
    const all = () => { drawLeft(); drawGraphs(); placeDots(0); };

    /* panel: what to lock, then V, T and n */
    const segRow = document.createElement('div'); segRow.className = 'seg'; segRow.style.margin = '4px 0 8px';
    const segBtns = {};
    [['', 'None'], ['T', 'Lock T'], ['p', 'Lock p'], ['V', 'Lock V']].forEach(([k, t]) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = t;
      b.onclick = () => { s.lock = k; trace = []; sweep = st.mode === 'learn'; V0 = s.V; T0 = s.T; ph = 0; sync(); all(); };
      segRow.appendChild(b); segBtns[k] = b;
    });
    st.panel.appendChild(segRow);
    const tryChange = (key, val) => {
      const old = { V: s.V, T: s.T, n: s.n }, p = pOf(s.n, s.T, s.V);
      s[key] = val;
      if (s.lock === 'p') {
        if (key === 'V') s.T = p * 1000 * s.V * 1e-3 / (s.n * R);
        else s.V = s.n * R * s.T / (p * 1000) * 1000;
      }
      const ok = s.V >= LIM.V[0] - 1e-9 && s.V <= LIM.V[1] + 1e-9 && s.T >= LIM.T[0] - 1e-9 && s.T <= LIM.T[1] + 1e-9 && pOf(s.n, s.T, s.V) <= PMAX;
      if (!ok) Object.assign(s, old);
      else if (key === 'n') trace = [];
      else if (s.lock) { if (!trace.length) trace.push(old); trace.push({ V: s.V, T: s.T, n: s.n }); if (trace.length > 400) trace.shift(); }
      sync(); all();
    };
    const sv = slider(st.panel, { label: 'Volume V', min: 0.5, max: 4, step: 0.1, value: s.V, unit: 'L', colour: C.s, onInput: v => { sweep = false; tryChange('V', v); } });
    const stt = slider(st.panel, { label: 'Temperature T', min: 100, max: 600, step: 10, value: s.T, unit: 'K', colour: C.Q, onInput: v => { sweep = false; tryChange('T', v); } });
    const sn = slider(st.panel, { label: 'Amount n', min: 0.05, max: 0.2, step: 0.01, value: s.n, unit: 'mol', colour: C.m, onInput: v => { sweep = false; tryChange('n', v); } });
    const ro = readout(st.panel, [{ key: 'p', label: 'Pressure p', colour: C.F }, { key: 'pv', label: 'pV', colour: C.ax }, { key: 'n', label: 'Amount n', colour: C.m }]);
    const nt = note(st.panel, '');
    function sync() {
      Object.keys(segBtns).forEach(k => segBtns[k].setAttribute('aria-pressed', String(k === s.lock)));
      sv.set(s.V); stt.set(s.T); sn.set(s.n);
      sv.el.querySelector('input').disabled = s.lock === 'V';
      stt.el.querySelector('input').disabled = s.lock === 'T';
      nt.set(NOTES[s.lock]);
    }
    /* the slow to-and-fro of the free quantity: one swing every 8 s about where the gas started */
    let sweep = st.mode === 'learn', V0 = s.V, T0 = s.T, ph = 0;
    const run = loop(st, dt => {
      if (sweep && dt) {
        ph += dt; const w = ph * Math.PI * 2 / 8, r2 = x => Math.round(x * 100) / 100;
        if (s.lock === 'T') tryChange('V', r2(V0 * (1 + 0.45 * Math.sin(w))));
        else if (s.lock === 'p' || s.lock === 'V') tryChange('T', Math.round(T0 * (1 + 0.33 * Math.sin(w))));
        else { tryChange('T', Math.round(T0 * (1 + 0.3 * Math.sin(w)))); tryChange('V', r2(V0 * (1 + 0.3 * Math.sin(w + 1.3)))); }
      }
      placeDots(dt);
    });
    run.button(st.panel);
    sync(); all();
    if (!st.reduced) run.play();
    return { destroy() { run.pause(); } };
  }
};
