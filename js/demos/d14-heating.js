/* Demonstration 14: Heating curve. Ice at −20 °C is heated at a steady power P until it is steam at
   120 °C (in a closed vessel). Sloping parts: Q = mcΔT. Flat parts: the temperature stays the same while
   the state changes, Q = mλ (melting at 0 °C) and Q = mL (boiling at 100 °C). */
import { C, SKY, el, layer, part, label, line, rect, circle, path, graph, slider, readout, note, loop, rest, fmt } from './kit.js';

const CI = 2100, CW = 4200, CS = 2000, LF = 3.34e5, LV = 2.26e6, T0 = -20, T9 = 120;
const ICE = '#eef7fb', STEAM = '#b9c3c9';
const SEGS = [
  { id: 'ice-warming', name: 'Ice warming', f: 'Q = mcΔT' },
  { id: 'melting', name: 'Melting', f: 'Q = mλ' },
  { id: 'water-warming', name: 'Water warming', f: 'Q = mcΔT' },
  { id: 'boiling', name: 'Boiling', f: 'Q = mL' },
  { id: 'steam-warming', name: 'Steam warming', f: 'Q = mcΔT' }
];
const sup = n => String(n).split('').map(ch => '⁰¹²³⁴⁵⁶⁷⁸⁹'['0123456789'.indexOf(ch)] || (ch === '-' ? '⁻' : ch)).join('');

