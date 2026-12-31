/* d37 · The wiring of a whole house (Hệ thống điện cả ngôi nhà): a proposed safe design for the owner's "Corner House
   Model" first-guess layout (repo Accomodation-Model, data/default-layout.json and catalog.json: public data, copied
   here as constants; nothing is fetched). It is a TEACHING design for that first-guess house, not the real house.

   Top: a single-line diagram (sơ đồ nguyên lí một sợi): the EVN supply intake → the electricity meter (công tơ điện)
   → a double-pole main switch, 63 A → the consumer unit (tủ điện) with one RCBO (30 mA) per final circuit. The house
   has its own earth electrode (TT system): the main earthing terminal (MET) joins it to the consumer unit's earth bar.
   Middle: the circuit schedule (circuit, what it feeds, breaker, cable) and a bathroom inset (zones 0, 1, 2).
   Bottom: the three storeys, each 5 m × 20 m drawn sideways (the street front on the left), with the model's points.

   The model's own circuits are mapped to the proposal: C1–C7 stay; the model's C8 (all the air conditioners, one 20 A
   circuit) is split by room into C8 (bedrooms 1 and 2) and C9 (rental room and study); its C9 (the water heater)
   becomes C10; its C10 (floor 3 sockets) becomes C11.
   Load = the connected load: every point on at once, no diversity. I_b = load ÷ 220 V.

   Wires are objects: the earthing conductor is green-and-yellow and lettered E. Current is C.I: the selected circuit
   lights up in C.I (its RCBO, its line out, its schedule row and its points), with a.c. dashes swinging back and forth.
   setup: { circuit: 'C1' … 'C11' } (the selected circuit; default 'C1'). */
import { C, SKY, JADE, el, layer, part, label, line, path, rect, circle, buttons, readout, note, loop, fmt } from './kit.js';

const U = 220;
const H = 560;
const INS = { yellow: '#e3b52c', green: '#3c9a4f' };
const COPPER = '#c77d3b', TINT = '#f6e1cf', PAPER2 = '#f4efe6';

