/* In real life 02: uniformly decelerated motion when a motorbike stops at a red light. */
import { K, frame, text, zoneBox, arrow, pipe, stage, num, glow, lawTag, mover, mark, ring } from './rkit.js';

/* a motorbike and rider seen from the side, wheels on the road at y; x is the middle of the bike */
const bike = (x, y) => `<g><circle cx="${x - 15}" cy="${y - 8}" r="8" fill="#fff" stroke="${K.axis}" stroke-width="2"/><circle cx="${x + 15}" cy="${y - 8}" r="8" fill="#fff" stroke="${K.axis}" stroke-width="2"/>` +
  `<path d="M${x - 15} ${y - 8} L${x - 4} ${y - 20} H${x + 8} L${x + 15} ${y - 8} M${x + 8} ${y - 20} L${x + 12} ${y - 28}" fill="none" stroke="${K.axis}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<path d="M${x - 6} ${y - 22} L${x - 2} ${y - 38} L${x + 10} ${y - 28}" fill="none" stroke="${K.ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${x}" cy="${y - 44}" r="6" fill="${K.ink}"/></g>`;
/* a measuring bracket under the road from x1 to x2 */
const bracket = (x1, x2, y, c) => pipe(`M${x1} ${y - 5} V${y} H${x2} V${y - 5}`, c, 1.6);

