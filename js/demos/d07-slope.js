/* Demonstration 7: Block on a slope. Weight P splits into Px along the slope and Py into it. The normal
   force N balances Py. Friction acts up the slope: static friction holds the block (Fms = Px) while
   tan θ ≤ μ; beyond that the block slides with Fms = μN and a = g(sin θ − μ cos θ). N′ is the block's
   push on the slope: the Newton's-third-law partner of N. (One μ is used for static and sliding friction.)
   Play (kelvin-v6): when the lesson's block is held still (tan θ ≤ μ), the slope tilts slowly: static friction grows
   with Px until, at the critical angle tan θc = μ (marked), the block slips and slides; then it starts again. In the
   third-law lesson N and N′ also pulse together: equal in size, opposite in direction, on different objects.
   A slope that already slides (tan θ > μ) plays as before. Moving a slider or the grip stops the tilting. */
import { C, ATLAS, GROUND, el, layer, part, label, sym, line, path, arrow, handle, slider, readout, note, loop, rest, fmt } from './kit.js';

const G = 9.8, GY = 222, BX = 340, L = 270, B = 40, PXM = 40;

export const demo = {
  id: 'd07', name: 'Block on a slope', vi: 'Vật trên mặt phẳng nghiêng', zone: 'forces', h: 300,
  parts: [
    { id: 'block', en: 'the block' },
    { id: 'weight', en: 'weight P' },
    { id: 'weight-parallel', en: 'component of weight along the slope Px' },
    { id: 'weight-perp', en: 'component of weight into the slope Py' },
    { id: 'normal', en: 'normal force N on the block' },
    { id: 'normal-pair', en: 'push of the block on the slope N′ (pair of N)' },
    { id: 'friction', en: 'friction Fms' },
    { id: 'acceleration', en: 'acceleration down the slope' },
    { id: 'angle', en: 'angle of the slope θ' },
    { id: 'inclined-plane', en: 'the inclined plane (the slope)' },
    { id: 'ground', en: 'the horizontal ground' }
  ],
  mount(st) {
    const s = Object.assign({ ang: 30, mu: 0.3, m: 2 }, st.setup);
    let p = 0.4 * L, v = 0;
    /* tilt: the slope rises by itself (only when the lesson's block starts held); pair: the third-law lesson */
    const ang0 = s.ang, mu0 = s.mu;
    let tilt = Math.tan(s.ang * Math.PI / 180) <= s.mu + 1e-9, ph = 0, beat = 0;
    const pair = 'pair' in st.setup ? !!st.setup.pair : (st.setup.ang === 20 && st.setup.mu === 0.5);
    const crit = () => Math.atan(s.mu) * 180 / Math.PI;
    const bg = layer(st.svg), fg = layer(st.svg), grips = layer(st.svg);
    const k = 70 / (s.m * G);                     /* pixels per newton: weight is always 70 px long */

    const forces = () => {
      const t = s.ang * Math.PI / 180, P = s.m * G, Px = P * Math.sin(t), Py = P * Math.cos(t);
      const holds = Math.tan(t) <= s.mu + 1e-9;
      const F = holds ? Px : s.mu * Py;
      return { t, P, Px, Py, N: Py, F, holds, a: holds ? 0 : (Px - F) / s.m };
    };
    let grip = null;
    function draw() {
      bg.replaceChildren(); fg.replaceChildren();
      const f = forces(), c = Math.cos(f.t), sn = Math.sin(f.t);
      const TL = [BX - L * c, GY - L * sn], d = [c, sn], n = [sn, -c];
      const at = (o, a, b) => [o[0] + a * d[0] + b * n[0], o[1] + a * d[1] + b * n[1]];
      /* ground and wedge */
      path(bg, [[0, GY], [360, GY], [360, 300], [0, 300]], C.ax, { fill: GROUND, close: true, part: 'ground' });
      path(bg, [TL, [BX, GY], [TL[0], GY]], C.ax, { fill: ATLAS[2], stroke: true, close: true, w: 1.4, part: 'inclined-plane' });
      /* angle at the foot */
      const ag = part(el(bg, 'g'), 'angle'), arc = [];
      for (let i = 0; i <= 12; i++) { const u = f.t * i / 12; arc.push([BX - 34 * Math.cos(u), GY - 34 * Math.sin(u)]); }
      path(ag, s.ang === 0 ? [[BX - 34, GY], [BX - 34, GY - 1]] : arc, C.ax, { w: 1.4 });
      sym(ag, BX - 46 * Math.cos(f.t / 2) - 4, GY - 46 * Math.sin(f.t / 2) + 2, 'θ', C.ax);
      /* the block */
      const Pc = at(TL, p, 0), Cc = at(Pc, 0, B / 2);
      const bk = part(el(fg, 'g'), 'block');
      path(bk, [at(Pc, -B / 2, 0), at(Pc, B / 2, 0), at(Pc, B / 2, B), at(Pc, -B / 2, B)], C.m, { fill: ATLAS[3], stroke: true, close: true, w: 1.4 });
      /* forces on the block (from its centre), friction along the contact surface */
      const end = (o, dir, mag) => [o[0] + dir[0] * mag * k, o[1] + dir[1] * mag * k];
      arrow(fg, Cc[0], Cc[1], ...end(Cc, d, f.Px), C.F, { w: 1.8, dash: '5 3', part: 'weight-parallel', label: 'Px', side: -1, labelAt: 0.85 });
      arrow(fg, Cc[0], Cc[1], ...end(Cc, [-n[0], -n[1]], f.Py), C.F, { w: 1.8, dash: '5 3', part: 'weight-perp', label: 'Py', side: 1, labelAt: 0.92 });
      arrow(fg, Cc[0], Cc[1], Cc[0], Cc[1] + f.P * k, C.F, { w: 2.6, part: 'weight', label: 'P', side: -1, labelAt: 0.85 });
      const pw = pair && st.mode === 'learn' ? 2.4 + 1.6 * (0.5 - 0.5 * Math.cos(beat * Math.PI * 2 / 1.3)) : null;
      arrow(fg, Cc[0], Cc[1], ...end(Cc, n, f.N), C.F, { w: pw || 2.6, part: 'normal', label: 'N', side: -1, labelAt: 0.85 });
      const fo = at(Pc, -B / 2, 2);
      arrow(fg, fo[0], fo[1], ...end(fo, [-d[0], -d[1]], f.F), C.F, { w: 2.6, part: 'friction', label: 'Fms', side: -1, labelAt: 0.8 });
      /* the pair of N: on the slope, at the contact, pointing into it */
      const no = at(Pc, B / 2 + 16, 0);
      arrow(fg, no[0], no[1], ...end(no, [-n[0], -n[1]], f.N), C.F, { w: pw || 2.2, part: 'normal-pair', label: 'N′', side: 1, labelAt: 0.9 });
      if (pair) {
        label(fg, 12, 18, 'N′ and N: the same size, opposite directions,', { size: 10.5, anchor: 'start', colour: C.F });
        label(fg, 12, 33, 'on different objects (slope and block)', { size: 10.5, anchor: 'start', colour: C.F });
      }
      /* the critical angle tan θc = μ, while the slope tilts */
      if (tilt && st.mode === 'learn' && s.mu > 0) {
        const tc = crit() * Math.PI / 180, R2 = L + 12, ex = BX - R2 * Math.cos(tc), ey = GY - R2 * Math.sin(tc);
        line(bg, BX, GY, ex, ey, C.ax, { w: 1.2, dash: '5 4', opacity: 0.75 });
        label(bg, 354, GY - (BX - 232) * Math.tan(tc) - 11, 'θc = ' + fmt(crit(), 3) + '°: tan θc = μ', { size: 10, anchor: 'end', colour: C.ax });
      }
      /* acceleration, down the slope, outside the block */
      const ao = at(Pc, -B / 2 - 34, B + 8);
      const acg = arrow(fg, ao[0], ao[1], ...[ao[0] + d[0] * f.a * 10, ao[1] + d[1] * f.a * 10], C.a, { w: 2.2, part: 'acceleration', label: f.a > 0 ? 'a' : null, side: -1 });
      if (!(f.a > 0)) sym(acg, ao[0], ao[1] - 12, 'a = 0', C.a, { size: 11 });
      if (grip) grip.move(TL[0], TL[1]);
      ro.set('px', fmt(f.Px, 3) + ' N'); ro.set('f', fmt(f.F, 3) + ' N' + (f.holds ? ' (static)' : ' (sliding)')); ro.set('a', fmt(f.a, 3) + ' m/s²');
      nt.set(f.holds ? `tan θ = ${fmt(Math.tan(f.t), 2)} ≤ μ = ${fmt(s.mu, 2)}: static friction holds the block. Fms = Px, so a = 0.`
        : `tan θ = ${fmt(Math.tan(f.t), 2)} > μ = ${fmt(s.mu, 2)}: the block slides. Fms = μN and a = g(sin θ − μ cos θ).`);
    }

    const sa = slider(st.panel, { label: 'Angle θ', min: 0, max: 55, step: 1, value: s.ang, unit: '°', onInput: x => { tilt = false; s.ang = x; v = 0; draw(); } });
    const sm = slider(st.panel, { label: 'Friction coefficient μ', min: 0, max: 1, step: 0.05, value: s.mu, colour: C.F, onInput: x => { tilt = false; s.mu = x; v = 0; draw(); } });
    const ro = readout(st.panel, [{ key: 'px', label: 'Px = P sin θ', colour: C.F }, { key: 'f', label: 'Friction Fms', colour: C.F }, { key: 'a', label: 'Acceleration', colour: C.a }]);
    const nt = note(st.panel, '');
    if (st.mode === 'learn') grip = handle(st, grips, 0, 0, (x, y) => {
      const a = Math.round(Math.max(0, Math.min(55, Math.atan2(GY - y, BX - x) * 180 / Math.PI)));
      tilt = false; s.ang = a; sa.set(a); v = 0; draw();
    }, { colour: C.ax });
    /* back to the lesson's slope, the block held still */
    const back = () => { s.ang = ang0; s.mu = mu0; sa.set(ang0); sm.set(mu0); p = 0.4 * L; v = 0; ph = 0; };
    const wait = rest(st, 1.2);
    let slid = false;
    const run = loop(st, dt => {
      beat += dt;
      if (tilt) {
        /* a short look at the start, then 2° a second, a little past θc so the slide is easy to see */
        ph += dt;
        if (ph > 0.8 && !slid && s.ang < crit() + 4) { s.ang = Math.min(crit() + 4, s.ang + 2 * dt); sa.set(Math.round(s.ang)); }
        const f = forces();
        if (!f.holds) { v += f.a * dt; p += v * dt * PXM; }
        if (p > L - B) {
          p = L - B; v = 0; slid = true;
          if (!st.autoplay) { back(); slid = false; run.pause(); draw(); return; }
        }
        if (slid && wait(dt)) { back(); slid = false; }
        draw(); return;
      }
      const f = forces();
      v += f.a * dt; p += v * dt * PXM;
      if (p > L - B) { p = 0.2 * L; v = 0; }
      draw();
    });
    run.button(st.panel, [{ label: 'Reset', onClick: () => { run.pause(); tilt = Math.tan(ang0 * Math.PI / 180) <= mu0 + 1e-9; slid = false; back(); draw(); } }]);
    draw();
    return { destroy() { run.pause(); } };
  }
};
