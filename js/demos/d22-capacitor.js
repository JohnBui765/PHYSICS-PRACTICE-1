/* Demonstration 22: Charging a capacitor. A battery (voltage U₀), a resistor R, a switch K₁ and a parallel-plate
   capacitor C in one loop; a second switch K₂ joins a lamp across the capacitor. Close K₁: charge flows on to the
   plates (+ on the plate joined to the battery's + terminal, − on the other), the voltage U across the capacitor
   rises towards U₀ and the current falls towards zero. Q = CU and the energy stored is W = ½CU². Press Discharge:
   K₁ opens, K₂ closes and the capacitor empties through the lamp in a short flash. The circuit symbols are drawn
   here, inside this module. */
import { C, NPOLE, SPOLE, el, layer, part, label, sym, line, rect, circle, path, arrow, graph, slider, buttons, readout, note, loop, rest, fmt } from './kit.js';

const RL = 200;                 /* the lamp's resistance (Ω): much less than R, so discharging is quick */
const YT = 30, YB = 168;        /* top and bottom wires */
const XL = 34, XC = 236, XR = 324;   /* battery, capacitor and lamp branches */
const PY1 = 86, PY2 = 112;      /* the capacitor's plates */

export const demo = {
  id: 'd22', name: 'Charging a capacitor', vi: 'Nạp điện và phóng điện cho tụ điện', zone: 'electric', h: 318,
  parts: [
    { id: 'battery', en: 'the battery (source)' },
    { id: 'resistor', en: 'the resistor R' },
    { id: 'switch', en: 'the switch K₁ (charging)' },
    { id: 'capacitor', en: 'the capacitor C' },
    { id: 'positive-plate', en: 'the positively charged plate (+Q)' },
    { id: 'negative-plate', en: 'the negatively charged plate (−Q)' },
    { id: 'dielectric', en: 'the insulator between the plates (dielectric)' },
    { id: 'current', en: 'the current in the circuit' },
    { id: 'discharge-switch', en: 'the switch K₂ (discharging)' },
    { id: 'lamp', en: 'the lamp' },
    { id: 'u-graph', en: 'graph of U across the capacitor against time' },
    { id: 'i-graph', en: 'graph of the current I against time' }
  ],
  mount(st) {
    const s = Object.assign({ U0: 9, C: 220, R: 10 }, st.setup);   /* V, μF, kΩ */
    /* state: 'open' (nothing happens), 'charge' (K₁ closed), 'discharge' (K₂ closed) */
    let mode = 'open', U = 0, t = 0, hist = [], U1 = 0;    /* U1: U when the present process began */
    const Cf = () => s.C * 1e-6, Rc = () => s.R * 1e3;
    const tau = () => (mode === 'discharge' ? RL : Rc()) * Cf();
    const I = () => (mode === 'charge' ? (s.U0 - U) / Rc() : mode === 'discharge' ? U / RL : 0);
    if (st.mode === 'practice') {
      mode = 'charge'; const T = Rc() * Cf();
      for (let k = 0; k <= 40; k++) { const tt = T * k / 40, u = s.U0 * (1 - Math.exp(-tt / T)); hist.push([tt, u, (s.U0 - u) / Rc()]); }
      t = T; U = s.U0 * (1 - Math.exp(-1));
    }

    const back = layer(st.svg), wires = layer(st.svg), cur = layer(st.svg), comp = layer(st.svg), gr = layer(st.svg);
    rect(back, 6, 6, 348, 182, { fill: '#f4f1ea', r: 14 });

    function drawCircuit() {
      wires.replaceChildren(); cur.replaceChildren(); comp.replaceChildren();
      const w = (pts) => path(wires, pts, C.ax, { w: 2 });
      /* the main loop: battery – R – K₁ – C – back */
      w([[XL, 84], [XL, YT], [70, YT]]); w([[132, YT], [158, YT]]); w([[196, YT], [XR, YT], [XR, 52]]);
      w([[XC, YT], [XC, PY1]]); w([[XC, PY2], [XC, YB]]);
      w([[XL, 106], [XL, YB], [XR, YB], [XR, 150]]); w([[XR, 82], [XR, 104]]);
      [[XC, YT], [XC, YB]].forEach(([x, y]) => circle(wires, x, y, 3, { fill: C.ax }));
      /* battery: the long line is + */
      const bg = part(el(comp, 'g'), 'battery');
      rect(bg, XL - 18, 84, 36, 22, { fill: 'transparent' });
      line(bg, XL - 15, 88, XL + 15, 88, C.ax, { w: 2.4 }); line(bg, XL - 8, 101, XL + 8, 101, C.ax, { w: 4.5 });
      line(bg, XL, 88, XL, 84, C.ax, { w: 2 }); line(bg, XL, 101, XL, 106, C.ax, { w: 2 });
      label(bg, XL + 20, 82, '+', { size: 11, weight: 700, colour: C.pos, cls: 'sign' });
      label(bg, XL + 16, 108, '−', { size: 11, weight: 700, colour: C.neg, cls: 'sign' });
      label(comp, XL + 6, 128, 'U₀ = ' + fmt(s.U0, 3) + ' V', { size: 10, anchor: 'start', colour: C.ax });
      /* resistor (a box, as in Vietnamese and British books) */
      const rg = part(el(comp, 'g'), 'resistor');
      rect(rg, 70, YT - 8, 62, 16, { fill: '#fff', stroke: C.ax, w: 2, r: 1 });
      label(comp, 101, YT + 20, 'R = ' + fmt(s.R, 3) + ' kΩ', { size: 10, colour: C.ax });
      /* K₁ */
      const sw = part(el(comp, 'g'), 'switch'), on1 = mode === 'charge';
      circle(sw, 160, YT, 3, { fill: '#fff', stroke: C.ax, w: 1.6 }); circle(sw, 194, YT, 3, { fill: '#fff', stroke: C.ax, w: 1.6 });
      line(sw, 162, YT, on1 ? 192 : 189, on1 ? YT - 1 : YT - 16, C.ax, { w: 2.2 });
      rect(sw, 156, YT - 20, 42, 26, { fill: 'transparent' });
      label(comp, 177, YT + 16, 'K₁', { size: 10, colour: C.ax });
      /* K₂ and the lamp */
      const s2 = part(el(comp, 'g'), 'discharge-switch'), on2 = mode === 'discharge';
      circle(s2, XR, 54, 3, { fill: '#fff', stroke: C.ax, w: 1.6 }); circle(s2, XR, 80, 3, { fill: '#fff', stroke: C.ax, w: 1.6 });
      line(s2, XR, 56, on2 ? XR : XR + 13, on2 ? 78 : 76, C.ax, { w: 2.2 });
      rect(s2, XR - 8, 48, 26, 36, { fill: 'transparent' });
      label(comp, XR - 10, 67, 'K₂', { size: 10, colour: C.ax, anchor: 'end' });
      const lg = part(el(comp, 'g'), 'lamp'), P = on2 ? U * U / RL : 0, Pmax = s.U0 * s.U0 / RL;
      const glow = Math.min(1, Math.sqrt(P / Pmax));
      if (glow > 0.02) circle(lg, XR, 127, 13 + 12 * glow, { fill: '#f6e98f', opacity: 0.35 + 0.6 * glow });
      circle(lg, XR, 127, 11, { fill: glow > 0.02 ? '#fff6c4' : '#fff', stroke: C.ax, w: 2 });
      line(lg, XR - 7.8, 119.2, XR + 7.8, 134.8, C.ax, { w: 1.6 }); line(lg, XR + 7.8, 119.2, XR - 7.8, 134.8, C.ax, { w: 1.6 });
      line(lg, XR, 104, XR, 116, C.ax, { w: 2 }); line(lg, XR, 138, XR, 150, C.ax, { w: 2 });
      label(comp, XR - 16, 127, 'lamp', { size: 10, anchor: 'end', colour: C.ax });
      /* the capacitor: two plates with an insulator between them, and the charge on each plate */
      const q = U / s.U0, n = Math.round(q * 6);
      const cg = part(el(comp, 'g'), 'capacitor');
      const dg = part(el(cg, 'g'), 'dielectric');
      rect(dg, XC - 34, PY1 + 3, 68, PY2 - PY1 - 6, { fill: '#e9e4da', opacity: 0.8 });
      const pp = part(el(cg, 'g'), 'positive-plate'), np = part(el(cg, 'g'), 'negative-plate');
      rect(pp, XC - 36, PY1 - 3, 72, 6, { fill: n ? NPOLE : '#fff', stroke: C.ax, w: 1.2, r: 1 });
      rect(np, XC - 36, PY2 - 3, 72, 6, { fill: n ? SPOLE : '#fff', stroke: C.ax, w: 1.2, r: 1 });
      for (let k = 0; k < n; k++) {
        const x = XC - 30 + k * 12;
        label(pp, x, PY1 - 11, '+', { size: 11, weight: 700, colour: C.pos, cls: 'sign' });
        label(np, x, PY2 + 11, '−', { size: 11, weight: 700, colour: C.neg, cls: 'sign' });
      }
      /* the field between the plates, while there is charge on them */
      if (n) for (let x = XC - 24; x <= XC + 24; x += 16) arrow(cg, x, PY1 + 4, x, PY2 - 4, C.field, { w: 1.2, opacity: 0.5 + 0.5 * q });
      label(comp, XC - 44, PY1 - 1, '+Q', { size: 10.5, anchor: 'end', colour: C.pos, italic: true });
      label(comp, XC - 44, PY2 + 2, '−Q', { size: 10.5, anchor: 'end', colour: C.neg, italic: true });
      label(comp, XC - 44, (PY1 + PY2) / 2 + 1, 'C = ' + fmt(s.C, 3) + ' μF', { size: 10, anchor: 'end', colour: C.ax });
      /* the current: conventional, from + round to − outside the battery; the arrow grows with I */
      const i = I(), i0 = Math.max(s.U0 / Rc(), 1e-9), g = part(el(cur, 'g'), 'current');
      const rel = mode === 'discharge' ? i / (s.U0 / RL) : i / i0, len = rel > 0.01 ? 12 + 26 * Math.min(1, rel) : 0;
      if (len > 2) {
        if (mode === 'charge') {
          arrow(g, 206, YT - 9, 206 + len, YT - 9, C.I, { w: 2.6 }); arrow(g, 190, YB + 9, 190 - len, YB + 9, C.I, { w: 2.6 });
          sym(g, 206 + len / 2, YT - 19, 'I', C.I, { size: 11 });
        } else {
          arrow(g, 262, YT - 9, 262 + len, YT - 9, C.I, { w: 2.6 }); arrow(g, 300, YB + 9, 300 - len, YB + 9, C.I, { w: 2.6 });
          sym(g, 262 + len / 2, YT - 19, 'I', C.I, { size: 11 });
        }
      } else circle(g, 206, YT - 9, 2.5, { fill: C.I });
    }
    function drawGraphs() {
      gr.replaceChildren();
      const T = Math.max(hist.length ? hist[hist.length - 1][0] : 0, 5 * tau(), 0.05);
      const ticks = [0, T / 2].map(x => +fmt(x, 2).replace(/\u2009/g, ''));
      const ug = graph(gr, { x: 34, y: 214, w: 118, h: 70, xmin: 0, xmax: T, ymin: 0, ymax: s.U0 * 1.1, xlabel: 't (s)', ylabel: 'U (V)', xticks: ticks, yticks: [0, s.U0], part: 'u-graph' });
      ug.plot(hist.map(h => [h[0], h[1]]), C.E, { w: 2 });
      const imax = Math.max(...hist.map(h => h[2]), s.U0 / Rc()) * 1.1;
      const ig = graph(gr, { x: 214, y: 214, w: 118, h: 70, xmin: 0, xmax: T, ymin: 0, ymax: imax * 1000, xlabel: 't (s)', ylabel: 'I (mA)', xticks: ticks, yticks: [0, +fmt(imax * 1000 / 1.1, 2)], part: 'i-graph' });
      ig.plot(hist.map(h => [h[0], h[2] * 1000]), C.I, { w: 2 });
      label(gr, 93, 312, mode === 'discharge' ? 'discharging' : 'charging', { size: 9.5, weight: 400, colour: C.muted, cls: 'tick' });
      label(gr, 273, 312, mode === 'discharge' ? 'through the lamp' : 'through R', { size: 9.5, weight: 400, colour: C.muted, cls: 'tick' });
    }
    function draw() {
      drawCircuit(); drawGraphs();
      const Q = Cf() * U;
      ro.set('U', fmt(U, 3) + ' V'); ro.set('Q', fmt(Q * 1e6, 3) + ' μC'); ro.set('W', fmt(0.5 * Cf() * U * U * 1000, 3) + ' mJ'); ro.set('I', fmt(I() * 1000, 3) + ' mA');
    }
    function start(m) { over = false; mode = m; t = 0; U1 = U; hist = [[0, U, I()]]; run.play(); draw(); tip(); }

    const ro = readout(st.panel, [{ key: 'U', label: 'U across C', colour: C.E }, { key: 'I', label: 'Current I', colour: C.I }, { key: 'Q', label: 'Charge Q = CU', colour: C.pos }, { key: 'W', label: 'Energy W = ½CU²', colour: C.E }]);
    buttons(st.panel, [
      { label: 'Close K₁ (charge)', onClick: () => start('charge') },
      { label: 'Discharge through the lamp', onClick: () => start('discharge') },
      { label: 'Empty it', onClick: () => { run.pause(); mode = 'open'; U = 0; t = 0; hist = []; draw(); tip(); } }
    ]);
    slider(st.panel, { label: 'Battery U₀', min: 3, max: 12, step: 1, value: s.U0, unit: 'V', onInput: v => { s.U0 = v; if (U > v) U = v; draw(); } });
    slider(st.panel, { label: 'Capacitance C', min: 100, max: 1000, step: 10, value: s.C, unit: 'μF', onInput: v => { s.C = v; draw(); } });
    slider(st.panel, { label: 'Resistance R', min: 1, max: 20, step: 1, value: s.R, unit: 'kΩ', onInput: v => { s.R = v; draw(); } });
    const nt = note(st.panel, '');
    const tip = () => nt.set(mode === 'discharge'
      ? 'K₂ closed: the stored energy goes into the lamp in a moment. A small resistance means a big current for a short time.'
      : mode === 'charge' ? 'Charge flows on to the plates; U rises towards U₀ while I falls to zero. Q = CU and W = ½CU².'
        : 'Close K₁ to charge the capacitor. Charge cannot cross the insulator: it piles up on the plates.');

    /* when a charge or a discharge is over: stop (Reduce Motion, or no autoplay), or rest and do the other one,
       so the capacitor charges through R and empties through the lamp by itself, again and again */
    const wait = rest(st, 1.6);
    let over = false;
    const run = loop(st, dt => {
      if (mode === 'open') { start('charge'); return; }
      if (over) { if (wait(dt)) { over = false; start(mode === 'charge' ? 'discharge' : 'charge'); } return; }
      if (!dt) return;
      t += dt;
      const T = tau(), target = mode === 'charge' ? s.U0 : 0;
      U = target + (U - target) * Math.exp(-dt / T);
      hist.push([t, U, I()]);
      if (hist.length > 600) hist = hist.filter((h, i) => i % 2 === 0);
      if (t > 5 * T && Math.abs(U - target) < 0.01 * s.U0) { U = target; hist.push([t, U, I()]); if (st.autoplay) over = true; else run.pause(); }
      draw();
    });
    run.button(st.panel);
    void U1;
    tip(); draw();
    return { destroy() { run.pause(); } };
  }
};
