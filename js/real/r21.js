/* In real life 21: the electric field in electrostatic spray painting of a motorbike part (five stages). */
import { K, frame, text, zoneBox, arrow, pipe, wavy, stage, num, glow, lawTag, box, mover, mark } from './rkit.js';

/* kit.js colours for electricity: field lines (C.field) and negative charge (C.neg, always with a − sign) */
const FIELD = '#4c5fd5', NEG = '#2d6a93';
const TIP = [114, 134];                                /* the electrode at the tip of the gun */
const drop = (x, y) => `<circle cx="${x}" cy="${y}" r="5.5" fill="${NEG}"/>` + text(x, y + 3.6, '−', { size: 10, weight: 700, fill: K.white, anchor: 'middle' });
/* a small arrowhead on a field line at (x, y), pointing at angle a (degrees) */
const head = (x, y, a) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M5 0L-4 -4L-4 4Z" fill="${FIELD}"/>`;
const fline = d => `<path d="${d}" fill="none" stroke="${FIELD}" stroke-width="1.5" opacity=".9"/>`;

export default {
  id: 'r21', rule: 'uniform-field-rule', zone: 'electric',
  title: 'How an electrostatic spray gun paints a motorbike part', vi: 'Súng phun sơn tĩnh điện sơn một chi tiết xe máy như thế nào',
  intro: 'The paint droplets are given a charge and the metal part is earthed, so an electric field carries the paint to the part.',
  formula: 'F = |q|E', cycle: false,
  stages: [
    { name: 'Atomising', vi: 'tán sơn thành hạt', text: 'Paint is pumped to the gun and broken up at the nozzle into a mist of very fine droplets.' },
    { name: 'Charging', vi: 'tích điện cho hạt sơn', text: 'A high-voltage electrode at the tip of the gun gives the droplets a negative charge.' },
    { name: 'Following the field', vi: 'bay theo đường sức', law: true, text: 'The part is earthed, so there is an electric field between it and the gun. E points from the part towards the negative gun, so the force on each negative droplet, F = |q|E, points the other way: the droplets are carried along the field lines to the part.' },
    { name: 'Wrapping round', vi: 'sơn bám vòng ra sau', text: 'Field lines also curve round to the edges and the back of the part, so droplets that pass the front are pulled round and coat the back too.' },
    { name: 'Curing', vi: 'sấy (làm khô màng sơn)', text: 'The painted part is moved on and dried until the coat is hard, often in a warm oven.' }
  ],
  whole: 'The paint does not simply fly in a straight line: every charged droplet goes where the electric force sends it, along the field lines.',
  good: [
    { h: 'Paint all round.', t: 'A conventional gun covers only the surface in front of it; an electrostatic gun wraps the paint round the part, so less paint is used.',
      src: { title: 'Graco: Conventional vs electrostatic paint spray guns', url: 'https://graco.com/us/en/in-plant-manufacturing/solutions/articles/conventional-vs-electrostatic-spray-guns.html' } },
    { h: 'Little overspray.', t: 'Because the charged paint is pulled on to the part, much more of it lands there: the maker quotes a transfer efficiency of up to about 95 percent, with little overspray.',
      src: { title: 'Graco: Conventional vs electrostatic paint spray guns', url: 'https://graco.com/us/en/in-plant-manufacturing/solutions/articles/conventional-vs-electrostatic-spray-guns.html' } },
    { h: 'Cleaner air, lower costs.', t: 'Using less paint means buying less of it and releasing fewer solvent vapours (VOCs) into the air.',
      src: { title: 'Graco: Electrostatic spray gun basics', url: 'https://graco.com/us/en/in-plant-manufacturing/solutions/articles/electrostatic-spray-gun-basics.html' } }
  ],
  bad: [
    { h: 'Empty corners.', t: 'Charged paint goes to the nearest earthed surface, which is the edge of a corner, not its inside (the Faraday cage effect). Painters lower the voltage, or use a conventional gun, for deep corners.',
      src: { title: 'Graco: Conventional vs electrostatic paint spray guns', url: 'https://graco.com/us/en/in-plant-manufacturing/solutions/articles/conventional-vs-electrostatic-spray-guns.html' } },
    { h: 'Paint on the painter.', t: 'If the part or the painter is not properly earthed, the paint can wrap back on to the painter or fall to the floor, and there is a risk of electric shock.',
      src: { title: 'Graco: Electrostatic spray gun safety, stay grounded', url: 'https://www.graco.com/us/en/in-plant-manufacturing/solutions/articles/liquid-finishing/stay-grounded.html' } },
    { h: 'Sparks.', t: 'US workplace rules require every conductive object in the spraying area to be earthed, and fixed equipment to keep the parts at least twice the sparking distance from the electrodes.',
      src: { title: 'Cornell Law School LII: 29 CFR 1910.107, Spray finishing using flammable and combustible materials', url: 'https://www.law.cornell.edu/cfr/text/29/1910.107' } }
  ],
  para: 'The diagram illustrates how a metal motorbike part is painted with an electrostatic spray gun. [[Overall, the process has five stages,]] from liquid paint to a hard coat. [[To begin with,]] the paint {{is pumped}} to the gun, where it {{is broken up}} into a fine mist. [[Next,]] the droplets {{are given}} a negative charge by an electrode at the tip of the gun. [[Because]] the part {{is earthed}}, the charged droplets {{are pulled}} along the field lines towards it, [[and]] many of them curve round to coat its edges and back, so very little paint is wasted. [[Finally,]] the painted part {{is dried}} until the coat is hard.',
  words: ['spray-gun', 'atomise', 'overspray', 'transfer-efficiency'],
  svg() {
    const [tx, ty] = TIP;
    /* field lines from the part (left face, top, bottom and back) to the electrode */
    const L = [
      [[236, 112], [200, 112], [150, 124], [tx + 4, ty - 2]], [[234, 140], [190, 138], [150, 136], [tx + 6, ty]],
      [[236, 170], [196, 172], [150, 146], [tx + 4, ty + 2]], [[244, 196], [210, 214], [150, 170], [tx + 2, ty + 4]],
      [[252, 92], [220, 64], [150, 100], [tx + 2, ty - 4]],
      [[318, 120], [330, 60], [200, 52], [tx, ty - 6]], [[318, 176], [334, 236], [200, 236], [tx, ty + 6]]
    ];
    const lines = L.map(([a, b, c, d]) => `M${a[0]} ${a[1]} C${b[0]} ${b[1]} ${c[0]} ${c[1]} ${d[0]} ${d[1]}`);
    /* the same lines from the gun to the part: the way the − droplets go (against E) */
    const back = L.map(([a, b, c, d]) => `M${d[0]} ${d[1]} C${c[0]} ${c[1]} ${b[0]} ${b[1]} ${a[0]} ${a[1]}`);
    const flyer = `<circle r="4.5" fill="${NEG}" opacity=".9"/>`;
    /* an arrowhead half-way along each line, pointing the way E points (from the part to the gun) */
    const mid = ([a, b, c, d], t = 0.5) => {
      const u = 1 - t, P = i => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i];
      const D = i => 3 * u * u * (b[i] - a[i]) + 6 * u * t * (c[i] - b[i]) + 3 * t * t * (d[i] - c[i]);
      return head(+P(0).toFixed(1), +P(1).toFixed(1), +(Math.atan2(D(1), D(0)) * 180 / Math.PI).toFixed(1));
    };
    const body =
      zoneBox(6, 30, 348, 270, K.grey, 'Spray booth', K.muted, 0.5) +
      /* the conveyor, earthed, and the part hanging from it */
      pipe('M150 46 H344', 'axis', 3) + pipe('M276 46 V90', 'axis', 2) +
      pipe('M344 46 V62', 'axis', 2) + `<path d="M334 62 H354 M338 67 H350 M342 72 H346" stroke="${K.axis}" stroke-width="2"/>` +
      text(332, 64, 'earthed', { size: 10, weight: 700, anchor: 'end' }) + text(160, 40, 'conveyor', { size: 10, fill: K.muted }) +
      /* the gun and the paint pot */
      `<rect x="22" y="252" width="42" height="40" rx="5" fill="${K.white}" stroke="${K.axis}" stroke-width="1.5"/>` +
      text(43, 276, 'paint', { size: 10, weight: 700, anchor: 'middle' }) + pipe('M43 252 V200 Q43 190 52 186', 'matter', 3) +
      `<path d="M44 148 L36 192 L58 192 L64 148 Z" fill="${K.white}" stroke="${K.axis}" stroke-width="1.5"/>` +
      `<rect x="22" y="122" width="78" height="26" rx="8" fill="${K.white}" stroke="${K.axis}" stroke-width="1.5"/>` +
      text(56, 139, 'spray gun', { size: 10, weight: 700, anchor: 'middle' }) +
      stage(1, `<path d="M100 127 L110 130 L110 138 L100 141 Z" fill="${K.axis}"/>` +
        [[124, 120], [128, 150], [134, 112], [138, 158]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="${K.muted}"/>`).join('') +
        ['M112 132 L136 114', 'M112 136 L140 156', 'M112 134 L142 134'].map((d, i) => mover(d, mark('axis', 2.2), { at: i * 0.2, dur: 0.7, k: 2, gap: 0.5 })).join('') +
        text(68, 108, 'fine mist', { size: 10.5, weight: 700, anchor: 'middle' }) + num(1, 22, 106)) +
      stage(2, `<line x1="110" y1="134" x2="${tx}" y2="${ty}" stroke="${K.ink}" stroke-width="2"/>` +
        text(70, 214, 'high-voltage', { size: 10, weight: 700, anchor: 'start' }) + text(70, 227, 'electrode (−)', { size: 10, weight: 700, fill: NEG, anchor: 'start' }) +
        `<line x1="104" y1="206" x2="${tx}" y2="${ty + 10}" stroke="${K.muted}" stroke-width="1"/>` +
        mover(`M${tx} ${ty} L${tx + 30} ${ty - 2}`, `<g>${drop(0, 0)}</g>`, { k: 2, dur: 0.8, gap: 0.5 }) + num(2, 92, 250)) +
      /* the part: a fuel-tank shape */
      `<path d="M236 104 Q238 90 262 90 L300 90 Q318 92 318 120 L318 176 Q316 200 290 200 L250 200 Q236 198 236 180 Z" fill="${K.lilac}" stroke="${K.axis}" stroke-width="1.5"/>` +
      text(277, 146, 'metal', { size: 10.5, weight: 700, anchor: 'middle' }) + text(277, 159, 'part', { size: 10.5, weight: 700, anchor: 'middle' }) +
      stage(3, glow(178, 146, 66, 52) + lines.slice(0, 5).map(fline).join('') +
        L.slice(0, 5).map(l => mid(l, 0.35)).join('') +
        drop(156, 126) + drop(176, 141) + drop(162, 163) + drop(210, 118) +
        arrow('M176 141 H204', 'force', { w: 2.2 }) + arrow('M210 118 H232', 'force', { w: 2.2 }) +
        back.slice(0, 5).map((d, i) => mover(d, flyer, { at: i * 0.15, dur: 1, k: 2, gap: 0.5 })).join('') +
        text(190, 132, 'F', { size: 12, weight: 700, fill: K.force, italic: true, anchor: 'middle' }) +
        text(150, 186, 'E', { size: 12, weight: 700, fill: FIELD, italic: true, anchor: 'middle' }) +
        lawTag(150, 254, 'F = |q|E') + num(3, 178, 82, true)) +
      stage(4, lines.slice(5).map(fline).join('') + L.slice(5).map(l => mid(l)).join('') + back.slice(5).map((d, i) => mover(d, flyer, { at: i * 0.3, dur: 1.2, k: 2, gap: 0.4 })).join('') +
        drop(326, 92) + drop(330, 206) + `<path d="M318 120 L318 176" stroke="${NEG}" stroke-width="4"/>` +
        text(323, 152, 'back', { size: 10, weight: 700, fill: NEG }) + text(323, 165, 'coated', { size: 10, weight: 700, fill: NEG }) +
        num(4, 338, 128)) +
      /* key and oven */
      zoneBox(6, 330, 160, 140, K.white, 'Key', K.muted, 0.9) +
      drop(28, 356) + text(42, 360, 'charged paint droplet', { size: 10 }) +
      fline('M18 386 H40') + head(38, 386, 0) + text(46, 390, 'field line (E)', { size: 10, fill: FIELD }) +
      arrow('M18 414 H40', 'force', { w: 2.2 }) + text(46, 418, 'force F on a droplet', { size: 10, fill: K.force }) +
      text(18, 446, 'E points to the − gun;', { size: 10, fill: K.muted }) + text(18, 459, 'F on − charge: to the part', { size: 10, fill: K.muted }) +
      stage(5, zoneBox(186, 330, 168, 140, K.sand, 'Oven', '#a55a10', 0.45) +
        `<path d="M236 384 Q238 372 256 372 L290 372 Q304 374 304 396 L304 424 Q302 440 282 440 L250 440 Q236 438 236 426 Z" fill="${NEG}" opacity=".8" stroke="${K.axis}" stroke-width="1.5"/>` +
        wavy(212, 456, 40, 'up', 'hot') + wavy(330, 456, 40, 'up', 'hot') +
        text(270, 462, 'the coat hardens', { size: 10.5, weight: 700, anchor: 'middle' }) + num(5, 202, 352));
    return frame({ h: 480, label: 'Process diagram: how an electrostatic spray gun paints a metal motorbike part, in five stages', body });
  }
};
