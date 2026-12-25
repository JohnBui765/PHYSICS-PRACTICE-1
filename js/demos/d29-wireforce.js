/* Demonstration 29: Force on a current-carrying wire (Vật lí 12, Bài 15). A straight wire of length l = 10 cm hangs on
   two light conducting threads between the pole faces of a horseshoe magnet, in a uniform field B (N to S across the gap).
   The threads join it to a cell. The magnetic force on the wire is F = BIl sin θ, θ being the angle between the wire and B,
   at right angles to both: in the front view it points into (⊗) or out of (⊙) the page. Its direction comes from the
   left-hand rule (quy tắc bàn tay trái: field lines into the palm, fingers along the current, the thumb gives F); it is the
   same as F along I × B. The side view, looking along B, shows the wire swinging out: at rest the threads make an angle φ
   with the vertical where tan φ = F ÷ mg (wire mass m = 50 g). Sliders set I, B and θ; Reverse buttons flip the current or
   the field, and the force with them. Play lets the wire swing. */
import { C, NPOLE, SPOLE, GROUND, el, layer, part, label, sym, line, rect, circle, path, arrow, handle, slider, buttons, readout, note, loop, fmt } from './kit.js';
import { wire as cwire, cell, current } from './ckit.js';

const L = 0.10, M = 0.05, G = 9.8, LP = 0.2;            /* wire length (m), mass (kg), g, pendulum length (m) */
const CX = 180, CY = 112, HALF = 56;                     /* the wire's centre and half-length in the front view */
const N0 = 40, N1 = 84, S0 = 276, S1 = 320, PT = 46, PB = 176;   /* the pole faces (x) and their top and bottom (y) */
const TL = [120, 18], TR = [240, 18];                    /* where the threads hang from (the circuit's terminals) */
const PX = 150, PY = 230, THREAD = 54, WS = 44;          /* side view: pivot, thread length and the wire's full length (px) */

