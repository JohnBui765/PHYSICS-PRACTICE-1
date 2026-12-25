/* In real life 18: Charles's law in a sky lantern (four stages, from lighting to rising and falling). */
import { K, frame, text, zoneBox, hatch, arrow, stage, num, glow, lawTag, mover, mark, ring } from './rkit.js';

/* a paper lantern: centre cx, top y, height h; open at the bottom, with a small flame under it */
function lantern(cx, y, h, flame = true) {
  const tw = h * 0.42, bw = h * 0.27;
  return `<path d="M${cx - tw} ${y + h * 0.1} Q${cx} ${y - h * 0.06} ${cx + tw} ${y + h * 0.1} L${cx + bw} ${y + h} H${cx - bw} Z" fill="${K.sand}" fill-opacity=".75" stroke="${K.matter}" stroke-width="1.5"/>` +
    `<line x1="${cx - bw}" y1="${y + h}" x2="${cx + bw}" y2="${y + h}" stroke="${K.axis}" stroke-width="1"/>` +
    (flame ? `<path d="M${cx} ${y + h - h * 0.14} q${h * 0.06} ${h * 0.08} 0 ${h * 0.14} q${-h * 0.06} ${-h * 0.06} 0 ${-h * 0.14}z" fill="${K.hot}"/>` : '');
}
const mol = (x, y) => `<circle cx="${x}" cy="${y}" r="3.2" fill="${K.matter}"/>`;

