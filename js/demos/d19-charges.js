/* Demonstration 19: Two charges (Coulomb's law). Drag two point charges about; set the sign and size of each and the
   dielectric constant ε of the medium. The forces on the two charges are always equal in size and opposite in
   direction, along the line joining them: F = k|q₁q₂| ÷ (εr²). Like charges repel, unlike charges attract.
   Press Play and q₂ slides in and out, so the arrows grow and shrink as 1 ÷ r². */
import { C, SKY, el, layer, part, label, sym, line, rect, circle, arrow, slider, toggle, readout, note, loop, toSvg, fmt } from './kit.js';

const K = 9e9;                 /* N·m²/C² */
const PX = 1000;               /* pixels per metre: 1 px is 1 mm */
const BOX = { x: 6, y: 8, w: 348, h: 186 };
const KF = 14, LMAX = 84;      /* arrow: pixels per newton, longest arrow drawn */
const RMIN = 30;               /* the closest the centres may come (3 cm) */

export const demo = {
  id: 'd19', name: 'Two charges', vi: 'Hai điện tích điểm', zone: 'electric', h: 236,
  parts: [
    { id: 'charge-1', en: 'point charge q₁' },
    { id: 'charge-2', en: 'point charge q₂' },
    { id: 'force-on-1', en: 'the electric force on q₁' },
    { id: 'force-on-2', en: 'the electric force on q₂' },
    { id: 'distance', en: 'the distance r between the charges' },
    { id: 'line-joining', en: 'the line joining the two charges' },
    { id: 'medium', en: 'the medium (dielectric constant ε)' },
    { id: 'scale', en: 'the scale in centimetres' }
  ],
  mount(st) {
    const s = Object.assign({ q1: 3, q2: -2, eps: 1, water: false, x1: 110, y1: 104, x2: 240, y2: 104 }, st.setup);
    const P = [{ x: s.x1, y: s.y1 }, { x: s.x2, y: s.y2 }];
    if (st.mode === 'practice') { s.q1 = 3; s.q2 = -2; s.eps = 1; s.water = false; P[0] = { x: 112, y: 112 }; P[1] = { x: 236, y: 112 }; }

    const bg = layer(st.svg), joinL = layer(st.svg), arr = layer(st.svg), ch = layer(st.svg), lab = layer(st.svg);
    const medium = part(el(bg, 'g'), 'medium');
    const mRect = rect(medium, BOX.x, BOX.y, BOX.w, BOX.h, { fill: '#f4f1ea', r: 14 });
    const mText = label(medium, BOX.x + 12, BOX.y + 14, '', { size: 10, anchor: 'start', colour: C.muted });
    /* the scale: 0 to 30 cm */
    const sc = part(el(bg, 'g'), 'scale'), sy = 214;
    line(sc, 30, sy, 330, sy, C.ax, { w: 1.5 });
    for (let cm = 0; cm <= 30; cm += 1) line(sc, 30 + cm * 10, sy, 30 + cm * 10, sy - (cm % 5 ? 3 : 6), C.ax, { w: 1 });
    for (let cm = 0; cm <= 30; cm += 10) label(bg, 30 + cm * 10, sy + 11, cm ? cm + ' cm' : '0', { size: 9, weight: 400, colour: C.muted, cls: 'tick' });

    /* the two charges keep their own groups, so a drag is never lost when the picture is redrawn */
    const G = [0, 1].map(i => { const g = part(el(ch, 'g', { class: st.mode === 'learn' ? 'grip' : null }), 'charge-' + (i + 1)); return g; });
    const radius = q => 9 + 2 * Math.min(5, Math.abs(q));
    const eps = () => (s.water ? 81 : s.eps);
    const dist = () => Math.hypot(P[1].x - P[0].x, P[1].y - P[0].y);
    const force = () => K * Math.abs(s.q1 * s.q2) * 1e-12 / (eps() * Math.pow(dist() / PX, 2));
    const sub = i => (i ? '₂' : '₁');
    const signed = q => (q > 0 ? '+' : q < 0 ? '−' : '') + fmt(Math.abs(q), 2);

    function drawCharge(i) {
      const g = G[i], q = i ? s.q2 : s.q1, r = radius(q);
      g.replaceChildren();
      g.setAttribute('transform', `translate(${P[i].x} ${P[i].y})`);
      if (st.mode === 'learn') circle(g, 0, 0, Math.max(22, r + 6), { fill: 'transparent' });
      const col = q > 0 ? C.pos : q < 0 ? C.neg : C.muted;
      circle(g, 0, 0, r, { fill: q ? col : '#fff', stroke: q ? C.ink : C.muted, w: 1 });
      label(g, 0, 0.5, q > 0 ? '+' : q < 0 ? '−' : '0', { size: 14 + Math.abs(q), weight: 700, colour: q ? '#fff' : C.muted, cls: 'sign' }).setAttribute('style', 'stroke:none');
    }
    function draw() {
      joinL.replaceChildren(); arr.replaceChildren(); lab.replaceChildren();
      drawCharge(0); drawCharge(1);
      const e = eps();
      mRect.setAttribute('fill', e > 1 ? SKY : '#f4f1ea');
      mRect.setAttribute('opacity', e > 1 ? Math.min(0.95, 0.45 + e / 20) : 1);
      mText.textContent = s.water ? 'pure water: ε = 81' : e > 1 ? 'medium: ε = ' + fmt(e, 2) : 'air: ε = 1';
      const d = dist(), ux = (P[1].x - P[0].x) / d, uy = (P[1].y - P[0].y) / d;
      /* the line joining the charges, and r measured along it (just below) */
      line(part(el(joinL, 'g'), 'line-joining'), P[0].x, P[0].y, P[1].x, P[1].y, C.ax, { w: 1, dash: '3 4', opacity: 0.7 });
      let nx = -uy, ny = ux; if (ny < 0 || (ny === 0 && nx < 0)) { nx = -nx; ny = -ny; }   /* n points down the screen */
      const off = Math.max(radius(s.q1), radius(s.q2)) + 12;
      const dg = part(el(joinL, 'g'), 'distance');
      const a0 = { x: P[0].x + nx * off, y: P[0].y + ny * off }, a1 = { x: P[1].x + nx * off, y: P[1].y + ny * off };
      line(dg, a0.x, a0.y, a1.x, a1.y, C.s, { w: 1.4 });
      [a0, a1].forEach(a => line(dg, a.x - nx * 5, a.y - ny * 5, a.x + nx * 5, a.y + ny * 5, C.s, { w: 1.4 }));
      line(dg, P[0].x + nx * 6, P[0].y + ny * 6, a0.x, a0.y, C.s, { w: 0.8, opacity: 0.5 });
      line(dg, P[1].x + nx * 6, P[1].y + ny * 6, a1.x, a1.y, C.s, { w: 0.8, opacity: 0.5 });
      label(dg, (a0.x + a1.x) / 2 + nx * 11, (a0.y + a1.y) / 2 + ny * 11, 'r = ' + fmt(d / 10, 3) + ' cm', { size: 10, colour: C.s });
      /* the forces: equal in size, opposite in direction, drawn just above the line so attraction arrows never collide */
      const F = force(), len = Math.min(LMAX, F * KF), repel = s.q1 * s.q2 > 0;
      const o2 = Math.max(radius(s.q1), radius(s.q2)) + 10;
      const b0 = { x: P[0].x - nx * o2, y: P[0].y - ny * o2 }, b1 = { x: P[1].x - nx * o2, y: P[1].y - ny * o2 };
      const L = repel ? len : Math.min(len, d / 2 - 6), d0 = repel ? -1 : 1;
      const f1 = arrow(arr, b0.x, b0.y, b0.x + d0 * ux * L, b0.y + d0 * uy * L, C.F, { part: 'force-on-1' });
      const f2 = arrow(arr, b1.x, b1.y, b1.x - d0 * ux * L, b1.y - d0 * uy * L, C.F, { part: 'force-on-2' });
      const lo = Math.max(L * 0.55, 8);
      sym(f1, b0.x + d0 * ux * lo - nx * 12, b0.y + d0 * uy * lo - ny * 12, 'F₁', C.F);
      sym(f2, b1.x - d0 * ux * lo - nx * 12, b1.y - d0 * uy * lo - ny * 12, 'F₂', C.F);
      /* the charges' names */
      [0, 1].forEach(i => {
        const q = i ? s.q2 : s.q1, r = radius(q), x = P[i].x, y = P[i].y;
        const below = y - r - o2 - 24 < BOX.y + 22;
        /* when the charges are close, push the two names apart so they never overlap */
        const left = P[i].x <= P[1 - i].x, close = d < 110;
        label(lab, close ? x + (left ? 14 : -14) : x, below ? y + off + 26 : y - r - o2 - 14, 'q' + sub(i) + ' = ' + signed(q) + ' μC',
          { size: 10.5, colour: q > 0 ? C.pos : q < 0 ? C.neg : C.muted, anchor: close ? (left ? 'end' : 'start') : 'middle' });
      });
      if (F * KF > LMAX || (!repel && len > d / 2 - 6)) label(lab, BOX.x + BOX.w - 10, BOX.y + 14, 'arrows not to scale', { size: 9.5, anchor: 'end', colour: C.muted, weight: 400 });
      ro.set('F', fmt(F, 3) + ' N');
      ro.set('r', fmt(d / 10, 3) + ' cm');
      ro.set('kind', !s.q1 || !s.q2 ? 'no force' : repel ? 'repel' : 'attract');
    }

    /* dragging a charge (learn only): its own pointer handling, as the kit's handle() would hide the sign */
    const listeners = [];
    if (st.mode === 'learn') G.forEach((g, i) => {
      const down = e => {
        e.preventDefault(); e.stopPropagation(); g.setPointerCapture(e.pointerId); run.pause(); base = null;
        const move = ev => {
          const p = toSvg(st.svg, ev.clientX, ev.clientY), o = P[1 - i];
          let x = Math.max(BOX.x + 22, Math.min(BOX.x + BOX.w - 22, p.x)), y = Math.max(BOX.y + 24, Math.min(BOX.y + BOX.h - 22, p.y));
          const dd = Math.hypot(x - o.x, y - o.y);
          if (dd < RMIN) { const k = RMIN / (dd || 1); x = o.x + (x - o.x) * k; y = o.y + (y - o.y) * k; }
          P[i] = { x, y }; draw();
        };
        const up = () => { g.removeEventListener('pointermove', move); g.removeEventListener('pointerup', up); g.removeEventListener('pointercancel', up); };
        g.addEventListener('pointermove', move); g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
      };
      g.addEventListener('pointerdown', down); listeners.push([g, down]);
    });

    const ro = readout(st.panel, [{ key: 'F', label: 'Force F', colour: C.F }, { key: 'r', label: 'Distance r', colour: C.s }, { key: 'kind', label: 'The charges' }]);
    slider(st.panel, { label: 'Charge q₁', min: -5, max: 5, step: 0.5, value: s.q1, unit: 'μC', colour: C.pos, onInput: v => { s.q1 = v; draw(); } });
    slider(st.panel, { label: 'Charge q₂', min: -5, max: 5, step: 0.5, value: s.q2, unit: 'μC', colour: C.neg, onInput: v => { s.q2 = v; draw(); } });
    slider(st.panel, { label: 'Dielectric constant ε', min: 1, max: 10, step: 0.5, value: s.eps, sf: 2, onInput: v => { s.eps = v; draw(); } });
    toggle(st.panel, { label: 'Put the charges in pure water (ε = 81)', value: s.water, onChange: v => { s.water = v; draw(); } });
    note(st.panel, 'F₁ acts on q₁ and F₂ on q₂: always equal in size and opposite in direction. F = k|q₁q₂| ÷ (εr²), k = 9 × 10⁹ N·m²/C²: halve r and F becomes four times bigger.');

    /* Play: q₂ slides towards q₁ and away again along the line joining them */
    let ph = 0, base = null;
    const run = loop(st, dt => {
      if (!base) { const d = dist(); base = { ux: (P[1].x - P[0].x) / d, uy: (P[1].y - P[0].y) / d }; ph = Math.acos(Math.max(-1, Math.min(1, (d - 135) / 95))); }
      ph += 1.1 * dt;
      const r = 135 + 95 * Math.cos(ph);
      let x = P[0].x + base.ux * r, y = P[0].y + base.uy * r;
      x = Math.max(BOX.x + 22, Math.min(BOX.x + BOX.w - 22, x)); y = Math.max(BOX.y + 24, Math.min(BOX.y + BOX.h - 22, y));
      P[1] = { x, y }; draw();
    });
    run.button(st.panel, [{ label: 'Reset', onClick: () => { run.pause(); base = null; P[0] = { x: s.x1, y: s.y1 }; P[1] = { x: s.x2, y: s.y2 }; draw(); } }]);
    draw();
    return { destroy() { run.pause(); listeners.forEach(([g, f]) => g.removeEventListener('pointerdown', f)); } };
  }
};
