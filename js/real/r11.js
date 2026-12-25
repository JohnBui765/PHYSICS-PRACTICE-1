/* In real life 11: conservation of energy in a hydroelectric dam (four stages, from reservoir to power lines). */
import { K, frame, text, name, zoneBox, hatch, arrow, pipe, wavy, stage, num, glow, lawTag, box, flow, mover, mark, spin } from './rkit.js';

/* a turbine wheel seen from the side */
const wheel = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${K.white}" stroke="${K.ink}" stroke-width="2"/>` +
  [0, 45, 90, 135].map(a => `<line transform="rotate(${a} ${cx} ${cy})" x1="${cx - r + 3}" y1="${cy}" x2="${cx + r - 3}" y2="${cy}" stroke="${K.ink}" stroke-width="2"/>`).join('') +
  `<circle cx="${cx}" cy="${cy}" r="4" fill="${K.ink}"/>`;

export default {
  id: 'r11', rule: 'energy-conservation', zone: 'energy',
  title: 'How a hydroelectric dam makes electricity', vi: 'Nhà máy thuỷ điện tạo ra điện như thế nào',
  intro: 'Water stored high behind a dam falls through a pipe, and its energy is changed step by step into electrical energy.',
  formula: 'A_tp = A_ci + A_hp', cycle: false,
  stages: [
    { name: 'Reservoir', vi: 'hồ chứa', text: 'Water is stored high up behind the dam. Because of its height, it has a large amount of gravitational potential energy (Wt = m g h).' },
    { name: 'Penstock', vi: 'đường ống áp lực', text: 'The water falls through a large pipe inside the dam. As it drops, its potential energy is turned into kinetic energy, so it reaches the bottom moving very fast.' },
    { name: 'Turbine and generator', vi: 'tua-bin và máy phát điện', law: true, text: 'The fast water spins the turbine, and the turbine turns the generator, which makes electricity. Energy is only changed from one form to another: the energy that comes in (A_tp) = the useful electrical energy (A_ci) + the energy wasted as heat and sound (A_hp), so the useful energy is always less than the energy in.' },
    { name: 'Power lines', vi: 'đường dây truyền tải', text: 'The voltage is raised by a transformer, and the electricity is sent along power lines to the grid. The water leaves the dam and flows on down the river.' }
  ],
  whole: 'No energy is made in the dam: every joule of electricity was once potential energy of the water in the reservoir.',
  good: [
    { h: 'Nothing is burnt.', t: 'A hydraulic turbine changes the energy of flowing water into mechanical energy, and the generator changes that into electricity, with no fuel at all.',
      src: { title: 'USGS Water Science School: Hydroelectric power, how it works', url: 'https://www.usgs.gov/water-science-school/science/hydroelectric-power-how-it-works' } },
    { h: 'More height, more energy.', t: 'Engineers choose sites with a large drop and plenty of water, because the more water flows and the higher the head, the more electricity a plant can make.',
      src: { title: 'U.S. Energy Information Administration: Hydropower explained', url: 'https://www.eia.gov/energyexplained/hydropower/index.php' } },
    { h: 'Energy kept for later.', t: 'The reservoir works much like a battery, storing energy as water, and the plant can be used to meet peak demand for short periods.',
      src: { title: 'USGS Water Science School: Hydroelectric power, how it works', url: 'https://www.usgs.gov/water-science-school/science/hydroelectric-power-how-it-works' } }
  ],
  bad: [
    { h: 'Dry years.', t: 'Less rain means less water in the reservoir and less energy to change into electricity; long droughts can have a big effect on how much electricity a dam can make.',
      src: { title: 'U.S. Energy Information Administration: Hydropower explained', url: 'https://www.eia.gov/energyexplained/hydropower/index.php' } },
    { h: 'No free energy from pumping.', t: 'Pumped-storage plants pump water uphill and let it fall again later. They always use more electricity for pumping than they give back, so they only move energy in time.',
      src: { title: 'U.S. Energy Information Administration: Hydropower explained', url: 'https://www.eia.gov/energyexplained/hydropower/index.php' } },
    { h: 'A changed river.', t: 'A dam can block fish that swim up and down the river and change the water\u2019s temperature, chemistry and the silt it carries, which can harm native plants and animals.',
      src: { title: 'U.S. Energy Information Administration: Hydropower and the environment', url: 'https://www.eia.gov/energyexplained/hydropower/hydropower-and-the-environment.php' } }
  ],
  para: 'The diagram illustrates how electricity {{is generated}} in a hydroelectric dam. [[Overall, there are four main stages,]] [[starting with]] water in a reservoir and [[ending with]] electricity in the power lines. [[First,]] a large amount of water {{is stored}} behind the dam. [[Next,]] it {{is allowed}} to fall through a pipe called a penstock, [[where]] it gains speed. [[After that,]] the fast-moving water strikes the blades of a turbine, which {{is connected}} to a generator, [[and]] electricity {{is produced}}. [[Finally,]] the voltage {{is increased}} by a transformer before the electricity {{is sent}} to the grid.',
  words: ['reservoir', 'penstock', 'turbine', 'generator', 'power-grid'],
  svg() {
    const body =
      zoneBox(4, 34, 352, 436, K.sea, '', K.cold, 0.25) +
      hatch(4, 470, 352, 10) +
      /* the dam wall */
      `<path d="M150 96 L184 96 L220 470 L130 470 Z" fill="${K.grey}" stroke="${K.axis}" stroke-width="1.5"/>` +
      text(167, 90, 'dam', { size: 10.5, weight: 700, anchor: 'middle' }) +
      stage(1, `<path d="M6 140 H147.6 L130 470 H6 Z" fill="${K.cold}" opacity=".35"/>` +
        `<path d="M10 140 q10 -5 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t16 0" fill="none" stroke="${K.cold}" stroke-width="1.5"/>` +
        name(80, 196, 'reservoir', 'water stored high up') + text(80, 236, 'Wt greatest', { size: 11, weight: 700, fill: K.work, anchor: 'middle' }) +
        `<line x1="14" y1="146" x2="14" y2="464" stroke="${K.ink}" stroke-width="1.2" marker-end="url(#{u}-ah-ink)" marker-start="url(#{u}-ah-ink)"/>` +
        text(20, 300, 'h', { size: 11.5, weight: 700, italic: true }) + mover('M64 316 Q92 344 116 358', mark('cold'), { k: 3, dur: 0.9, gap: 0.3 }) + num(1, 22, 116)) +
      stage(2, pipe('M118 360 L150 368 L222 414 H254', 'cold', 9) + flow('M118 360 L150 368 L222 414 H254', 'cold', { w: 9, dash: '4 10' }) +
        mover('M118 360 L150 368 L222 414 H254', mark('cold'), { k: 3, dur: 1, gap: 0.3, ease: 'in' }) +
        `<rect x="104" y="350" width="16" height="18" fill="${K.white}" stroke="${K.axis}" stroke-width="1.2"/>` +
        arrow('M160 392 L198 418', 'vel') + text(178, 350, 'penstock', { size: 11.5, weight: 700, anchor: 'middle' }) +
        text(112, 410, 'Wt → Wđ', { size: 10.5, weight: 700, fill: K.vel, anchor: 'end' }) + num(2, 96, 330)) +
      stage(3, glow(290, 386, 66, 62) + box(236, 330, 114, 110, { fill: '#fbfaf6' }) +
        box(248, 344, 40, 30, { r: 6 }) + text(268, 364, 'G', { size: 12, weight: 700, anchor: 'middle' }) +
        `<line x1="268" y1="374" x2="268" y2="400" stroke="${K.ink}" stroke-width="3"/>` + spin(wheel(268, 414, 14), 268, 414) +
        text(294, 363, 'generator', { size: 10.5, weight: 700 }) + text(290, 410, 'turbine', { size: 10.5, weight: 700 }) +
        arrow('M284 426 H354', 'cold') +
        wavy(332, 326, 30, 'up', 'hot') + text(352, 272, 'heat and\nsound', { size: 10.5, weight: 700, fill: K.hot, anchor: 'end', lh: 12 }) +
        lawTag(220, 446, 'in = useful + lost') + num(3, 236, 330, true)) +
      stage(4, `<path d="M300 122 L312 60 L324 122 M304 100 H320 M306 82 H318 M300 72 H324" fill="none" stroke="${K.axis}" stroke-width="2"/>` +
        pipe('M268 344 V202 M268 176 V122 H300', 'work', 2.5) + flow('M268 344 V202 M268 176 V122 H300', 'work', { w: 2.5 }) + `<rect x="258" y="176" width="20" height="26" rx="3" fill="${K.white}" stroke="${K.work}" stroke-width="1.5"/>` +
        text(284, 193, 'transformer', { size: 10, weight: 600, fill: K.work }) +
        pipe('M300 72 C318 82 338 82 354 76', 'axis', 1.5) + pipe('M324 72 C336 78 346 78 354 76', 'axis', 1.5) +
        arrow('M280 266 V228', 'work') + text(286, 252, 'electricity', { size: 10.5, weight: 700, fill: K.work }) +
        name(294, 92, 'power lines', 'to the grid', 'end') + num(4, 246, 56));
    return frame({ h: 490, label: 'Process diagram: how a hydroelectric dam turns the energy of stored water into electricity, in four stages', body });
  }
};
