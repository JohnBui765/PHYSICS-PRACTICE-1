/* In real life 04: the independence of the horizontal and vertical motions in a garden sprinkler's jet. */
import { K, frame, text, zoneBox, arrow, pipe, stage, num, glow, lawTag, flow, march, mover, mark } from './rkit.js';

/* a pop-up sprinkler head standing on the lawn at (x, y) */
const head = (x, y) => `<rect x="${x - 6}" y="${y - 12}" width="12" height="12" rx="2" fill="#fff" stroke="${K.axis}" stroke-width="1.5"/><rect x="${x - 3}" y="${y - 17}" width="6" height="6" rx="1.5" fill="${K.axis}"/>`;

export default {
  id: 'r04', rule: 'projectile-independence', zone: 'kinematics',
  title: 'How a garden sprinkler waters a lawn', vi: 'Vòi phun tưới cỏ hoạt động như thế nào',
  intro: 'Water is pushed to a sprinkler, shot into the air as a jet and lands on the lawn some metres away.',
  formula: 'L = v₀² sin 2α ÷ g', cycle: false,
  stages: [
    { name: 'Water supply', vi: 'cấp nước', text: 'Water from the mains is pushed along a pipe under the lawn to the sprinkler, under pressure.' },
    { name: 'Leaving the nozzle', vi: 'ra khỏi đầu phun', text: 'The water is forced out of the nozzle as a jet, with speed v₀ at an angle α above the horizontal: vx = v₀ cos α and vy = v₀ sin α.' },
    { name: 'Flight', vi: 'bay trong không khí', law: true, text: 'The two motions are independent. Horizontally no force acts (air resistance is small), so vx stays the same. Vertically the water is accelerated by gravity: vy falls by 9.8 m/s every second, is zero at the top, then grows downwards. The jet lands at a range L = v₀² sin 2α ÷ g.' },
    { name: 'Landing', vi: 'rơi xuống', text: 'The droplets land on the lawn about L from the nozzle, just reaching the next sprinkler head, so no strip of lawn is left dry.' }
  ],
  whole: 'The time in the air is set by the vertical motion alone; the horizontal speed only decides how far the water goes in that time.',
  good: [
    { h: 'Head-to-head spacing.', t: 'Sprinklers are spaced so that the water from each one at least reaches its neighbours. Knowing the range of the jet lets designers place the heads for even watering.',
      src: { title: 'Utah State University Extension: Maintaining and improving irrigation uniformity', url: 'https://extension.usu.edu/irrigation/research/maintaining-and-improving-irrigation-application-uniformity-in-sprinkler-and-drip-systems.php' } },
    { h: 'Water stays on the grass.', t: 'Heads are placed and aimed so that the spray stops just short of paths and drives, instead of landing on concrete.',
      src: { title: 'Rain Bird: Where to place sprinkler heads in your yard', url: 'https://store.rainbird.com/how-to-know-where-to-place-sprinkler-heads-in-your-yard' } },
    { h: 'Big drops fly truer.', t: 'Larger droplets resist the wind better, so the jet stays closer to its ideal path and more water lands where it was aimed.',
      src: { title: 'University of Nebraska–Lincoln CropWatch: Choosing a sprinkler package for windy conditions', url: 'https://cropwatch.unl.edu/choosing-right-sprinkler-package-windy-conditions/' } }
  ],
  bad: [
    { h: 'Too much pressure.', t: 'Too much pressure breaks the jet into fine droplets that do not travel far, so too much water falls near the sprinkler and too little far from it.',
      src: { title: 'Utah State University Extension: Maintaining and improving irrigation uniformity', url: 'https://extension.usu.edu/irrigation/research/maintaining-and-improving-irrigation-application-uniformity-in-sprinkler-and-drip-systems.php' } },
    { h: 'Wind drift.', t: 'Fine droplets are easily blown off their path. Wind drift can waste more water than evaporation and leaves the watering uneven.',
      src: { title: 'University of Nebraska–Lincoln CropWatch: Choosing a sprinkler package for windy conditions', url: 'https://cropwatch.unl.edu/choosing-right-sprinkler-package-windy-conditions/' } },
    { h: 'Heads too far apart.', t: 'If the heads are further apart than the range of the jet, the middle of the gap is not reached and dries out.',
      src: { title: 'Rain Bird: Where to place sprinkler heads in your yard', url: 'https://store.rainbird.com/how-to-know-where-to-place-sprinkler-heads-in-your-yard' } }
  ],
  para: 'The diagram shows how a garden sprinkler waters a lawn. [[There are four stages]], from the water supply to the moment the water lands. [[First,]] water from the mains {{is pushed}} along an underground pipe to the sprinkler. [[Next,]] it {{is forced}} out of the nozzle as a jet, at an angle above the ground. [[While it is in the air,]] its horizontal speed stays the same, [[whereas]] its vertical motion {{is controlled}} by gravity, [[so]] the jet rises, slows and falls in a curve. [[Finally,]] the droplets land several metres away, and the lawn {{is watered}} as far as the next sprinkler head.',
  words: ['sprinkler', 'nozzle', 'jet', 'droplet'],
  svg() {
    const vl = { size: 10.5, fill: K.vel, weight: 700 };
    /* the jet: a parabola from the nozzle (66, 272) to (310, 272); peak (188, 185) */
    const body =
      zoneBox(6, 34, 348, 246, K.sea, 'In the air', K.cold, 0.45) + zoneBox(6, 280, 348, 132, K.leaf, '', '', 0.6) +
      pipe('M6 280 H354', 'axis', 2) +
      text(196, 404, 'LAWN', { size: 11, weight: 700, fill: '#3f7a35', anchor: 'middle' }).replace('<text ', '<text letter-spacing=".08em" ') +
      stage(1, `<rect x="14" y="312" width="18" height="34" rx="3" fill="${K.grey}" stroke="${K.axis}" stroke-width="1.5"/>` +
        pipe('M32 338 H60 V286', 'cold', 5) + flow('M32 338 H60 V286', 'cold', { w: 5 }) + arrow('M36 352 H54', 'cold', { w: 2 }) +
        text(14, 370, 'tap: water under\npressure', { size: 10.5, weight: 600, lh: 12 }) + num(1, 23, 298)) +
      stage(2, head(60, 280) + arrow('M66 268 L94 228', 'vel', { w: 2.6 }) + mover('M62 270 L92 230', mark('cold'), { k: 2, dur: 0.9 }) + text(76, 236, 'v₀', { ...vl, anchor: 'end' }) +
        pipe('M66 268 H88', 'greyLine', 1.2) + `<path d="M84 268 A18 18 0 0 0 76 254" fill="none" stroke="${K.ink}" stroke-width="1.2"/>` + text(92, 262, 'α', { size: 11, italic: true }) +
        text(76, 300, 'nozzle: the jet leaves\nat speed v₀, angle α', { size: 10.5, weight: 600, lh: 12 }) + num(2, 36, 246)) +
      stage(3, glow(188, 190, 116, 66) +
        march('M66 272 Q188 98 310 272', 'cold', '1 7', 3, { cap: true, len: 1.8 }) + mover('M66 272 Q188 98 310 272', mark('cold'), { k: 3, dur: 1.5, gap: 0.3 }) +
        /* velocity components at three points: vx the same, vy up, zero, down */
        arrow('M127 207 H157', 'vel') + arrow('M127 207 V185', 'vel') + text(122, 182, 'vy', { ...vl, anchor: 'end' }) + text(160, 222, 'vx', vl) +
        arrow('M188 185 H218', 'vel') + text(222, 182, 'vx', vl) + text(188, 174, 'vy = 0', { ...vl, anchor: 'middle' }) +
        arrow('M249 207 H279', 'vel') + arrow('M249 207 V229', 'vel') + text(244, 236, 'vy', { ...vl, anchor: 'end' }) + text(283, 204, 'vx', vl) +
        arrow('M188 194 V222', 'warm') + text(194, 218, 'g', { size: 11.5, weight: 700, fill: K.acc, italic: true }) +
        text(188, 62, 'in flight: vx stays the same,\nvy changes by g every second', { size: 10.5, weight: 600, anchor: 'middle', lh: 12 }) +
        lawTag(118, 90, 'L = v₀² sin 2α ÷ g') + num(3, 188, 136, true)) +
      stage(4, head(316, 280) + mover('M292 246 Q300 252 304 268', mark('cold', 2.8), { k: 3, dur: 0.6, gap: 0.3 }) + [296, 306, 318, 326].map((x, i) => `<circle cx="${x}" cy="${268 - (i % 2) * 6}" r="2.6" fill="${K.cold}"/>`).join('') +
        pipe('M66 324 V332 H310 V324', 'axis', 1.4) + text(188, 348, 'range L', { size: 10.5, weight: 700, anchor: 'middle' }) +
        text(344, 372, 'droplets land near\nthe next head', { size: 10.5, weight: 600, anchor: 'end', lh: 12 }) + num(4, 330, 214));
    return frame({ h: 420, label: 'Process diagram: how a garden sprinkler waters a lawn, in four stages', body });
  }
};
