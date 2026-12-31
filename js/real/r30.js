/* In real life 30: the residual current rule in an RCD (thiết bị chống dòng rò): the line and neutral conductors both pass
   through a toroidal iron core. In normal use their currents are equal and opposite, so their magnetic fields cancel.
   When some current leaks to earth, the difference ΔI = I_L − I_N makes a changing flux in the core, which induces a
   current in a sense coil, and the trip relay opens both contacts. Four stages, and what it means in the home. */
import { K, frame, text, name, zoneBox, pipe, stage, num, glow, lawTag, march, mover, mark, during } from './rkit.js';

/* kit.js colours: electric current, field lines; wires are objects in their insulation colours, lettered L, N */
const CUR = '#c0631b', FIELD = '#4c5fd5', BROWN = '#8b5a2b', BLUE = '#2f6db3', COPPER = '#c77d3b', CORE = '#8e979e';
const yL = 110, yN = 150;
const head = (x, y, dir) => `<path transform="translate(${x} ${y}) rotate(${dir === 'left' ? 180 : dir === 'down' ? 90 : 0})" d="M7 0 L-5 -5.5 L-5 5.5 Z" fill="${CUR}"/>`;
/* a two-pole contact on a wire at x: closed (still) and, in stage 4, open */
const contact = (x, y, c, open) => open
  ? `<rect x="${x - 2}" y="${y - 4}" width="30" height="8" fill="${K.paper}"/><circle cx="${x}" cy="${y}" r="2.6" fill="${c}"/><circle cx="${x + 26}" cy="${y}" r="2.6" fill="${c}"/><path d="M${x} ${y} L${x + 22} ${y - 13}" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`
  : `<circle cx="${x}" cy="${y}" r="2.6" fill="${c}"/><circle cx="${x + 26}" cy="${y}" r="2.6" fill="${c}"/><path d="M${x} ${y} L${x + 26} ${y - 1}" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
const earthSym = (x, y) => `<path d="M${x} ${y - 10} V${y} M${x - 11} ${y} H${x + 11} M${x - 7} ${y + 4} H${x + 7} M${x - 3} ${y + 8} H${x + 3}" stroke="${K.axis}" stroke-width="1.8" stroke-linecap="round"/>`;

export default {
  id: 'r30', rule: 'rcd-rule', zone: 'home',
  title: 'How an RCD cuts the power when current leaks to earth', vi: 'Thiết bị chống dòng rò ngắt điện khi có dòng điện rò xuống đất như thế nào',
  intro: 'A residual current device (RCD) compares the current going out along the line conductor with the current coming back along the neutral, and switches off if they differ by more than its rating, often 30 mA.',
  formula: 'ΔI = I_L − I_N', cycle: false,
  stages: [
    { name: 'Balanced currents', vi: 'dòng điện cân bằng', text: 'Both the line and the neutral conductor are passed through a ring-shaped iron core. In normal use the current out equals the current back, so their magnetic fields cancel and there is no flux in the core.' },
    { name: 'A leak to earth', vi: 'dòng điện rò xuống đất', text: 'When insulation fails, or a person touches a live part, some of the current leaks to earth and does not come back along the neutral.' },
    { name: 'Residual current', vi: 'dòng điện dư', law: true, text: 'Now I_L and I_N differ by the residual current ΔI = I_L − I_N. This a.c. difference sets up a changing magnetic flux in the core, which induces a current in a small sense coil wound on it.' },
    { name: 'Tripping', vi: 'cắt mạch', text: 'The current from the sense coil works a trip relay, which opens the line and neutral contacts together, usually within a few tens of milliseconds.' }
  ],
  whole: 'An RCD does not measure how big the current is, only whether every bit of it comes back: so it protects people from earth-leakage shocks, but a breaker is still needed for overloads and short circuits.',
  good: [
    { h: 'Fewer serious shocks.', t: 'An RCD with a tripping current of not more than 30 mA rapidly switches the supply off when it detects a common type of fault, which reduces the likelihood of injury from an electric shock.',
      src: { title: 'Health and Safety Executive (HSE): Work using electrically powered equipment', url: 'https://www.hse.gov.uk/electricity/electricequip.htm' } },
    { h: 'The answer for a house with its own earth rod.', t: 'In a TT system the earth-fault current is usually too small to operate fuses or circuit breakers, so a residual current device is essential; it can still operate in about 30 ms.',
      src: { title: 'Electrical Installation Guide: TT system, principle', url: 'https://www.electrical-installation.org/enwiki/TT_system_-_Principle' } },
    { h: 'Required where ordinary people plug things in.', t: 'IEC 60364 asks for 30 mA RCDs on socket circuits up to 32 A used by ordinary people, on outdoor equipment and on lighting circuits in homes.',
      src: { title: 'Electrical Installation Guide: Additional protection, high sensitivity RCDs', url: 'https://www.electrical-installation.org/enwiki/Additional_protection:_High_sensitivity_RCDs' } }
  ],
  bad: [
    { h: 'Not a full guarantee.', t: 'An RCD detects some, but not all, faults, and a shock can still cause very serious injury; it is a second line of defence, not a reason to skip good wiring and earthing.',
      src: { title: 'Health and Safety Executive (HSE): Work using electrically powered equipment', url: 'https://www.hse.gov.uk/electricity/electricequip.htm' } },
    { h: 'Untested or bypassed.', t: 'The mechanism can stick, so the test button should be used regularly; an RCD that trips is telling you about a fault and must never be bypassed.',
      src: { title: 'Health and Safety Executive (HSE): Work using electrically powered equipment', url: 'https://www.hse.gov.uk/electricity/electricequip.htm' } },
    { h: 'Too many circuits on one RCD.', t: 'Small leakage currents from many appliances add up and can trip a shared RCD for no clear reason, so designers limit how many socket outlets one RCD protects (about ten is suggested).',
      src: { title: 'Electrical Installation Guide: Additional protection, high sensitivity RCDs', url: 'https://www.electrical-installation.org/enwiki/Additional_protection:_High_sensitivity_RCDs' } }
  ],
  para: 'The diagram shows how a residual current device (RCD) protects people from an electric shock. [[Overall, there are four stages,]] [[and]] the device works by comparing two currents. [[First,]] the line and neutral conductors {{are passed}} through an iron ring, [[and]] in normal use the two currents are equal, so their fields cancel. [[Next,]] if insulation fails, a small current {{is leaked}} to earth. [[As a result,]] the two currents are no longer equal, [[and]] a changing magnetic flux {{is produced}} in the ring, [[so]] a current {{is induced}} in a sense coil. [[Finally,]] a relay {{is operated}} by this current, [[and]] both contacts {{are opened}} within a few hundredths of a second.',
  words: ['toroidal-core', 'sense-coil', 'trip-relay', 'test-button'],
  svg() {
    const lab = { size: 10.5, weight: 600, lh: 12.5 };
    const ring = 'M120 74 A14 56 0 0 0 120 186', ringFront = 'M120 74 A14 56 0 0 1 120 186';
    const body =
      zoneBox(8, 36, 344, 318, K.grey, 'Inside an RCD (cut through)', K.muted, 0.5) +
      zoneBox(8, 386, 344, 104, K.white, 'In the home', K.muted, 0.9) +
      /* the back of the core, the two conductors, the front of the core */
      `<path d="${ring}" fill="none" stroke="${CORE}" stroke-width="9"/>` +
      text(22, yL + 4, 'L', { size: 11, weight: 700, anchor: 'middle' }) + text(22, yN + 4, 'N', { size: 11, weight: 700, anchor: 'middle' }) +
      pipe(`M32 ${yL} H200 M226 ${yL} H262`, BROWN, 3.2) + pipe(`M32 ${yN} H200 M226 ${yN} H262`, BLUE, 3.2) +
      `<path d="${ringFront}" fill="none" stroke="${CORE}" stroke-width="9"/>` +
      text(64, 66, 'toroidal core', { size: 10, weight: 700, anchor: 'middle' }) +
      /* the sense coil on the bottom of the core, and its leads to the relay */
      [0, 1, 2, 3].map(k => `<ellipse cx="${112 + k * 5}" cy="${178 + k * 0.5}" rx="3" ry="8" fill="none" stroke="${COPPER}" stroke-width="2"/>`).join('') +
      pipe('M114 188 V236 M126 188 V236', COPPER, 1.6) +
      text(138, 200, 'sense coil', { size: 10, weight: 700, fill: K.matter }) +
      /* the load: an appliance with a metal case */
      `<rect x="262" y="94" width="72" height="72" rx="8" fill="#fff" stroke="${K.axis}" stroke-width="1.6"/>` + name(298, 126, 'kettle', 'metal case') +
      /* the trip relay and its link to the contacts */
      `<rect x="96" y="236" width="80" height="32" rx="6" fill="#fff" stroke="${K.axis}" stroke-width="1.5"/>` + text(136, 256, 'trip relay', { size: 10.5, weight: 700, anchor: 'middle' }) +
      `<path d="M176 252 H213 V${yN + 6} M213 ${yN - 6} V${yL + 4}" fill="none" stroke="${K.axis}" stroke-width="1.4" stroke-dasharray="4 3"/>` +
      /* the test button */
      `<rect x="34" y="236" width="40" height="24" rx="5" fill="#fff" stroke="${K.axis}" stroke-width="1.5"/>` + text(54, 252, 'T', { size: 12, weight: 700, anchor: 'middle' }) +
      text(54, 276, 'test button', { size: 10, weight: 600, anchor: 'middle', fill: K.muted }) +
      /* 1: equal currents out and back */
      stage(1, pipe(`M150 ${yL} H182`, CUR, 2.2) + head(186, yL, 'right') + pipe(`M188 ${yN} H156`, CUR, 2.2) + head(152, yN, 'left') +
        text(168, yL - 8, 'I(L)', { size: 10.5, weight: 700, fill: CUR, anchor: 'middle' }) + text(168, yN + 18, 'I(N)', { size: 10.5, weight: 700, fill: CUR, anchor: 'middle' }) +
        mover(`M32 ${yL} H262`, mark(CUR, 3), { k: 3, dur: 1.2, gap: 0.2 }) + mover(`M262 ${yN} H32`, mark(CUR, 3), { k: 3, dur: 1.2, gap: 0.2 }) +
        text(146, 62, 'normal: I(L) = I(N),\nso the fields cancel', lab) + num(1, 60, 130)) +
      /* 2: a leak from the case to earth */
      stage(2, `<path d="M266 114 l6 7 l-7 3 l8 9" fill="none" stroke="${CUR}" stroke-width="2"/>` +
        pipe('M300 166 V204', K.axis, 1.6) + earthSym(300, 214) + pipe('M312 170 V194', CUR, 2.2) + head(312, 198, 'down') +
        mover('M300 166 V206', mark(CUR, 3), { k: 2, dur: 1, gap: 0.3 }) +
        text(236, 246, 'a fault: current\nleaks to earth', { ...lab, fill: CUR }) + num(2, 334, 196)) +
      /* the contacts: closed (drawn once, outside the stages) */
      contact(200, yL, BROWN, false) + contact(200, yN, BLUE, false) +
      /* 3: the residual current makes a changing flux, which induces a current in the sense coil */
      stage(3, glow(120, 130, 40, 72) + march('M120 74 A14 56 0 1 0 120 186 A14 56 0 1 0 120 74', FIELD, '5 3', 1.8, { speed: 20 }) +
        mover('M114 190 V234', mark(CUR, 2.6), { k: 2, dur: 0.8, gap: 0.3 }) +
        text(16, 300, 'ΔI ≠ 0: a changing flux\nin the core induces a\ncurrent in the sense coil', { ...lab, fill: FIELD }) +
        lawTag(16, 330, 'ΔI = I(L) − I(N)') + num(3, 84, 196, true)) +
      /* 4: the relay opens both contacts */
      stage(4, during(contact(200, yL, BROWN, true) + contact(200, yN, BLUE, true), { at: 0.3, len: 0.7 }) +
        march(`M176 252 H213 V${yL + 4}`, 'axis', '4 3', 1.8, { speed: 14 }) +
        text(186, 296, 'the relay opens L and N\nin tens of milliseconds', lab) + num(4, 236, 220)) +
      /* in the home */
      text(20, 408, '30 mA RCDs (or RCBOs) on socket circuits,\nlighting and the bathroom.', { size: 10.5, lh: 13 }) +
      text(20, 442, 'Press T regularly: the power should go off.', { size: 10.5, lh: 13 }) +
      text(20, 462, 'A person between L and N is just a load: the\ncurrents still balance, so the RCD cannot see it.', { size: 10.5, lh: 13, fill: K.hot });
    return frame({ h: 500, label: 'Process diagram: how an RCD switches off when current leaks to earth, in four stages', body });
  }
};
