/* In real life 23: Ohm's law in a simple (rheostat) dimmer: more resistance, less current, a dimmer lamp. Four stages. */
import { K, frame, text, name, zoneBox, arrow, pipe, wavy, stage, num, glow, lawTag, flow, march, mover, mark, spin, during } from './rkit.js';

const CUR = '#c0631b';      /* electric current, as in the demonstrations' colour key (kit.js C.I) */
/* a current arrowhead on a wire at (x, y) pointing in direction dir */
const head = (x, y, dir) => {
  const r = { right: 0, down: 90, left: 180, up: 270 }[dir];
  return `<path transform="translate(${x} ${y}) rotate(${r})" d="M7 0 L-5 -5.5 L-5 5.5 Z" fill="${CUR}"/>`;
};
/* the current through an electronic dimmer: each half-cycle of the mains switched on part-way through */
const chopped = (x0, y, half, amp) => {
  let d = '';
  for (let k = 0; k < 3; k++) {
    const a = x0 + k * half, sg = k % 2 ? -1 : 1, on = 0.45;
    d += `M${a} ${y} H${a + half * on}`;
    for (let i = 0; i <= 10; i++) { const f = on + (1 - on) * i / 10; d += ` L${(a + half * f).toFixed(1)} ${(y - sg * amp * Math.sin(Math.PI * f)).toFixed(1)}`; }
  }
  return `<path d="M${x0} ${y} H${x0 + 3 * half}" stroke="${K.muted}" stroke-width="1" stroke-dasharray="2 3"/><path d="${d}" fill="none" stroke="${CUR}" stroke-width="2" stroke-linejoin="round"/>`;
};
const zig = (x0, x1, y, n) => { let d = `M${x0} ${y}`; const s = (x1 - x0) / n; for (let i = 1; i <= n; i++) d += ` L${x0 + s * i - s / 2} ${y + (i % 2 ? -7 : 7)} L${x0 + s * i} ${y}`; return d; };

