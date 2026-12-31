/* In real life 31: the breaker rule in a miniature circuit breaker (aptomat): the current passes through a solenoid, a
   bimetallic strip and a pair of contacts. A long overload heats the strip until it bends and releases the latch
   (thermal trip); a short circuit makes the solenoid pull its plunger at once (magnetic trip); the contacts open and
   the arc is split up and cooled in the arc chute. The breaker is chosen so that I_b ≤ I_n ≤ I_z. Four stages. */
import { K, frame, text, zoneBox, pipe, wavy, stage, num, glow, lawTag, mover, mark, during } from './rkit.js';

const CUR = '#c0631b', COPPER = '#c77d3b', STEEL = '#9aa3ab', BRASS = '#d8b46a';
/* the moving contact's arm, closed (on the fixed contact) or open */
const arm = open => `<path d="M190 300 L${open ? 206 : 224} ${open ? 262 : 252}" stroke="${K.axis}" stroke-width="5" stroke-linecap="round"/>` +
  `<circle cx="${open ? 206 : 224}" cy="${open ? 262 : 252}" r="4.5" fill="${COPPER}" stroke="${K.axis}" stroke-width="1"/><circle cx="190" cy="300" r="3.5" fill="${K.axis}"/>`;
/* the bimetallic strip: brass and steel side by side, fixed at the top; bent to the right when hot */
const strip = bent => bent
  ? `<path d="M157 100 Q158 130 170 150" fill="none" stroke="${BRASS}" stroke-width="3.4"/><path d="M161 100 Q162 128 174 148" fill="none" stroke="${STEEL}" stroke-width="3.4"/>`
  : `<path d="M157 100 V150" stroke="${BRASS}" stroke-width="3.4"/><path d="M161 100 V150" stroke="${STEEL}" stroke-width="3.4"/>`;
const plunger = dy => `<rect x="95" y="${88 + dy}" width="10" height="${58}" rx="2" fill="${STEEL}" stroke="${K.axis}" stroke-width="1"/>`;

