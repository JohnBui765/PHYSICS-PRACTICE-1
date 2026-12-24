/* Demonstration 21: Two parallel plates. A source keeps a voltage U across two parallel metal plates a distance d
   apart. Between them the field is uniform: the field lines are parallel and evenly spaced, and E = U ÷ d.
   Fire mode: an electron (or a proton) enters at right angles to the field. The force F = |q|E is the same
   everywhere between the plates, so the particle curves along a parabola (like a ball thrown sideways).
   Potential mode: the equipotential lines are drawn and labelled; drag a positive charge q from M to N and the
   electric force does work A_MN = qU_MN = qEd_MN, where d_MN is measured along the field lines. */
import { C, NPOLE, SPOLE, el, layer, part, label, sym, line, rect, circle, path, arrow, slider, buttons, readout, note, loop, toSvg, fmt } from './kit.js';

const PXCM = 40;                 /* pixels per centimetre */
const X0 = 58, X1 = 258, Y = 112; /* plates from X0 to X1 (L = 5 cm), centred on Y */
const XB = 338;                  /* the source on the right */
const XEND = 288;                /* the beam is drawn up to here */
const E_CH = 1.6e-19;
const P = {
  electron: { name: 'electron', q: -E_CH, m: 9.1e-31, v0: 2e7, sym: 'e' },
  proton: { name: 'proton', q: E_CH, m: 1.67e-27, v0: 1e6, sym: 'p' }
};
const QT = 1e-6;                 /* the test charge in potential mode: +1 μC */

