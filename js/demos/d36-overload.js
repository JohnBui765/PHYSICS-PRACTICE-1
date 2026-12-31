/* d36 · Breakers, fuses and cable sizes (Aptomat, cầu chì và tiết diện dây): one radial socket circuit fed from a
   Type B miniature circuit breaker (MCB) in the consumer unit. Switch appliances on and the design current
   I_b = ΣP ÷ U grows (U = 220 V, Vietnam's mains, rms). The rule for choosing the breaker and the cable
   (BS 7671 433.1.1, IEC 60364-4-43) is I_b ≤ I_n ≤ I_z:
     I_b  design current: what the circuit is expected to carry
     I_n  the breaker's rated current (16 A for a B16)
     I_z  the cable's current-carrying capacity where it is installed: I_z = I_t × C_a
   Each inequality shows ✓ and green when true, ✗ and red when false, so colour is never the only clue.

   The cable table is a TEACHING table: typical, two cables in conduit, 30 °C (close to BS 7671 Table 4D5,
   reference method B, for flat twin-and-earth cable; real values depend on how the cable is installed):
     1.5 mm² 17.5 A · 2.5 mm² 24 A · 4 mm² 32 A · 6 mm² 41 A
   Ambient-temperature correction C_a: 1.00 at 30 °C, 0.94 at 35 °C (a hot Saigon roof space can be hotter still).

   The cable warms: its tint (C.Q, heat) deepens as (I_b ÷ I_z)² grows, because the heat made in it is I²R.
   The trip-time model is SIMPLE and MONOTONE, not a maker's curve: for an overload of M = I_b ÷ I_n with 1 < M < 5,
   the thermal trip (the bimetal strip) takes about 30 ÷ (M − 1)² seconds (M = 1.45: about 2.5 min; M = 2.55: about
   12 s, inside the Type B band of 1 to 60 s); at M ≥ 5 (a Type B trips magnetically somewhere between 3 and 5 × I_n)
   the magnetic trip opens it in under 0.01 s. "Short circuit" makes the current many times I_n: magnetic trip at once.
   Time runs × 10 while an overload is timed.

   Wires are objects, drawn in their insulation colours as in d33 (brown line, blue neutral, green-and-yellow earth),
   always lettered L, N, E. Current is C.I: with a.c. the dashes on L and N swing back and forth, opposite ways.

   setup: { In: 10 | 16 | 20 | 25 | 32, mm: 1.5 | 2.5 | 4 | 6, temp: 30 | 35,
            on: ['kettle', 'rice', 'iron', 'fan', 'hob', 'heater'] (the appliances switched on) }
   Default (and Practice): 16 A, 2.5 mm², 30 °C, kettle and rice cooker on. */
import { C, el, layer, part, label, line, path, rect, circle, buttons, readout, note, loop, fmt } from './kit.js';

const U = 220;
const H = 420;
const RATINGS = [10, 16, 20, 25, 32];
/* typical, two cables in conduit, 30 °C (teaching table) */
const CABLES = [{ mm: 1.5, It: 17.5 }, { mm: 2.5, It: 24 }, { mm: 4, It: 32 }, { mm: 6, It: 41 }];
const CA = { 30: 1.0, 35: 0.94 };
const APPS = [
  { id: 'kettle', l1: 'kettle', l2: '', W: 2000, btn: 'Kettle' },
  { id: 'rice', l1: 'rice', l2: 'cooker', W: 700, btn: 'Rice cooker' },
  { id: 'iron', l1: 'iron', l2: '', W: 1200, btn: 'Iron' },
  { id: 'fan', l1: 'fan', l2: '', W: 60, btn: 'Fan' },
  { id: 'hob', l1: 'induction', l2: 'hob', W: 2000, btn: 'Induction hob' },
  { id: 'heater', l1: 'water', l2: 'heater', W: 4500, btn: 'Water heater' }
];
const INS = { brown: '#8b5a2b', blue: '#2f6db3', yellow: '#e3b52c', green: '#3c9a4f' };
const SHEATH = '#e6e1d6', COPPER = '#c77d3b', PLATE = '#faf6ec';
const SPEED = 10;                                 /* real seconds per second on screen, while an overload is timed */
const XS = [104, 150, 196, 242, 288, 334];        /* the six sockets along the cable */
const CY = 71;                                    /* the cable's centre line */

