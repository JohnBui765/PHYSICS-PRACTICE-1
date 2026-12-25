/* In real life 20: Coulomb's law in a laser printer (five stages, with a close-up of the transfer stage). */
import { K, frame, text, zoneBox, arrow, pipe, wavy, stage, num, glow, lawTag, flow, march, mover, mark } from './rkit.js';

/* the charge colours of the demonstrations (kit.js C.pos and C.neg); always drawn with a + or − sign as well */
const POS = '#d4533f', NEG = '#2d6a93';
const DX = 170, DY = 186, DR = 60;                  /* the drum */
const at = (deg, r = DR) => [DX + r * Math.cos(deg * Math.PI / 180), DY + r * Math.sin(deg * Math.PI / 180)];
const sign = (x, y, s, c, size = 14) => text(x, y + size * 0.36, s, { size, weight: 700, fill: c, anchor: 'middle' });
const toner = (x, y, r = 4.2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${K.ink}"/>`;
const lead = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${K.muted}" stroke-width="1"/>`;

export default {
  id: 'r20', rule: 'coulomb-law', zone: 'electric',
  title: 'How a laser printer puts toner on paper', vi: 'Máy in laser đưa mực lên giấy như thế nào',
  intro: 'A laser printer draws the page as a pattern of charge on a turning drum, then moves powdered toner with electric forces.',
  formula: 'F = k|q₁q₂| ÷ (εr²)', cycle: false,
  stages: [
    { name: 'Charging', vi: 'tích điện cho trống', text: 'A charge roller gives the whole surface of the turning drum an even negative charge.' },
    { name: 'Laser exposure', vi: 'chiếu laser (ghi ảnh)', text: 'The laser is switched on and off by the computer\u2019s data. Where it shines on the drum, the coating conducts and the charge leaks away, so the page is "written" as dots with no charge.' },
    { name: 'Development', vi: 'hiện ảnh (phủ mực)', text: 'Negatively charged toner is brought up to the drum. It is pushed away from the charged background (like charges repel) and settles only on the dots with no charge.' },
    { name: 'Transfer', vi: 'chuyển mực sang giấy', law: true, text: 'A roller under the paper is given a positive charge. Unlike charges attract, so the negative toner is pulled off the drum on to the paper. By F = k|q₁q₂| ÷ (εr²) the force is large because the distance r is tiny.' },
    { name: 'Fusing', vi: 'sấy (cố định mực)', text: 'Hot rollers melt the toner and press it on to the surface of the paper, so the page comes out dry. The drum is cleaned and charged again for the next page.' }
  ],
  whole: 'Every move of the toner is an electric force: like charges keep it off the background, unlike charges pull it on to the paper.',
  good: [
    { h: 'Exact dots.', t: 'The laser is switched on and off by the computer\u2019s data, so the charge pattern, and then the toner, is laid down dot by dot; lighter and darker shades are made by spacing the toner dots.',
      src: { title: 'Rochester Institute of Technology, Image Permanence Institute: Electrophotographic prints', url: 'https://www.rit.edu/ipi/dp3/digital-printing-technologies/electrophotographic' } },
    { h: 'Rollers instead of wires.', t: 'Ozone is made by the high-voltage corona wires that charge the drum in some printers. Printers that charge the drum another way, with no corona wires, make no ozone.',
      src: { title: 'University of California Office of the President: Ozone from laser printers', url: 'https://ucop.edu/risk-services/_files/bsas/safetymeetings/ozonefrprinters.pdf' } },
    { h: 'Dry at once.', t: 'The fuser melts the toner and bonds it to the surface of the paper; the toner is not soaked up like liquid ink.',
      src: { title: 'BCcampus Open Textbook: Graphic Design and Print Production Fundamentals, 6.4 Electrophotographic process', url: 'https://opentextbc.ca/graphicdesign/chapter/6-4-electrophotographic-process/' } }
  ],
  bad: [
    { h: 'Tiny particles in the air.', t: 'Laser printers give off ultrafine particles, and some printers give off far more than others. Putting printers where ventilation dilutes the particles, or in a separate room away from desks, lowers what people breathe.',
      src: { title: 'Safe Work Australia: Nanoparticles from printer emissions in workplace environments', url: 'https://www.safeworkaustralia.gov.au/system/files/documents/1702/nanoparticles_from_printer_emissions.pdf' } },
    { h: 'Ozone near the user.', t: 'In printers with corona wires, ozone forms while printing and can irritate the eyes, nose and throat. The printer needs good air movement, its exhaust pointed away from people, and its ozone filter changed when the maker says.',
      src: { title: 'University of California Office of the President: Ozone from laser printers', url: 'https://ucop.edu/risk-services/_files/bsas/safetymeetings/ozonefrprinters.pdf' } },
    { h: 'Toner that rubs off.', t: 'The fuser must suit the paper: too little heat and the toner scratches off or does not bond at all; too much heat on thin paper makes its moisture boil and the toner bubbles.',
      src: { title: 'BCcampus Open Textbook: Graphic Design and Print Production Fundamentals, 6.4 Electrophotographic process', url: 'https://opentextbc.ca/graphicdesign/chapter/6-4-electrophotographic-process/' } }
  ],
  para: 'The diagram shows how a laser printer puts an image on a sheet of paper. [[Overall, there are five stages,]] four of which depend on electric charge. [[First,]] the surface of a turning drum {{is given}} an even negative charge. [[Next,]] a laser {{is shone}} on to the drum wherever the dots of the page will be, and the charge leaks away from those places. [[After that,]] negatively charged toner {{is brought}} to the drum, where it sticks only to the uncharged dots. [[In the fourth stage,]] the toner {{is pulled}} on to the paper by a positively charged roller underneath. [[Finally,]] the paper {{is passed}} between hot rollers, which melt the toner and fix it in place.',
  words: ['toner', 'photosensitive-drum', 'transfer-roller', 'fuser'],
  svg() {
    /* the drum's charge: − all round except the dots the laser has written (upper left) and the toner patch (left, bottom) */
    let charges = '';
    for (let a = 0; a < 360; a += 20) {
      const [x, y] = at(a, DR - 11);
      if (a >= 200 && a <= 240) continue;               /* written by the laser: no charge */
      if (a >= 100 && a <= 180) continue;               /* covered with toner */
      charges += sign(x, y, '−', NEG, 15);
    }
    const tonerOnDrum = [110, 125, 140, 155, 170].map(a => { const [x, y] = at(a, DR + 4); return toner(x, y); }).join('');
    const body =
      zoneBox(6, 30, 348, 268, K.grey, 'Inside the printer', K.muted, 0.5) +
      /* the drum, turning anticlockwise */
      `<circle cx="${DX}" cy="${DY}" r="${DR}" fill="${K.leaf}" stroke="${K.axis}" stroke-width="1.5"/>` + charges +
      `<path d="M${DX + 16} ${DY - 22} A27 27 0 1 0 ${DX + 26} ${DY + 6}" fill="none" stroke="${K.axis}" stroke-width="1.6"/>` + flow(`M${DX + 16} ${DY - 22} A27 27 0 1 0 ${DX + 26} ${DY + 6}`, 'axis', { w: 1.6, dash: '2 6' }) +
      `<path d="M${DX + 26} ${DY + 12} l-6 -7 l9 -1 z" fill="${K.axis}"/>` +
      text(DX, DY + 4, 'drum', { size: 11, weight: 700, anchor: 'middle' }) +
      /* the paper path, left to right under the drum */
      `<rect x="14" y="${DY + DR + 1}" width="336" height="5" fill="${K.white}" stroke="${K.axis}" stroke-width="1"/>` +
      arrow(`M24 ${DY + DR + 18} H64`, 'axis', { w: 1.8, flow: true }) + mover(`M24 ${DY + DR + 3} H346`, `<rect x="-4" y="-1.5" width="8" height="3" fill="${K.ink}"/>`, { k: 3, loop: 4 }) + text(24, DY + DR + 32, 'paper', { size: 10.5, weight: 700 }) +
      stage(1, `<circle cx="244" cy="128" r="13" fill="${K.white}" stroke="${K.axis}" stroke-width="1.5"/>` + sign(244, 128, '−', NEG, 13) +
        lead(258, 128, 270, 128) + mover('M236 138 L226 150', mark(NEG, 3), { k: 3, dur: 0.6, gap: 0.35 }) + text(274, 124, 'charge', { size: 10.5, weight: 700 }) + text(274, 137, 'roller', { size: 10.5, weight: 700 }) +
        num(1, 262, 100)) +
      stage(2, `<rect x="40" y="50" width="78" height="28" rx="6" fill="${K.white}" stroke="${K.axis}" stroke-width="1.5"/>` +
        text(79, 68, 'laser', { size: 11, weight: 700, anchor: 'middle' }) +
        march(`M104 78 L${at(220)[0]} ${at(220)[1]}`, POS, '6 3', 2.4, { speed: 40 }) +
        text(130, 104, 'laser beam', { size: 10, fill: K.muted }) +
        num(2, 26, 64)) +
      stage(3, `<rect x="18" y="130" width="58" height="70" rx="8" fill="${K.white}" stroke="${K.axis}" stroke-width="1.5"/>` +
        [[30, 152], [44, 146], [58, 154], [34, 168], [50, 164], [64, 172], [28, 184], [46, 182], [62, 188]].map(([x, y]) => toner(x, y, 3.6)).join('') +
        `<circle cx="${DX - DR - 13}" cy="${DY + 6}" r="12" fill="${K.white}" stroke="${K.axis}" stroke-width="1.5"/>` +
        tonerOnDrum + mover(`M66 170 Q88 176 ${DX - DR - 2} ${DY + 2}`, `<circle r="3.4" fill="${K.ink}"/>`, { k: 3, dur: 0.8, gap: 0.3 }) + text(47, 214, 'toner', { size: 10.5, weight: 700, anchor: 'middle' }) +
        text(47, 227, '(charged −)', { size: 10, fill: NEG, anchor: 'middle' }) + num(3, 18, 130)) +
      stage(5, `<circle cx="300" cy="${DY + DR - 12}" r="15" fill="${K.white}" stroke="${K.hot}" stroke-width="2.4"/>` +
        `<circle cx="300" cy="${DY + DR + 20}" r="15" fill="${K.white}" stroke="${K.axis}" stroke-width="1.5"/>` +
        wavy(300, DY + DR - 30, 30, 'up', 'hot') + text(322, DY + 6, 'hot', { size: 10.5, weight: 700, fill: K.hot }) + text(322, DY + 19, 'rollers', { size: 10.5, weight: 700, fill: K.hot }) +
        mover(`M284 ${DY + DR} H346`, `<rect x="-2.5" y="-1.3" width="5" height="2.6" fill="${K.ink}"/>`, { k: 3, dur: 1, gap: 0.3 }) + [324, 332, 340].map(x => `<rect x="${x}" y="${DY + DR - 1}" width="5" height="2.6" fill="${K.ink}"/>`).join('') +
        text(300, DY + DR + 50, 'fuser', { size: 10.5, weight: 700, anchor: 'middle' }) + num(5, 338, DY + DR + 36)) +
      /* the close-up of stage 4: the law */
      zoneBox(6, 330, 348, 160, K.sea, 'Close-up of stage 4', K.cold, 0.6) +
      stage(4, `<circle cx="${DX}" cy="${DY + DR + 19}" r="12" fill="${K.white}" stroke="${K.axis}" stroke-width="1.5"/>` + sign(DX, DY + DR + 19, '+', POS, 13) +
        text(DX + 18, DY + DR + 34, 'transfer roller', { size: 10.5, weight: 700 }) + num(4, DX - 34, DY + DR + 26, true) +
        glow(180, 404, 150, 46) +
        `<rect x="22" y="346" width="316" height="18" rx="4" fill="${K.leaf}" stroke="${K.axis}" stroke-width="1"/>` +
        text(30, 359, 'drum', { size: 10, weight: 700 }) +
        [86, 140, 248, 302].map(x => sign(x, 355, '−', NEG, 17)).join('') +
        `<rect x="22" y="420" width="316" height="8" fill="${K.white}" stroke="${K.axis}" stroke-width="1"/>` +
        text(30, 442, 'paper', { size: 10, weight: 700 }) +
        [80, 130, 180, 230, 280].map(x => sign(x, 446, '+', POS, 16)).join('') +
        [[214, 384], [238, 392], [262, 382], [226, 404], [250, 410]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${NEG}"/>` + sign(x, y, '−', K.white, 11)).join('') +
        arrow('M200 384 V410', 'force', { w: 2.2 }) + arrow('M278 384 V410', 'force', { w: 2.2 }) +
        /* the − toner is pulled off the drum on to the paper above the + roller */
        [[214, 0], [238, 0.3], [262, 0.6]].map(([x, at]) => mover(`M${x} 370 V412`, `<circle r="6" fill="${NEG}" opacity=".85"/>`, { at, dur: 0.9, ease: 'in' })).join('') +
        mover('M200 384 V406', mark('force'), { k: 2, dur: 0.8 }) + mover('M278 384 V406', mark('force'), { k: 2, dur: 0.8 }) +
        text(196, 398, 'F', { size: 12, weight: 700, fill: K.force, anchor: 'end', italic: true }) +
        text(316, 392, 'toner', { size: 10, weight: 700, fill: NEG, anchor: 'middle' }) + text(316, 404, 'pulled down', { size: 10, weight: 700, fill: NEG, anchor: 'middle' }) +
        text(180, 472, 'unlike charges attract: − toner, + roller under the paper', { size: 10.5, weight: 700, anchor: 'middle' }) +
        lawTag(22, 384, 'F = k|q₁q₂| ÷ (εr²)'));
    return frame({ h: 500, label: 'Process diagram: how a laser printer moves toner on to paper with electric forces, in five stages, with a close-up of the transfer stage', body });
  }
};
