/* d34 · The standard socket (Ổ cắm tiêu chuẩn): one socket outlet, the first step of the household topic.
   Two views.
   - Wiring (default): the back of one socket and the steps of safe isolation and connecting it, in the order the UK
     City & Guilds course teaches (identify and switch off, lock off, prove the voltage indicator, test dead L–N, L–E, N–E,
     prove it again, strip and terminate, tighten and tug, cord grip). The steps play by themselves; Previous and Next.
   - Socket types: the faces of the sockets met in Vietnam and in the UK, with their L, N and E contacts.
   The tools (breaker with its lock, proving unit, voltage indicator) are always drawn, so every part is on the picture;
   the step in hand is lit. In Practice the picture is the last step, still.
   Wires in insulation colours (brown L, blue N, green-and-yellow sleeving on the bare earth), always lettered.
   setup: { view: 'wire' | 'faces', step: 1–8 } */
import { C, el, layer, part, label, line, path, rect, circle, buttons, note, loop, rest } from './kit.js';

const INS = { brown: '#8b5a2b', blue: '#2f6db3', green: '#3c9a4f', yellow: '#e3b52c', grey: '#c9c3b6' };
const PLATE = '#faf6ec', BRASS = '#c9a227', COPPER = '#c77d3b';
const H = 440;
const STEPS = [
  ['Identify and switch off', 'Find the circuit\u2019s breaker and switch it off.'],
  ['Lock off and label', 'Lock the breaker off and hang a warning tag on it.'],
  ['Prove the indicator', 'Check the voltage indicator lights on the proving unit.'],
  ['Test dead', 'Test between L\u2013N, L\u2013E and N\u2013E: all read 0 V.'],
  ['Prove the indicator again', 'Check it still works, so the 0 V was true.'],
  ['Strip and terminate', 'Each core fully into its terminal: no copper showing.'],
  ['Tighten and tug', 'Tighten every screw, then pull each core gently.'],
  ['Cord grip, then test', 'Clamp the sheath, fit the plate; the electrician tests.']
];
const PAIRS = [['L', 'N'], ['L', 'E'], ['N', 'E']];

