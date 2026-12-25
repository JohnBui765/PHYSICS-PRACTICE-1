/* In real life 29: the AC generator in a wind turbine: the wind turns the rotor, a gearbox speeds the shaft up, the
   generator's copper windings turn through a magnetic field and give an alternating emf e = E₀ sin ωt, and a step-up
   transformer raises the voltage for the grid. Four stages, with the nacelle cut away. */
import { K, frame, text, zoneBox, arrow, pipe, stage, num, glow, lawTag, box, flow, march, mover, mark, ring, spin } from './rkit.js';

/* kit.js colours: electric current; pastels for the magnet's poles (N rose, S sky) */
const CUR = '#c0631b', NPOLE = '#f3b9d6', SPOLE = '#cfe6f0';
const sine = (x0, y, w, a, cycles) => { let d = `M${x0} ${y}`; for (let i = 1; i <= 40; i++) { const x = x0 + w * i / 40; d += ` L${x.toFixed(1)} ${(y - a * Math.sin(2 * Math.PI * cycles * i / 40)).toFixed(1)}`; } return d; };
/* a gear wheel seen from the side */
const gear = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" stroke="${K.axis}" stroke-width="1.5" stroke-dasharray="3 2"/><circle cx="${cx}" cy="${cy}" r="2.5" fill="${K.axis}"/>`;

