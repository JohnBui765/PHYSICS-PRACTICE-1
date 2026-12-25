/* In real life 16: the molecular kinetic model of a gas when a bicycle tyre is pumped up (four stages). */
import { K, frame, text, name, zoneBox, arrow, pipe, stage, num, glow, lawTag, flow, mover, mark, spin } from './rkit.js';

const mol = (x, y) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${K.matter}"/>`;

export default {
  id: 'r16', rule: 'gas-kinetic-model-rule', zone: 'gas',
  title: 'How a pump makes a bicycle tyre firm', vi: 'Bơm làm lốp xe đạp căng lên như thế nào',
  intro: 'Each stroke of a floor pump pushes more air molecules into the tyre, and their hits on the tyre wall make it firm.',
  formula: 'p = ⅓ μ m v²', cycle: false,
  stages: [
    { name: 'Pump stroke', vi: 'nhấn bơm', text: 'The handle is pushed down. The air in the pump is squeezed until its pressure is higher than the pressure in the tyre.' },
    { name: 'Air through the valve', vi: 'khí qua van', text: 'The squeezed air is pushed along the hose and through the valve into the inner tube. The valve stops it coming back out.' },
    { name: 'More hits on the wall', vi: 'va chạm nhiều hơn vào thành lốp', law: true, text: 'Now there are more molecules in the same space (μ is bigger). They move randomly and keep hitting the inside of the tyre, so there are more hits on each square centimetre every second, and the pressure rises: p = ⅓ μ m v².' },
    { name: 'Firm tyre', vi: 'lốp căng', text: 'After many strokes the pressure is high enough to carry the rider. The gauge on the pump shows when it reaches the pressure printed on the tyre.' }
  ],
  whole: 'At the same temperature the molecules keep the same speeds, so the only way to raise the pressure is to put more of them in.',
  good: [
    { h: 'Air carries the bike.', t: 'Only with enough pressure can a tyre carry the bike and rider; higher pressure also lowers rolling resistance and makes punctures less likely.',
      src: { title: 'Schwalbe: Tire pressure', url: 'https://www.schwalbe.com/en/technology-faq/tire-pressure/' } },
    { h: 'Measured, not guessed.', t: 'A tyre already feels hard to the thumb at about 2 bar, so makers say to use a pressure gauge and to stay within the range printed on the sidewall.',
      src: { title: 'Schwalbe: Tire pressure', url: 'https://www.schwalbe.com/en/technology-faq/tire-pressure/' } },
    { h: 'The right pressure for the rider.', t: 'Cyclists choose the lowest pressure at which the tyre stays stable and resists pinch flats, which gives comfort and grip; a heavier load needs more pressure.',
      src: { title: 'Cycling UK: What\u2019s the best cycle tyre pressure?', url: 'https://www.cyclinguk.org/cycle/tyre-pressure' } }
  ],
  bad: [
    { h: 'Too few molecules.', t: 'A tyre that is kept too soft wears out early, and its sidewalls often crack.',
      src: { title: 'Schwalbe: Tire pressure', url: 'https://www.schwalbe.com/en/technology-faq/tire-pressure/' } },
    { h: 'Too many molecules.', t: 'A tyre pumped too hard absorbs bumps badly and bounces over them instead, which makes the ride harsh.',
      src: { title: 'Cycling UK: What\u2019s the best cycle tyre pressure?', url: 'https://www.cyclinguk.org/cycle/tyre-pressure' } },
    { h: 'Never checked.', t: 'Even good inner tubes let air molecules escape all the time: losing about 1 bar a month is normal, and it happens faster at high pressure, so tyres need checking at least once a month.',
      src: { title: 'Schwalbe: Inflation pressure', url: 'https://www.schwalbe.com/en/technology-faq/inflation-pressure/' } }
  ],
  para: 'The diagram shows how a bicycle tyre {{is pumped}} up. [[Overall, there are four stages,]] [[from]] the first push on the pump [[to]] a firm tyre. [[First,]] the handle of the pump {{is pushed}} down, [[so]] the air inside {{is squeezed}}. [[Next,]] this air {{is forced}} along the hose and through the valve into the tyre. [[As a result,]] there are more air molecules in the tyre, and they hit its wall more often, which raises the pressure. [[Finally,]] after many strokes, the tyre becomes firm, and the pressure {{is checked}} on the gauge.',
  words: ['tyre', 'inner-tube', 'valve', 'inflate', 'pinch-flat'],
  svg() {
    const cx = 236, cy = 190;
    const spokes = [0, 30, 60, 90, 120, 150].map(a => `<line transform="rotate(${a} ${cx} ${cy})" x1="${cx - 80}" y1="${cy}" x2="${cx + 80}" y2="${cy}" stroke="${K.greyLine}" stroke-width="1.2"/>`).join('');
    const inside = [[262, 404], [284, 396], [306, 410], [326, 400], [270, 430], [296, 432], [318, 440], [280, 458], [306, 462], [262, 452], [334, 424]];
    const body =
      zoneBox(4, 34, 352, 458, K.leaf, '', K.vel, 0.3) +
      /* the wheel */
      spokes + `<circle cx="${cx}" cy="${cy}" r="82" fill="none" stroke="${K.axis}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="6" fill="${K.axis}"/>` +
      `<circle cx="${cx}" cy="${cy}" r="95" fill="none" stroke="${K.ink}" stroke-width="15"/>` +
      /* the pump */
      `<rect x="36" y="150" width="34" height="230" rx="5" fill="${K.white}" stroke="${K.axis}" stroke-width="1.5"/><rect x="22" y="380" width="62" height="8" rx="3" fill="${K.axis}"/>` +
      name(53, 412, 'floor pump') +
      stage(1, `<line x1="53" y1="118" x2="53" y2="186" stroke="${K.axis}" stroke-width="4"/><rect x="28" y="112" width="50" height="9" rx="4" fill="${K.ink}"/>` +
        `<rect x="38" y="186" width="30" height="8" rx="2" fill="${K.axis}"/>` +
        arrow('M53 70 V104', 'force') + mover('M53 70 V100', mark('force'), { k: 2, dur: 0.9 }) + text(62, 90, 'F', { size: 11.5, weight: 700, fill: K.force }) +
        [[46, 220], [60, 236], [48, 262], [62, 284], [46, 306], [58, 330]].map(([x, y]) => mol(x, y)).join('') +
        arrow('M53 210 V250', 'matter') + mover('M53 214 V368', mark('matter'), { k: 3, dur: 1, gap: 0.3, ease: 'in' }) + text(53, 426, 'handle pushed down', { size: 10, fill: K.muted, anchor: 'middle' }) + num(1, 22, 86)) +
      stage(2, pipe('M70 372 H200 Q236 372 236 336 V302', 'axis', 5) + flow('M70 372 H200 Q236 372 236 336 V302', 'axis', { w: 5 }) +
        mover('M70 372 H200 Q236 372 236 336 V290', mark('matter'), { k: 3, dur: 1.1, gap: 0.3 }) + `<rect x="231" y="276" width="10" height="26" rx="2" fill="${K.white}" stroke="${K.ink}" stroke-width="1.5"/>` +
        arrow('M110 360 H170', 'matter') + text(140, 392, 'air in', { size: 10.5, weight: 700, fill: K.matter, anchor: 'middle' }) +
        text(226, 316, 'valve: air in,\nnot out', { size: 10.5, weight: 700, anchor: 'end', lh: 12 }) + num(2, 256, 316)) +
      stage(3, glow(296, 428, 72, 66) +
        `<circle cx="304" cy="258" r="11" fill="none" stroke="${K.ink}" stroke-width="1.5"/><line x1="296" y1="268" x2="276" y2="366" stroke="${K.muted}" stroke-width="1" stroke-dasharray="3 3"/>` +
        `<clipPath id="{u}-zc"><circle cx="296" cy="428" r="58"/></clipPath><circle cx="296" cy="428" r="58" fill="${K.white}"/>` +
        `<g clip-path="url(#{u}-zc)"><rect x="236" y="368" width="120" height="20" fill="${K.ink}"/>` + inside.map(([x, y]) => mol(x, y)).join('') + '</g>' +
        `<circle cx="296" cy="428" r="58" fill="none" stroke="${K.ink}" stroke-width="2"/>` +
        arrow('M284 396 l-2 -6', 'vel', { w: 2 }) + arrow('M306 410 l2 -18', 'vel', { w: 2 }) + arrow('M326 400 l4 -10', 'vel', { w: 2 }) + arrow('M262 404 l-4 -14', 'vel', { w: 2 }) +
        arrow('M270 430 l-14 6', 'vel', { w: 2 }) + arrow('M318 440 l14 8', 'vel', { w: 2 }) +
        /* molecules fly up and hit the wall, again and again */
        [['M284 410 L280 390', 0], ['M306 424 L308 390', 0.25], ['M326 414 L330 390', 0.5], ['M262 418 L258 390', 0.75]].map(([d, at]) => mover(d, mark('vel', 3), { at, dur: 0.5, k: 2, gap: 0.45 })).join('') +
        text(296, 382, 'tyre wall', { size: 10, weight: 700, fill: K.white, anchor: 'middle' }) +
        text(228, 412, 'more molecules (μ ↑)', { size: 10.5, weight: 700, fill: K.matter, anchor: 'end' }) +
        text(228, 426, 'more hits on the wall', { size: 10.5, weight: 700, fill: K.vel, anchor: 'end' }) +
        text(228, 440, 'every second, so p ↑', { size: 10.5, weight: 700, fill: K.vel, anchor: 'end' }) +
        lawTag(120, 452, 'p = ⅓ μ m v²') + num(3, 246, 372, true)) +
      stage(4, `<circle cx="104" cy="340" r="13" fill="${K.white}" stroke="${K.axis}" stroke-width="1.5"/>` + spin(`<line x1="104" y1="340" x2="113" y2="332" stroke="${K.hot}" stroke-width="2"/>`, 104, 340, { from: -110, len: 1.4 }) +
        text(122, 344, 'gauge', { size: 10.5, weight: 700 }) +
        name(cx, 62, 'firm tyre', 'pressure reaches the target') + num(4, 330, 70));
    return frame({ h: 500, label: 'Process diagram: how a floor pump makes a bicycle tyre firm, in four stages', body });
  }
};
