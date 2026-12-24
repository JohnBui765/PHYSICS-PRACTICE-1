/* Demonstration 30: Electromagnetic induction. A bar magnet moves into and out of a coil joined to a centre-zero
   galvanometer. The magnetic flux Φ through the coil changes, so an emf e = −N ΔΦ/Δt is induced; the needle swings
   one way as the magnet comes in and the other way as it goes out, and stays at zero when the magnet is still
   (Faraday). The induced current makes the near end of the coil repel the magnet coming in and attract it going out
   (Lenz). Drag the magnet, or press Play.

   Signs, so that every arrow agrees with every other: x points right, the coil's normal n points right (+x), and Φ > 0
   when the field goes through the coil from left to right (N pole on the magnet's right end). e = −N dΦ/dt.
   The winding is drawn as a helix whose front strands (solid) climb from bottom-left to top-right and whose back
   strands (faint) come down again. e < 0 (an N pole coming in) means the current runs UP the front strands: seen from
   the magnet, on the left, that is anticlockwise, so the coil's left end is an N pole (it repels the N pole). Going up
   the front strands, the current moves to the right along the coil: it enters by the left lead and leaves by the
   right one, so outside the coil it flows up the left wire and down the right wire. e > 0 reverses all of these. */
import { C, NPOLE, SPOLE, el, layer, part, label, sym, line, rect, circle, path, arrow, graph, handle, slider, toggle, readout, note, loop, fmt } from './kit.js';

const YC = 86;                                   /* the magnet's and the coil's axis */
const X0 = 208, X1 = 292, CH = 62;               /* coil: left end, right end, height */
const YT = YC - CH / 2, YB = YC + CH / 2;
const WA = X0 + 8, WB = X1 - 8, TURNS = 7, P = (WB - WA) / TURNS;   /* the winding, and its pitch */
const ML = 70, XMIN = 70, XMAX = 214;            /* magnet length; where its right end can go */
const A = 34;                                    /* how quickly the flux falls off with distance (px) */
const PHI = 4e-4;                                /* flux through one turn with the magnet's end at the coil (Wb) */
const ESC = 0.3;                                 /* galvanometer and graph full scale (V) */
const BOX = { x0: 6, y0: 10, x1: 354, y1: 170 };
const COPPER = C.m;

/* a small filled arrowhead at (x, y) pointing along (ux, uy) */
function head(g, x, y, ux, uy, colour, s = 6) {
  const L = Math.hypot(ux, uy) || 1, a = ux / L, b = uy / L;
  el(g, 'path', { d: `M${x + a * s} ${y + b * s}L${x - a * s - b * s * 0.7} ${y - b * s + a * s * 0.7}L${x - a * s + b * s * 0.7} ${y - b * s - a * s * 0.7}Z`, fill: colour });
}

