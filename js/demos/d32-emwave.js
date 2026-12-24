/* Demonstration 32: Electromagnetic waves (sóng điện từ). An electric field E and a magnetic field B oscillate at right
   angles to each other and to the direction of travel, in phase, and the pattern moves at c = 3 × 10⁸ m/s (in a vacuum,
   and very nearly in air). E is drawn up and down in the plane of the screen; B is drawn in and out of it (the slanted
   plane), so that E × B points along the travel. A slider sets the frequency f from radio waves to gamma rays;
   λ = c ÷ f, and the spectrum bar marks where the wave sits. The wave on the screen is not to scale: real wavelengths
   go from kilometres (radio) to less than 10⁻¹¹ m (gamma rays), so the drawing only shrinks as f grows. */
import { C, ATLAS, SKY, JADE, el, layer, part, label, sym, line, rect, circle, path, arrow, slider, buttons, readout, note, loop, fmt } from './kit.js';

const CL = 3e8;                                   /* m/s */
const LMIN = 5, LMAX = 21;                        /* the spectrum bar: log₁₀ f from 10⁵ Hz to 10²¹ Hz */
const BX0 = 20, BX1 = 340, BY = 240, BH = 18;
const bx = lf => BX0 + (lf - LMIN) / (LMAX - LMIN) * (BX1 - BX0);
/* bands by frequency (Hz); the boundaries are approximate and the bands overlap a little in real life */
const BANDS = [
  { id: 'radio-waves', name: 'radio waves', short: 'radio', lo: LMIN, hi: Math.log10(3e8), fill: JADE[0] },
  { id: null, name: 'microwaves', short: 'microwaves', lo: Math.log10(3e8), hi: Math.log10(3e11), fill: ATLAS[3] },
  { id: null, name: 'infrared', short: 'infrared', lo: Math.log10(3e11), hi: Math.log10(3.9e14), fill: ATLAS[1] },
  { id: 'visible-light', name: 'visible light', short: '', lo: Math.log10(3.9e14), hi: Math.log10(7.9e14), fill: null },
  { id: null, name: 'ultraviolet', short: 'UV', lo: Math.log10(7.9e14), hi: Math.log10(3e16), fill: ATLAS[4] },
  { id: 'x-rays', name: 'X-rays', short: 'X-rays', lo: Math.log10(3e16), hi: Math.log10(3e19), fill: SKY },
  { id: null, name: 'gamma rays', short: 'γ rays', lo: Math.log10(3e19), hi: LMAX, fill: ATLAS[0] }
];
/* soft tints of the colours of light, red to violet */
const RAINBOW = ['#f4a3a3', '#f7c38f', '#f6e98f', '#bfe3b4', '#a9d3ef', '#b9b4ec', '#d8b4ee'];
const band = lf => BANDS.find(b => lf >= b.lo && lf < b.hi) || BANDS[BANDS.length - 1];
/* a length in metres in a unit a student knows */
function len(m) {
  if (m >= 1000) return fmt(m / 1000, 3) + ' km';
  if (m >= 1) return fmt(m, 3) + ' m';
  if (m >= 1e-3) return fmt(m * 1e3, 3) + ' mm';
  if (m >= 1e-6) return fmt(m * 1e6, 3) + ' μm';
  if (m >= 1e-9) return fmt(m * 1e9, 3) + ' nm';
  return fmt(m, 2) + ' m';
}

