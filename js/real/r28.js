/* In real life 28: Faraday's law in an induction hob (bếp từ): an alternating current in a flat coil under the glass makes
   a changing magnetic field; the changing flux through the base of an iron or steel pan induces eddy currents in it, and
   they heat the pan, which heats the food. Four stages, and a magnet test for cookware. */
import { K, frame, text, zoneBox, arrow, pipe, wavy, stage, num, glow, lawTag, box, march, mover, mark } from './rkit.js';

/* kit.js colours: electric current, field lines */
const CUR = '#c0631b', FIELD = '#4c5fd5';
const dotIn = (x, y) => `<circle cx="${x}" cy="${y}" r="6" fill="#fff" stroke="${CUR}" stroke-width="1.6"/><path d="M${x - 3.4} ${y - 3.4}L${x + 3.4} ${y + 3.4}M${x - 3.4} ${y + 3.4}L${x + 3.4} ${y - 3.4}" stroke="${CUR}" stroke-width="1.5"/>`;
const dotOut = (x, y) => `<circle cx="${x}" cy="${y}" r="6" fill="#fff" stroke="${CUR}" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="2" fill="${CUR}"/>`;
const chead = (x, y, dir) => `<path transform="translate(${x} ${y}) rotate(${dir === 'left' ? 180 : 0})" d="M5 0 L-4 -4 L-4 4 Z" fill="${CUR}"/>`;
/* a small pan seen from the side, with a magnet on its base */
const smallPan = (x, y, fill, sticks) => `<path d="M${x} ${y} h56 v-26 h-56 z" fill="${fill}" stroke="${K.axis}" stroke-width="1.5"/>` +
  `<path d="M${x + 56} ${y - 20} h22" stroke="${K.axis}" stroke-width="4" stroke-linecap="round"/>` +
  `<rect x="${x + 18}" y="${sticks ? y : y + 10}" width="20" height="10" rx="2" fill="#f3b9d6" stroke="${K.axis}" stroke-width="1"/>` +
  `<rect x="${x + 28}" y="${sticks ? y : y + 10}" width="10" height="10" rx="0" fill="#cfe6f0" stroke="${K.axis}" stroke-width="1"/>`;