export default {
  id: 'r18', rule: 'charles-rule', zone: 'gas',
  title: 'How a sky lantern rises', vi: 'Đèn trời bay lên như thế nào',
  intro: 'A small flame heats the air inside a paper lantern, the warm air expands, and the lantern floats up in the cooler air around it.',
  formula: 'V₁ ÷ T₁ = V₂ ÷ T₂', cycle: false,
  stages: [
    { name: 'Fuel cell lit', vi: 'thắp nhiên liệu', text: 'The fuel cell under the paper lantern is lit, and the lantern is held upright while the flame burns.' },
    { name: 'Air heated', vi: 'không khí được đốt nóng', law: true, text: 'The air inside is heated, and its pressure stays about the same as the air outside, because the lantern is open at the bottom. At constant pressure V ÷ T is constant, so as T rises the air needs a bigger volume; the paper cannot stretch, so some of the warm air is pushed out of the bottom.' },
    { name: 'Lighter than the air outside', vi: 'nhẹ hơn không khí bên ngoài', text: 'There are now fewer molecules inside, so the warm air is less dense than the cold air around it. The upward push of the outside air (the upthrust) becomes greater than the weight P, and the lantern is let go.' },
    { name: 'Rising and falling', vi: 'bay lên rồi rơi xuống', text: 'The lantern rises and drifts with the wind. When the fuel burns out, the air inside cools, the lantern becomes heavier than the air it pushes aside, and it falls back to the ground.' }
  ],
  whole: 'A hot-air balloon flies in exactly the same way; its pilot controls the height by heating the air or letting some of it out.',
  good: [
    { h: 'Hot air floats.', t: 'Heat makes air molecules move faster, so fewer of them fill the same space and push out the cooler air; the bag of warm air is less dense than the air around it and floats upwards.',
      src: { title: 'NASA Glenn Research Center: Hot air balloon', url: 'https://www.grc.nasa.gov/WWW/K-12/TRC/Aeronautics/Hot_Air_Balloon.html' } },
    { h: 'Height under control.', t: 'Hot-air balloon pilots use the same law: the balloon rises while the inside air is less dense than the outside air, and letting warm air out makes it come down.',
      src: { title: 'Smithsonian National Air and Space Museum, How Things Fly: How does a hot air balloon fly?', url: 'https://howthingsfly.si.edu/ask-an-explainer/how-does-hot-air-balloon-fly' } },
    { h: 'Paper that resists fire.', t: 'Because the flame sits right under the envelope, sky lanterns are made from fire-retardant paper, with the fuel cell held below on a frame, often of wire.',
      src: { title: 'Senedd Research (Welsh Parliament): Sky lanterns', url: 'https://research.senedd.wales/research-articles/sky-lanterns/' } }
  ],
  bad: [
    { h: 'A flame nobody controls.', t: 'A sky lantern carries a naked flame wherever the wind takes it, and depending on where it comes down it can start large fires in dry material.',
      src: { title: 'Avon Fire and Rescue Service: Sky lanterns', url: 'https://www.avonfire.gov.uk/safety/outdoors/sky-lanterns/' } },
    { h: 'A danger to aircraft and rescues.', t: 'Lanterns can be drawn into aircraft engines, and red lanterns in particular can be mistaken for distress flares at sea.',
      src: { title: 'Senedd Research (Welsh Parliament): Sky lanterns', url: 'https://research.senedd.wales/research-articles/sky-lanterns/' } },
    { h: 'Harm to animals.', t: 'When lanterns come down in fields, cattle can be seriously injured or killed by eating the wire frames.',
      src: { title: 'GOV.UK (Defra): Sky lanterns cause bonfire night nuisance for farm animals', url: 'https://www.gov.uk/government/news/sky-lanterns-cause-bonfire-night-nuisance-for-farm-animals' } }
  ],
  para: 'The diagram shows how a sky lantern rises into the air. [[Overall, there are four stages,]] [[from]] lighting the lantern [[to]] its fall back to the ground. [[First,]] a small fuel cell under the paper {{is lit}}. [[Then]] the air inside {{is heated}}, [[so]] it expands and part of it {{is pushed}} out of the open bottom. [[As a result,]] the warm air becomes less dense than the air outside, and the lantern {{is lifted}} upwards. [[Finally,]] when the fuel {{is used}} up, the air cools and the lantern falls.',
  words: ['sky-lantern', 'envelope', 'buoyancy', 'density', 'naked-flame'],
  svg() {
    const inside = [[110, 230], [136, 222], [158, 236], [118, 262], [146, 256], [128, 288], [152, 284]];
    const body =
      zoneBox(4, 34, 352, 444, K.lilac, 'Festival night', K.force, 0.45) + hatch(4, 478, 352, 8) +
      stage(1, lantern(58, 366, 46) + `<circle cx="100" cy="404" r="7" fill="${K.ink}"/>` +
        `<path d="M100 411 V446 M100 446 L92 476 M100 446 L108 476 M100 420 L72 410" fill="none" stroke="${K.ink}" stroke-width="3" stroke-linecap="round"/>` +
        mover('M58 404 V384', mark('hot', 2.8), { k: 3, dur: 0.8, gap: 0.3 }) + text(50, 444, 'fuel cell lit', { size: 11.5, weight: 700, anchor: 'middle' }) + text(50, 458, 'held upright', { size: 10, fill: K.muted, anchor: 'middle' }) +
        num(1, 22, 352)) +
      stage(2, glow(132, 262, 74, 84) + lantern(132, 196, 126) +
        inside.map(([x, y]) => mol(x, y)).join('') +
        arrow('M110 230 l-8 -10', 'vel', { w: 2 }) + arrow('M158 236 l9 -8', 'vel', { w: 2 }) + arrow('M146 256 l10 8', 'vel', { w: 2 }) + arrow('M118 262 l-10 6', 'vel', { w: 2 }) +
        arrow('M112 326 l-14 16', 'hot') + arrow('M152 326 l14 16', 'hot') +
        /* hot air rises from the flame; the molecules inside move faster */
        mover('M132 300 V226', mark('hot'), { k: 3, dur: 1.1, gap: 0.3 }) +
        [['M110 230 l-10 -12', 0], ['M158 236 l11 -10', 0.3], ['M146 256 l12 10', 0.6], ['M118 262 l-12 7', 0.9]].map(([d, at]) => mover(d, mark('vel', 3), { at, dur: 0.5, k: 2, gap: 0.5 })).join('') +
        text(188, 282, 'air heated: T ↑', { size: 10.5, weight: 700, fill: K.hot }) +
        text(188, 296, 'it expands: V ↑', { size: 10.5, weight: 700, fill: K.matter }) +
        text(188, 310, 'p stays the same', { size: 10.5, weight: 700, fill: K.muted }) +
        text(132, 358, 'some warm air pushed out', { size: 10.5, weight: 700, fill: K.hot, anchor: 'middle' }) +
        lawTag(184, 320, 'V₁ ÷ T₁ = V₂ ÷ T₂') + num(2, 46, 214, true)) +
      stage(3, lantern(250, 150, 78) +
        arrow('M250 146 V104', 'force') + mover('M250 146 V108', mark('force'), { k: 2, dur: 1, ease: 'in' }) + text(244, 120, 'upthrust', { size: 10.5, weight: 700, fill: K.force, anchor: 'end' }) +
        arrow('M250 232 V258', 'force') + text(258, 254, 'P', { size: 11.5, weight: 700, fill: K.force }) +
        text(214, 164, 'less dense than', { size: 10.5, weight: 700, anchor: 'end' }) + text(214, 177, 'the air outside', { size: 10.5, weight: 700, anchor: 'end' }) +
        num(3, 296, 176)) +
      stage(4, lantern(322, 56, 36) + arrow('M276 140 Q290 112 306 98', 'ink', { dash: '4 4', flow: true }) + mover('M276 140 Q290 112 306 98', ring('ink', 3), { dur: 1 }) +
        text(300, 58, 'rises, drifts', { size: 10.5, weight: 700, anchor: 'end' }) +
        arrow('M334 100 C352 200 354 380 340 464', 'hot', { dash: '5 5' }) +
        text(336, 392, 'fuel burns out:', { size: 10.5, weight: 700, fill: K.hot, anchor: 'end' }) + text(336, 405, 'it falls, maybe', { size: 10.5, weight: 700, fill: K.hot, anchor: 'end' }) +
        text(336, 418, 'still alight', { size: 10.5, weight: 700, fill: K.hot, anchor: 'end' }) + num(4, 280, 80));
    return frame({ h: 494, label: 'Process diagram: how a sky lantern rises when the air inside is heated, in four stages', body });
  }
};
