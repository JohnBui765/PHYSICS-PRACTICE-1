/* Demonstration 20: Field lines. One or two point charges (+ alone, − alone, + and −, + and +) and the field lines
   they make: the lines leave + charges and end on − charges (or run off the picture), they never cross, and they
   crowd together where the field is strong. A small positive test charge can be dragged anywhere; its arrow is the
   electric field E there, the vector sum of E₁ and E₂ (superposition). E = k|Q| ÷ (εr²) for each charge. */
import { C, el, layer, part, label, sym, line, rect, circle, arrow, slider, buttons, toggle, readout, note, loop, toSvg, fmt } from './kit.js';

const K = 9e9, PX = 1000;                    /* N·m²/C²; 1 px is 1 mm */
const BOX = { x: 6, y: 8, w: 348, h: 232 };
const KE = 0.012, EMAX = 76;                 /* arrow: pixels per V/m, longest arrow */
const SETS = {
  pm: { name: '+ and −', q: [1, -1] },
  pp: { name: '+ and +', q: [1, 1] },
  p: { name: '+ alone', q: [1] },
  m: { name: '− alone', q: [-1] }
};
const PER = 12;                               /* field lines per charge */

export const demo = {
  id: 'd20', name: 'Field lines', vi: 'Đường sức điện', zone: 'electric', h: 262,
  parts: [
    { id: 'positive-charge', en: 'positive source charge' },
    { id: 'negative-charge', en: 'negative source charge' },
    { id: 'field-lines', en: 'electric field lines' },
    { id: 'line-direction', en: 'the direction of a field line (the way E points)' },
    { id: 'test-charge', en: 'small positive test charge' },
    { id: 'field-vector', en: 'the electric field E at the test charge' },
    { id: 'components', en: 'E₁ and E₂, the fields of the two charges at that point' },
    { id: 'strong-field', en: 'where the lines are close together: a strong field' }
  ],
  mount(st) {
    const s = Object.assign({ set: 'pm', Q: 2, comps: true }, st.setup);
    if (st.mode === 'practice') { s.set = 'pm'; s.Q = 2; s.comps = true; }
    const home = () => (SETS[s.set].q.length === 2 ? [{ x: 112, y: 124 }, { x: 248, y: 124 }] : [{ x: 180, y: 124 }]);
    let src = home(), test = st.mode === 'practice' ? { x: 180, y: 70 } : { x: 180, y: 62 };

    const bg = layer(st.svg), fl = layer(st.svg), vec = layer(st.svg), chg = layer(st.svg), tl = layer(st.svg), lab = layer(st.svg);
    rect(bg, BOX.x, BOX.y, BOX.w, BOX.h, { fill: '#f4f1ea', r: 14 });
    line(bg, 250, 252, 300, 252, C.ax, { w: 1.5 }); line(bg, 250, 248, 250, 256, C.ax, { w: 1 }); line(bg, 300, 248, 300, 256, C.ax, { w: 1 });
    label(bg, 306, 252, '5 cm', { size: 9.5, weight: 400, colour: C.muted, anchor: 'start', cls: 'tick' });
    label(bg, 18, 252, 'ε = 1 (air)', { size: 9.5, weight: 400, colour: C.muted, anchor: 'start', cls: 'tick' });

    const charges = () => SETS[s.set].q.map((q, i) => ({ q: q * s.Q * 1e-9, sgn: q, x: src[i].x, y: src[i].y }));
    /* the field at (x, y) in V/m, as a vector, and each charge's part of it */
    function field(x, y) {
      let ex = 0, ey = 0; const parts = [];
      charges().forEach(c => {
        const dx = (x - c.x) / PX, dy = (y - c.y) / PX, r2 = dx * dx + dy * dy, r = Math.sqrt(r2);
        const E = K * c.q / Math.max(r2, 1e-6);
        const p = { x: E * dx / r, y: E * dy / r, r }; parts.push(p); ex += p.x; ey += p.y;
      });
      return { x: ex, y: ey, parts };
    }
    /* one field line from a charge, followed with small steps along E (or against it from a − charge) */
    function trace(c, ang) {
      const pts = [[c.x + 13 * Math.cos(ang), c.y + 13 * Math.sin(ang)]], dir = c.sgn > 0 ? 1 : -1, h = 3;
      let end = null;
      for (let k = 0; k < 500; k++) {
        const [x, y] = pts[pts.length - 1];
        const f1 = field(x, y), n1 = Math.hypot(f1.x, f1.y) || 1;
        const mx = x + dir * h / 2 * f1.x / n1, my = y + dir * h / 2 * f1.y / n1;
        const f2 = field(mx, my), n2 = Math.hypot(f2.x, f2.y) || 1;
        const nx = x + dir * h * f2.x / n2, ny = y + dir * h * f2.y / n2;
        pts.push([nx, ny]);
        if (nx < BOX.x + 2 || nx > BOX.x + BOX.w - 2 || ny < BOX.y + 2 || ny > BOX.y + BOX.h - 2) { end = 'out'; break; }
        if (charges().some(o => o !== c && Math.hypot(nx - o.x, ny - o.y) < 12)) { end = 'charge'; break; }
      }
      return { pts, dir, end };
    }
    function drawLines() {
      fl.replaceChildren();
      const g = part(el(fl, 'g'), 'field-lines'), heads = part(el(fl, 'g'), 'line-direction');
      const cs = charges(), seeds = cs.some(c => c.sgn > 0) ? cs.filter(c => c.sgn > 0) : cs;
      seeds.forEach((c, ci) => {
        for (let i = 0; i < PER; i++) {
          /* start each line at an even angle; with two charges, turn them a little so no line runs exactly along the axis */
          const ang = (i + (cs.length === 2 ? 0.5 : 0)) / PER * 2 * Math.PI;
          const tr = trace(c, ang), pts = tr.pts;
          if (pts.length < 3) continue;
          const d = 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
          el(g, 'path', { d, fill: 'none', stroke: C.field, 'stroke-width': 1.4, opacity: 0.85 });
          /* an arrowhead part-way along, pointing the way E points */
          const k = Math.min(pts.length - 2, Math.max(1, Math.round(pts.length * (cs.length === 2 ? 0.5 : 0.42))));
          const [x0, y0] = pts[k - 1], [x1, y1] = pts[k + 1];
          let ux = x1 - x0, uy = y1 - y0; const n = Math.hypot(ux, uy) || 1; ux = ux / n * tr.dir; uy = uy / n * tr.dir;
          const [hx, hy] = pts[k];
          el(heads, 'path', { d: `M${(hx + ux * 5).toFixed(1)} ${(hy + uy * 5).toFixed(1)}L${(hx - ux * 4 - uy * 4).toFixed(1)} ${(hy - uy * 4 + ux * 4).toFixed(1)}L${(hx - ux * 4 + uy * 4).toFixed(1)} ${(hy - uy * 4 - ux * 4).toFixed(1)}Z`, fill: C.field });
        }
      });
      /* the part of the picture where lines crowd together: next to the first charge */
      const c0 = cs[0], sg = part(el(fl, 'g'), 'strong-field');
      circle(sg, c0.x, c0.y, 30, { stroke: C.field, w: 1, fill: 'transparent' }).setAttribute('stroke-dasharray', '2 4');
    }
    function drawCharges() {
      chg.replaceChildren(); lab.replaceChildren();
      charges().forEach((c, i) => {
        const g = part(el(chg, 'g', { class: st.mode === 'learn' ? 'grip' : null, 'data-i': i }), c.sgn > 0 ? 'positive-charge' : 'negative-charge');
        if (st.mode === 'learn') circle(g, c.x, c.y, 22, { fill: 'transparent' });
        circle(g, c.x, c.y, 12, { fill: c.sgn > 0 ? C.pos : C.neg, stroke: C.ink, w: 1 });
        label(g, c.x, c.y + 0.5, c.sgn > 0 ? '+' : '−', { size: 15, weight: 700, colour: '#fff', cls: 'sign' }).setAttribute('style', 'stroke:none');
        const above = SETS[s.set].q.length === 2 ? c.y > BOX.y + 50 : c.y > BOX.y + BOX.h - 50;
        label(lab, c.x, above ? c.y - 40 : c.y + 40, (SETS[s.set].q.length === 2 ? 'Q' + (i ? '₂' : '₁') : 'Q') + ' = ' + (c.sgn > 0 ? '+' : '−') + fmt(s.Q, 2) + ' nC', { size: 10, colour: c.sgn > 0 ? C.pos : C.neg });
      });
    }
    function drawTest() {
      vec.replaceChildren(); tl.replaceChildren();
      const f = field(test.x, test.y), E = Math.hypot(f.x, f.y);
      const showC = s.comps && f.parts.length === 2;
      /* one scale for E and its parts, so the parallelogram stays true; the longest arrow is at most EMAX */
      const big = Math.max(E, ...(showC ? f.parts.map(p => Math.hypot(p.x, p.y)) : [0]));
      const k = Math.min(KE, EMAX / (big || 1));
      if (showC) {
        const cg = part(el(vec, 'g'), 'components');
        f.parts.forEach((p, i) => {
          const m = Math.hypot(p.x, p.y) || 1;
          arrow(cg, test.x, test.y, test.x + p.x * k, test.y + p.y * k, C.field, { w: 1.6, dash: '4 3' });
          sym(cg, test.x + p.x * k + p.x / m * 9, test.y + p.y * k + p.y / m * 9, 'E' + (i ? '₂' : '₁'), C.field, { size: 11 });
        });
      }
      const ag = arrow(vec, test.x, test.y, test.x + f.x * k, test.y + f.y * k, C.field, { part: 'field-vector', w: 3 });
      const ex = test.x + f.x * k, ey = test.y + f.y * k, n = Math.hypot(f.x, f.y) || 1;
      sym(ag, ex + f.x / n * 10, ey + f.y / n * 10, 'E', C.field, { size: 13, weight: 700 });
      const g = part(el(tl, 'g', { class: st.mode === 'learn' ? 'grip' : null }), 'test-charge');
      if (st.mode === 'learn') circle(g, test.x, test.y, 22, { fill: 'transparent' });
      circle(g, test.x, test.y, 6.5, { fill: C.pos, stroke: C.ink, w: 1 });
      label(g, test.x, test.y + 0.5, '+', { size: 10, weight: 700, colour: '#fff', cls: 'sign' }).setAttribute('style', 'stroke:none');
      label(tl, test.x - 9, test.y + 13, 'q', { size: 11, italic: true, anchor: 'end', colour: C.pos });
      const cut = k < KE;
      ro.set('E', fmt(E, 3) + ' V/m');
      ro.set('r', fmt(Math.min(...f.parts.map(p => p.r)) * 100, 3) + ' cm');
      lim.set(cut ? 'Close to a charge E is huge, so the arrows are drawn shorter than to scale.' : 'Field lines leave + and end on −; they never cross. Lines close together mean a strong field.');
    }
    const draw = () => { drawLines(); drawCharges(); drawTest(); };

    /* dragging: the test charge, or a source charge (learn only) */
    let dragging = null;
    const down = e => {
      if (st.mode !== 'learn') return;
      const t = e.target.closest('[data-part="test-charge"]'), c = e.target.closest('[data-i]');
      if (!t && !c) return;
      e.preventDefault(); e.stopPropagation(); st.svg.setPointerCapture(e.pointerId); run.pause();
      dragging = t ? 'test' : +c.getAttribute('data-i');
    };
    const move = e => {
      if (dragging == null) return;
      const p = toSvg(st.svg, e.clientX, e.clientY);
      const x = Math.max(BOX.x + 16, Math.min(BOX.x + BOX.w - 16, p.x)), y = Math.max(BOX.y + 16, Math.min(BOX.y + BOX.h - 16, p.y));
      if (dragging === 'test') {
        if (src.some(c => Math.hypot(c.x - x, c.y - y) < 18)) return;
        test = { x, y }; drawTest();
      } else {
        const o = src[1 - dragging];
        if (o && Math.hypot(o.x - x, o.y - y) < 44) return;
        src[dragging] = { x, y }; draw();
      }
    };
    const up = () => { dragging = null; };
    st.svg.addEventListener('pointerdown', down, true); st.svg.addEventListener('pointermove', move); st.svg.addEventListener('pointerup', up); st.svg.addEventListener('pointercancel', up);

    const ro = readout(st.panel, [{ key: 'E', label: 'Field E at q', colour: C.field }, { key: 'r', label: 'q to the nearest charge', colour: C.s }]);
    buttons(st.panel, Object.keys(SETS).map(k => ({ label: SETS[k].name, onClick: () => { s.set = k; src = home(); if (src.some(c => Math.hypot(c.x - test.x, c.y - test.y) < 18)) test = { x: 180, y: 62 }; draw(); } })));
    slider(st.panel, { label: 'Size of each charge |Q|', min: 0.5, max: 5, step: 0.5, value: s.Q, unit: 'nC', onInput: v => { s.Q = v; draw(); } });
    toggle(st.panel, { label: 'Show E₁ and E₂ (superposition)', value: s.comps, onChange: v => { s.comps = v; drawTest(); } });
    const lim = note(st.panel, '');
    /* Play: the test charge goes round a loop, so you can watch E change size and direction */
    let ph = 0;
    const run = loop(st, dt => {
      ph += 0.7 * dt;
      const cx = 180, cy = 124;
      test = { x: cx + 150 * Math.sin(ph), y: cy - 82 * Math.cos(ph) };
      drawTest();
    });
    run.button(st.panel);
    draw();
    return {
      destroy() {
        run.pause();
        st.svg.removeEventListener('pointerdown', down, true); st.svg.removeEventListener('pointermove', move);
        st.svg.removeEventListener('pointerup', up); st.svg.removeEventListener('pointercancel', up);
      }
    };
  }
};
