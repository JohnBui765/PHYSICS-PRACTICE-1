/* In real life 26: the right-hand grip rule in an electromagnetic door lock (a "mag lock"): the current in the coil makes
   a magnetic field, the iron core becomes an electromagnet and holds the steel armature plate on the door; cutting the
   current releases the door (it fails safe). Four stages, with a cross-section of the lock. */
import { K, frame, text, zoneBox, arrow, pipe, stage, num, glow, lawTag, box, march, mover, mark } from './rkit.js';

/* kit.js colours: electric current, field lines (E and B) */
const CUR = '#c0631b', FIELD = '#4c5fd5';
const dotIn = (x, y) => `<circle cx="${x}" cy="${y}" r="5.5" fill="#fff" stroke="${CUR}" stroke-width="1.6"/><path d="M${x - 3.2} ${y - 3.2}L${x + 3.2} ${y + 3.2}M${x - 3.2} ${y + 3.2}L${x + 3.2} ${y - 3.2}" stroke="${CUR}" stroke-width="1.5"/>`;
const dotOut = (x, y) => `<circle cx="${x}" cy="${y}" r="5.5" fill="#fff" stroke="${CUR}" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="1.8" fill="${CUR}"/>`;
/* a field-line arrowhead at (x, y) pointing in dir */
const fhead = (x, y, dir) => {
  const r = { right: 0, down: 90, left: 180, up: 270 }[dir];
  return `<path transform="translate(${x} ${y}) rotate(${r})" d="M5 0 L-4 -4.5 L-4 4.5 Z" fill="${FIELD}"/>`;
};

