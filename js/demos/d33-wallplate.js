/* d33 · Inside the wall plate (Bên trong mặt công tắc ổ cắm): the double wall plate from Two's photos, with one switch and
   one round socket in the left box and two switches and a double universal socket in the right box.
   Three views of the same wiring: Front (what you see on the wall), Behind (the boxes opened: every conductor, terminal
   and joint) and Diagram (the circuit diagram, sơ đồ nguyên lí). "Safe version" off shows the plate as in the photos,
   with its faults numbered; on, the same plate wired to the rules (BS 7671 / TCVN 7447, QCVN 12:2014/BXD).
   Tap a switch to turn its light on or off; tap a socket to plug its appliance in or take it out.

   What the photos cannot show is drawn in the usual way and labelled as assumed: where the supply cable comes from, and
   that each switch works a ceiling light. Colours as found: the photos show red, black, white and yellow wires; which of
   them is line and which neutral is assumed.

   Colours. Wires are objects, so they are drawn in their insulation colours (brown line, blue neutral, green-and-yellow
   earth in the safe version) and every conductor carries its letter L, N or E, so colour is never the only clue.
   Current is C.I, as in every circuit picture; with a.c. the charges move back and forth (shown 70 times slower than
   50 Hz), and the dashes on L and N always move opposite ways.
   setup: { view: 'front' | 'behind' | 'diagram', safe: true | false, on: [s1, s2, s3], plugged: [p1, p2, p3] } */
import { C, ATLAS, el, layer, part, label, line, path, rect, circle, buttons, toggle, readout, note, loop, fmt } from './kit.js';
import { lamp as lampSym, sw as swSym, dot } from './ckit.js';

const U = 220;                                   /* Vietnam's mains, rms */
const LAMP_W = 18;
const LOADS = [{ name: 'kettle', W: 2000 }, { name: 'fan', W: 60 }, { name: 'phone charger', W: 10 }];
/* insulation colours (objects, not physics quantities) */
const INS = { brown: '#8b5a2b', blue: '#2f6db3', red: '#c9473d', black: '#2b2f33', white: '#f7f4ec', yellow: '#e3b52c', green: '#3c9a4f' };
const BOX = '#efe8d6', PLATE = '#faf6ec', BRASS = '#c9a227', COPPER = '#c77d3b', TAPE = '#e8892b';
const H = 440;

