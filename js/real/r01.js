/* In real life 01: adding vectors when a ferry crosses a river straight to the opposite pier. */
import { K, frame, text, zoneBox, arrow, pipe, stage, num, glow, lawTag, march, mover, mark, ring } from './rkit.js';

/* a ferry seen from above, bow first, centred on (cx, cy) and turned a degrees (0 = bow up) */
const ferry = (cx, cy, a = 0) => `<g transform="translate(${cx} ${cy}) rotate(${a})"><path d="M0 -23 Q10 -14 10 -4 V19 Q10 23 6 23 H-6 Q-10 23 -10 19 V-4 Q-10 -14 0 -23Z" fill="#fff" stroke="${K.axis}" stroke-width="1.5"/>` +
  `<rect x="-5" y="-4" width="10" height="16" rx="2" fill="${K.grey}" stroke="${K.axis}" stroke-width="1"/></g>`;

export default {
  id: 'r01', rule: 'vector-addition', zone: 'foundations',
  title: 'How a ferry crosses a river in a straight line', vi: 'Phà qua sông theo đường thẳng như thế nào',
  intro: 'A ferry crosses a flowing river to the pier directly opposite by pointing its bow a little upstream.',
  formula: 'v₁₃ = v₁₂ + v₂₃', cycle: false,
  stages: [
    { name: 'Leaving the pier', vi: 'rời bến', text: 'Passengers and motorbikes are loaded, and the ferry pulls away from the near pier.' },
    { name: 'Setting the heading', vi: 'chọn hướng mũi phà', law: true, text: 'The bow is turned upstream. The ferry\u2019s velocity relative to the water (v₁₂) plus the current\u2019s velocity relative to the bank (v₂₃) gives the resultant v₁₃ = v₁₂ + v₂₃ (vectors). With sin α = v₂₃ ÷ v₁₂, the resultant points straight across.' },
    { name: 'Crossing', vi: 'vượt sông', text: 'The ferry is carried along the straight line to the far bank, with its bow still angled into the current, at a speed v₁₃ = √(v₁₂² − v₂₃²).' },
    { name: 'Docking', vi: 'cập bến', text: 'The engine is slowed, the ferry is turned straight and it is tied up at the pier directly opposite.' }
  ],
  whole: 'The ferry never moves the way its bow points: its path over the river bed is always the vector sum of its own velocity and the current\u2019s.',
  good: [
    { h: 'Turn into the flow.', t: 'Pilots and navigators use the same vector triangle: heading plus the flow of the air or water gives the real track. Turning into the flow by the drift angle keeps the craft on its line.',
      src: { title: 'The Hong Kong Polytechnic University: Dead reckoning (AAE Virtual Lab)', url: 'https://www.polyu.edu.hk/aae/AAEVirtualLab/modules/air-navigation/dead-reckoning.html' } },
    { h: 'Just enough angle.', t: 'Too much angle upstream makes the crossing slow; too little lets the current win. The right angle just cancels the drift, so the ferry crosses straight without wasting time.',
      src: { title: 'Paddling.com: Ferries', url: 'https://paddling.com/learn/ferries' } },
    { h: 'Let the current do the work.', t: 'A reaction ferry, tied to a cable across the river, sets its hull at an angle to the current. The current\u2019s push and the cable\u2019s pull add up to a force that drives it across with no engine.',
      src: { title: 'Wikipedia: Reaction ferry', url: 'https://en.wikipedia.org/wiki/Reaction_ferry' } }
  ],
  bad: [
    { h: 'Aiming straight at the pier.', t: 'If the bow points straight across, the current\u2019s velocity is added sideways, so the boat moves diagonally and lands downstream of the pier.',
      src: { title: 'OpenStax College Physics: Addition of velocities', url: 'https://openstax.org/books/college-physics/pages/3-5-addition-of-velocities' } },
    { h: 'A current faster than the boat.', t: 'When the river\u2019s speed is large compared with the boat\u2019s, the boat is swept rapidly downstream. If v₂₃ > v₁₂, no heading at all can take it straight across.',
      src: { title: 'OpenStax College Physics: Addition of velocities', url: 'https://openstax.org/books/college-physics/pages/3-5-addition-of-velocities' } },
    { h: 'Forgetting the tide.', t: 'In rivers near the sea, the tidal current stops for a short slack-water period and then reverses. A heading set for the ebb pushes the ferry the wrong way on the flood.',
      src: { title: 'NOAA Ocean Service: Tidal currents', url: 'https://oceanservice.noaa.gov/education/tutorial_currents/02tidal1.html' } }
  ],
  para: 'The diagram shows how a ferry crosses a flowing river to the pier directly opposite. [[Overall,]] there are four stages, from leaving one bank to docking on the other. [[First,]] passengers and motorbikes {{are loaded}} and the ferry pulls away from the near pier. [[Next,]] the bow {{is turned}} upstream, [[so that]] the ferry\u2019s velocity through the water and the velocity of the current add up to a resultant that points straight across. [[After that,]] the ferry {{is carried}} along this straight line, [[while]] its bow stays angled into the current. [[Finally,]] the engine {{is slowed}}, the ferry {{is turned}} straight and it {{is tied up}} at the far pier.',
  words: ['ferry', 'pier', 'heading', 'current', 'upstream'],
  svg() {
    const v = { size: 10.5, fill: K.vel, weight: 700 };
    const body =
      zoneBox(6, 34, 348, 64, K.leaf, 'Far bank', '#3f7a35', 0.6) + zoneBox(6, 400, 348, 80, K.leaf, '', '', 0.6) +
      `<rect x="6" y="84" width="348" height="330" fill="${K.sea}"/>` +
      text(344, 472, 'NEAR BANK', { size: 11, weight: 700, fill: '#3f7a35', anchor: 'end' }).replace('<text ', '<text letter-spacing=".08em" ') +
      text(16, 102, '\u2190 upstream', { size: 10.5, fill: K.cold, weight: 600 }) + text(344, 102, 'downstream \u2192', { size: 10.5, fill: K.cold, weight: 600, anchor: 'end' }) +
      /* the current */
      text(16, 150, 'the current', { size: 10.5, fill: K.cold, weight: 600 }) +
      arrow('M18 162 H82', 'cold', { w: 2 }) + arrow('M18 236 H82', 'cold', { w: 2 }) + arrow('M270 390 H334', 'cold', { w: 2 }) + arrow('M286 196 H342', 'cold', { w: 2 }) +
      /* the piers and the straight line between them */
      `<rect x="164" y="70" width="32" height="24" rx="3" fill="${K.grey}" stroke="${K.axis}" stroke-width="1.5"/><rect x="164" y="404" width="32" height="24" rx="3" fill="${K.grey}" stroke="${K.axis}" stroke-width="1.5"/>` +
      march('M180 396 V100', K.muted, '3 4', 1.2, { speed: 10 }) +
      text(158, 64, 'pier', { size: 10.5, fill: K.muted, anchor: 'end' }) + text(158, 442, 'pier', { size: 10.5, fill: K.muted, anchor: 'end' }) +
      stage(1, ferry(180, 374) + mover('M180 350 V318', ring('vel'), { at: 0.3, dur: 1.1 }) + num(1, 144, 374) +
        text(204, 366, 'the ferry leaves\nthe near pier', { size: 10.5, weight: 600, lh: 12 })) +
      stage(2, glow(176, 262, 66, 60) +
        ferry(180, 306, -27) +
        arrow('M180 284 L146 216', 'vel', { w: 2.6 }) + arrow('M146 212 H176', 'vel', { w: 2.6 }) + arrow('M180 284 V218', 'vel', { w: 3.2 }) +
        /* the sum: along v₁₂ then v₂₃ reaches the same point as along v₁₃ */
        mover('M180 284 L146 216 H176', mark('vel'), { at: 0.15, dur: 1.4 }) + mover('M180 284 V218', mark('vel'), { at: 0.15, dur: 1.4 }) +
        text(140, 252, 'v₁₂ ferry\nthrough water', { ...v, anchor: 'end', lh: 12 }) +
        text(160, 202, 'v₂₃ current', { ...v, anchor: 'middle' }) +
        text(188, 242, 'v₁₃ resultant:\nstraight across', { ...v, lh: 12 }) +
        text(146, 330, 'heading: bow\nturned upstream', { size: 10.5, weight: 600, anchor: 'end', lh: 12 }) +
        lawTag(194, 270, 'v₁₃ = v₁₂ + v₂₃') + num(2, 128, 296, true)) +
      stage(3, ferry(180, 160, -27) + mover('M180 280 V188', ring('vel'), { k: 2, dur: 1.2 }) + num(3, 140, 170) +
        text(204, 154, 'it crosses in a\nstraight line, bow\nangled upstream', { size: 10.5, weight: 600, lh: 12 })) +
      stage(4, ferry(180, 106) + mover('M180 134 V100', ring('vel'), { dur: 1 }) + num(4, 144, 110) +
        text(204, 58, 'it docks at the\nfar pier', { size: 10.5, weight: 600, lh: 12 }));
    return frame({ h: 490, label: 'Process diagram: how a ferry crosses a river in a straight line, in four stages', body });
  }
};
