/* In real life 27: the force on a current-carrying wire in an electric fan's motor. The motor is drawn as the simple DC
   motor of the textbook (a coil between N and S, F = BIl on its two sides, a commutator), with a note that a household
   fan usually has an AC induction motor working on the same principle. Four stages. */
import { K, frame, text, zoneBox, arrow, pipe, stage, num, glow, lawTag, box, fan, flow, march, mover, mark, spin } from './rkit.js';

/* kit.js colours: electric current, field lines; pastels for the magnet's poles (N rose, S sky) */
const CUR = '#c0631b', FIELD = '#4c5fd5', NPOLE = '#f3b9d6', SPOLE = '#cfe6f0';
const dotIn = (x, y) => `<circle cx="${x}" cy="${y}" r="8" fill="#fff" stroke="${CUR}" stroke-width="2"/><path d="M${x - 4.5} ${y - 4.5}L${x + 4.5} ${y + 4.5}M${x - 4.5} ${y + 4.5}L${x + 4.5} ${y - 4.5}" stroke="${CUR}" stroke-width="2"/>`;
const dotOut = (x, y) => `<circle cx="${x}" cy="${y}" r="8" fill="#fff" stroke="${CUR}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="2.6" fill="${CUR}"/>`;
const fhead = (x, y) => `<path d="M${x + 5} ${y} L${x - 4} ${y - 4.5} L${x - 4} ${y + 4.5} Z" fill="${FIELD}"/>`;

