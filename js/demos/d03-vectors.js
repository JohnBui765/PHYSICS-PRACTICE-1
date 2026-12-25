/* Demonstration 3: Adding vectors. Two displacement vectors a and b, joined head to tail; the resultant
   R = a + b from the tail of a to the head of b, with its components on the axes and its angle.
   In Learn it builds itself (kelvin-v6): b starts at the origin and glides tail-first on to the head of a, R draws
   itself from the start to the end, then R's components drop like shadows on to the x- and y-axes. A drag on a grip
   holds the finished picture. */
import { C, el, layer, part, label, sym, line, path, circle, rect, arrow, handle, readout, note, loop, rest, fmt } from './kit.js';

/* the build, in seconds: b at the origin, b glides, R draws, the shadows drop, then the whole picture holds */
const T_GLIDE = 0.8, T_R = 2.2, T_SH = 3.3, T_END = 4.5, T_HOLD = 7;
const ease = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

const OX = 70, OY = 206, K = 22, BOX = { x0: 16, x1: 344, y0: 14, y1: 246 };
const px = (x, y) => [OX + x * K, OY - y * K];
const snap = v => Math.round(v * 2) / 2;
const clampU = (x, y) => [Math.max((BOX.x0 - OX) / K, Math.min((BOX.x1 - OX) / K, x)), Math.max((OY - BOX.y1) / K, Math.min((OY - BOX.y0) / K, y))];

