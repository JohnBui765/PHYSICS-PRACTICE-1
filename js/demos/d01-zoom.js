/* Demonstration 1: Powers of ten. One scale from an atom (10⁻¹⁰ m) to a galaxy (10²¹ m). The window shows
   what fills the view at the chosen power; the overview strip below shows every object, the SI prefixes and
   where you are. */
import { C, ATLAS, SKY, JADE, GROUND, el, layer, part, label, line, rect, circle, path, slider, readout, note, loop, toSvg, fmt } from './kit.js';

const LO = -10, HI = 21, SX = 18, SW = 324;          /* overview strip: x of 10^LO and its width */
const sx = e => SX + (e - LO) / (HI - LO) * SW;
const WIN = { x: 10, y: 8, w: 340, h: 140 }, CX = 180, CY = 74, UNIT = 150;   /* UNIT px = 10^n m in the window */
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const pow = n => '10' + String(n).split('').map(c => SUP[c]).join('');
const PREFIX = [
  { id: 'prefix-giga', e: 9, s: 'G', name: 'giga' }, { id: 'prefix-mega', e: 6, s: 'M', name: 'mega' },
  { id: 'prefix-kilo', e: 3, s: 'k', name: 'kilo' }, { id: 'prefix-centi', e: -2, s: 'c', name: 'centi' },
  { id: 'prefix-milli', e: -3, s: 'm', name: 'milli' }, { id: 'prefix-micro', e: -6, s: 'µ', name: 'micro' },
  { id: 'prefix-nano', e: -9, s: 'n', name: 'nano' }
];
/* size in metres (log10), name, row of its name on the strip */
const OBJ = [
  { id: 'obj-galaxy', e: 21, name: 'galaxy', row: 1, anchor: 'end' }, { id: 'obj-earth', e: 7.1, name: 'Earth', row: 0 },
  { id: 'obj-mountain', e: 3.9, name: 'mountain', row: 1 }, { id: 'obj-person', e: 0.23, name: 'person', row: 0 },
  { id: 'obj-ant', e: -2.3, name: 'ant', row: 1 }, { id: 'obj-cell', e: -5, name: 'cell', row: 0 },
  { id: 'obj-virus', e: -7, name: 'virus', row: 1 }, { id: 'obj-atom', e: -10, name: 'atom', row: 0, anchor: 'start' }
];

