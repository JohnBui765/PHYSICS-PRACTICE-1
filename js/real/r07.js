/* In real life 07: Newton's third law when a drone takes off. */
import { K, frame, text, zoneBox, hatch, arrow, pipe, wavy, stage, num, glow, lawTag, mover, mark, ring } from './rkit.js';

/* a drone seen from the side, centred on (cx, cy), scaled by s; spin adds curved marks over the propellers */
function drone(cx, cy, s = 1, spin = false) {
  const a = 36 * s, r = 16 * s;
  const prop = x => `<rect x="${x - 3 * s}" y="${cy - 8 * s}" width="${6 * s}" height="${8 * s}" fill="${K.axis}"/><ellipse cx="${x}" cy="${cy - 9 * s}" rx="${r}" ry="${3 * s}" fill="${K.muted}"/>` +
    (spin ? `<path d="M${x - r * 0.8} ${cy - 15 * s} q${r * 0.8} ${-6 * s} ${r * 1.6} 0" fill="none" stroke="${K.muted}" stroke-width="1.3"/>` : '');
  return `<path d="M${cx - a} ${cy - 2 * s} H${cx + a}" stroke="${K.axis}" stroke-width="${3 * s}" stroke-linecap="round"/>` +
    `<rect x="${cx - 14 * s}" y="${cy - 6 * s}" width="${28 * s}" height="${12 * s}" rx="${4 * s}" fill="#fff" stroke="${K.axis}" stroke-width="1.6"/>` +
    `<path d="M${cx - 10 * s} ${cy + 6 * s} l${-5 * s} ${8 * s} M${cx + 10 * s} ${cy + 6 * s} l${5 * s} ${8 * s}" stroke="${K.axis}" stroke-width="${2 * s}" stroke-linecap="round"/>` +
    prop(cx - a) + prop(cx + a);
}
const f = { size: 10.5, fill: K.force, weight: 700, lh: 12 };