export const demo = {
  id: 'd34', name: 'The standard socket', vi: 'Ổ cắm tiêu chuẩn', zone: 'home', h: H,
  parts: [
    { id: 'socket-front', en: 'socket outlet' },
    { id: 'line-terminal', en: 'line terminal' },
    { id: 'neutral-terminal', en: 'neutral terminal' },
    { id: 'earth-terminal', en: 'earth terminal' },
    { id: 'conductor', en: 'conductor' },
    { id: 'insulation', en: 'insulation' },
    { id: 'sheath', en: 'sheath' },
    { id: 'cord-grip', en: 'cord grip' },
    { id: 'sleeving', en: 'green-and-yellow sleeving' },
    { id: 'voltage-indicator', en: 'voltage indicator' },
    { id: 'proving-unit', en: 'proving unit' },
    { id: 'lock-off', en: 'lock-off device' }
  ],
  mount(st) {
    const su = st.setup || {};
    const learn = st.mode === 'learn';
    const s = { view: su.view || 'wire', step: learn ? (su.step || 1) : 8, phase: 0 };
    const g = layer(st.svg);
    const T = { L: [200, 196], N: [290, 196], E: [245, 120] };

    function wire() {
      const k = s.step, done = k >= 6, slide = k === 6 ? Math.min(1, s.phase) : (k > 6 ? 1 : 1);
      label(g, 180, 16, 'Step ' + k + ' of 8 \u00b7 ' + STEPS[k - 1][0], { size: 11.5, weight: 700 });
      label(g, 180, 33, STEPS[k - 1][1], { size: 9.5, weight: 600, colour: C.muted });

      /* ---- the tools, on the left ---- */
      const on = n => (k === n ? 1 : 0.55);
      /* the breaker in the panel, with its lock */
      rect(g, 12, 50, 112, 112, { fill: '#efe8d6', stroke: C.ax, w: 1.2, r: 8 });
      label(g, 68, 62, 'panel', { size: 9, colour: C.muted });
      const brOn = k === 1 && s.phase < 0.5;
      rect(g, 28, 72, 34, 64, { fill: '#fff', stroke: C.ax, w: 1.3, r: 4 });
      rect(g, 37, brOn ? 80 : 104, 16, 24, { fill: brOn ? C.ok : C.bad, r: 3 });
      label(g, 45, 147, brOn ? 'on' : 'off', { size: 9, weight: 700, colour: brOn ? C.ok : C.bad });
      const lk = part(el(g, 'g', { opacity: k >= 2 ? 1 : 0.35 }), 'lock-off');
      path(lk, [[72, 100], [72, 90], [84, 84], [96, 90], [96, 100]], C.ax, { w: 3 });
      rect(lk, 66, 98, 36, 26, { fill: k >= 2 ? '#f6e98f' : '#fff', stroke: C.ax, w: 1.3, r: 4 });
      label(lk, 84, 112, 'LOCK', { size: 8, weight: 700 });
      line(lk, 84, 124, 84, 132, C.ax, { w: 1 });
      rect(lk, 70, 132, 30, 20, { fill: '#fff', stroke: C.bad, w: 1.2, r: 2 });
      label(lk, 85, 142, 'DANGER', { size: 6.5, weight: 700, colour: C.bad, cls: 'tag' });
      /* the proving unit */
      const pu = part(el(g, 'g', { opacity: on(3) || on(5) ? Math.max(on(3), on(5)) : 0.55 }), 'proving-unit');
      rect(pu, 18, 186, 100, 50, { fill: '#2f3438', stroke: C.ax, w: 1, r: 6 });
      circle(pu, 44, 204, 5, { fill: '#9aa3ab' }); circle(pu, 92, 204, 5, { fill: '#9aa3ab' });
      el(pu, 'text', { x: 68, y: 229, 'text-anchor': 'middle', 'font-size': 8.5, 'font-weight': 600, fill: '#fff', style: 'stroke:none' }, 'proving unit');
      /* the voltage indicator: two probes on leads */
      const vi = part(el(g, 'g'), 'voltage-indicator');
      rect(vi, 30, 312, 76, 92, { fill: '#f7c948', stroke: C.ax, w: 1.3, r: 10 });
      rect(vi, 42, 324, 52, 24, { fill: '#1f2b33', r: 4 });
      const testing = k === 4, proving = k === 3 || k === 5;
      const pair = PAIRS[Math.min(2, Math.floor(s.phase * 3))];
      const reading = proving ? 'ON' : testing ? '0 V' : '\u2014';
      el(vi, 'text', { x: 68, y: 341, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: proving ? '#ffd43b' : '#9de0b0', style: 'stroke:none' }, reading);
      label(vi, 68, 364, 'voltage', { size: 8.5, weight: 600 });
      label(vi, 68, 376, 'indicator', { size: 8.5, weight: 600 });
      circle(vi, 68, 392, 5, { fill: proving ? C.bad : '#fff', stroke: C.ax, w: 1 });
      if (testing) label(g, 150, 296, 'testing ' + pair[0] + '\u2013' + pair[1] + ': 0 V', { size: 9.5, weight: 700, colour: C.ok, anchor: 'start' });

      /* ---- the socket, seen from behind ---- */
      const sf = part(el(g, 'g'), 'socket-front');
      rect(sf, 146, 52, 198, 178, { fill: PLATE, stroke: C.ax, w: 1.4, r: 10 });
      rect(sf, 168, 72, 154, 138, { fill: '#e9e3d4', stroke: C.ax, w: 1, r: 8 });
      label(g, 245, 62, 'back of the socket', { size: 8.5, colour: C.muted });
      /* the cable from below: sheath, cord grip, the three cores */
      const sh = part(el(g, 'g'), 'sheath');
      rect(sh, 236, 290, 20, 150, { fill: '#d8d2c4', stroke: C.ax, w: 1.2, r: 4 });
      label(g, 266, 410, 'cable sheath', { size: 9, anchor: 'start', colour: C.muted });
      const cg = part(el(g, 'g', { opacity: k >= 8 || !learn ? 1 : 0.4 }), 'cord-grip');
      rect(cg, 222, 314, 48, 12, { fill: '#fff', stroke: C.ax, w: 1.3, r: 2 });
      circle(cg, 228, 320, 2.6, { fill: BRASS }); circle(cg, 264, 320, 2.6, { fill: BRASS });
      label(g, 276, 320, 'cord grip', { size: 9, anchor: 'start', colour: C.muted });
      /* cores: from the sheath to the terminals; in step 6 they slide in */
      const ends = { L: [200, 212], N: [290, 212], E: [245, 136] };
      const pull = 1 - (k === 6 ? slide : 1);
      const end = key => [ends[key][0], ends[key][1] + 22 * pull];
      const core = (key, colour, partId) => {
        const e = end(key);
        const pts = key === 'E' ? [[246, 292], e] : [[key === 'L' ? 240 : 252, 292], [key === 'L' ? 214 : 276, 252], e];
        const grp = part(el(g, 'g'), partId);
        if (key === 'E') {
          path(grp, pts, INS.green, { w: 5 }); path(grp, pts, INS.yellow, { w: 5, dash: '6 6' });
        } else path(grp, pts, colour, { w: 5 });
        return e;
      };
      const eL = core('L', INS.brown, 'insulation'), eN = core('N', INS.blue, 'insulation'), eE = core('E', null, 'sleeving');
      /* the bare copper ends: inside the terminal when done; showing while they slide in */
      const cu = part(el(g, 'g'), 'conductor');
      [eL, eN, eE].forEach(([x, y]) => line(cu, x, y, x, y - 10 + 10 * pull * 0.2, COPPER, { w: 3 }));
      /* terminals with screws (over the copper, so it is hidden inside them when done) */
      const tm = (key, id, txt) => {
        const [x, y] = T[key];
        const grp = part(el(g, 'g'), id);
        rect(grp, x - 13, y - 11, 26, 22, { fill: BRASS, stroke: '#7b6416', w: 1.2, r: 3 });
        const turn = (k === 7 ? s.phase : 0) * 180;
        const sc = el(grp, 'g', { transform: 'rotate(' + Math.round(turn) + ' ' + x + ' ' + y + ')' });
        circle(sc, x, y, 6, { fill: '#e8d27a', stroke: '#7b6416', w: 1 });
        line(sc, x - 4, y, x + 4, y, '#7b6416', { w: 1.4 });
        label(g, x + (key === 'N' ? 22 : key === 'L' ? -22 : 24), y, txt, { size: 10, weight: 700, anchor: key === 'L' ? 'end' : 'start' });
      };
      tm('L', 'line-terminal', 'L'); tm('N', 'neutral-terminal', 'N'); tm('E', 'earth-terminal', 'E');
      label(g, 152, 168, 'line', { size: 8.5, anchor: 'start', colour: INS.brown });
      label(g, 338, 168, 'neutral', { size: 8.5, anchor: 'end', colour: INS.blue });
      label(g, 278, 98, 'earth', { size: 8.5, anchor: 'start', colour: '#2e7d32' });
      const probes = part(el(g, 'g'), 'voltage-indicator');
      /* probe tips: on the proving unit, on a pair of terminals, or resting */
      let tips = [[40, 296], [96, 296]];
      if (proving) tips = [[44, 204], [92, 204]];
      if (testing) tips = [T[pair[0]], T[pair[1]]];
      tips.forEach(([x, y], j) => {
        const from = [52 + j * 32, 312];
        path(probes, [from, [from[0], from[1] - 14], [x, y + 14]], '#3a3f44', { w: 1.6 });
        line(probes, x, y + 14, x, y + 2, j ? C.bad : '#1f2b33', { w: 4 });
      });
      if (k === 7) {
        const a = 4 + 6 * Math.abs(Math.sin(s.phase * Math.PI * 2));
        line(g, 228, 262 + a, 228, 278 + a, C.F, { w: 2 });
        label(g, 214, 282, 'tug', { size: 9, anchor: 'end', colour: C.F, weight: 700 });
      }
      label(g, 245, 254, done ? 'no copper showing' : '', { size: 8.5, colour: C.ok, weight: 700 });
    }

    function faces() {
      label(g, 180, 18, 'Socket faces in Vietnam and the UK', { size: 11.5, weight: 700 });
      const face = (x, y, title, sub, draw) => {
        rect(g, x, y, 156, 168, { fill: PLATE, stroke: C.ax, w: 1.2, r: 10 });
        rect(g, x + 28, y + 14, 100, 100, { fill: '#e9e3d4', stroke: C.ax, w: 1, r: 10 });
        draw(x + 78, y + 64);
        label(g, x + 78, y + 132, title, { size: 10, weight: 700 });
        sub.forEach((t, i) => label(g, x + 78, y + 147 + i * 12, t, { size: 8.5, colour: C.muted }));
      };
      const hole = (x, y, w, h) => rect(g, x - w / 2, y - h / 2, w, h, { fill: C.ink, r: Math.min(w, h) / 2 });
      const tag = (x, y, t, c) => label(g, x, y, t, { size: 9, weight: 700, colour: c || C.ink });
      /* 1 universal (A + C), no earth */
      face(16, 40, 'Universal (A + C)', ['flat or round pins', 'no earth contact'], (cx, cy) => {
        [-14, 14].forEach(dx => { hole(cx + dx, cy, 4.5, 16); circle(g, cx + dx, cy, 3.6, { fill: C.ink }); });
        tag(cx - 14, cy + 26, 'L?'); tag(cx + 14, cy + 26, 'N?');
      });
      /* 2 Type F (Schuko): earth clips, reversible */
      face(188, 40, 'Type F (Schuko)', ['earth clips top and bottom', 'L and N can swap'], (cx, cy) => {
        circle(g, cx, cy, 40, { fill: '#ddd6c6', stroke: C.ax, w: 1 });
        hole(cx - 14, cy, 8, 8); hole(cx + 14, cy, 8, 8);
        rect(g, cx - 6, cy - 42, 12, 7, { fill: '#b9b2a2', stroke: C.ax, w: 0.8 });
        rect(g, cx - 6, cy + 35, 12, 7, { fill: '#b9b2a2', stroke: C.ax, w: 0.8 });
        tag(cx + 18, cy - 34, 'E', '#2e7d32');
      });
      /* 3 Type G (UK, BS 1363): E top, L bottom right, N bottom left (seen from the front) */
      face(16, 228, 'Type G (UK, BS 1363)', ['fused plug, 13 A', 'shutters on L and N'], (cx, cy) => {
        hole(cx, cy - 20, 6, 16); hole(cx - 20, cy + 14, 16, 6); hole(cx + 20, cy + 14, 16, 6);
        tag(cx + 12, cy - 22, 'E', '#2e7d32'); tag(cx - 20, cy + 28, 'N', INS.blue); tag(cx + 20, cy + 28, 'L', INS.brown);
      });
      /* 4 earthed universal (three-pin, Vietnam) */
      face(188, 228, 'Earthed 3-pin', ['round earth pin', 'earthed universal type'], (cx, cy) => {
        [-14, 14].forEach(dx => { hole(cx + dx, cy - 8, 4.5, 16); circle(g, cx + dx, cy - 8, 3.6, { fill: C.ink }); });
        circle(g, cx, cy + 20, 5, { fill: C.ink });
        tag(cx + 14, cy + 22, 'E', '#2e7d32');
      });
      label(g, 180, 418, 'Only the green-and-yellow earth makes a metal appliance safe.', { size: 9.5, weight: 600 });
      label(g, 180, 432, 'A plug that fits is not always earthed.', { size: 9.5, weight: 600, colour: C.bad });
    }

    let nt = null, lp = null;
    function draw() {
      g.replaceChildren();
      if (s.view === 'faces') faces(); else wire();
      if (nt) nt.set(s.view === 'faces'
        ? 'In Vietnam many sockets take several plug shapes. Look for the earth: clips (Type F), a pin (3-pin) or the top hole (UK).'
        : 'Safe isolation comes before any work: switch off, lock off, prove, test dead, prove again. Mains wiring is for a qualified electrician.');
    }
    if (learn) {
      const wait = rest(st, 0.6);
      lp = loop(st, dt => {
        if (s.view !== 'wire') return;
        if (s.phase < 1) { s.phase = Math.min(1, s.phase + dt / 2.6); draw(); return; }
        if (wait(dt)) { s.step = s.step % 8 + 1; s.phase = 0; draw(); }
      });
      lp.button(st.panel, [
        { label: 'Previous', onClick: () => { s.view = 'wire'; s.step = s.step === 1 ? 8 : s.step - 1; s.phase = 1; draw(); } },
        { label: 'Next', onClick: () => { s.view = 'wire'; s.step = s.step % 8 + 1; s.phase = 0; draw(); } }
      ]);
      buttons(st.panel, [
        { label: 'Wiring steps', onClick: () => { s.view = 'wire'; draw(); } },
        { label: 'Socket types', onClick: () => { s.view = 'faces'; draw(); } }
      ]);
      nt = note(st.panel, '');
    } else s.phase = 1;
    draw();
    return { destroy() { if (lp) lp.pause(); } };
  }
};