/* each object drawn in a box of side d centred on (x, y) */
function drawObj(g, id, x, y, d) {
  const r = d / 2, o = { stroke: C.m, w: 1.2 };
  if (id === 'obj-galaxy') {
    el(g, 'ellipse', { cx: x, cy: y, rx: r, ry: r * 0.45, fill: ATLAS[4], stroke: C.m, 'stroke-width': 1 });
    circle(g, x, y, r * 0.16, { fill: ATLAS[3] });
    path(g, [[x - r * 0.8, y + r * 0.1], [x - r * 0.4, y - r * 0.25], [x + r * 0.2, y - r * 0.2]], C.m, { w: 1, opacity: 0.6 });
    path(g, [[x + r * 0.8, y - r * 0.1], [x + r * 0.4, y + r * 0.25], [x - r * 0.2, y + r * 0.2]], C.m, { w: 1, opacity: 0.6 });
  } else if (id === 'obj-earth') {
    circle(g, x, y, r, Object.assign({ fill: SKY }, o));
    el(g, 'ellipse', { cx: x - r * 0.3, cy: y - r * 0.2, rx: r * 0.32, ry: r * 0.45, fill: JADE[2] });
    el(g, 'ellipse', { cx: x + r * 0.35, cy: y + r * 0.3, rx: r * 0.28, ry: r * 0.22, fill: JADE[2] });
  } else if (id === 'obj-mountain') {
    path(g, [[x - r, y + r * 0.5], [x, y - r * 0.5], [x + r, y + r * 0.5]], C.m, { fill: ATLAS[2], stroke: true, close: true, w: 1.2 });
    path(g, [[x - r * 0.25, y - r * 0.25], [x, y - r * 0.5], [x + r * 0.25, y - r * 0.25]], C.m, { fill: C.paper, stroke: true, close: true, w: 1 });
  } else if (id === 'obj-person') {
    circle(g, x, y - r * 0.8, r * 0.13, Object.assign({ fill: ATLAS[3] }, o));
    rect(g, x - r * 0.15, y - r * 0.64, r * 0.3, r * 0.75, { fill: ATLAS[3], stroke: C.m, w: 1.2, r: r * 0.08 });
    line(g, x - r * 0.08, y + r * 0.1, x - r * 0.1, y + r, C.m, { w: Math.max(1.2, r * 0.08) });
    line(g, x + r * 0.08, y + r * 0.1, x + r * 0.1, y + r, C.m, { w: Math.max(1.2, r * 0.08) });
  } else if (id === 'obj-ant') {
    [-0.6, 0, 0.55].forEach((k, i) => el(g, 'ellipse', { cx: x + k * r, cy: y, rx: r * (i === 1 ? 0.2 : 0.32), ry: r * 0.2, fill: C.m }));
    [-0.15, 0, 0.15].forEach(k => { line(g, x + k * r, y, x + k * r * 3, y + r * 0.45, C.m, { w: 1 }); line(g, x + k * r, y, x + k * r * 3, y - r * 0.45, C.m, { w: 1 }); });
  } else if (id === 'obj-cell') {
    el(g, 'ellipse', { cx: x, cy: y, rx: r, ry: r * 0.8, fill: ATLAS[1], stroke: C.m, 'stroke-width': 1.2 });
    circle(g, x + r * 0.15, y, r * 0.28, { fill: ATLAS[4], stroke: C.m, w: 1 });
  } else if (id === 'obj-virus') {
    for (let i = 0; i < 10; i++) { const t = i * Math.PI / 5; line(g, x + Math.cos(t) * r * 0.7, y + Math.sin(t) * r * 0.7, x + Math.cos(t) * r, y + Math.sin(t) * r, C.m, { w: 1.2 }); }
    circle(g, x, y, r * 0.7, Object.assign({ fill: JADE[1] }, o));
  } else {
    [0, 60, 120].forEach(a => el(g, 'ellipse', { cx: x, cy: y, rx: r, ry: r * 0.35, fill: 'none', stroke: C.m, 'stroke-width': 1, transform: `rotate(${a} ${x} ${y})` }));
    circle(g, x, y, Math.max(1.5, r * 0.12), { fill: C.m });
  }
}