export const demo = {
  id: 'd32', name: 'Electromagnetic waves', vi: 'Sóng điện từ', zone: 'magnetism', h: 320,
  parts: [
    { id: 'e-field-wave', en: 'the electric field E, oscillating' },
    { id: 'b-field-wave', en: 'the magnetic field B, oscillating at right angles to E' },
    { id: 'travel-direction', en: 'the direction of travel, at the speed of light c' },
    { id: 'wavelength', en: 'wavelength λ' },
    { id: 'spectrum', en: 'the electromagnetic spectrum' },
    { id: 'radio-waves', en: 'radio waves' },
    { id: 'visible-light', en: 'visible light' },
    { id: 'x-rays', en: 'X-rays' }
  ],
  mount(st) {
    const s = Object.assign({ lf: 14.7 }, st.setup);   /* log₁₀ f: 5 × 10¹⁴ Hz, green-yellow light */
    if (st.mode === 'practice') s.lf = 14.7;
    let ph = 0;
    const YC = 108, AE = 54, AB = 44, DZ = [-0.5, 0.39], X0 = 40, X1 = 318;
    const wave = layer(st.svg), spec = layer(st.svg);

    function drawWave() {
      wave.replaceChildren();
      rect(wave, 6, 8, 348, 206, { fill: '#f4f1ea', r: 14 });
      const f = Math.pow(10, s.lf), lam = CL / f;
      const lpx = 150 - (s.lf - LMIN) / (LMAX - LMIN) * 110;      /* on the screen: not to scale */
      const k = 2 * Math.PI / lpx;
      const psi = x => k * (x - X0) - ph;
      /* the travel axis and its arrow */
      line(wave, X0 - 16, YC, X1, YC, C.ax, { w: 1.2 });
      const tg = part(el(wave, 'g'), 'travel-direction');
      arrow(tg, X1, YC, 350, YC, C.v, { w: 2.6 });
      label(tg, 346, YC + 16, 'c', { size: 12, italic: true, colour: C.v, anchor: 'end' });
      /* B: in and out of the screen (the slanted plane), drawn first so E stays in front */
      const bg = part(el(wave, 'g'), 'b-field-wave'), bpts = [], ept = [];
      for (let x = X0; x <= X1; x += 2) { const b = AB * Math.sin(psi(x)); bpts.push([x + b * DZ[0], YC + b * DZ[1]]); }
      path(bg, [[X0, YC]].concat(bpts, [[X1, YC]]), C.field, { fill: SKY, close: true, opacity: 0.6 });
      for (let x = X0 + 6; x <= X1; x += 12) { const b = AB * Math.sin(psi(x)); if (Math.abs(b) > 3) line(bg, x, YC, x + b * DZ[0], YC + b * DZ[1], C.field, { w: 1, opacity: 0.55 }); }
      path(bg, bpts, C.field, { w: 1.8, dash: '5 3' });
      /* E: up and down, in the plane of the screen */
      const eg = part(el(wave, 'g'), 'e-field-wave');
      for (let x = X0; x <= X1; x += 2) ept.push([x, YC - AE * Math.sin(psi(x))]);
      path(eg, [[X0, YC]].concat(ept, [[X1, YC]]), C.field, { fill: ATLAS[4], close: true, opacity: 0.45 });
      for (let x = X0 + 6; x <= X1; x += 12) { const e = AE * Math.sin(psi(x)); if (Math.abs(e) > 3) line(eg, x, YC, x, YC - e, C.field, { w: 1, opacity: 0.6 }); }
      path(eg, ept, C.field, { w: 2.4 });
      /* the crests of E, to name the fields and to mark one wavelength */
      const crests = []; for (let n = -2; n < 40; n++) { const x = X0 + (ph + Math.PI / 2 + 2 * Math.PI * n) / k; if (x > X0 + 4 && x < X1 - 4) crests.push(x); }
      if (crests.length) {
        sym(eg, crests[0] - 10, YC - AE + 8, 'E', C.field, { anchor: 'end' });
        const xb = crests[0] + AB * DZ[0];
        sym(bg, xb - 6, YC + AB * DZ[1] + 12, 'B', C.field, { anchor: 'end' });
      }
      const wg = part(el(wave, 'g'), 'wavelength');
      const pair = crests.findIndex((x, i) => i + 1 < crests.length && crests[i + 1] - x > 20);
      if (pair >= 0) {
        const xa = crests[pair], xc = crests[pair + 1], y = YC - AE - 14;
        line(wg, xa, y - 5, xa, YC - AE - 4, C.ax, { w: 1 }); line(wg, xc, y - 5, xc, YC - AE - 4, C.ax, { w: 1 });
        arrow(wg, (xa + xc) / 2, y, xc, y, C.ax, { w: 1.4 }); arrow(wg, (xa + xc) / 2, y, xa, y, C.ax, { w: 1.4 });
        sym(wg, (xa + xc) / 2, y - 9, 'λ', C.ax);
      }
      /* the numbers */
      label(wave, 16, 22, 'f = ' + fmt(f, 2) + ' Hz', { size: 10.5, anchor: 'start', weight: 700 });
      label(wave, 344, 22, 'λ = c ÷ f = ' + len(lam), { size: 10.5, anchor: 'end', weight: 700 });
      label(wave, 16, 196, 'E ⊥ B, and both ⊥ the direction of travel', { size: 9.5, anchor: 'start', colour: C.muted });
      label(wave, 344, 196, 'c = 3 × 10⁸ m/s', { size: 10, anchor: 'end', colour: C.v, weight: 700 });
      ro.set('f', fmt(f, 2) + ' Hz'); ro.set('l', len(lam)); ro.set('b', band(s.lf).name);
    }
    function drawSpectrum() {
      spec.replaceChildren();
      const sg = part(el(spec, 'g'), 'spectrum');
      label(spec, BX0, 226, 'The electromagnetic spectrum', { size: 10, anchor: 'start', weight: 700, colour: C.ax });
      BANDS.forEach(b => {
        const g = part(el(sg, 'g'), b.id), x0 = bx(b.lo), x1 = bx(b.hi);
        if (b.fill) rect(g, x0, BY, x1 - x0, BH, { fill: b.fill });
        else RAINBOW.forEach((c, i) => rect(g, x0 + (x1 - x0) * i / RAINBOW.length, BY - 3, (x1 - x0) / RAINBOW.length + 0.3, BH + 6, { fill: c }));
        if (b.short) label(g, (x0 + x1) / 2, BY + BH / 2 + 0.5, b.short, { size: 9.5, colour: C.ink });
        else {
          const xm = (x0 + x1) / 2;
          line(g, xm, BY + BH, xm, 282, C.ax, { w: 1 });
          label(g, xm, 290, 'visible light', { size: 9.5, colour: C.ink });
        }
      });
      rect(sg, BX0, BY, BX1 - BX0, BH, { stroke: C.ax, w: 1.2 });
      for (let lf = 5; lf <= 21; lf += 4) {
        line(sg, bx(lf), BY + BH, bx(lf), BY + BH + 4, C.ax, { w: 1 });
        label(spec, bx(lf), BY + BH + 12, '10' + String(lf).split('').map(d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join(''), { size: 9.5, weight: 400, colour: C.muted, cls: 'tick' });
      }
      label(spec, BX1, 226, 'f (Hz)', { size: 9.5, anchor: 'end', italic: true, colour: C.ax, cls: 'axis' });
      label(spec, BX0, 306, '← longer λ', { size: 9.5, anchor: 'start', colour: C.muted });
      label(spec, BX1, 306, 'higher f, more energy →', { size: 9.5, anchor: 'end', colour: C.muted });
      /* where this wave is */
      const mx = bx(s.lf);
      line(spec, mx, BY - 5, mx, BY + BH + 2, C.ink, { w: 1.4 });
      el(spec, 'path', { d: `M${mx - 5} ${BY - 11}L${mx + 5} ${BY - 11}L${mx} ${BY - 4}Z`, fill: C.ink });
    }
    function draw() { drawWave(); drawSpectrum(); }

    const ro = readout(st.panel, [{ key: 'f', label: 'frequency f' }, { key: 'l', label: 'λ = c ÷ f' }, { key: 'b', label: 'kind of wave' }]);
    note(st.panel, 'Every electromagnetic wave travels at c = 3 × 10⁸ m/s in a vacuum. The wave on the picture is not to scale: real wavelengths go from kilometres to less than 10⁻¹¹ m.');
    const sl = slider(st.panel, { label: 'Frequency f', min: LMIN, max: LMAX, step: 0.1, value: s.lf, onInput: v => { s.lf = v; showF(); draw(); } });
    const showF = () => { const v = sl.el.querySelector('.ctl-val'); if (v) v.textContent = fmt(Math.pow(10, s.lf), 2) + ' Hz'; };
    showF();
    const go = lf => { s.lf = lf; sl.set(lf); showF(); draw(); };
    buttons(st.panel, [
      { label: 'FM radio', onClick: () => go(8) },
      { label: 'Wi-Fi', onClick: () => go(Math.log10(2.4e9)) },
      { label: 'Light', onClick: () => go(Math.log10(5.5e14)) },
      { label: 'X-ray', onClick: () => go(Math.log10(3e18)) }
    ]);
    const lp = loop(st, dt => { if (!dt) return; ph += 3.2 * dt; draw(); });
    lp.button(st.panel);
    draw();
    return { destroy() { lp.pause(); } };
  }
};
