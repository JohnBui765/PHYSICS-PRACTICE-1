/* Demonstration 15: Mixing hot and cold water. Before (top): two beakers. After pouring (bottom): heat
   flows from the hot water to the cold water until both reach the same temperature t.
   With no losses, heat given out = heat taken in: m₁c(t₁ − t) = m₂c(t − t₂). */
import { C, SKY, GROUND, el, layer, part, label, line, rect, path, arrow, slider, readout, note, loop, rest, fmt } from './kit.js';

const CW = 4200, HOT = '#f3b9d6';
const mixHex = (a, b, f) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - f) + parseInt(b.substr(i, 2), 16) * f).toString(16).padStart(2, '0')).join('');

/* a small thermometer: bulb at (x, yb), scale 0–100 °C over len */
function thermometer(g, x, yb, len, t) {
  rect(g, x - 4, yb - len, 8, len, { fill: '#fff', stroke: C.ax, w: 1.2, r: 4 });
  el(g, 'circle', { cx: x, cy: yb + 3, r: 6, fill: C.Q, stroke: C.ax, 'stroke-width': 1.2 });
  const h = Math.max(0, Math.min(1, t / 100)) * (len - 4);
  rect(g, x - 2, yb - h, 4, h + 2, { fill: C.Q });
}

export const demo = {
  id: 'd15', name: 'Mixing hot and cold water', vi: 'Trộn nước nóng và nước lạnh', zone: 'thermal', h: 280,
  parts: [
    { id: 'hot-beaker', en: 'hot water (gives out heat)' },
    { id: 'cold-beaker', en: 'cold water (takes in heat)' },
    { id: 'heat-flow', en: 'heat flow from hot to cold' },
    { id: 'final-temp', en: 'final (equilibrium) temperature' },
    { id: 'thermometer', en: 'thermometer' },
    { id: 'mixture', en: 'the mixture' },
    { id: 'insulation', en: 'insulating jacket (no heat lost to the surroundings)' }
  ],
  mount(st) {
    const s = Object.assign({ m1: 0.2, t1: 80, m2: 0.3, t2: 20 }, st.setup);
    let tau = st.mode === 'practice' ? 0.6 : 0;
    const top = layer(st.svg), mix = layer(st.svg);
    const tf = () => (s.m1 * s.t1 + s.m2 * s.t2) / (s.m1 + s.m2);

    function beaker(g, x, y, w, h, fill, lvl) {
      rect(g, x + 2, y + h - lvl, w - 4, lvl, { fill });
      path(g, [[x, y], [x, y + h], [x + w, y + h], [x + w, y]], C.ax, { w: 2 });
    }
    function drawTop() {
      top.replaceChildren();
      label(top, 180, 14, 'Before', { size: 11, colour: C.muted });
      [[s.m1, s.t1, 24, HOT, 'hot-beaker', '₁'], [s.m2, s.t2, 256, SKY, 'cold-beaker', '₂']].forEach(([m, t, x, fill, pid, k]) => {
        const g = part(el(top, 'g'), pid);
        beaker(g, x, 30, 70, 64, fill, 14 + m * 80);
        label(g, x + 35, 106, `m${k} = ${fmt(m, 2)} kg`, { size: 10, colour: C.m });
        label(g, x + 35, 120, `t${k} = ${fmt(t, 3)} °C`, { size: 10, colour: C.Q });
      });
      /* pouring into the mixing beaker */
      path(top, [[96, 62], [130, 72], [150, 150]], C.muted, { w: 1.3, dash: '3 4' });
      path(top, [[254, 62], [226, 72], [200, 150]], C.muted, { w: 1.3, dash: '3 4' });
    }
    function draw() {
      mix.replaceChildren();
      const t = tf(), e = Math.exp(-tau), th = t + (s.t1 - t) * e, tc = t - (t - s.t2) * e;
      const X = 130, Y = 158, Wd = 100, H = 100, lvl = 14 + (s.m1 + s.m2) * 55, f = s.m1 / (s.m1 + s.m2);
      label(mix, X - 12, Y + 24, 'After', { size: 11, colour: C.muted, anchor: 'end' });
      label(mix, X - 12, Y + 38, 'pouring', { size: 11, colour: C.muted, anchor: 'end' });
      /* hot part and cold part of the mixture, their colours meeting as they reach t */
      const ins = part(el(mix, 'g'), 'insulation');
      path(ins, [[X - 4, Y + 8], [X - 4, Y + H + 4], [X + Wd + 4, Y + H + 4], [X + Wd + 4, Y + 8]], GROUND, { w: 7 });
      label(ins, X + Wd + 10, Y + H - 4, 'insulated', { size: 9, weight: 500, anchor: 'start', colour: C.muted });
      const mid = mixHex(HOT, SKY, 1 - f), mx = part(el(mix, 'g'), 'mixture');
      rect(mx, X + 2, Y + H - lvl, (Wd - 4) * f, lvl, { fill: mixHex(mid, HOT, e) });
      rect(mx, X + 2 + (Wd - 4) * f, Y + H - lvl, (Wd - 4) * (1 - f), lvl, { fill: mixHex(mid, SKY, e) });
      path(mix, [[X, Y], [X, Y + H], [X + Wd, Y + H], [X + Wd, Y]], C.ax, { w: 2 });
      /* heat flows hot → cold; the arrow thins as the temperatures meet */
      const hx = X + (Wd - 4) * f, ay = Y + H - lvl / 2, d = (th - tc) / Math.max(1, s.t1 - s.t2);
      arrow(mix, hx - 26, ay, hx + 26, ay, C.Q, { part: 'heat-flow', label: 'Q', w: 1.2 + 3.5 * d, side: -1 });
      label(mix, X + 18, Y + H + 15, fmt(th, 3) + ' °C', { size: 10, colour: C.Q });
      label(mix, X + Wd - 26, Y + H + 15, fmt(tc, 3) + ' °C', { size: 10, colour: C.cold });
      /* a thermometer in the cold part: it rises to the final temperature t, marked on its scale */
      const tg = part(el(mix, 'g'), 'thermometer'), TX = X + Wd - 12, TB = Y + H - 12, TL = 112;
      thermometer(tg, TX, TB, TL, tc);
      const fg = part(el(mix, 'g'), 'final-temp'), fy = TB - t / 100 * (TL - 4);
      line(fg, TX - 8, fy, TX + 12, fy, C.ax, { w: 2 });
      label(fg, TX + 16, fy, 't = ' + fmt(t, 3) + ' °C', { size: 11, anchor: 'start', colour: C.ax });
      const Qg = s.m1 * CW * (s.t1 - th), Qr = s.m2 * CW * (tc - s.t2);
      ro.set('t', fmt(t, 3) + ' °C'); ro.set('qg', fmt(Qg / 1000, 3) + ' kJ'); ro.set('qr', fmt(Qr / 1000, 3) + ' kJ');
    }
    const redo = () => { drawTop(); draw(); };
    slider(st.panel, { label: 'Hot water m₁', min: 0.1, max: 0.5, step: 0.05, value: s.m1, unit: 'kg', colour: C.m, onInput: v => { s.m1 = v; tau = 0; redo(); } });
    slider(st.panel, { label: 'Hot water t₁', min: 50, max: 100, step: 5, value: s.t1, unit: '°C', colour: C.Q, onInput: v => { s.t1 = v; tau = 0; redo(); } });
    slider(st.panel, { label: 'Cold water m₂', min: 0.1, max: 0.5, step: 0.05, value: s.m2, unit: 'kg', colour: C.m, onInput: v => { s.m2 = v; tau = 0; redo(); } });
    slider(st.panel, { label: 'Cold water t₂', min: 0, max: 40, step: 5, value: s.t2, unit: '°C', colour: C.cold, onInput: v => { s.t2 = v; tau = 0; redo(); } });
    const ro = readout(st.panel, [{ key: 't', label: 'Final t', colour: C.ax }, { key: 'qg', label: 'Heat given out', colour: C.Q }, { key: 'qr', label: 'Heat taken in', colour: C.cold }]);
    note(st.panel, 'Q given out = Q taken in: m₁c(t₁ − t) = m₂c(t − t₂), so t = (m₁t₁ + m₂t₂) ÷ (m₁ + m₂) when both are water. No heat is lost.');
    /* at the end: stop (Reduce Motion, or no autoplay), or rest a moment and mix again */
    const wait = rest(st, 1.8);
    const run = loop(st, dt => {
      if (tau >= 7) { if (!st.autoplay || wait(dt)) { tau = 0; draw(); } return; }
      tau += dt * 0.8; if (tau >= 7) { tau = 7; if (!st.autoplay) run.pause(); } draw();
    }, { playLabel: 'Mix' });
    run.button(st.panel, [{ label: 'Reset', onClick: () => { run.pause(); tau = 0; draw(); } }]);
    redo();
    return { destroy() { run.pause(); } };
  }
};