export const demo = {
  id: 'd21', name: 'Two parallel plates', vi: 'Điện trường đều giữa hai bản kim loại phẳng song song', zone: 'electric', h: 228,
  parts: [
    { id: 'positive-plate', en: 'the positive plate' },
    { id: 'negative-plate', en: 'the negative plate' },
    { id: 'field-lines', en: 'uniform field lines' },
    { id: 'equipotential', en: 'equipotential lines (equal potential)' },
    { id: 'separation', en: 'the distance d between the plates' },
    { id: 'source', en: 'the source that keeps the voltage U' },
    { id: 'particle', en: 'the charged particle' },
    { id: 'force', en: 'the electric force on the particle' },
    { id: 'velocity', en: 'the velocity of the particle' },
    { id: 'path', en: 'the path of the particle (a parabola)' }
  ],
  mount(st) {
    const s = Object.assign({ U: 200, d: 2, kind: 'electron', mode: 'fire' }, st.setup);
    if (st.mode === 'practice') { s.U = 200; s.d = 2; s.kind = 'electron'; s.mode = 'fire'; }
    let xp = st.mode === 'practice' ? 170 : X0 - 40, trail = [], flying = false, hit = null;
    let M = null, N = null, rest = 1;          /* potential mode: points, in px */

    const back = layer(st.svg), fld = layer(st.svg), plt = layer(st.svg), pot = layer(st.svg), beam = layer(st.svg), lab = layer(st.svg);
    const gap = () => s.d * PXCM, top = () => Y - gap() / 2, bot = () => Y + gap() / 2;
    const E = () => s.U / (s.d / 100);
    /* sideways drop y (px, towards the plate that attracts) at distance x (px) into the plates */
    const k = () => { const p = P[s.kind]; return Math.abs(p.q) * E() / (2 * p.m * p.v0 * p.v0); };
    const sgn = () => (P[s.kind].q < 0 ? -1 : 1);           /* −1: pulled up to the + plate (top) */
    function yAt(x) {
      if (x <= X0) return Y;
      const xin = Math.min(x, X1) - X0, m = xin / PXCM / 100;
      let y = k() * m * m * 100 * PXCM;
      if (x > X1) { const slope = 2 * k() * ((X1 - X0) / PXCM / 100); y += slope * (x - X1); }
      return Y + sgn() * y;
    }
    function hitPoint() {
      for (let x = X0; x <= X1; x += 0.5) if (Math.abs(yAt(x) - Y) >= gap() / 2 - 1) return x;
      return null;
    }

    function drawStatic() {
      back.replaceChildren(); fld.replaceChildren(); plt.replaceChildren();
      rect(back, 6, 6, 348, 216, { fill: '#f4f1ea', r: 14 });
      const t = top(), b = bot();
      /* wires and the source */
      const sg = part(el(back, 'g'), 'source');
      path(sg, [[X1, t - 4], [XB, t - 4], [XB, Y - 7]], C.ax, { w: 2 });
      path(sg, [[X1, b + 4], [XB, b + 4], [XB, Y + 7]], C.ax, { w: 2 });
      line(sg, XB - 13, Y - 7, XB + 13, Y - 7, C.ax, { w: 2.4 });
      line(sg, XB - 7, Y + 7, XB + 7, Y + 7, C.ax, { w: 4 });
      label(sg, XB + 14, Y - 18, '+', { size: 11, colour: C.pos, weight: 700 });
      label(sg, XB + 12, Y + 19, '−', { size: 11, colour: C.neg, weight: 700 });
      sym(back, XB - 14, Y - 22, 'U', C.ax, { size: 12, anchor: 'end' });
      /* the plates */
      const pp = part(el(plt, 'g'), 'positive-plate'), np = part(el(plt, 'g'), 'negative-plate');
      rect(pp, X0, t - 8, X1 - X0, 8, { fill: NPOLE, stroke: C.ax, w: 1, r: 1.5 });
      rect(np, X0, b, X1 - X0, 8, { fill: SPOLE, stroke: C.ax, w: 1, r: 1.5 });
      for (let x = X0 + 14; x < X1; x += 24) {
        label(pp, x, t - 16, '+', { size: 11, colour: C.pos, weight: 700, cls: 'sign' });
        label(np, x, b + 16, '−', { size: 11, colour: C.neg, weight: 700, cls: 'sign' });
      }
      /* uniform field: parallel lines, evenly spaced, from + to − */
      const fg = part(el(fld, 'g'), 'field-lines');
      for (let x = X0 + 26; x < X1; x += 37) {
        line(fg, x, t + 1, x, b - 1, C.field, { w: 1.4, opacity: 0.85 });
        const my = Y + (s.mode === 'fire' ? gap() / 4 : 0);
        el(fg, 'path', { d: `M${x} ${my + 5}L${x - 4} ${my - 4}L${x + 4} ${my - 4}Z`, fill: C.field });
      }
      sym(fld, X1 - 7, Y + gap() / 4, 'E', C.field, { anchor: 'end', size: 12 });
      /* the distance between the plates */
      const dg = part(el(fld, 'g'), 'separation'), xd = 300;
      arrow(dg, xd, Y, xd, t + 1, C.s, { w: 1.4 }); arrow(dg, xd, Y, xd, b - 1, C.s, { w: 1.4 });
      line(dg, X1 + 2, t, xd + 5, t, C.s, { w: 0.8, dash: '2 3' }); line(dg, X1 + 2, b, xd + 5, b, C.s, { w: 0.8, dash: '2 3' });
      sym(dg, xd + 9, Y, 'd', C.s, { anchor: 'start' });
    }
    /* equipotential lines: at right angles to the field lines; V taken as 0 on the − plate */
    function drawPot() {
      pot.replaceChildren();
      const g = part(el(pot, 'g'), 'equipotential'), t = top(), strong = s.mode === 'potential';
      [0.25, 0.5, 0.75].forEach(f => {
        const y = t + gap() * f;
        line(g, X0 + 10, y, X1 - 2, y, strong ? C.E : C.muted, { w: strong ? 1.4 : 1, dash: '5 4', opacity: strong ? 0.9 : 0.55 });
        if (strong) label(pot, X0 - 6, y, fmt(s.U * (1 - f), 3) + ' V', { size: 9.5, anchor: 'end', colour: C.E, weight: 600 });
      });
      if (strong) {
        label(pot, X0 - 6, t - 4, fmt(s.U, 3) + ' V', { size: 9.5, anchor: 'end', colour: C.pos });
        label(pot, X0 - 6, bot() + 4, '0 V', { size: 9.5, anchor: 'end', colour: C.neg });
      }
    }
    function drawBeam() {
      beam.replaceChildren(); lab.replaceChildren();
      if (s.mode === 'potential') { drawCharge(); return; }
      const p = P[s.kind];
      /* where the particles come from */
      rect(beam, 8, Y - 9, 26, 18, { fill: '#fff', stroke: C.ax, r: 4, w: 1.2 });
      line(beam, 34, Y, 40, Y, C.ax, { w: 3 });
      label(beam, 8, Y + 21, p.name + 's', { size: 9.5, colour: C.muted, weight: 600, anchor: 'start' });
      const pg = part(el(beam, 'g'), 'path');
      const pts = trail.length ? trail : [[40, Y]];
      path(pg, pts, C.s, { w: 1.6, dash: '1 3' });
      if (!flying && !trail.length && st.mode === 'learn') {
        /* before the first shot: the path it will take, faint */
        const pre = []; const hx = hitPoint(); for (let x = 40; x <= (hx || XEND); x += 4) pre.push([x, yAt(x)]);
        path(pg, pre, C.s, { w: 1.2, dash: '1 4', opacity: 0.45 });
      }
      const x = Math.max(40, xp), y = yAt(Math.min(x, hit || x));
      const inside = x > X0 && x < X1 && !hit;
      /* the velocity: along the path */
      const vg = part(el(beam, 'g'), 'velocity');
      const dy = yAt(x + 1) - yAt(x), n = Math.hypot(1, dy);
      if (!hit) arrow(vg, x, y, x + 30 / n, y + 30 * dy / n, C.v, { w: 2 }); else circle(vg, x, y, 2.5, { fill: C.v });
      if (!hit) sym(vg, x + 30 / n + 8, y + 30 * dy / n - 2, 'v', C.v, { anchor: 'start', size: 11 });
      /* the force: the same size and direction everywhere between the plates */
      const fgp = part(el(beam, 'g'), 'force');
      if (inside) { arrow(fgp, x, y, x, y + sgn() * 26, C.F, { w: 2.4 }); sym(fgp, x - 8, y + sgn() * 20, 'F', C.F, { anchor: 'end' }); }
      else circle(fgp, x, y, 2.5, { fill: C.F });
      const g = part(el(beam, 'g'), 'particle');
      circle(g, x, y, 5.5, { fill: p.q < 0 ? C.neg : C.pos, stroke: C.ink, w: 0.8 });
      label(g, x, y + 0.4, p.q < 0 ? '−' : '+', { size: 9, weight: 700, colour: '#fff', cls: 'sign' }).setAttribute('style', 'stroke:none');
      if (hit) label(lab, hit, yAt(hit) + sgn() * -14, 'hits the plate', { size: 10, colour: C.bad });
    }
    function drawCharge() {
      const t = top(), b = bot();
      if (!M) M = { x: 96, y: t + 12 };
      if (!N) N = { x: 170, y: b - 12 };
      M.y = Math.max(t + 6, Math.min(b - 6, M.y)); N.y = Math.max(t + 6, Math.min(b - 6, N.y));
      /* M, the dashed path to N, and d_MN along the field */
      circle(beam, M.x, M.y, 3, { fill: C.ink });
      label(beam, M.x - 9, M.y, 'M', { size: 10.5, anchor: 'end' });
      if (Math.hypot(N.x - M.x, N.y - M.y) > 6) arrow(beam, M.x, M.y, N.x, N.y, C.s, { w: 1.6, dash: '4 3' });
      const xd = Math.max(M.x, N.x) + 26;
      if (Math.abs(N.y - M.y) > 4) {
        line(beam, xd, M.y, xd, N.y, C.s, { w: 1.4 });
        line(beam, xd - 4, M.y, xd + 4, M.y, C.s, { w: 1.4 }); line(beam, xd - 4, N.y, xd + 4, N.y, C.s, { w: 1.4 });
        label(beam, xd + 6, (M.y + N.y) / 2, 'dₘₙ', { size: 10, anchor: 'start', colour: C.s, italic: true });
      }
      const g = el(beam, 'g', { class: st.mode === 'learn' ? 'grip' : null, 'data-q': 1 });
      if (st.mode === 'learn') circle(g, N.x, N.y, 22, { fill: 'transparent' });
      circle(g, N.x, N.y, 8, { fill: C.pos, stroke: C.ink, w: 1 });
      label(g, N.x, N.y + 0.5, '+', { size: 11, weight: 700, colour: '#fff', cls: 'sign' }).setAttribute('style', 'stroke:none');
      label(beam, N.x - 12, N.y, 'N', { size: 10.5, anchor: 'end' });
      arrow(beam, N.x + 12, N.y, N.x + 12, N.y + 22, C.F, { w: 2 });
      sym(beam, N.x + 20, N.y + 14, 'F', C.F, { anchor: 'start', size: 11 });
    }
    function readouts() {
      const p = P[s.kind], Ev = E();
      if (s.mode === 'fire') {
        ro.set('a', fmt(Ev, 3) + ' V/m');
        ro.set('b', fmt(Math.abs(p.q) * Ev, 3) + ' N');
        const hx = hitPoint();
        ro.set('c', hx ? 'hits the ' + (p.q < 0 ? '+' : '−') + ' plate' : fmt(Math.abs(yAt(X1) - Y) / PXCM * 10, 2) + ' mm ' + (p.q < 0 ? 'up' : 'down'));
        ro.set('d', fmt(p.v0, 2) + ' m/s');
      } else {
        const t = top(), V = y => s.U * (bot() - y) / gap();
        const vm = V(M.y), vn = V(N.y), u = vm - vn;
        ro.set('a', fmt(vm, 3) + ' V'); ro.set('b', fmt(vn, 3) + ' V'); ro.set('c', fmt(u, 3) + ' V');
        ro.set('d', fmt(QT * u * 1e6, 3) + ' μJ (q = +1 μC)');
        void t;
      }
    }
    function draw() { drawStatic(); drawPot(); drawBeam(); readouts(); }

    /* panel */
    const ro = readout(st.panel, [{ key: 'a', label: '', colour: C.field }, { key: 'b', label: '', colour: C.F }, { key: 'c', label: '' }, { key: 'd', label: '' }]);
    const roLabels = () => {
      const ls = st.panel.querySelectorAll('.readout .ro-l');
      const names = s.mode === 'fire' ? ['Field E = U ÷ d', 'Force F = |q|E', 'Leaving the plates', 'Speed going in v₀'] : ['Vₘ (potential at M)', 'Vₙ (potential at N)', 'Uₘₙ = Vₘ − Vₙ', 'Work Aₘₙ = qUₘₙ'];
      const cols = s.mode === 'fire' ? [C.field, C.F, C.s, C.v] : [C.E, C.E, C.E, C.E];
      ls.forEach((l, i) => { l.textContent = names[i]; l.style.color = cols[i]; });
    };
    slider(st.panel, { label: 'Voltage U', min: 0, max: 500, step: 10, value: s.U, unit: 'V', onInput: v => { s.U = v; reset(); } });
    slider(st.panel, { label: 'Distance d', min: 1, max: 4, step: 0.5, value: s.d, unit: 'cm', colour: C.s, onInput: v => { s.d = v; reset(); } });
    const kinds = buttons(st.panel, [
      { label: 'Electron', id: 'electron', onClick: () => { s.kind = 'electron'; reset(); } },
      { label: 'Proton', id: 'proton', onClick: () => { s.kind = 'proton'; reset(); } },
      { label: 'Fire', id: 'fire', onClick: () => { s.mode = 'fire'; fire(); } },
      { label: 'Potential and work', id: 'pot', onClick: () => { s.mode = 'potential'; run.pause(); flying = false; roLabels(); tip(); draw(); } }
    ]);
    void kinds;
    const nt = note(st.panel, '');
    const tip = () => nt.set(s.mode === 'fire'
      ? 'Between the plates E = U ÷ d is the same everywhere, so F is constant and the path is a parabola. An electron is pulled towards the + plate.'
      : 'Drag the charge q. Moving along an equipotential line (at right angles to the field) needs no work; Aₘₙ = qEdₘₙ depends only on how far it moves along the field.');
    function reset() { trail = []; hit = null; if (!flying) xp = X0 - 40; draw(); }
    function fire() { trail = [[40, Y]]; hit = null; xp = 40; flying = true; roLabels(); tip(); run.play(); }

    /* dragging the test charge in potential mode */
    let drag = false, pt = null;
    const down = e => {
      if (st.mode !== 'learn' || s.mode !== 'potential' || !e.target.closest('[data-q]')) return;
      e.preventDefault(); e.stopPropagation(); st.svg.setPointerCapture(e.pointerId); run.pause(); drag = true;
    };
    const move = e => {
      if (!drag) return;
      const p = toSvg(st.svg, e.clientX, e.clientY);
      N = { x: Math.max(X0 + 12, Math.min(X1 - 40, p.x)), y: Math.max(top() + 6, Math.min(bot() - 6, p.y)) };
      draw();
    };
    const up = () => { drag = false; };
    st.svg.addEventListener('pointerdown', down, true); st.svg.addEventListener('pointermove', move); st.svg.addEventListener('pointerup', up); st.svg.addEventListener('pointercancel', up);

    const run = loop(st, dt => {
      if (s.mode === 'potential') {
        /* q slides from M down to the − plate and back again */
        pt = (pt || 0) + dt * 0.5;
        const f = 0.5 - 0.5 * Math.cos(pt * Math.PI);
        N = { x: M.x + 60, y: M.y + f * (bot() - 6 - M.y) };
        draw(); return;
      }
      if (!flying) { rest += dt; if (rest > 0.9) { rest = 0; fire(); } return; }
      xp += 150 * dt;
      const hx = hitPoint();
      if (hx && xp >= hx) { xp = hx; hit = hx; flying = false; }
      if (xp >= XEND) { xp = XEND; flying = false; }
      trail.push([xp, yAt(hit || xp)]);
      draw();
    });
    run.button(st.panel);
    roLabels(); tip();
    if (st.mode === 'practice') { for (let x = 40; x <= xp; x += 4) trail.push([x, yAt(x)]); }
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
