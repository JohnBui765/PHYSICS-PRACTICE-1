/* In real life 05: Newton's first law (inertia) and the seat belt in a sudden stop. */
import { K, frame, text, zoneBox, hatch, arrow, pipe, stage, num, glow, lawTag, mover, mark } from './rkit.js';

/* a car seen from the side, driving to the right, its wheels on the road at (x, y); lean moves the passenger forward;
   crumple squashes the bonnet; belt: 'slack' or 'tight' */
function car(x, y, { lean = 0, crumple = 0, belt = 'slack' } = {}) {
  const f = x + 132 - crumple;
  const px = x + 62 + lean, head = `<circle cx="${px + 4}" cy="${y - 58}" r="7" fill="${K.ink}"/>`;
  const torso = `<path d="M${x + 58} ${y - 24} L${px + 2} ${y - 50}" stroke="${K.ink}" stroke-width="6" stroke-linecap="round"/>` +
    `<path d="M${x + 58} ${y - 24} H${x + 80} L${x + 84} ${y - 14}" fill="none" stroke="${K.ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  const strap = belt === 'tight' ? `<path d="M${px + 6} ${y - 50} L${x + 60} ${y - 26}" stroke="${K.force}" stroke-width="3"/>`
    : `<path d="M${x + 56} ${y - 52} Q${x + 70} ${y - 34} ${x + 60} ${y - 26}" fill="none" stroke="${K.muted}" stroke-width="2"/>`;
  return `<path d="M${x} ${y - 12} V${y - 34} L${x + 28} ${y - 38} L${x + 44} ${y - 66} H${x + 96} L${f - 14} ${y - 38} L${f} ${y - 34} V${y - 12} Z" fill="#fff" stroke="${K.axis}" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<path d="M${x + 50} ${y - 62} H${x + 92} L${f - 20} ${y - 40} H${x + 50} Z" fill="${K.sea}" opacity=".8"/>` +
    `<path d="M${x + 52} ${y - 22} V${y - 58}" stroke="${K.axis}" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M${f - 26} ${y - 38} L${f - 22} ${y - 30}" stroke="${K.axis}" stroke-width="4" stroke-linecap="round"/>` +
    torso + head + strap +
    `<circle cx="${x + 28}" cy="${y - 10}" r="10" fill="${K.axis}"/><circle cx="${f - 26}" cy="${y - 10}" r="10" fill="${K.axis}"/>`;
}
const road = (x, y, w) => pipe(`M${x} ${y} H${x + w}`, 'axis', 2);

