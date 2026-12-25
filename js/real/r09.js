/* In real life 9: the sign of work in an electric scooter that speeds up, cruises and brakes with its motor (four stages). */
import { K, frame, text, name, zoneBox, hatch, arrow, wavy, stage, num, glow, lawTag, mover, mark } from './rkit.js';

/* a scooter and its rider, standing on the ground line gy; x is the rear wheel's centre */
function scooter(x, gy, motor = true) {
  const r = 9, fx = x + 58;
  return `<g fill="none" stroke="${K.axis}" stroke-width="2" stroke-linecap="round">` +
    `<line x1="${x - 6}" y1="${gy - 17}" x2="${fx - 6}" y2="${gy - 17}" stroke-width="5"/>` +
    `<line x1="${fx - 6}" y1="${gy - 17}" x2="${fx - 12}" y2="${gy - 64}" stroke-width="3"/>` +
    `<line x1="${fx - 20}" y1="${gy - 64}" x2="${fx - 4}" y2="${gy - 64}" stroke-width="3"/>` +
    /* rider: legs, body, arm, head */
    `<path d="M${x + 14} ${gy - 20} L${x + 20} ${gy - 46} L${x + 26} ${gy - 20}" stroke="${K.ink}" stroke-width="3"/>` +
    `<line x1="${x + 20}" y1="${gy - 46}" x2="${x + 22}" y2="${gy - 74}" stroke="${K.ink}" stroke-width="4"/>` +
    `<line x1="${x + 22}" y1="${gy - 68}" x2="${fx - 16}" y2="${gy - 63}" stroke="${K.ink}" stroke-width="2.5"/></g>` +
    `<circle cx="${x + 23}" cy="${gy - 82}" r="7" fill="${K.ink}"/>` +
    [x, fx].map(c => `<circle cx="${c}" cy="${gy - r}" r="${r}" fill="${K.white}" stroke="${K.ink}" stroke-width="2.5"/>`).join('') +
    (motor ? `<circle cx="${x}" cy="${gy - r}" r="4" fill="${K.work}"/>` : `<circle cx="${x}" cy="${gy - r}" r="2" fill="${K.ink}"/>`) +
    `<circle cx="${fx}" cy="${gy - r}" r="2" fill="${K.ink}"/>`;
}
/* a road panel: ground, scooter, velocity arrow (length vl) and label */
function road(px, py, vl, vlab) {
  const gy = py + 128;
  return hatch(px + 4, gy, 160, 6) + scooter(px + 46, gy) +
    arrow(`M${px + 40} ${py + 22} h${vl}`, 'vel') + text(px + 46 + vl, py + 26, vlab, { size: 10.5, weight: 700, fill: K.vel });
}