/* the proposal: id, what it feeds, breaker (A), cable (mm²), a line on why */
const CIRCUITS = [
  ['C1', 'Lights, ground floor', 10, 1.5, 'Lights take little current: 10 A and 1.5 mm² are enough.'],
  ['C2', 'Café sockets', 20, 2.5, 'General sockets for the café: fan, chargers, grinder, blender, drinks fridge.'],
  ['C3', 'Espresso machine', 20, 2.5, 'One 2200 W machine gets a circuit of its own, so it never shares with others.'],
  ['C4', 'Bike room, rental, pump', 16, 2.5, 'E-bike charging, the rental room\u2019s socket and light, and the water pump.'],
  ['C5', 'Lights, floors 2 and 3', 10, 1.5, 'All the upstairs lights and the study fan: a few hundred watts.'],
  ['C6', 'Floor 2 sockets', 20, 2.5, 'TV and bedroom sockets on floor 2.'],
  ['C7', 'Kitchen', 20, 2.5, 'Hob, kettle, rice cooker and fridge: the busiest socket circuit.'],
  ['C8', 'ACs, bedrooms 1, 2', 16, 2.5, 'Two air conditioners. The model had all four on one circuit; split by room.'],
  ['C9', 'ACs, rental, study', 16, 2.5, 'The other two air conditioners, on a circuit of their own.'],
  ['C10', 'Shower water heater', 25, 4, 'A 4500 W heater: I_b is over 20 A, so 25 A and 4 mm². In the bathroom: 30 mA RCD.'],
  ['C11', 'Floor 3 sockets', 20, 2.5, 'Computers and a spare socket in the study.']
];
/* typical, two cables in conduit, 30 °C (teaching table, as in d36) */
const IT = { 1.5: 17.5, 2.5: 24, 4: 32, 6: 41 };
/* rooms: [storey, short name, x (across, 0–5 m), y (front to back, 0–20 m), w, d] */
const ROOMS = [
  [0, 'café', 0, 0, 5, 10], [0, 'motorbikes', 0, 10, 5, 5], [0, 'rental room', 0, 15, 5, 5],
  [1, 'living', 0, 0, 5, 4], [1, 'bed 1', 0, 4, 3.7, 4], [1, '', 3.7, 4, 1.3, 11.5], [1, 'stairs', 0, 8, 3.7, 2.4],
  [1, 'bed 2', 0, 10.4, 3.7, 5.1], [1, 'kitchen', 0, 15.5, 5, 4.5], [1, 'bath', 0.95, 17.4, 1.85, 2.4],
  [2, 'roof garden', 0, 0, 5, 11.4], [2, 'study', 0, 11.4, 5, 8.6]
];
/* where a room's name sits when its middle is busy: [storey, name] -> [x, y] */
const NAME_AT = { '1 kitchen': [3.7, 16.7], '0 motorbikes': [3.6, 12.6], '1 bed 1': [2.9, 6], '1 stairs': [2.9, 9.2] };
/* points: [storey, kind, x, y, new circuit, W] (the model's elec.pts, circuits mapped as above) */
const PTS = [[0,'meter',5.06,10.8,'',0],[0,'panel',0.1,11,'',0],[0,'light',1.5,2.5,'C1',18],[0,'light',3.5,2.5,'C1',18],[0,'light',1.5,6.5,'C1',18],[0,'light',3.5,6.5,'C1',18],[0,'fan',2.5,4.5,'C1',65],[0,'light',2.5,12.5,'C1',18],[0,'switch',0.1,7.6,'C1',0],[0,'switch',0.1,10.4,'C1',0],[0,'socket',0.1,2,'C2',200],[0,'socket',0.1,3.6,'C2',350],[0,'socket',0.1,5.8,'C3',2200],[0,'socket',0.1,8.8,'C2',150],[0,'socket',0.1,13,'C4',300],[0,'pump',0.1,14.3,'C4',750],[0,'light',2.5,17.5,'C4',18],[0,'switch',3.45,15.1,'C4',0],[0,'socket',0.1,17,'C4',300],[0,'ac',2.5,19.8,'C9',900],[1,'light',2.5,2,'C5',24],[1,'light',1.85,6,'C5',18],[1,'light',1.85,13,'C5',18],[1,'light',4.35,6,'C5',9],[1,'light',4.35,12,'C5',9],[1,'light',1.8,9.2,'C5',9],[1,'light',3.6,17.8,'C5',24],[1,'light',1.9,18.6,'C5',9],[1,'switch',3.6,7.95,'C5',0],[1,'switch',3.6,10.5,'C5',0],[1,'switch',4.9,15.6,'C5',0],[1,'socket',2.3,0.1,'C6',150],[1,'socket',0.1,3,'C6',100],[1,'socket',0.1,4.8,'C6',100],[1,'socket',0.1,14.4,'C6',100],[1,'socket',4.9,17.3,'C7',2000],[1,'socket',4.9,19,'C7',1500],[1,'socket',4.9,15.9,'C7',150],[1,'ac',0.1,6,'C8',900],[1,'ac',0.1,12.9,'C8',900],[1,'heater',1,19.7,'C10',4500],[2,'light',1.5,13.8,'C5',18],[2,'light',3.6,13.8,'C5',18],[2,'light',3.6,17.4,'C5',18],[2,'switch',3.55,11.5,'C5',0],[2,'socket',0.1,13.6,'C11',250],[2,'socket',4.9,16,'C11',250],[2,'socket',0.1,18,'C11',100],[2,'ac',0.1,16.6,'C9',1200],[2,'fan',2.5,16,'C5',65]];
const STOREYS = ['Ground floor', 'Floor 2', 'Floor 3'];
const SX = 16, SY = 8, PX0 = 22;                         /* plan scale: px per metre along and across the house */
const stripY = k => 352 + k * 58;
/* where a room's name goes: the spot (of a few) with the fewest points under it, in metres [across, along] */
function nameAt(k, n, x, y, w, d) {
  const half = n.length * 2.6 / SX + 0.2, hh = 0.75;      /* half the text's width and height, in metres */
  let best = null, bestN = 1e9;
  [0.5, 0.32, 0.68, 0.2, 0.8].forEach(fx => [0.5, 0.32, 0.68, 0.2, 0.8].forEach(fy => {
    const cx = x + w * fx, cy = y + d * fy;
    if (cy - half < y || cy + half > y + d) return;
    const hits = PTS.filter(p => p[0] === k && Math.abs(p[2] - cx) < hh + 0.4 && Math.abs(p[3] - cy) < half + 0.3).length;
    if (hits < bestN) { bestN = hits; best = [cx, cy]; }
  }));
  return best || [x + w / 2, y + d / 2];
}
const load = id => PTS.reduce((a, p) => a + (p[4] === id ? p[5] : 0), 0);