export default {
  id: 'r27', rule: 'magnetic-force-rule', zone: 'magnetism',
  title: 'How the motor of an electric fan turns the blades', vi: 'Động cơ quạt điện làm cánh quạt quay như thế nào',
  intro: 'Inside a fan\u2019s motor, a magnetic field pushes on wires that carry a current, and these pushes turn the shaft that the blades are fixed to.',
  formula: 'F = BIl sin θ', cycle: false,
  stages: [
    { name: 'Switching on', vi: 'bật quạt', text: 'The fan is switched on, and a current flows from the socket through the speed switch to the coils of the motor.' },
    { name: 'The force on the wires', vi: 'lực từ tác dụng lên dây dẫn', law: true, text: 'The sides of the coil lie across the magnetic field B, so each side carrying the current I feels a force F = BIl sin θ (here θ = 90°, so F = BIl). By the left-hand rule the two sides are pushed in opposite directions: up on one side, down on the other.' },
    { name: 'Keeping it turning', vi: 'duy trì chuyển động quay', text: 'The two forces turn the coil about its shaft. In a DC motor, the commutator reverses the current every half turn, so the forces keep turning the coil the same way; in a fan\u2019s AC induction motor, the alternating current does this job with a magnetic field that turns.' },
    { name: 'Moving the air', vi: 'tạo luồng gió', text: 'The shaft turns the blades, which push the air forward as a breeze. A higher setting gives a larger current, larger forces and faster blades.' }
  ],
  whole: 'Most household fans use a single-phase AC induction motor rather than this simple DC motor, but in both the turning comes from the same law: the force F = BIl on a current-carrying wire in a magnetic field.',
  good: [
    { h: 'More current, more turning.', t: 'The turning effect (torque) of a motor is proportional to the current in its windings, so engineers set a fan\u2019s speed and push by controlling that current.',
      src: { title: 'Northwestern University, Mechatronics wiki: Brushed DC motor theory', url: 'https://hades.mech.northwestern.edu/index.php/Brushed_DC_Motor_Theory' } },
    { h: 'Turning one way only.', t: 'Reversing the current every half turn (commutation) keeps the torque in one direction; extra coils at other angles make the turning smoother.',
      src: { title: 'Northwestern University, Mechatronics wiki: Brushed DC motor theory', url: 'https://hades.mech.northwestern.edu/index.php/Brushed_DC_Motor_Theory' } },
    { h: 'Better motors, smaller bills.', t: 'Single-phase induction motors have long been used in ceiling fans. A brushless DC (BLDC) motor can give the same airflow from roughly half the input power, and it keeps a steady speed when the mains voltage changes.',
      src: { title: 'Texas Instruments: Designing an energy-efficient BLDC ceiling fan solution', url: 'https://www.ti.com/lit/pdf/ssztcs8' } }
  ],
  bad: [
    { h: 'A stalled motor heats up.', t: 'When the shaft cannot turn, the current is set only by the windings\u2019 resistance (I = U ÷ R) and is very large; the heat I²R can make the motor overheat if it lasts.',
      src: { title: 'Northwestern University, Mechatronics wiki: Brushed DC motor theory', url: 'https://hades.mech.northwestern.edu/index.php/Brushed_DC_Motor_Theory' } },
    { h: 'Old fans, hot motors.', t: 'Older fan motors can overheat, so a fan should be replaced after some years, and it should not be left running overnight or when nobody is at home.',
      src: { title: 'Electrical Safety First: Electric fans', url: 'https://electricalsafetyfirst.org.uk/guidance/product-safety/electric-fans' } },
    { h: 'Motors need air and care.', t: 'Electric motors need cooling and good ventilation; poor maintenance, such as leaving waste on motors or not correcting sparking at the brushes, is a major cause of electrical fires.',
      src: { title: 'Hong Kong Fire Services Department: Fire Protection Notice No. 9, electrical installations', url: 'https://www.hkfsd.gov.hk/eng/source/notices/Fire_Protection_Notice_No_9.pdf' } }
  ],
  para: 'The diagram shows how the motor of an electric fan turns its blades. [[Overall, the process has four stages.]] [[To begin with,]] the fan {{is switched}} on, [[and]] a current flows into the coil of the motor. [[Next,]] the two sides of the coil {{are pushed}} in opposite directions by the magnetic field, [[since]] each wire carries a current across the field. [[As a result,]] the coil {{is turned}} round, [[and]] the direction of the current {{is reversed}} every half turn [[so that]] it keeps turning the same way. [[Finally,]] the blades {{are spun}} by the shaft, [[and]] air {{is pushed}} forward as a cool breeze.',
  words: ['commutator', 'induction-motor', 'brushless-motor', 'stall'],
  svg() {
    const lab = { size: 10.5, weight: 600, lh: 12 };
    const cx = 122, cy = 136;
    const body =
      zoneBox(8, 36, 228, 290, K.sea, 'Inside the motor (simple model)', K.cold, 0.45) + zoneBox(246, 36, 106, 290, K.grey, 'The fan', K.muted, 0.7) +
      zoneBox(8, 360, 344, 124, K.grey, 'Supply', K.muted, 0.5) +
      /* the magnet's poles and the field between them */
      `<rect x="18" y="74" width="34" height="124" rx="4" fill="${NPOLE}" stroke="${K.axis}" stroke-width="1.5"/>` +
      `<rect x="192" y="74" width="34" height="124" rx="4" fill="${SPOLE}" stroke="${K.axis}" stroke-width="1.5"/>` +
      text(35, 142, 'N', { size: 16, weight: 700, anchor: 'middle' }) + text(209, 142, 'S', { size: 16, weight: 700, anchor: 'middle' }) +
      [88, 112, 160, 184].map(y => march(`M56 ${y} H188`, FIELD, '5 4', 1.4, { speed: 12, opacity: '.7', still: `<line x1="56" y1="${y}" x2="188" y2="${y}" stroke="${FIELD}" stroke-width="1.4" stroke-dasharray="5 4" opacity=".7"/>` }) + fhead(176, y)).join('') +
      text(178, 72, 'B', { size: 12, weight: 700, italic: true, fill: FIELD }) +
      /* 2: the force on each side of the coil */
      stage(2, glow(cx, cy, 64, 58) +
        `<line x1="${cx - 44}" y1="${cy}" x2="${cx + 44}" y2="${cy}" stroke="${K.matter}" stroke-width="4" stroke-linecap="round"/>` +
        dotOut(cx - 44, cy) + dotIn(cx + 44, cy) +
        arrow(`M${cx - 44} ${cy - 12} V${cy - 46}`, 'force', { w: 2.8 }) + arrow(`M${cx + 44} ${cy + 12} V${cy + 46}`, 'force', { w: 2.8 }) +
        /* equal and opposite forces on the two sides: a turning effect */
        mover(`M${cx - 44} ${cy - 12} V${cy - 42}`, mark('force'), { k: 2, dur: 0.9 }) + mover(`M${cx + 44} ${cy + 12} V${cy + 42}`, mark('force'), { k: 2, dur: 0.9 }) +
        text(cx - 54, cy - 32, 'F', { size: 12, weight: 700, italic: true, fill: K.force, anchor: 'end' }) +
        text(cx + 54, cy + 40, 'F', { size: 12, weight: 700, italic: true, fill: K.force }) +
        text(cx, cy + 22, 'coil', { size: 10, weight: 700, anchor: 'middle', fill: K.matter }) +
        lawTag(70, 206, 'F = BIl sin θ') + num(2, 70, 50, true)) +
      /* 3: the coil (seen end-on) turns; the commutator */
      stage(3, `<path d="M${cx - 50} ${cy + 26} A56 56 0 0 1 ${cx - 30} ${cy - 46}" fill="none" stroke="${K.ink}" stroke-width="2" marker-end="url(#{u}-ah-ink)"/>` +
        `<path d="M${cx + 50} ${cy - 26} A56 56 0 0 1 ${cx + 30} ${cy + 46}" fill="none" stroke="${K.ink}" stroke-width="2" marker-end="url(#{u}-ah-ink)"/>` +
        flow(`M${cx - 50} ${cy + 26} A56 56 0 0 1 ${cx - 30} ${cy - 46}`, 'ink', { w: 2, head: true }) + flow(`M${cx + 50} ${cy - 26} A56 56 0 0 1 ${cx + 30} ${cy + 46}`, 'ink', { w: 2, head: true }) +
        /* the commutator: a split ring and two brushes */
        spin(`<path d="M98 254 A20 20 0 0 1 118 234 V274 A20 20 0 0 1 98 254 Z" fill="#e7c99a" stroke="${K.matter}" stroke-width="1.5"/>` +
        `<path d="M146 254 A20 20 0 0 1 126 274 V234 A20 20 0 0 1 146 254 Z" fill="#e7c99a" stroke="${K.matter}" stroke-width="1.5"/>`, 122, 254) +
        `<rect x="80" y="248" width="16" height="12" rx="2" fill="${K.axis}"/><rect x="148" y="248" width="16" height="12" rx="2" fill="${K.axis}"/>` +
        text(122, 292, 'commutator: reverses I', { size: 10, weight: 700, anchor: 'middle' }) + text(122, 305, 'every half turn', { size: 10, fill: K.muted, anchor: 'middle' }) +
        text(28, 230, 'brush', { size: 10, fill: K.muted }) + num(3, 202, 236)) +
      text(18, 324, '⊙ I out of the page   ⊗ I into it', { size: 9.5, fill: CUR }) +
      /* 4: the fan's blades and the breeze */
      stage(4, spin(fan(298, 120, 36), 298, 120, { turns: 3 }) + `<circle cx="298" cy="120" r="7" fill="${K.axis}"/>` +
        `<rect x="292" y="158" width="12" height="104" fill="${K.greyLine}"/><rect x="270" y="262" width="56" height="12" rx="6" fill="${K.axis}"/>` +
        text(298, 70, 'blades', { size: 10.5, weight: 700, anchor: 'middle' }) +
        text(298, 290, 'air pushed\nforwards,\ntowards you', { ...lab, anchor: 'middle', fill: K.vel }) + num(4, 338, 186)) +
      /* 1: the supply */
      stage(1, `<rect x="22" y="384" width="58" height="46" rx="8" fill="#fff" stroke="${K.axis}" stroke-width="1.5"/>` +
        `<circle cx="42" cy="407" r="4" fill="${K.ink}"/><circle cx="60" cy="407" r="4" fill="${K.ink}"/>` +
        text(51, 446, 'socket, 220 V ~', { size: 10, fill: K.muted, anchor: 'middle' }) +
        pipe('M80 407 H116', 'axis', 3) + box(116, 390, 72, 34, { r: 8 }) + text(152, 411, 'speed switch', { size: 9.5, weight: 700, anchor: 'middle' }) +
        pipe('M152 390 V330', 'axis', 3) + mover('M80 407 H116 M152 390 V330', mark(CUR, 3), { at: 0.2, k: 3, dur: 1.1, gap: 0.3 }) +
        `<path d="M152 378 V368" stroke="${CUR}" stroke-width="2.4"/><path d="M152 360 L147.5 369 L156.5 369 Z" fill="${CUR}"/>` +
        text(144, 374, 'I', { size: 12, weight: 700, italic: true, fill: CUR, anchor: 'end' }) + num(1, 22, 384)) +
      text(196, 392, 'A household fan usually has', { size: 9.5, fill: K.muted }) +
      text(196, 405, 'an AC induction motor: the', { size: 9.5, fill: K.muted }) +
      text(196, 418, 'alternating current makes a', { size: 9.5, fill: K.muted }) +
      text(196, 431, 'turning field. Same law:', { size: 9.5, fill: K.muted }) +
      text(196, 444, 'F = BIl on the rotor\u2019s', { size: 9.5, fill: K.muted }) + text(196, 457, 'induced currents.', { size: 9.5, fill: K.muted });
    return frame({ h: 494, label: 'Process diagram: how the motor of an electric fan turns its blades, in four stages, with a simple motor drawn end-on between N and S poles', body });
  }
};
