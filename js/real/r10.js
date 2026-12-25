/* In real life 10: conservation of mechanical energy on a roller coaster (five stages along the track). */
import { K, frame, text, name, zoneBox, hatch, arrow, pipe, stage, num, glow, lawTag, march, mover, mark } from './rkit.js';

/* one car of the train at (x, y), turned by a degrees */
const car = (x, y, a) => `<g transform="rotate(${a} ${x} ${y})"><rect x="${x - 11}" y="${y - 13}" width="22" height="11" rx="3" fill="${K.hot}" stroke="${K.ink}" stroke-width="1.2"/>` +
  `<circle cx="${x - 5}" cy="${y - 1}" r="2.6" fill="${K.ink}"/><circle cx="${x + 5}" cy="${y - 1}" r="2.6" fill="${K.ink}"/></g>`;

export default {
  id: 'r10', rule: 'mech-energy-conservation', zone: 'energy',
  title: 'How a roller coaster runs without an engine', vi: 'Tàu lượn siêu tốc chạy mà không cần động cơ như thế nào',
  intro: 'After one lift to the top, a roller coaster train runs the whole track on the energy it was given there.',
  formula: 'W = Wđ + Wt', cycle: false,
  stages: [
    { name: 'Chain lift', vi: 'xích kéo lên dốc', text: 'The train is pulled slowly up the first hill by a chain driven by a motor. The work done by the chain is stored as gravitational potential energy, Wt = m g h.' },
    { name: 'First drop', vi: 'cú lao dốc đầu tiên', law: true, text: 'Gravity pulls the train down the steep drop. Wt turns into kinetic energy Wđ, and with friction ignored the mechanical energy W = Wđ + Wt stays the same, so the speed at the bottom is about v = √(2 g h).' },
    { name: 'Valley', vi: 'đáy dốc', text: 'At the lowest point Wt is smallest and Wđ is greatest, so the train moves fastest here.' },
    { name: 'Next hill', vi: 'con dốc tiếp theo', text: 'As the train climbs again, Wđ turns back into Wt and the train slows down. The hill is lower than the first one, because some energy has been lost to friction and air resistance.' },
    { name: 'Brakes', vi: 'đoạn phanh', text: 'At the end, magnetic brakes slow the train and its remaining kinetic energy is turned into heat.' }
  ],
  whole: 'If no energy were lost, the train could climb back to exactly its starting height; real trains always fall a little short.',
  good: [
    { h: 'Height sets the speed.', t: 'The potential energy given by the lift becomes kinetic energy on the drop, so, with friction ignored, engineers can work out the train\u2019s speed from the height alone.',
      src: { title: 'USC Illumin: Roller coasters', url: 'https://illumin.usc.edu/roller-coasters/' } },
    { h: 'The first hill is the tallest.', t: 'Because the cars lose some energy to friction and air drag, designers make the first hill the highest and add another lift only if a later drop must be taller.',
      src: { title: 'Purdue University Mechanical Engineering: The physics behind your favorite rollercoasters', url: 'https://engineering.purdue.edu/ME/News/the-physics-behind-your-favorite-rollercoasters' } },
    { h: 'Brakes that do not wear.', t: 'Magnetic brakes make no contact with the rail, so they do not wear down by friction, though friction brakes are still needed to hold a train still.',
      src: { title: 'Wikipedia: Brakes (roller coaster)', url: 'https://en.wikipedia.org/wiki/Brake_run' } }
  ],
  bad: [
    { h: 'Rollback.', t: 'If the train has too little energy to reach the top of a hill, it rolls backwards and must be stopped by brakes. Cold weather, which raises friction between the wheels and the track, and strong wind can cause it.',
      src: { title: 'Wikipedia: Rollback (roller coaster)', url: 'https://en.wikipedia.org/wiki/Rollback_(roller_coaster)' } },
    { h: 'Forgetting the losses.', t: 'The energy from the lift is slowly lost to friction between the train and the track, so a later hill as tall as the first one could never be climbed.',
      src: { title: 'HowStuffWorks: How roller coasters work', url: 'https://science.howstuffworks.com/engineering/structural/roller-coaster3.htm' } },
    { h: 'Too much speed in a tight loop.', t: 'The fast train at the bottom of a drop pushes riders with forces greater than their weight. Early circular loops gave riders up to about 10 g; clothoid (teardrop-shaped) loops cut this to about 3 g.',
      src: { title: 'USC Illumin: Roller coasters', url: 'https://illumin.usc.edu/roller-coasters/' } }
  ],
  para: 'The diagram shows how a roller coaster train travels round its track without an engine. [[Overall, there are five stages,]] from the chain lift to the brakes. [[To begin with,]] the train {{is pulled}} up the first hill by a chain, [[so]] it gains potential energy. [[Then]] it {{is released}} down the steep drop, where this energy {{is turned}} into kinetic energy. [[As a result,]] the train reaches its top speed in the valley. [[After that,]] it climbs a lower hill and slows down, [[since]] some energy {{has been lost}} to friction. [[Finally,]] the train {{is stopped}} by magnetic brakes.',
  words: ['roller-coaster', 'chain-lift', 'crest', 'magnetic-brake'],
  svg() {
    const track = 'M8 432 H40 L122 104 Q134 84 148 104 C168 140 176 418 212 418 C240 418 250 236 272 236 C292 236 300 404 322 404 H354';
    const sup = [[60, 352], [80, 272], [186, 300], [254, 300], [272, 240], [288, 300]];
    const body =
      zoneBox(4, 34, 352, 410, K.sea, 'One ride, one supply of energy', K.cold, 0.4) +
      hatch(4, 444, 352, 8) +
      sup.map(([x, y]) => `<line x1="${x}" y1="${y}" x2="${x}" y2="444" stroke="${K.greyLine}" stroke-width="2"/>`).join('') +
      `<line x1="134" y1="88" x2="352" y2="88" stroke="${K.muted}" stroke-width="1.2" stroke-dasharray="5 4"/>` +
      text(352, 82, 'starting height', { size: 10, fill: K.muted, anchor: 'end' }) +
      pipe(track, 'axis', 4) +
      stage(1, march('M42 426 L120 112', 'work', '3 4', 2, { speed: 16 }) + mover('M40 432 L122 104', mark('vel', 4.6), { dur: 1.6 }) +
        `<rect x="6" y="404" width="36" height="20" rx="4" fill="${K.white}" stroke="${K.work}" stroke-width="1.5"/>` + text(24, 418, 'motor', { size: 9.5, weight: 600, fill: K.work, anchor: 'middle' }) +
        car(72, 304, -76) + car(80, 272, -76) +
        name(100, 334, 'chain lift', 'work A in', 'start') + text(100, 364, 'Wt grows', { size: 10.5, weight: 700, fill: K.work }) + num(1, 114, 304)) +
      stage(2, glow(168, 216, 34, 100) + car(161, 168, 80) + car(165, 196, 82) + car(168, 226, 84) +
        arrow('M184 196 L190 246', 'vel') + text(194, 238, 'v', { size: 11.5, weight: 700, fill: K.vel }) +
        text(134, 66, 'crest: Wt greatest, v ≈ 0', { size: 10.5, weight: 700, fill: K.work, anchor: 'middle' }) +
        text(196, 152, 'Wt → Wđ', { size: 11.5, weight: 700, fill: K.vel }) +
        lawTag(190, 112, 'W = Wđ + Wt') + mover('M122 104 Q134 84 148 104 C168 140 176 418 212 418', mark('vel', 4.6), { dur: 1.5, ease: 'in' }) + num(2, 140, 132, true)) +
      stage(3, car(212, 414, 0) + mover('M212 418 C240 418 250 236 272 236', mark('vel', 4.6), { at: 0.3, dur: 1.3, ease: 'out' }) + text(212, 438, 'Wđ greatest, fastest', { size: 10.5, weight: 700, fill: K.vel, anchor: 'middle' }) +
        num(3, 212, 384)) +
      stage(4, car(272, 232, 0) + mover('M272 236 C292 236 300 404 322 404', mark('vel', 4.6), { at: 0.3, dur: 1.3, ease: 'in' }) + name(272, 172, 'next hill', 'lower than the first') + text(246, 272, 'Wđ → Wt', { size: 10.5, weight: 700, fill: K.work, anchor: 'end' }) +
        num(4, 236, 200)) +
      stage(5, mover('M322 404 H350', mark('vel', 4.6), { dur: 1.2, ease: 'out' }) + [320, 334, 348].map(x => `<rect x="${x - 4}" y="407" width="8" height="10" rx="1.5" fill="${K.force}"/>`).join('') +
        text(334, 429, 'brakes', { size: 11.5, weight: 700, anchor: 'middle' }) + text(334, 441, 'Wđ → heat', { size: 10, fill: K.muted, anchor: 'middle' }) + num(5, 338, 376));
    return frame({ h: 460, label: 'Process diagram: how a roller coaster train runs on the energy from its first lift, in five stages', body });
  }
};
