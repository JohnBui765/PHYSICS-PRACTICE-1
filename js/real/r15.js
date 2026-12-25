/* In real life 15: heat balance in a shower mixer (four stages: hot in, cold in, mixing, warm out). */
import { K, frame, text, name, zoneBox, hatch, arrow, pipe, wavy, stage, num, glow, lawTag, box, flow, march, mover, mark } from './rkit.js';

export default {
  id: 'r15', rule: 'heat-balance-rule', zone: 'thermal',
  title: 'How a shower mixer makes warm water', vi: 'Vòi trộn của vòi sen tạo ra nước ấm như thế nào',
  intro: 'Hot water from a heater meets cold water from the mains in a mixing valve, and warm water comes out of the shower head.',
  formula: 'Q toả = Q thu', cycle: false,
  stages: [
    { name: 'Hot water in', vi: 'nước nóng vào', text: 'Hot water flows from the water heater to the mixer, at a temperature t₁ of about 60 °C.' },
    { name: 'Cold water in', vi: 'nước lạnh vào', text: 'Cold water from the mains, at a lower temperature t₂, flows into the mixer through a second pipe.' },
    { name: 'Mixing chamber', vi: 'buồng trộn', law: true, text: 'The two streams mix. In each second, the heat given out by the hot water equals the heat taken in by the cold water (Q toả = Q thu): m₁c(t₁ − t) = m₂c(t − t₂), so the mixture reaches a temperature t between t₂ and t₁. More hot water in each second gives a higher t.' },
    { name: 'Warm water out', vi: 'nước ấm ra', text: 'Warm water, at about 38 to 40 °C, is sprayed out of the shower head.' }
  ],
  whole: 'If no heat is lost, t = (m₁t₁ + m₂t₂) ÷ (m₁ + m₂): the final temperature is closer to that of the larger mass of water.',
  good: [
    { h: 'Hot storage, safe tap.', t: 'Stored hot water is kept at 60 °C or more to stop Legionella bacteria growing, and a valve after the heater mixes in cold water to bring it down to a safe temperature at the tap.',
      src: { title: 'New Zealand Building Performance (MBIE): Preventing scalding from tap water', url: 'https://www.building.govt.nz/building-code-compliance/g-services-and-facilities/g12-water-supplies/preventing-scalding-from-tap-water' } },
    { h: 'A safe limit for showers.', t: 'Where vulnerable people bathe, thermostatic mixing valves keep the water at a shower or bath at no more than 44 °C, even though the stored water is much hotter.',
      src: { title: 'Health and Safety Executive (UK): Scalding and burning', url: 'https://hse.gov.uk/healthservices/scalding-burning.htm' } },
    { h: 'A steady temperature.', t: 'A thermostatic valve uses a wax element to change the mix of hot and cold all the time, keeping the outlet temperature nearly constant even when pressure or flow changes.',
      src: { title: 'Wikipedia: Thermostatic mixing valve', url: 'https://en.wikipedia.org/wiki/Thermostatic_mixing_valve' } }
  ],
  bad: [
    { h: 'Too hot, too fast.', t: 'Water that is only a little too hot does serious harm: at 55 °C a young child can suffer a deep burn in about 8 seconds.',
      src: { title: 'New Zealand Building Performance (MBIE): Preventing scalding from tap water', url: 'https://www.building.govt.nz/building-code-compliance/g-services-and-facilities/g12-water-supplies/preventing-scalding-from-tap-water' } },
    { h: 'The cold supply fails.', t: 'With no cold water to take in heat, only hot water would reach the shower; that is why thermostatic valves are made to shut off quickly when either supply fails.',
      src: { title: 'Wikipedia: Thermostatic mixing valve', url: 'https://en.wikipedia.org/wiki/Thermostatic_mixing_valve' } },
    { h: 'Valves left unchecked.', t: 'Mixing valves and outlet temperatures must be checked and maintained, or the protection against scalding stops working.',
      src: { title: 'Health and Safety Executive (UK): Scalding and burning', url: 'https://hse.gov.uk/healthservices/scalding-burning.htm' } }
  ],
  para: 'The diagram illustrates how warm water for a shower {{is produced}} by a mixing valve. [[Overall, there are four stages,]] [[beginning with]] two separate supplies and [[ending with]] warm water at the shower head. [[First,]] hot water {{is piped}} from the water heater to the valve. [[At the same time,]] cold water {{is supplied}} from the mains. [[Next,]] the two streams {{are mixed}} in a chamber, [[where]] the hot water gives out heat and the cold water takes it in. [[Finally,]] the warm water {{is sprayed}} out of the shower head.',
  words: ['water-heater', 'mains-water', 'thermostatic-mixing-valve', 'shower-head', 'scald'],
  svg() {
    const body =
      zoneBox(4, 34, 352, 404, K.sea, 'Bathroom', K.cold, 0.4) + hatch(4, 438, 352, 8) +
      stage(1, `<rect x="26" y="58" width="64" height="108" rx="22" fill="${K.rose}" stroke="${K.axis}" stroke-width="1.5"/>` +
        wavy(46, 146, 52, 'up', 'hot') + wavy(70, 146, 52, 'up', 'hot') +
        name(98, 94, 'water heater', '', 'start') + text(98, 110, 'hot, t₁ ≈ 60 °C', { size: 10.5, weight: 700, fill: K.hot }) +
        pipe('M58 166 V290 H150', 'hot', 6) + flow('M58 166 V290 H150', 'hot', { w: 6 }) + arrow('M58 200 V246', 'hot') + arrow('M86 290 H128', 'hot') + num(1, 26, 58)) +
      stage(2, pipe('M6 386 H100 V318 H150', 'cold', 6) + flow('M6 386 H100 V318 H150', 'cold', { w: 6 }) + arrow('M24 386 H70', 'cold') + arrow('M100 366 V334', 'cold') +
        text(20, 408, 'cold mains water, t₂', { size: 10.5, weight: 700, fill: K.cold }) + num(2, 22, 360)) +
      stage(3, glow(188, 304, 70, 54) + box(150, 270, 76, 64, { r: 10 }) +
        `<path d="M162 292 q14 -12 28 0 t24 0" fill="none" stroke="${K.hot}" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M162 316 q14 -12 28 0 t24 0" fill="none" stroke="${K.cold}" stroke-width="3" stroke-linecap="round"/>` +
        /* hot and cold meet: the hot water gives heat, the cold takes it, and warm water leaves */
        mover('M150 292 H162 q14 -12 28 0 t24 0', mark('hot'), { k: 2, dur: 1 }) + mover('M150 316 H162 q14 -12 28 0 t24 0', mark('cold'), { k: 2, dur: 1 }) +
        mover('M214 304 H232', mark('warm'), { at: 1, k: 2, dur: 0.5, gap: 0.25 }) +
        arrow('M206 296 V310', 'hot', { w: 2 }) +
        `<circle cx="188" cy="262" r="8" fill="${K.white}" stroke="${K.axis}" stroke-width="1.5"/>` +
        text(188, 352, 'm₁c(t₁ − t) = m₂c(t − t₂)', { size: 11, weight: 700, anchor: 'middle' }) +
        text(188, 366, 'in each second', { size: 10, fill: K.muted, anchor: 'middle' }) +
        text(142, 252, 'mixing\nvalve', { size: 10.5, weight: 700, anchor: 'end', lh: 12 }) +
        lawTag(126, 220, 'Q toả = Q thu') + num(3, 230, 262, true)) +
      stage(4, pipe('M226 318 H252 V82 H300', 'warm', 6) + flow('M226 318 H252 V82 H300', 'warm', { w: 6 }) + arrow('M252 240 V196', 'warm', { flow: true }) +
        `<path d="M298 74 H342 L336 92 H304 Z" fill="${K.white}" stroke="${K.axis}" stroke-width="1.5"/>` +
        [306, 314, 322, 330, 338].map((x, i) => march(`M${x} 98 L${x + (i - 2) * 6} 230`, 'warm', '5 6', 1.6, { speed: 30 })).join('') +
        text(320, 62, 'shower head', { size: 10.5, weight: 700, anchor: 'middle' }) +
        text(350, 254, 'warm water,', { size: 10.5, weight: 700, fill: K.warm, anchor: 'end' }) + text(350, 267, 't ≈ 40 °C', { size: 10.5, weight: 700, fill: K.warm, anchor: 'end' }) +
        num(4, 276, 116));
    return frame({ h: 456, label: 'Process diagram: how a shower mixer mixes hot and cold water into warm water, in four stages', body });
  }
};