export default {
  id: 'r26', rule: 'magnetic-field-rule', zone: 'magnetism',
  title: 'How an electromagnetic lock holds a door shut', vi: 'Khoá điện từ giữ cửa đóng như thế nào',
  intro: 'An electromagnet on the door frame holds a steel plate on the door for as long as a current flows in its coil; when the current stops, the door is free.',
  formula: 'I → B: grip rule', cycle: false,
  stages: [
    { name: 'Switching on', vi: 'cấp điện', text: 'When the door is shut, a controller connects a low-voltage DC supply, and a current flows to the lock on the frame.' },
    { name: 'Making the field', vi: 'tạo ra từ trường', law: true, text: 'The current flows round the coil, which is wound on an iron core. By the right-hand grip rule (fingers curling with I, thumb along B), it makes a magnetic field through the middle of the coil, and the iron makes this field much stronger.' },
    { name: 'Holding the door', vi: 'giữ cửa', text: 'The core becomes an electromagnet. Its field lines close through the steel armature plate fixed to the door, so the plate is pulled hard against the core and the door is held shut.' },
    { name: 'Release', vi: 'nhả cửa', text: 'A card reader, an exit button or the fire alarm tells the controller to cut the current. With no current there is no field, so the armature is no longer held and the door opens.' }
  ],
  whole: 'The lock is only as strong as its current: no current, no field, no hold. That is why a mag lock fails safe, while locks that must stay locked in a power cut use a latch that is powered only to open.',
  good: [
    { h: 'Free to leave in a power cut.', t: 'Mag locks are designed to fail safe: if the power is lost, the magnet lets go and the door stays unlocked, so nobody is trapped inside.',
      src: { title: 'Schlage (Allegion): Electromagnetic locks', url: 'https://commercial.schlage.com/en/resources/training-education/schlage-101/electromagnetic-locks.html' } },
    { h: 'Little to wear out.', t: 'The magnet holds a flat steel plate and no bolt slides in and out, so mag locks are durable and reliable, with less wear than other electromechanical locks.',
      src: { title: 'Schlage (Allegion): Electromagnetic locks', url: 'https://commercial.schlage.com/en/resources/training-education/schlage-101/electromagnetic-locks.html' } },
    { h: 'The right lock for each door.', t: 'Engineers choose between fail-safe and fail-secure locks door by door. Fail-secure locks draw power only to unlock, so they use less energy than fail-safe ones, which need power all the time.',
      src: { title: 'National Institutes of Health, Office of Research Facilities: Fail safe vs. fail secure electronic locksets', url: 'https://orf.od.nih.gov/TechnicalResources/Documents/Technical%20Bulletins/20TB/Fail%20Safe%20vs.%20Fail%20Secure%20Electronic%20Locksets%20June%202020%20-%20Technical%20Bulletin%20UPDATED_508.pdf' } }
  ],
  bad: [
    { h: 'No current, no security.', t: 'A mag lock needs a constant supply to stay locked; a power cut unlocks it, so it must not be used on a door that has to stay locked when the power fails.',
      src: { title: 'Schlage (Allegion): Electromagnetic locks', url: 'https://commercial.schlage.com/en/resources/training-education/schlage-101/electromagnetic-locks.html' } },
    { h: 'A way out must be built in.', t: 'Because the lock holds whenever the current flows, it needs a release device, such as an exit button, a motion sensor or a link to the fire alarm, that cuts the current so people can get out.',
      src: { title: 'National Institutes of Health, Office of Research Facilities: Fail safe vs. fail secure electronic locksets', url: 'https://orf.od.nih.gov/TechnicalResources/Documents/Technical%20Bulletins/20TB/Fail%20Safe%20vs.%20Fail%20Secure%20Electronic%20Locksets%20June%202020%20-%20Technical%20Bulletin%20UPDATED_508.pdf' } },
    { h: 'Fire doors need the other kind.', t: 'On fire-rated doors, electric strikes must be fail secure (NFPA 80), so the door stays latched and keeps holding back the fire; a lock that lets go when the power fails would not do that.',
      src: { title: 'National Institutes of Health, Office of Research Facilities: Fail safe vs. fail secure electronic locksets', url: 'https://orf.od.nih.gov/TechnicalResources/Documents/Technical%20Bulletins/20TB/Fail%20Safe%20vs.%20Fail%20Secure%20Electronic%20Locksets%20June%202020%20-%20Technical%20Bulletin%20UPDATED_508.pdf' } }
  ],
  para: 'The diagram shows how an electromagnetic lock keeps a door shut. [[Overall, there are four stages,]] from switching on to the release of the door. [[First,]] a current {{is supplied}} to a coil on the door frame. [[Next,]] a magnetic field {{is produced}} by the current, [[and]] it {{is made}} much stronger by the iron core inside the coil. [[As a result,]] the steel plate on the door {{is pulled}} against the core, [[so]] the door cannot be opened. [[Finally,]] when a card {{is shown}} or an exit button {{is pressed}}, the current {{is switched}} off, [[and]] the door {{is released}} at once.',
  words: ['electromagnet', 'armature', 'fail-safe', 'fail-secure'],
  svg() {
    const lab = { size: 10.5, weight: 600, lh: 12 };
    const body =
      zoneBox(8, 36, 132, 266, K.grey, 'The door', K.muted, 0.7) + zoneBox(150, 36, 202, 266, K.sea, 'Inside the lock', K.cold, 0.45) +
      zoneBox(8, 336, 344, 148, K.grey, 'Control', K.muted, 0.5) +
      /* the door in its frame, with the lock under the top of the frame */
      `<rect x="22" y="54" width="104" height="236" fill="none" stroke="${K.axis}" stroke-width="6"/>` +
      `<rect x="30" y="88" width="88" height="199" fill="#fff" stroke="${K.axis}" stroke-width="1.5"/>` +
      `<line x1="96" y1="190" x2="110" y2="190" stroke="${K.axis}" stroke-width="4" stroke-linecap="round"/>` +
      text(74, 250, 'door', { size: 10.5, weight: 700, anchor: 'middle', fill: K.muted }) +
      /* the zoom lines from the lock to the cross-section */
      `<path d="M106 70 L180 52 M106 96 L180 232" stroke="${K.muted}" stroke-width="1" stroke-dasharray="3 3" fill="none"/>` +
      /* the iron core (an E shape seen in cross-section) */
      `<path d="M182 60 H330 V176 H310 V86 H266 V176 H246 V86 H202 V176 H182 Z" fill="${K.grey}" stroke="${K.axis}" stroke-width="1.5" stroke-linejoin="round"/>` +
      text(256, 53, 'iron core', { size: 10, weight: 700, anchor: 'middle', fill: K.muted }) +
      /* 1: the supply and the controller */
      stage(1, box(22, 360, 104, 52, { r: 10 }) + text(74, 381, 'DC supply +', { size: 10.5, weight: 700, anchor: 'middle' }) +
        text(74, 396, 'controller', { size: 10.5, weight: 700, anchor: 'middle' }) +
        pipe('M40 360 V322 H14 V71 H36 M108 360 V322 H134 V71 H112', 'axis', 2) +
        mover('M40 360 V322 H14 V71 H36', mark(CUR, 3), { at: 0.2, k: 3, dur: 1.2, gap: 0.3 }) + mover('M112 71 H134 V322 H108 V360', mark(CUR, 3), { at: 0.2, k: 3, dur: 1.2, gap: 0.3 }) +
        `<path d="M14 214 V204" stroke="${CUR}" stroke-width="2.4"/><path d="M14 196 L9.5 205 L18.5 205 Z" fill="${CUR}"/>` +
        text(20, 228, 'I', { size: 12, weight: 700, italic: true, fill: CUR }) +
        text(18, 432, 'door shut: the\ncurrent is switched on', { ...lab, fill: CUR }) + num(1, 22, 360)) +
      /* the lock housing on the frame, the plate on the door */
      `<rect x="36" y="64" width="76" height="14" rx="2" fill="${K.grey}" stroke="${K.axis}" stroke-width="1.5"/>` +
      /* 2: the coil round the middle limb, the current in it and the field it makes */
      stage(2, glow(256, 128, 66, 54) +
        `<rect x="208" y="92" width="34" height="78" rx="4" fill="#efe0c8" stroke="${K.matter}" stroke-width="1.5"/>` +
        `<rect x="270" y="92" width="34" height="78" rx="4" fill="#efe0c8" stroke="${K.matter}" stroke-width="1.5"/>` +
        [104, 122, 140, 158].map(y => dotOut(225, y) + dotIn(287, y)).join('') +
        /* field lines in the iron: up the middle limb, out along the top, down the outer limbs, back through the plate */
        march('M256 186 V70 H192 V190 H256', FIELD, '5 3', 1.8, { speed: 18 }) + march('M256 186 V70 H320 V190 H256', FIELD, '5 3', 1.8, { speed: 18 }) +
        fhead(256, 128, 'up') + fhead(192, 128, 'down') + fhead(320, 128, 'down') + fhead(224, 70, 'left') + fhead(288, 70, 'right') +
        text(262, 150, 'B', { size: 12, weight: 700, italic: true, fill: FIELD }) +
        text(166, 150, 'coil', { size: 10, weight: 700, anchor: 'middle', fill: K.matter }) + `<path d="M176 146 H208" stroke="${K.matter}" stroke-width="1"/>` +
        lawTag(196, 250, 'I → B: grip rule') + num(2, 166, 100, true)) +
      text(160, 280, '⊙ I out of the page   ⊗ I into the page', { size: 9.5, fill: CUR }) +
      /* 3: the armature on the door is pulled up and held */
      stage(3, `<rect x="40" y="80" width="68" height="8" rx="1" fill="${K.axis}"/>` +
        `<rect x="178" y="182" width="156" height="14" rx="2" fill="${K.axis}"/>` +
        text(250, 210, 'steel armature plate', { size: 10, weight: 700, anchor: 'middle' }) +
        arrow('M340 222 V202', 'force', { w: 2.6 }) + mover('M340 222 V206', mark('force'), { k: 2, dur: 0.8 }) + text(344, 236, 'F', { size: 12, weight: 700, italic: true, fill: K.force, anchor: 'end' }) +
        text(30, 116, 'held\nshut', { ...lab, fill: K.force }) + num(3, 128, 110)) +
      /* 4: release */
      stage(4, box(158, 356, 86, 26, { r: 8 }) + text(201, 373, 'card reader', { size: 10, weight: 700, anchor: 'middle' }) +
        box(158, 388, 86, 26, { r: 8 }) + text(201, 405, 'exit button', { size: 10, weight: 700, anchor: 'middle' }) +
        box(158, 420, 86, 26, { r: 8 }) + text(201, 437, 'fire alarm', { size: 10, weight: 700, anchor: 'middle' }) +
        arrow('M156 400 H132', 'ink', { w: 2, flow: true }) +
        text(256, 372, 'current off:', { ...lab, weight: 700 }) + text(256, 388, 'I = 0, so B = 0', { ...lab }) +
        text(256, 404, 'the plate is free', { ...lab }) + text(256, 420, 'and the door', { ...lab }) + text(256, 436, 'opens (fail-safe)', { ...lab }) +
        num(4, 158, 352));
    return frame({ h: 494, label: 'Process diagram: how an electromagnetic lock holds a door shut and releases it, in four stages, with a cross-section of the lock', body });
  }
};
