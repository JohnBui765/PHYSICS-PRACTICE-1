/* The kit for "In real life" process maps: one everyday process per law, drawn like an IELTS Writing Task 1 process map.

   THE CONTRACT (every js/real/rNN.js follows it)
   - export default { id, rule, zone, title, vi, intro, formula, cycle, stages, whole, good, bad, para, words, svg }
       id       'r01'…'r19' (never renamed: saved progress uses it)
       rule     the id of the rule (law) in data/zone-<zone>.json; zone is its zone id
       title    "How …" in plain English; vi is the Vietnamese title
       intro    one sentence: what the reader is looking at (Task 1's "The diagram shows how …" idea, in other words)
       formula  the law's formula as shown on the stage, in the app's mx() text ("ΔU = A + Q", "v² = v₀² + 2as")
       cycle    true when the last stage leads back to the first
       stages   [{ name, vi, text, law }]: 3 to 6 stages in order. name is a noun or short noun phrase, vi its Vietnamese;
                text is one or two sentences in the passive voice where natural, saying what happens and, for the law's
                stage (law: true, exactly one stage), how the law works there, with its formula and symbols
       whole    optional: one sentence on what the law says about the process as a whole
       good     3 × { h, t, src }: what engineers gain when they use the law well. h is a short bold heading, t one or two
                sentences. src is { title, url }: a reliable page that supports the claim (a university, a government
                or standards body, a maker's technical page, an encyclopaedia such as Britannica). Keep numbers general.
       bad      3 × { h, t, src }: what goes wrong when the law is ignored or misused, the same way
       para     one model IELTS Task 1 paragraph (about 90 to 130 words, Band 7 style) describing the process. Mark each
                sequencer or linking phrase as [[First,]] and each passive verb group as {{is pumped}}; at least 4 of each
       words    3 to 6 Words ids (data/words-<zone>.txt, group "In real life") that label this process
       svg()    returns the whole <svg> string, built with frame(); each stage drawn inside stage(n, …), with its number
                badge num(n, x, y), and the law's stage carrying glow() and lawTag()
   - Drawing: viewBox 0 0 360 H (H 420 to 520), readable at 320 px wide: no text under 9.5 px, labels never overlap
     lines or each other. Colours from K only, with the physics colour key's meanings (kit.js): heat and hot things K.hot,
     cold K.cold, work and energy K.work, force K.force, velocity K.vel, acceleration K.acc, matter K.matter.
     Zone backgrounds are soft pastel boxes (zoneBox) with an upper-case label. Every arrow is labelled or obvious.
   - No scripts, no external images, no text from users: svg() is plain text built from the module's own strings. */

export const K = {
  ink: '#1f2b33', muted: '#5b6870', axis: '#3f4b57', paper: '#fffdf8', hl: '#ffd43b', white: '#fff',
  hot: '#c2417a', cold: '#2d6a93', warm: '#d9822b', work: '#0e8f8f', force: '#7b4fc4', vel: '#2e8b57', acc: '#d9822b',
  matter: '#8a5a2b', grey: '#e9e4da', greyLine: '#cfc7b8',
  sea: '#cfe6f0', sun: '#f6e98f', rose: '#f3b9d6', leaf: '#bfe3b4', sand: '#f7c98b', lilac: '#d8c4ee'
};
/* one arrowhead marker per colour (Safari's context-stroke support is too new to rely on) */
const HEADS = { ink: K.ink, axis: K.axis, hot: K.hot, cold: K.cold, warm: K.warm, work: K.work, force: K.force, vel: K.vel, matter: K.matter };
let uid = 0;
const X = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const esc = X;

/* frame({ h, label, body }): the whole <svg>; body is the drawing. Marker and filter ids are made unique per call, so
   two diagrams can share a page; use them through arrow(), glow() and hatch(), never by hand. */