export default {
  id: 'r09', rule: 'work-sign', zone: 'energy',
  title: 'How an electric scooter brakes with its motor', vi: 'Xe điện phanh bằng động cơ như thế nào',
  intro: 'An electric scooter speeds up, cruises and then slows down, and its motor does both positive and negative work.',
  formula: 'A = F s cos α', cycle: false,
  stages: [
    { name: 'Speeding up', vi: 'tăng tốc', text: 'The motor pushes the scooter forward. Its force is along the motion (α = 0°), so its work is positive (A > 0) and electrical energy from the battery becomes kinetic energy.' },
    { name: 'Cruising', vi: 'chạy đều', text: 'At a steady speed, the forward force just balances friction and air resistance. The positive work of the motor equals the negative work of the resistive forces, so the kinetic energy stays the same.' },
    { name: 'Regenerative braking', vi: 'phanh tái sinh', law: true, text: 'The motor is switched to work as a generator. Its force on the wheel now points against the motion (α = 180°), so A = F s cos 180° = −F s < 0: the scooter loses kinetic energy, and much of it is sent back to charge the battery.' },
    { name: 'Stopping with the brake pads', vi: 'dừng hẳn bằng má phanh', text: 'At low speed the motor\u2019s braking fades, so the friction brakes finish the stop. Friction also does negative work, but this energy is turned into heat in the brakes and is lost.' }
  ],
  whole: 'A force that helps the motion does positive work and adds kinetic energy; a force against the motion does negative work and takes it away.',
  good: [
    { h: 'Braking energy is not thrown away.', t: 'With the motor used as a generator, energy that would otherwise be wasted in braking is turned into electricity and stored in the battery instead of being lost.',
      src: { title: 'fueleconomy.gov (U.S. DOE and EPA): Hybrid braking', url: 'https://fueleconomy.gov/feg/hybridAnimation/hybrid/hybridbraking.html' } },
    { h: 'One machine, two jobs.', t: 'The same motor-generator that drives the wheels also gives the resistance that slows the vehicle while it sends current to the battery.',
      src: { title: 'Clemson University CVEL: Regenerative braking', url: 'https://cecas.clemson.edu/cvel/auto/systems/regenerative_braking.html' } },
    { h: 'Brake pads last longer.', t: 'Because the motor does much of the braking work, the friction brakes wear out more slowly than in a vehicle that uses only friction brakes.',
      src: { title: 'STLE, Tribology & Lubrication Technology: Regenerative brakes on the go', url: 'https://www.stle.org/files/TLTArchives/2018/09_September/Feature.aspx' } }
  ],
  bad: [
    { h: 'No braking at low speed.', t: 'The motor\u2019s braking force falls as the scooter slows down, so it cannot bring the scooter to a standstill on its own.',
      src: { title: 'Clemson University CVEL: Regenerative braking', url: 'https://cecas.clemson.edu/cvel/auto/systems/regenerative_braking.html' } },
    { h: 'Not enough for an emergency stop.', t: 'In a sudden hard stop the motor cannot give enough negative work quickly, so friction brakes must always be fitted and ready.',
      src: { title: 'STLE, Tribology & Lubrication Technology: Regenerative brakes on the go', url: 'https://www.stle.org/files/TLTArchives/2018/09_September/Feature.aspx' } },
    { h: 'Friction brakes only.', t: 'When only the brake pads slow a vehicle, all the kinetic energy they take away becomes unwanted heat in the brakes.',
      src: { title: 'STLE, Tribology & Lubrication Technology: Regenerative brakes on the go', url: 'https://www.stle.org/files/TLTArchives/2018/09_September/Feature.aspx' } }
  ],
  para: 'The diagram shows how an electric scooter speeds up, cruises and slows down. [[Overall, there are four stages,]] and energy {{is moved}} both into and out of the battery. [[First,]] the wheel {{is driven}} forward by the motor, so the scooter gains speed. [[Next,]] a steady speed {{is kept}} while the motor\u2019s push balances friction and air resistance. [[When the rider brakes,]] the motor {{is switched}} to work as a generator, [[so]] its force acts against the motion and part of the kinetic energy {{is returned}} to the battery. [[Finally,]] at low speed the scooter {{is brought}} to a stop by the brake pads, where the remaining energy {{is lost}} as heat.',
  words: ['regenerative-braking', 'hub-motor', 'cruise', 'brake-pad'],
  svg() {
    const L = 6, R = 190, T = 50, B = 278;
    const body =
      zoneBox(4, 40, 352, 196, K.leaf, 'Motor drives the wheel', K.vel, 0.5) + zoneBox(4, 268, 352, 200, K.lilac, 'Slowing down', K.force, 0.5) +
      arrow('M172 110 H186', 'ink', { flow: true, n: 1, at: 0.8, len: 1 }) + arrow('M300 238 V264', 'ink', { flow: true, n: 2, at: 0.8, len: 1 }) + arrow('M188 360 H174', 'ink', { flow: true, n: 3, at: 0.8, len: 1 }) +
      stage(1, road(L, T, 44, 'v grows') + mover(`M${L + 40} ${T + 22} h40`, mark('vel'), { k: 2, dur: 1.1, ease: 'in' }) +
        arrow(`M${L + 118} ${T + 104} h36`, 'force') + text(L + 136, T + 96, 'F', { size: 11.5, weight: 700, fill: K.force, anchor: 'middle' }) +
        text(L + 136, T + 80, 'α = 0°', { size: 10.5, fill: K.force, anchor: 'middle' }) +
        text(L + 8, T + 82, 'hub\nmotor', { size: 10, weight: 700, fill: K.work, lh: 11 }) + `<line x1="${L + 22}" y1="${T + 98}" x2="${L + 40}" y2="${T + 114}" stroke="${K.work}" stroke-width="1.2"/>` +
        name(L + 84, T + 152, 'speeding up', 'A > 0: battery → motion') + num(1, L + 14, T + 2)) +
      stage(2, road(R, T, 60, 'v steady') + mover(`M${R + 40} ${T + 22} h56`, mark('vel'), { k: 2, dur: 1.1 }) +
        arrow(`M${R + 118} ${T + 104} h34`, 'force') + text(R + 135, T + 96, 'F', { size: 11.5, weight: 700, fill: K.force, anchor: 'middle' }) +
        arrow(`M${R + 34} ${T + 104} h-30`, 'force') + text(R + 4, T + 96, 'Fms + air', { size: 10.5, weight: 700, fill: K.force }) +
        name(R + 84, T + 152, 'cruising', 'positive work = negative work') + num(2, R + 14, T + 2)) +
      stage(3, glow(R + 80, B + 82, 86, 60) + road(R, B, 52, 'v') + mover(`M${R + 40} ${B + 22} h48`, mark('vel'), { k: 2, dur: 1.1, ease: 'out' }) +
        mover(`M${R + 34} ${B + 104} h-26`, mark('force'), { k: 2, dur: 0.9 }) +
        arrow(`M${R + 34} ${B + 104} h-30`, 'force') + text(R + 18, B + 96, 'F', { size: 11.5, weight: 700, fill: K.force, anchor: 'middle' }) +
        text(R + 108, B + 50, 'α = 180°', { size: 10.5, weight: 700, fill: K.force }) +
        `<rect x="${R + 8}" y="${B + 46}" width="28" height="15" rx="3" fill="${K.white}" stroke="${K.work}" stroke-width="2"/><rect x="${R + 36}" y="${B + 50}" width="4" height="7" fill="${K.work}"/>` +
        text(R + 23, B + 40, 'battery', { size: 10, weight: 700, fill: K.work, anchor: 'middle' }) +
        arrow(`M${R + 44} ${B + 108} C${R + 46} ${B + 90} ${R + 32} ${B + 84} ${R + 26} ${B + 66}`, 'work', { dash: '4 3' }) +
        text(R + 84, B + 150, 'motor as a generator', { size: 11.5, weight: 700, anchor: 'middle' }) +
        lawTag(R + 22, B + 160, 'A = F s cos α < 0') + num(3, R + 14, B + 2, true)) +
      stage(4, road(L, B, 20, 'v → 0') + mover(`M${L + 40} ${B + 22} h16`, mark('vel'), { dur: 1, ease: 'out' }) +
        arrow(`M${L + 34} ${B + 104} h-26`, 'force') + text(L + 6, B + 96, 'Fms', { size: 11.5, weight: 700, fill: K.force }) +
        `<rect x="${L + 113}" y="${B + 112}" width="6" height="10" rx="2" fill="${K.matter}"/>` +
        wavy(L + 122, B + 108, 34, 'up', 'hot') + text(L + 130, B + 74, 'heat', { size: 10.5, weight: 700, fill: K.hot }) +
        name(L + 84, B + 152, 'brake pads', 'A < 0, energy lost as heat') + num(4, L + 14, B + 2));
    return frame({ h: 480, label: 'Process diagram: how an electric scooter speeds up, cruises and brakes with its motor, in four stages', body });
  }
};
