/* In real life 22: a capacitor stores energy and releases it at once in a camera flash (a cycle of four stages,
   with the voltage across the capacitor drawn against time). */
import { K, frame, text, zoneBox, arrow, pipe, stage, num, glow, lawTag, box, mover, mark, during } from './rkit.js';

/* kit.js colours: positive and negative charge (always with a sign), electric current */
const POS = '#d4533f', NEG = '#2d6a93', CUR = '#c0631b';
const sign = (x, y, s, c) => text(x, y + 4.5, s, { size: 13, weight: 700, fill: c, anchor: 'middle' });
const gx = t => 54 + t, gy = u => 448 - u * 0.27;      /* the graph: time across, U (V) up, 300 V at y = 367 */

export default {
  id: 'r22', rule: 'capacitor-rule', zone: 'electric',
  title: 'How a camera flash makes a burst of light', vi: 'Đèn flash của máy ảnh tạo ra chớp sáng như thế nào',
  intro: 'A camera flash stores energy in a capacitor for a few seconds and then lets all of it out in a few thousandths of a second.',
  formula: 'W = ½CU²', cycle: true,
  stages: [
    { name: 'Stepping up the voltage', vi: 'tăng hiệu điện thế', text: 'A small 1.5 V battery cannot charge the capacitor high enough by itself, so a booster circuit raises the voltage to about 300 V.' },
    { name: 'Charging', vi: 'nạp điện cho tụ', text: 'A small current flows on to the capacitor\u2019s plates for a few seconds. As U rises, the charge Q = CU on the plates grows.' },
    { name: 'Release', vi: 'giải phóng năng lượng', law: true, text: 'Pressing the shutter button closes the trigger, and the gas in the flash tube starts to conduct. The energy stored, W = ½CU² (about 4.5 J for 100 μF at 300 V), rushes into the tube in milliseconds, so the power P = W ÷ Δt is around a thousand watts or more.' },
    { name: 'Flash', vi: 'chớp sáng', text: 'The current through the xenon gas makes it give out a very bright flash of white light. Then the capacitor starts to charge again.' }
  ],
  whole: 'The capacitor does not make energy: it collects a little energy slowly and gives it all back at once, so the power is huge for a very short time.',
  good: [
    { h: 'A small battery, a bright flash.', t: 'In a disposable camera a 1.5 V AA battery charges a 100 μF capacitor to over 300 V, and the capacitor then empties through the xenon flash tube in milliseconds.',
      src: { title: 'University of Colorado Boulder, Physics lecture demonstrations: Camera flash', url: 'https://physicslabs.colorado.edu/demos/electricity-and-magnetism/capacitance/energy-stored-in-a-capacitor/camera-flash/' } },
    { h: 'Quick, cool welds.', t: 'Capacitor-discharge spot welders release a capacitor bank\u2019s energy in a weld of about 12 ms instead of about 100 ms, so the metal round the weld is hardly heated and the parts barely change shape.',
      src: { title: 'The Fabricator: Capacitor discharge resistance welding', url: 'https://www.thefabricator.com/thefabricator/article/shopmanagement/capacitor-discharge-resistance-welding-emerges-as-important-projection-welding-option' } },
    { h: 'Gentle on the supply.', t: 'Because the energy is collected in capacitors first, such a welder does not draw a huge current from the mains: it can run from the kind of supply used for a home clothes dryer.',
      src: { title: 'The Fabricator: Capacitor discharge resistance welding', url: 'https://www.thefabricator.com/thefabricator/article/shopmanagement/capacitor-discharge-resistance-welding-emerges-as-important-projection-welding-option' } }
  ],
  bad: [
    { h: 'A shock after switching off.', t: 'A flash capacitor charged to over 300 V can give a painful shock even after the battery is taken out, so it must be discharged before anyone touches the circuit.',
      src: { title: 'University of Colorado Boulder, Physics lecture demonstrations: Camera flash', url: 'https://physicslabs.colorado.edu/demos/electricity-and-magnetism/capacitance/energy-stored-in-a-capacitor/camera-flash/' } },
    { h: 'Over the rating, or the wrong way round.', t: 'A capacitor must never be given more than its rated voltage. An electrolytic capacitor joined the wrong way round can short-circuit or be damaged, and its safety vent can release very hot gas.',
      src: { title: 'Nippon Chemi-Con: Precautions and guidelines for aluminium electrolytic capacitors', url: 'https://www.chemi-con.co.jp/products/relatedfiles/capacitor/catalog/al-precaution-e.pdf' } },
    { h: 'Big capacitor banks.', t: 'Early capacitor-discharge welders injured workers with their high-voltage capacitors; today\u2019s machines have interlocked doors that stop people reaching them while charged.',
      src: { title: 'The Fabricator: Capacitor discharge resistance welding', url: 'https://www.thefabricator.com/thefabricator/article/shopmanagement/capacitor-discharge-resistance-welding-emerges-as-important-projection-welding-option' } }
  ],
  para: 'The diagram shows how the flash of a camera produces a burst of light. [[There are four stages,]] which are repeated every time a photo is taken. [[First,]] the voltage of a small battery {{is raised}} to about 300 V by a booster circuit. [[Then]] the capacitor {{is charged}} slowly over a few seconds, [[while]] the voltage across it rises steadily. [[When]] the shutter button {{is pressed}}, the energy stored in the capacitor {{is released}} into the flash tube in a few thousandths of a second. [[As a result,]] the xenon gas glows with a very bright flash, [[and then]] the capacitor begins to charge again.',
  words: ['flash-tube', 'xenon', 'trigger', 'voltage-booster'],
  svg() {
    /* the charging curve, the sudden fall, and the start of the next charge (in graph units: t across, U in volts) */
    const rise = []; for (let t = 0; t <= 190; t += 10) rise.push([gx(t), gy(300 * (1 - Math.exp(-t / 50)))]);
    const again = []; for (let t = 0; t <= 70; t += 10) again.push([gx(206 + t), gy(300 * (1 - Math.exp(-t / 50)))]);
    const P = pts => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
    const body =
      zoneBox(6, 30, 348, 262, K.grey, 'Inside the flash unit', K.muted, 0.5) +
      /* wires: battery – booster – capacitor – trigger – tube, and back along the bottom */
      pipe('M38 112 V80 H86', 'axis', 2) + pipe('M150 80 H196 V118', 'axis', 2) + pipe('M196 150 V244 H38 V196', 'axis', 2) +
      pipe('M196 80 H238', 'axis', 2) + pipe('M270 80 H300 V104', 'axis', 2) + pipe('M300 196 V244 H196', 'axis', 2) +
      `<circle cx="196" cy="80" r="3" fill="${K.axis}"/><circle cx="196" cy="244" r="3" fill="${K.axis}"/>` +
      /* the graph of U against time */
      zoneBox(6, 326, 348, 156, K.white, 'Voltage across the capacitor', K.muted, 0.9) +
      arrow(`M${gx(0)} ${gy(0) + 4} V${gy(340)}`, 'axis', { w: 1.5 }) + arrow(`M${gx(0) - 4} ${gy(0)} H${gx(292)}`, 'axis', { w: 1.5 }) +
      text(gx(0) + 6, gy(340) + 4, 'U (V)', { size: 10.5, weight: 700 }) + text(gx(290), gy(0) + 16, 'time', { size: 10.5, fill: K.muted, anchor: 'end' }) +
      `<line x1="${gx(0)}" y1="${gy(300)}" x2="${gx(280)}" y2="${gy(300)}" stroke="${K.muted}" stroke-width="1" stroke-dasharray="4 4"/>` +
      text(gx(0) - 4, gy(300) + 4, '300', { size: 10, fill: K.muted, anchor: 'end' }) + text(gx(0) - 4, gy(0) + 4, '0', { size: 10, fill: K.muted, anchor: 'end' }) +
      stage(1, `<rect x="22" y="112" width="32" height="84" rx="6" fill="${K.white}" stroke="${K.axis}" stroke-width="1.5"/>` +
        `<rect x="31" y="106" width="14" height="6" rx="2" fill="${K.axis}"/>` + sign(38, 126, '+', POS) + sign(38, 184, '−', NEG) +
        text(38, 158, '1.5 V', { size: 10, weight: 700, anchor: 'middle' }) +
        box(86, 62, 64, 36, { r: 8 }) + text(118, 78, 'booster', { size: 10, weight: 700, anchor: 'middle' }) + text(118, 91, '→ 300 V', { size: 10, fill: K.muted, anchor: 'middle' }) +
        text(64, 214, 'battery', { size: 10.5, weight: 700 }) + mover('M38 112 V80 H86', mark(CUR, 3), { k: 3, dur: 0.9, gap: 0.3 }) + num(1, 86, 54)) +
      stage(2, `<rect x="166" y="118" width="60" height="7" rx="1" fill="${K.rose}" stroke="${K.axis}" stroke-width="1"/>` +
        `<rect x="166" y="143" width="60" height="7" rx="1" fill="${K.sea}" stroke="${K.axis}" stroke-width="1"/>` +
        `<g class="rk-s">${[174, 188, 202, 216].map(x => sign(x, 110, '+', POS) + sign(x, 160, '−', NEG)).join('')}</g>` +
        text(160, 138, 'capacitor', { size: 10.5, weight: 700, anchor: 'end' }) +
        `<path d="M164 86 H178" stroke="${CUR}" stroke-width="2.4"/><path d="M186 86 L177 81.5 L177 90.5 Z" fill="${CUR}"/>` + text(172, 104, 'small I', { size: 10, weight: 700, fill: CUR, anchor: 'middle' }) +
        pipe(P(rise), 'work', 3) + mover(P(rise), mark('work'), { dur: 1.6, ease: 'out' }) + mover('M150 80 H196 V118', mark(CUR, 3), { k: 3, dur: 1, gap: 0.3 }) +
        [174, 188, 202, 216].map((x, i) => during(sign(x, 110, '+', POS) + sign(x, 160, '−', NEG), { at: 0.3 * i, len: 1.5 - 0.3 * i })).join('') + num(2, 112, 362)) +
      stage(3, glow(gx(198), gy(150), 34, 56) +
        `<circle cx="240" cy="80" r="3" fill="${K.white}" stroke="${K.axis}" stroke-width="1.5"/><circle cx="268" cy="80" r="3" fill="${K.white}" stroke="${K.axis}" stroke-width="1.5"/>` +
        `<line x1="242" y1="79" x2="266" y2="74" stroke="${K.axis}" stroke-width="2.2"/>` + text(254, 64, 'trigger', { size: 10.5, weight: 700, anchor: 'middle' }) +
        pipe(`M${gx(190)} ${gy(300)} C${gx(196)} ${gy(300)} ${gx(198)} ${gy(30)} ${gx(206)} ${gy(0)}`, 'hot', 3.5) +
        text(gx(186), gy(212), 'in milliseconds', { size: 10, weight: 700, fill: K.hot, anchor: 'end' }) +
        lawTag(162, 254, 'W = ½CU²') + mover(`M${gx(190)} ${gy(300)} C${gx(196)} ${gy(300)} ${gx(198)} ${gy(30)} ${gx(206)} ${gy(0)}`, mark('hot'), { at: 0.2, dur: 0.6, ease: 'in' }) +
        mover('M196 118 V80 H238 M270 80 H300 V104', mark(CUR, 3), { at: 0.2, k: 4, dur: 0.5, gap: 0.12 }) + num(3, 148, 264, true)) +
      stage(4, `<rect x="280" y="104" width="40" height="92" rx="20" fill="${K.white}" stroke="${K.axis}" stroke-width="1.5"/>` +
        `<rect x="288" y="112" width="24" height="76" rx="12" fill="${K.sun}" opacity=".9"/>` +
        /* the flash: the tube lights up for a moment */
        during(`<circle cx="300" cy="150" r="58" fill="${K.hl}" opacity=".35" filter="url(#{u}-glow)"/><rect x="284" y="108" width="32" height="84" rx="16" fill="${K.hl}" opacity=".9"/>`, { at: 0, len: 0.6 }) +
        text(300, 154, 'xenon', { size: 10, weight: 700, anchor: 'middle' }) +
        [[-60, 330, 120], [0, 344, 150], [60, 330, 180]].map(([a, x, y]) => `<line x1="${x - 10}" y1="${y}" x2="${x + 2}" y2="${y + a * 0.1}" stroke="#d9b400" stroke-width="2.6" stroke-linecap="round"/>`).join('') +
        text(310, 218, 'flash\ntube', { size: 10.5, weight: 700, lh: 12 }) +
        pipe(P(again), 'work', 3) + `<path d="${P(again)}" fill="none" stroke="${K.paper}" stroke-width="3.5" stroke-dasharray="0 6"/>` +
        mover(P(again), mark('work'), { at: 0.4, dur: 1.4, ease: 'out' }) +
        num(4, 330, 92)) +
      text(gx(66), gy(120), 'a few seconds', { size: 10, weight: 700, fill: K.work });
    return frame({ h: 490, cycle: true, label: 'Process diagram: how a camera flash charges a capacitor slowly and then releases its energy in a flash, in four stages, with the voltage across the capacitor against time', body });
  }
};