export const demo = {
  id: 'd33', name: 'Inside the wall plate', vi: 'Bên trong mặt công tắc ổ cắm', zone: 'home', h: H,
  parts: [
    { id: 'back-box', en: 'back box' },
    { id: 'switch', en: 'one-way switch' },
    { id: 'socket', en: 'socket outlet' },
    { id: 'line-conductor', en: 'line conductor' },
    { id: 'neutral-conductor', en: 'neutral conductor' },
    { id: 'earth-conductor', en: 'circuit protective conductor' },
    { id: 'switch-wire', en: 'switch wire' },
    { id: 'connector', en: 'connector strip' },
    { id: 'terminal', en: 'terminal' },
    { id: 'loop', en: 'loop to the next socket' },
    { id: 'lamp', en: 'ceiling light' },
    { id: 'supply-cable', en: 'supply cable' }
  ],
  mount(st) {
    const su = st.setup || {};
    const s = {
      view: su.view || 'behind',
      safe: su.safe !== false,
      on: (su.on || [true, false, false]).slice(),
      plugged: (su.plugged || [true, true, false]).slice()
    };
    const learn = st.mode === 'learn';
    const g = layer(st.svg);
    let flows = [];

    /* ---------- currents ---------- */
    const Ilamp = i => (s.on[i] ? LAMP_W / U : 0);
    const Iplug = i => (s.plugged[i] ? LOADS[i].W / U : 0);
    const totals = () => {
      const left = Ilamp(0) + Iplug(0), right = Ilamp(1) + Ilamp(2) + Iplug(1) + Iplug(2);
      return { left, right, all: left + right, P: U * (left + right) };
    };

    /* ---------- drawing helpers ---------- */
    /* a conductor: insulation colour (green-and-yellow for earth), a dark edge for pale colours, its current shown as
       moving dashes. dir: +1 if the path is drawn in the direction the current goes on the line half of a cycle. */
    function cond(parent, pts, ins, I, dir, o = {}) {
      const grp = el(parent, 'g', { 'data-part': o.part || null });
      const pale = ins === 'white' || ins === 'yellow';
      if (pale) path(grp, pts, '#9a917e', { w: 4.6 });
      if (ins === 'earth') {
        path(grp, pts, INS.green, { w: 3.4 });
        path(grp, pts, INS.yellow, { w: 3.4, dash: '5 5' });
      } else path(grp, pts, INS[ins] || ins, { w: pale ? 3 : 3.2 });
      if (I > 1e-6) {
        const f = path(grp, pts, C.I, { w: 1.8, dash: '2 9' });
        f.setAttribute('opacity', '0.95');
        flows.push({ el: f, dir, amp: Math.min(14, 4 + 4 * Math.sqrt(I)) });
      }
      return grp;
    }
    const term = (parent, x, y, o = {}) => circle(parent, x, y, 3.4, { fill: BRASS, stroke: '#7b6416', w: 1, part: o.part || 'terminal' });
    const badge = (parent, x, y, n) => {
      const b = el(parent, 'g', { class: 'fault' });
      circle(b, x, y, 8, { fill: C.bad });
      el(b, 'text', { x, y: y + 0.5, 'text-anchor': 'middle', 'dominant-baseline': 'middle', 'font-size': 10, 'font-weight': 700, fill: '#fff', style: 'stroke:none' }, String(n));
      return b;
    };
    const tappable = (grp, fn) => { if (learn) { grp.style && (grp.style.cursor = 'pointer'); grp.addEventListener('click', e => { e.stopPropagation(); fn(); }); } return grp; };
    const flipSwitch = i => { s.on[i] = !s.on[i]; draw(); };
    const flipPlug = i => { s.plugged[i] = !s.plugged[i]; draw(); };

    /* a ceiling light on the segment (x1, y) to (x2, y), lit when its switch is on */
    function ceilingLight(parent, x1, x2, y, i, k) {
      const grp = part(el(parent, 'g'), 'lamp');
      lampSym(grp, x1, y, x2, y, { r: 9, glow: s.on[i] ? 0.8 : 0 });
      label(grp, (x1 + x2) / 2, y + 17, k, { size: 9, weight: 700, colour: C.muted });
      tappable(grp, () => flipSwitch(i));
    }
    /* a switch module seen from behind: COM terminal bottom left, the switch-wire terminal top right */
    function switchBack(parent, x, y, i) {
      const grp = part(el(parent, 'g'), 'switch');
      rect(grp, x, y, 48, 32, { fill: PLATE, stroke: C.ax, w: 1.2, r: 4 });
      rect(grp, x + 16, y + 6, 16, 20, { fill: s.on[i] ? '#fff' : '#e9e3d4', stroke: C.ax, w: 1, r: 3 });
      line(grp, x + 18, s.on[i] ? y + 9 : y + 23, x + 30, s.on[i] ? y + 23 : y + 9, C.ax, { w: 1.2 });
      label(grp, x - 2, y + 16, 'S' + (i + 1), { size: 9.5, anchor: 'end', weight: 700 });
      label(grp, x + 24, y + 42, s.on[i] ? 'on' : 'off', { size: 8.5, colour: s.on[i] ? C.ok : C.muted, weight: 600 });
      tappable(grp, () => flipSwitch(i));
    }

    /* ---------- view: behind (the opened boxes) ---------- */
    function behind() {
      const t = totals();
      const sf = s.safe;
      /* conductor colours: safe = IEC; as found = the photo's (which is line and which neutral is assumed) */
      const c = sf
        ? { inL: 'brown', inN: 'blue', linkL: 'brown', linkN: 'blue', com: 'brown', sw: 'brown', lampN: 'blue', pL: 'brown', pN: 'blue', loopL: 'brown', loopN: 'blue' }
        : { inL: 'red', inN: 'black', linkL: 'yellow', linkN: 'white', com: 'white', sw: 'white', lampN: 'white', pL: 'red', pN: 'black', loopL: 'red', loopN: 'yellow' };

      /* the two boxes */
      const boxes = part(el(g, 'g'), 'back-box');
      rect(boxes, 14, 64, 158, 286, { fill: BOX, stroke: C.ax, w: 1.4, r: 8 });
      rect(boxes, 188, 64, 158, 286, { fill: BOX, stroke: C.ax, w: 1.4, r: 8 });
      label(g, 110, 362, 'left box', { size: 9.5, colour: C.muted });
      label(g, 267, 362, 'right box', { size: 9.5, colour: C.muted });
      if (!sf) for (let k = 0; k < 26; k++) {           /* dust and cobwebs (photo) */
        const x = 20 + ((k * 53) % 320), y = 84 + ((k * 37) % 250);
        if (x > 170 && x < 190) continue;
        circle(g, x, y, 0.9 + (k % 3) * 0.4, { fill: '#8b8270', opacity: 0.55 });
      }
      label(g, 180, 14, 'ceiling lights (assumed)', { size: 9.5, colour: C.muted });

      /* the supply cable, from the panel below */
      const sup = el(g, 'g', { 'data-part': 'supply-cable' });
      rect(sup, 18, 350, 22, 90, { fill: '#d8d2c4', stroke: C.ax, w: 1, r: 4 });
      label(g, 46, 378, 'from the panel:', { size: 9, anchor: 'start', colour: C.ax });
      label(g, 46, 391, sf ? '16 A breaker + 30 mA RCD' : 'not in the photo', { size: 9, anchor: 'start', colour: C.ax });

      /* ---- left box ---- */
      /* switch S1 and light 1 */
      cond(g, [[106, 182], [106, 150], [48, 150], [48, 124]], c.com, Ilamp(0), 1, { part: 'line-conductor' });
      cond(g, [[72, 92], [72, 34]], c.sw, Ilamp(0), 1, { part: 'switch-wire' });
      cond(g, [[110, 34], [110, 70], [124, 70], [124, 182]], c.lampN, Ilamp(0), 1, { part: 'neutral-conductor' });
      /* the supply into the strip */
      cond(g, [[24, 440], [24, 214], [94, 214], [94, 200]], c.inL, t.all, 1, { part: 'line-conductor' });
      cond(g, [[30, 440], [30, 220], [118, 220], [118, 200]], c.inN, t.all, -1, { part: 'neutral-conductor' });
      if (sf) cond(g, [[36, 440], [36, 226], [142, 226], [142, 200]], 'earth', 0, 1, { part: 'earth-conductor' });
      /* to the right box */
      cond(g, [[94, 182], [94, 158], [244, 158], [244, 182]], c.linkL, t.right, 1, { part: 'line-conductor' });
      cond(g, [[118, 182], [118, 167], [272, 167], [272, 182]], c.linkN, t.right, -1, { part: 'neutral-conductor' });
      if (sf) cond(g, [[142, 182], [142, 176], [292, 176], [292, 182]], 'earth', 0, 1, { part: 'earth-conductor' });
      /* socket P1 */
      cond(g, [[100, 200], [100, 282]], c.pL, Iplug(0), 1, { part: 'line-conductor' });
      cond(g, [[124, 200], [124, 282]], c.pN, Iplug(0), -1, { part: 'neutral-conductor' });
      if (sf) cond(g, [[148, 200], [148, 338], [110, 338], [110, 322]], 'earth', 0, 1, { part: 'earth-conductor' });
      switchBack(g, 36, 92, 0);
      ceilingLight(g, 72, 110, 34, 0, '1');
      /* P1 module: a round socket (Type F style, as in the photo) */
      const p1 = part(el(g, 'g'), 'socket');
      rect(p1, 78, 268, 64, 62, { fill: PLATE, stroke: C.ax, w: 1.2, r: 5 });
      circle(p1, 112, 299, 21, { fill: '#e9e3d4', stroke: C.ax, w: 1 });
      label(p1, 70, 299, 'P1', { size: 9.5, anchor: 'end', weight: 700 });
      tappable(p1, () => flipPlug(0));
      term(g, 100, 282); term(g, 124, 282); term(g, 110, 322);
      label(g, 100, 292, 'L', { size: 8, weight: 700 }); label(g, 124, 292, 'N', { size: 8, weight: 700 }); label(g, 110, 312, 'E', { size: 8, weight: 700 });

      /* ---- right box ---- */
      cond(g, [[250, 182], [250, 150], [208, 150], [208, 124]], c.com, Ilamp(1), 1, { part: 'line-conductor' });
      cond(g, [[256, 182], [256, 140], [284, 140], [284, 124]], c.com, Ilamp(2), 1, { part: 'line-conductor' });
      cond(g, [[232, 92], [232, 34]], c.sw, Ilamp(1), 1, { part: 'switch-wire' });
      cond(g, [[308, 92], [308, 34]], c.sw, Ilamp(2), 1, { part: 'switch-wire' });
      cond(g, [[266, 34], [266, 182]], c.lampN, Ilamp(1), 1, { part: 'neutral-conductor' });
      cond(g, [[340, 34], [340, 158], [280, 158], [280, 182]], c.lampN, Ilamp(2), 1, { part: 'neutral-conductor' });
      /* the double socket: fed to P2, looped on to P3 */
      cond(g, [[244, 200], [244, 250], [210, 250], [210, 280]], c.pL, Iplug(1) + Iplug(2), 1, { part: 'line-conductor' });
      cond(g, [[270, 200], [270, 244], [238, 244], [238, 280]], c.pN, Iplug(1) + Iplug(2), -1, { part: 'neutral-conductor' });
      cond(g, [[214, 280], [214, 262], [286, 262], [286, 280]], c.loopL, Iplug(2), 1, { part: 'loop' });
      cond(g, [[242, 280], [242, 270], [316, 270], [316, 280]], c.loopN, Iplug(2), -1, { part: 'loop' });
      if (sf) {
        cond(g, [[298, 200], [298, 236], [340, 236], [340, 340], [226, 340], [226, 320]], 'earth', 0, 1, { part: 'earth-conductor' });
        cond(g, [[300, 340], [300, 320]], 'earth', 0, 1, { part: 'earth-conductor' });
        dot(g, 300, 340);
      }
      switchBack(g, 196, 92, 1);
      switchBack(g, 272, 92, 2);
      ceilingLight(g, 232, 266, 34, 1, '2');
      ceilingLight(g, 308, 340, 34, 2, '3');
      const pp = part(el(g, 'g'), 'socket');
      rect(pp, 196, 270, 134, 58, { fill: PLATE, stroke: C.ax, w: 1.2, r: 5 });
      [226, 300].forEach((x, k) => {
        rect(pp, x - 18, 284, 36, 30, { fill: '#e9e3d4', stroke: C.ax, w: 1, r: 4 });
        label(pp, x, 299, 'P' + (k + 2), { size: 9.5, weight: 700 });
      });
      [[226, 1], [300, 2]].forEach(([x, i]) => { const hit = rect(g, x - 36, 270, 72, 58, { fill: 'transparent' }); tappable(hit, () => flipPlug(i)); });
      term(g, 210, 280); term(g, 238, 280); term(g, 286, 280); term(g, 316, 280);
      if (sf) { term(g, 226, 320); term(g, 300, 320); }

      /* ---- the strips (safe) or the joints as found ---- */
      [[90, 'left'], [240, 'right']].forEach(([x0]) => {
        if (sf) {
          const strip = part(el(g, 'g'), 'connector');
          ['L', 'N', 'E'].forEach((k, j) => {
            rect(strip, x0 + j * 24, 182, 22, 18, { fill: '#fff', stroke: C.ax, w: 1.2, r: 3 });
            label(strip, x0 + 11 + j * 24, 191, k, { size: 9, weight: 700 });
          });
        } else {
          const tape = part(el(g, 'g'), 'connector');
          [0, 1].forEach(j => {
            el(tape, 'ellipse', { cx: x0 + 11 + j * 24, cy: 191, rx: 11, ry: 8, fill: TAPE, stroke: '#a3591a', 'stroke-width': 1 });
            line(tape, x0 + 4 + j * 24, 187, x0 + 18 + j * 24, 195, '#a3591a', { w: 1 });
          });
        }
      });

      /* ---- faults as found (parts of d38, Spot the fault; badges hidden there) ---- */
      if (!sf) {
        const fp = id => el(g, 'g', { 'data-part': id });
        const showBadges = su.badges !== false;
        /* 1 bare copper at P1's N terminal */
        const bc = fp('bare-copper');
        circle(bc, 126, 276, 9, { fill: 'transparent' });
        [-1, 0, 1].forEach(k => line(bc, 124, 282, 128 + k * 3, 272, COPPER, { w: 1.4 }));
        /* 2 twisted and taped joints */
        const tj = fp('taped-joint');
        [[101, 191], [125, 191], [251, 191], [275, 191]].forEach(([x, y]) => el(tj, 'ellipse', { cx: x, cy: y, rx: 12, ry: 9, fill: 'transparent' }));
        /* 3 P1's earth terminal: nothing on it */
        const ue = fp('unearthed-socket');
        circle(ue, 110, 322, 8, { fill: 'transparent', stroke: C.bad, w: 1.2 }).setAttribute('stroke-dasharray', '2 2');
        /* 4 colours that tell you nothing */
        rect(fp('unmarked-colours'), 150, 152, 70, 30, { fill: 'transparent' });
        /* 5 universal sockets: no earth contact */
        rect(fp('no-earth-contact'), 200, 312, 126, 14, { fill: 'transparent', stroke: C.bad, w: 1, r: 3 }).setAttribute('stroke-dasharray', '3 3');
        if (showBadges) {
          badge(g, 136, 262, 1); badge(g, 90, 206, 2); badge(g, 110, 340, 3); badge(g, 180, 158, 4); badge(g, 330, 254, 5);
        }
      }

      /* ---- the key ---- */
      const kx = 188, ky = 382;
      const keyRow = (y, ins, l, en, vi) => {
        cond(g, [[kx, y], [kx + 20, y]], ins, 0, 1);
        label(g, kx + 26, y, l + '  ' + en + ' · ' + vi, { size: 8.5, anchor: 'start', weight: 600 });
      };
      if (sf) {
        keyRow(ky, 'brown', 'L', 'line', 'dây pha');
        keyRow(ky + 16, 'blue', 'N', 'neutral', 'dây trung tính');
        keyRow(ky + 32, 'earth', 'E', 'earth', 'dây bảo vệ PE');
      } else {
        label(g, kx, ky, 'Wire colours as in your photo;', { size: 8.5, anchor: 'start' });
        label(g, kx, ky + 14, 'which is line or neutral is assumed.', { size: 8.5, anchor: 'start' });
        label(g, kx, ky + 30, 'No earth wire in either box.', { size: 8.5, anchor: 'start', colour: C.bad, weight: 700 });
      }
      label(g, kx, ky + 48, 'a.c.: the dashes swing back and forth', { size: 8, anchor: 'start', colour: C.I });
    }

    /* ---------- view: front (what you see on the wall) ---------- */
    function front() {
      label(g, 180, 14, 'ceiling lights (assumed)', { size: 9.5, colour: C.muted });
      ceilingLight(g, 70, 110, 40, 0, '1');
      ceilingLight(g, 160, 200, 40, 1, '2');
      ceilingLight(g, 250, 290, 40, 2, '3');
      const wall = part(el(g, 'g'), 'back-box');
      rect(wall, 24, 96, 150, 230, { fill: BOX, stroke: C.ax, w: 1.2, r: 10 });
      rect(wall, 186, 96, 150, 230, { fill: BOX, stroke: C.ax, w: 1.2, r: 10 });
      rect(g, 38, 110, 122, 202, { fill: PLATE, stroke: C.ax, w: 1, r: 6 });
      rect(g, 200, 110, 122, 202, { fill: PLATE, stroke: C.ax, w: 1, r: 6 });
      const rocker = (x, y, i) => {
        const grp = part(el(g, 'g'), 'switch');
        rect(grp, x - 15, y - 18, 30, 36, { fill: '#fff', stroke: C.ax, w: 1.2, r: 5 });
        rect(grp, x - 11, s.on[i] ? y - 14 : y, 22, 14, { fill: s.on[i] ? '#f3efe4' : '#e1dac9', r: 3 });
        if (s.on[i]) rect(grp, x - 3, y - 13, 6, 3, { fill: C.bad, r: 1 });
        label(grp, x, y + 28, 'S' + (i + 1) + (s.on[i] ? ' on' : ' off'), { size: 9.5, weight: 700, colour: s.on[i] ? C.ok : C.muted });
        tappable(grp, () => flipSwitch(i));
      };
      rocker(99, 150, 0);
      rocker(238, 150, 1);
      rocker(284, 150, 2);
      /* P1: round recess with two holes (and earth clips in the safe version) */
      const p1 = part(el(g, 'g'), 'socket');
      circle(p1, 99, 250, 30, { fill: '#e9e3d4', stroke: C.ax, w: 1.2 });
      circle(p1, 87, 250, 3.6, { fill: C.ink }); circle(p1, 111, 250, 3.6, { fill: C.ink });
      rect(p1, 95, 220, 8, 5, { fill: '#b9b2a2', stroke: C.ax, w: 0.8 }); rect(p1, 95, 275, 8, 5, { fill: '#b9b2a2', stroke: C.ax, w: 0.8 });
      label(g, 99, 296, s.safe ? 'P1 · earthed socket' : 'P1 · earth clips go nowhere', { size: 9, weight: 700, colour: s.safe ? C.ink : C.bad });
      if (s.plugged[0]) {
        circle(p1, 99, 250, 22, { fill: '#fbfaf6', stroke: C.ax, w: 1.2 });
        path(p1, [[99, 272], [99, 330]], '#d9d4c8', { w: 7 });
        label(g, 128, 230, LOADS[0].name, { size: 8.5, anchor: 'start', colour: C.muted });
      }
      tappable(p1, () => flipPlug(0));
      /* P2, P3: universal sockets (flat and round pins) */
      [[238, 1], [284, 2]].forEach(([x, i]) => {
        const grp = part(el(g, 'g'), 'socket');
        rect(grp, x - 19, 220, 38, 54, { fill: '#e9e3d4', stroke: C.ax, w: 1.1, r: 5 });
        [234, 258].forEach(y => {
          rect(grp, x - 2.2, y - 7, 4.4, 14, { fill: C.ink, r: 2 });
          circle(grp, x, y, 3.2, { fill: C.ink });
        });
        if (s.safe) circle(grp, x, 268, 2.6, { fill: C.ink });
        if (s.plugged[i]) {
          rect(grp, x - 15, 226, 30, 42, { fill: i === 1 ? '#3a3f44' : '#fbfaf6', stroke: C.ax, w: 1, r: 6 });
          path(grp, [[x, 268], [x, 330]], i === 1 ? '#3a3f44' : '#d9d4c8', { w: 6 });
        }
        label(grp, x, 296, 'P' + (i + 1), { size: 9, weight: 700 });
        tappable(grp, () => flipPlug(i));
      });
      label(g, 99, 340, 'left box', { size: 9.5, colour: C.muted });
      label(g, 261, 340, 'right box', { size: 9.5, colour: C.muted });
      const lines = s.safe
        ? ['Safe version: every socket has an earth contact,', 'and the whole plate is behind a 30 mA RCD.']
        : ['As in your photo. P2 and P3 take flat and round pins,', 'but have no earth contact.'];
      lines.forEach((tx, k) => label(g, 180, 372 + k * 15, tx, { size: 9.5, weight: 600 }));
      label(g, 180, 412, 'Tap a switch or a socket.', { size: 9, colour: C.muted });
    }

    /* ---------- view: diagram (sơ đồ nguyên lí) ---------- */
    function diagram() {
      const t = totals();
      const yL = 80, yN = 300, yE = 336;
      const xs = { s1: 76, p1: 126, s2: 186, s3: 226, p2: 276, p3: 322 };
      /* the boxes as dashed regions */
      rect(g, 56, 40, 92, 318, { stroke: C.muted, w: 1, r: 8 }).setAttribute('stroke-dasharray', '4 4');
      rect(g, 166, 40, 180, 318, { stroke: C.muted, w: 1, r: 8 }).setAttribute('stroke-dasharray', '4 4');
      label(g, 102, 30, 'left box', { size: 9.5, colour: C.muted });
      label(g, 256, 30, 'right box', { size: 9.5, colour: C.muted });
      /* the source and the panel */
      const sup = el(g, 'g', { 'data-part': 'supply-cable' });
      circle(sup, 24, (yL + yN) / 2, 13, { fill: '#fff', stroke: C.ink, w: 1.8 });
      label(sup, 24, (yL + yN) / 2, '~', { size: 15, weight: 700, cls: 'sym' });
      label(g, 24, (yL + yN) / 2 + 24, '220 V', { size: 9, weight: 700 });
      label(g, 24, (yL + yN) / 2 + 36, '50 Hz', { size: 9, weight: 700 });
      cond(sup, [[24, (yL + yN) / 2 - 13], [24, yL], [40, yL]], s.safe ? 'brown' : 'red', t.all, 1);
      cond(sup, [[24, (yL + yN) / 2 + 13], [24, yN], [40, yN]], s.safe ? 'blue' : 'black', t.all, -1);
      /* the protective device: as found it is not in the photos; safe, an RCBO (16 A breaker + 30 mA RCD), two poles:
         L and N both pass through it, because it compares them */
      rect(g, 4, 100, 40, 30, { fill: s.safe ? '#fff' : '#f4efe4', stroke: C.ax, w: 1.2, r: 4 });
      label(g, 24, 110, s.safe ? 'RCBO 16 A' : 'breaker', { size: 7.5, weight: 700 });
      label(g, 24, 122, s.safe ? '30 mA' : 'not seen', { size: 7.5, weight: 700, colour: s.safe ? C.ink : C.bad });
      if (s.safe) {
        rect(g, 10, 250, 28, 20, { fill: '#fff', stroke: C.ax, w: 1.2, r: 4 });
        label(g, 24, 260, 'N', { size: 7.5, weight: 700 });
        line(g, 41, 130, 41, 250, C.ax, { w: 1, dash: '3 3' });
      }
      /* the rails: current on each piece is the sum of the branches after it */
      const order = ['s1', 'p1', 's2', 's3', 'p2', 'p3'];
      const Ib = { s1: Ilamp(0), p1: Iplug(0), s2: Ilamp(1), s3: Ilamp(2), p2: Iplug(1), p3: Iplug(2) };
      let x0 = 40;
      order.forEach((k, j) => {
        const rest = order.slice(j).reduce((a, q) => a + Ib[q], 0);
        cond(g, [[x0, yL], [xs[k], yL]], s.safe ? 'brown' : 'red', rest, 1, { part: 'line-conductor' });
        cond(g, [[x0, yN], [xs[k], yN]], s.safe ? 'blue' : 'black', rest, -1, { part: 'neutral-conductor' });
        x0 = xs[k];
      });
      if (s.safe) {
        cond(g, [[24, yE], [xs.p3 + 18, yE]], 'earth', 0, 1, { part: 'earth-conductor' });
        [0, 1, 2].forEach(k => line(g, 24 - 9 + k * 3, yE + 6 + k * 4, 24 + 9 - k * 3, yE + 6 + k * 4, C.ink, { w: 1.6 }));
        line(g, 24, yE, 24, yE + 6, C.ink, { w: 1.6 });
      }
      label(g, 350, yL, 'L', { size: 10, weight: 700, anchor: 'end' });
      label(g, 350, yN, 'N', { size: 10, weight: 700, anchor: 'end' });
      if (s.safe) label(g, 350, yE, 'E', { size: 10, weight: 700, anchor: 'end' });
      /* the switch-and-light branches */
      ['s1', 's2', 's3'].forEach((k, i) => {
        const x = xs[k];
        cond(g, [[x, yL], [x, 130]], s.safe ? 'brown' : 'white', Ilamp(i), 1, { part: 'line-conductor' });
        const sg = part(el(g, 'g'), 'switch');
        swSym(sg, x, 130, x, 168, { closed: s.on[i], text: 'S' + (i + 1), side: -1 });
        tappable(sg, () => flipSwitch(i));
        cond(g, [[x, 168], [x, 206]], s.safe ? 'brown' : 'white', Ilamp(i), 1, { part: 'switch-wire' });
        const lg = part(el(g, 'g'), 'lamp');
        lampSym(lg, x, 206, x, 240, { r: 9, glow: s.on[i] ? 0.8 : 0 });
        tappable(lg, () => flipSwitch(i));
        cond(g, [[x, 240], [x, yN]], s.safe ? 'blue' : 'white', Ilamp(i), 1, { part: 'neutral-conductor' });
        dot(g, x, yL); dot(g, x, yN);
      });
      /* the socket branches: the socket, then its appliance if plugged in */
      ['p1', 'p2', 'p3'].forEach((k, i) => {
        const x = xs[k];
        cond(g, [[x, yL], [x, 150]], s.safe ? 'brown' : 'red', Iplug(i), 1, { part: 'line-conductor' });
        const sk = part(el(g, 'g'), 'socket');
        rect(sk, x - 13, 150, 26, 22, { fill: '#fff', stroke: C.ink, w: 1.6, r: 3 });
        circle(sk, x - 5, 161, 2.4, { fill: C.ink }); circle(sk, x + 5, 161, 2.4, { fill: C.ink });
        label(sk, x + 15, 143, 'P' + (i + 1), { size: 9, weight: 700, anchor: 'start' });
        tappable(sk, () => flipPlug(i));
        if (s.plugged[i]) {
          cond(g, [[x, 172], [x, 206]], '#6b7680', Iplug(i), 1);
          rect(g, x - 7, 206, 14, 34, { fill: '#fff', stroke: C.ink, w: 1.6 });
          label(g, x, 252, LOADS[i].name, { size: 8, colour: C.muted });
          cond(g, [[x, 240], [x, yN]], s.safe ? 'blue' : 'black', Iplug(i), 1, { part: 'neutral-conductor' });
        } else {
          cond(g, [[x, 194], [x, yN]], s.safe ? 'blue' : 'black', 0, 1, { part: 'neutral-conductor' });
          label(g, x, 222, 'empty', { size: 8, colour: C.muted });
        }
        if (s.safe) { cond(g, [[x + 13, 166], [x + 18, 166], [x + 18, yE]], 'earth', 0, 1, { part: 'earth-conductor' }); dot(g, x + 18, yE); }
        dot(g, x, yL); dot(g, x, yN);
      });
      label(g, 180, 372, 'Every switch-and-light and every socket is a branch', { size: 9.5, weight: 600 });
      label(g, 180, 387, 'across L and N: they are all in parallel, all at 220 V.', { size: 9.5, weight: 600 });
      label(g, 180, 404, 'The switch breaks the line conductor, never the neutral.', { size: 9.5, weight: 600, colour: C.ok });
    }

    /* ---------- the panel ---------- */
    let ro = null, nt = null, lp = null, tg = null;
    const NOTES = {
      behind: [
        'As in your photo. 1 bare copper outside a terminal. 2 joints twisted and taped. 3 nothing on P1\u2019s earth terminal, so an earthed plug is not earthed. 4 red, black, white and yellow: no colour says which wire is line. 5 P2 and P3 have no earth contact.',
        'Safe version: the supply cable brings L, N and E to a connector strip in each box. Every switch takes L and sends the switch wire up to its light; every socket takes L, N and E; P3 is looped from P2. Tap a switch or a socket.'
      ],
      front: ['What you see on the wall. Tap a switch to light its lamp, or a socket to plug its appliance in.', 'What you see on the wall. Tap a switch to light its lamp, or a socket to plug its appliance in.'],
      diagram: ['The circuit diagram of the same plate. Every branch is in parallel across L and N. As found there is no earth and no RCD that the photos show.',
        'The circuit diagram of the same plate. Every branch is in parallel across L and N; the earth (E) joins every socket; the RCBO carries both L and N and trips if they differ by 30 mA.']
    };
    function readings() {
      if (!ro) return;
      const t = totals();
      ro.set('I', fmt(t.all, 3) + ' A');
      ro.set('P', fmt(t.P, 3) + ' W');
      ro.set('R', fmt(t.right, 2) + ' A');
      nt.set(NOTES[s.view][s.safe ? 1 : 0]);
    }
    function draw() {
      flows = [];
      g.replaceChildren();
      if (s.view === 'front') front(); else if (s.view === 'diagram') diagram(); else behind();
      readings();
    }
    if (learn) {
      lp = loop(st, (dt, tt) => {
        const ph = Math.sin(2 * Math.PI * 0.7 * tt);
        flows.forEach(f => f.el.setAttribute('stroke-dashoffset', String(Math.round(-f.dir * f.amp * ph * 100) / 100)));
      }, { auto: true });
      buttons(st.panel, [
        { label: 'Front', onClick: () => { s.view = 'front'; draw(); } },
        { label: 'Behind', onClick: () => { s.view = 'behind'; draw(); } },
        { label: 'Diagram', onClick: () => { s.view = 'diagram'; draw(); } }
      ]);
      tg = toggle(st.panel, { label: 'Safe version', value: s.safe, onChange: v => { s.safe = v; draw(); } });
      ro = readout(st.panel, [
        { key: 'I', label: 'Current in L', colour: C.I },
        { key: 'P', label: 'Power, P = UI' },
        { key: 'R', label: 'To the right box', colour: C.I }
      ]);
      nt = note(st.panel, '');
    }
    draw();
    return { destroy() { if (lp) lp.pause(); }, state: s, redraw: draw };
  }
};
