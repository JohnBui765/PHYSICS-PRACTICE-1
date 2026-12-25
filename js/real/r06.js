/* In real life 06: Newton's second law in a lift going up (five phases of one journey). */
import { K, frame, text, zoneBox, arrow, pipe, stage, num, glow, lawTag, mover, mark } from './rkit.js';

/* the lift car, 40 × 50, top-left (x, y), with one passenger */
const liftCar = (x, y) => `<rect x="${x}" y="${y}" width="40" height="50" rx="4" fill="#fff" stroke="${K.axis}" stroke-width="1.6"/>` +
  `<circle cx="${x + 20}" cy="${y + 15}" r="5" fill="${K.ink}"/><path d="M${x + 20} ${y + 21} V${y + 40}" stroke="${K.ink}" stroke-width="5" stroke-linecap="round"/>`;
/* one phase: the car hanging on its rope, T up (length tl) and P down, the phase's name under it */
function phase(cx, top, tl, name, rel, a) {
  const x = cx - 20, bot = top + 50;
  return pipe(`M${cx} 66 V${top}`, 'axis', 1.6) + liftCar(x, top) +
    arrow(`M${cx} ${top} V${top - tl}`, 'force', { w: 3 }) + text(cx + 6, top - tl + 8, 'T', { size: 11.5, weight: 700, fill: K.force }) +
    arrow(`M${cx} ${bot} V${bot + 30}`, 'force', { w: 3 }) + text(cx + 6, bot + 26, 'P', { size: 11.5, weight: 700, fill: K.force }) +
    (a ? arrow(a > 0 ? `M${cx + 28} ${top + 36} V${top + 12}` : `M${cx + 28} ${top + 14} V${top + 38}`, 'warm', { w: 2.2 }) + text(cx + 26, a > 0 ? top + 48 : top + 10, 'a', { size: 11.5, weight: 700, fill: K.acc, italic: true, anchor: 'middle' }) : '') +
    text(cx, 378, name, { size: 10.5, weight: 700, anchor: 'middle', lh: 12 }) + (rel ? text(cx, 408, rel, { size: 10.5, fill: K.force, weight: 700, anchor: 'middle' }) : '');
}

