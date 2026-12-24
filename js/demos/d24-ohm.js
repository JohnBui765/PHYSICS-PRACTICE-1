/* Demonstration 24: Ohm's law bench. A battery, a switch, a rheostat and an ammeter in series with the component under
   test; a voltmeter across the component. Move the rheostat to change U and watch I; Take a reading (or Play) puts the
   point on the I–U graph. A fixed resistor gives a straight line through the origin (Ohm's law, R = U ÷ I constant);
   a filament lamp gives a curve, because its resistance rises as it heats up. The battery is taken as ideal (r = 0). */
import { C, el, layer, part, label, sym, line, rect, circle, graph, handle, slider, toggle, buttons, readout, note, loop, fmt } from './kit.js';
import { wire, dot, cell, resistor, rheostat, lamp, sw, meter, current } from './ckit.js';

const EMF = 6, RFIX = 12, RBMAX = 200;
const L = 40, R = 320, T = 36, B = 120, JL = 128, JR = 232, VY = 160;     /* the circuit's frame and junctions */
const RX0 = 232, RX1 = 288;                                                 /* the rheostat's box, for the grip */
/* the lamp: R = 2 + 20 I (cold about 2 Ω, 12 Ω at its rated 6 V, 0.5 A); in series with the rheostat Rb:
   EMF = I Rb + 2 I + 20 I², solved for I */
const lampI = rb => (-(2 + rb) + Math.sqrt((2 + rb) * (2 + rb) + 80 * EMF)) / 40;