export default {
  id: 'r23', rule: 'ohm-law', zone: 'circuits',
  title: 'How a dimmer makes a lamp less bright', vi: 'Chiết áp làm đèn sáng yếu đi như thế nào',
  intro: 'In the simplest dimmer, a knob slides a contact along a coil of resistance wire that is in series with the lamp.',
  formula: 'I = U ÷ R', cycle: false,
  stages: [
    { name: 'Turning the knob', vi: 'xoay núm', text: 'The knob is turned, and its shaft moves a sliding contact along a coil of resistance wire inside the dimmer.' },
    { name: 'More resistance, less current', vi: 'điện trở tăng, dòng điện giảm', law: true, text: 'More of the coil is now in series with the lamp, so the total resistance R of the circuit rises. The mains voltage U stays the same, so the current falls: I = U ÷ R (R up, I down).' },
    { name: 'The lamp dims', vi: 'đèn sáng yếu đi', text: 'With a smaller current, the filament receives less power (P = I²R) and becomes cooler, so it glows less brightly.' },
    { name: 'Heat in the dimmer', vi: 'toả nhiệt trong chiết áp', text: 'The current also heats the coil itself, so part of the energy is turned into heat in the dimmer instead of light in the lamp. Modern dimmers are electronic: they switch the current on and off very quickly instead, and stay cool.' }
  ],
  whole: 'This is the older, simple kind of dimmer. Every dimmer works on the same idea: control the current to control the power, and so the brightness.',
  good: [
    { h: 'Some energy saved.', t: 'Dimming a lamp lowers its power as well as its light, so it saves some energy, and it can make some types of bulb last longer.',
      src: { title: 'U.S. Department of Energy, Energy Saver: Lighting controls', url: 'https://www.energy.gov/energysaver/lighting-controls' } },
    { h: 'Switching instead of resisting.', t: 'The electronic dimmer, invented in 1959, interrupts the current many times a second instead of absorbing energy, so it is small enough for a wall box and gives out far less heat.',
      src: { title: 'National Geographic: Joel Spira, inventor of the electronic dimmer', url: 'https://www.nationalgeographic.com/science/article/100604-energy-electric-light-dimmer-inventor' } },
    { h: 'The right dimmer for the lamp.', t: 'Dimmers are made for particular kinds of lamp (filament, compact fluorescent or LED), so engineers match the dimmer to the lamp it will control.',
      src: { title: 'Oklahoma State University Extension: Selecting lighting dimmers for your home', url: 'https://extension.okstate.edu/fact-sheets/selecting-lighting-dimmers-for-your-home' } }
  ],
  bad: [
    { h: 'A hot, bulky rheostat.', t: 'The old rheostat dimmers were bulky and turned the energy they took from the lamp into heat rather than light.',
      src: { title: 'National Geographic: Joel Spira, inventor of the electronic dimmer', url: 'https://www.nationalgeographic.com/science/article/100604-energy-electric-light-dimmer-inventor' } },
    { h: 'Dim, but less efficient.', t: 'A dimmed filament lamp loses more of its brightness than of its power, so it gives less light for each watt it uses.',
      src: { title: 'U.S. Department of Energy, Energy Saver: Lighting controls', url: 'https://www.energy.gov/energysaver/lighting-controls' } },
    { h: 'The wrong bulb on a dimmer.', t: 'An LED or compact fluorescent bulb must be made for dimming; a fluorescent bulb on a dimmer it was not designed for can have a much shorter life.',
      src: { title: 'U.S. Department of Energy, Energy Saver: Lighting controls', url: 'https://www.energy.gov/energysaver/lighting-controls' } }
  ],
  para: 'The diagram shows how a simple dimmer controls the brightness of a lamp. [[Overall, there are four stages,]] and the dimmer and the lamp {{are connected}} in series to the mains. [[First,]] the knob {{is turned}}, which moves a sliding contact along a coil of resistance wire. [[As a result,]] more of the coil {{is placed}} in the circuit, so the total resistance rises [[and]] the current falls. [[Next,]] less power {{is delivered}} to the filament, [[so]] the lamp glows more dimly. [[Finally,]] some energy {{is wasted}} as heat in the coil, [[which is why]] electronic dimmers {{are used}} in most modern homes.',
  words: ['dimmer', 'knob', 'sliding-contact', 'brightness'],
  svg() {
    const lab = { size: 10.5, weight: 600, lh: 12 };
    const body =
      zoneBox(8, 34, 186, 270, K.sand, 'Dimmer in the wall', '#a55a10', 0.38) + zoneBox(206, 34, 146, 270, K.sun, 'Lamp', '#8a6d00', 0.4) +
      /* the series loop: mains → coil → lamp → mains */
      pipe('M130 346 H24 V227 H40', 'axis', 3) + pipe('M170 227 H250 V188 H272 V166', 'axis', 3) + pipe('M286 166 V188 H330 V346 H230', 'axis', 3) +
      head(24, 290, 'up') + head(214, 227, 'right') + head(330, 270, 'down') +
      /* the current going round the loop, all the time */
      mover('M130 346 H24 V227 H250 V188 H272 V166 H286 V188 H330 V346 H130', mark(CUR, 3), { k: 8, loop: 6 }) +
      text(206, 220, 'I', { size: 12, weight: 700, fill: CUR, italic: true }) +
      `<rect x="130" y="330" width="100" height="32" rx="8" fill="#fff" stroke="${K.axis}" stroke-width="1.5"/>` +
      text(180, 344, 'mains', { size: 10.5, weight: 700, anchor: 'middle' }) + text(180, 357, 'U = 220 V', { size: 10, fill: K.muted, anchor: 'middle' }) +
      /* 1: the knob */
      stage(1, `<circle cx="70" cy="98" r="28" fill="#fff" stroke="${K.axis}" stroke-width="2"/><circle cx="70" cy="98" r="18" fill="${K.grey}" stroke="${K.axis}" stroke-width="1.2"/>` +
        spin(`<line x1="70" y1="98" x2="84" y2="86" stroke="${K.ink}" stroke-width="3" stroke-linecap="round"/>`, 70, 98, { from: -80, len: 1.3 }) +
        `<path d="M104 80 A38 38 0 0 1 106 118" fill="none" stroke="${K.ink}" stroke-width="2" marker-end="url(#{u}-ah-ink)"/>` + flow('M104 80 A38 38 0 0 1 106 118', 'ink', { w: 2, head: true }) +
        text(112, 104, 'turn', { size: 10.5, weight: 700 }) + name(70, 146, 'knob') + num(1, 30, 62)) +
      /* 2: the coil, with the sliding contact moved by the shaft */
      stage(2, glow(104, 228, 84, 34) +
        `<rect x="36" y="214" width="138" height="26" rx="5" fill="${K.grey}" stroke="${K.axis}" stroke-width="1.5"/>` +
        pipe(zig(44, 166, 227, 9), 'matter', 2) +
        march('M70 128 V176 H118 V206', K.muted, '4 3', 1.6, { marker: true }).replace(/url\(#\{u\}-ah-ink\)/g, 'url(#{u}-ah-axis)') +
        text(112, 192, 'sliding\ncontact', { size: 10, fill: K.muted, weight: 600, lh: 11, anchor: 'end' }) +
        text(105, 256, 'resistance wire', { size: 10, fill: K.matter, weight: 700, anchor: 'middle' }) +
        lawTag(36, 266, 'I = U ÷ R') + text(116, 280, 'R up, I down', { size: 10.5, weight: 700, fill: CUR }) + num(2, 30, 206, true)) +
      /* 3: the lamp glows less brightly */
      stage(3, `<circle cx="279" cy="112" r="44" fill="${K.sun}" opacity=".5"/>` + during(`<circle cx="279" cy="112" r="44" fill="${K.white}" opacity=".7"/>`, { at: 0.2, len: 1.4 }) +
        `<circle cx="279" cy="112" r="28" fill="#fffbe0" stroke="${K.axis}" stroke-width="1.8"/>` +
        `<path d="M272 140 V122 l3 -8 l4 8 l4 -8 l3 8 V140" fill="none" stroke="${K.hot}" stroke-width="1.8"/>` +
        `<rect x="267" y="140" width="24" height="26" rx="3" fill="${K.grey}" stroke="${K.axis}" stroke-width="1.5"/>` +
        text(291, 230, 'less current:\nthe filament\nglows less\nbrightly', { ...lab, anchor: 'middle' }) + num(3, 226, 62)) +
      /* 4: heat in the coil */
      stage(4, wavy(146, 210, 30, 'up', 'hot') + wavy(164, 210, 30, 'up', 'hot') +
        text(186, 160, 'the coil\nwarms up', { size: 10.5, weight: 700, fill: K.hot, anchor: 'end', lh: 12 }) + num(4, 150, 132)) +
      /* today's dimmers */
      `<rect x="8" y="384" width="344" height="92" rx="12" fill="${K.grey}" opacity=".5"/>` +
      text(20, 404, 'Most dimmers today are electronic:', { size: 10.5, weight: 700 }) +
      text(20, 419, 'they switch the current on and off in every\ncycle of the mains, so they stay cool.', { size: 10.5, lh: 13 }) +
      chopped(222, 446, 40, 14) +
      text(20, 462, 'current with an electronic dimmer:', { size: 10, fill: K.muted }) + text(282, 474, 'off, then on', { size: 9.5, fill: K.muted, anchor: 'middle' });
    return frame({ h: 484, label: 'Process diagram: how a simple dimmer makes a lamp less bright, in four stages', body });
  }
};
