/* In real life 19: the equation of state of an ideal gas in a pressure cooker (four stages). */
import { K, frame, text, zoneBox, arrow, wavy, stage, num, glow, lawTag, mover, mark, ring, wavyD } from './rkit.js';

const mol = (x, y) => `<circle cx="${x}" cy="${y}" r="3.4" fill="${K.matter}"/>`;

export default {
  id: 'r19', rule: 'ideal-gas-rule', zone: 'gas',
  title: 'How a pressure cooker cooks food faster', vi: 'Nồi áp suất nấu chín thức ăn nhanh hơn như thế nào',
  intro: 'A pressure cooker traps the gas above the food, so heating it raises the pressure and the water can get hotter than 100 °C.',
  formula: 'p₁V₁ ÷ T₁ = p₂V₂ ÷ T₂', cycle: false,
  stages: [
    { name: 'Sealed', vi: 'đậy kín nắp', text: 'Food and some water are put in, and the lid is locked. The rubber gasket makes the pot airtight, so the gas above the food has a fixed volume.' },
    { name: 'Heated', vi: 'đun nóng', law: true, text: 'The trapped air and steam are heated at a fixed volume. From pV ÷ T = constant with V fixed, p₁ ÷ T₁ = p₂ ÷ T₂, so the pressure rises as T rises; more water also turns into steam, which raises the pressure even more.' },
    { name: 'Hotter boiling', vi: 'sôi ở nhiệt độ cao hơn', text: 'At this higher pressure, water boils at a higher temperature, about 115 to 120 °C instead of 100 °C, so the food cooks faster.' },
    { name: 'Steam let out', vi: 'xả hơi', text: 'When the pressure reaches the set value, the weighted valve is lifted and lets out steam, so the pressure stays steady. A safety valve opens if the main valve is blocked.' }
  ],
  whole: 'The lid turns the cooker into a fixed volume of gas: without it, the pressure would stay at about 1 atm and the water at 100 °C.',
  good: [
    { h: 'Faster cooking, even up a mountain.', t: 'Cooking under pressure raises the boiling point of water, so food cooks faster; at high altitudes, where water boils below 100 °C, a pressure cooker is an essential tool.',
      src: { title: 'USDA Food Safety and Inspection Service: High altitude cooking', url: 'https://www.fsis.usda.gov/es/node/3340' } },
    { h: 'Hot enough to make food safe.', t: 'Only pressurised steam can heat home-canned food to about 116 °C (240 °F), the temperature needed to destroy the spores of dangerous bacteria; boiling water at sea level never goes above 100 °C.',
      src: { title: 'University of Illinois Extension: Pressure canners', url: 'https://extension.illinois.edu/food-preservation/pressure-canners' } },
    { h: 'Pressure set for the place.', t: 'Because water boils at a lower temperature higher up, canning guides raise the pressure at high altitude, keeping the time the same.',
      src: { title: 'Penn State Extension: Time, temperature and pressure in canning foods', url: 'https://extension.psu.edu/time-temperature-and-pressure-in-canning-foods' } }
  ],
  bad: [
    { h: 'A lid that opens under pressure.', t: 'Regulators have warned about cookers whose lid can open while the pot is still pressurised, throwing out hot contents and causing serious burns.',
      src: { title: 'U.S. Consumer Product Safety Commission: Pressure cooker burn hazard warning', url: 'https://www.cpsc.gov/Warnings/2027/CPSC-Warns-Consumers-to-Immediately-Stop-Using-Tristar-Products-6-Quart-Power-Quick-Pot-Pressure-Cookers-Due-to-Risk-of-Serious-Injury-from-Burn-Hazard' } },
    { h: 'Air left inside.', t: 'Air carries heat into food more slowly than steam, so canners are vented for about 10 minutes first; if air is trapped, the food may not reach the needed temperature in time.',
      src: { title: 'Penn State Extension: Time, temperature and pressure in canning foods', url: 'https://extension.psu.edu/time-temperature-and-pressure-in-canning-foods' } },
    { h: 'Worn seals and blocked vents.', t: 'A brittle or badly fitting gasket cannot keep the seal, and a plugged steam vent must be checked for before use; a gauge that reads wrong gives the wrong temperature.',
      src: { title: 'University of Illinois Extension: Pressure canners', url: 'https://extension.illinois.edu/food-preservation/pressure-canners' } }
  ],
  para: 'The diagram illustrates how food {{is cooked}} in a pressure cooker. [[Overall, there are four stages,]] [[from]] sealing the pot [[to]] letting out the steam. [[First,]] the food and water {{are put}} inside and the lid {{is locked}}, [[so]] the gas above them cannot escape. [[Next,]] the pot {{is heated}}, [[and]] the pressure of the trapped gas rises. [[As a result,]] the water boils at about 120 °C, [[which means]] the food cooks more quickly. [[Finally,]] the extra steam {{is released}} through a valve on the lid, which keeps the pressure steady.',
  words: ['pressure-cooker', 'gasket', 'safety-valve', 'airtight'],
  svg() {
    const gas = [[60, 270], [88, 274], [124, 266], [162, 278], [190, 272], [214, 300], [72, 316], [108, 330], [142, 322], [176, 336], [204, 330], [58, 344]];
    const body =
      zoneBox(4, 34, 352, 380, K.sand, 'Pressure cooker on the stove', '#a55a10', 0.3) + '<g transform="translate(0 -70)">' +
      `<rect x="40" y="252" width="190" height="168" rx="10" fill="${K.white}" stroke="${K.axis}" stroke-width="2"/>` +
      stage(1, `<path d="M32 252 Q135 196 238 252 Z" fill="${K.white}" stroke="${K.axis}" stroke-width="2"/>` +
        `<line x1="34" y1="252" x2="236" y2="252" stroke="${K.matter}" stroke-width="4"/>` +
        `<rect x="8" y="244" width="26" height="12" rx="4" fill="${K.ink}"/><rect x="236" y="244" width="26" height="12" rx="4" fill="${K.ink}"/>` +
        `<rect x="42" y="362" width="186" height="56" fill="${K.cold}" opacity=".25"/>` +
        `<rect x="70" y="382" width="44" height="28" rx="8" fill="${K.sand}"/><rect x="134" y="386" width="54" height="24" rx="8" fill="${K.sand}"/>` +
        text(12, 206, 'lid locked,', { size: 10.5, weight: 700 }) + text(12, 219, 'gasket seals it', { size: 10.5, weight: 700, fill: K.matter }) +
        text(135, 376, 'food and water', { size: 10, weight: 600, fill: K.muted, anchor: 'middle' }) + num(1, 20, 296)) +
      stage(2, glow(135, 312, 100, 66) +
        gas.map(([x, y]) => mol(x, y)).join('') +
        arrow('M60 270 l-10 -8', 'vel', { w: 2 }) + arrow('M124 266 l2 -10', 'vel', { w: 2 }) + arrow('M214 300 l9 4', 'vel', { w: 2 }) + arrow('M58 344 l-10 4', 'vel', { w: 2 }) + arrow('M176 336 l6 10', 'vel', { w: 2 }) +
        /* hotter gas: the molecules move faster and hit the walls harder */
        [['M60 270 l-14 -11', 0], ['M124 266 l3 -14', 0.25], ['M214 300 l12 5', 0.5], ['M58 344 l-13 5', 0.75], ['M176 336 l8 13', 1]].map(([d, at]) => mover(d, mark('vel', 3), { at, dur: 0.45, k: 2, gap: 0.5 })).join('') +
        [60, 130, 200].map((x, i) => mover(`M${x} 428 V416`, mark('hot', 2.6), { at: i * 0.3, dur: 0.6, k: 2, gap: 0.6 })).join('') +
        text(135, 302, 'V fixed, T ↑ so p ↑', { size: 11, weight: 700, fill: K.force, anchor: 'middle' }) +
        `<rect x="30" y="430" width="210" height="8" rx="3" fill="${K.axis}"/>` +
        [60, 95, 130, 165, 200].map(x => `<path d="M${x} 430 q-6 -8 0 -16 q6 8 0 16z" fill="${K.hot}"/>`).join('') +
        lawTag(40, 452, 'V fixed: p₁ ÷ T₁ = p₂ ÷ T₂') + num(2, 20, 434, true)) +
      stage(3, `<rect x="286" y="280" width="12" height="112" rx="6" fill="${K.white}" stroke="${K.axis}" stroke-width="1.5"/><circle cx="292" cy="400" r="9" fill="${K.hot}"/>` +
        `<rect x="289" y="296" width="6" height="100" fill="${K.hot}"/>` + mover('M292 330 V296', mark('hot', 3.4), { dur: 1.3, ease: 'out' }) +
        `<line x1="280" y1="296" x2="304" y2="296" stroke="${K.ink}" stroke-width="1.5"/><line x1="280" y1="326" x2="304" y2="326" stroke="${K.muted}" stroke-width="1.5" stroke-dasharray="3 2"/>` +
        text(308, 300, '120 °C', { size: 10.5, weight: 700, fill: K.hot }) + text(308, 330, '100 °C', { size: 10.5, fill: K.muted }) +
        text(300, 256, 'boiling point', { size: 10.5, weight: 700, anchor: 'middle' }) + text(300, 269, 'raised', { size: 10.5, weight: 700, anchor: 'middle' }) +
        num(3, 324, 372)) +
      stage(4, `<line x1="135" y1="226" x2="135" y2="210" stroke="${K.axis}" stroke-width="3"/><rect x="125" y="196" width="20" height="15" rx="3" fill="${K.ink}"/>` +
        wavy(135, 192, 46, 'up', 'cold') + mover(wavyD(135, 192, 42, 'up'), ring('cold', 3), { k: 3, dur: 0.9, gap: 0.3 }) + text(152, 166, 'weighted valve', { size: 10.5, weight: 700 }) +
        text(152, 179, 'lets steam out at', { size: 10, fill: K.muted }) + text(152, 191, 'the set pressure', { size: 10, fill: K.muted }) +
        `<rect x="184" y="228" width="12" height="9" rx="2" fill="${K.force}"/>` + text(198, 222, 'safety valve', { size: 10.5, weight: 700, fill: K.force }) +
        num(4, 108, 186)) + '</g>';
    return frame({ h: 424, label: 'Process diagram: how a pressure cooker cooks food faster, in four stages', body });
  }
};
