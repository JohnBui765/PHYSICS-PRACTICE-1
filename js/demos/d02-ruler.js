/* Demonstration 2: Ruler and reading. A rod against a ruler; the magnifier shows the end of the rod
   against the smallest divisions. The reading is taken to the nearest half division, and the
   instrument uncertainty is half a division (sai số dụng cụ). */
import { C, ATLAS, el, layer, part, label, line, rect, path, slider, toggle, readout, note, fmt } from './kit.js';

const X0 = 26, PX = 4.4, RY = 172, RH = 34;          /* main ruler: x of 0 mm, px per mm, top, height */
const IN = { x: 86, y: 10, w: 250, h: 112 }, IC = IN.x + IN.w / 2, IPX = 22;   /* inset: 22 px per division */
const MAX = 70;

export const demo = {
  id: 'd02', name: 'Ruler and reading', vi: 'Thước và cách đọc số đo', zone: 'foundations', h: 252,
  parts: [
    { id: 'object', en: 'the object being measured' },
    { id: 'zero-mark', en: 'zero mark' },
    { id: 'smallest-division', en: 'smallest division' },
    { id: 'reading', en: 'the reading' },
    { id: 'uncertainty', en: 'uncertainty (± half a division)' },
    { id: 'sig-figs', en: 'the result with its significant figures' },
    { id: 'ruler', en: 'the ruler (measuring instrument)' },
    { id: 'relative-error', en: 'relative error δ' }
  ],
  mount(st) {
    const s = Object.assign({ L: 43.4, fine: true, start: 0 }, st.setup);
    const bg = layer(st.svg), fg = layer(st.svg);

    /* the main ruler (drawn once) */
    const rul = part(el(bg, 'g'), 'ruler');
    rect(rul, X0 - 10, RY, MAX * PX + 20, RH, { fill: C.paper, stroke: C.ax, w: 1.2, r: 3 });
    const marksMain = layer(rul);
    const zg = part(el(bg, 'g'), 'zero-mark');
    line(zg, X0, RY, X0, RY + 16, C.ax, { w: 2.4 });
    label(zg, X0, RY + 25, '0', { size: 10, weight: 700, colour: C.ax, cls: 'tick' });
    rect(zg, X0 - 6, RY, 12, 30, { fill: 'transparent' });

    const clipId = 'd02clip' + Math.floor(Math.random() * 1e6);
    el(el(bg, 'clipPath', { id: clipId }), 'rect', { x: IN.x, y: IN.y, width: IN.w, height: IN.h, rx: 10 });
    const lens = layer(fg), inset = layer(fg), box = layer(fg);
    inset.setAttribute('clip-path', `url(#${clipId})`);

    const div = () => (s.fine ? 1 : 10);           /* smallest division, mm */
    const rd = x => Math.round(x / (div() / 2)) * (div() / 2);

    function drawMain() {
      marksMain.replaceChildren();
      for (let mm = 1; mm <= MAX; mm++) {
        const cm = mm % 10 === 0, half = mm % 5 === 0;
        if (!s.fine && !cm) continue;
        const x = X0 + mm * PX;
        line(marksMain, x, RY, x, RY + (cm ? 14 : half ? 9 : 5), C.ax, { w: cm ? 1.4 : 0.9 });
        if (cm && mm < MAX) label(marksMain, x, RY + 25, String(mm / 10), { size: 10, weight: 400, colour: C.muted, cls: 'tick' });
      }
      label(marksMain, X0 + MAX * PX, RY + 25, 'cm', { size: 10, weight: 400, colour: C.muted, cls: 'tick' });
    }

    function draw() {
      lens.replaceChildren(); inset.replaceChildren(); box.replaceChildren();
      const a = s.start, b = s.start + s.L, d = div(), ra = rd(a), rb = rd(b);
      const xa = X0 + a * PX, xb = X0 + b * PX;
      /* the rod on the main ruler */
      const og = part(el(lens, 'g'), 'object');
      rect(og, xa, RY - 15, xb - xa, 14, { fill: ATLAS[3], stroke: C.m, w: 1.2, r: 3 });
      /* the region the magnifier shows */
      const ipm = s.fine ? IPX : 6, half = IN.w / 2 / ipm;
      const l0 = Math.max(X0 - 8, X0 + (b - half) * PX), l1 = Math.min(X0 + MAX * PX + 8, X0 + (b + half) * PX);
      rect(lens, l0, RY - 18, l1 - l0, RH + 18, { stroke: C.muted, w: 1, r: 3 });
      line(lens, l0, RY - 18, IN.x + 6, IN.y + IN.h, C.hair, { w: 1 });
      line(lens, l1, RY - 18, IN.x + IN.w - 6, IN.y + IN.h, C.hair, { w: 1 });

      /* the magnifier */
      rect(inset, IN.x, IN.y, IN.w, IN.h, { fill: C.paper });
      const ix = mm => IC + (mm - b) * ipm, top = IN.y + 62;
      rect(inset, IN.x, top, IN.w, IN.h, { fill: C.paper, stroke: C.ax, w: 1.2 });
      const first = Math.floor((b - half) / d) - 1;
      for (let k = first; k * d <= b + half + d; k++) {
        if (k < 0) continue;
        const mm = k * d, big = mm % 10 === 0, mid = mm % 5 === 0;
        line(inset, ix(mm), top, ix(mm), top + (big ? 26 : mid ? 18 : 12), C.ax, { w: big ? 1.6 : 1.1 });
        if (big || (!s.fine)) label(inset, ix(mm), top + 36, s.fine ? String(mm / 10) : String(mm / 10), { size: 10, weight: 400, colour: C.muted, cls: 'tick' });
      }
      /* uncertainty band and reading */
      const ug = part(el(inset, 'g'), 'uncertainty');
      rect(ug, ix(rb - d / 2), top - 44, d * ipm, 44 + 14, { fill: C.s, opacity: 0.14 });
      line(ug, ix(rb - d / 2), top - 44, ix(rb - d / 2), top + 14, C.s, { w: 1, dash: '3 2' });
      line(ug, ix(rb + d / 2), top - 44, ix(rb + d / 2), top + 14, C.s, { w: 1, dash: '3 2' });
      label(ug, ix(rb + d / 2) + 4, top - 36, '± ' + fmt(d / 2, 2) + ' mm', { size: 10, anchor: 'start', colour: C.s });
      /* the rod's end, magnified */
      rect(inset, IN.x - 4, top - 18, ix(b) - IN.x + 4, 17, { fill: ATLAS[3], stroke: C.m, w: 1.4, r: 3 });
      const rg = part(el(inset, 'g'), 'reading');
      path(rg, [[ix(rb), top - 2], [ix(rb) - 5, top - 11], [ix(rb) + 5, top - 11]], C.s, { fill: C.s, close: true });
      line(rg, ix(rb), top - 2, ix(rb), top + 22, C.s, { w: 1.6 });
      label(rg, ix(rb) - 6, top - 40, fmt(rb, 4) + ' mm', { size: 11, weight: 700, colour: C.s, anchor: 'end' });
      /* one smallest division, bracketed */
      const k0 = s.fine ? Math.floor(rb / d) + 3 : Math.round(rb / d), x1 = ix(k0 * d), x2 = ix((k0 + 1) * d);
      const sg = part(el(inset, 'g'), 'smallest-division');
      path(sg, [[x1, top - 2], [x1, top - 7], [x2, top - 7], [x2, top - 2]], C.ax, { w: 1.4 });
      rect(sg, x1, top - 12, x2 - x1, 12, { fill: 'transparent' });
      label(sg, (x1 + x2) / 2, top - 15, s.fine ? '1 mm' : '1 cm', { size: 10, colour: C.ax });
      rect(box, IN.x, IN.y, IN.w, IN.h, { stroke: C.muted, w: 1.2, r: 10 });

      /* the result line */
      const L = rb - ra, dL = s.start ? d : d / 2, u = s.fine ? 1 : 10, un = s.fine ? 'mm' : 'cm';
      const dp = s.fine ? 1 : 1, vText = (L / u).toFixed(dp), uText = (dL / u).toFixed(dp);
      const nsf = vText.replace('.', '').replace(/^0+/, '').length;
      const fg2 = part(el(box, 'g'), 'sig-figs');
      rect(fg2, 30, 216, 300, 30, { fill: C.paper, stroke: C.hair, r: 8 });
      label(fg2, 180, 231, `L = (${vText} ± ${uText}) ${un}  ·  ${nsf} significant figures`, { size: 11, colour: C.ink });
      const eg = part(el(box, 'g'), 'relative-error');
      rect(eg, 6, 14, 72, 34, { fill: C.paper, stroke: C.hair, r: 8 });
      label(eg, 42, 31, 'δ = ' + fmt(dL / L * 100, 2) + ' %', { size: 11, colour: C.ink, cls: 'tick' });
      ro.set('r', (s.start ? fmt(rb, 4) + ' − ' + fmt(ra, 4) + ' = ' : '') + fmt(L, 4) + ' mm');
      ro.set('u', '± ' + fmt(dL, 2) + ' mm');
      ro.set('d', fmt(dL / L * 100, 2) + ' %');
      nt.set(s.start ? 'The rod starts at 1 cm, not at zero: L = end − start. Two readings, so the uncertainties add: ΔL = ' + fmt(d / 2, 2) + ' + ' + fmt(d / 2, 2) + ' = ' + fmt(d, 2) + ' mm.'
        : 'Read to the nearest half division. The uncertainty is half the smallest division: ± ' + fmt(d / 2, 2) + ' mm.');
    }

    slider(st.panel, { label: 'Length of the rod', min: 5, max: 55, step: 0.1, value: s.L, unit: 'mm', colour: C.m, onInput: v => { s.L = v; draw(); } });
    toggle(st.panel, { label: 'Millimetre scale (off: centimetres only)', value: s.fine, onChange: v => { s.fine = v; drawMain(); draw(); } });
    toggle(st.panel, { label: 'Start the rod at 1 cm', value: !!s.start, onChange: v => { s.start = v ? 10 : 0; draw(); } });
    const ro = readout(st.panel, [{ key: 'r', label: 'Reading', colour: C.s }, { key: 'u', label: 'Absolute error ΔL', colour: C.s }, { key: 'd', label: 'Relative error δ' }]);
    const nt = note(st.panel, '');
    drawMain(); draw();
    return { destroy() {} };
  }
};
