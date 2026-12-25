/* In real life 13: the first law of thermodynamics in an air conditioner (a cycle of four stages). */
import { K, frame, text, name, zoneBox, hatch, arrow, pipe, wavy, stage, num, glow, lawTag, box, coil, fan, mover, mark, spin } from './rkit.js';

export default {
  id: 'r13', rule: 'first-law-rule', zone: 'thermal',
  title: 'How an air conditioner cools a room', vi: 'Máy điều hoà làm mát căn phòng như thế nào',
  intro: 'A refrigerant flows round a closed loop, taking heat from the room and giving it out outside.',
  formula: 'ΔU = A + Q', cycle: true,
  stages: [
    { name: 'Evaporator', vi: 'dàn lạnh', text: 'The very cold refrigerant takes in heat from the room air, so the air leaving the unit is cooler (Q > 0 for the gas).' },
    { name: 'Compressor', vi: 'máy nén', law: true, text: 'The gas is squeezed. Work is done on it, so its internal energy and temperature rise: ΔU = A + Q, with A > 0 and almost no time for heat to escape (Q ≈ 0).' },
    { name: 'Condenser', vi: 'dàn nóng', text: 'The hot gas gives out heat to the outside air and condenses into a liquid (Q < 0).' },
    { name: 'Expansion valve', vi: 'van tiết lưu', text: 'The liquid is forced through a narrow valve. Its pressure falls, part of it boils, and it becomes very cold. The cycle begins again.' }
  ],
  whole: 'Over one whole cycle: heat given out outside = heat taken in from the room + the work done by the compressor.',
  good: [
    { h: 'More heat than work.', t: 'A heat pump of this kind can move up to about three times more heat than the electrical energy it uses, because the compressor only carries heat from place to place; it does not have to make it.',
      src: { title: 'U.S. Department of Energy: Air-source heat pumps', url: 'https://www.energy.gov/energysaver/air-source-heat-pumps' } },
    { h: 'Inverter compressors.', t: 'The compressor speeds up or slows down to match the heat coming into the room instead of switching fully on and off, so it uses less power.',
      src: { title: 'Carrier: Your guide to inverter air conditioners', url: 'https://www.carrier.com/residential/en/us/products/air-conditioners/inverter-air-conditioners/' } },
    { h: 'The right size.', t: 'Engineers match the unit to the room\u2019s heat load: its area, how sunny it is, how many people use it, and whether it is a kitchen. A unit that is too big costs more, wastes energy and does not cool better.',
      src: { title: 'ENERGY STAR: Room air conditioners', url: 'https://www.energystar.gov/products/room_air_conditioners' } }
  ],
  bad: [
    { h: 'Outdoor unit boxed in.', t: 'The outdoor coil needs air flowing freely round it to give out its heat. Leaves, dust and plants close by block it, so the unit works less well and uses more energy.',
      src: { title: 'U.S. Department of Energy: Maintaining your air conditioner', url: 'https://www.energy.gov/energysaver/maintaining-your-air-conditioner' } },
    { h: 'Refrigerant leaks.', t: 'Most of today\u2019s refrigerants (HFCs) are strong greenhouse gases, so a leak should be found and repaired, not just topped up.',
      src: { title: 'U.S. EPA: Homeowners and consumers, frequently asked questions', url: 'https://www.epa.gov/ods-phaseout/homeowners-and-consumers-frequently-asked-questions' } },
    { h: '\u201cOpen the fridge to cool the kitchen.\u201d', t: 'The heat it takes in is blown out at the back, and the electrical energy it uses ends up as heat too, so the kitchen gets warmer, not cooler.',
      src: { title: 'University of Illinois Physics, Ask the Van: Open refrigerator', url: 'https://van.physics.illinois.edu/ask/listing/1790' } }
  ],
  para: 'The diagram shows how an air conditioner cools a room. [[There are four stages]] in a continuous cycle. [[First,]] very cold refrigerant {{is pumped}} through the indoor coil, where it absorbs heat from the room air. [[Next,]] the gas {{is compressed}}, which raises its temperature. [[After that,]] the hot gas {{is cooled}} by the outdoor fan and condenses into a liquid. [[Finally,]] the liquid {{is passed}} through an expansion valve, where it becomes very cold, [[and the cycle begins again.]]',
  words: ['refrigerant', 'compressor', 'condenser', 'evaporator', 'heat-load'],
  svg() {
    const body =
      zoneBox(6, 28, 150, 466, K.sea, 'Inside the room', K.cold, 0.6) + zoneBox(204, 28, 150, 466, K.sand, 'Outside', '#a55a10', 0.38) +
      hatch(158, 28, 44, 466) + text(180, 485, 'wall', { size: 10, fill: K.muted, anchor: 'middle' }) +
      /* the loop */
      pipe('M132 232 H140 V420 H240', 'cold') + pipe('M308 384 V254', 'hot') + pipe('M240 168 H232 V86 H196', 'warm') + pipe('M164 86 H82 V164', 'cold') +
      arrow('M150 420 H196', 'cold', { n: 1, at: 0.4 }) + arrow('M308 336 V300', 'hot', { n: 2, at: 0.4 }) + arrow('M226 86 H210', 'warm', { n: 3, at: 0.4, flow: true }) + arrow('M120 86 H100', 'cold', { n: 4, at: 0.4 }) + arrow('M82 120 V146', 'cold', { n: 4, at: 0.4 }) +
      /* the refrigerant going round, one stage after another */
      mover('M132 232 H140 V420 H240', mark('cold'), { n: 1, at: 0.4, k: 2, dur: 1.2 }) + mover('M308 384 V254', mark('hot'), { n: 2, at: 0.4, k: 2, dur: 1.1 }) +
      mover('M240 168 H232 V86 H196', mark('warm'), { n: 3, at: 0.4, k: 2, dur: 1.1 }) + mover('M164 86 H82 V164', mark('cold'), { n: 4, at: 0.4, k: 2, dur: 1.1 }) +
      text(190, 438, 'cool gas, low pressure', { size: 9.5, fill: K.cold, anchor: 'middle' }) +
      text(300, 312, 'hot gas,\nhigh pressure', { size: 9.5, fill: K.hot, anchor: 'end', lh: 11 }) +
      text(244, 74, 'warm liquid', { size: 9.5, fill: '#a55a10' }) + text(26, 74, 'very cold liquid', { size: 9.5, fill: K.cold }) +
      stage(1, box(24, 164, 112, 76) + coil(36, 184, 88, 3, 'cold') + name(80, 256, 'evaporator', 'indoor unit') +
        wavy(44, 360, 48, 'up', 'hot') + wavy(80, 360, 48, 'up', 'hot') +
        text(62, 376, 'warm room air\ngives up its heat', { size: 10.5, fill: K.hot, weight: 600, anchor: 'middle', lh: 12 }) +
        arrow('M44 160 V128', 'cold', { dash: '4 3' }) + text(20, 114, 'cool air', { size: 10.5, fill: K.cold, weight: 600 }) + num(1, 24, 164)) +
      stage(4, `<path d="M166 76 L194 96 L194 76 L166 96 Z" fill="#fff" stroke="${K.axis}" stroke-width="1.5"/>` +
        text(180, 116, 'expansion\nvalve', { size: 10.5, weight: 700, anchor: 'middle', lh: 12 }) + num(4, 180, 58)) +
      stage(3, box(226, 150, 112, 100) + coil(238, 168, 24, 4, 'hot', 14) + spin(fan(306, 200), 306, 200, { turns: 2 }) + name(230, 266, 'condenser', 'outdoor unit', 'start') +
        wavy(330, 146, 36, 'up', 'hot') + wavy(306, 146, 36, 'up', 'hot') +
        text(350, 92, 'heat out to\nthe air outside', { size: 10.5, fill: K.hot, weight: 600, anchor: 'end', lh: 12 }) + num(3, 226, 150)) +
      stage(2, glow(282, 420, 58, 48) +
        `<path d="M242 392 a40 9 0 0 1 80 0 V448 a40 9 0 0 1 -80 0 Z" fill="#fff" stroke="${K.axis}" stroke-width="1.5"/><ellipse cx="282" cy="392" rx="40" ry="9" fill="#f4f1ea" stroke="${K.axis}" stroke-width="1.5"/>` +
        name(282, 416, 'compressor') + text(282, 432, 'work A in', { size: 10.5, fill: K.work, weight: 700, anchor: 'middle' }) +
        arrow('M346 470 H322', 'work') + text(350, 486, 'electricity', { size: 9.5, fill: K.work, anchor: 'end' }) +
        lawTag(204, 458, 'ΔU = A + Q') + num(2, 238, 382, true));
    return frame({ h: 500, cycle: true, label: 'Process diagram: how an air conditioner cools a room, in four stages', body });
  }
};
