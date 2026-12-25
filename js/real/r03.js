/* In real life 03: free fall on a drop-tower ride at a theme park. */
import { K, frame, text, zoneBox, hatch, arrow, pipe, stage, num, glow, lawTag, mover, mark } from './rkit.js';

/* the gondola: a seat box at (x, y) with two riders' heads; o = opacity for the "photo" positions in free fall */
const car = (x, y, o = 1) => `<g opacity="${o}"><circle cx="${x + 10}" cy="${y - 6}" r="5" fill="${K.ink}"/><circle cx="${x + 24}" cy="${y - 6}" r="5" fill="${K.ink}"/>` +
  `<rect x="${x}" y="${y}" width="34" height="20" rx="4" fill="#fff" stroke="${K.axis}" stroke-width="1.6"/><path d="M${x + 4} ${y + 6} H${x + 30}" stroke="${K.axis}" stroke-width="2"/></g>`;

export default {
  id: 'r03', rule: 'free-fall-law', zone: 'kinematics',
  title: 'How a drop-tower ride works', vi: 'Trò chơi tháp rơi tự do hoạt động như thế nào',
  intro: 'Riders are lifted up a tall tower, dropped in free fall and stopped by magnetic brakes near the ground.',
  formula: 'v = gt, h = ½gt²', cycle: false,
  stages: [
    { name: 'Lifting', vi: 'kéo lên', text: 'The gondola, with the riders strapped in, is pulled slowly up the tower by a cable at a steady speed.' },
    { name: 'Holding and release', vi: 'giữ và thả', text: 'The gondola is held at the top for a few seconds and then released from rest (v₀ = 0).' },
    { name: 'Free fall', vi: 'rơi tự do', law: true, text: 'Only gravity acts (air resistance is small), so the gondola falls with acceleration g = 9.8 m/s². Its speed grows by 9.8 m/s every second, v = gt, and the distance fallen grows with t²: h = ½gt². After 3 s it has fallen about 44 m and moves at about 29 m/s (over 100 km/h). The riders feel weightless.' },
    { name: 'Magnetic braking', vi: 'phanh từ', text: 'Metal fins on the gondola pass between magnets on the tower, and eddy currents are induced in them. The magnetic force acts upwards, so the gondola slows down quickly but smoothly.' },
    { name: 'Stop and unloading', vi: 'dừng và cho khách xuống', text: 'A final brake brings the gondola to rest at the bottom, and the riders are let out.' }
  ],
  whole: 'The height of the free-fall section sets the top speed: v² = 2gh, so the brakes must be long enough to take that speed away gently.',
  good: [
    { h: 'Weightlessness on demand.', t: 'Engineers use drop towers as laboratories: a 24 m drop gives 2.2 s of near-weightlessness, just as h = ½gt² predicts, for testing experiments before they fly in space.',
      src: { title: 'NASA Glenn Research Center: 2.2 Second Drop Tower', url: 'https://www.nasa.gov/centers-and-facilities/glenn/2-2-second-drop-tower' } },
    { h: 'Brakes that need no power.', t: 'Permanent-magnet (eddy-current) brakes work without electricity, and their force grows with speed, so they brake hardest when the car falls fastest.',
      src: { title: 'Tech Briefs (H2W Technologies): Failsafe linear magnetic brakes', url: 'https://www.techbriefs.com/component/content/article/34113-failsafe-linear-magnetic-brakes' } },
    { h: 'Nothing rubs.', t: 'The metal fin passes between the magnets without touching them; the braking comes from electric currents induced in the fin, so there are no brake pads to wear out.',
      src: { title: 'Google Patents: EP1244565B1, apparatus including an eddy-current braking system', url: 'https://patents.google.com/patent/EP1244565B1' } }
  ],
  bad: [
    { h: 'Magnets alone never stop it.', t: 'Magnetic braking fades as the speed falls, so the exit speed is never exactly zero. A second brake is needed to bring the gondola to rest.',
      src: { title: 'Tech Briefs (H2W Technologies): Failsafe linear magnetic brakes', url: 'https://www.techbriefs.com/component/content/article/34113-failsafe-linear-magnetic-brakes' } },
    { h: 'A braking zone that is too short.', t: 'The speed after the drop is fixed by v = gt. Taking it away over too short a distance needs a huge deceleration, so ride design standards set limits on the accelerations riders feel.',
      src: { title: 'ASTM F2291: Standard practice for design of amusement rides and devices', url: 'https://store.astm.org/f2291-26b.html' } },
    { h: 'Restraints must be checked.', t: 'Riders are held only by their seats and restraints. On one drop tower, a state report found that a seat\u2019s safety sensors had been adjusted so the ride ran with the harness too loose, and a rider fell and died.',
      src: { title: 'CBS News: report on the Orlando FreeFall drop tower', url: 'https://www.cbsnews.com/news/tyre-sampson-death-icon-park-manual-adjustment-ride-unsafe' } }
  ],
  para: 'The diagram shows the five stages of a ride on a drop tower at a theme park. [[Overall,]] the riders are raised slowly, dropped quickly and then stopped near the ground. [[First,]] the gondola {{is pulled}} up the tower by a cable at a steady speed. [[Once it reaches the top,]] it {{is held}} for a few seconds and [[then]] {{released}}. [[During the free fall,]] it {{is accelerated}} by gravity alone, [[so]] its speed rises by about 9.8 m/s every second. [[Near the bottom,]] the gondola {{is slowed down}} by magnetic brakes on the tower. [[Finally,]] it {{is brought}} to rest and the riders {{are let out}}.',
  words: ['drop-tower', 'gondola', 'fin', 'eddy-current'],
  svg() {
    const vl = { size: 10.5, fill: K.vel, weight: 700 };
    const body =
      zoneBox(6, 34, 348, 458, K.sea, 'Drop tower', K.cold, 0.35) +
      /* the tower, its top and the ground */
      `<rect x="140" y="52" width="20" height="440" fill="${K.grey}" stroke="${K.axis}" stroke-width="1.5"/><rect x="132" y="42" width="36" height="12" rx="3" fill="${K.axis}"/>` +
      hatch(6, 492, 348, 16) + `<rect x="196" y="482" width="70" height="10" fill="${K.grey}" stroke="${K.axis}" stroke-width="1"/>` +
      stage(1, car(102, 430) + arrow('M92 414 V160', 'vel') + mover('M92 414 V166', mark('vel'), { dur: 1.6 }) +
        text(86, 286, 'lifted\nslowly\nat a\nsteady\nspeed', { size: 10.5, weight: 600, anchor: 'end', lh: 12 }) + num(1, 76, 440)) +
      stage(2, car(162, 64) + num(2, 120, 76) +
        text(216, 54, 'gondola held at the top,\nthen released: v₀ = 0', { size: 10.5, weight: 600, lh: 12 })) +
      stage(3, glow(206, 220, 92, 140) +
        car(162, 99, 0.45) + car(162, 188, 0.45) + car(162, 335, 0.6) +
        arrow('M202 106 V118', 'vel') + arrow('M202 196 V218', 'vel') + arrow('M202 342 V374', 'vel', { w: 2.8 }) +
        text(216, 100, 't = 1 s: fallen 4.9 m\nv = 9.8 m/s', { ...vl, lh: 12 }) +
        text(216, 190, 't = 2 s: fallen 19.6 m\nv = 19.6 m/s', { ...vl, lh: 12 }) +
        text(216, 332, 't = 3 s: fallen 44.1 m\nv = 29.4 m/s', { ...vl, lh: 12 }) +
        arrow('M178 136 V160', 'warm') + text(172, 154, 'g', { size: 11.5, weight: 700, fill: K.acc, anchor: 'end', italic: true }) +
        text(216, 138, 'free fall: riders\nfeel weightless', { size: 10.5, weight: 600, lh: 12 }) +
        lawTag(212, 262, 'v = gt, h = ½gt²') + mover('M150 82 V366', mark('vel', 4), { at: 0.1, dur: 1.5, ease: 'in' }) + num(3, 120, 220, true)) +
      stage(4, [372, 392, 412, 432].map(y => `<rect x="148" y="${y}" width="10" height="12" rx="2" fill="${K.axis}"/>`).join('') +
        car(162, 392) + arrow('M180 446 V418', 'force') + text(174, 440, 'F', { size: 11.5, weight: 700, fill: K.force, anchor: 'end' }) + mover('M150 366 V452', mark('vel', 4), { dur: 1.5, ease: 'out' }) +
        text(216, 392, 'magnetic brakes:\nmetal fins pass the\nmagnets; eddy\ncurrents slow them', { size: 10.5, weight: 600, lh: 12 }) + num(4, 120, 396)) +
      stage(5, car(162, 462) + num(5, 250, 460) +
        text(268, 456, 'stops; riders\nget off', { size: 10.5, weight: 600, lh: 12 }));
    return frame({ h: 516, label: 'Process diagram: how a drop-tower ride works, in five stages', body });
  }
};