export const demo = {
  id: 'd37', name: 'The wiring of a whole house', vi: 'Hệ thống điện cả ngôi nhà', zone: 'home', h: H,
  parts: [
    { id: 'supply-intake', en: 'supply intake (the EVN service cable)' },
    { id: 'meter', en: 'electricity meter' },
    { id: 'main-switch', en: 'double-pole main switch' },
    { id: 'consumer-unit', en: 'consumer unit' },
    { id: 'rcbo', en: 'RCBO (breaker and 30 mA RCD in one)' },
    { id: 'final-circuit', en: 'final circuit' },
    { id: 'circuit-schedule', en: 'circuit schedule' },
    { id: 'earth-electrode', en: 'earth electrode (TT system)' },
    { id: 'bathroom-zone', en: 'bathroom zones' }
  ],
  mount(st) {
    const su = st.setup || {};
    const learn = st.mode === 'learn';
    let sel = Math.max(0, CIRCUITS.findIndex(c => c[0] === su.circuit));
    const g = layer(st.svg);
    let flows = [];
    const tappable = (grp, fn) => { if (learn) { grp.style.cursor = 'pointer'; grp.addEventListener('click', e => { e.stopPropagation(); fn(); }); } return grp; };
    const pick = i => { sel = (i + CIRCUITS.length) % CIRCUITS.length; draw(); };
    /* a line that carries the selected circuit's current: a.c. dashes on it (Learn only) */
    const live = (pts, I, dir = 1) => {
      if (!learn || I <= 0) return;
      flows.push({ el: path(g, pts, C.I, { w: 1.6, dash: '2 8' }), dir, amp: Math.min(12, 4 + 2 * Math.sqrt(I)) });
    };
    const earth = (pts, o = {}) => { const e = el(g, 'g', { 'data-part': o.part || null }); path(e, pts, INS.green, { w: 3 }); path(e, pts, INS.yellow, { w: 3, dash: '5 5' }); return e; };
    /* text with subscripts, anchored at its start: bits = ['I', ['b'], ' = 16 A'] */
    function sub(parent, x, y, bits, o = {}) {
      const size = o.size || 10;
      const t = label(parent, x, y, null, Object.assign({}, o, { anchor: 'start' }));
      let down = false;
      bits.forEach(b => {
        const s = Array.isArray(b);
        el(t, 'tspan', { dy: s && !down ? 3 : (!s && down ? -3 : null), 'font-size': s ? Math.max(8.5, size * 0.8) : null }, s ? b[0] : b);
        down = s;
      });
      return t;
    }

    function draw() {
      flows = [];
      g.replaceChildren();
      const [cid, feeds, In, mm, why] = CIRCUITS[sel];
      const P = load(cid), Ib = P / U, Iz = IT[mm];
      const Itot = Ib;                                   /* shown on the supply: the selected circuit's share */

      /* ---------- the supply intake, meter and main switch ---------- */
      const sup = part(el(g, 'g'), 'supply-intake');
      line(sup, 14, 14, 14, 56, C.ax, { w: 3 });
      line(sup, 4, 20, 24, 20, C.ax, { w: 2 });
      circle(sup, 20, 17, 2, { fill: C.ax });
      path(sup, [[20, 19], [34, 30], [52, 35], [76, 36]], C.ink, { w: 2 });
      label(g, 30, 64, 'EVN supply', { size: 8.5, weight: 700 });
      label(g, 30, 74, '220 V 50 Hz', { size: 8.5, colour: C.muted });
      const mt = part(el(g, 'g'), 'meter');
      rect(mt, 76, 22, 48, 28, { fill: '#fff', stroke: C.ax, w: 1.4, r: 4 });
      label(mt, 100, 31, 'kWh', { size: 9, weight: 700 });
      rect(mt, 82, 37, 36, 9, { fill: '#e7efe9', stroke: C.ax, w: 0.8, r: 2 });
      label(g, 100, 64, 'meter', { size: 8.5, weight: 700 });
      label(g, 100, 74, 'công tơ điện', { size: 8.5, colour: C.muted });
      line(g, 124, 36, 150, 36, C.ink, { w: 2 });
      const ms = part(el(g, 'g'), 'main-switch');
      rect(ms, 150, 22, 48, 28, { fill: '#fff', stroke: C.ax, w: 1.4, r: 4 });
      [162, 182].forEach(x => { circle(ms, x, 42, 1.8, { fill: C.ink }); line(ms, x, 42, x + 8, 30, C.ink, { w: 1.8 }); });
      line(ms, 166, 36, 186, 36, C.ax, { w: 1, dash: '2 2' });
      label(g, 174, 64, 'main switch', { size: 8.5, weight: 700 });
      label(g, 174, 74, '63 A, two-pole', { size: 8.5, colour: C.muted });
      path(g, [[198, 36], [214, 36], [214, 104]], C.ink, { w: 2 });
      /* two oblique strokes: this single line stands for two conductors, L and N */
      [[136, 33], [140, 33]].forEach(([x, y]) => line(g, x - 2, y + 6, x + 2, y - 2, C.ink, { w: 1.2 }));
      live([[20, 19], [34, 30], [52, 35], [76, 36]], Itot); live([[124, 36], [150, 36]], Itot); live([[198, 36], [214, 36], [214, 104]], Itot);

      /* ---------- the main earthing terminal and the earth electrode ---------- */
      label(g, 290, 12, 'main earthing terminal', { size: 8.5, weight: 700 });
      rect(g, 262, 22, 56, 10, { fill: '#e0b46a', stroke: '#8a5a2b', w: 1, r: 2 });
      label(g, 290, 27.5, 'MET', { size: 8.5, weight: 700 });
      const ee = part(el(g, 'g'), 'earth-electrode');
      line(ee, 270, 50, 348, 50, C.ax, { w: 1.2 });
      for (let x = 274; x < 348; x += 8) line(ee, x, 50, x - 5, 56, C.ax, { w: 0.9 });
      rect(ee, 333, 50, 6, 22, { fill: COPPER, stroke: '#8a4f1f', w: 0.8 });
      earth([[318, 27], [336, 27], [336, 50]], { part: 'earth-electrode' });
      label(g, 326, 62, 'earth electrode', { size: 8.5, weight: 700, anchor: 'end' });
      label(g, 326, 72, 'cọc tiếp địa', { size: 8.5, colour: C.muted, anchor: 'end' });
      label(g, 346, 64, 'TT', { size: 8.5, weight: 700, anchor: 'start' });
      earth([[262, 27], [240, 27], [240, 94]]);
      label(g, 236, 46, 'E', { size: 8.5, weight: 700, anchor: 'end' });

      /* ---------- the consumer unit ---------- */
      const cu = part(el(g, 'g'), 'consumer-unit');
      rect(cu, 8, 84, 344, 76, { fill: PAPER2, stroke: C.ax, w: 1.5, r: 6 });
      label(g, 14, 94, 'consumer unit · tủ điện', { size: 8.5, weight: 700, anchor: 'start' });
      rect(cu, 230, 90, 30, 8, { fill: INS.green, r: 2 });
      for (let x = 232; x < 260; x += 6) rect(cu, x, 90, 3, 8, { fill: INS.yellow });
      label(g, 264, 94.5, 'earth bar', { size: 8.5, anchor: 'start', colour: C.muted });
      line(cu, 17, 104, 343, 104, C.ink, { w: 2.4 });
      CIRCUITS.forEach((c, i) => {
        const x = 17 + i * 30, on = i === sel;
        line(g, x + 13, 104, x + 13, 108, C.ink, { w: 1.6 });
        const t = part(el(g, 'g'), 'rcbo');
        rect(t, x, 108, 26, 42, { fill: on ? TINT : '#fff', stroke: on ? C.I : C.ax, w: on ? 2 : 1.2, r: 3 });
        label(t, x + 13, 117, c[0], { size: 9, weight: 700, colour: on ? C.I : C.ink });
        label(t, x + 13, 129, c[2] + 'A', { size: 8.5, weight: 600 });
        /* the RCD's test button */
        rect(t, x + 7, 135, 12, 10, { fill: '#e9e3d4', stroke: C.ax, w: 0.8, r: 2 });
        label(t, x + 13, 140.5, 'T', { size: 8.5, weight: 700, colour: C.muted });
        tappable(t, () => pick(i));
        const fc = part(el(g, 'g'), 'final-circuit');
        line(fc, x + 13, 150, x + 13, 170, on ? C.I : C.ax, { w: on ? 2.6 : 1.4 });
        el(fc, 'path', { d: `M${x + 9} ${166} L${x + 13} ${174} L${x + 17} ${166} Z`, fill: on ? C.I : C.ax });
        if (on) live([[x + 13, 104], [x + 13, 170]], Ib);
      });

      /* ---------- the circuit schedule ---------- */
      const sc = part(el(g, 'g'), 'circuit-schedule');
      rect(sc, 8, 182, 246, 148, { fill: '#fff', stroke: C.hair, w: 1, r: 6 });
      [['no.', 12], ['feeds', 38], ['RCBO', 166], ['cable', 208]].forEach(([t, x]) => label(sc, x, 192, t, { size: 8.5, weight: 700, anchor: 'start', colour: C.muted }));
      line(sc, 12, 198, 250, 198, C.hair, { w: 1 });
      CIRCUITS.forEach((c, i) => {
        const y = 206 + i * 11.4, on = i === sel;
        const row = el(sc, 'g');
        rect(row, 10, y - 5.5, 242, 11, { fill: on ? TINT : 'transparent', r: 3 });
        const col = on ? C.I : C.ink, wt = on ? 700 : 400;
        label(row, 12, y, c[0], { size: 8.5, weight: 700, anchor: 'start', colour: col });
        label(row, 38, y, c[1], { size: 8.5, weight: wt, anchor: 'start', colour: col });
        label(row, 166, y, c[2] + ' A', { size: 8.5, weight: wt, anchor: 'start', colour: col });
        label(row, 208, y, c[3] + ' mm²', { size: 8.5, weight: wt, anchor: 'start', colour: col });
        tappable(row, () => pick(i));
      });

      /* ---------- the bathroom zones (BS 7671 section 701) ---------- */
      const bz = part(el(g, 'g'), 'bathroom-zone');
      rect(bz, 260, 182, 92, 148, { fill: '#fff', stroke: C.hair, w: 1, r: 6 });
      label(g, 306, 192, 'bathroom zones', { size: 8.5, weight: 700 });
      rect(bz, 281, 220, 19, 68, { fill: JADE[0] });                 /* zone 2: 0.6 m beyond zone 1 */
      rect(bz, 300, 220, 44, 68, { fill: SKY });                     /* zone 1: above the tray, up to 2.25 m */
      rect(bz, 300, 276, 44, 12, { fill: '#9fc9e0', stroke: C.ax, w: 1 });   /* zone 0: inside the tray */
      line(bz, 344, 202, 344, 288, C.ax, { w: 2.4 });                 /* the wall */
      line(bz, 266, 288, 346, 288, C.ax, { w: 1.6 });                 /* the floor */
      path(bz, [[344, 224], [330, 224], [330, 230]], C.ax, { w: 1.6 });
      rect(bz, 324, 230, 12, 4, { fill: C.ax, r: 1 });
      [[326, 240], [330, 244], [334, 240], [328, 250], [332, 254]].forEach(([x, y]) => circle(bz, x, y, 1.1, { fill: '#5d8fb0' }));
      label(g, 322, 264, '1', { size: 10, weight: 700 });
      label(g, 290.5, 256, '2', { size: 10, weight: 700 });
      label(g, 322, 282.5, '0', { size: 8.5, weight: 700 });
      label(g, 290, 212, '2.25 m', { size: 8.5, colour: C.muted });
      label(g, 306, 299, 'zone 0: IPX7', { size: 8.5, weight: 600 });
      label(g, 306, 310, 'zones 1, 2: IPX4', { size: 8.5, weight: 600 });
      label(g, 306, 322, '30 mA RCD', { size: 8.5, weight: 700, colour: C.ok });

      /* ---------- the three storeys ---------- */
      STOREYS.forEach((nm, k) => {
        const y0 = stripY(k);
        label(g, PX0, y0 - 8, nm, { size: 9, weight: 700, anchor: 'start' });
        if (k === 0) label(g, 342, y0 - 8, 'street front on the left', { size: 8.5, anchor: 'end', colour: C.muted });
        rect(g, PX0, y0, 20 * SX, 5 * SY, { fill: '#fbf8f1', stroke: C.ax, w: 1.2 });
        ROOMS.filter(r => r[0] === k).forEach(r => {
          const [, n, x, y, w, d] = r;
          rect(g, PX0 + y * SX, y0 + x * SY, d * SX, w * SY, { fill: n === 'bath' ? SKY : 'none', stroke: C.hair, w: 1 });
          if (!n) return;
          const at = NAME_AT[k + ' ' + n] || nameAt(k, n, x, y, w, d);
          label(g, PX0 + at[1] * SX, y0 + at[0] * SY, n, { size: 8.5, weight: 400, colour: C.muted });
        });
        PTS.filter(p => p[0] === k).forEach(p => {
          const [, kind, x, y, c] = p, px = PX0 + y * SX, py = y0 + Math.min(4.75, Math.max(0.25, x)) * SY;
          if (kind === 'meter' || kind === 'panel') {
            rect(g, px - 7, py - 5, 14, 10, { fill: '#fff', stroke: C.ink, w: 1.2, r: 2 });
            label(g, px, py + 0.5, kind === 'meter' ? 'M' : 'CU', { size: 8.5, weight: 700 });
            return;
          }
          const on = c === cid, r = on ? 3.8 : 2.2;
          const dot = el(g, 'g');
          if (kind === 'light' || kind === 'fan') circle(dot, px, py, r, { fill: on ? C.I : '#b7b0a3', stroke: on ? '#fff' : null, w: 1 });
          else rect(dot, px - r, py - r, 2 * r, 2 * r, { fill: on ? C.I : '#b7b0a3', stroke: on ? '#fff' : null, w: 1, r: 1 });
          if (learn) { const i = CIRCUITS.findIndex(q => q[0] === c); if (i >= 0) tappable(dot, () => pick(i)); }
        });
      });

      /* ---------- the selected circuit ---------- */
      label(g, 12, 520, cid + ' ' + feeds, { size: 10, weight: 700, anchor: 'start', colour: C.I });
      sub(g, 12, 534, ['load ' + P + ' W · I', ['b'], ' = ' + fmt(Ib, 3) + ' A ≤ ' + In + ' A RCBO · cable ' + mm + ' mm², I', ['z'], ' = ' + fmt(Iz, 3) + ' A'], { size: 9.5, weight: 600, colour: C.ink });
      label(g, 12, 550, 'A teaching design for the first-guess house, not the real house.', { size: 8.5, anchor: 'start', colour: C.muted });

      if (ro) {
        ro.set('P', P + ' W'); ro.set('I', fmt(Ib, 3) + ' A'); ro.set('B', 'RCBO ' + In + ' A, 30 mA'); ro.set('K', mm + ' mm² (' + fmt(Iz, 3) + ' A)');
        nt.set(cid + ': ' + why.replace('I_b', 'the design current') + ' Check: ' + fmt(Ib, 3) + ' A ≤ ' + In + ' A ≤ ' + fmt(Iz, 3) + ' A. Load is every point on at once. A teaching design for the first-guess house, not the real house.');
      }
    }

    let ro = null, nt = null, lp = null;
    if (learn) {
      buttons(st.panel, [{ label: 'Previous', onClick: () => pick(sel - 1) }, { label: 'Next', onClick: () => pick(sel + 1) }]);
      ro = readout(st.panel, [
        { key: 'P', label: 'Load', colour: C.E },
        { key: 'I', label: 'Design current at 220 V', colour: C.I },
        { key: 'B', label: 'Breaker' },
        { key: 'K', label: 'Cable (capacity)' }
      ]);
      nt = note(st.panel, '');
      lp = loop(st, (dt, tt) => {
        const ph = Math.sin(2 * Math.PI * 0.7 * tt);
        flows.forEach(f => f.el.setAttribute('stroke-dashoffset', String(Math.round(-f.dir * f.amp * ph * 100) / 100)));
      }, { auto: true });
    }
    draw();
    return { destroy() { if (lp) lp.pause(); }, state: { get circuit() { return CIRCUITS[sel][0]; } }, redraw: draw };
  }
};
