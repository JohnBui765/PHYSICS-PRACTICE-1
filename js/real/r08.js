/* In real life 08: friction in anti-lock brakes (ABS): the tyre is kept rolling, just short of sliding. */
import { K, frame, text, zoneBox, hatch, arrow, pipe, stage, num, glow, lawTag, flow, march, mover, mark } from './rkit.js';

export default {
  id: 'r08', rule: 'friction-law', zone: 'forces',
  title: 'How anti-lock brakes stop a car', vi: 'Hệ thống chống bó cứng phanh (ABS) dừng xe như thế nào',
  intro: 'In an emergency stop, ABS keeps easing and re-applying the brakes so that the tyres keep their grip on the road.',
  formula: 'static max > Fms = μN', cycle: false,
  stages: [
    { name: 'Braking hard', vi: 'phanh gấp', text: 'The driver presses the brake pedal hard, and the brake fluid carries the pressure to the brake on each wheel.' },
    { name: 'A wheel starts to lock', vi: 'bánh xe sắp bị bó cứng', text: 'A wheel-speed sensor notices that one wheel is slowing much faster than the car: it is about to stop turning and skid.' },
    { name: 'Easing the brake', vi: 'nhả bớt phanh', text: 'The control unit opens a valve to lower the pressure on that wheel for an instant; then the pump raises it again. This is repeated up to about 40 times a second.' },
    { name: 'Grip again', vi: 'bám đường trở lại', law: true, text: 'While the tyre still rolls, the part touching the road does not slide over it, so static friction acts. Static friction can grow to a maximum that is larger than sliding friction Fms = μN. Kept at a small slip, the tyre gives the biggest braking force and the car can still be steered; a locked, sliding tyre gives less force and no steering.' }
  ],
  whole: 'ABS does not make friction bigger; it keeps the tyre in the region where friction is biggest, instead of letting it fall to sliding friction.',
  good: [
    { h: 'Steering while braking.', t: 'Locked wheels cannot steer the car. ABS keeps the wheels turning, so the driver can steer during an emergency stop.',
      src: { title: 'Bosch Mobility: Antilock braking system (ABS)', url: 'https://bosch-mobility.com/en/solutions/driving-safety/antilock-braking-system/' } },
    { h: 'The best amount of slip.', t: 'ABS aims to keep each wheel\u2019s slip between about 10% and 30%, where the tyre gives the most deceleration without a total loss of steering.',
      src: { title: 'Clemson University CVEL: Automotive braking systems', url: 'https://cecas.clemson.edu/cvel/auto/systems/braking.html' } },
    { h: 'Shorter, stable stops.', t: 'By keeping the tyres from sliding, ABS gives shorter stopping distances on many road surfaces while the car stays stable.',
      src: { title: 'Montgomery County Fire and Rescue Service: Vehicle safety systems', url: 'https://www.montgomerycountymd.gov/mcfrs-psta/Resources/Files/Driver/Did%20You%20Know/DYK%20Vehicle%20Safety%20Systems.pdf' } }
  ],
  bad: [
    { h: 'Pumping the pedal.', t: 'With ABS the pedal may pulse and the system may buzz. Drivers should press firmly and stay on the pedal, not pump it, and steer where they want to go.',
      src: { title: 'AARP: Antilock brakes, know how they work', url: 'https://www.aarp.org/auto/driver-safety/antilock-brakes-know-how-they-work/' } },
    { h: 'Too much trust.', t: 'ABS does not let a driver go faster or follow more closely. It only acts when a wheel would otherwise lock because of over-braking.',
      src: { title: 'Georgia Department of Driver Services: Antilock braking systems', url: 'https://dds.georgia.gov/node/34686' } },
    { h: 'Locked wheels.', t: 'Without ABS, hard braking on wet roads or ice can lock the wheels, so they skid on sliding friction: stopping distances get longer and the car cannot be steered.',
      src: { title: 'Clemson University CVEL: Automotive braking systems', url: 'https://cecas.clemson.edu/cvel/auto/systems/braking.html' } }
  ],
  para: 'The diagram illustrates how anti-lock brakes help a car to stop in an emergency. [[Overall,]] the process is a fast loop that keeps the tyres gripping the road. [[First,]] the brake pedal {{is pressed}} hard and the pressure {{is carried}} to each wheel by brake fluid. [[If]] a wheel starts to lock, this {{is detected}} by a wheel-speed sensor. [[In response,]] the brake pressure on that wheel {{is lowered}} for an instant [[and then]] {{raised}} again by a pump. [[As a result,]] the tyre keeps rolling with the greatest possible grip, [[and]] the cycle {{is repeated}} many times a second until the car stops.',
  words: ['anti-lock-braking-system', 'wheel-speed-sensor', 'brake-fluid', 'skid', 'grip'],
  svg() {
    const lab = { size: 10.5, weight: 600, lh: 12 };
    const body =
      zoneBox(6, 34, 348, 264, K.lilac, 'In the car', '#6b4fa0', 0.4) + zoneBox(6, 326, 348, 166, K.sea, 'Grip and slip', K.cold, 0.5) +
      /* the road and the wheel */
      pipe('M20 282 H340', 'axis', 2) + hatch(20, 283, 320, 10) +
      `<circle cx="110" cy="238" r="44" fill="${K.axis}"/><circle cx="110" cy="238" r="26" fill="#fff" stroke="${K.axis}" stroke-width="1.5"/><circle cx="110" cy="238" r="5" fill="${K.axis}"/>` +
      arrow('M236 272 H272', 'vel') + text(276, 276, 'car moving', { size: 10.5, fill: K.vel, weight: 700 }) +
      stage(1, `<path d="M40 56 L52 110" stroke="${K.axis}" stroke-width="4" stroke-linecap="round"/><rect x="40" y="108" width="24" height="8" rx="2" fill="${K.axis}"/>` +
        `<rect x="66" y="104" width="38" height="16" rx="8" fill="${K.ink}"/>` + arrow('M104 96 H72', 'force', { w: 2.4 }) + mover('M104 96 H76', mark('force'), { k: 2, dur: 0.9 }) +
        `<rect x="48" y="70" width="36" height="18" rx="3" fill="#fff" stroke="${K.axis}" stroke-width="1.5"/>` +
        text(20, 148, 'the driver\nbrakes hard', lab) + num(1, 120, 150)) +
      stage(3, pipe('M84 79 H230', 'matter', 4) + flow('M84 79 H230', 'matter', { w: 4 }) + text(156, 72, 'brake fluid', { size: 10, fill: K.matter, weight: 700, anchor: 'middle' }) +
        `<rect x="230" y="52" width="114" height="74" rx="10" fill="#fff" stroke="${K.axis}" stroke-width="1.5"/>` +
        text(287, 72, 'ABS control unit\nand pump', { size: 10.5, weight: 700, anchor: 'middle', lh: 12 }) +
        `<path d="M266 98 l12 8 v-16 l12 8 l12 -8 v16 l-12 -8" fill="none" stroke="${K.axis}" stroke-width="1.4"/>` +
        pipe('M244 126 V204 H152', 'matter', 4) + flow('M244 126 V204 H152', 'matter', { w: 4 }) +
        /* the pump eases and re-applies the brake: the fluid surges in pulses */
        mover('M244 126 V204 H156', mark('matter'), { k: 3, dur: 0.8, gap: 0.3 }) +
        `<path d="M330 140 a12 12 0 1 1 -9 -3" fill="none" stroke="${K.ink}" stroke-width="1.6" marker-end="url(#{u}-ah-ink)"/>` + flow('M330 140 a12 12 0 1 1 -9 -3', 'ink', { w: 1.6, head: true, dash: '2 5' }) +
        text(344, 172, 'eases and\nre-applies the\nbrake, up to 40\ntimes a second', { ...lab, anchor: 'end' }) + num(3, 230, 52)) +
      stage(2, `<rect x="138" y="196" width="18" height="24" rx="3" fill="${K.hot}" opacity=".85"/>` +
        `<rect x="48" y="228" width="12" height="20" rx="2" fill="${K.work}"/>` +
        march('M48 238 H14 V186 H256 V126', 'work', '4 3', 1.6, { speed: 40 }) + mover('M48 238 H14 V186 H256 V128', mark('work', 3), { dur: 1.4 }) +
        text(20, 204, 'wheel-speed\nsensor', { size: 10, fill: K.work, weight: 700, lh: 11 }) +
        text(162, 232, 'the wheel slows too\nfast: it is about to\nlock and skid', lab) + num(2, 176, 208)) +
      stage(4, glow(160, 412, 140, 66) +
        arrow('M110 278 H72', 'force', { w: 3 }) + mover('M110 278 H76', mark('force'), { k: 2, dur: 0.9 }) + text(68, 274, 'Fms', { size: 11.5, weight: 700, fill: K.force, anchor: 'end' }) +
        arrow('M40 476 V346', 'axis', { w: 1.4 }) + arrow('M40 476 H340', 'axis', { w: 1.4 }) +
        text(46, 344, 'friction', { size: 10.5, weight: 700 }) +
        text(340, 490, 'slip: rolling → locked', { size: 10.5, weight: 700, anchor: 'end' }) +
        `<rect x="74" y="352" width="46" height="124" fill="${K.leaf}" opacity=".9"/>` +
        `<path d="M40 476 C64 380 84 360 102 360 C150 360 220 400 330 420" fill="none" stroke="${K.force}" stroke-width="3"/>` +
        /* ABS holds the slip near the top of the curve, in the green band */
        mover('M78 366 Q98 356 118 361 Q98 356 78 366', mark('force', 4.2), { dur: 1.6 }) +
        text(130, 436, 'ABS keeps the slip in the\ngreen band: biggest grip\n(static friction)', { size: 10.5, fill: '#3f7a35', weight: 700, lh: 12 }) +
        text(344, 376, 'locked: it slides;\nFms = μN is less', { size: 10.5, fill: K.force, weight: 700, anchor: 'end', lh: 12 }) +
        lawTag(196, 338, 'static max > Fms = μN') + num(4, 22, 386, true));
    return frame({ h: 500, label: 'Process diagram: how anti-lock brakes stop a car, in four stages', body });
  }
};
