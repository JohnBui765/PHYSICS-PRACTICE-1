/* In real life 12: the molecular kinetic model of matter in clothes drying on a balcony (five stages). */
import { K, frame, text, name, zoneBox, hatch, arrow, wavy, stage, num, glow, lawTag, mover, mark, ring, wavyD } from './rkit.js';

/* a T-shirt hanging from the line at y = top, with two pegs */
function shirt(cx, top, fill, op = 1) {
  const p = [[-14, 0], [14, 0], [30, 12], [22, 26], [16, 20], [16, 62], [-16, 62], [-16, 20], [-22, 26], [-30, 12]];
  return `<path d="M${p.map(([x, y]) => `${cx + x} ${top + y}`).join(' L')} Z" fill="${fill}" fill-opacity="${op}" stroke="${K.axis}" stroke-width="1.5" stroke-linejoin="round"/>` +
    `<rect x="${cx - 13}" y="${top - 6}" width="5" height="11" rx="1.5" fill="${K.matter}"/><rect x="${cx + 8}" y="${top - 6}" width="5" height="11" rx="1.5" fill="${K.matter}"/>`;
}
const dot = (x, y, c = K.cold) => `<circle cx="${x}" cy="${y}" r="4.2" fill="${c}"/>`;

export default {
  id: 'r12', rule: 'kinetic-model-matter', zone: 'thermal',
  title: 'How clothes dry on a balcony', vi: 'Quần áo phơi ngoài ban công khô như thế nào',
  intro: 'Wet clothes are hung out in the sun and the breeze, and the water leaves them one molecule at a time.',
  formula: 'hotter → faster molecules', cycle: false,
  stages: [
    { name: 'Wet clothes hung out', vi: 'phơi quần áo ướt', text: 'The washed clothes are hung on a line. Liquid water is held between the fibres of the cloth.' },
    { name: 'Warmed by the sun', vi: 'nắng làm ấm', text: 'Sunlight and the warm air give heat to the wet cloth, so the temperature of the water in it rises.' },
    { name: 'The fastest molecules escape', vi: 'các phân tử nhanh nhất thoát ra', law: true, text: 'The water molecules move randomly all the time, and the hotter the water, the faster they move on average. Near the surface, the fastest ones have enough energy to break away from the attraction of the others and escape into the air as water vapour.' },
    { name: 'Vapour carried away', vi: 'gió mang hơi nước đi', text: 'The breeze carries the damp air away and brings drier air, so fewer vapour molecules land back on the cloth.' },
    { name: 'Dry clothes', vi: 'quần áo khô', text: 'When almost all the water molecules have escaped, the clothes are dry and can be taken in.' }
  ],
  whole: 'Evaporation happens at any temperature, not only at 100 °C: warmth, dry air and a breeze just make it faster.',
  good: [
    { h: 'Warmth speeds drying.', t: 'The warmer the water, the more molecules can break free, so a warm object dries faster even far below the boiling point of water.',
      src: { title: 'West Texas A&M University, Science Questions with Surprising Answers: hang-drying clothes', url: 'https://www.wtamu.edu/~cbaird/sq/2015/03/06/when-hang-drying-clothes-which-is-faster-indoors-or-outdoors/' } },
    { h: 'Moving air helps.', t: 'Air flowing past a wet surface carries the escaped water molecules away, so clothes in a breeze dry faster than clothes in still air.',
      src: { title: 'West Texas A&M University, Science Questions with Surprising Answers: hang-drying clothes', url: 'https://www.wtamu.edu/~cbaird/sq/2015/03/06/when-hang-drying-clothes-which-is-faster-indoors-or-outdoors/' } },
    { h: 'Free energy from the sun.', t: 'A tumble dryer uses a lot of electricity; drying clothes on a line instead saves a household money and cuts carbon dioxide emissions.',
      src: { title: 'University of Michigan SEAS: Clothes dryers and the bottom line', url: 'https://seas.umich.edu/news/clothes-dryers-and-bottom-line-switching-air-drying-can-save-hundreds' } }
  ],
  bad: [
    { h: 'Humid days.', t: 'When the air is already full of water vapour, many escaped molecules land back on the cloth, so the clothes dry much more slowly.',
      src: { title: 'West Texas A&M University, Science Questions with Surprising Answers: hang-drying clothes', url: 'https://www.wtamu.edu/~cbaird/sq/2015/03/06/when-hang-drying-clothes-which-is-faster-indoors-or-outdoors/' } },
    { h: 'Drying in a closed room.', t: 'The escaped water has to go somewhere: drying washing indoors adds many litres of water to a home each week, which condenses on cold walls and windows and can lead to black mould.',
      src: { title: 'Manchester City Council: Dampness, condensation and mould', url: 'https://www.manchester.gov.uk/dampness' } },
    { h: 'Over-drying in a machine.', t: 'A dryer that keeps heating after the clothes are dry wastes energy and wears the fabric; efficient dryers sense when the clothes are dry and stop.',
      src: { title: 'ENERGY STAR: Clothes dryers', url: 'https://www.energystar.gov/products/clothes_dryers' } }
  ],
  para: 'The diagram shows how wet clothes dry on a balcony. [[Overall, there are five stages,]] [[from]] hanging out the washing [[to]] taking in dry clothes. [[First,]] the wet clothes {{are hung}} on a line. [[Next,]] they {{are warmed}} by the sun, [[so]] the water molecules in the cloth move faster. [[At this stage,]] the fastest molecules escape from the surface as water vapour, [[and then]] the vapour {{is carried}} away by the breeze. [[Finally,]] once most of the water {{has been removed}}, the clothes are dry and {{can be taken}} in.',
  words: ['humidity', 'water-vapour', 'breeze', 'clothes-peg', 'damp'],
  svg() {
    const water = [[132, 412], [150, 418], [168, 410], [186, 418], [204, 410], [222, 416], [240, 412], [124, 430], [142, 436], [160, 430], [178, 436], [196, 430], [214, 436], [232, 430], [250, 434], [150, 450], [168, 446], [186, 452], [204, 446], [222, 450]];
    const body =
      zoneBox(4, 34, 352, 246, K.sun, 'Balcony', '#8a6d00', 0.3) +
      hatch(4, 34, 14, 254) + hatch(4, 280, 352, 8) +
      `<line x1="18" y1="246" x2="352" y2="246" stroke="${K.axis}" stroke-width="2.5"/>` +
      [40, 80, 120, 160, 200, 240, 280, 320].map(x => `<line x1="${x}" y1="246" x2="${x}" y2="280" stroke="${K.greyLine}" stroke-width="2"/>`).join('') +
      `<line x1="344" y1="104" x2="344" y2="246" stroke="${K.axis}" stroke-width="2.5"/><line x1="18" y1="104" x2="344" y2="104" stroke="${K.ink}" stroke-width="1.5"/>` +
      zoneBox(4, 310, 352, 172, K.sea, 'The cloth\u2019s surface, magnified', K.cold, 0.45) +
      stage(1, shirt(64, 104, K.cold, 0.55) +
        [52, 66, 80].map((x, i) => `<path d="M${x} ${176 + i * 4} q-3 5 0 7 q3 -2 0 -7z" fill="${K.cold}"/>`).join('') +
        name(64, 208, 'wet clothes', 'hung on a line') + mover('M66 186 V196', mark('cold', 2.6), { k: 2, dur: 0.7, gap: 0.5 }) + num(1, 22, 142)) +
      stage(2, `<circle cx="318" cy="58" r="15" fill="${K.sun}" stroke="#c9a400" stroke-width="1.5"/>` +
        [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<line transform="rotate(${a} 318 58)" x1="318" y1="36" x2="318" y2="30" stroke="#c9a400" stroke-width="2"/>`).join('') +
        arrow('M298 70 L222 104', 'hot') + arrow('M302 80 L252 126', 'hot') +
        text(288, 48, 'the sun warms\nthe clothes: Q in', { size: 10.5, weight: 700, fill: K.hot, anchor: 'end', lh: 12 }) + num(2, 160, 54)) +
      stage(3, glow(180, 396, 92, 64) + shirt(180, 104, K.cold, 0.25) +
        `<circle cx="190" cy="148" r="9" fill="none" stroke="${K.ink}" stroke-width="1.5"/><line x1="196" y1="155" x2="203" y2="162" stroke="${K.ink}" stroke-width="2.5"/>` +
        name(180, 190, 'drying', 'see below') +
        `<clipPath id="{u}-zc"><circle cx="186" cy="396" r="70"/></clipPath><circle cx="186" cy="396" r="70" fill="${K.white}"/><g clip-path="url(#{u}-zc)"><rect x="110" y="404" width="160" height="70" fill="${K.cold}" opacity=".18"/><rect x="110" y="456" width="160" height="20" fill="${K.sand}"/></g>` +
        `<circle cx="186" cy="396" r="70" fill="none" stroke="${K.ink}" stroke-width="2"/>` +
        water.filter(([x, y]) => Math.hypot(x - 186, y - 396) < 64).map(([x, y]) => dot(x, y)).join('') +
        dot(160, 370) + arrow('M160 364 L148 338', 'vel') + dot(206, 352) + arrow('M206 346 L210 334', 'vel') + dot(222, 380) + arrow('M226 375 L244 356', 'vel') +
        /* the fastest molecules leave the surface */
        mover('M160 370 L146 336', mark('cold'), { at: 0.1, dur: 1 }) + mover('M206 352 L211 330', mark('cold'), { at: 0.4, dur: 0.9 }) + mover('M222 380 L246 354', mark('cold'), { at: 0.7, dur: 0.9 }) +
        arrow('M168 410 l3 -8', 'vel') + arrow('M204 410 l-4 -7', 'vel') +
        text(262, 346, 'the fastest\nmolecules escape', { size: 10.5, weight: 700, fill: K.vel, lh: 12 }) +
        text(110, 444, 'slower ones\nstay behind', { size: 10.5, weight: 600, fill: K.cold, anchor: 'end', lh: 12 }) +
        lawTag(96, 470, 'hotter → faster molecules') + num(3, 120, 340, true)) +
      stage(4, [150, 214, 278].map(x => wavy(x, 230, 48, 'right', 'axis', { flow: true }) + mover(wavyD(x, 230, 44, 'right'), ring('cold'), { dur: 1.2, at: (x - 150) / 200 })).join('') +
        text(228, 218, 'a breeze carries the vapour away', { size: 10.5, weight: 700, fill: K.axis, anchor: 'middle' }) + num(4, 128, 232)) +
      stage(5, shirt(290, 104, K.white) + name(296, 190, 'dry clothes') + num(5, 244, 186));
    return frame({ h: 500, label: 'Process diagram: how wet clothes dry on a balcony, in five stages', body });
  }
};