export const demo = {
  id: 'd01', name: 'Powers of ten', vi: 'Các bậc độ lớn', zone: 'foundations', h: 300,
  parts: [
    { id: 'sci-notation', en: 'the length in scientific notation' },
    { id: 'scale-bar', en: 'scale bar' },
    { id: 'prefix-giga', en: 'giga (G, 10⁹)' }, { id: 'prefix-mega', en: 'mega (M, 10⁶)' }, { id: 'prefix-kilo', en: 'kilo (k, 10³)' },
    { id: 'prefix-centi', en: 'centi (c, 10⁻²)' }, { id: 'prefix-milli', en: 'milli (m, 10⁻³)' },
    { id: 'prefix-micro', en: 'micro (µ, 10⁻⁶)' }, { id: 'prefix-nano', en: 'nano (n, 10⁻⁹)' },
    { id: 'obj-galaxy', en: 'a galaxy' }, { id: 'obj-earth', en: 'the Earth' }, { id: 'obj-mountain', en: 'a mountain' },
    { id: 'obj-person', en: 'a person' }, { id: 'obj-ant', en: 'an ant' }, { id: 'obj-cell', en: 'a cell' },
    { id: 'obj-virus', en: 'a virus' }, { id: 'obj-atom', en: 'an atom' },
    { id: 'power-scale', en: 'a scale in powers of ten' }, { id: 'metre', en: '1 metre, the SI base unit of length' }
  ],
  mount(st) {
    const s = Object.assign({ n: st.mode === 'practice' ? 4 : 0.3 }, st.setup);
    let n = Math.max(LO, Math.min(HI, s.n)), dir = 1;

    const bg = layer(st.svg), view = layer(st.svg), sbL = layer(st.svg), strip = layer(st.svg), marks = layer(st.svg), fg = layer(st.svg);
    /* the window, clipped */
    const clipId = 'd01clip' + Math.floor(Math.random() * 1e6);
    el(el(bg, 'clipPath', { id: clipId }), 'rect', { x: WIN.x, y: WIN.y, width: WIN.w, height: WIN.h, rx: 12 });
    rect(bg, WIN.x, WIN.y, WIN.w, WIN.h, { fill: '#f4f8fa', stroke: C.hair, r: 12 });
    view.setAttribute('clip-path', `url(#${clipId})`); view.setAttribute('pointer-events', 'none');

    /* overview strip: decades, objects, prefixes */
    const Y = 240;
    const ps = part(el(strip, 'g'), 'power-scale');
    rect(ps, sx(LO), Y - 6, sx(HI) - sx(LO), 12, { fill: 'transparent' });
    line(ps, sx(LO), Y, sx(HI), Y, C.ax, { w: 1.5 });
    for (let e = LO; e <= HI; e++) line(ps, sx(e), Y - (e % 3 ? 2 : 4), sx(e), Y + (e % 3 ? 2 : 4), C.ax, { w: 1 });
    for (let e = -9; e <= HI; e += 3) if (e) label(ps, sx(e), Y + 13, String(e).replace('-', '−'), { size: 9, weight: 400, colour: C.muted, cls: 'tick' });
    const mg = part(el(strip, 'g'), 'metre');
    rect(mg, sx(0) - 10, Y + 6, 20, 14, { fill: 'transparent' });
    label(mg, sx(0), Y + 13, '1 m', { size: 9, weight: 700, colour: C.ax, cls: 'tick' });
    OBJ.forEach(o => {
      const g = part(el(strip, 'g'), o.id), x = sx(o.e);
      line(g, x, Y - 4, x, Y - 12, C.m, { w: 1 });
      drawObj(g, o.id, x, Y - 19, 12);
      label(g, x, o.row ? 211 : 199, o.name, { size: 10, anchor: o.anchor || 'middle', colour: C.m });
    });
    const chips = {};
    PREFIX.forEach(p => {
      const g = part(el(strip, 'g'), p.id), x = sx(p.e), cy = p.e === -2 ? Y + 48 : Y + 30;
      if (p.e === -2) line(g, x, Y + 4, x, cy - 7, C.ax, { w: 1, dash: '2 2' });
      chips[p.id] = circle(g, x, cy, 7.5, { fill: C.paper, stroke: C.ax, w: 1.2 });
      label(g, x, cy + 0.5, p.s, { size: 11, colour: C.ax });
    });

    /* the a × 10ⁿ readout */
    const sciG = part(el(fg, 'g'), 'sci-notation');
    rect(sciG, 70, 154, 220, 36, { fill: C.paper, stroke: C.hair, r: 8 });
    const sciT = label(sciG, 180, 166, '', { size: 14, weight: 700, colour: C.s, cls: 'tick' });
    const sciW = label(sciG, 180, 181, '', { size: 10, colour: C.muted });

    let zs = null;
    function nearPrefix() {
      let best = null;
      PREFIX.concat([{ e: 0, s: '', name: '' }]).forEach(p => { if (p.e <= Math.floor(n + 1e-9) && (!best || p.e > best.e)) best = p; });
      return best || PREFIX[PREFIX.length - 1];
    }
    function draw() {
      view.replaceChildren(); sbL.replaceChildren(); marks.replaceChildren();
      /* objects at their true size relative to the window, largest behind */
      let names = [];
      OBJ.slice().sort((a, b) => b.e - a.e).forEach(o => {
        const d = UNIT * Math.pow(10, o.e - n);
        if (d < 3 || d > 2500) return;
        drawObj(view, o.id, CX, CY, d);
        if (d < 400 && d > 12) names.push(o.name + ' ≈ ' + fmt(Math.pow(10, o.e), 1) + ' m');
      });
      names.forEach((t, i) => label(view, WIN.x + 12, WIN.y + 16 + i * 15, t, { size: 11, anchor: 'start', colour: C.m }));
      /* scale bar: 1 × 10^p m with p the power just below n */
      const p = Math.floor(n + 1e-9), len = UNIT * Math.pow(10, p - n);
      const sb = part(el(sbL, 'g'), 'scale-bar'), bx = WIN.x + 14, by = WIN.y + WIN.h - 14;
      rect(sb, bx - 4, by - 18, Math.max(len, 46) + 8, 26, { fill: C.paper, opacity: 0.85, r: 4 });
      line(sb, bx, by, bx + len, by, C.ax, { w: 2.5 });
      line(sb, bx, by - 4, bx, by + 4, C.ax, { w: 1.5 }); line(sb, bx + len, by - 4, bx + len, by + 4, C.ax, { w: 1.5 });
      label(sb, bx, by - 10, pow(p) + ' m', { size: 10, anchor: 'start', colour: C.ax });
      /* where we are on the strip */
      const x = sx(n);
      path(marks, [[x, Y - 2], [x - 5, Y + 6], [x + 5, Y + 6]], C.s, { fill: C.s, close: true });
      const pf = nearPrefix();
      PREFIX.forEach(q => chips[q.id].setAttribute('fill', q === pf ? JADE[1] : C.paper));
      sciT.textContent = '1 × ' + pow(p) + ' m';
      const k = Math.pow(10, p - pf.e);
      sciW.textContent = pf.s ? '= ' + fmt(k, 3) + ' ' + pf.s + 'm  (' + pf.name + 'metre' + (k === 1 ? ')' : 's)') : (p === 0 ? '= 1 metre (base unit)' : '= ' + fmt(k, 3) + ' m');
      ro.set('n', fmt(Math.pow(10, n), 2) + ' m'); if (zs) zs.set(Math.round(n * 20) / 20);
    }

    zs = slider(st.panel, { label: 'Power of ten', min: LO, max: HI, step: 0.05, value: n, colour: C.s, onInput: v => { n = v; run.pause(); draw(); } });
    const ro = readout(st.panel, [{ key: 'n', label: 'Width of the view', colour: C.s }]);
    note(st.panel, 'Each step to the right makes things 10 times bigger. Prefixes come every 3 powers: kilo = 10³, mega = 10⁶, milli = 10⁻³, micro = 10⁻⁶.');

    /* drag sideways on the window to zoom */
    const zoomHit = rect(bg, WIN.x, WIN.y, WIN.w, WIN.h, { fill: 'transparent' });
    let dragX = null;
    const down = e => { if (st.mode !== 'learn') return; dragX = toSvg(st.svg, e.clientX, e.clientY).x; zoomHit.setPointerCapture(e.pointerId); };
    const move = e => { if (dragX == null) return; const x = toSvg(st.svg, e.clientX, e.clientY).x; n = Math.max(LO, Math.min(HI, n - (x - dragX) / 40)); dragX = x; draw(); };
    zoomHit.addEventListener('pointerdown', down); zoomHit.addEventListener('pointermove', move);
    zoomHit.addEventListener('pointerup', () => { dragX = null; }); zoomHit.addEventListener('pointercancel', () => { dragX = null; });
    st.svg.insertBefore(bg, st.svg.firstChild);
    bg.appendChild(zoomHit);

    const run = loop(st, dt => {
      n += dir * dt * 1.6;
      if (n >= HI) { n = HI; dir = -1; } else if (n <= LO) { n = LO; dir = 1; }
      draw();
    });
    run.button(st.panel);
    draw();
    return { destroy() { run.pause(); } };
  }
};
