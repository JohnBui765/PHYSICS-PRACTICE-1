/* In real life 17: Boyle's law when a syringe draws up a liquid medicine (four stages, one syringe per stage). */
import { K, frame, text, name, zoneBox, arrow, stage, num, glow, lawTag, mover, mark, ring } from './rkit.js';

const MED = '#cdb6ea';
const mol = (x, y) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${K.matter}"/>`;
/* a syringe pointing down: barrel from y 140 to 250, needle to 318, rubber seal at y = seal; liquid from y = top of liquid to 250 */
function syringe(cx, seal, liq = 251) {
  return `<line x1="${cx}" y1="${seal - 106}" x2="${cx}" y2="${seal}" stroke="${K.axis}" stroke-width="4"/><rect x="${cx - 14}" y="${seal - 112}" width="28" height="7" rx="3" fill="${K.ink}"/>` +
    (liq < 250 ? `<rect x="${cx - 11}" y="${liq}" width="22" height="${250 - liq}" fill="${MED}"/>` : '') +
    `<rect x="${cx - 12}" y="140" width="24" height="110" rx="3" fill="none" stroke="${K.axis}" stroke-width="1.8"/>` +
    `<rect x="${cx - 11}" y="${seal}" width="22" height="7" rx="2" fill="${K.ink}"/>` +
    `<line x1="${cx}" y1="250" x2="${cx}" y2="318" stroke="${K.axis}" stroke-width="1.6"/>` +
    [160, 180, 200, 220, 240].map(y => `<line x1="${cx + 12}" y1="${y}" x2="${cx + 6}" y2="${y}" stroke="${K.muted}" stroke-width="1"/>`).join('');
}
/* a small cup of medicine under a syringe */
const cup = (cx, level = 300) => `<rect x="${cx - 30}" y="${level}" width="60" height="${340 - level}" fill="${MED}"/><path d="M${cx - 32} 288 V340 H${cx + 32} V288" fill="none" stroke="${K.axis}" stroke-width="2"/>`;

