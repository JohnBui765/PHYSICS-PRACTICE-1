/* In real life 32: the earthing rule in a TT house (the house has its own earth rod): a loose line wire touches an
   appliance's metal case; the fault current runs along the circuit protective conductor (CPC) to the main earthing
   terminal (MET) and the earth electrode, through the soil back to the supply's earth, and the RCD switches off.
   Four stages, and example numbers for a TT house. */
import { K, frame, text, name, zoneBox, pipe, stage, num, glow, lawTag, mover, mark, during } from './rkit.js';

/* kit.js colours: electric current; wires are objects in their insulation colours, lettered L, N, E */
const CUR = '#c0631b', BROWN = '#8b5a2b', BLUE = '#2f6db3', GREEN = '#3c9a4f', YELLOW = '#e3b52c', COPPER = '#c77d3b', BRASS = '#d8b46a';
const yL = 78, yN = 104;
/* a green-and-yellow protective conductor along d */
const earth = d => `<path d="${d}" fill="none" stroke="${GREEN}" stroke-width="3.2" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${YELLOW}" stroke-width="3.2" stroke-dasharray="5 5" stroke-linejoin="round"/>`;
const CPC = 'M330 150 V236 H184', TO_ROD = 'M150 242 V318', SOIL = 'M150 352 Q96 372 40 346';