export default {
  id: 'r29', rule: 'ac-generator-rule', zone: 'magnetism',
  title: 'How a wind turbine makes alternating current', vi: 'Tua-bin gió tạo ra dòng điện xoay chiều như thế nào',
  intro: 'The wind turns a turbine\u2019s blades, and a generator in the nacelle at the top of the tower turns this motion into an alternating current for the grid.',
  formula: 'e = E₀ sin ωt', cycle: false,
  stages: [
    { name: 'Turning the rotor', vi: 'gió làm quay rôto', text: 'The wind flows over the blades and makes them turn. The blades and the hub form the rotor, which turns slowly, about 8 to 20 times a minute.' },
    { name: 'Speeding up the shaft', vi: 'hộp số tăng tốc', text: 'In most turbines a gearbox in the nacelle makes the slow shaft from the rotor turn a high-speed shaft much faster. Direct-drive turbines have no gearbox: a large ring of permanent magnets turns with the rotor.' },
    { name: 'Generating', vi: 'phát điện', law: true, text: 'In the generator, copper windings turn through a magnetic field, so the flux through them changes all the time. An alternating emf e = E₀ sin ωt is induced, with E₀ = NBSω: faster turning gives a larger and more frequent emf.' },
    { name: 'Stepping up for the grid', vi: 'tăng áp, hoà lưới điện', text: 'A step-up transformer raises the voltage so that less energy is lost in the long transmission lines. Near towns, a substation steps it down again for homes.' }
  ],
  whole: 'The turbine turns the energy of the moving air into electrical energy; the generator does this with induction, and the transformer, which also works by induction, makes it fit for the grid.',
  good: [
    { h: 'High voltage, small losses.', t: 'A wind power plant uses a step-up transformer to raise the voltage, which reduces the energy lost in the transmission lines; transformers then lower it again for local use.',
      src: { title: 'U.S. Department of Energy: How a wind turbine works (text version)', url: 'https://www.energy.gov/eere/wind/inside-wind-turbine-0' } },
    { h: 'No gearbox to fail.', t: 'Direct-drive turbines join the rotor straight to the generator, whose ring of permanent magnets turns with the rotor; avoiding gearbox problems can raise efficiency and reliability.',
      src: { title: 'U.S. Department of Energy: How a wind turbine works (text version)', url: 'https://www.energy.gov/eere/wind/inside-wind-turbine-0' } },
    { h: 'Facing the wind at the right angle.', t: 'A yaw drive keeps the rotor facing the wind, and a pitch system turns each blade to control the rotor\u2019s speed and how much energy it takes from the wind.',
      src: { title: 'U.S. Department of Energy: How a wind turbine works (text version)', url: 'https://www.energy.gov/eere/wind/inside-wind-turbine-0' } }
  ],
  bad: [
    { h: 'Worn bearings, broken gearboxes.', t: 'In a study of 750 damage records, about three quarters (76%) of wind turbine gearbox failures were caused by the bearings, with gears second.',
      src: { title: 'U.S. Department of Energy: Statistics show bearing problems cause the majority of wind turbine gearbox failures', url: 'https://www.energy.gov/node/1246711' } },
    { h: 'Storm winds.', t: 'Very strong winds could damage the rotor, so the controller stops the turbine when the wind is faster than about 55 to 65 mph (about 90 to 105 km/h), and the blades are feathered to slow it down.',
      src: { title: 'U.S. Department of Energy: How a wind turbine works (text version)', url: 'https://www.energy.gov/eere/wind/inside-wind-turbine-0' } },
    { h: 'A changing wind.', t: 'The wind speed is always changing, so the power from wind changes too; grid operators must plan for this, and new plants are asked to help keep the grid\u2019s voltage and frequency steady.',
      src: { title: 'U.S. Department of Energy: Wind energy grid integration', url: 'https://www.energy.gov/eere/wind/grid-integration' } }
  ],
  para: 'The diagram shows how a wind turbine produces alternating current for the grid. [[Overall, there are four stages,]] from the moving air to the power lines. [[First,]] the blades {{are turned}} slowly by the wind. [[Next,]] the speed of the shaft {{is increased}} by a gearbox in the nacelle. [[After that,]] the copper windings of the generator {{are turned}} through a magnetic field, [[so]] an alternating emf {{is induced}} in them. [[Finally,]] the voltage {{is raised}} by a step-up transformer, [[and]] the electricity {{is sent}} along long transmission lines to towns, [[where]] it {{is stepped}} down for homes.',
  words: ['wind-turbine', 'rotor-blade', 'nacelle', 'gearbox', 'feather'],
  svg() {
    const lab = { size: 10.5, weight: 600, lh: 12 };
    const body =
      zoneBox(8, 36, 344, 282, K.sea, 'The turbine (nacelle cut away)', K.cold, 0.45) +
      zoneBox(8, 348, 344, 136, K.grey, 'To the grid', K.muted, 0.55) +
      /* the tower and the ground */
      `<path d="M150 134 L144 304 H176 L170 134 Z" fill="#fff" stroke="${K.axis}" stroke-width="1.5"/>` +
      `<rect x="8" y="304" width="344" height="14" fill="${K.leaf}" opacity=".8"/>` +
      /* the nacelle */
      `<rect x="72" y="86" width="196" height="48" rx="10" fill="#fff" stroke="${K.axis}" stroke-width="1.8"/>` +
      text(196, 156, 'nacelle', { size: 10, weight: 700, fill: K.muted }) +
      /* 1: the wind and the rotor */
      stage(1, arrow('M14 66 H42', 'vel', { w: 2.4, flow: true }) + arrow('M14 110 H40', 'vel', { w: 2.4, flow: true }) + arrow('M14 154 H42', 'vel', { w: 2.4, flow: true }) +
        [66, 110, 154].map((y, i) => mover(`M10 ${y} H${y === 110 ? 40 : 46}`, ring('vel', 3), { at: i * 0.2, k: 2, dur: 0.8, gap: 0.5 })).join('') +
        text(14, 58, 'wind', { size: 10.5, weight: 700, fill: K.vel }) +
        `<ellipse cx="60" cy="74" rx="6" ry="32" fill="#fff" stroke="${K.axis}" stroke-width="1.5"/>` +
        `<ellipse cx="60" cy="146" rx="6" ry="32" fill="#fff" stroke="${K.axis}" stroke-width="1.5"/>` +
        `<circle cx="64" cy="110" r="10" fill="${K.grey}" stroke="${K.axis}" stroke-width="1.5"/>` +
        `<path d="M78 52 A18 30 0 0 1 80 82" fill="none" stroke="${K.ink}" stroke-width="1.8" marker-end="url(#{u}-ah-ink)"/>` + flow('M78 52 A18 30 0 0 1 80 82', 'ink', { w: 1.8, head: true }) +
        text(16, 196, 'rotor: about', { ...lab }) + text(16, 209, '8–20 turns a', { ...lab }) + text(16, 222, 'minute', { ...lab }) +
        text(16, 250, '(rotor blades', { size: 10, fill: K.muted }) + text(16, 263, 'and hub)', { size: 10, fill: K.muted }) + num(1, 30, 176)) +
      /* 2: the gearbox between the slow and the fast shafts */
      stage(2, pipe('M74 110 H104', 'axis', 6) + box(104, 94, 52, 32, { r: 6 }) + spin(gear(120, 110, 10), 120, 110, { turns: 1 }) + spin(gear(142, 110, 6), 142, 110, { turns: -3 }) +
        pipe('M156 110 H190', 'axis', 3) +
        text(130, 150, 'gearbox', { size: 10.5, weight: 700, anchor: 'middle' }) +
        text(78, 170, 'slow shaft →', { size: 10, weight: 600 }) + text(78, 183, 'fast shaft', { size: 10, weight: 600 }) + num(2, 112, 76)) +
      /* 3: the generator */
      stage(3, glow(222, 110, 44, 32) + box(190, 92, 66, 36, { r: 6 }) +
        `<rect x="196" y="98" width="14" height="24" rx="2" fill="${NPOLE}" stroke="${K.axis}" stroke-width="1"/>` +
        `<rect x="236" y="98" width="14" height="24" rx="2" fill="${SPOLE}" stroke="${K.axis}" stroke-width="1"/>` +
        text(203, 114, 'N', { size: 10, weight: 700, anchor: 'middle' }) + text(243, 114, 'S', { size: 10, weight: 700, anchor: 'middle' }) +
        spin(`<rect x="215" y="102" width="16" height="16" fill="none" stroke="${K.matter}" stroke-width="2.4" transform="rotate(25 223 110)"/>`, 223, 110, { turns: 2 }) +
        lawTag(158, 44, 'e = E₀ sin ωt') + num(3, 270, 76, true) +
        pipe(sine(276, 112, 66, 12, 2), CUR, 2.4) + mover(sine(276, 112, 66, 12, 2), mark(CUR, 3), { dur: 1.6 }) + text(309, 140, 'alternating', { size: 10, weight: 700, fill: CUR, anchor: 'middle' }) +
        text(309, 152, 'emf', { size: 10, weight: 700, fill: CUR, anchor: 'middle' }) + text(223, 82, 'generator', { size: 10, weight: 700, anchor: 'middle' })) +
      /* the cable down the tower */
      march('M224 128 V140 H160 V330', CUR, '5 3', 2, { n: 3, at: 0.8, len: 1.4, speed: 40 }) +
      /* 4: the transformer, the lines and the substation */
      stage(4, box(126, 372, 70, 48, { r: 8 }) +
        `<rect x="140" y="380" width="42" height="32" fill="none" stroke="${K.axis}" stroke-width="3"/>` +
        `<path d="M136 384 l10 -4 M136 392 l10 -4 M136 400 l10 -4 M136 408 l10 -4" stroke="${K.matter}" stroke-width="2"/>` +
        `<path d="M176 382 l10 -4 M176 386 l10 -4 M176 390 l10 -4 M176 394 l10 -4 M176 398 l10 -4 M176 402 l10 -4 M176 406 l10 -4 M176 410 l10 -4" stroke="${K.matter}" stroke-width="1.6"/>` +
        pipe('M160 330 V372', CUR, 2) + mover('M160 330 V372', mark(CUR, 3), { k: 2, dur: 0.6, gap: 0.3 }) +
        mover('M196 380 Q222 386 244 376 M272 376 Q296 386 316 380', mark(CUR, 3), { at: 0.5, k: 3, dur: 1, gap: 0.25 }) +
        text(161, 436, 'step-up', { size: 10.5, weight: 700, anchor: 'middle' }) + text(161, 449, 'transformer', { size: 10.5, weight: 700, anchor: 'middle' }) +
        text(161, 464, 'low U → high U', { size: 10, fill: K.muted, anchor: 'middle' }) +
        /* a pylon and the lines */
        `<path d="M246 420 L258 370 L270 420 M250 404 H266 M253 390 H263 M244 376 H272" fill="none" stroke="${K.axis}" stroke-width="1.6"/>` +
        pipe('M196 380 Q222 386 244 376', 'axis', 1.6) + pipe('M272 376 Q296 386 316 380', 'axis', 1.6) +
        text(258, 436, 'long lines', { size: 10.5, weight: 700, anchor: 'middle' }) +
        `<path d="M306 418 V396 L322 384 L338 396 V418 Z" fill="#fff" stroke="${K.axis}" stroke-width="1.5"/>` +
        text(322, 436, 'homes', { size: 10.5, weight: 700, anchor: 'middle' }) +
        text(214, 464, '(a substation steps it down)', { size: 10, fill: K.muted }) +
        num(4, 120, 368)) +
      text(16, 384, 'less energy', { size: 10, fill: K.muted }) + text(16, 397, 'is lost at', { size: 10, fill: K.muted }) + text(16, 410, 'a high voltage', { size: 10, fill: K.muted });
    return frame({ h: 494, label: 'Process diagram: how a wind turbine makes alternating current and sends it to the grid, in four stages, with the nacelle cut away', body });
  }
};