export default {
  id: 'r17', rule: 'boyle-rule', zone: 'gas',
  title: 'How a syringe draws up a medicine', vi: 'Ống tiêm hút thuốc lên như thế nào',
  intro: 'Pulling back the plunger makes the space inside a syringe bigger, and the air outside pushes the liquid in.',
  formula: 'p₁V₁ = p₂V₂', cycle: false,
  stages: [
    { name: 'Needle in the liquid', vi: 'nhúng kim vào thuốc', text: 'The plunger is pushed in as far as it goes, so only a tiny pocket of air is left, and the tip of the needle is put into the medicine.' },
    { name: 'Plunger pulled back', vi: 'kéo pít-tông', law: true, text: 'As the plunger is pulled back, the small amount of air trapped under it spreads into a bigger volume. At constant temperature pV stays the same (p₁V₁ = p₂V₂), so V goes up and p goes down, below the air pressure outside, p₀.' },
    { name: 'Liquid pushed in', vi: 'thuốc bị đẩy vào ống', text: 'The air pressure on the surface of the medicine (p₀) is now greater than the pressure inside, so the liquid is pushed up the needle into the barrel. It is pushed, not sucked.' },
    { name: 'Bubbles removed', vi: 'đuổi bọt khí', text: 'With the needle pointing up, the syringe is tapped so the air bubbles rise, and they are pushed out before the dose is checked on the scale.' }
  ],
  whole: 'A syringe works only because there is air pressure outside: on its own, the low pressure inside cannot pull anything.',
  good: [
    { h: 'Air in first.', t: 'Before drawing from a closed vial, nurses push in air equal to the dose. This stops a vacuum forming as liquid leaves the vial, so the medicine comes out easily.',
      src: { title: 'OpenStax Clinical Nursing Skills: Preparing medications', url: 'https://openstax.org/books/clinical-nursing-skills/pages/12-3-preparing-unit-dose-packaged-medications' } },
    { h: 'The real reason liquid rises.', t: 'Pulling the plunger back spreads the air into a bigger volume, so its pressure falls roughly as 1/V, below atmospheric pressure, and the liquid is pushed in.',
      src: { title: 'University of Illinois Physics, Ask the Van: Syringe physics', url: 'https://van.physics.illinois.edu/ask/listing/2269' } },
    { h: 'An exact dose.', t: 'Tapping the syringe so the bubbles rise and then pushing them out means the scale on the barrel shows only liquid, so the patient gets the right amount.',
      src: { title: 'OpenStax Clinical Nursing Skills: Preparing medications', url: 'https://openstax.org/books/clinical-nursing-skills/pages/12-3-preparing-unit-dose-packaged-medications' } }
  ],
  bad: [
    { h: 'Too little air in the vial.', t: 'If too little air is pushed into a closed vial, the pressure inside falls as the medicine leaves and it becomes hard to draw out.',
      src: { title: 'UF Health: Drawing medicine out of a vial', url: 'https://ufhealth.org/care-sheets/drawing-medicine-out-of-a-vial' } },
    { h: 'Too much air.', t: 'Too much air raises the pressure in the vial, and the medicine can be pushed back out of the syringe.',
      src: { title: 'UF Health: Drawing medicine out of a vial', url: 'https://ufhealth.org/care-sheets/drawing-medicine-out-of-a-vial' } },
    { h: 'Air counted as medicine.', t: 'Air left in a syringe takes up part of the volume on the scale, so, for example with insulin, the patient receives less than the intended dose.',
      src: { title: 'OpenStax Clinical Nursing Skills: Preparing medications', url: 'https://openstax.org/books/clinical-nursing-skills/pages/12-3-preparing-unit-dose-packaged-medications' } }
  ],
  para: 'The diagram shows how a liquid medicine {{is drawn}} up into a syringe. [[Overall, there are four stages,]] and the whole process depends on air pressure. [[First,]] the plunger {{is pushed}} in and the needle {{is placed}} in the liquid. [[Next,]] the plunger {{is pulled}} back, [[so]] the trapped air expands and its pressure falls. [[As a result,]] the medicine {{is pushed}} up into the barrel by the air pressure outside. [[Finally,]] the syringe {{is tapped}} to remove any air bubbles, [[and then]] the dose {{is checked}} against the scale on the barrel.',
  words: ['syringe', 'plunger', 'barrel', 'vial', 'air-bubble'],
  svg() {
    const C = [48, 138, 228, 318];
    const body =
      zoneBox(4, 34, 352, 330, MED, 'Drawing up a medicine', '#6b4aa0', 0.3) +
      stage(1, syringe(C[0], 242) + mol(C[0] - 5, 249) + cup(C[0]) +
        name(C[0], 386, 'needle in', 'plunger in') + num(1, C[0] - 28, 118)) +
      stage(2, glow(C[1], 200, 50, 80) + syringe(C[1], 192) +
        [[-6, 206], [5, 216], [-4, 228], [6, 238], [-5, 245]].map(([d, y]) => mol(C[1] + d, y)).join('') +
        arrow(`M${C[1] + 22} 120 V84`, 'force') + mover(`M${C[1] + 22} 120 V88`, mark('force'), { k: 2, dur: 0.9 }) +
        mover(`M${C[1]} 318 V206`, mark('matter', 2.8), { at: 0.3, k: 3, dur: 1, gap: 0.3 }) + text(C[1] + 26, 104, 'pull', { size: 10.5, weight: 700, fill: K.force }) +
        text(C[1] + 20, 210, 'V ↑', { size: 11, weight: 700, fill: K.matter }) + text(C[1] + 20, 226, 'p ↓', { size: 11, weight: 700, fill: K.force }) + cup(C[1]) +
        name(C[1], 386, 'pulled back', 'same T: V ↑, p ↓') + lawTag(C[1] - 43, 406, 'p₁V₁ = p₂V₂') + num(2, C[1] - 28, 118, true)) +
      stage(3, syringe(C[2], 182, 198) + mol(C[2] - 4, 191) + mol(C[2] + 4, 194) + cup(C[2], 312) +
        [C[2] - 22, C[2] + 22].map(x => arrow(`M${x} 274 V304`, 'force') + mover(`M${x} 274 V300`, mark('force'), { k: 2, dur: 0.9 })).join('') +
        mover(`M${C[2]} 318 V200`, mark('matter', 2.8), { at: 0.3, k: 3, dur: 1, gap: 0.3 }) +
        text(C[2] - 34, 270, 'p₀', { size: 11.5, weight: 700, fill: K.force, anchor: 'end' }) +
        arrow(`M${C[2] + 22} 244 V206`, 'matter') +
        name(C[2], 386, 'liquid pushed in', 'p₀ > p inside') + num(3, C[2] - 28, 118)) +
      stage(4, `<g transform="rotate(180 ${C[3]} 195)">${syringe(C[3], 204, 212)}</g>` +
        [[-3, 148], [4, 158], [-2, 168]].map(([d, y]) => `<circle cx="${C[3] + d}" cy="${y}" r="3.2" fill="${K.white}" stroke="${K.axis}" stroke-width="1"/>`).join('') +
        arrow(`M${C[3] - 32} 156 h14`, 'ink', { flow: true }) + arrow(`M${C[3] - 32} 172 h14`, 'ink', { flow: true }) +
        mover(`M${C[3]} 170 V82`, ring('axis', 3), { at: 0.3, k: 3, dur: 1, gap: 0.3 }) + text(C[3] - 26, 148, 'tap', { size: 10.5, weight: 700, anchor: 'middle' }) +
        name(C[3], 386, 'bubbles out', 'needle up') + num(4, C[3] - 28, 228));
    return frame({ h: 440, label: 'Process diagram: how a syringe draws up a liquid medicine, in four stages', body });
  }
};