export const demo = {
  id: 'd14', name: 'Heating curve', vi: 'Đường đun nóng nước đá', zone: 'thermal', h: 270,
  parts: [
    { id: 'heater', en: 'heater (power P)' },
    { id: 'ice-warming', en: 'ice warming up' },
    { id: 'melting', en: 'melting' },
    { id: 'water-warming', en: 'water warming up' },
    { id: 'boiling', en: 'boiling' },
    { id: 'steam-warming', en: 'steam warming up' },
    { id: 'melting-point', en: 'melting point' },
    { id: 'boiling-point', en: 'boiling point' },
    { id: 'q-counter', en: 'heat supplied Q' }
  ],
  mount(st) {
    const s = Object.assign({ m: 0.5, P: 1000 }, st.setup);
    let Q = 0, qs, edges, Qtot;
    const bg = layer(st.svg), gl = layer(st.svg), cur = layer(st.svg), bk = layer(st.svg);

    function sums() {
      qs = [s.m * CI * (0 - T0), s.m * LF, s.m * CW * 100, s.m * LV, s.m * CS * (T9 - 100)];
      edges = [0]; qs.forEach(q => edges.push(edges[edges.length - 1] + q)); Qtot = edges[5];
    }
    const phase = q => { for (let i = 0; i < 5; i++) if (q < edges[i + 1]) return i; return 4; };
    function temp(q) {
      const i = phase(q), f = Math.min(1, (q - edges[i]) / qs[i]);
      return [T0 + 20 * f, 0, 100 * f, 100, 100 + 20 * f][i];
    }
    let gr, tmax;
    function axes() {
      gl.replaceChildren();
      const mins = Qtot / s.P / 60, step = [1, 2, 5, 10, 20, 50, 100, 200].find(x => mins / x <= 4.5);
      tmax = step * Math.ceil(mins / step);
      const xt = []; for (let x = 0; x < tmax - 1e-9; x += step) xt.push(x);
      /* the axes cross at −30 °C, so the time axis is not drawn along the 0 °C line */
      gr = graph(gl, { x: 158, y: 28, w: 180, h: 186, xmin: 0, xmax: tmax, ymin: 0, ymax: 160, xlabel: 'time (min)', ylabel: 't (°C)', xticks: xt, yticks: [] });
      const py0 = gr.py; gr.py = t => py0(t + 30);
      [-20, 0, 50, 100].forEach(t => { line(gl, gr.px(0), gr.py(t), gr.px(tmax), gr.py(t), C.hair, { w: 1 }); label(gl, gr.px(0) - 4, gr.py(t), fmt(t, 3), { size: 9, weight: 400, colour: C.muted, anchor: 'end', cls: 'tick' }); });
      const X = q => gr.px(q / s.P / 60);
      [['melting-point', 0, 'melting point 0 °C'], ['boiling-point', 100, 'boiling point 100 °C']].forEach(([pid, t, txt]) => {
        const g = part(el(gl, 'g'), pid);
        line(g, gr.px(0), gr.py(t), gr.px(tmax), gr.py(t), C.ax, { dash: '3 4', w: 1 });
        label(g, gr.px(tmax), gr.py(t) + 11, txt, { size: 10, anchor: 'end', colour: C.ax });
      });
      /* the whole curve: one part per stage (a light guide in Learn, solid in Practice) */
      SEGS.forEach((sg, i) => {
        const g = part(el(gl, 'g'), sg.id), pts = [];
        for (let k = 0; k <= 10; k++) { const q = edges[i] + qs[i] * k / 10; pts.push([X(q), gr.py(temp(Math.min(q, Qtot - 1e-6)))]); }
        if (i === 4) pts[10][1] = gr.py(T9);
        el(g, 'path', { d: 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L'), stroke: 'transparent', 'stroke-width': 16, fill: 'none', class: 'hit' });
        path(g, pts, st.mode === 'practice' ? C.Q : C.ax, { w: st.mode === 'practice' ? 2.5 : 1.5, dash: st.mode === 'practice' ? null : '2 4', opacity: st.mode === 'practice' ? 1 : 0.55 });
        sg.mid = [(pts[0][0] + pts[10][0]) / 2, (pts[0][1] + pts[10][1]) / 2];
      });
    }

    function draw() {
      cur.replaceChildren(); bk.replaceChildren();
      const i = phase(Q), X = q => gr.px(q / s.P / 60);
      /* the curve so far, and the formula of each stage (the current one lit) */
      if (st.mode !== 'practice') {
        const pts = [];
        for (let k = 0; k <= 80; k++) { const q = Q * k / 80; pts.push([X(q), gr.py(temp(q))]); }
        path(cur, pts, C.Q, { w: 2.5 });
      }
      circle(cur, X(Q), gr.py(temp(Q)), 4, { fill: C.Q });
      [[1, 0, -12, 'Q = mλ'], [3, 0, -12, 'Q = mL'], [2, 8, 4, 'Q = mcΔT']].forEach(([k, dx, dy, txt]) => {
        const on = k === i;
        label(cur, SEGS[k].mid[0] + dx, SEGS[k].mid[1] + dy, txt, { size: on ? 12 : 10, colour: on ? C.Q : C.muted, italic: true, anchor: k === 2 ? 'start' : 'middle' });
      });
      /* the beaker: ice, water, steam */
      const BX = 30, BW = 84, BT = 92, BB = 196, f = Math.min(1, (Q - edges[i]) / qs[i]);
      const lvl = h => rect(bk, BX + 2, BB - h, BW - 4, h, { fill: SKY });
      const ice = n => { for (let k = 0; k < 4; k++) { const z = 22 * n; if (z > 2) rect(bk, BX + 8 + k * 18 + (22 - z) / 2, BB - 4 - z - (k % 2) * 6, z, z, { fill: ICE, stroke: C.cold, w: 1.2, r: 3 }); } };
      const steam = n => { for (let k = 0; k < n; k++) path(bk, [[BX + 18 + k * 16, BT + 30], [BX + 12 + k * 16, BT + 18], [BX + 20 + k * 16, BT + 6]], STEAM, { w: 2.5 }); };
      if (i === 0) ice(1);
      else if (i === 1) { lvl(40 * f); ice(1 - f * 0.9); }
      else if (i === 2) lvl(40);
      else if (i === 3) { lvl(40 * (1 - f)); for (let k = 0; k < 5; k++) circle(bk, BX + 14 + k * 14, BB - 8 - (k % 3) * 10, 2.5, { stroke: '#fff', w: 1.2 }); steam(Math.max(1, Math.round(f * 4))); }
      else steam(4);
      path(bk, [[BX, BT - 6], [BX, BB], [BX + BW, BB], [BX + BW, BT - 6]], C.ax, { w: 2 });
      line(bk, BX - 4, BT - 6, BX + BW + 4, BT - 6, C.ax, { w: 3 });   /* lid: closed vessel */
      label(bk, BX + BW / 2, BT - 18, SEGS[i].name, { size: 11, colour: C.ink });
      /* heater */
      const hg = part(el(bk, 'g'), 'heater');
      rect(hg, BX - 4, BB + 4, BW + 8, 12, { fill: '#f3b9d6', stroke: C.Q, r: 3 });
      const z = []; for (let k = 0; k <= 10; k++) z.push([BX + 2 + k * 8, BB + 10 + (k % 2 ? -3 : 3)]);
      path(hg, z, C.Q, { w: 1.5 });
      label(hg, BX + BW / 2, BB + 28, 'P = ' + fmt(s.P, 4) + ' W', { size: 10, colour: C.Q });
      /* Q counter */
      const qg = part(el(bk, 'g'), 'q-counter');
      rect(qg, 14, 26, 116, 26, { fill: '#fff', stroke: C.Q, r: 6 });
      label(qg, 72, 39, 'Q = ' + fmt(Q / 1000, 3) + ' kJ', { size: 12, colour: C.Q });
      ro.set('t', fmt(temp(Q), 3) + ' °C'); ro.set('q', fmt(Q / 1000, 3) + ' kJ'); ro.set('time', fmt(Q / s.P / 60, 3) + ' min');
      const sym = { 0: ['c', CI], 2: ['c', CW], 4: ['c', CS] };
      const sci = x => { const e = Math.floor(Math.log10(x)); return fmt(x / Math.pow(10, e), 3) + '×10' + sup(e); };
      const txt = sym[i] ? `${SEGS[i].name}: Q = mcΔT with c = ${sym[i][1]} J/(kg·K). Stage total ${sci(qs[i])} J.`
        : i === 1 ? `Melting at 0 °C: Q = mλ = ${fmt(s.m, 2)} × 3.34×10⁵ = ${sci(qs[1])} J. The temperature stays the same.`
          : `Boiling at 100 °C: Q = mL = ${fmt(s.m, 2)} × 2.26×10⁶ = ${sci(qs[3])} J. The temperature stays the same.`;
      nt.set(txt + ' (Water: c = 4200 J/(kg·K); some books use 4180.)');
    }

    const restart = () => { sums(); Q = st.mode === 'practice' ? edges[1] + qs[1] * 0.5 : 0; axes(); draw(); };
    slider(st.panel, { label: 'Mass m', min: 0.1, max: 1, step: 0.1, value: s.m, unit: 'kg', colour: C.m, onInput: v => { s.m = v; run.pause(); restart(); } });
    slider(st.panel, { label: 'Heater power P', min: 200, max: 2000, step: 100, value: s.P, unit: 'W', colour: C.Q, onInput: v => { s.P = v; run.pause(); restart(); } });
    const ro = readout(st.panel, [{ key: 't', label: 'Temperature', colour: C.Q }, { key: 'q', label: 'Heat Q', colour: C.Q }, { key: 'time', label: 'Time', colour: C.ax }]);
    const nt = note(st.panel, '');
    /* at the end: stop (Reduce Motion, or no autoplay), or rest a moment and heat again */
    const wait = rest(st, 1.8);
    const run = loop(st, dt => {
      if (Q >= Qtot) { if (!st.autoplay) { Q = 0; draw(); } else if (wait(dt)) { Q = 0; draw(); } return; }
      Q = Math.min(Qtot, Q + Qtot / 24 * dt); if (Q >= Qtot && !st.autoplay) run.pause(); draw();
    });
    run.button(st.panel, [{ label: 'Reset', onClick: () => { run.pause(); Q = 0; draw(); } }]);
    restart();
    return { destroy() { run.pause(); } };
  }
};