export default {
  id: 'r31', rule: 'breaker-rule', zone: 'home',
  title: 'How a miniature circuit breaker trips', vi: 'Aptomat (cầu dao tự động) ngắt mạch như thế nào',
  intro: 'A miniature circuit breaker (MCB) has two ways to switch a circuit off: a slow thermal trip for overloads and a fast magnetic trip for short circuits.',
  formula: 'I_b ≤ I_n ≤ I_z', cycle: false,
  stages: [
    { name: 'Normal current', vi: 'dòng điện bình thường', text: 'The current flows in through a small coil, along a bimetallic strip and across a pair of closed contacts to the circuit. Nothing moves.' },
    { name: 'Overload', vi: 'quá tải', law: true, text: 'If the current I_b stays above the rating I_n, the strip is heated by it (I²R) and bends until it releases the latch. Because the breaker was chosen so that I_b ≤ I_n ≤ I_z, it trips before the cable, rated I_z, can overheat.' },
    { name: 'Short circuit', vi: 'ngắn mạch', text: 'A short circuit makes the current many times the rating. Its magnetic field pulls the plunger into the coil at once, and the latch is knocked open within milliseconds.' },
    { name: 'Breaking the arc', vi: 'dập hồ quang', text: 'A spring snaps the contacts apart. The arc that forms between them is driven into the arc chute, where it is split into short arcs, cooled and put out.' }
  ],
  whole: 'The breaker protects the cable, not the appliance: its rating is matched to the cable it feeds, so a breaker should never be changed for a bigger one just to stop it tripping.',
  good: [
    { h: 'Slow where it should be.', t: 'Below the instantaneous trip current the trip unit has a delay, set to protect the conductors, so that brief surges such as a motor starting do not switch the circuit off.',
      src: { title: 'Schneider Electric: How does a thermal magnetic trip unit work?', url: 'https://www.se.com/us/en/faqs/FA90910' } },
    { h: 'Fast where it must be.', t: 'The magnetic trip responds within milliseconds; a Type B breaker, the one used in homes, trips magnetically at 3 to 5 times its rated current.',
      src: { title: 'ABB: What you need to know about miniature circuit breaker trip curves', url: 'https://library.e.abb.com/public/b5acf03b2a1f42e3b08ed2fc27672c30/What%20you%20need%20to%20know%20about%20MCB%20trip%20curves.pdf' } },
    { h: 'Reset, not replaced.', t: 'Once the fault is cleared and the strip has cooled, the breaker can simply be switched back on, and the arc chute breaks the arc into smaller pieces so the contacts survive many trips.',
      src: { title: 'Ontario eCampus, PEG-3722 Electrotechnology: Circuit breaker operation', url: 'https://ecampusontario.pressbooks.pub/electrotechnology/?p=502' } }
  ],
  bad: [
    { h: 'Overloaded sockets start fires.', t: 'One of the most common causes of electrical fires is overloaded sockets, for example kettles, toasters and heaters on the same extension lead.',
      src: { title: 'London Fire Brigade: Cables, fuses and leads', url: 'https://london-fire.gov.uk/safety/the-home/electrical-items/cables-fuses-and-leads' } },
    { h: 'A bigger breaker, a hotter cable.', t: 'A breaker that trips at a higher current keeps the power on longer, but lets the cables and the loads get hotter, so a rating must never be raised above what the cable can carry.',
      src: { title: 'ABB: What you need to know about miniature circuit breaker trip curves', url: 'https://library.e.abb.com/public/b5acf03b2a1f42e3b08ed2fc27672c30/What%20you%20need%20to%20know%20about%20MCB%20trip%20curves.pdf' } },
    { h: 'The wrong type trips for nothing.', t: 'A Type B breaker may take the large starting current of a motor or transformer for a fault and trip; such loads need a Type C or D curve.',
      src: { title: 'ABB: What you need to know about miniature circuit breaker trip curves', url: 'https://library.e.abb.com/public/b5acf03b2a1f42e3b08ed2fc27672c30/What%20you%20need%20to%20know%20about%20MCB%20trip%20curves.pdf' } }
  ],
  para: 'The diagram shows how a miniature circuit breaker switches a circuit off. [[Overall,]] there are two ways for it to trip, [[and]] both end with the contacts being opened. [[First,]] in normal use, the current {{is carried}} through a coil, a bimetallic strip and a pair of contacts. [[If]] the circuit is overloaded for some time, the strip {{is heated}} and bends [[until]] the latch {{is released}}. [[In contrast,]] a short circuit causes a huge current, [[so]] a plunger {{is pulled}} into the coil within milliseconds. [[Finally,]] the contacts {{are forced}} apart by a spring, [[and]] the arc between them {{is split}} and cooled in the arc chute.',
  words: ['bimetallic-strip', 'latch', 'moving-contact', 'arc-chute'],
  svg() {
    const lab = { size: 10.5, weight: 600, lh: 12.5 };
    const plates = [204, 212, 220, 228, 236, 244].map(y => `<path d="M250 ${y} H298" stroke="${K.axis}" stroke-width="2.4"/>`).join('');
    const body =
      zoneBox(8, 36, 344, 330, K.grey, 'Inside an MCB (cut through)', K.muted, 0.5) +
      zoneBox(8, 396, 344, 96, K.white, 'Choosing a breaker', K.muted, 0.9) +
      `<rect x="30" y="52" width="300" height="296" rx="12" fill="#fff" stroke="${K.axis}" stroke-width="1.6"/>` +
      /* the toggle and its link to the latch */
      `<rect x="190" y="38" width="20" height="18" rx="4" fill="${K.ink}"/>` + text(216, 50, 'on', { size: 10, weight: 700, fill: K.vel }) +
      `<path d="M200 56 V162" stroke="${K.axis}" stroke-width="1.4" stroke-dasharray="4 3"/>` +
      /* the current path: in, the coil, the strip, the braid, the contacts, out */
      `<circle cx="44" cy="80" r="5" fill="${BRASS}" stroke="${K.axis}" stroke-width="1"/>` + text(40, 68, 'in', { size: 10, weight: 700 }) +
      pipe('M49 80 H100 V86', COPPER, 3) + pipe('M112 136 H158 V100', COPPER, 3) +
      `<path d="M160 150 C160 196 196 220 214 250" fill="none" stroke="${COPPER}" stroke-width="2.4" stroke-dasharray="3 2"/>` +
      pipe('M230 252 H306 V318', COPPER, 3) + `<circle cx="306" cy="324" r="5" fill="${BRASS}" stroke="${K.axis}" stroke-width="1"/>` +
      text(298, 340, 'out', { size: 10, weight: 700, anchor: 'end' }) +
      `<circle cx="232" cy="252" r="4.5" fill="${COPPER}" stroke="${K.axis}" stroke-width="1"/>` +
      /* the coil (solenoid) round its plunger */
      plunger(0) +
      [0, 1, 2, 3, 4, 5].map(k => `<ellipse cx="100" cy="${92 + k * 9}" rx="12" ry="3.4" fill="none" stroke="${COPPER}" stroke-width="2.2"/>`).join('') +
      text(122, 70, 'coil', { size: 10, weight: 700, fill: K.matter }) +
      /* the latch, with a tab that the strip pushes */
      `<path d="M86 162 H200 M172 162 V136" stroke="${K.ink}" stroke-width="3" stroke-linecap="round"/>` + text(88, 180, 'latch', { size: 10, weight: 700 }) +
      strip(false) + text(178, 112, 'bimetal', { size: 10, weight: 700, fill: K.matter }) +
      arm(false) + text(198, 320, 'moving contact', { size: 10, weight: 700 }) +
      plates + text(274, 196, 'arc chute', { size: 10, weight: 700, anchor: 'middle' }) +
      /* 1: normal current */
      stage(1, mover('M49 80 H100 V146 H158 V100 V150 C160 196 196 220 214 250 L232 252 H306 V318', mark(CUR, 3), { k: 4, dur: 1.6, gap: 0.12 }) +
        text(222, 76, 'normal current:\nthrough the coil,\nstrip and contacts', lab) + num(1, 54, 120)) +
      /* 2: overload: the strip heats and bends (the law's stage) */
      stage(2, glow(162, 126, 30, 36) + during(`<rect x="154" y="101" width="10" height="50" fill="#fff"/>${strip(true)}`, { at: 0.4, len: 0.6 }) +
        wavy(186, 150, 26, 'up', 'hot') +
        text(222, 120, 'overload: the strip\nheats (I²R) and\nbends in a while', { ...lab, fill: K.hot }) +
        lawTag(206, 162, 'I(b) ≤ I(n) ≤ I(z)') + num(2, 132, 104, true)) +
      /* 3: short circuit: the plunger is pulled down onto the latch */
      stage(3, during(`<rect x="94" y="86" width="12" height="62" fill="#fff"/>${plunger(14)}`, { at: 0.1, len: 0.9 }) +
        text(40, 202, 'short circuit: the\nplunger is pulled\ndown in milliseconds', { ...lab, fill: CUR }) + num(3, 56, 170)) +
      /* 4: the contacts open and the arc is split in the chute */
      stage(4, during(`<rect x="184" y="240" width="54" height="66" fill="#fff"/>${arm(true)}` +
          `<path d="M210 260 l6 -6 l3 4 l6 -8 l4 3 l6 -9" fill="none" stroke="${CUR}" stroke-width="2.2"/>`, { at: 0.2, len: 0.8 }) +
        mover('M222 252 C232 240 246 232 274 224', mark(CUR, 3), { k: 2, dur: 0.7, gap: 0.3 }) +
        text(40, 296, 'the contacts open;\nthe arc is split up\nin the arc chute', lab) + num(4, 270, 288)) +
      /* choosing a breaker */
      text(20, 418, 'Choose I(b) ≤ I(n) ≤ I(z): it protects the cable.', { size: 10.5, weight: 600 }) +
      text(20, 440, 'Homes use Type B: magnetic trip at 3 to 5 × I(n).', { size: 10.5 }) +
      text(20, 462, 'If it keeps tripping, find the fault or share the load:\nnever fit a bigger breaker.', { size: 10.5, lh: 13, fill: K.hot });
    return frame({ h: 500, label: 'Process diagram: how a miniature circuit breaker trips on overload and on short circuit, in four stages', body });
  }
};
