/* Demonstration 27: Power and energy. An electric kettle on the 220 V mains, through an electricity meter. The kettle
   draws I = P ÷ U; its heating element gives out Q = I²Rt, which warms the water (no heat lost, for simplicity) until
   it boils and the kettle switches itself off. The meter counts the energy in kWh, and the cost is worked out at an
   example price per kWh. Time runs fast (× 30 for the kettle, × 3600 for the lamp). Mains is alternating current;
   220 V and the current shown are its effective (rms) values, so P = UI still holds for a heater. */
import { C, SKY, ATLAS, el, layer, part, label, sym, line, rect, circle, path, arrow, slider, toggle, readout, note, loop, rest, fmt } from './kit.js';
import { wire, current } from './ckit.js';

const U = 220, MASS = 1.5, CW = 4200, T0 = 25;

/* a wavy heat arrow going up from (x, y) */
function heatArrow(g, x, y, len) {
  let d = `M${x} ${y}`; const n = 3, s = len / n;
  for (let i = 0; i < n; i++) d += ` q${i % 2 ? -5 : 5} ${-s / 2} 0 ${-s}`;
  el(g, 'path', { d, fill: 'none', stroke: C.Q, 'stroke-width': 2.2, 'stroke-linecap': 'round' });
  el(g, 'path', { d: `M${x - 4} ${y - len + 5}L${x} ${y - len - 2}L${x + 4} ${y - len + 5}Z`, fill: C.Q });
}
const clock = t => { const m = Math.floor(t / 60), sec = Math.round(t % 60); return t >= 3600 ? fmt(t / 3600, 3) + ' h' : m + ' min ' + (sec < 10 ? '0' : '') + sec + ' s'; };