export default {
  id: 'r05', rule: 'newton-1-law', zone: 'forces',
  title: 'How a seat belt protects a passenger in a crash', vi: 'Dây an toàn bảo vệ hành khách khi va chạm như thế nào',
  intro: 'Four moments in a sudden stop: the car stops, the passenger keeps going, and the belt stops the passenger.',
  formula: 'ΣF = 0 ⇒ v constant', cycle: false,
  stages: [
    { name: 'Driving at steady speed', vi: 'xe chạy đều', text: 'The car and the passenger move together at the same constant velocity v.' },
    { name: 'The impact', vi: 'va chạm', text: 'The car hits an obstacle. A large force acts on the car, and it is stopped in a fraction of a second; its bonnet is crushed.' },
    { name: 'The passenger keeps moving', vi: 'hành khách tiếp tục chuyển động', law: true, text: 'Almost no force acts on the passenger yet, so by Newton\u2019s first law (ΣF = 0) the body keeps moving forward at v. This is inertia: the passenger is not thrown forward; the car stops underneath them.' },
    { name: 'The belt stops the passenger', vi: 'dây an toàn giữ hành khách lại', text: 'The belt tightens and pulls back on the chest and hips. This force stops the passenger over a longer distance than the dashboard or windscreen would, so the force is smaller.' }
  ],
  whole: 'A force is needed to change the passenger\u2019s velocity; the only question is whether it comes from the belt or from the windscreen.',
  good: [
    { h: 'Lives saved.', t: 'In a passenger car, wearing a seat belt in the front seat cuts the risk of being killed in a crash by 45%.',
      src: { title: 'U.S. National Highway Traffic Safety Administration: Seat belts', url: 'https://www.nhtsa.gov/vehicle-safety/seat-belts' } },
    { h: 'Pretensioners.', t: 'A small device tightens the belt the instant a crash begins, so the belt starts to hold the passenger before the body has moved forward.',
      src: { title: 'Insurance Institute for Highway Safety: Seat belts', url: 'https://www.iihs.org/research-topics/seat-belts' } },
    { h: 'Force limiters.', t: 'Force limiters let a little webbing spool out before the belt\u2019s force gets too high, so the passenger is stopped over a slightly longer distance by a smaller force.',
      src: { title: 'Insurance Institute for Highway Safety: Seat belts', url: 'https://www.iihs.org/research-topics/seat-belts' } }
  ],
  bad: [
    { h: 'No belt at all.', t: 'Without a belt the body keeps moving until it hits the inside of the car, or it is thrown out. Being thrown out of the vehicle is almost always deadly.',
      src: { title: 'U.S. National Highway Traffic Safety Administration: Seat belts', url: 'https://www.nhtsa.gov/vehicle-safety/seat-belts' } },
    { h: 'An unbelted back-seat passenger.', t: 'An unbelted passenger in the back keeps moving too, into the people in front. In one study this raised the risk of death for a belted driver by more than double.',
      src: { title: 'Insurance Institute for Highway Safety: Seat belts', url: 'https://www.iihs.org/research-topics/seat-belts' } },
    { h: 'The belt in the wrong place.', t: 'The lap belt must lie across the hips, not the stomach, and the shoulder belt across the chest, never behind the back or under an arm. Otherwise the force goes to soft parts of the body.',
      src: { title: 'U.S. National Highway Traffic Safety Administration: Seat belts', url: 'https://www.nhtsa.gov/vehicle-safety/seat-belts' } }
  ],
  para: 'The diagram illustrates what happens to a belted passenger when a car stops suddenly. [[Overall,]] the process has four stages and lasts less than a second. [[At first,]] the car and its passenger {{are carried}} along together at a steady speed. [[Then]] the car hits an obstacle and {{is stopped}} almost at once. [[At this point,]] the passenger keeps moving forward, [[because]] almost no force {{is exerted}} on the body yet. [[Finally,]] the seat belt tightens across the chest and hips, [[and as a result]] the passenger {{is brought}} to a stop before hitting the dashboard or the windscreen.',
  words: ['seat-belt', 'dashboard', 'windscreen', 'bonnet'],
  svg() {
    const vl = { size: 10.5, fill: K.vel, weight: 700 }, lab = { size: 10.5, weight: 600, lh: 12 };
    const body = '<g transform="translate(0 -26)">' +
      stage(1, zoneBox(8, 40, 162, 202, K.sun, '', '', 0.4) + road(14, 186, 150) + car(22, 186) +
        arrow('M104 90 H144', 'vel') + mover('M104 90 H140', mark('vel'), { k: 2, dur: 1 }) + text(148, 94, 'v', vl) +
        pipe('M136 114 L128 126', 'greyLine', 1.2) + text(132, 112, 'windscreen', { size: 10, fill: K.muted, anchor: 'end' }) +
        text(40, 60, 'car and passenger\nmove at a steady v', lab) +
        text(16, 212, 'the belt is loose', { size: 10.5, fill: K.muted }) + num(1, 22, 58)) +
      arrow('M172 140 H188', 'ink', { flow: true, n: 1, at: 0.8, len: 1 }) +
      stage(2, zoneBox(192, 40, 162, 202, K.rose, '', '', 0.4) + road(196, 186, 130) + hatch(334, 102, 14, 84) + car(210, 186, { crumple: 8 }) +
        `<path d="M334 152 l-5 6 l5 6 l-5 6" fill="none" stroke="${K.hot}" stroke-width="2"/>` +
        text(224, 60, 'the car hits an\nobstacle and stops', lab) +
        text(326, 212, 'bonnet crushed;\nthe car: v = 0', { ...lab, anchor: 'end' }) + num(2, 206, 58)) +
      arrow('M272 246 V268', 'ink', { flow: true, n: 2, at: 0.8, len: 1 }) +
      stage(3, zoneBox(192, 274, 162, 202, K.rose, '', '', 0.4) + glow(272, 372, 80, 70) + road(196, 420, 130) + hatch(334, 336, 14, 84) + car(210, 420, { crumple: 8, lean: 16 }) +
        arrow('M290 344 H320', 'vel') + mover('M290 344 H316', mark('vel'), { k: 3, dur: 0.9 }) + text(286, 348, 'v', { ...vl, anchor: 'end' }) +
        text(224, 294, 'the passenger keeps\nmoving forward', lab) +
        lawTag(212, 442, 'ΣF = 0 ⇒ v constant') + num(3, 206, 292, true)) +
      arrow('M188 376 H172', 'ink', { flow: true, n: 3, at: 0.8, len: 1 }) +
      stage(4, zoneBox(8, 274, 162, 202, K.lilac, '', '', 0.5) + road(14, 420, 130) + hatch(150, 336, 14, 84) + car(26, 420, { crumple: 8, lean: 6, belt: 'tight' }) +
        arrow('M102 354 H76', 'force') + mover('M102 354 H80', mark('force'), { k: 2, dur: 0.9, ease: 'out' }) + text(72, 358, 'F (belt)', { size: 10.5, fill: K.force, weight: 700, anchor: 'end' }) +
        text(40, 294, 'the seat belt pulls\nback and stops the\npassenger', lab) +
        text(16, 446, 'no hitting the dashboard\nor the windscreen', { size: 10.5, fill: K.muted, lh: 12 }) + num(4, 22, 292)) + '</g>';
    return frame({ h: 460, label: 'Process diagram: how a seat belt protects a passenger in a crash, in four stages', body });
  }
};