export const demo = {
  id: 'd29', name: 'Force on a current-carrying wire', vi: 'Lực từ tác dụng lên dây dẫn mang dòng điện', zone: 'magnetism', h: 340,
  parts: [
    { id: 'magnet', en: 'horseshoe magnet' },
    { id: 'n-face', en: 'north pole (N)' },
    { id: 's-face', en: 'south pole (S)' },
    { id: 'b-field', en: 'uniform magnetic field B (magnetic flux density) between the poles' },
    { id: 'wire', en: 'current-carrying wire' },
    { id: 'current', en: 'current I' },
    { id: 'length', en: 'length l of wire in the field' },
    { id: 'angle', en: 'angle θ between the wire and B' },
    { id: 'force', en: 'magnetic force F (⊗ into or ⊙ out of the page)' },
    { id: 'cell', en: 'cell (source)' },
    { id: 'threads', en: 'conducting threads that hold the wire' },
    { id: 'force-side', en: 'the force F seen from the side' },
    { id: 'deflection', en: 'the wire swung out by an angle φ' },
    { id: 'left-hand-rule', en: 'left-hand rule (field, current, force)' }
  ],
  mount(st) {
    const s = Object.assign({ I: 4, B: 0.4, theta: 90, revI: false, revB: false }, st.setup);
    const practice = st.mode === 'practice';
    if (practice) { s.I = 5; s.B = 0.5; s.theta = 60; }
    const force = () => s.B * s.I * L * Math.sin(s.theta * Math.PI / 180);
    /* sign of the force in the side view (+1: to the right there, which is into the page in the front view) */
    const fSign = () => (s.revI ? -1 : 1) * (s.revB ? -1 : 1);
    const eqAngle = () => Math.atan2(fSign() * force(), M * G);
    let phi = practice ? eqAngle() : 0, om = 0;

    const front = layer(st.svg), side = layer(st.svg), top = layer(st.svg);

    function drawFront() {
      front.replaceChildren();
      rect(front, 6, 4, 348, 196, { fill: '#f4f1ea', r: 14 });
      const th = s.theta * Math.PI / 180, ux = Math.cos(th), uy = -Math.sin(th);
      const A = [CX - HALF * ux, CY - HALF * uy], B = [CX + HALF * ux, CY + HALF * uy];
      const sI = s.revI ? -1 : 1, sB = s.revB ? -1 : 1, F = force();
      /* the horseshoe: a grey bend joining two arms whose inner faces are the poles */
      const mg = part(el(front, 'g'), 'magnet');
      path(mg, [[(N0 + N1) / 2, PB - 4], [(N0 + N1) / 2, 184], [(S0 + S1) / 2, 184], [(S0 + S1) / 2, PB - 4]], GROUND, { w: 18 });
      const left = sB > 0 ? 'N' : 'S', right = sB > 0 ? 'S' : 'N';
      const lg = part(el(mg, 'g'), left === 'N' ? 'n-face' : 's-face'), rg = part(el(mg, 'g'), right === 'N' ? 'n-face' : 's-face');
      rect(lg, N0, PT, N1 - N0, PB - PT, { fill: left === 'N' ? NPOLE : SPOLE, stroke: C.ax, r: 4 });
      rect(rg, S0, PT, S1 - S0, PB - PT, { fill: right === 'N' ? NPOLE : SPOLE, stroke: C.ax, r: 4 });
      label(lg, (N0 + N1) / 2, CY, left, { size: 16, weight: 700 });
      label(rg, (S0 + S1) / 2, CY, right, { size: 16, weight: 700 });
      /* the field across the gap, N to S */
      const fg = part(el(front, 'g'), 'b-field');
      [58, 82, 106, 130, 154].forEach(y => {
        line(fg, N1 + 2, y, S0 - 2, y, C.field, { w: 1.4, opacity: 0.85 });
        const xa = y === 106 || y === 130 ? 108 : 250, d = sB;
        el(fg, 'path', { d: `M${xa + d * 6} ${y}L${xa - d * 4} ${y - 4}L${xa - d * 4} ${y + 4}Z`, fill: C.field });
      });
      sym(fg, 108, 46, 'B', C.field, { size: 13 });
      /* the circuit: the cell on top, the threads down to the ends of the wire (+ on the side the current leaves from) */
      const tg = part(el(front, 'g'), 'threads');
      line(tg, TL[0], TL[1], A[0], A[1], C.ink, { w: 1.4 });
      line(tg, TR[0], TR[1], B[0], B[1], C.ink, { w: 1.4 });
      cwire(front, [TL, [150, 18]]); cwire(front, [[210, 18], TR]);
      circle(front, TL[0], TL[1], 3, { fill: C.ink }); circle(front, TR[0], TR[1], 3, { fill: C.ink });
      cell(part(el(front, 'g'), 'cell'), 150, 18, 210, 18, { flip: sI < 0, side: 1, signs: true });
      current(front, sI > 0 ? 232 : 214, 18, sI > 0 ? 214 : 232, 18);
      /* θ: from the direction of the field lines to the wire, marked near the lower end */
      const ag = part(el(front, 'g'), 'angle'), P = [CX - 36 * ux, CY - 36 * uy];
      line(ag, P[0], P[1], P[0] + 40, P[1], C.ax, { w: 1, dash: '3 3' });
      if (s.theta > 1) {
        const r = 20, ex = P[0] + r * ux, ey = P[1] + r * uy;
        el(ag, 'path', { d: `M${P[0] + r} ${P[1]}A${r} ${r} 0 0 0 ${ex.toFixed(2)} ${ey.toFixed(2)}`, fill: 'none', stroke: C.ax, 'stroke-width': 1.3 });
      }
      const mid = th / 2;
      label(ag, P[0] + 31 * Math.cos(mid), P[1] - 31 * Math.sin(mid), 'θ', { size: 12, italic: true, colour: C.ax });
      /* the wire, its length and the current */
      const wg = part(el(front, 'g'), 'wire');
      line(wg, A[0], A[1], B[0], B[1], C.m, { w: 7 });
      line(wg, A[0], A[1], B[0], B[1], '#e7c9a3', { w: 3 });
      const nx = -uy, ny = ux, off = -15;
      const lg2 = part(el(front, 'g'), 'length');
      line(lg2, A[0] + nx * off, A[1] + ny * off, B[0] + nx * off, B[1] + ny * off, C.ax, { w: 1 });
      [A, B].forEach(P => line(lg2, P[0] + nx * (off - 4), P[1] + ny * (off - 4), P[0] + nx * (off + 4), P[1] + ny * (off + 4), C.ax, { w: 1 }));
      sym(lg2, CX - ux * 30 + nx * (off - 9), CY - uy * 30 + ny * (off - 9), 'l', C.ax, { size: 12 });
      const ig = part(el(front, 'g'), 'current');
      const i0 = sI > 0 ? 20 : 48, i1 = sI > 0 ? 48 : 20;
      arrow(ig, CX + ux * i0, CY + uy * i0, CX + ux * i1, CY + uy * i1, C.I, { w: 3 });
      sym(ig, CX + ux * 34 + nx * 13, CY + uy * 34 + ny * 13, 'I', C.I, { size: 13 });
      /* the force: into the page (⊗) when it is to the right in the side view */
      const Fg = part(el(front, 'g'), 'force');
      const fr = F > 1e-6 ? 7 + 9 * Math.min(1, F / 0.5) : 0;
      if (fr) {
        const into = fSign() > 0;
        circle(Fg, CX, CY, fr, { fill: '#fff', stroke: C.F, w: 2 });
        if (into) { const q = fr * 0.62; line(Fg, CX - q, CY - q, CX + q, CY + q, C.F, { w: 2 }); line(Fg, CX - q, CY + q, CX + q, CY - q, C.F, { w: 2 }); }
        else circle(Fg, CX, CY, Math.max(2, fr * 0.3), { fill: C.F });
        sym(Fg, CX + fr + 9, CY - 3, 'F', C.F, { size: 13 });
      } else { circle(Fg, CX, CY, 3, { fill: C.F }); label(Fg, CX + 8, CY - 12, 'F = 0', { size: 10, anchor: 'start', colour: C.F }); }
      label(front, 344, 192, 'front view', { size: 9.5, anchor: 'end', colour: C.muted });
    }

    function drawSide() {
      side.replaceChildren();
      rect(side, 6, 206, 348, 130, { fill: '#f4f1ea', r: 14 });
      const sB = s.revB ? -1 : 1, sI = s.revI ? -1 : 1, F = force();
      label(side, 344, 220, 'side view, looking along B', { size: 9.5, anchor: 'end', colour: C.muted });
      /* B along the line of sight: ⊙ coming towards you, ⊗ going away */
      const bg = el(side, 'g', { opacity: 0.55 });
      for (let x = 48; x <= 252; x += 34) for (let y = 246; y <= 318; y += 30) {
        circle(bg, x, y, 4.5, { fill: '#fff', stroke: C.field, w: 1.2 });
        if (sB > 0) circle(bg, x, y, 1.4, { fill: C.field });
        else { line(bg, x - 2.8, y - 2.8, x + 2.8, y + 2.8, C.field, { w: 1.2 }); line(bg, x - 2.8, y + 2.8, x + 2.8, y - 2.8, C.field, { w: 1.2 }); }
      }
      /* the pendulum: support, threads (one over the other) and the wire, turned by φ */
      rect(side, PX - 14, PY - 8, 28, 6, { fill: GROUND, stroke: C.ax, w: 1 });
      circle(side, PX, PY, 2.6, { fill: C.ink });
      const ws = Math.max(5, WS * Math.sin(s.theta * Math.PI / 180));
      const sw = el(side, 'g', { transform: `rotate(${(-phi * 180 / Math.PI).toFixed(2)} ${PX} ${PY})` });
      line(sw, PX, PY, PX, PY + THREAD, C.ink, { w: 1.4 });
      const dg = part(el(sw, 'g'), 'deflection');
      rect(dg, PX - 4, PY + THREAD, 8, ws, { fill: '#e7c9a3', stroke: C.m, w: 2, r: 3 });
      /* the angle φ from the vertical, and the force on the wire */
      line(side, PX, PY, PX, PY + THREAD + ws + 6, C.ax, { w: 1, dash: '3 3' });
      if (Math.abs(phi) > 0.02) {
        const r = 30, ex = PX - r * Math.sin(-phi), ey = PY + r * Math.cos(phi);
        el(side, 'path', { d: `M${PX} ${PY + r}A${r} ${r} 0 0 ${phi > 0 ? 0 : 1} ${ex.toFixed(2)} ${ey.toFixed(2)}`, fill: 'none', stroke: C.ax, 'stroke-width': 1.2 });
        label(side, PX + Math.sign(phi) * 12, PY + 44, 'φ', { size: 11, italic: true, colour: C.ax });
      }
      const wx = PX + Math.sin(phi) * (THREAD + ws / 2), wy = PY + Math.cos(phi) * (THREAD + ws / 2);
      const fs = part(el(side, 'g'), 'force-side'), len = F > 1e-6 ? 12 + 46 * Math.min(1, F / 0.5) : 0;
      if (len) { arrow(fs, wx + fSign() * 6, wy, wx + fSign() * (6 + len), wy, C.F, { w: 2.8 }); sym(fs, wx + fSign() * (12 + len / 2), wy - 12, 'F', C.F, { size: 13 }); }
      else circle(fs, wx + 9, wy, 2.5, { fill: C.F });
      /* the left-hand rule as three directions: B (along the line of sight), I (up or down here), F */
      const lh = part(el(side, 'g'), 'left-hand-rule'), hx = 300, hy = 280;
      circle(lh, hx, hy, 6.5, { fill: '#fff', stroke: C.field, w: 1.8 });
      if (sB > 0) circle(lh, hx, hy, 2, { fill: C.field });
      else { line(lh, hx - 4, hy - 4, hx + 4, hy + 4, C.field, { w: 1.8 }); line(lh, hx - 4, hy + 4, hx + 4, hy - 4, C.field, { w: 1.8 }); }
      sym(lh, hx - 13, hy - 9, 'B', C.field, { size: 12 });
      arrow(lh, hx, hy - sI * 9, hx, hy - sI * 37, C.I, { w: 2.4 });
      sym(lh, hx - 9, hy - sI * 30, 'I', C.I, { size: 12 });
      arrow(lh, hx + fSign() * 9, hy, hx + fSign() * 38, hy, C.F, { w: 2.4 });
      sym(lh, hx + fSign() * 30, hy + 12, 'F', C.F, { size: 12 });
      label(lh, hx, 322, 'left-hand rule', { size: 9.5, colour: C.ax });
    }
    /* in the side view the current goes up when it runs from the lower end of the wire to the upper end */

    function draw() {
      drawFront(); drawSide();
      const F = force();
      ro.set('F', fmt(F, 3) + ' N');
      ro.set('dir', F < 1e-6 ? 'none (wire along B)' : fSign() > 0 ? 'into the page ⊗' : 'out of the page ⊙');
      ro.set('phi', fmt(Math.abs(phi) * 180 / Math.PI, 2) + '°');
    }

    let ro = { set() {} };
    if (!practice) {
      ro = readout(st.panel, [{ key: 'F', label: 'F = BIl sin θ', colour: C.F }, { key: 'dir', label: 'F (front view)', colour: C.F }, { key: 'phi', label: 'swing φ', colour: C.ax }]);
      slider(st.panel, { label: 'Current I', min: 0, max: 10, step: 0.5, value: s.I, unit: 'A', colour: C.I, onInput: v => { s.I = v; draw(); } });
      slider(st.panel, { label: 'Field B', min: 0.05, max: 1, step: 0.05, value: s.B, unit: 'T', colour: C.field, onInput: v => { s.B = v; draw(); } });
      const ts = slider(st.panel, { label: 'Angle θ', min: 0, max: 90, step: 5, value: s.theta, unit: '°', onInput: v => { s.theta = v; draw(); } });
      note(st.panel, 'Left-hand rule: hold your left hand so the field lines go into the palm and the fingers point along the current; the thumb, at 90°, gives the force. F = BIl sin θ is largest when the wire is at right angles to B and zero when it lies along B. l = 10 cm, m = 50 g, tan φ = F ÷ mg.');
      /* in Learn the current reverses by itself every 5 s, so the wire swings out one way, then the other (left-hand rule) */
      let flip = 0;
      const lp = loop(st, dt => {
        if (!dt) return;
        if (st.autoplay) { flip += dt; if (flip > 5) { flip = 0; s.revI = !s.revI; draw(); } }
        /* a damped pendulum pushed sideways by F */
        const F = fSign() * force(), acc = -(G / LP) * Math.sin(phi) + F / (M * LP) * Math.cos(phi) - 2.2 * om;
        om += acc * dt; phi += om * dt;
        drawSide(); ro.set('phi', fmt(Math.abs(phi) * 180 / Math.PI, 2) + '°');
      });
      lp.button(st.panel, [
        { label: 'Reverse I', onClick: () => { flip = 0; s.revI = !s.revI; draw(); } },
        { label: 'Reverse B', onClick: () => { flip = 0; s.revB = !s.revB; draw(); } }
      ]);
      /* drag the upper end of the wire to set θ */
      const th0 = s.theta * Math.PI / 180;
      const grip = handle(st, top, CX + HALF * Math.cos(th0), CY - HALF * Math.sin(th0), (x, y) => {
        const a = Math.max(0, Math.min(90, Math.round(Math.atan2(CY - y, x - CX) * 180 / Math.PI / 5) * 5));
        s.theta = a; ts.set(a); grip.move(CX + HALF * Math.cos(a * Math.PI / 180), CY - HALF * Math.sin(a * Math.PI / 180)); draw();
      }, { colour: C.m });
      const sync = () => { const t = s.theta * Math.PI / 180; grip.move(CX + HALF * Math.cos(t), CY - HALF * Math.sin(t)); };
      ts.el.querySelector('input').addEventListener('input', sync);
      draw();
      return { destroy() { lp.pause(); } };
    }
    draw();
    return { destroy() {} };
  }
};