export default {
  id: 'r06', rule: 'newton-2-law', zone: 'forces',
  title: 'How a lift carries people up a building', vi: 'Thang máy đưa người lên tầng như thế nào',
  intro: 'One journey up, in five phases: the rope\u2019s pull T and the weight P on the car, and the car\u2019s velocity below.',
  formula: 'T − P = ma', cycle: false,
  stages: [
    { name: 'At rest', vi: 'đứng yên', text: 'The car and its passengers wait at the ground floor. The tension in the hoist rope balances the weight: T = P.' },
    { name: 'Speeding up', vi: 'tăng tốc', law: true, text: 'The motor pulls harder than the weight, so the resultant force points up: T − P = ma, and T = m(g + a) > P. For a 1000 kg car with a = 1 m/s², T = 10 800 N while P = 9800 N. The passengers feel heavier.' },
    { name: 'Steady speed', vi: 'chuyển động đều', text: 'The car rises at constant velocity. The resultant force is zero again, so T = P.' },
    { name: 'Slowing down', vi: 'giảm tốc', text: 'Near the top floor T < P. The resultant force and the acceleration point down while the car is still moving up, so it slows; the passengers feel lighter.' },
    { name: 'Stopped', vi: 'dừng lại', text: 'The car stops level with the floor and the brake holds it: T = P again.' }
  ],
  whole: 'The rope pulls hardest while the car speeds up going up (or slows down going down), so that is what the ropes, motor and brakes are designed for.',
  good: [
    { h: 'A counterweight helps.', t: 'A counterweight as heavy as the car plus 40 to 50% of its rated load hangs on the other end of the ropes, so the lifting machine has far less work to do.',
      src: { title: 'TK Elevator Classroom on Demand: Counterweights', url: 'https://tkelevator.com/us-en/tools/classroom-on-demand/counterweights.html' } },
    { h: 'Gentle stops by design.', t: 'Even the buffers at the bottom of a shaft are designed to stop the car with a deceleration no greater than g, so the force on the people inside stays bearable.',
      src: { title: 'U.S. Mine Safety and Health Administration: Safe electrical design of mine elevator control systems', url: 'https://arlweb.msha.gov/s&hinfo/paper7.htm' } },
    { h: 'A brake for overspeed.', t: 'A governor watches the car\u2019s speed. If the car goes too fast, safety jaws grip the guide rails and stop it within a short distance.',
      src: { title: 'TK Elevator Classroom on Demand: Governor', url: 'https://www.tkelevator.com/us-en/tools/classroom-on-demand/governor-module.html' } }
  ],
  bad: [
    { h: 'Overloading.', t: 'More mass needs more force for the same acceleration (T = m(g + a)). Overloading is one of the conditions that can make a car run past the floor where it should stop.',
      src: { title: 'U.S. Mine Safety and Health Administration: Safe electrical design of mine elevator control systems', url: 'https://arlweb.msha.gov/s&hinfo/paper7.htm' } },
    { h: 'A runaway car.', t: 'If the drive or brake stops controlling the resultant force, the car keeps accelerating. In one mine lift the car reached about four times its rated speed and four passengers were hurt.',
      src: { title: 'U.S. Mine Safety and Health Administration: Safe electrical design of mine elevator control systems', url: 'https://arlweb.msha.gov/s&hinfo/paper7.htm' } },
    { h: 'Worn ropes.', t: 'Every start upwards pulls the ropes harder than the weight. Partly broken suspension ropes are one of the faults that can send a car too fast, which is why the governor and safety jaws exist.',
      src: { title: 'TK Elevator Classroom on Demand: Governor', url: 'https://www.tkelevator.com/us-en/tools/classroom-on-demand/governor-module.html' } }
  ],
  para: 'The diagram shows how a lift carries passengers from the ground floor to an upper floor. [[Overall,]] the journey can be divided into five phases. [[At the start,]] the car {{is held}} at rest, with the pull of the rope equal to its weight. [[Next,]] it {{is pulled}} upwards with a force greater than its weight, [[so]] it speeds up. [[After that,]] the car {{is raised}} at a steady speed, [[as]] the two forces are balanced again. [[As it nears the top,]] the pull {{is reduced}} below the weight and the car slows down. [[Finally,]] it stops level with the floor and {{is held}} there by the brake.',
  words: ['counterweight', 'hoist-rope', 'sheave', 'speed-up', 'slow-down'],
  svg() {
    const body =
      `<rect x="8" y="34" width="344" height="32" rx="8" fill="${K.grey}" stroke="${K.axis}" stroke-width="1.5"/>` +
      `<circle cx="28" cy="50" r="10" fill="#fff" stroke="${K.axis}" stroke-width="2"/><circle cx="28" cy="50" r="3" fill="${K.axis}"/>` +
      text(46, 54, 'machine room: motor and sheave', { size: 10.5, weight: 700 }) +
      pipe('M20 60 V150', 'axis', 1.6) + `<rect x="10" y="150" width="20" height="54" rx="3" fill="${K.axis}"/>` +
      text(27, 220, 'counter-\nweight', { size: 10, fill: K.muted, anchor: 'middle', lh: 11 }) +
      text(244, 100, 'hoist rope', { size: 10, fill: K.muted, anchor: 'end' }) +
      /* the velocity–time graph */
      zoneBox(8, 428, 344, 76, K.sea, '', '', 0.55) +
      arrow('M40 496 V436', 'axis', { w: 1.4 }) + arrow('M40 496 H348', 'axis', { w: 1.4 }) +
      text(46, 446, 'v', { size: 11.5, weight: 700, italic: true }) + text(344, 490, 't', { size: 11.5, weight: 700, italic: true, anchor: 'end' }) +
      stage(1, phase(70, 280, 30, 'at rest', 'T = P', 0) + pipe('M42 495 H100', 'vel', 3) + mover('M42 495 H100', mark('vel'), { dur: 1.6 }) + num(1, 39, 292)) +
      stage(2, glow(130, 312, 50, 110) + phase(130, 250, 48, 'speeding\nup', '', 1) + pipe('M100 495 L160 454', 'vel', 3) + mover('M100 495 L160 454', mark('vel'), { dur: 1.6 }) + mover('M158 298 V274', mark('warm'), { k: 2, dur: 1, ease: 'in' }) +
        lawTag(89, 394, 'T − P = ma') + num(2, 99, 262, true)) +
      stage(3, phase(190, 190, 30, 'steady\nspeed', 'T = P', 0) + pipe('M160 454 H220', 'vel', 3) + mover('M160 454 H220', mark('vel'), { dur: 1.6 }) + num(3, 159, 202)) +
      stage(4, phase(250, 130, 16, 'slowing\ndown', 'T < P', -1) + pipe('M220 454 L280 495', 'vel', 3) + mover('M220 454 L280 495', mark('vel'), { dur: 1.6 }) + num(4, 219, 142)) +
      stage(5, phase(310, 110, 30, 'stopped', 'T = P', 0) + pipe('M280 495 H340', 'vel', 3) + mover('M280 495 H340', mark('vel'), { dur: 1.6 }) + num(5, 343, 124));
    return frame({ h: 512, label: 'Process diagram: how a lift carries people up a building, in five phases', body });
  }
};
