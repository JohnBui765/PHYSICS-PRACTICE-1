/* In real life 14: the temperature during a change of state in an electric rice cooker (four stages, with its heating curve). */
import { K, frame, text, zoneBox, arrow, pipe, wavy, stage, num, glow, lawTag, mover, mark, ring } from './rkit.js';

const tY = t => 470 - (t - 20) * 1.5;            /* the graph's temperature scale */
const lead = (x1, y1, x2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y1}" stroke="${K.muted}" stroke-width="1"/>`;
const lamp = (x, y, on, c, label) => `<circle cx="${x}" cy="${y}" r="6" fill="${on ? c : K.white}" stroke="${K.axis}" stroke-width="1.5"/>` + text(x + 11, y + 4, label, { size: 10.5, weight: 700, fill: on ? c : K.muted });

export default {
  id: 'r14', rule: 'state-change-rule', zone: 'thermal',
  title: 'How a rice cooker knows the rice is ready', vi: 'Nồi cơm điện biết cơm đã chín như thế nào',
  intro: 'A simple rice cooker has no timer: it watches the temperature of its pan, which stays at 100 °C while there is still water to boil.',
  formula: 'Q = m L', cycle: false,
  stages: [
    { name: 'Heating', vi: 'đun nóng', text: 'The heating plate warms the pan, the water and the rice, and the temperature rises towards 100 °C (Q = m c ΔT).' },
    { name: 'Boiling', vi: 'sôi', law: true, text: 'The water boils. While there is still free water in the pan, the temperature stays at about 100 °C: the heat from the plate goes into turning water into steam (Q = m L), not into raising the temperature, while the rice soaks up the rest of the water.' },
    { name: 'Water used up', vi: 'cạn nước', text: 'Once the free water has been absorbed or boiled away, nothing holds the temperature at 100 °C, so the bottom of the pan gets hotter than 100 °C.' },
    { name: 'Keep warm', vi: 'giữ ấm', text: 'The thermostat senses the rise and switches the heater to low power, which keeps the cooked rice warm, at about 65 °C.' }
  ],
  whole: 'The flat part of the heating curve is the signal: while it is flat, there is still water in the pan.',
  good: [
    { h: 'No timer needed.', t: 'The temperature stays at the boiling point while water is left; when it rises, the thermostat detects the change and switches the cooker to Keep warm or off.',
      src: { title: 'Zojirushi: Back to basics, conventional rice cookers', url: 'https://store.zojirushi.com/blogs/zojirushi-food-culture-blog/back-to-basics-conventional-rice-cookers' } },
    { h: 'Steam carries a lot of heat.', t: 'Each gram of steam gives out its latent heat, about 539 calories, as it condenses, far more than water at the same temperature, which is why steam cooks food so well.',
      src: { title: 'University of Wisconsin\u2013Stevens Point: Physics lecture on latent heat', url: 'https://www4.uwsp.edu/physastr/kmenning/Phys203/Lect38.html' } },
    { h: 'Kept warm, not cooked on.', t: 'After cooking, many cookers switch to a low-power warming mode that holds the rice at about 65 °C.',
      src: { title: 'Wikipedia: Rice cooker', url: 'https://en.wikipedia.org/wiki/Rice_cooker' } }
  ],
  bad: [
    { h: 'Steam burns.', t: 'Steam from the vent condenses on skin and gives out its latent heat there, so it causes a much more serious burn than water at the same temperature.',
      src: { title: 'University of Wisconsin\u2013Stevens Point: Physics lecture on latent heat', url: 'https://www4.uwsp.edu/physastr/kmenning/Phys203/Lect38.html' } },
    { h: 'High places.', t: 'High up, water boils below 100 °C, so food takes longer to cook; turning up the heat does not help, because boiling water cannot get hotter than its boiling point.',
      src: { title: 'USDA Food Safety and Inspection Service: High altitude cooking', url: 'https://www.fsis.usda.gov/es/node/3340' } },
    { h: 'Rice left to cool slowly.', t: 'Bacteria in rice form spores that survive boiling, so cooked rice should be kept hot, at 60 °C or above, or cooled quickly and put in the fridge.',
      src: { title: 'Food Standards Australia New Zealand: Bacillus cereus', url: 'https://www.foodstandards.gov.au/consumer/safety/foodborne-illness/bacillus-cereus' } }
  ],
  para: 'The diagram shows how an electric rice cooker cooks rice and then keeps it warm. [[Overall, there are four stages,]] and the temperature of the pan {{is shown}} on a graph. [[First,]] the water and rice {{are heated}} by a plate under the pan [[until]] the water boils. [[During the second stage,]] the temperature stays at about 100 °C [[while]] the water {{is turned}} into steam or {{is absorbed}} by the rice. [[Once]] the free water has gone, the pan becomes hotter than 100 °C. [[Finally,]] this rise {{is detected}} by a thermostat, and the cooker {{is switched}} to Keep warm.',
  words: ['thermostat', 'heating-plate', 'inner-pan', 'steam-vent', 'keep-warm-mode'],
  svg() {
    const rice = [[60, 196], [76, 200], [92, 194], [108, 200], [124, 196], [140, 200], [156, 194], [68, 186], [100, 186], [132, 186], [150, 184]];
    const body =
      zoneBox(4, 34, 352, 246, K.sand, 'The rice cooker', '#a55a10', 0.3) + zoneBox(4, 300, 352, 194, K.grey, 'Temperature of the pan', K.muted, 0.45) +
      /* cooker: body, lid, inner pan */
      `<rect x="30" y="98" width="160" height="150" rx="18" fill="${K.white}" stroke="${K.axis}" stroke-width="1.5"/>` +
      `<path d="M28 106 Q110 54 192 106 Z" fill="${K.white}" stroke="${K.axis}" stroke-width="1.5"/><rect x="104" y="72" width="12" height="8" rx="2" fill="${K.axis}"/>` +
      `<rect x="46" y="114" width="128" height="100" rx="6" fill="#f4f1ea" stroke="${K.axis}" stroke-width="1.5"/>` +
      `<rect x="48" y="160" width="124" height="52" fill="${K.cold}" opacity=".28"/>` +
      rice.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="2.2" fill="${K.white}" stroke="${K.sand}"/>`).join('') +
      text(110, 136, 'inner pan', { size: 10.5, weight: 700, anchor: 'middle' }) +
      lamp(220, 262, false, K.hot, 'Cook') + lamp(290, 262, false, K.warm, 'Warm') +
      /* graph axes */
      arrow('M54 474 V310', 'axis', { w: 1.5 }) + arrow('M50 470 H350', 'axis', { w: 1.5 }) +
      text(62, 320, 't (°C)', { size: 10.5, weight: 700 }) + text(348, 488, 'time', { size: 10.5, fill: K.muted, anchor: 'end' }) +
      `<line x1="54" y1="${tY(100)}" x2="346" y2="${tY(100)}" stroke="${K.muted}" stroke-width="1" stroke-dasharray="4 4"/>` +
      text(48, tY(100) + 4, '100', { size: 10, fill: K.muted, anchor: 'end' }) + text(48, tY(65) + 4, '65', { size: 10, fill: K.muted, anchor: 'end' }) +
      text(48, tY(30) + 4, '30', { size: 10, fill: K.muted, anchor: 'end' }) +
      stage(1, `<rect x="46" y="218" width="128" height="9" rx="3" fill="${K.hot}"/>` + wavy(70, 214, 30, 'up', 'hot') + wavy(150, 214, 30, 'up', 'hot') +
        lead(176, 222, 204) + text(208, 226, 'heating plate', { size: 10.5, weight: 700, fill: K.hot }) +
        `<circle cx="220" cy="262" r="6" fill="${K.hot}"/>` +
        pipe(`M58 ${tY(30)} L128 ${tY(100)}`, 'hot', 3.5) + mover(`M58 ${tY(30)} L128 ${tY(100)}`, mark('hot'), { dur: 1.6 }) + num(1, 76, 380)) +
      stage(2, glow(184, tY(100), 74, 26) + wavy(110, 68, 34, 'up', 'cold') + text(124, 46, 'steam', { size: 10.5, weight: 700, fill: K.cold }) +
        lead(130, 76, 204) + text(208, 80, 'steam vent', { size: 10.5, weight: 700 }) +
        [[80, 172], [118, 168], [150, 176]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="none" stroke="${K.cold}" stroke-width="1.5"/>`).join('') +
        [[80, 0], [118, 0.35], [150, 0.7]].map(([x, at]) => mover(`M${x} 206 V166`, ring('cold', 3), { at, dur: 0.9 })).join('') +
        lead(174, 170, 204) + text(208, 166, 'water boils', { size: 10.5, weight: 700, fill: K.cold }) + text(208, 179, 'rice soaks it up', { size: 10, fill: K.muted }) +
        pipe(`M128 ${tY(100)} H240`, 'warm', 3.5) + mover(`M128 ${tY(100)} H240`, mark('warm'), { dur: 1.6 }) + text(184, tY(100) + 20, 'flat: t stays at 100 °C', { size: 10.5, weight: 700, anchor: 'middle' }) +
        lawTag(142, 320, 'Q = m L, ΔT = 0') + num(2, 124, 330, true)) +
      stage(3, `<rect x="100" y="228" width="20" height="10" rx="2" fill="${K.white}" stroke="${K.ink}" stroke-width="1.5"/>` +
        `<path d="M110 238 l-5 3 l10 3 l-10 3 l10 3 l-5 2" fill="none" stroke="${K.ink}" stroke-width="1.5"/>` +
        lead(122, 240, 204) + text(208, 244, 'thermostat', { size: 10.5, weight: 700 }) +
        pipe(`M240 ${tY(100)} L262 ${tY(110)}`, 'hot', 3.5) + mover(`M240 ${tY(100)} L262 ${tY(110)}`, mark('hot'), { dur: 1.2 }) + text(268, tY(110) - 6, 'above 100 °C', { size: 10.5, weight: 700, fill: K.hot }) +
        num(3, 296, 354)) +
      stage(4, `<circle cx="290" cy="262" r="6" fill="${K.warm}"/>` +
        pipe(`M262 ${tY(110)} L288 ${tY(65)} H344`, 'cold', 3.5) + mover(`M262 ${tY(110)} L288 ${tY(65)} H344`, mark('cold'), { dur: 1.6 }) + text(344, tY(65) + 20, 'keep warm, about 65 °C', { size: 10.5, weight: 700, fill: K.cold, anchor: 'end' }) +
        num(4, 324, 384));
    return frame({ h: 500, label: 'Process diagram: how an electric rice cooker cooks rice and switches to Keep warm, in four stages, with the temperature of its pan', body });
  }
};