/* the thermal trip time of the simple model (seconds of real time), or 0.005 for the magnetic trip */
export function tripTime(M) {
  if (M <= 1) return Infinity;
  if (M >= 5) return 0.005;
  return 30 / ((M - 1) * (M - 1));
}
const clock = t => {
  if (t < 1) return 'under 1 s';
  if (t < 60) return Math.round(t) + ' s';
  const m = Math.floor(t / 60), s = Math.round(t % 60);
  return m + ' min' + (s ? ' ' + s + ' s' : '');
};

export const demo = {
  id: 'd36', name: 'Breakers, fuses and cable sizes', vi: 'Aptomat, cầu chì và tiết diện dây', zone: 'home', h: H,
  parts: [
    { id: 'breaker', en: 'miniature circuit breaker (MCB), Type B' },
    { id: 'rating', en: 'rated current I_n of the breaker' },
    { id: 'cable', en: 'radial circuit cable' },
    { id: 'csa', en: 'cross-sectional area of the conductor (mm²)' },
    { id: 'appliance', en: 'appliance (the load)' },
    { id: 'cable-heat', en: 'heat in the cable (I²R)' }
  ],
  mount(st) {
    const su = st.setup || {};
    const learn = st.mode === 'learn';
    const s = {
      In: RATINGS.includes(+su.In) ? +su.In : 16,
      mm: CABLES.some(c => c.mm === +su.mm) ? +su.mm : 2.5,
      temp: +su.temp === 35 ? 35 : 30,
      on: new Set(Array.isArray(su.on) ? su.on : ['kettle', 'rice'])
    };
    /* trip: '' (closed), 'thermal' or 'magnetic'; prog: 0–1 of the thermal delay used up; heat: the cable's warmth */
    let trip = '', prog = 0, flash = 0, heat = null;
    const g = layer(st.svg);
    let flows = [];

    const calc = () => {
      const P = APPS.reduce((a, x) => a + (s.on.has(x.id) ? x.W : 0), 0);
      const Ib = P / U, cab = CABLES.find(c => c.mm === s.mm), Ca = CA[s.temp], Iz = cab.It * Ca;
      const I = trip ? 0 : Ib;                    /* what actually flows */
      return { P, Ib, I, It: cab.It, Ca, Iz, M: Ib / s.In };
    };
    const heatTarget = q => Math.min(1.6, (q.I / q.Iz) * (q.I / q.Iz));

    /* text with subscripts: bits = ['I', ['b'], ' = 12 A'] (an array is a subscript) */
    function sub(parent, x, y, bits, o = {}) {
      const size = o.size || 11;
      /* start-anchored only: some SVG renderers place tspans of a centred text wrongly */
      const t = label(parent, x, y, null, Object.assign({}, o, { anchor: 'start' }));
      let down = false;
      bits.forEach(b => {
        const isSub = Array.isArray(b);
        const a = { dy: isSub && !down ? 3 : (!isSub && down ? -3 : null), 'font-size': isSub ? Math.max(8.5, size * 0.78) : null };
        el(t, 'tspan', a, isSub ? b[0] : b);
        down = isSub;
      });
      return t;
    }
    /* a conductor of the cable, with its a.c. current dashes */
    function cond(parent, pts, ins, I, dir) {
      if (ins === 'earth') { path(parent, pts, INS.green, { w: 3 }); path(parent, pts, INS.yellow, { w: 3, dash: '5 5' }); }
      else path(parent, pts, INS[ins], { w: 3 });
      if (I > 1e-6) {
        const f = path(parent, pts, C.I, { w: 1.6, dash: '2 9' });
        flows.push({ el: f, dir, amp: Math.min(14, 4 + 2 * Math.sqrt(I)) });
      }
    }
    const tappable = (grp, fn) => { if (learn) { grp.style.cursor = 'pointer'; grp.addEventListener('click', e => { e.stopPropagation(); fn(); }); } return grp; };

    /* small drawings of the six appliances, centred on (x, y) */
    function glyph(p, id, x, y) {
      const ink = { fill: '#fff', stroke: C.ax, w: 1.4 };
      if (id === 'kettle') {
        el(p, 'path', { d: `M${x - 11} ${y + 12} L${x - 8} ${y - 9} H${x + 8} L${x + 11} ${y + 12} Z`, fill: '#fff', stroke: C.ax, 'stroke-width': 1.4, 'stroke-linejoin': 'round' });
        path(p, [[x + 9, y - 5], [x + 15, y - 2], [x + 14, y + 7], [x + 10, y + 9]], C.ax, { w: 2 });
      } else if (id === 'rice') {
        rect(p, x - 13, y - 4, 26, 16, Object.assign({ r: 6 }, ink));
        rect(p, x - 11, y - 10, 22, 7, Object.assign({ r: 3 }, ink));
        circle(p, x, y + 4, 2.4, { fill: C.ax });
      } else if (id === 'iron') {
        el(p, 'path', { d: `M${x - 14} ${y + 10} Q${x - 10} ${y - 4} ${x + 6} ${y - 4} L${x + 14} ${y + 10} Z`, fill: '#fff', stroke: C.ax, 'stroke-width': 1.4, 'stroke-linejoin': 'round' });
        path(p, [[x - 6, y - 4], [x - 4, y - 10], [x + 7, y - 10], [x + 8, y - 4]], C.ax, { w: 1.6 });
      } else if (id === 'fan') {
        circle(p, x, y - 2, 11, ink);
        [0, 120, 240].forEach(a => {
          const r = a * Math.PI / 180;
          el(p, 'ellipse', { cx: x + 5.5 * Math.cos(r), cy: y - 2 + 5.5 * Math.sin(r), rx: 5, ry: 2.4, fill: C.muted, transform: `rotate(${a} ${x + 5.5 * Math.cos(r)} ${y - 2 + 5.5 * Math.sin(r)})` });
        });
        line(p, x, y + 9, x, y + 13, C.ax, { w: 2 });
      } else if (id === 'hob') {
        rect(p, x - 15, y - 6, 30, 16, Object.assign({ r: 3 }, ink));
        circle(p, x - 7, y + 2, 5, { stroke: C.ax, w: 1.2 }); circle(p, x + 7, y + 2, 5, { stroke: C.ax, w: 1.2 });
      } else {
        rect(p, x - 9, y - 13, 18, 26, Object.assign({ r: 4 }, ink));
        circle(p, x, y - 4, 3, { stroke: C.ax, w: 1.2 });
        line(p, x - 4, y + 13, x - 4, y + 16, C.ax, { w: 1.6 }); line(p, x + 4, y + 13, x + 4, y + 16, C.ax, { w: 1.6 });
      }
    }

    function draw() {
      flows = [];
      g.replaceChildren();
      const q = calc();
      if (heat == null || !learn) heat = heatTarget(q);
      const on = !trip;
      label(g, 12, 14, 'A radial socket circuit · U = 220 V a.c.', { size: 10, anchor: 'start', weight: 700 });
      label(g, 348, 14, 'Type B MCB', { size: 9, anchor: 'end', colour: C.muted });

      /* ---- the breaker ---- */
      const br = part(el(g, 'g'), 'breaker');
      line(br, 44, 22, 44, 32, C.ax, { w: 2 });
      rect(br, 14, 30, 60, 122, { fill: '#fff', stroke: C.ax, w: 1.5, r: 5 });
      rect(br, 34, 44, 20, 40, { fill: '#ece7dc', stroke: C.ax, w: 1, r: 4 });
      rect(br, 36, on ? 46 : 64, 16, 18, { fill: on ? C.ink : '#8d969c', r: 3 });
      label(br, 44, 100, on ? 'on' : 'tripped', { size: 9, weight: 700, colour: on ? C.ok : C.bad });
      const rt = part(el(g, 'g'), 'rating');
      rect(rt, 24, 118, 40, 22, { fill: PLATE, stroke: C.ax, w: 1.2, r: 3 });
      label(rt, 44, 129.5, 'B' + s.In, { size: 12, weight: 700 });
      label(g, 44, 162, 'MCB · aptomat', { size: 9, colour: C.ax });
      tappable(br, () => { if (trip) reset(); });

      /* ---- the cable, its heat and the sockets ---- */
      const cb = part(el(g, 'g'), 'cable');
      path(cb, [[74, CY], [86, CY]], C.ax, { w: 2 });
      rect(cb, 82, CY - 15, 252, 30, { fill: SHEATH, stroke: C.ax, w: 1.2, r: 12 });
      const hz = part(el(g, 'g'), 'cable-heat');
      rect(hz, 82, CY - 15, 252, 30, { fill: C.Q, r: 12, opacity: Math.round((0.05 + 0.45 * Math.min(1, heat / 1.2)) * 100) / 100 });
      const cw = part(el(g, 'g'), 'cable');          /* the conductors, over the heat tint */
      cond(cw, [[86, CY - 8], [330, CY - 8]], 'brown', q.I, 1);
      cond(cw, [[86, CY], [330, CY]], 'blue', q.I, -1);
      cond(cw, [[86, CY + 8], [330, CY + 8]], 'earth', 0, 1);
      ['L', 'N', 'E'].forEach((k, j) => label(g, 343, CY - 8 + j * 8, k, { size: 8.5, weight: 700, anchor: 'middle' }));
      const share = q.I / q.Iz;
      if (on) sub(hz, 140, CY - 37, ['cable: I ÷ I', ['z'], ' = ' + fmt(share * 100, 2) + ' %' + (share > 1 ? ' · too hot!' : '')], { size: 9.5, weight: 700, anchor: 'start', colour: share > 1 ? C.bad : C.Q });
      else label(hz, 208, CY - 37, 'cable cooling: no current', { size: 9.5, weight: 700, colour: C.Q });
      if (share > 1) [140, 208, 276].forEach(x => {
        el(hz, 'path', { d: `M${x} ${CY - 17} q4 -3 0 -6 q-4 -3 0 -6`, fill: 'none', stroke: C.Q, 'stroke-width': 2, 'stroke-linecap': 'round' });
      });

      APPS.forEach((a, i) => {
        const x = XS[i], lit = s.on.has(a.id);
        /* the spur to the socket outlet */
        line(g, x, CY + 15, x, 92, C.ax, { w: 1.6 });
        rect(g, x - 11, 92, 22, 16, { fill: PLATE, stroke: C.ax, w: 1.2, r: 3 });
        circle(g, x - 4, 100, 1.8, { fill: C.ink }); circle(g, x + 4, 100, 1.8, { fill: C.ink });
        const ap = part(el(g, 'g', { opacity: lit ? 1 : 0.45 }), 'appliance');
        if (lit) line(ap, x, 108, x, 116, C.ink, { w: 2.4 });
        glyph(ap, a.id, x, 134);
        label(ap, x, 160, a.l1, { size: 9, weight: 700, colour: lit ? C.ink : C.muted });
        if (a.l2) label(ap, x, 171, a.l2, { size: 9, weight: 700, colour: lit ? C.ink : C.muted });
        label(ap, x, a.l2 ? 183 : 172, lit ? a.W + ' W' : 'off', { size: 8.5, weight: 600, colour: lit ? C.E : C.muted });
        rect(ap, x - 22, 88, 44, 100, { fill: 'transparent' });
        tappable(ap, () => toggleApp(a.id));
      });
      /* a short circuit: a brief flash at the first socket */
      if (flash > 0) {
        const x = XS[0], y = 100;
        const pts = []; for (let k = 0; k < 16; k++) { const r = k % 2 ? 7 : 17, an = k * Math.PI / 8; pts.push([x + r * Math.cos(an), y + r * Math.sin(an)]); }
        path(g, pts, C.I, { close: true, fill: '#fff4d6', w: 1.8 }).setAttribute('stroke', C.I);
        label(g, x + 20, 116, 'short circuit!', { size: 9.5, weight: 700, colour: C.bad, anchor: 'start' });
      }

      /* ---- the cross-section ---- */
      const cs = part(el(g, 'g'), 'csa');
      rect(cs, 10, 198, 86, 114, { fill: '#fff', stroke: C.hair, w: 1, r: 8 });
      label(g, 53, 209, 'one conductor,', { size: 8.5, colour: C.muted });
      label(g, 53, 219, 'cut through', { size: 8.5, colour: C.muted });
      const rc = 8.16 * Math.sqrt(s.mm);
      circle(cs, 53, 256, rc + 5, { fill: INS.brown, stroke: C.ax, w: 1 });
      circle(cs, 53, 256, rc, { fill: COPPER, stroke: '#8a4f1f', w: 1 });
      label(g, 53, 291, s.mm + ' mm²', { size: 11, weight: 700 });
      label(g, 53, 304, 'copper area', { size: 8.5, colour: C.muted });

      /* ---- the rule ---- */
      sub(g, 108, 206, ['I', ['b'], ' = ΣP ÷ U = ' + q.P + ' ÷ 220 = ' + fmt(q.Ib, 3) + ' A'], { size: 10.5, anchor: 'start', colour: C.I });
      sub(g, 108, 224, ['I', ['n'], ' = ' + s.In + ' A, the breaker\u2019s rating'], { size: 10.5, anchor: 'start' });
      sub(g, 108, 242, ['I', ['z'], ' = I', ['t'], ' × C', ['a'], ' = ' + fmt(q.It, 3) + ' × ' + q.Ca.toFixed(2) + ' = ' + fmt(q.Iz, 3) + ' A'], { size: 10.5, anchor: 'start' });
      sub(g, 182, 264, ['I', ['b'], '  ≤  I', ['n'], '  ≤  I', ['z']], { size: 14, weight: 700, anchor: 'start' });
      const chip = (x, ok, a, b, what) => {
        rect(g, x, 280, 116, 22, { fill: ok ? '#dcefe2' : '#f6dcdc', stroke: ok ? C.ok : C.bad, w: 1.2, r: 11 });
        label(g, x + 58, 291, fmt(a, 3) + ' ≤ ' + fmt(b, 3) + (ok ? '  ✓' : '  ✗'), { size: 11, weight: 700, colour: ok ? C.ok : C.bad });
        label(g, x + 58, 310, what, { size: 8.5, colour: C.muted });
      };
      chip(110, q.Ib <= s.In + 1e-9, q.Ib, s.In, q.Ib <= s.In + 1e-9 ? 'breaker big enough' : 'the breaker will trip');
      chip(232, s.In <= q.Iz + 1e-9, s.In, q.Iz, s.In <= q.Iz + 1e-9 ? 'breaker protects the cable' : 'cable can overheat first');

      /* ---- what the breaker does ---- */
      rect(g, 10, 322, 340, 50, { fill: '#fff', stroke: C.hair, w: 1, r: 8 });
      let t1, t2 = '', col = C.ink;
      if (trip === 'magnetic') { t1 = '✗ Short circuit: magnetic trip in under 0.01 s.'; t2 = ['The fault current is many times I', ['n'], '. Press Reset.']; col = C.bad; }
      else if (trip === 'thermal') { t1 = '✗ Tripped on overload (thermal trip).'; t2 = 'Switch something off, then press Reset.'; col = C.bad; }
      else if (q.M > 1) {
        const left = tripTime(q.M) * (1 - prog);
        t1 = ['Overload: I', ['b'], ' = ' + fmt(q.M, 2) + ' × I', ['n'], '. The bimetal strip is warming.']; t2 = 'It trips in about ' + clock(left) + ' (time runs × ' + SPEED + ').'; col = C.I;
      } else { t1 = ['✓ Breaker closed: I', ['b'], ' ≤ I', ['n'], ', so it does not trip.']; t2 = 'Short circuit: it trips at once (magnetic trip).'; col = C.ok; }
      sub(g, 20, 336, [].concat(t1), { size: 10.5, weight: 700, anchor: 'start', colour: col });
      sub(g, 20, 353, [].concat(t2), { size: 9.5, anchor: 'start', colour: C.ax });
      rect(g, 20, 361, 320, 5, { fill: '#ece7dc', r: 2.5 });
      const pr = trip ? 1 : (q.M > 1 ? prog : 0);
      if (pr > 0) rect(g, 20, 361, 320 * pr, 5, { fill: trip ? C.bad : C.I, r: 2.5 });

      sub(g, 12, 386, ['I', ['t'], ': typical, two cables in conduit, 30 °C (a teaching table):'], { size: 9, anchor: 'start', colour: C.muted });
      label(g, 12, 399, '1.5 mm² 17.5 A · 2.5 mm² 24 A · 4 mm² 32 A · 6 mm² 41 A', { size: 8.5, anchor: 'start', colour: C.muted });
      sub(g, 12, 412, ['Air at ' + s.temp + ' °C: C', ['a'], ' = ' + q.Ca.toFixed(2) + '. A fuse does the same job, but melts.'], { size: 9, anchor: 'start', colour: C.muted });

      readings(q);
    }

    /* ---------- the panel ---------- */
    let ro = null, nt = null, rows = {};
    const mark = (row, val) => { Object.keys(row).forEach(k => { const b = row[k]; b.className = 'btn small' + (String(k) === String(val) ? ' primary' : ''); b.setAttribute('aria-pressed', String(k) === String(val) ? 'true' : 'false'); }); };
    function readings(q) {
      if (!ro) return;
      ro.set('Ib', fmt(q.Ib, 3) + ' A');
      ro.set('In', s.In + ' A');
      ro.set('Iz', fmt(q.Iz, 3) + ' A');
      ro.set('P', q.P + ' W');
      mark(rows.In, s.In); mark(rows.mm, s.mm); mark(rows.temp, s.temp);
      APPS.forEach(a => { const b = rows.app[a.id]; const lit = s.on.has(a.id); b.className = 'btn small' + (lit ? ' primary' : ''); b.setAttribute('aria-pressed', lit ? 'true' : 'false'); });
      let msg;
      if (trip === 'magnetic') msg = 'A short circuit lets a huge current flow. The solenoid in the breaker pulls the contacts open at once: that is the magnetic trip.';
      else if (trip === 'thermal') msg = 'The breaker has tripped on overload. Find out why (too many appliances on one circuit), switch some off, then press Reset.';
      else if (s.In > q.Iz + 1e-9) msg = 'Danger: the breaker is bigger than the cable can carry. The cable could overheat before the breaker trips. Choose a thicker cable or a smaller breaker.';
      else if (q.M > 1) msg = 'Overload: more current than the breaker\u2019s rating. The bimetal strip heats and bends; a small overload takes minutes, a big one seconds.';
      else msg = 'Choose the breaker, the cable and the air temperature, then switch appliances on. Kettles, irons, hobs and heaters each draw several amperes.';
      nt.set(msg);
    }
    const reset = () => { trip = ''; prog = 0; flash = 0; draw(); };
    const toggleApp = id => { if (s.on.has(id)) s.on.delete(id); else s.on.add(id); draw(); };
    let lp = null;
    if (learn) {
      const mk = (list, key, fmtL) => {
        const r = buttons(st.panel, list.map(v => ({ label: fmtL(v), id: String(v), onClick: () => { s[key] = v; draw(); } })));
        const by = {}; list.forEach(v => { by[v] = r.btn(String(v)); }); return by;
      };
      rows.In = mk(RATINGS, 'In', v => v + ' A');
      rows.mm = mk(CABLES.map(c => c.mm), 'mm', v => v + ' mm²');
      rows.temp = mk([30, 35], 'temp', v => v + ' °C');
      const ar = buttons(st.panel, APPS.map(a => ({ label: a.btn + ' ' + a.W + ' W', id: a.id, onClick: () => toggleApp(a.id) })));
      rows.app = {}; APPS.forEach(a => { rows.app[a.id] = ar.btn(a.id); });
      buttons(st.panel, [
        { label: 'Short circuit', onClick: () => { if (!trip) { trip = 'magnetic'; flash = 0.45; draw(); } } },
        { label: 'Reset', onClick: reset }
      ]);
      ro = readout(st.panel, [
        { key: 'Ib', label: 'Design current', colour: C.I },
        { key: 'In', label: 'Breaker rating' },
        { key: 'Iz', label: 'Cable capacity' },
        { key: 'P', label: 'Total power ΣP', colour: C.E }
      ]);
      nt = note(st.panel, '');
      lp = loop(st, (dt, tt) => {
        const q = calc();
        let redraw = false;
        if (!trip && q.M > 1) {
          prog += dt * SPEED / tripTime(q.M);
          if (prog >= 1) { prog = 1; trip = q.M >= 5 ? 'magnetic' : 'thermal'; if (trip === 'magnetic') flash = 0.45; }
          redraw = true;
        } else if (!trip && prog > 0) { prog = Math.max(0, prog - dt * 0.5); redraw = true; }   /* the bimetal cools */
        const target = heatTarget(calc());
        if (Math.abs(target - heat) > 0.003) { heat += (target - heat) * Math.min(1, dt / 1.5); redraw = true; }
        if (flash > 0) { flash = Math.max(0, flash - dt); redraw = true; }
        if (redraw) draw();
        const ph = Math.sin(2 * Math.PI * 0.7 * tt);
        flows.forEach(f => f.el.setAttribute('stroke-dashoffset', String(Math.round(-f.dir * f.amp * ph * 100) / 100)));
      }, { auto: true });
    }
    draw();
    return { destroy() { if (lp) lp.pause(); }, state: s, redraw: draw };
  }
};
