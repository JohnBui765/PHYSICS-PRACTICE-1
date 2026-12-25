/* In real life 25: Joule's law in an electric kettle: the element heats the water (Q = I²Rt), a thermostat switches it off
   at boiling, and the fuse melts if the current is ever too large. Four stages. */
import { K, frame, text, name, zoneBox, arrow, pipe, wavy, stage, num, glow, lawTag, march, mover, mark, during } from './rkit.js';

const CUR = '#c0631b';      /* electric current, as in the demonstrations' colour key (kit.js C.I) */
const head = (x, y, dir) => {
  const r = { right: 0, down: 90, left: 180, up: 270 }[dir];
  return `<path transform="translate(${x} ${y}) rotate(${r})" d="M7 0 L-5 -5.5 L-5 5.5 Z" fill="${CUR}"/>`;
};

export default {
  id: 'r25', rule: 'joule-law', zone: 'circuits',
  title: 'How an electric kettle boils water safely', vi: 'Ấm siêu tốc đun sôi nước an toàn như thế nào',
  intro: 'The current heats a coil of high-resistance wire under the water, and a fuse in the circuit melts if the current is ever too large.',
  formula: 'Q = I²Rt', cycle: false,
  stages: [
    { name: 'Switching on', vi: 'bật công tắc', text: 'The kettle is filled and switched on. A current flows from the socket, through the fuse in the plug or the circuit breaker in the home, to the heating element.' },
    { name: 'Heating the water', vi: 'đun nóng nước', law: true, text: 'The element has a large resistance, so the current heats it strongly: Q = I²Rt. The heat passes into the water, which warms up (Q = mcΔT) until it boils.' },
    { name: 'Switching off', vi: 'tự ngắt', text: 'When the water boils, steam reaches a thermostat, which switches the kettle off, so the element stops heating.' },
    { name: 'Protection by the fuse', vi: 'cầu chì bảo vệ', text: 'If a fault makes the current far too large, the thin fuse wire gets hot enough to melt (Q = I²Rt again), or the circuit breaker trips, and the current stops before the cable can overheat.' }
  ],
  whole: 'The same current flows through the cable and the element, but the element has a large resistance and the cable a very small one, so Q = I²Rt heats the element and leaves the cable cool.',
  good: [
    { h: 'Boil only what you need.', t: 'Filling the kettle with only the water you need saves energy and money, and the water boils sooner: a smaller mass needs less heat.',
      src: { title: 'Groundwork UK: Only boil the water you need', url: 'https://www.groundwork.org.uk/resources/only-boil-the-water-you-need/' } },
    { h: 'A fuse melts at its limit.', t: 'A fuse is a thin wire in a case: if too much current flows, the wire melts and the current stops. Plug fuses come in ratings such as 3 A, 5 A and 13 A.',
      src: { title: 'UK Power Networks, Power Up: Fuses and circuit breakers', url: 'https://powerup.ukpowernetworks.co.uk/powerup/en/over-11/circuits/fuses-and-circuit-breakers' } },
    { h: 'The right fuse for the job.', t: 'In British plugs, large appliances such as kettles and irons take a 13 A fuse and small ones such as lamps a 3 A fuse; engineers choose the rating from the current the appliance draws.',
      src: { title: 'London Fire Brigade: Cables, fuses and leads', url: 'https://london-fire.gov.uk/safety/the-home/electrical-items/cables-fuses-and-leads' } }
  ],
  bad: [
    { h: 'Overloaded sockets.', t: 'Overloaded sockets are one of the most common causes of electrical fires. High-power appliances such as kettles, toasters and microwaves should not share one extension lead.',
      src: { title: 'London Fire Brigade: Cables, fuses and leads', url: 'https://london-fire.gov.uk/safety/the-home/electrical-items/cables-fuses-and-leads' } },
    { h: 'A coiled cable drum.', t: 'A drum extension lead must be unwound fully: left coiled, it can overheat and start a fire.',
      src: { title: 'London Fire Brigade: Cables, fuses and leads', url: 'https://london-fire.gov.uk/safety/the-home/electrical-items/cables-fuses-and-leads' } },
    { h: 'A thicker fuse wire.', t: 'A fuse must never be repaired with oversize fuse wire: it no longer melts in time, and the wiring can be damaged or catch fire.',
      src: { title: 'Electrical Safety Office, Queensland Government: Re-wiring fuses', url: 'https://www.electricalsafety.qld.gov.au/electrical-safety-home/re-wiring-fuses' } }
  ],
  para: 'The diagram shows how an electric kettle boils water and how a fuse protects it. [[Overall, the process has four stages.]] [[First,]] the kettle {{is switched}} on, and a current flows through the fuse to the heating element. [[Next,]] the element {{is heated}} by the current, [[and]] its heat {{is passed}} to the water [[until]] the water boils. [[At this point,]] the steam reaches a thermostat, and the kettle {{is switched}} off automatically. [[However, if]] the current ever becomes too large, the fuse wire {{is melted}} by the heat, [[so]] the circuit {{is broken}} before the cable overheats.',
  words: ['electric-kettle', 'fuse', 'circuit-breaker', 'extension-lead', 'overload'],
  svg() {
    const lab = { size: 10.5, weight: 600, lh: 12 };
    let zig = 'M196 266'; for (let k = 1; k <= 10; k++) zig += ` L${196 + k * 8} ${k % 2 ? 258 : 266}`;
    const body =
      zoneBox(8, 34, 128, 296, K.grey, 'Plug and socket', K.muted, 0.7) + zoneBox(146, 34, 206, 296, K.sea, 'Kettle', K.cold, 0.5) +
      /* the cable from the plug to the kettle's base */
      pipe('M60 228 V306 H168', 'axis', 4) + head(60, 262, 'down') + head(120, 306, 'right') +
      mover('M60 228 V306 H168', mark(CUR, 3), { n: 1, at: 0.4, k: 4, dur: 1, gap: 0.3 }) + mover('M60 228 V306 H168', mark(CUR, 3), { n: 2, at: 0.2, k: 4, dur: 1, gap: 0.3 }) +
      text(104, 296, 'I', { size: 12, weight: 700, italic: true, fill: CUR }) +
      text(16, 322, 'cable: tiny R, stays cool', { size: 9.5, fill: K.muted }) +
      /* the socket on the wall */
      `<rect x="22" y="56" width="76" height="58" rx="8" fill="#fff" stroke="${K.axis}" stroke-width="1.5"/>` +
      `<circle cx="60" cy="85" r="20" fill="none" stroke="${K.greyLine}" stroke-width="1.5"/><circle cx="50" cy="85" r="4.5" fill="${K.ink}"/><circle cx="70" cy="85" r="4.5" fill="${K.ink}"/>` +
      text(60, 128, 'socket, 220 V', { size: 10, fill: K.muted, anchor: 'middle' }) +
      /* 4: the plug and its fuse */
      stage(4, `<rect x="26" y="144" width="68" height="84" rx="10" fill="#fff" stroke="${K.axis}" stroke-width="1.8"/>` +
        `<rect x="38" y="178" width="44" height="16" rx="8" fill="${K.grey}" stroke="${K.axis}" stroke-width="1.5"/>` +
        `<path d="M42 186 H78" stroke="${K.hot}" stroke-width="1.4"/>` +
        /* too large a current: the fuse wire melts and the circuit is broken */
        during(`<rect x="54" y="182" width="12" height="8" fill="${K.grey}"/><circle cx="54" cy="186" r="1.6" fill="${K.hot}"/><circle cx="66" cy="186" r="1.6" fill="${K.hot}"/>`, { at: 0.6, len: 1 }) +
        mover('M60 120 V184', mark(CUR, 3.4), { k: 4, dur: 0.6, gap: 0.12 }) +
        text(60, 172, 'fuse', { size: 10.5, weight: 700, anchor: 'middle' }) +
        text(60, 212, 'plug', { size: 10, fill: K.muted, anchor: 'middle' }) +
        text(68, 246, 'too large I:\nthe fuse\nwire melts', { ...lab, fill: K.hot }) + num(4, 26, 144)) +
      /* the kettle */
      `<path d="M176 280 L186 100 Q234 88 282 100 L292 280 Z" fill="#fff" stroke="${K.axis}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M286 120 Q326 124 324 186 Q322 246 294 254" fill="none" stroke="${K.axis}" stroke-width="7" stroke-linecap="round"/>` +
      `<rect x="208" y="86" width="52" height="12" rx="4" fill="${K.grey}" stroke="${K.axis}" stroke-width="1.5"/>` +
      `<path d="M182.5 160 L285.5 160 L291 276 L177 276 Z" fill="${K.sea}" opacity=".9"/>` +
      text(234, 180, 'water', { size: 10.5, weight: 700, fill: K.cold, anchor: 'middle' }) +
      `<rect x="166" y="280" width="136" height="12" rx="3" fill="${K.ink}"/>` +
      /* 1: the switch on the handle */
      stage(1, `<rect x="308" y="226" width="24" height="16" rx="4" fill="#fff" stroke="${K.ink}" stroke-width="1.6"/><rect x="320" y="229" width="9" height="10" rx="2" fill="${K.vel}"/>` +
        text(344, 262, 'switched\non', { ...lab, anchor: 'end' }) + num(1, 334, 212)) +
      /* 2: the element heats the water */
      stage(2, glow(236, 262, 64, 26) + pipe(zig, 'hot', 3) + mover(zig, mark(CUR, 2.8), { at: 0.2, k: 3, dur: 1, gap: 0.3 }) + wavy(206, 252, 40, 'up', 'hot') + wavy(266, 252, 40, 'up', 'hot') +
        text(236, 244, 'element', { size: 10.5, weight: 700, fill: K.hot, anchor: 'middle' }) +
        lawTag(196, 298, 'Q = I²Rt') + num(2, 168, 250, true)) +
      /* 3: steam reaches the thermostat */
      stage(3, wavy(222, 156, 40, 'up', 'cold') + wavy(246, 156, 40, 'up', 'cold') +
        march('M260 110 Q276 110 300 116', 'cold', '4 3', 2, { marker: true }) +
        `<rect x="300" y="108" width="22" height="16" rx="3" fill="#fff" stroke="${K.axis}" stroke-width="1.5"/>` +
        text(232, 66, 'steam reaches the\nthermostat: switch off', { ...lab, anchor: 'middle' }) + num(3, 314, 92)) +
      /* choosing the fuse */
      `<rect x="8" y="350" width="344" height="118" rx="12" fill="${K.grey}" opacity=".5"/>` +
      text(20, 370, 'Choosing the protection: I = P ÷ U', { size: 10.5, weight: 700 }) +
      text(20, 387, 'A 2000 W kettle on 220 V draws I = 2000 ÷ 220 ≈ 9 A.', { size: 10.5 }) +
      text(20, 402, 'Its fuse or breaker must be rated above 9 A, but not far', { size: 10.5 }) +
      text(20, 417, 'above it, so that it acts quickly when a fault occurs.', { size: 10.5 }) +
      text(20, 438, 'Same I in the cable and the element: the element has', { size: 10.5, fill: K.hot }) +
      text(20, 453, 'the large R, so it takes almost all the heat I²Rt.', { size: 10.5, fill: K.hot });
    return frame({ h: 478, label: 'Process diagram: how an electric kettle boils water safely, in four stages', body });
  }
};