export const demo = {
  id: 'd24', name: 'Ohm\u2019s law bench', vi: 'Thí nghiệm định luật Ôm', zone: 'circuits', h: 336,
  parts: [
    { id: 'battery', en: 'battery (source)' },
    { id: 'switch', en: 'switch' },
    { id: 'rheostat', en: 'rheostat (variable resistor)' },
    { id: 'ammeter', en: 'ammeter (in series)' },
    { id: 'voltmeter', en: 'voltmeter (in parallel, across the component)' },
    { id: 'component', en: 'the component being tested' },
    { id: 'junction', en: 'junction' },
    { id: 'current', en: 'current I' },
    { id: 'iu-graph', en: 'I–U graph' },
    { id: 'readings', en: 'readings (U, I)' },
    { id: 'characteristic', en: 'I–U characteristic' }
  ],
  mount(st) {
    const s = Object.assign({ comp: 'resistor', rb: 40, closed: true }, st.setup);
    let pts = [];
    const state = rb => {
      if (!s.closed) return { U: 0, I: 0 };
      const I = s.comp === 'lamp' ? lampI(rb) : EMF / (RFIX + rb);
      return { I, U: s.comp === 'lamp' ? I * (2 + 20 * I) : I * RFIX };
    };
    if (st.mode === 'practice') { s.rb = 6; pts = [150, 80, 40, 20, 10, 4].map(rb => state(rb)); }
    else pts = [state(s.rb)];

    const circ = layer(st.svg), gr = layer(st.svg), top = layer(st.svg);
    function drawCircuit() {
      circ.replaceChildren();
      const { U, I } = state(s.rb);
      wire(circ, [[L, T], [L, B], [R, B], [R, T]]);
      wire(circ, [[JL, B], [JL, VY], [JR, VY], [JR, B]]);
      cell(part(el(circ, 'g'), 'battery'), L, T, 132, T, { n: 2, text: 'ℰ = 6 V', size: 10 });
      sw(part(el(circ, 'g'), 'switch'), 132, T, 196, T, { closed: s.closed, text: 'K', italic: true });
      line(circ, 196, T, RX0 - 4, T, C.ink, { w: 2 });
      rheostat(part(el(circ, 'g'), 'rheostat'), RX0 - 4, T, RX1 + 4, T, { len: RX1 - RX0, text: 'rheostat' });
      line(circ, RX1 + 4, T, R, T, C.ink, { w: 2 });
      meter(part(el(circ, 'g'), 'ammeter'), R, T, R, B, 'A', { reading: fmt(I, 3) + ' A', side: -1 });
      const cg = part(el(circ, 'g'), 'component');
      if (s.comp === 'lamp') lamp(cg, JL, B, JR, B, { glow: Math.min(1, U * I / 2.4), text: 'filament lamp', side: -1 });
      else resistor(cg, JL, B, JR, B, { text: 'R = 12 Ω', side: -1 });
      meter(part(el(circ, 'g'), 'voltmeter'), JL, VY, JR, VY, 'V', { reading: fmt(U, 3) + ' V', side: 1 });
      const jg = part(el(circ, 'g'), 'junction');
      dot(jg, JL, B); dot(jg, JR, B);
      const ig = part(el(circ, 'g'), 'current');
      if (s.closed) {
        current(ig, L, 68, L, 86, { label: 'I', side: -1 });
        current(ig, 80, B, 100, B, {});
        current(ig, R, 108, R, 92, {});
      } else circle(ig, L, 77, 2.5, { fill: C.I });
    }
    let grip;
    function drawGraph() {
      gr.replaceChildren();
      const g = graph(gr, { x: 48, y: 204, w: 270, h: 104, xmin: 0, xmax: 7, ymin: 0, ymax: 0.62, xticks: [0, 1, 2, 3, 4, 5, 6], yticks: [0, 0.2, 0.4, 0.6], xlabel: 'U (V)', ylabel: 'I (A)', part: 'iu-graph' });
      const ch = part(el(gr, 'g'), 'characteristic');
      const curve = [];
      if (s.comp === 'lamp') for (let I = 0; I <= 0.505; I += 0.01) curve.push([I * (2 + 20 * I), I]);
      else curve.push([0, 0], [6.3, 6.3 / RFIX]);
      g.plot(curve, C.muted, { w: 1.6, dash: '5 4', into: ch });
      label(ch, s.comp === 'lamp' ? 300 : 262, s.comp === 'lamp' ? 262 : 212, s.comp === 'lamp' ? 'curve' : 'straight line', { size: 9.5, weight: 400, colour: C.muted, anchor: 'end' });
      const rg = part(el(gr, 'g'), 'readings');
      pts.forEach(p => circle(rg, g.px(p.U), g.py(p.I), 3.6, { fill: C.I }));
      const now = state(s.rb);
      circle(gr, g.px(now.U), g.py(now.I), 6, { stroke: C.I, w: 1.6 });
    }
    function drawGrip() { if (grip) grip.move(RX0 + (RX1 - RX0) * s.rb / RBMAX, T + 30); }
    function show() {
      const { U, I } = state(s.rb);
      ro.set('U', fmt(U, 3) + ' V'); ro.set('I', fmt(I, 3) + ' A'); ro.set('R', I > 0 ? fmt(U / I, 3) + ' Ω' : '—');
      nt.set(s.comp === 'lamp'
        ? 'Filament lamp: as I grows the filament gets hotter, so R = U ÷ I rises and the graph bends over. The lamp does not obey Ohm\u2019s law.'
        : 'Fixed resistor: R = U ÷ I stays 12 Ω, so the points lie on a straight line through the origin. That is Ohm\u2019s law: I = U ÷ R.');
    }
    function draw() { drawCircuit(); drawGraph(); drawGrip(); show(); sl.set(s.rb); }
    const take = () => { const p = state(s.rb); if (p.I > 0 && !pts.some(q => Math.abs(q.U - p.U) < 0.04)) pts.push(p); draw(); };

    if (st.mode === 'learn') grip = handle(st, top, RX0 + (RX1 - RX0) * s.rb / RBMAX, T + 30, x => { s.rb = Math.round(Math.max(0, Math.min(RBMAX, (x - RX0) / (RX1 - RX0) * RBMAX)) / 2) * 2; draw(); }, { colour: C.ax });
    const sl = slider(st.panel, { label: 'Rheostat', min: 0, max: RBMAX, step: 2, value: s.rb, unit: 'Ω', onInput: v => { s.rb = v; draw(); } });
    toggle(st.panel, { label: 'Filament lamp instead of the resistor', value: s.comp === 'lamp', onChange: on => { s.comp = on ? 'lamp' : 'resistor'; pts = []; draw(); } });
    toggle(st.panel, { label: 'Switch closed', value: s.closed, onChange: on => { s.closed = on; draw(); } });
    const ro = readout(st.panel, [{ key: 'U', label: 'Voltmeter U' }, { key: 'I', label: 'Ammeter I', colour: C.I }, { key: 'R', label: 'R = U ÷ I' }]);
    const nt = note(st.panel, '');
    /* Play sweeps the rheostat from high to low resistance, taking a reading on the way */
    let since = 0;
    const lp = loop(st, dt => {
      since += dt;
      if (since < 0.45) return;
      since = 0;
      s.rb = s.rb <= 0 ? RBMAX : Math.max(0, s.rb > 40 ? s.rb - 40 : s.rb > 10 ? s.rb - 10 : s.rb - 4);
      if (s.rb === RBMAX) pts = [];
      take();
    });
    lp.button(st.panel, [{ label: 'Take a reading', onClick: take }, { label: 'Clear graph', onClick: () => { pts = []; draw(); } }]);
    draw();
    return { destroy() { lp.pause(); } };
  }
};