export default {
  id: 'r28', rule: 'faraday-law', zone: 'magnetism',
  title: 'How an induction hob heats a pan', vi: 'Bếp từ làm nóng nồi như thế nào',
  intro: 'An induction hob heats the pan itself: a changing magnetic field from a coil under the glass induces currents in the pan\u2019s iron base, and these currents heat it.',
  formula: 'e = −N ΔΦ ÷ Δt', cycle: false,
  stages: [
    { name: 'Alternating current', vi: 'dòng điện xoay chiều', text: 'When the hob is switched on, its electronics send a rapidly alternating current through a flat copper coil under the glass top.' },
    { name: 'A changing field', vi: 'từ trường biến thiên', text: 'The alternating current makes a magnetic field that keeps changing in size and direction. The field passes through the glass into the base of the pan.' },
    { name: 'Inducing currents', vi: 'cảm ứng dòng điện', law: true, text: 'The magnetic flux Φ through the pan\u2019s base changes all the time, so by Faraday\u2019s law an emf e = −N ΔΦ ÷ Δt is induced in the metal, and currents flow round in loops inside it (eddy currents, dòng điện Foucault).' },
    { name: 'Heating the food', vi: 'đun nóng thức ăn', text: 'The metal resists these currents, so they heat the base (Q = I²Rt), and the heat passes into the food. The glass is not heated by the field; it is warmed only by the hot pan.' }
  ],
  whole: 'Only a changing flux induces a current: a steady magnetic field would leave the pan cold. That is why the hob needs alternating current, and why it heats only pans that the field can work on.',
  good: [
    { h: 'Little energy wasted.', t: 'Because the heat is made in the pan itself, an induction hob is up to three times more efficient than a gas stove and up to 10% more efficient than a smooth-top electric one.',
      src: { title: 'U.S. Department of Energy: Making the switch to induction stoves or cooktops', url: 'https://www.energy.gov/articles/making-switch-induction-stoves-or-cooktops' } },
    { h: 'Safer to touch.', t: 'Heating stops when the pan is lifted off, the surface does not get as hot as other cooktops, and most models switch off when no pan is detected, so there is less risk of burns.',
      src: { title: 'U.S. Department of Energy: Making the switch to induction stoves or cooktops', url: 'https://www.energy.gov/articles/making-switch-induction-stoves-or-cooktops' } },
    { h: 'Cleaner air at home.', t: 'Nothing is burnt, so an induction hob gives off none of the indoor air pollutants of a gas stove, such as nitrogen oxides and carbon monoxide.',
      src: { title: 'U.S. Department of Energy: Making the switch to induction stoves or cooktops', url: 'https://www.energy.gov/articles/making-switch-induction-stoves-or-cooktops' } }
  ],
  bad: [
    { h: 'The wrong pan stays cold.', t: 'Induction hobs work only with pans made of magnetic materials; they do not heat aluminium pans directly. A quick test: a flat-bottomed pan that a magnet sticks to will work.',
      src: { title: 'PBS NOVA: How do induction stoves work?', url: 'https://www.pbs.org/wgbh/nova/article/how-induction-stoves-work/' } },
    { h: 'Pacemakers keep their distance.', t: 'The hob\u2019s strong electromagnetic field can stop a pacemaker sensing the heart properly, so a person with a pacemaker should keep at least 60 cm from the cooking zone.',
      src: { title: 'British Heart Foundation: Induction hobs and pacemakers', url: 'https://www.bhf.org.uk/informationsupport/heart-matters-magazine/medical/ask-the-experts/induction-hobs-and-pacemakers' } },
    { h: 'Hot glass after cooking.', t: 'The field does not heat the glass, but the hot pan does, so a zone can still be hot after cooking; hobs show a residual heat indicator for this, and warn of overheating if an empty pan is left on.',
      src: { title: 'Samsung Australia: Layout and features of the Samsung induction cooktop', url: 'https://www.samsung.com/au/support/home-appliances/layout-and-features-of-the-samsung-induction-cooktop' } }
  ],
  para: 'The diagram shows how an induction hob heats a pan of food. [[Overall, there are four main stages,]] and the heat is produced in the pan rather than in the hob. [[First,]] a rapidly alternating current {{is sent}} through a flat copper coil under the glass. [[As a result,]] a magnetic field {{is produced}} which constantly changes direction. [[Next,]] this changing field passes into the base of an iron or steel pan, [[where]] electric currents {{are induced}}. [[Finally,]] the base {{is heated}} by these currents, [[and]] the heat {{is passed}} on to the food, [[while]] the glass {{is warmed}} only by the pan.',
  words: ['induction-hob', 'cookware', 'residual-heat', 'pacemaker'],
  svg() {
    const lab = { size: 10.5, weight: 600, lh: 12 };
    const body =
      zoneBox(8, 36, 344, 300, K.grey, 'Inside an induction hob (cut through)', K.muted, 0.5) +
      zoneBox(8, 366, 344, 104, K.white, 'Which pans work? The magnet test', K.muted, 0.9) +
      /* the pan and the food in it */
      `<path d="M96 88 V160 H264 V88" fill="#fff" stroke="${K.axis}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<rect x="98" y="112" width="164" height="38" fill="${K.sand}" opacity=".8"/>` +
      text(180, 106, 'food', { size: 10.5, weight: 700, anchor: 'middle', fill: K.matter }) +
      `<path d="M264 100 H326" stroke="${K.axis}" stroke-width="7" stroke-linecap="round"/>` +
      text(296, 90, 'iron or steel pan', { size: 10, weight: 700, anchor: 'middle' }) +
      /* the glass top */
      `<rect x="24" y="170" width="312" height="12" rx="2" fill="${K.sea}" stroke="${K.axis}" stroke-width="1.2"/>` +
      text(30, 198, 'glass top', { size: 10, weight: 700, fill: K.cold }) +
      /* 1: the electronics and the coil */
      stage(1, box(132, 268, 96, 34, { r: 8 }) + text(180, 284, 'electronics', { size: 10, weight: 700, anchor: 'middle' }) +
        text(180, 296, 'fast AC', { size: 10, fill: K.muted, anchor: 'middle' }) +
        pipe('M132 285 H104 V214 M228 285 H256 V214', 'axis', 2) +
        /* the alternating current: back and forth in the leads */
        mover('M132 285 H104 V222 H104 V285 H132', mark(CUR, 3), { dur: 1.4, k: 2, gap: 0.2 }) + mover('M228 285 H256 V222 H256 V285 H228', mark(CUR, 3), { dur: 1.4, k: 2, gap: 0.2 }) +
        `<rect x="104" y="204" width="152" height="20" rx="4" fill="#efe0c8" stroke="${K.matter}" stroke-width="1.2"/>` +
        [116, 136, 156].map(x => dotOut(x, 214)).join('') + [204, 224, 244].map(x => dotIn(x, 214)).join('') +
        text(268, 218, 'copper coil', { size: 10, weight: 700, fill: K.matter }) +
        text(30, 312, 'I changes direction\nmany times a second', { ...lab, fill: CUR }) + num(1, 132, 268)) +
      /* 2: the changing magnetic field, up through the middle and back down round the outside */
      stage(2, march('M180 226 C180 136 52 136 52 196 C52 238 160 240 180 226', FIELD, '5 3', 1.6, { speed: 22 }) +
        march('M180 226 C180 136 308 136 308 196 C308 238 200 240 180 226', FIELD, '5 3', 1.6, { speed: 22 }) +
        `<path d="M180 196 v-16" stroke="${FIELD}" stroke-width="2"/><path d="M180 174 l-4.5 8 h9 z M180 232 l-4.5 -8 h9 z" fill="${FIELD}"/>` +
        text(312, 248, 'B keeps\nchanging\ndirection', { ...lab, fill: FIELD, anchor: 'end' }) + num(2, 36, 226)) +
      /* 3: eddy currents in the pan's base */
      stage(3, glow(180, 160, 92, 22) +
        `<rect x="94" y="154" width="172" height="12" rx="2" fill="${K.axis}"/>` +
        `<ellipse cx="180" cy="160" rx="66" ry="3.6" fill="none" stroke="${CUR}" stroke-width="2"/>` + chead(146, 156.4, 'left') + chead(214, 163.6, 'right') +
        `<ellipse cx="180" cy="160" rx="32" ry="2.2" fill="none" stroke="${CUR}" stroke-width="1.6"/>` +
        /* eddy currents going round in the base */
        mover('M114 160 a66 3.6 0 1 0 132 0 a66 3.6 0 1 0 -132 0', mark(CUR, 3), { k: 3, dur: 1.5, gap: 0.05 }) +
        lawTag(236, 44, 'e = −N ΔΦ ÷ Δt') + text(16, 146, 'eddy currents\nin the base', { ...lab, fill: CUR }) + num(3, 280, 160, true)) +
      /* 4: the base heats the food */
      stage(4, wavy(130, 150, 34, 'up', 'hot') + wavy(180, 150, 34, 'up', 'hot') + wavy(230, 150, 34, 'up', 'hot') +
        text(180, 76, 'heat: Q = I²Rt in the base', { ...lab, fill: K.hot, anchor: 'middle' }) + num(4, 80, 76)) +
      /* the magnet test */
      smallPan(26, 418, K.grey, true) + text(26, 444, 'iron, steel:', { size: 10.5, weight: 700 }) + text(26, 458, 'the magnet sticks, it heats', { size: 10.5, fill: K.vel }) +
      smallPan(196, 408, '#e8e8e8', false) + text(196, 444, 'aluminium, glass:', { size: 10.5, weight: 700 }) + text(196, 458, 'the magnet falls, no heat', { size: 10.5, fill: K.hot });
    return frame({ h: 480, label: 'Process diagram: how an induction hob heats a pan, in four stages, with a magnet test for which pans work', body });
  }
};
