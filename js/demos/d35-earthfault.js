/* d35 · Earthing and the RCD (Nối đất và chống dòng rò): a fault inside a metal kettle on a TT supply (the house has its
   own earth rod, as many Vietnamese houses do). Toggles: the circuit protective conductor (earth wire), the 30 mA RCD,
   and a hand on the case. The picture plays the fault by itself: the line conductor touches the case, the fault current
   flows where the toggles let it, and the RCD trips or nothing does.
   Numbers (teaching values, written on the picture): U0 = 220 V; earth rod R_A = 100 Ω; the supply transformer's earth
   R_B = 10 Ω; a person, hand to feet, about 1000 Ω (it varies a lot). With the earth wire, I_f = U0 ÷ (R_A + R_B) ≈ 2 A,
   far too small for a 16 A breaker but 67 times an RCD's 30 mA, so the RCD trips within 40 ms. Without it the case stays
   live at about I_f × R_A ≈ 200 V. Without the earth wire, nothing flows until someone touches the case; then the current
   goes through the person, about 0.2 A: the RCD still trips (additional protection), the breaker never does.
   setup: { earth: bool, rcd: bool, touch: bool } (defaults all true) */
import { C, el, layer, part, label, line, path, rect, circle, toggle, buttons, readout, note, loop, rest, fmt } from './kit.js';

const INS = { brown: '#8b5a2b', blue: '#2f6db3', green: '#3c9a4f', yellow: '#e3b52c' };
const U0 = 220, RA = 100, RB = 10, RBODY = 1000, IDN = 0.03, IN = 16;
const H = 420;