export default {
  id: 'r32', rule: 'earthing-rule', zone: 'home',
  title: 'Where an earth fault current goes', vi: 'Dòng điện sự cố chạm đất đi đâu',
  intro: 'The diagram follows the current when a loose line wire touches the metal case of a washing machine in a house with its own earth rod (a TT system).',
  formula: 'I_f = U_0 ÷ Z_s', cycle: false,
  stages: [
    { name: 'Line touches the case', vi: 'dây pha chạm vỏ', text: 'Inside the machine, a loose or damaged line conductor touches the metal case, so the case is connected to the 220 V line.' },
    { name: 'Current in the protective conductor', vi: 'dòng điện trong dây bảo vệ', law: true, text: 'Because the case is earthed, a fault current I_f = U_0 ÷ Z_s flows along the circuit protective conductor (CPC) to the main earthing terminal and the earth electrode, instead of through a person who touches the case.' },
    { name: 'Back through the ground', vi: 'về nguồn qua đất', text: 'The current is carried through the soil to the earth of the supply transformer, and so back to the supply. The soil and the two earth rods give the loop a large impedance Z_s.' },
    { name: 'Disconnection', vi: 'ngắt điện', text: 'The current that leaves on the line no longer comes back on the neutral, so the RCD sees a residual current far above 30 mA and switches the circuit off within a fraction of a second.' }
  ],
  whole: 'Earthing does not stop a fault happening; it gives the fault current an easy path and makes sure that a protective device switches the supply off before anyone is hurt.',
  good: [
    { h: 'A path that is not a person.', t: 'Earthing gives the fault current a path, the protective conductor, to flow to earth, and a protective device then switches off the circuit with the fault, so the appliance will not shock anyone who touches it.',
      src: { title: 'Electrical Safety First: Earthing and bonding', url: 'https://www.electricalsafetyfirst.org.uk/guidance/safety-around-the-home/earthing-and-bonding' } },
    { h: 'Bonding keeps metal parts together.', t: 'Protective bonding joins separate metal parts, such as pipes, to the earthing system, which reduces the risk of a shock to anyone touching two of them during a fault.',
      src: { title: 'Electrical Safety First: Earthing and bonding', url: 'https://www.electricalsafetyfirst.org.uk/guidance/safety-around-the-home/earthing-and-bonding' } },
    { h: 'A 30 mA RCD makes a TT house safe.', t: 'In a TT system the fault current is too small for fuses or breakers, but with a 30 mA RCD the earth electrode may have a resistance of up to about 1667 Ω and the circuit is still switched off in time.',
      src: { title: 'Electrical Installation Guide: TT system, principle', url: 'https://www.electrical-installation.org/enwiki/TT_system_-_Principle' } }
  ],
  bad: [
    { h: 'An earth rod that dries out.', t: 'An earth electrode reading over 200 Ω may not be stable, and dry or frozen soil can raise its resistance, so electrodes are driven deep, towards damp soil.',
      src: { title: 'IET Wiring Matters: TT earthing considerations', url: 'https://electrical.theiet.org/wiring-matters/years/2021/87-september-2021/tt-earthing-considerations/' } },
    { h: 'Fit and forget.', t: 'A TT earthing system is not a case of fit and forget: the electrode must be tested again from time to time, allowing for the seasons.',
      src: { title: 'IET Wiring Matters: TT earthing considerations', url: 'https://electrical.theiet.org/wiring-matters/years/2021/87-september-2021/tt-earthing-considerations/' } },
    { h: 'New sockets on an unearthed house.', t: 'The safety of any new electrical work, however small, depends on the earthing and bonding, so an electrician must check them before adding to an old installation.',
      src: { title: 'Electrical Safety First: Earthing and bonding', url: 'https://www.electricalsafetyfirst.org.uk/guidance/safety-around-the-home/earthing-and-bonding' } }
  ],
  para: 'The diagram shows what happens to the current when an appliance develops an earth fault. [[Overall, there are four stages,]] [[and]] the earthing system turns a dangerous fault into a safe disconnection. [[First,]] a loose line wire touches the metal case, [[so]] the case {{is made}} live. [[Next,]] a fault current {{is carried}} along the protective conductor to the main earthing terminal [[and then]] to the earth rod. [[After that,]] the current passes through the soil [[until]] it {{is returned}} to the supply through the earth of the transformer. [[Finally,]] the difference between the line and neutral currents {{is detected}} by the RCD, [[and]] the circuit {{is switched}} off in a fraction of a second.',
  words: ['metal-case', 'fault-path', 'soil-resistivity'],
  svg() {
    const lab = { size: 10.5, weight: 600, lh: 12.5 };
    const body =
      zoneBox(8, 36, 344, 344, K.grey, 'An earth fault in a TT house', K.muted, 0.5) +
      zoneBox(8, 410, 344, 100, K.white, 'Example numbers', K.muted, 0.9) +
      /* the ground and the soil */
      `<g opacity=".55"><rect x="8" y="318" width="344" height="62" rx="14" fill="${K.sand}"/><rect x="8" y="318" width="344" height="24" fill="${K.sand}"/></g><path d="M8 318 H352" stroke="${K.axis}" stroke-width="1.4"/>` +
      text(344, 374, 'soil', { size: 10, weight: 700, anchor: 'end', fill: K.matter }) +
      /* the supply transformer and its earth */
      `<circle cx="34" cy="250" r="12" fill="#fff" stroke="${K.axis}" stroke-width="1.6"/><circle cx="46" cy="250" r="12" fill="none" stroke="${K.axis}" stroke-width="1.6"/>` +
      text(58, 276, 'EVN supply', { size: 10, weight: 700 }) +
      pipe('M40 262 V318', K.axis, 1.8) + `<rect x="37" y="318" width="6" height="30" fill="${COPPER}" stroke="#8a4f1f" stroke-width=".8"/>` +
      text(50, 338, 'supply earth', { size: 10, weight: 600 }) +
      /* line and neutral to the consumer unit and on to the machine */
      pipe(`M30 238 V${yL} H110 M170 ${yL} H250`, BROWN, 3) + pipe(`M50 238 V${yN} H110 M170 ${yN} H250`, BLUE, 3) +
      text(204, yL - 6, 'L', { size: 10.5, weight: 700, anchor: 'middle' }) + text(204, yN - 6, 'N', { size: 10.5, weight: 700, anchor: 'middle' }) +
      `<rect x="110" y="64" width="60" height="54" rx="6" fill="#fff" stroke="${K.axis}" stroke-width="1.6"/>` + name(140, 86, 'RCBO', '30 mA') +
      text(140, 54, 'consumer unit', { size: 10, weight: 700, anchor: 'middle', fill: K.muted }) +
      /* the washing machine: a metal case */
      `<rect x="250" y="58" width="86" height="92" rx="8" fill="${K.grey}" stroke="${K.axis}" stroke-width="1.8"/>` +
      `<circle cx="293" cy="96" r="22" fill="#fff" stroke="${K.axis}" stroke-width="1.6"/>` + text(293, 138, 'metal case', { size: 10, weight: 600, anchor: 'middle', fill: K.muted }) +
      text(293, 50, 'washing machine', { size: 10.5, weight: 700, anchor: 'middle' }) +
      /* the protective conductors: the CPC from the case, the CU's earth bar and the earthing conductor to the rod */
      earth(CPC) + earth('M160 118 V230') + earth(TO_ROD) +
      text(338, 200, 'E', { size: 10.5, weight: 700 }) +
      `<rect x="116" y="230" width="68" height="12" rx="2" fill="${BRASS}" stroke="${K.matter}" stroke-width="1"/>` + text(150, 240, 'MET', { size: 9.5, weight: 700, anchor: 'middle' }) +
      `<rect x="147" y="318" width="6" height="40" fill="${COPPER}" stroke="#8a4f1f" stroke-width=".8"/>` + text(160, 338, 'earth electrode', { size: 10, weight: 600 }) +
      /* 1: the line wire touches the case */
      stage(1, `<path d="M250 ${yL} l8 0 l4 8 l-6 4 l8 8" fill="none" stroke="${CUR}" stroke-width="2.4" stroke-linecap="round"/>` +
        during(`<circle cx="262" cy="98" r="9" fill="${K.hl}" opacity=".8"/>`, { at: 0.2, len: 0.6 }) +
        text(192, 162, 'a loose line wire\ntouches the case', lab) + num(1, 176, 166)) +
      /* 2: the fault current in the protective conductor (the law's stage) */
      stage(2, glow(250, 236, 92, 20) + mover('M330 150 V236 H150 V318', mark(CUR, 3.2), { k: 3, dur: 1.4, gap: 0.2 }) +
        text(192, 190, 'the fault current\nruns along the CPC', { ...lab, fill: CUR }) + lawTag(192, 210, 'I(f) = U₀ ÷ Z(s)') + num(2, 176, 198, true)) +
      /* 3: through the soil, back to the supply's earth */
      stage(3, `<path d="${SOIL}" fill="none" stroke="${CUR}" stroke-width="2" stroke-dasharray="4 4"/>` + mover(SOIL, mark(CUR, 3.2), { k: 3, dur: 1.2, gap: 0.2 }) +
        text(186, 284, 'through the soil, back\nto the supply\u2019s earth', lab) + num(3, 168, 290)) +
      /* 4: the RCD switches off */
      stage(4, during(`<rect x="114" y="68" width="52" height="46" rx="4" fill="${K.rose}"/>` + text(140, 96, 'off', { size: 12, weight: 700, anchor: 'middle', fill: K.hot }), { at: 0.3, len: 0.7 }) +
        text(58, 144, 'ΔI ≫ 30 mA:\nthe RCD trips\nin under 0.2 s', { ...lab, fill: K.vel }) + num(4, 90, 214)) +
      /* example numbers */
      text(20, 432, 'House rod 100 Ω + supply earth 10 Ω:', { size: 10.5, weight: 600 }) +
      text(20, 450, 'I(f) ≈ 220 V ÷ 110 Ω = 2 A.', { size: 10.5, weight: 700, fill: CUR }) +
      text(20, 470, '2 A is too small to trip a 16 A breaker quickly,', { size: 10.5 }) +
      text(20, 486, 'but it is far above 30 mA, so the RCD trips.', { size: 10.5, fill: K.vel }) +
      text(20, 502, 'No CPC: the case stays at 220 V until it is touched.', { size: 10.5, fill: K.hot });
    return frame({ h: 520, label: 'Process diagram: where an earth fault current goes in a house with its own earth rod, in four stages', body });
  }
};