export default {
  id: 'r02', rule: 'uniform-acceleration-rule', zone: 'kinematics',
  title: 'How a motorbike stops at a red light', vi: 'Xe máy dừng lại trước đèn đỏ như thế nào',
  intro: 'A rider sees a red light, reacts, brakes evenly and stops before the stop line; the graph below shows the bike\u2019s velocity.',
  formula: 'v² − v₀² = 2as', cycle: false,
  stages: [
    { name: 'Seeing the red light', vi: 'nhìn thấy đèn đỏ', text: 'The light turns red and the rider sees it. The motorbike is still moving at its initial velocity v₀, for example 10 m/s (36 km/h).' },
    { name: 'Reaction time', vi: 'thời gian phản xạ', text: 'For the rider\u2019s reaction time (about 1 s) the brakes are not yet applied, so the bike keeps a constant velocity. Thinking distance = v₀t, about 10 m.' },
    { name: 'Braking', vi: 'hãm phanh', law: true, text: 'The brakes are applied and the bike slows with a constant deceleration (a < 0). The v–t graph is a straight line, and with v = 0 at the end, v² − v₀² = 2as gives the braking distance s = v₀² ÷ 2|a|: about 10 m when a = −5 m/s². Twice the speed needs four times the distance.' },
    { name: 'Stopped', vi: 'dừng hẳn', text: 'The motorbike comes to rest just before the stop line. Stopping distance = thinking distance + braking distance.' }
  ],
  whole: 'The area under the v–t graph is the distance travelled: the rectangle is the thinking distance and the triangle is the braking distance.',
  good: [
    { h: 'Yellow lights timed by physics.', t: 'Traffic engineers set the length of the yellow light from the approach speed, the drivers\u2019 reaction time and a comfortable deceleration. Good timing cuts red-light running and crashes.',
      src: { title: 'U.S. Federal Highway Administration: Yellow change intervals', url: 'https://highways.dot.gov/safety/proven-safety-countermeasures/yellow-change-intervals' } },
    { h: 'Lower speeds, much shorter stops.', t: 'Braking distance grows with the square of the speed, so even a small cut in speed shortens it a lot and gives the rider more time to avoid a crash.',
      src: { title: 'Brake (road safety charity): Stopping distances', url: 'https://www.brake.org.uk/get-involved/take-action/mybrake/knowledge-centre/speed/stopping-distances' } },
    { h: 'Grippy road surfaces.', t: 'Where vehicles often slow and stop, such as junction approaches and crossings, engineers lay a high-friction surface. More grip allows a bigger deceleration, so the braking distance is shorter.',
      src: { title: 'U.S. Federal Highway Administration: Pavement friction management', url: 'https://highways.dot.gov/safety/proven-safety-countermeasures/pavement-friction-management' } }
  ],
  bad: [
    { h: 'Speeding.', t: 'Doubling the speed from 20 to 40 mph makes the braking distance four times longer, and tripling it makes it nine times longer, just as s = v₀² ÷ 2|a| predicts.',
      src: { title: 'Georgia Department of Driver Services: Controlling speed', url: 'https://dds.georgia.gov/section-26' } },
    { h: 'Wet roads.', t: 'On a wet road the tyres grip less, so the deceleration is smaller. In one government table the braking distance at 80 km/h rises from 36 m on a dry road to 52 m on a wet one.',
      src: { title: 'Queensland Government: Stopping distances on wet and dry roads', url: 'https://www.qld.gov.au/transport/safety/road-safety/driving-safely/stopping-distances/graph' } },
    { h: 'A slow reaction.', t: 'Official tables assume a quick, alert reaction, but research puts the average thinking time nearer 1.5 s. Every extra second is spent at full speed, before braking even starts.',
      src: { title: 'Brake (road safety charity): Stopping distances', url: 'https://www.brake.org.uk/get-involved/take-action/mybrake/knowledge-centre/speed/stopping-distances' } }
  ],
  para: 'The diagram illustrates how a motorbike comes to a stop at a red traffic light, together with a graph of its velocity. [[Overall,]] the process has four stages and takes only a few seconds. [[To begin with,]] the light {{is seen}} by the rider while the bike is still moving at full speed. [[During the reaction time,]] no brakes {{are applied}}, so a short distance {{is covered}} at a constant velocity. [[Then]] the brakes {{are pressed}} and the bike slows down evenly, [[which is why]] the graph falls in a straight line. [[In the final stage,]] the motorbike stops just before the line, [[and]] the total stopping distance {{is made up}} of the thinking distance and the braking distance.',
  words: ['reaction-time', 'thinking-distance', 'braking-distance-real', 'stop-line'],
  svg() {
    const vlab = { size: 10.5, fill: K.vel, weight: 700 }, alab = { size: 10.5, fill: K.acc, weight: 700 };
    const body =
      zoneBox(6, 34, 348, 196, K.sun, 'On the road', '#8a6d00', 0.4) + zoneBox(6, 262, 348, 196, K.sea, 'Velocity–time graph', K.cold, 0.55) +
      /* the road, the stop line and the traffic light */
      `<rect x="6" y="160" width="348" height="22" fill="${K.grey}"/>` + pipe('M6 160 H354', 'axis', 2) +
      `<rect x="300" y="160" width="7" height="22" fill="#fff" stroke="${K.axis}" stroke-width="1"/>` +
      pipe('M334 160 V104', 'axis', 3) + `<rect x="324" y="52" width="20" height="54" rx="5" fill="${K.ink}"/>` +
      `<circle cx="334" cy="64" r="6" fill="${K.hot}"/><circle cx="334" cy="79" r="6" fill="#4a555e"/><circle cx="334" cy="94" r="6" fill="#4a555e"/>` +
      text(318, 66, 'red', { size: 10.5, fill: K.hot, weight: 700, anchor: 'end' }) +
      /* the graph's axes */
      arrow('M40 430 V278', 'axis', { w: 1.6 }) + arrow('M40 430 H344', 'axis', { w: 1.6 }) +
      text(48, 290, 'v', { size: 11.5, weight: 700, italic: true }) + text(340, 446, 't', { size: 11.5, weight: 700, italic: true, anchor: 'end' }) +
      text(34, 320, 'v₀', { ...vlab, anchor: 'end' }) + text(34, 434, '0', { size: 10.5, fill: K.muted, anchor: 'end' }) +
      stage(1, bike(44, 160) + num(1, 22, 84) +
        text(40, 88, 'rider sees\nthe red light', { size: 10.5, weight: 600, lh: 12 }) +
        arrow('M64 124 H96', 'vel') + text(100, 128, 'v₀', vlab) +
        `<circle cx="40" cy="316" r="4" fill="${K.vel}"/>` + mover('M70 171 H96', ring('vel'), { at: 0.2, dur: 1.2 })) +
      stage(2, bracket(44, 128, 200, 'vel') + text(86, 216, 'thinking distance', { size: 10, fill: K.vel, weight: 700, anchor: 'middle' }) +
        `<rect x="40" y="316" width="84" height="114" fill="${K.vel}" opacity=".16"/>` + pipe('M40 316 H124', 'vel', 3) + mover('M40 316 H124', mark('vel'), { dur: 1.5 }) + mover('M96 171 H176', ring('vel'), { dur: 1.5 }) +
        text(82, 362, 'reaction\ntime:\nconstant v', { size: 10, fill: K.vel, weight: 700, anchor: 'middle', lh: 12 }) +
        num(2, 82, 296)) +
      stage(3, glow(200, 360, 92, 58) + bike(178, 160) +
        arrow('M198 124 H222', 'vel') + text(226, 128, 'v', vlab) + arrow('M170 100 H138', 'warm') + text(166, 88, 'a (braking)', alab) +
        bracket(128, 296, 200, 'acc') + text(212, 216, 'braking distance s', { size: 10, fill: K.acc, weight: 700, anchor: 'middle' }) +
        `<path d="M124 316 L286 430 H124 Z" fill="${K.acc}" opacity=".18"/>` + pipe('M124 316 L286 430', 'acc', 3) + mover('M124 316 L286 430', mark('warm'), { dur: 1.6 }) + mover('M176 171 H292', ring('vel'), { dur: 1.6, ease: 'out' }) +
        text(150, 406, 'braking\ndistance', { size: 10, fill: '#a55a10', weight: 700, lh: 12 }) +
        lawTag(210, 316, 'v² − v₀² = 2as') + text(214, 354, 'straight line:\nconstant a', { size: 10, fill: '#a55a10', weight: 700, lh: 12 }) +
        num(3, 180, 296, true)) +
      stage(4, bike(276, 160) + num(4, 260, 84) +
        text(256, 112, 'stopped', { size: 10.5, weight: 600, anchor: 'end' }) +
        text(326, 196, 'stop line', { size: 10, fill: K.muted, anchor: 'middle' }) +
        `<circle cx="286" cy="430" r="4" fill="${K.ink}"/>` + text(294, 422, 'v = 0', { size: 10.5, weight: 700 }));
    return frame({ h: 470, label: 'Process diagram: how a motorbike stops at a red light, in four stages, with its velocity–time graph', body });
  }
};