export const demo = {
  id: 'd27', name: 'Power and energy', vi: 'Công suất và điện năng tiêu thụ', zone: 'circuits', h: 300,
  parts: [
    { id: 'socket', en: 'socket: the 220 V mains supply' },
    { id: 'cable', en: 'cable (connecting wires)' },
    { id: 'current', en: 'current I = P ÷ U' },
    { id: 'kettle', en: 'electric kettle' },
    { id: 'element', en: 'heating element (resistance R)' },
    { id: 'heat', en: 'heat Q = I²Rt' },
    { id: 'water', en: 'water being heated' },
    { id: 'meter', en: 'electricity meter (kWh)' },
    { id: 'cost', en: 'cost of the energy used' }
  ],
  mount(st) {
    const s = Object.assign({ P: 1800, lamp: false, price: 2500 }, st.setup);
    let t = 0, kWh = 0, temp = T0, on = true;
    if (st.mode === 'practice') { t = 120; kWh = s.P * t / 3.6e6; temp = T0 + s.P * t / (MASS * CW); }
    const power = () => (on ? (s.lamp ? 60 : s.P) : 0);
    const g0 = layer(st.svg);

    function draw() {
      g0.replaceChildren();
      const P = power(), I = P / U, Rr = U * U / (s.lamp ? 60 : s.P), Q = I * I * Rr * t;
      /* the meter, at the top left */
      const mg = part(el(g0, 'g'), 'meter');
      rect(mg, 12, 12, 128, 64, { fill: '#fff', stroke: C.ax, r: 8 });
      label(mg, 76, 25, 'electricity meter', { size: 10, colour: C.ax });
      rect(mg, 22, 34, 108, 30, { fill: '#e7efe9', stroke: C.ax, r: 4, w: 1 });
      label(mg, 30, 49, fmt(kWh, kWh < 0.1 ? 2 : 3) + ' kWh', { size: 13, weight: 700, colour: C.E, anchor: 'start' });
      /* the mains comes in through the meter to the socket */
      wire(g0, [[40, 76], [40, 120]]);
      label(g0, 46, 98, 'mains', { size: 9.5, weight: 400, colour: C.muted, anchor: 'start' });
      const sg = part(el(g0, 'g'), 'socket');
      rect(sg, 16, 120, 60, 52, { fill: '#fff', stroke: C.ax, r: 8 });
      circle(sg, 36, 140, 4, { fill: C.ink }); circle(sg, 56, 140, 4, { fill: C.ink });
      label(sg, 46, 160, 'U = 220 V', { size: 10, weight: 700 });
      /* the cable to the kettle */
      const cg = part(el(g0, 'g'), 'cable');
      el(cg, 'path', { d: 'M76 146 H128 Q140 146 140 158 V206 Q140 218 152 218 H178', fill: 'none', stroke: C.ink, 'stroke-width': 3.2, 'stroke-linecap': 'round' });
      const ig = part(el(g0, 'g'), 'current');
      if (on) { current(ig, 92, 146, 116, 146, {}); sym(ig, 104, 132, 'I = ' + fmt(I, 3) + ' A', C.I, { size: 11 }); }
      else { circle(ig, 104, 146, 2.5, { fill: C.I }); label(ig, 104, 132, 'I = 0', { size: 11, colour: C.I }); }
      if (s.lamp) {
        /* a lamp instead of the kettle */
        const kg = part(el(g0, 'g'), 'kettle');
        if (on) { circle(kg, 240, 140, 52, { fill: ATLAS[0], opacity: 0.45 }); circle(kg, 240, 140, 36, { fill: ATLAS[0], opacity: 0.6 }); }
        circle(kg, 240, 140, 30, { fill: '#fffbe0', stroke: C.ax, w: 1.8 });
        rect(kg, 226, 168, 28, 30, { fill: '#d9d5d0', stroke: C.ax, r: 3 });
        path(kg, [[178, 218], [240, 218], [240, 198]], C.ink, { w: 3.2 });
        const fg = part(el(kg, 'g'), 'element');
        path(fg, [[230, 168], [232, 140], [236, 132], [240, 140], [244, 132], [248, 140], [250, 168]], C.Q, { w: 2 });
        label(kg, 240, 226, 'lamp, 220 V – 60 W', { size: 10.5, weight: 700 });
        const hg = part(el(g0, 'g'), 'heat');
        if (on) { heatArrow(hg, 290, 120, 34); heatArrow(hg, 190, 120, 34); }
        label(g0, 240, 242, 'most of its energy becomes heat, not light', { size: 9.5, weight: 400, colour: C.muted });
      } else {
        const kg = part(el(g0, 'g'), 'kettle');
        el(kg, 'path', { d: 'M184 214 L194 108 Q240 98 286 108 L296 214 Z', fill: '#fff', stroke: C.ax, 'stroke-width': 1.8, 'stroke-linejoin': 'round' });
        el(kg, 'path', { d: 'M292 124 Q324 128 322 160 Q320 192 297 198', fill: 'none', stroke: C.ax, 'stroke-width': 6, 'stroke-linecap': 'round' });
        el(kg, 'path', { d: 'M192 130 L168 112 L163 118 L188 146', fill: '#fff', stroke: C.ax, 'stroke-width': 1.8, 'stroke-linejoin': 'round' });
        rect(kg, 214, 96, 52, 10, { fill: '#d9d5d0', stroke: C.ax, r: 4 });
        rect(kg, 176, 214, 128, 10, { fill: C.ink, r: 3 });
        /* water: blue, turning pink as it warms */
        const wg = part(el(g0, 'g'), 'water');
        const warm = Math.max(0, Math.min(1, (temp - T0) / (100 - T0)));
        el(wg, 'path', { d: 'M189.5 160 L289.3 160 L294 210 L186 210 Z', fill: warm > 0.5 ? ATLAS[1] : SKY, opacity: 0.55 + 0.35 * Math.abs(warm - 0.5) * 2 });
        label(wg, 240, 148, 'water ' + fmt(temp, 3) + ' °C', { size: 10.5, weight: 700, colour: warm > 0.5 ? C.Q : C.cold });
        const fg = part(el(g0, 'g'), 'element');
        const zig = []; for (let k = 0; k <= 10; k++) zig.push([200 + k * 8, k % 2 ? 198 : 206]);
        if (on) path(fg, zig, C.Q, { w: 7, opacity: 0.25 });
        path(fg, zig, on ? C.Q : C.ax, { w: 2.4 });
        const hg = part(el(g0, 'g'), 'heat');
        if (on) { heatArrow(hg, 216, 194, 22); heatArrow(hg, 264, 194, 22); }
        else circle(hg, 240, 190, 2.5, { fill: C.Q });
        if (temp >= 100) label(g0, 240, 84, 'boiled: the kettle switches off', { size: 10, colour: C.ok });
        label(g0, 240, 238, 'kettle, 220 V – ' + s.P + ' W', { size: 10.5, weight: 700 });
      }
      /* numbers on the picture */
      label(g0, 350, 24, 'P = UI = ' + fmt(P, 4) + ' W', { size: 11, weight: 700, colour: C.E, anchor: 'end' });
      label(g0, 350, 42, 't = ' + clock(t), { size: 10.5, anchor: 'end' });
      label(g0, 350, 60, 'Q = I²Rt = ' + fmt(Q / 1000, 3) + ' kJ', { size: 10.5, colour: C.Q, anchor: 'end' });
      const cg2 = part(el(g0, 'g'), 'cost');
      rect(cg2, 12, 256, 336, 36, { fill: '#fff', stroke: C.ax, r: 8 });
      label(cg2, 24, 268, 'Cost = ' + fmt(kWh, 3) + ' kWh × ' + s.price + ' đ ≈ ' + fmt(Math.round(kWh * s.price), 4) + ' đ', { size: 11, weight: 700, anchor: 'start' });
      label(cg2, 24, 283, 'at an example price of ' + s.price + ' đ per kWh', { size: 9.5, weight: 400, colour: C.muted, anchor: 'start' });
      ro.set('I', fmt(I, 3) + ' A'); ro.set('R', fmt(Rr, 3) + ' Ω'); ro.set('Q', fmt(Q, 3) + ' J'); ro.set('kWh', fmt(kWh, 3) + ' kWh = ' + fmt(kWh * 3.6e6, 3) + ' J');
    }
    const reset = () => { t = 0; kWh = 0; temp = T0; on = true; draw(); };
    toggle(st.panel, { label: 'A 60 W lamp instead of the kettle', value: s.lamp, onChange: v => { s.lamp = v; lp.pause(); reset(); } });
    slider(st.panel, { label: 'Kettle power P', min: 1000, max: 2200, step: 100, value: s.P, unit: 'W', colour: C.E, onInput: v => { s.P = v; draw(); } });
    slider(st.panel, { label: 'Example price', min: 1500, max: 4000, step: 100, value: s.price, unit: 'đ/kWh', sf: 4, onInput: v => { s.price = v; draw(); } });
    const ro = readout(st.panel, [{ key: 'I', label: 'I = P ÷ U', colour: C.I }, { key: 'R', label: 'R = U² ÷ P' }, { key: 'Q', label: 'Q = I²Rt', colour: C.Q }, { key: 'kWh', label: 'Energy A = UIt', colour: C.E }]);
    note(st.panel, 'Time runs fast: × 30 for the kettle, × 3600 for the lamp. 1 kWh = 3.6 × 10⁶ J. The kettle is taken to lose no heat; real kettles lose some, so they take a little longer.');
    /* once the kettle has boiled and switched off, rest a moment and boil it again (autoplay only) */
    const wait = rest(st, 2);
    const lp = loop(st, dt => {
      if (!s.lamp && !on && wait(dt)) { reset(); return; }
      const k = s.lamp ? 3600 : 30, ds = dt * k, P = power();
      t += ds; kWh += P * ds / 3.6e6;
      if (!s.lamp && on) { temp += P * ds / (MASS * CW); if (temp >= 100) { temp = 100; on = false; } }
      draw();
    });
    lp.button(st.panel, [{ label: 'Reset', onClick: () => { lp.pause(); reset(); } }]);
    draw();
    return { destroy() { lp.pause(); } };
  }
};
