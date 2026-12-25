/* In real life 24: Ohm's law for the whole circuit when a battery starts a motorbike: the starter motor draws a very large
   current, so the terminal voltage U = ℰ − Ir drops and the headlight dims for a moment. Four stages and a voltage graph. */
import { K, frame, text, name, zoneBox, arrow, pipe, stage, num, glow, lawTag, flow, mover, mark, spin, during } from './rkit.js';

const CUR = '#c0631b';      /* electric current, as in the demonstrations' colour key (kit.js C.I) */
const head = (x, y, dir, s = 1) => {
  const r = { right: 0, down: 90, left: 180, up: 270 }[dir];
  return `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M7 0 L-5 -5.5 L-5 5.5 Z" fill="${CUR}"/>`;
};
/* the frame of the bike, used as the negative return (a ground symbol) */
const ground = (x, y) => `<path d="M${x} ${y} V${y + 8} M${x - 10} ${y + 8} H${x + 10} M${x - 6} ${y + 12} H${x + 6} M${x - 2} ${y + 16} H${x + 2}" stroke="${K.axis}" stroke-width="2" stroke-linecap="round"/>`;

export default {
  id: 'r24', rule: 'ohm-full-circuit-law', zone: 'circuits',
  title: 'How a battery starts a motorbike', vi: 'Ắc quy khởi động xe máy như thế nào',
  intro: 'Pressing the start button joins the battery to the starter motor, which takes a very large current for a few seconds.',
  formula: 'U = ℰ − Ir', cycle: false,
  stages: [
    { name: 'Pressing the start button', vi: 'bấm nút đề', text: 'The rider presses the start button. Through a relay, this closes the circuit of the starter motor.' },
    { name: 'A huge current, a voltage drop', vi: 'dòng điện rất lớn, hiệu điện thế tụt', law: true, text: 'The starter motor has a very small resistance R, so the current I = ℰ ÷ (R + r) is very large. A large current means a large voltage Ir inside the battery, so the terminal voltage U = ℰ − Ir drops.' },
    { name: 'The headlight dims', vi: 'đèn pha tối đi', text: 'The headlight is joined to the same battery terminals, so while U is low it glows less brightly for a moment.' },
    { name: 'The engine starts', vi: 'máy nổ', text: 'The motor cranks the engine until it runs. The button is released, the large current stops, U rises back towards ℰ, and the engine\u2019s charging system recharges the battery.' }
  ],
  whole: 'A cold or worn battery has a larger internal resistance r, so U falls further and the motor may turn too slowly to start the engine.',
  good: [
    { h: 'Rated for a cold start.', t: 'A starter battery\u2019s cold cranking amps (CCA) is the current it can deliver for 30 seconds at −18 °C without its voltage falling below 7.2 V, so engineers can choose one strong enough for the engine.',
      src: { title: 'Battery University: BU-902a, How to measure CCA', url: 'https://batteryuniversity.com/article/bu-902a-how-to-measure-cca' } },
    { h: 'Testing with Ohm\u2019s law.', t: 'A handheld battery tester draws a short pulse of current, measures how far the voltage drops, and uses Ohm\u2019s law to work out the internal resistance.',
      src: { title: 'Battery University: BU-902a, How to measure CCA', url: 'https://batteryuniversity.com/article/bu-902a-how-to-measure-cca' } },
    { h: 'Test before the cold.', t: 'Testing a battery before the cold season finds a weak one before it fails to start the engine.',
      src: { title: 'Midtronics: What happens to a car battery in cold weather', url: 'https://www.midtronics.com/blog/what-happened-to-a-car-battery-in-cold-weather/' } }
  ],
  bad: [
    { h: 'Cold raises r.', t: 'In cold weather the chemical reactions in the battery slow down and its internal resistance rises, so less current reaches the starter motor.',
      src: { title: 'Midtronics: What happens to a car battery in cold weather', url: 'https://www.midtronics.com/blog/what-happened-to-a-car-battery-in-cold-weather/' } },
    { h: 'Thick engine oil.', t: 'At the same time the engine oil thickens in the cold, so the engine needs more power to turn over.',
      src: { title: 'Midtronics: What happens to a car battery in cold weather', url: 'https://www.midtronics.com/blog/what-happened-to-a-car-battery-in-cold-weather/' } },
    { h: 'Sparks and short circuits.', t: 'A lead-acid battery gives off hydrogen, which a spark can ignite. A tool lying across both terminals makes a short circuit, and when jump-starting, the last lead goes on clean metal away from the battery.',
      src: { title: 'Oregon Department of Transportation: Tailgate talk, battery charging', url: 'https://www.oregon.gov/odot/Programs/T2/TailgateTalks/BatteryCharging.PDF' } }
  ],
  para: 'The diagram illustrates how a battery starts the engine of a motorbike and how the battery\u2019s voltage changes. [[There are four main stages.]] [[First,]] the start button {{is pressed}}, and the circuit of the starter motor {{is closed}}. [[Then,]] a very large current {{is drawn}} from the battery, [[so]] part of its voltage {{is lost}} inside it and the terminal voltage drops. [[As a result,]] the headlight dims for a moment. [[Finally,]] the engine {{is cranked}} by the motor until it starts, [[after which]] the battery {{is recharged}} by the engine\u2019s charging system.',
  words: ['starter-motor', 'crank', 'cold-cranking-amps', 'jump-leads'],
  svg() {
    const lab = { size: 10.5, weight: 600, lh: 12 };
    /* the voltage graph */
    const gx = 44, gy = 380, gw = 290, base = 392;
    const cd = deep => `M${gx} ${base} H${gx + 70} C${gx + 76} ${base} ${gx + 78} ${base + deep} ${gx + 86} ${base + deep} H${gx + 150} C${gx + 160} ${base + deep} ${gx + 164} ${base - 6} ${gx + 176} ${base - 8} H${gx + gw - 6}`;
    const curve = (deep, c, w, dash) => `<path d="M${gx} ${base} H${gx + 70} C${gx + 76} ${base} ${gx + 78} ${base + deep} ${gx + 86} ${base + deep} H${gx + 150} C${gx + 160} ${base + deep} ${gx + 164} ${base - 6} ${gx + 176} ${base - 8} H${gx + gw - 6}" fill="none" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''} stroke-linejoin="round"/>`;
    const body =
      zoneBox(8, 34, 344, 300, K.lilac, 'On the motorbike', '#6b4fa0', 0.35) +
      /* wires: + terminal up to the button and the headlight; button to the motor; returns through the frame */
      pipe('M58 198 V150 H282 V116', 'axis', 3) + pipe('M96 150 V114', 'axis', 3) + pipe('M122 96 H232 V196', 'axis', 4) +
      pipe('M150 198 V176 H176', 'axis', 3) + ground(176, 176) + ground(196, 236) + pipe('M206 228 H196 V236', 'axis', 3) + pipe('M298 116 V140', 'axis', 3) + ground(298, 140) +
      head(58, 172, 'up') + head(258, 150, 'right', 0.8) + head(186, 96, 'right', 1.3) + head(232, 150, 'down', 1.3) +
      text(184, 86, 'very large I', { size: 10.5, weight: 700, fill: CUR, anchor: 'middle' }) +
      text(258, 166, 'small I', { size: 10, weight: 600, fill: CUR, anchor: 'middle' }) +
      text(170, 168, 'frame (−)', { size: 9.5, fill: K.muted, anchor: 'end' }) +
      /* 1: the start button on the handlebar */
      stage(1, `<rect x="18" y="86" width="104" height="22" rx="11" fill="${K.axis}"/><rect x="84" y="70" width="30" height="20" rx="5" fill="#fff" stroke="${K.axis}" stroke-width="1.5"/>` +
        `<circle cx="99" cy="80" r="6" fill="${K.hot}"/>` + arrow('M99 52 V66', 'ink', { w: 2, flow: true }) + text(108, 58, 'press', { size: 10.5, weight: 700 }) +
        name(54, 128, 'start button') + num(1, 30, 62)) +
      /* 2: the battery, with ℰ and r inside */
      stage(2, glow(100, 246, 92, 52) +
        `<rect x="28" y="198" width="146" height="86" rx="8" fill="#fff" stroke="${K.axis}" stroke-width="1.8"/>` +
        `<rect x="50" y="190" width="16" height="9" rx="2" fill="${K.axis}"/><rect x="142" y="190" width="16" height="9" rx="2" fill="${K.axis}"/>` +
        text(58, 214, '+', { size: 13, weight: 700, fill: '#d4533f', anchor: 'middle' }) + text(150, 214, '−', { size: 14, weight: 700, fill: '#2d6a93', anchor: 'middle' }) +
        `<rect x="40" y="224" width="122" height="34" rx="6" fill="none" stroke="${K.muted}" stroke-width="1.2" stroke-dasharray="4 3"/>` +
        `<path d="M46 241 H68 M68 230 V252 M76 235 V247 M76 241 H100 M126 241 H156" stroke="${K.ink}" stroke-width="2"/><path d="M76 235 V247" stroke="${K.ink}" stroke-width="4"/>` +
        `<rect x="100" y="235" width="26" height="12" fill="#fff" stroke="${K.ink}" stroke-width="1.6"/>` +
        text(72, 270, 'ℰ', { size: 11, weight: 700, italic: true, anchor: 'middle' }) + text(113, 270, 'r', { size: 11, weight: 700, italic: true, anchor: 'middle' }) +
        text(140, 280, 'battery', { size: 10, weight: 700, anchor: 'middle' }) +
        lawTag(28, 294, 'U = ℰ − Ir') +
        /* a very large current to the starter motor, a small one to the headlight */
        mover('M58 198 V150 H96 V114 M122 96 H232 V196', mark(CUR, 3.4), { k: 5, dur: 0.8, gap: 0.16 }) +
        mover(cd(24), mark(CUR, 3.6), { dur: 2.6 }) + text(122, 308, 'big I: U drops', { size: 10.5, weight: 700, fill: CUR }) + num(2, 28, 196, true)) +
      /* 3: the headlight */
      stage(3, `<path d="M270 86 L310 72 V122 L270 108 Z" fill="${K.grey}" stroke="${K.axis}" stroke-width="1.5"/>` +
        `<ellipse cx="310" cy="97" rx="7" ry="25" fill="#fffbe0" stroke="${K.axis}" stroke-width="1.5"/>` +
        `<path d="M320 84 L348 74 M321 97 L350 97 M320 110 L348 120" stroke="${K.sun}" stroke-width="4" opacity=".8" stroke-linecap="round"/>` +
        during(`<path d="M320 84 L348 74 M321 97 L350 97 M320 110 L348 120" stroke="${K.white}" stroke-width="5" opacity=".75" stroke-linecap="round"/><ellipse cx="310" cy="97" rx="7" ry="25" fill="${K.grey}" opacity=".6"/>`, { at: 0.1, len: 1.4 }) +
        mover('M232 150 H282 V118', mark(CUR, 2.8), { k: 2, dur: 1.3, gap: 0.5 }) +
        text(262, 60, 'headlight dims', { ...lab, anchor: 'end' }) + num(3, 286, 54)) +
      /* 4: the starter motor turns the engine */
      stage(4, `<rect x="206" y="196" width="52" height="48" rx="8" fill="#fff" stroke="${K.axis}" stroke-width="1.8"/>` + text(232, 224, 'M', { size: 13, weight: 700, anchor: 'middle' }) +
        pipe('M258 220 H276', 'axis', 5) +
        spin(`<circle cx="306" cy="220" r="30" fill="${K.grey}" stroke="${K.axis}" stroke-width="1.8" stroke-dasharray="6 3"/>`, 306, 220, { turns: 2 }) + `<circle cx="306" cy="220" r="8" fill="${K.axis}"/>` +
        `<path d="M322 184 A40 40 0 0 1 342 222" fill="none" stroke="${K.ink}" stroke-width="2" marker-end="url(#{u}-ah-ink)"/>` + flow('M322 184 A40 40 0 0 1 342 222', 'ink', { w: 2, head: true }) +
        name(232, 262, 'starter motor') + text(306, 296, 'engine turns\nand starts', { ...lab, anchor: 'middle' }) + num(4, 258, 192)) +
      /* the voltage between the terminals over time */
      text(gx - 8, gy - 14, 'Terminal voltage U of the battery', { size: 10.5, weight: 700 }) +
      arrow(`M${gx} ${gy + 76} V${gy - 2}`, 'axis', { w: 1.4 }) + arrow(`M${gx} ${gy + 76} H${gx + gw + 8}`, 'axis', { w: 1.4 }) +
      text(gx - 6, gy + 6, 'U', { size: 11, weight: 700, italic: true, anchor: 'end' }) + text(gx + gw + 8, gy + 92, 't', { size: 11, weight: 700, italic: true, anchor: 'end' }) +
      `<path d="M${gx} ${base} H${gx + gw}" stroke="${K.muted}" stroke-width="1" stroke-dasharray="3 3"/>` + text(gx + 4, base - 6, 'ℰ', { size: 10.5, weight: 700, italic: true, fill: K.muted }) +
      curve(40, K.cold, 1.8, '5 4') + curve(24, CUR, 2.6) +
      text(gx + 118, base + 36, 'cranking', { size: 10, weight: 700, fill: CUR, anchor: 'middle' }) +
      text(gx + 118, base + 53, 'cold or worn battery (larger r)', { size: 9.5, fill: K.cold, anchor: 'middle' }) +
      text(gx + gw - 6, base - 14, 'engine running', { size: 9.5, fill: K.muted, anchor: 'end' });
    return frame({ h: 476, label: 'Process diagram: how a battery starts a motorbike, in four stages, with a graph of the battery voltage', body });
  }
};