export const demo = {
  id: 'd30', name: 'Magnet and coil', vi: 'Nam châm và cuộn dây', zone: 'magnetism', h: 330,
  parts: [
    { id: 'magnet', en: 'bar magnet' },
    { id: 'north-pole', en: 'north pole (N)' },
    { id: 'field-lines', en: 'magnetic field lines' },
    { id: 'coil', en: 'coil (solenoid)' },
    { id: 'galvanometer', en: 'galvanometer' },
    { id: 'induced-current', en: 'induced current' },
    { id: 'induced-pole', en: 'the pole the induced current makes (Lenz\u2019s law)' },
    { id: 'magnet-velocity', en: 'velocity of the magnet' },
    { id: 'flux-graph', en: 'magnetic flux Φ against time' },
    { id: 'emf-graph', en: 'induced emf e against time' }
  ],
  mount(st) {
    const s = Object.assign({ N: 200, speed: 1, flip: false }, st.setup);
    const practice = st.mode === 'practice';
    if (practice) { s.N = 200; s.flip = false; }
    /* x is the magnet's right-hand end */
    let x = 120, v = 0, e = 0, t = 0, hist = [];
    const fluxAt = xm => { const d = Math.max(0, X0 - xm); return PHI / Math.pow(1 + (d / A) * (d / A), 1.5) * (s.flip ? -1 : 1); };

    const back = layer(st.svg), fl = layer(st.svg), coilBack = layer(st.svg), mg = layer(st.svg), coilFront = layer(st.svg),
      wires = layer(st.svg), gal = layer(st.svg), gr = layer(st.svg), grips = layer(st.svg);
    rect(back, BOX.x0, BOX.y0, BOX.x1 - BOX.x0, BOX.y1 - BOX.y0, { fill: '#f4f1ea', r: 14 });

    /* field lines of the magnet, followed step by step from its N pole (two point poles 5 px inside its ends) */
    function drawField() {
      fl.replaceChildren();
      const g = part(el(fl, 'g'), 'field-lines'), sx = x - ML;
      const nP = s.flip ? [sx + 5, YC] : [x - 5, YC], sP = s.flip ? [x - 5, YC] : [sx + 5, YC], out = s.flip ? Math.PI : 0;
      const inMagnet = (px, py) => px > sx - 1 && px < x + 1 && py > YC - 14 && py < YC + 14;
      [0, 22, -22, 48, -48, 82, -82, 120, -120].forEach(deg => {
        const a0 = out + (s.flip ? -1 : 1) * deg * Math.PI / 180;
        let px = nP[0] + 3 * Math.cos(a0), py = nP[1] + 3 * Math.sin(a0);
        const pts = []; let started = false;
        for (let k = 0; k < 700; k++) {
          const dxn = px - nP[0], dyn = py - nP[1], rn = Math.pow(dxn * dxn + dyn * dyn, 1.5) || 1;
          const dxs = px - sP[0], dys = py - sP[1], rs2 = dxs * dxs + dys * dys, rs = Math.pow(rs2, 1.5) || 1;
          const bx = dxn / rn - dxs / rs, by = dyn / rn - dys / rs, bl = Math.hypot(bx, by) || 1;
          px += 2 * bx / bl; py += 2 * by / bl;
          if (rs2 < 36) break;
          if (px < BOX.x0 + 2 || px > BOX.x1 - 2 || py < BOX.y0 + 2 || py > BOX.y1 - 2) { if (started) pts.push([px, py]); break; }
          const inside = inMagnet(px, py);
          if (!inside) { started = true; pts.push([px, py]); } else if (started) break;
        }
        if (pts.length < 4) return;
        path(g, pts, C.field, { w: 1.4, opacity: 0.75 });
        const i = Math.min(pts.length - 2, Math.max(1, Math.round(pts.length * (deg === 0 ? 0.25 : 0.4))));
        head(g, pts[i][0], pts[i][1], pts[i + 1][0] - pts[i - 1][0], pts[i + 1][1] - pts[i - 1][1], C.field, 4.5);
      });
      sym(g, s.flip ? x + 14 : sx - 14, YC - 30, 'B', C.field);
    }
    /* the coil: a helix, so the way it is wound can be seen */
    function drawCoil() {
      coilBack.replaceChildren(); coilFront.replaceChildren();
      rect(coilBack, X0, YT, X1 - X0, CH, { fill: '#e9e4da', opacity: 0.55, r: 6 });
      const g = part(el(coilFront, 'g'), 'coil');
      for (let k = 0; k < TURNS; k++) {
        const xs = WA + k * P;
        el(coilBack, 'path', { d: `M${xs + P / 2} ${YT}Q${xs + 3 * P / 4 - 8} ${YC} ${xs + P} ${YB}`, fill: 'none', stroke: COPPER, 'stroke-width': 2.4, opacity: 0.4, 'stroke-linecap': 'round' });
        el(g, 'path', { d: `M${xs} ${YB}Q${xs + P / 4 + 8} ${YC} ${xs + P / 2} ${YT}`, fill: 'none', stroke: COPPER, 'stroke-width': 3, 'stroke-linecap': 'round' });
      }
      label(g, (X0 + X1) / 2, YB + 12, s.N + ' turns', { size: 9.5, colour: C.ax });
    }
    /* the pole the induced current gives the coil's near (left) end, drawn as the end seen from the magnet */
    function drawInducedPole() {
      const ip = part(el(coilFront, 'g'), 'induced-pole'), cx = X0 - 4, cy = 30;
      if (Math.abs(e) > 0.004) {
        const pole = e < 0 ? 'N' : 'S', facing = s.flip ? 'S' : 'N', repel = pole === facing;
        circle(ip, cx, cy, 11, { fill: pole === 'N' ? NPOLE : SPOLE, stroke: C.ax, w: 1 });
        label(ip, cx, cy + 0.5, pole, { size: 11, weight: 700 });
        /* the current round the end, anticlockwise for N, clockwise for S (as seen from the magnet) */
        const r = 15, acw = pole === 'N', a1 = -150, a2 = 150;
        const pt = a => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
        const [ax, ay] = pt(a1), [bx, by] = pt(a2);
        el(ip, 'path', { d: `M${ax} ${ay}A${r} ${r} 0 1 1 ${bx} ${by}`, fill: 'none', stroke: C.I, 'stroke-width': 1.8 });
        /* the arc runs clockwise on screen from a1 to a2; the head goes at the end the current is heading for */
        if (acw) head(ip, ax, ay, -Math.sin(a1 * Math.PI / 180) * -1, Math.cos(a1 * Math.PI / 180) * -1, C.I, 4.5);
        else head(ip, bx, by, -Math.sin(a2 * Math.PI / 180), Math.cos(a2 * Math.PI / 180), C.I, 4.5);
        label(ip, cx + 22, cy - 6, (acw ? 'anticlockwise' : 'clockwise') + ' \u2192 ' + pole, { size: 9.5, anchor: 'start', colour: C.ink });
        label(ip, cx + 22, cy + 7, repel ? 'repels the magnet' : 'attracts the magnet', { size: 9.5, anchor: 'start', colour: C.muted });
      } else {
        circle(ip, cx, cy, 11, { fill: '#fff', stroke: C.ax, w: 1 });
        label(ip, cx, cy, '–', { size: 11, colour: C.muted });
        label(ip, cx + 22, cy, 'no current: no pole', { size: 9.5, anchor: 'start', colour: C.muted });
      }
    }
    function drawMagnet() {
      mg.replaceChildren();
      const g = part(el(mg, 'g'), 'magnet'), sx = x - ML;
      const left = s.flip ? 'N' : 'S', right = s.flip ? 'S' : 'N';
      const lg = part(el(g, 'g'), left === 'N' ? 'north-pole' : null), rg = part(el(g, 'g'), right === 'N' ? 'north-pole' : null);
      rect(lg, sx, YC - 13, ML / 2, 26, { fill: left === 'N' ? NPOLE : SPOLE, stroke: C.ax, r: 3 });
      rect(rg, sx + ML / 2, YC - 13, ML / 2, 26, { fill: right === 'N' ? NPOLE : SPOLE, stroke: C.ax, r: 3 });
      label(lg, sx + ML / 4, YC, left, { size: 13, weight: 700 });
      label(rg, sx + 3 * ML / 4, YC, right, { size: 13, weight: 700 });
      const vg = part(el(mg, 'g'), 'magnet-velocity');
      if (Math.abs(v) > 4) { const len = Math.max(-46, Math.min(46, v * 0.4)); arrow(vg, x - ML / 2 - len / 2, YC + 30, x - ML / 2 + len / 2, YC + 30, C.v, { label: 'v', labelAt: 0.5, side: -1 }); }
      else circle(vg, x - ML / 2, YC + 30, 2.5, { fill: C.v });
    }
    function drawCircuit() {
      wires.replaceChildren(); gal.replaceChildren();
      const gx = 290, gy = 238, ex = WA + TURNS * P;
      path(wires, [[WA, YB], [WA, gy + 24], [gx - 44, gy + 24]], C.ax, { w: 2 });
      path(wires, [[ex, YB], [ex, 172], [344, 172], [344, gy + 24], [gx + 44, gy + 24]], C.ax, { w: 2 });
      /* induced current: on the front strands of the coil and on the wires, all from the sign of e */
      const cg = part(el(wires, 'g'), 'induced-current');
      if (Math.abs(e) > 0.004) {
        const up = e < 0 ? -1 : 1;     /* screen y direction of the current on the front strands and the left wire */
        [1, 3, 5].forEach(k => {
          const xs = WA + k * P, mx = 0.25 * xs + 0.5 * (xs + P / 4 + 8) + 0.25 * (xs + P / 2);
          head(cg, mx, YC, (P / 2) * -up, CH * up, C.I, 5);
        });
        arrow(cg, WA, 200 - up * 14, WA, 200 + up * 14, C.I, { w: 2.6 });
        arrow(cg, 344, 214 + up * 12, 344, 214 - up * 12, C.I, { w: 2.6 });   /* down the right wire when it is up the left one */
        sym(cg, WA - 9, 200, 'i', C.I, { anchor: 'end' });
      } else { line(cg, WA - 5, 200, WA + 5, 200, C.ax, { w: 1.5 }); label(cg, WA - 9, 200, 'i = 0', { size: 9.5, anchor: 'end', colour: C.muted }); }
      /* centre-zero galvanometer */
      const g = part(el(gal, 'g'), 'galvanometer'), r = 38;
      rect(g, gx - 44, gy - 6, 88, 56, { fill: '#fff', stroke: C.ax, r: 10, w: 1.5 });
      el(g, 'path', { d: `M${gx - r * 0.85} ${gy + 34}A${r} ${r} 0 0 1 ${gx + r * 0.85} ${gy + 34}`, fill: 'none', stroke: C.ax, 'stroke-width': 1.2 });
      for (let k = -4; k <= 4; k++) { const a = k * 13 * Math.PI / 180; line(g, gx + (r - 5) * Math.sin(a), gy + 40 - (r - 5) * Math.cos(a), gx + r * Math.sin(a), gy + 40 - r * Math.cos(a), C.ax, { w: 1 }); }
      label(g, gx, gy + 18, '0', { size: 9, weight: 400, colour: C.muted });
      const ang = Math.max(-52, Math.min(52, -e / ESC * 52)) * Math.PI / 180;
      line(g, gx, gy + 40, gx + (r - 8) * Math.sin(ang), gy + 40 - (r - 8) * Math.cos(ang), C.I, { w: 2.4 });
      circle(g, gx, gy + 40, 3, { fill: C.ax });
      label(g, gx, gy + 60, 'galvanometer', { size: 10, colour: C.ax });
      label(g, gx, gy - 16, 'e = ' + fmt(e * 1000, 3) + ' mV', { size: 10.5, colour: C.I, weight: 700 });
    }
    function drawGraphs() {
      gr.replaceChildren();
      const T = 2.4, t0 = Math.max(0, t - T), h = hist.filter(q => q.t >= t0);
      const a = graph(gr, { x: 30, y: 196, w: 150, h: 44, xmin: t0, xmax: t0 + T, ymin: -PHI * 1.1, ymax: PHI * 1.1, xlabel: 't', ylabel: 'Φ', part: 'flux-graph', grid: false });
      a.plot(h.map(q => [q.t, q.phi]), C.field, { w: 2 });
      const b = graph(gr, { x: 30, y: 268, w: 150, h: 44, xmin: t0, xmax: t0 + T, ymin: -ESC, ymax: ESC, xlabel: 't', ylabel: 'e', part: 'emf-graph', grid: false });
      b.plot(h.map(q => [q.t, Math.max(-ESC, Math.min(ESC, q.e))]), C.I, { w: 2 });
    }
    function draw() {
      drawField(); drawCoil(); drawInducedPole(); drawMagnet(); drawCircuit(); drawGraphs();
      ro.set('phi', fmt(s.N * fluxAt(x) * 1000, 2) + ' mWb'); ro.set('e', fmt(e * 1000, 3) + ' mV');
    }

    /* one step of time: the magnet's end moves to nx; v and e are smoothed a little so a jerky drag reads well */
    let prev = fluxAt(x);
    function advance(dt, nx, tau = 0.05) {
      const vr = (nx - x) / dt; x = nx;
      const phi = fluxAt(x), er = -s.N * (phi - prev) / dt; prev = phi;
      const k = Math.min(1, dt / tau); v += (vr - v) * k; e += (er - e) * k;
      if (Math.abs(e) < 2e-4 && vr === 0) { e = 0; v = 0; }
      t += dt; hist.push({ t, phi, e }); if (hist.length > 400) hist.shift();
    }

    const ro = readout(st.panel, [{ key: 'phi', label: 'NΦ (flux linkage)', colour: C.field }, { key: 'e', label: 'induced emf e', colour: C.I }]);
    note(st.panel, 'Move the magnet: the needle swings only while the flux is changing. Faster means a bigger emf: e = −N ΔΦ/Δt. The induced current always opposes the change (Lenz\u2019s law).');
    slider(st.panel, { label: 'Turns N', min: 50, max: 400, step: 50, value: s.N, onInput: val => { s.N = val; draw(); } });
    slider(st.panel, { label: 'Speed', min: 0.5, max: 2, step: 0.25, value: s.speed, unit: '×', onInput: val => { s.speed = val; } });
    toggle(st.panel, { label: 'S pole first', value: s.flip, onChange: val => { s.flip = val; hist = []; prev = fluxAt(x); e = 0; draw(); } });

    /* Play: in and out along the rail, starting from wherever the magnet is */
    let ph = null;
    const lp = loop(st, dt => {
      if (!dt) return;
      const mid = (XMIN + XMAX) / 2, amp = (XMAX - XMIN) / 2;
      if (ph == null) ph = Math.acos(Math.max(-1, Math.min(1, (mid - x) / amp)));
      ph += 2.2 * s.speed * dt;
      advance(dt, mid - amp * Math.cos(ph)); grip.move(x - ML / 2, YC + 56);
      draw();
    });
    lp.button(st.panel);
    /* dragging: a second loop runs only while the magnet is being moved, and stops once everything has settled */
    let target = x, still = 0;
    const dl = loop(st, dt => {
      if (!dt) return;
      still = target === x ? still + dt : 0;
      advance(dt, target, 0.1); draw();
      if (still > 0.3 && e === 0) dl.pause();
    });
    const grip = handle(st, grips, x - ML / 2, YC + 56, gx => {
      if (lp.running) lp.pause();
      ph = null; target = Math.max(XMIN, Math.min(XMAX, gx + ML / 2)); grip.move(target - ML / 2, YC + 56);
      if (!dl.running) dl.play();
    }, { colour: C.v });

    if (practice) {
      /* still: the magnet has been at rest, then moving in at 80 px/s for one second */
      x = 110; prev = fluxAt(x);
      for (let k = 1; k <= 64; k++) advance(0.025, k <= 24 ? 110 : 110 + 80 * (k - 24) * 0.025);
      e = -s.N * (fluxAt(x + 0.5) - fluxAt(x - 0.5)) * 80; v = 80;
      grip.move(x - ML / 2, YC + 56);
    }
    draw();
    return { destroy() { lp.pause(); dl.pause(); } };
  }
};