export const demo = {
  id: 'd03', name: 'Adding vectors', vi: 'Tổng hợp vectơ', zone: 'foundations', h: 260,
  parts: [
    { id: 'vector-a', en: 'vector a' },
    { id: 'vector-b', en: 'vector b' },
    { id: 'resultant', en: 'resultant R = a + b' },
    { id: 'head-to-tail', en: 'head-to-tail joint' },
    { id: 'x-component', en: 'x-component of R' },
    { id: 'y-component', en: 'y-component of R' },
    { id: 'angle', en: 'angle of R with the x-axis' },
    { id: 'x-axis', en: 'the x-axis' },
    { id: 'origin', en: 'the origin O' }
  ],
  mount(st) {
    const s = Object.assign({ ax: 5, ay: 2, bx: 2, by: 4 }, st.setup);
    const bg = layer(st.svg), fg = layer(st.svg), grips = layer(st.svg);
    /* grid and axes */
    for (let x = Math.ceil((BOX.x0 - OX) / K); OX + x * K <= BOX.x1; x++) line(bg, OX + x * K, BOX.y0, OX + x * K, BOX.y1, C.hair, { w: 1 });
    for (let y = Math.ceil((OY - BOX.y1) / K); OY - y * K >= BOX.y0; y++) line(bg, BOX.x0, OY - y * K, BOX.x1, OY - y * K, C.hair, { w: 1 });
    arrow(bg, BOX.x0, OY, BOX.x1 + 6, OY, C.ax, { w: 1.3, part: 'x-axis' });
    arrow(bg, OX, BOX.y1, OX, BOX.y0 - 4, C.ax, { w: 1.3 });
    label(bg, BOX.x1 - 2, OY + 12, 'x (m)', { size: 10, anchor: 'end', colour: C.ax, italic: true, cls: 'axis' });
    label(bg, OX + 6, BOX.y0 + 4, 'y (m)', { size: 10, anchor: 'start', colour: C.ax, italic: true, cls: 'axis' });
    const og = part(el(bg, 'g'), 'origin');
    circle(og, OX, OY, 2.5, { fill: C.ax });
    label(og, OX - 8, OY + 11, 'O', { size: 10, colour: C.ax, cls: 'axis' });
    for (let x = 2; OX + x * K <= BOX.x1 - 20; x += 2) label(bg, OX + x * K, OY + 10, String(x), { size: 9, weight: 400, colour: C.muted, cls: 'tick' });
    for (let y = 2; OY - y * K >= BOX.y0 + 10; y += 2) label(bg, OX - 5, OY - y * K, String(y), { size: 9, weight: 400, colour: C.muted, anchor: 'end', cls: 'tick' });

    /* u: time into the build (T_HOLD and beyond: the finished picture, as in Practice) */
    let u = st.autoplay ? 0 : T_HOLD, grab = false, after = 0;   /* after: seconds the picture still holds after a drag */
    function draw() {
      fg.replaceChildren();
      const rx = s.ax + s.bx, ry = s.ay + s.by;
      const [Ax, Ay] = px(s.ax, s.ay), [Rx, Ry] = px(rx, ry);
      const gl = ease((u - T_GLIDE) / (T_R - T_GLIDE - 0.2)), rd = ease((u - T_R) / (T_SH - T_R - 0.1)), sh = ease((u - T_SH) / (T_END - T_SH));
      const done = rd >= 1;
      /* where b's tail is now: from the origin to the head of a */
      const Bx = OX + (Ax - OX) * gl, By = OY + (Ay - OY) * gl;
      /* components of R on the axes: shadows of R that drop on to each axis; projection lines once they have landed */
      const op = sh > 0 ? 1 : 0.22;
      if (sh >= 1) {
        line(fg, Rx, Ry, Rx, OY, C.s, { w: 1, dash: '2 3', opacity: 0.7 });
        line(fg, Rx, Ry, OX, Ry, C.s, { w: 1, dash: '2 3', opacity: 0.7 });
      } else if (sh > 0) {
        /* the falling shadows, faint, from R down to each axis */
        arrow(fg, OX, OY, Rx, Ry + (OY - Ry) * sh, C.s, { w: 1.4, dash: '2 3' }).setAttribute('opacity', 0.45);
        arrow(fg, OX, OY, Rx + (OX - Rx) * sh, Ry, C.s, { w: 1.4, dash: '2 3' }).setAttribute('opacity', 0.45);
      }
      const xg = arrow(fg, OX, OY, Rx, OY, C.s, { w: 1.6, part: 'x-component' });
      xg.setAttribute('opacity', op * (sh > 0 ? Math.max(0.3, sh) : 1));
      sym(xg, (OX + Rx) / 2, OY + 22, 'Rx', C.s);
      const yg = arrow(fg, OX, OY, OX, Ry, C.s, { w: 1.6, part: 'y-component', label: 'Ry', labelAt: 0.5, side: rx >= 0 ? -1 : 1 });
      yg.setAttribute('opacity', op * (sh > 0 ? Math.max(0.3, sh) : 1));
      /* angle of R */
      const th = Math.atan2(ry, rx), r = 30, ag = part(el(fg, 'g'), 'angle');
      ag.setAttribute('opacity', sh >= 1 ? 1 : 0.22);
      if (Math.hypot(rx, ry) > 0.1) {
        const steps = 16, pts = [];
        for (let i = 0; i <= steps; i++) { const t = th * i / steps; pts.push([OX + r * Math.cos(t), OY - r * Math.sin(t)]); }
        path(ag, pts, C.ax, { w: 1.4 });
        sym(ag, OX + (r + 8) * Math.cos(th * 0.3), OY - (r + 8) * Math.sin(th * 0.3), 'θ', C.ax, { size: 12 });
      } else circle(ag, OX, OY, 3, { fill: C.ax });
      /* a, b and the resultant */
      arrow(fg, OX, OY, Ax, Ay, C.s, { w: 3, part: 'vector-a', label: 'a', side: -1 });
      /* the resultant: faint until b is in place, then it draws itself from the tail of a */
      if (rd > 0 && rd < 1) {
        arrow(fg, OX, OY, Rx, Ry, C.s, { w: 2.4, dash: '6 4', part: 'resultant' }).setAttribute('opacity', 0.12);
        arrow(fg, OX, OY, OX + (Rx - OX) * rd, OY + (Ry - OY) * rd, C.s, { w: 2.4, dash: '6 4' });
      } else arrow(fg, OX, OY, Rx, Ry, C.s, { w: 2.4, dash: '6 4', part: 'resultant', label: done ? 'R' : null, labelAt: 0.6, side: -1 }).setAttribute('opacity', done ? 1 : 0.12);
      arrow(fg, Bx, By, Bx + (Rx - Ax), By + (Ry - Ay), C.s, { w: 3, part: 'vector-b', label: 'b', side: 1 });
      const hg = part(el(fg, 'g'), 'head-to-tail');
      hg.setAttribute('opacity', gl >= 1 ? 1 : 0.22);
      circle(hg, Ax, Ay, 12, { fill: 'transparent' });
      el(hg, 'circle', { cx: Ax, cy: Ay, r: 12, fill: 'none', stroke: C.ax, 'stroke-width': 1.2, 'stroke-dasharray': '3 3' });
      gA && gA.move(Ax, Ay); gB && gB.move(Bx + (Rx - Ax), By + (Ry - Ay));
      const deg = th * 180 / Math.PI;
      ro.set('a', fmt(Math.hypot(s.ax, s.ay), 3) + ' m'); ro.set('b', fmt(Math.hypot(s.bx, s.by), 3) + ' m');
      ro.set('R', fmt(Math.hypot(rx, ry), 3) + ' m'); ro.set('c', fmt(rx, 3) + ' m, ' + fmt(ry, 3) + ' m'); ro.set('t', fmt(deg, 3) + '°');
    }
    let gA = null, gB = null;
    const ro = readout(st.panel, [{ key: 'a', label: '|a|', colour: C.s }, { key: 'b', label: '|b|', colour: C.s }, { key: 'R', label: '|R|', colour: C.s },
      { key: 'c', label: 'Rx, Ry', colour: C.s }, { key: 't', label: 'Angle θ', colour: C.ax }]);
    note(st.panel, 'Drag the heads of a and b. Put the tail of b on the head of a; R goes from the start to the end. Rx = ax + bx and Ry = ay + by.');
    if (st.mode === 'learn') {
      gA = handle(st, grips, 0, 0, (x, y) => {
        const [ux, uy] = clampU(snap((x - OX) / K), snap((OY - y) / K));
        const [rx, ry] = clampU(ux + s.bx, uy + s.by);
        s.ax = ux; s.ay = uy; s.bx = rx - ux; s.by = ry - uy; draw();
      }, { colour: C.s });
      gB = handle(st, grips, 0, 0, (x, y) => {
        const [ux, uy] = clampU(snap((x - OX) / K), snap((OY - y) / K));
        s.bx = ux - s.ax; s.by = uy - s.ay; draw();
      }, { colour: C.s });
      /* a grip held: show the finished picture and hold it while the finger is down */
      grips.addEventListener('pointerdown', () => { grab = true; u = Math.max(u, T_END); draw(); }, true);
      const let_go = () => { if (grab) after = 5; grab = false; };
      grips.addEventListener('pointerup', let_go); grips.addEventListener('pointercancel', let_go);
    }
    /* the build plays by itself in Learn; with Reduce Motion it plays once on Play */
    const wait = rest(st, 1.2);
    const run = loop(st, dt => {
      if (grab) return;
      if (after > 0) { after -= dt; return; }
      if (u >= T_HOLD) { if (!st.autoplay) { run.pause(); return; } if (wait(dt)) { u = 0; draw(); } return; }
      u += dt; draw();
      if (u >= T_HOLD && !st.autoplay) run.pause();
    });
    if (st.mode === 'learn') run.button(st.panel);
    const play0 = run.play; run.play = () => { if (u >= T_HOLD && !st.autoplay) u = 0; play0(); };
    draw();
    return { destroy() { run.pause(); } };
  }
};