export function frame({ h = 500, label = 'Process diagram', body = '' }) {
  const u = 'r' + (++uid);
  const marks = Object.entries(HEADS).map(([k, c]) => `<marker id="${u}-ah-${k}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`).join('');
  return `<svg class="rmap" viewBox="0 0 360 ${h}" width="100%" role="img" aria-label="${X(label)}" font-family="'Be Vietnam Pro', -apple-system, system-ui, sans-serif"><defs>${marks}
<filter id="${u}-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>
<pattern id="${u}-hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="${K.grey}"/><line x1="0" y1="0" x2="0" y2="10" stroke="${K.greyLine}" stroke-width="3"/></pattern></defs>${String(body).replace(/\{u\}/g, u)}</svg>`;
}
/* a text label; '\n' starts a new line. o: { size, weight, fill, anchor, lh (line height), italic } */
export function text(x, y, s, o = {}) {
  const size = o.size || 10.5, lh = o.lh || size * 1.18, lines = String(s).split('\n');
  return `<text x="${x}" y="${y}" font-size="${size}" font-weight="${o.weight || 400}" fill="${o.fill || K.ink}" text-anchor="${o.anchor || 'start'}"${o.italic ? ' font-style="italic"' : ''}>` +
    lines.map((l, i) => `<tspan x="${x}"${i ? ` dy="${lh}"` : ''}>${X(l)}</tspan>`).join('') + '</text>';
}
/* a component's name (bold) with an optional small line under it */
export const name = (x, y, s, sub, anchor = 'middle') => text(x, y, s, { size: 11.5, weight: 700, anchor }) + (sub ? text(x, y + 13, sub, { size: 10, fill: K.muted, anchor }) : '');
/* a soft background zone with an upper-case label above it */
export function zoneBox(x, y, w, h, fill, label, labelFill = K.muted, opacity = 0.55) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${fill}" opacity="${opacity}"/>` +
    (label ? text(x + w / 2, y - 8, label.toUpperCase(), { size: 11, weight: 700, fill: labelFill, anchor: 'middle' }).replace('<text ', '<text letter-spacing=".08em" ') : '');
}
/* a hatched strip (a wall, the ground, a road edge) */
export const hatch = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#{u}-hatch)"/>`;
/* an arrow along a path; c is a key of HEADS */
export const arrow = (d, c = 'ink', o = {}) => `<path d="${d}" fill="none" stroke="${HEADS[c] || c}" stroke-width="${o.w || 2.4}" stroke-linecap="round" stroke-linejoin="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''} marker-end="url(#{u}-ah-${HEADS[c] ? c : 'ink'})"/>`;
/* a thick pipe, belt, cable or road line without a head */
export const pipe = (d, c = 'axis', w = 5) => `<path d="${d}" fill="none" stroke="${HEADS[c] || K[c] || c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
/* a wavy heat (or air) arrow from (x, y), going len px in direction dir ('up', 'down', 'left', 'right') */
export function wavy(x, y, len, dir = 'up', c = 'hot') {
  const n = Math.max(2, Math.round(len / 16)), s = len / n;
  let d = `M${x} ${y}`;
  for (let i = 0; i < n; i++) {
    const k = i % 2 ? -6 : 6;
    if (dir === 'up') d += ` q${k} ${-s / 2} 0 ${-s}`;
    if (dir === 'down') d += ` q${k} ${s / 2} 0 ${s}`;
    if (dir === 'right') d += ` q${s / 2} ${k} ${s} 0`;
    if (dir === 'left') d += ` q${-s / 2} ${k} ${-s} 0`;
  }
  return arrow(d, c);
}
/* a stage: everything that belongs to stage n goes inside, so Play and tapping can light it up */
export const stage = (n, inner) => `<g class="rstage" data-stage="${n}">${inner}</g>`;
/* the numbered badge of stage n; the law's stage is yellow */
export const num = (n, x, y, law = false) => `<g class="rnum"><circle cx="${x}" cy="${y}" r="13" fill="${law ? K.hl : K.ink}"${law ? ` stroke="${K.ink}" stroke-width="1.5"` : ''}/>` +
  `<text x="${x}" y="${y + 4.6}" font-size="13" font-weight="700" text-anchor="middle" fill="${law ? K.ink : '#fff'}">${n}</text></g>`;
/* the yellow glow behind the law's stage: draw it first inside that stage */
export const glow = (cx, cy, rx, ry) => `<ellipse class="rglow" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${K.hl}" opacity=".75" filter="url(#{u}-glow)"/>`;
/* the law's formula on a dark pill, next to its stage */
export function lawTag(x, y, s) {
  const w = Math.max(56, String(s).length * 6.4 + 16);
  return `<g class="rlaw"><rect x="${x}" y="${y}" width="${w}" height="20" rx="10" fill="${K.ink}"/>` + text(x + w / 2, y + 14, s, { size: 11, weight: 700, fill: K.hl, anchor: 'middle' }) + '</g>';
}
/* a rounded white box for a machine or a part */
export const box = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r == null ? 12 : o.r}" fill="${o.fill || K.white}" stroke="${o.stroke || K.axis}" stroke-width="${o.sw || 1.5}"/>`;
/* a coil (zigzag of tubes) inside a box, for heat exchangers */
export function coil(x, y, w, rows, c = 'cold', gap = 12) {
  let d = `M${x} ${y}`;
  for (let i = 0; i < rows; i++) d += ` H${i % 2 ? x : x + w} V${y + (i + 1) * gap}`;
  return pipe(d + ` H${rows % 2 ? x : x + w}`, c, 3);
}
/* a fan seen from the front */
export const fan = (cx, cy, r = 22) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${K.axis}" stroke-width="1.5"/><g fill="${K.muted}">` +
  [0, 120, 240].map(a => `<path transform="rotate(${a} ${cx} ${cy})" d="M${cx} ${cy} q${-r * 0.14} ${-r * 0.72} ${r * 0.2} ${-r * 0.86} q${r * 0.27} ${r * 0.27} ${-r * 0.2} ${r * 0.86}z"/>`).join('') + '</g>';