export default {
  id: 'r07', rule: 'newton-3-law', zone: 'forces',
  title: 'How a drone takes off', vi: 'Máy bay không người lái (drone) cất cánh như thế nào',
  intro: 'A small drone pushes air down with its propellers, and the air pushes it up.',
  formula: 'F₂₁ = −F₁₂', cycle: false,
  stages: [
    { name: 'Spinning up', vi: 'quay cánh quạt', text: 'The battery drives the motors, and the propellers start to spin while the drone is still on the ground.' },
    { name: 'Action and reaction', vi: 'lực và phản lực', law: true, text: 'The spinning propellers (1) push a large mass of air (2) downwards: F₁₂ acts on the air. By Newton\u2019s third law the air pushes the propellers upwards with a force of the same size, F₂₁ = −F₁₂, which acts on the drone. The two forces act on different objects, so they do not cancel.' },
    { name: 'Lift-off', vi: 'cất cánh', text: 'The motors spin faster until the upward thrust F is bigger than the weight P. The resultant force points up, so the drone accelerates off the ground.' },
    { name: 'Hovering', vi: 'bay lơ lửng', text: 'The motors slow a little until F = P. With no resultant force, the drone stays still in the air.' }
  ],
  whole: 'The drone can only push itself up by pushing something else down: with no air, as in space, propellers would give no thrust.',
  good: [
    { h: 'The lift-off rule.', t: 'A quadcopter rises only when the total lift is bigger than its weight, and it hovers when the two are equal, so designers choose motors and propellers with thrust to spare.',
      src: { title: 'NASA: The science behind quadcopters (student guide)', url: 'https://www.nasa.gov/wp-content/uploads/2020/05/aam-science-behind-quadcopters-reader-student-guide_0.pdf' } },
    { h: 'Opposite spins.', t: 'Each spinning propeller also pushes the body round the other way. Two propellers spin clockwise and two anticlockwise, so these turning effects cancel; changing their speeds turns the drone on purpose.',
      src: { title: 'NASA: The science behind quadcopters (student guide)', url: 'https://www.nasa.gov/wp-content/uploads/2020/05/aam-science-behind-quadcopters-reader-student-guide_0.pdf' } },
    { h: 'Push lots of air gently.', t: 'Thrust depends on how much air passes through the propellers each second and how much faster it leaves. Propellers work by accelerating a large mass of air by a small amount.',
      src: { title: 'NASA Glenn Research Center: Newton\u2019s third law (Beginner\u2019s Guide to Aeronautics)', url: 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/newtons-third-law-action-reaction/' } }
  ],
  bad: [
    { h: 'Overloading.', t: 'Too much weight reduces climb and the highest altitude, and an overloaded aircraft may not be able to leave the ground at all.',
      src: { title: 'Middle Tennessee State University (from FAA guidance): Loading and performance', url: 'https://mtsu.pressbooks.pub/suasuag/chapter/task-a-loading-and-performance/' } },
    { h: 'Hot, humid air.', t: 'On hot, humid days the air is less dense, so each turn of the propellers pushes less air and the aircraft performs below its standard. Pilots check this before they fly.',
      src: { title: 'U.S. National Weather Service: High density altitude', url: 'https://weather.gov/zse/HighDensityAltitude' } },
    { h: 'Dropping into its own downwash.', t: 'A rotor that descends fast and almost straight down can sink into the air it has just pushed down. In this \u201cvortex ring state\u201d the lift falls, and adding power can make it worse.',
      src: { title: 'SKYbrary: Vortex ring', url: 'https://skybrary.aero/articles/vortex-ring' } }
  ],
  para: 'The diagram shows how a small drone takes off from the ground and hovers. [[Overall,]] there are four stages, and the key one is the push between the propellers and the air. [[First,]] the motors {{are switched on}} and the propellers {{are made}} to spin. [[Next,]] air {{is pushed}} downwards by the propellers, [[and at the same time]] the air pushes the propellers upwards with an equal force. [[Once]] this upward force is greater than the drone\u2019s weight, the drone {{is lifted}} off the ground. [[Finally,]] the motors {{are slowed}} slightly [[until]] the two forces are balanced, and the drone hovers.',
  words: ['drone', 'propeller', 'thrust', 'downwash', 'hover'],
  svg() {
    const body =
      zoneBox(6, 34, 348, 396, K.sea, 'In the air', K.cold, 0.4) + hatch(6, 430, 348, 16) +
      /* the order of the stages */
      arrow('M40 352 V316', 'ink', { w: 1.8, flow: true, n: 1, at: 0.8, len: 1 }) + arrow('M206 302 L244 334', 'ink', { w: 1.8, flow: true, n: 2, at: 0.8, len: 1 }) + arrow('M300 282 V200', 'ink', { w: 1.8, flow: true, n: 3, at: 0.8, len: 1 }) +
      stage(1, drone(84, 414, 0.9, true) + `<rect x="${84 - 9}" y="${414 - 4}" width="18" height="6" rx="1.5" fill="${K.work}"/>` +
        text(20, 370, 'the battery drives\nthe motors: the\npropellers spin', { size: 10.5, weight: 600, lh: 12 }) + num(1, 150, 384)) +
      stage(2, glow(126, 178, 114, 116) + drone(126, 160, 1.6, true) +
        [54, 78, 174, 198].map(x => wavy(x, 172, 64, 'down', 'axis', { flow: true })).join('') +
        /* action and reaction: equal and opposite, at the same moment */
        mover('M126 140 V98', mark('force'), { k: 2, dur: 1, at: 0.2 }) + mover('M126 182 V224', mark('force'), { k: 2, dur: 1, at: 0.2 }) +
        text(68, 118, 'propeller', { size: 10, fill: K.muted, anchor: 'middle' }) + text(206, 254, 'downwash\n(air pushed\ndown)', { size: 10, fill: K.muted, lh: 11 }) +
        arrow('M126 140 V92', 'force', { w: 3 }) + text(134, 78, 'F₂₁: the air pushes\nthe drone up', f) +
        arrow('M126 182 V230', 'force', { w: 3 }) + text(126, 254, 'F₁₂: the propellers\npush the air down', { ...f, anchor: 'middle' }) +
        lawTag(86, 282, 'F₂₁ = −F₁₂') + num(2, 26, 66, true)) +
      stage(3, drone(296, 392, 0.9, true) + arrow('M296 380 V336', 'force', { w: 3 }) + arrow('M296 400 V424', 'force', { w: 3 }) +
        text(288, 350, 'F (thrust)', { ...f, anchor: 'end' }) + text(304, 422, 'P', f) +
        arrow('M330 368 V338', 'warm', { w: 2.2 }) + mover('M296 392 V344', ring('vel'), { at: 0.2, dur: 1.4, ease: 'in' }) + text(338, 358, 'a', { size: 11.5, weight: 700, fill: K.acc, italic: true }) +
        text(296, 316, 'F > P: it lifts off', { size: 10.5, weight: 600, anchor: 'middle' }) + num(3, 240, 408)) +
      stage(4, drone(300, 120, 0.9, true) + arrow('M300 108 V80', 'force', { w: 3 }) + arrow('M300 128 V156', 'force', { w: 3 }) +
        text(308, 88, 'F', f) + text(308, 154, 'P', f) +
        text(300, 180, 'F = P: it hovers', { size: 10.5, weight: 600, anchor: 'middle' }) + num(4, 252, 68)) ;
    return frame({ h: 452, label: 'Process diagram: how a drone takes off, in four stages', body });
  }
};