export const demo = {
  id: 'd35', name: 'Earthing and the RCD', vi: 'Nối đất và chống dòng rò', zone: 'home', h: H,
  parts: [
    { id: 'metal-case', en: 'metal case' },
    { id: 'fault-point', en: 'earth fault' },
    { id: 'cpc', en: 'circuit protective conductor' },
    { id: 'fault-current', en: 'fault current' },
    { id: 'rcd', en: 'residual current device' },
    { id: 'mcb', en: 'miniature circuit breaker' },
    { id: 'earth-bar', en: 'main earthing terminal' },
    { id: 'earth-electrode', en: 'earth electrode' },
    { id: 'person', en: 'person touching the case' }
  ],
  mount(st) {
    const su = st.setup || {};
    const learn = st.mode === 'learn';
    const s = { earth: su.earth !== false, rcd: su.rcd !== false, touch: su.touch !== false, t: su.t != null ? su.t : (learn ? 0 : 1.2) };
    const g = layer(st.svg);
    let flows = [];

    /* the physics of the moment */
    function state() {
      const fault = s.t >= 1;
      const tripAt = 1.6;                                   /* the picture shows the trip slowed down */
      let If = 0, Ibody = 0, Vcase = 0;
      if (fault) {
        if (s.earth) {
          If = U0 / (RA + RB);
          Vcase = If * RA;
          if (s.touch) Ibody = Vcase / RBODY;
        } else if (s.touch) { Ibody = U0 / (RBODY + RB); Vcase = Ibody * RBODY; }
      }
      const leak = If + Ibody;
      const tripped = fault && s.rcd && leak > IDN && s.t >= tripAt;
      if (tripped) { If = 0; Ibody = 0; Vcase = 0; }
      return { fault, If, Ibody, Vcase, leak: tripped ? 0 : leak, tripped, wouldTrip: s.rcd && (s.earth || s.touch) };
    }

    function cond(parent, pts, ins, I, o = {}) {
      const grp = el(parent, 'g', { 'data-part': o.part || null });
      if (ins === 'earth') { path(grp, pts, INS.green, { w: 3.4 }); path(grp, pts, INS.yellow, { w: 3.4, dash: '5 5' }); }
      else path(grp, pts, INS[ins] || ins, { w: 3.2 });
      if (I > 1e-6) {
        const f = path(grp, pts, C.I, { w: 2, dash: '3 8' });
        flows.push({ el: f, sp: 22 + 30 * Math.min(1, I) });
      }
      return grp;
    }

    function draw() {
      flows = [];
      g.replaceChildren();
      const q = state();
      const Iload = q.tripped ? 0 : 2000 / U0;
      /* ground */
      rect(g, 0, 330, 360, 90, { fill: '#e8dcc4' });
      line(g, 0, 330, 360, 330, '#8b7d62', { w: 1.5 });
      label(g, 350, 344, 'ground', { size: 8.5, anchor: 'end', colour: '#6b5f49' });

      /* the consumer unit */
      rect(g, 8, 40, 116, 196, { fill: '#efe8d6', stroke: C.ax, w: 1.3, r: 8 });
      label(g, 66, 52, 'consumer unit', { size: 9, colour: C.muted });
      label(g, 66, 30, 'supply from EVN', { size: 8.5, colour: C.muted });
      const rcd = part(el(g, 'g'), 'rcd');
      rect(rcd, 18, 86, 46, 70, { fill: '#fff', stroke: C.ax, w: 1.3, r: 4 });
      label(rcd, 41, 98, 'RCD', { size: 9.5, weight: 700 });
      label(rcd, 41, 110, '30 mA', { size: 8.5, weight: 600 });
      rect(rcd, 33, q.tripped ? 132 : 116, 16, 16, { fill: !s.rcd ? '#d9d4c8' : q.tripped ? C.bad : C.ok, r: 3 });
      if (!s.rcd) line(rcd, 18, 86, 64, 156, C.bad, { w: 2 });
      const mcb = part(el(g, 'g'), 'mcb');
      rect(mcb, 72, 86, 42, 70, { fill: '#fff', stroke: C.ax, w: 1.3, r: 4 });
      label(mcb, 93, 98, 'MCB', { size: 9.5, weight: 700 });
      label(mcb, 93, 110, IN + ' A', { size: 8.5, weight: 600 });
      rect(mcb, 85, 116, 16, 16, { fill: C.ok, r: 3 });
      label(g, 66, 168, q.tripped ? 'RCD tripped' : '', { size: 9, weight: 700, colour: C.bad });
      const bar = part(el(g, 'g'), 'earth-bar');
      rect(bar, 20, 196, 92, 12, { fill: '#c9a227', stroke: '#7b6416', w: 1, r: 3 });
      label(bar, 66, 186, 'main earthing terminal', { size: 8.5, colour: C.ax });

      /* the kettle (metal case) */
      const kx = 196, ky = 120;
      const mc = part(el(g, 'g'), 'metal-case');
      path(mc, [[kx, ky], [kx + 92, ky], [kx + 84, ky + 110], [kx + 8, ky + 110]], C.ax, { fill: '#cfd6dc', close: true, w: 1.6 });
      path(mc, [[kx + 92, ky + 18], [kx + 118, ky + 26], [kx + 112, ky + 78], [kx + 88, ky + 82]], C.ax, { w: 5 });
      label(mc, kx + 46, ky + 96, 'metal case', { size: 9, weight: 600 });
      if (q.Vcase > 1) label(g, kx + 46, ky + 126, 'case at ' + fmt(q.Vcase, 2) + ' V', { size: 10, weight: 700, colour: C.bad });
      /* the element inside, between L and N */
      path(g, [[kx + 20, ky + 40], [kx + 30, ky + 30], [kx + 40, ky + 50], [kx + 50, ky + 30], [kx + 60, ky + 50], [kx + 72, ky + 40]], C.Q, { w: 2 });
      /* L and N from the breaker to the element */
      cond(g, [[93, 86], [93, 74], [kx + 20, 74], [kx + 20, ky + 40]], 'brown', Iload + q.If + q.Ibody);
      cond(g, [[41, 86], [41, 58], [kx + 72, 58], [kx + 72, ky + 40]], 'blue', Iload);
      label(g, 160, 84, 'L', { size: 9, weight: 700, colour: INS.brown });
      label(g, 160, 48, 'N', { size: 9, weight: 700, colour: INS.blue });
      /* the fault: L touches the case */
      const fp = part(el(g, 'g', { opacity: q.fault ? 1 : 0.25 }), 'fault-point');
      path(fp, [[kx + 20, ky + 40], [kx + 12, ky + 52], [kx + 20, ky + 58], [kx + 6, ky + 74]], C.bad, { w: 2.4 });
      label(fp, kx + 36, ky + 72, 'fault', { size: 9, weight: 700, colour: C.bad });
      /* the circuit protective conductor (earth wire) from the case to the earth bar */
      const cpcG = part(el(g, 'g', { opacity: s.earth ? 1 : 0.25 }), 'cpc');
      cond(cpcG, [[kx + 10, ky + 100], [170, ky + 100], [170, 202], [112, 202]], 'earth', q.If);
      label(g, 128, 236, s.earth ? 'earth wire (cpc)' : 'earth wire missing', { size: 8.5, anchor: 'start', colour: s.earth ? '#2e7d32' : C.bad, weight: 700 });
      if (!s.earth) { line(g, 162, 203, 178, 219, C.bad, { w: 2.4 }); line(g, 178, 203, 162, 219, C.bad, { w: 2.4 }); }
      /* the earth electrode */
      const ee = part(el(g, 'g'), 'earth-electrode');
      cond(ee, [[40, 208], [40, 330]], 'earth', q.If);
      rect(ee, 36, 330, 8, 62, { fill: '#8a5a2b' });
      label(ee, 52, 380, 'earth rod, 100 \u03a9', { size: 8.5, anchor: 'start', colour: C.ax });
      /* the fault current through the soil back to the supply's earth */
      const fc = part(el(g, 'g'), 'fault-current');
      const soilI = q.If + q.Ibody;
      if (soilI > 1e-6) { const f = path(fc, [[44, 392], [180, 404], [300, 404]], C.I, { w: 2, dash: '3 8' }); flows.push({ el: f, sp: 30 }); }
      else path(fc, [[44, 392], [180, 404], [300, 404]], C.I, { w: 1.2, dash: '2 6', opacity: 0.35 });
      label(fc, 306, 404, 'to the supply\u2019s earth (R_B)', { size: 8.5, anchor: 'end', colour: C.I });
      label(fc, 180, 392, q.tripped ? 'fault current: 0 (disconnected)' : 'fault current ' + fmt(soilI, 2) + ' A', { size: 8.5, colour: C.I, weight: 700 });
      /* the person */
      const pr = part(el(g, 'g', { opacity: s.touch ? 1 : 0.3 }), 'person');
      const px = 336;
      circle(pr, px, 176, 10, { fill: '#f4dec1', stroke: C.ax, w: 1.2 });
      line(pr, px, 186, px, 268, C.ax, { w: 2.4 });
      line(pr, px, 206, kx + 112, ky + 62, C.ax, { w: 2.4 });
      line(pr, px, 268, px - 10, 330, C.ax, { w: 2.4 }); line(pr, px, 268, px + 10, 330, C.ax, { w: 2.4 });
      if (q.Ibody > 1e-6) {
        const f = path(pr, [[kx + 112, ky + 62], [px, 206], [px, 268], [px + 6, 330]], C.I, { w: 2, dash: '3 8' });
        flows.push({ el: f, sp: 30 });
        label(g, px - 4, 154, 'I = ' + fmt(q.Ibody, 2) + ' A', { size: 9, weight: 700, colour: C.bad, anchor: 'end' });
      }
      readings(q);
    }

    let ro = null, nt = null, lp = null;
    function readings(q) {
      if (!ro) return;
      ro.set('f', q.fault ? fmt(q.If + q.Ibody, 2) + ' A' : '0 A');
      ro.set('d', q.fault ? fmt(q.leak * 1000, 3) + ' mA' : '0 mA');
      ro.set('v', fmt(q.Vcase, 2) + ' V');
      const msg = !q.fault ? 'Normal: the current out on L comes back on N, so the RCD sees no difference.'
        : q.tripped ? 'The current leaking to earth is far above 30 mA, so the RCD trips within 40 ms and the case is safe.'
        : !s.earth && !s.touch ? 'No earth wire: nothing flows yet, but the case is live. The first person to touch it completes the circuit.'
        : !s.rcd && s.earth ? 'About 2 A flows to earth: far too small to trip a 16 A breaker. With no RCD the case stays at about 200 V.'
        : !s.rcd ? 'With no earth wire and no RCD, the current goes through the person and nothing switches it off.'
        : 'The RCD is about to trip.';
      nt.set(msg);
    }
    if (learn) {
      const wait = rest(st, 1.6);
      lp = loop(st, (dt, tt) => {
        const was = state();
        s.t += dt * 0.8;
        const now = state();
        if (now.fault !== was.fault || now.tripped !== was.tripped) draw();
        flows.forEach(f => f.el.setAttribute('stroke-dashoffset', String(Math.round(-f.sp * tt * 10) / 10)));
        if (s.t > 3.2 && wait(dt)) { s.t = 0; draw(); }
      });
      lp.button(st.panel, [{ label: 'Reset', onClick: () => { s.t = 0; draw(); } }]);
      toggle(st.panel, { label: 'Earth wire (cpc)', value: s.earth, onChange: v => { s.earth = v; s.t = 0; draw(); } });
      toggle(st.panel, { label: 'RCD 30 mA', value: s.rcd, onChange: v => { s.rcd = v; s.t = 0; draw(); } });
      toggle(st.panel, { label: 'Hand on the case', value: s.touch, onChange: v => { s.touch = v; s.t = 0; draw(); } });
      ro = readout(st.panel, [
        { key: 'f', label: 'Fault current', colour: C.I },
        { key: 'd', label: 'Residual current' },
        { key: 'v', label: 'Case voltage' }
      ]);
      nt = note(st.panel, '');
    }
    draw();
    return { destroy() { if (lp) lp.pause(); } };
  }
};
