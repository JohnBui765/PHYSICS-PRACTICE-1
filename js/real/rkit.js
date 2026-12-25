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
   - No scripts, no external images, no text from users: svg() is plain text built from the module's own strings.
   - Motion (SMIL inside the SVG: no scripts, no timers). The process runs on a loop, stage by stage: each stage has a slot
     of SLOT seconds, and the loop lasts N slots, plus a short rest unless frame({ cycle: true }).
       arrow() and wavy() in the hot, cold, work and matter colours flow in their stage's slot (light dashes travel along
         them); not warm, which is also acceleration. Pass { flow: true } or { flow: false } to change that.
       flow(d, c, o)          the same light dashes along any path
       march(d, c, dash, w, o) a dashed line whose dashes travel
       mover(d, glyph, o)     small marks (mark(c), ring(c) or any glyph drawn round 0 0) travelling along d: what the
                              process carries (heat, air, water, charge); o.ease 'in' speeds up, 'out' slows down
       spin(inner, cx, cy, o) a part that turns (a wheel, a fan, a gear)
       during(inner, o)       something seen only in its slot (a flash, a dimmed lamp, a melted fuse)
     Inside stage(n, …) they run in stage n's slot; outside, o.n ties them to stage n, and with no stage they run all the
     time. o.at and o.len place them in the slot (in slots). The law's glow pulses gently.
     Every moving part has class rk-m and every still part it stands in for has rk-s. The style in frame() shows them only
     in the In real life page's figure (#rFig) and only with prefers-reduced-motion: no-preference, so with Reduce Motion,
     in Practice and in print the map is exactly the still picture. Marks never sit on labels: they follow arrows, pipes
     and wires. */

export const K = {
  ink: '#1f2b33', muted: '#5b6870', axis: '#3f4b57', paper: '#fffdf8', hl: '#ffd43b', white: '#fff',
  hot: '#c2417a', cold: '#2d6a93', warm: '#d9822b', work: '#0e8f8f', force: '#7b4fc4', vel: '#2e8b57', acc: '#d9822b',
  matter: '#8a5a2b', grey: '#e9e4da', greyLine: '#cfc7b8',
  sea: '#cfe6f0', sun: '#f6e98f', rose: '#f3b9d6', leaf: '#bfe3b4', sand: '#f7c98b', lilac: '#d8c4ee'
};
/* one arrowhead marker per colour (Safari's context-stroke support is too new to rely on) */
const HEADS = { ink: K.ink, axis: K.axis, hot: K.hot, cold: K.cold, warm: K.warm, work: K.work, force: K.force, vel: K.vel, matter: K.matter };
let uid = 0;
/* motion: seconds per stage slot, rest at the end of a non-cycle loop, fade in and out */
export const SLOT = 1.8;
const REST = 1.2, FADE = 0.25;
const MOTION_CSS = '.rk-m{display:none}@media (prefers-reduced-motion:no-preference){#rFig .rk-m{display:inline}#rFig .rk-s{display:none}' +
  '#rFig .rglow{animation:rk-pulse 2.8s ease-in-out infinite}}@keyframes rk-pulse{0%,100%{opacity:.75}50%{opacity:.42}}' +
  '@media print{#rFig .rk-m{display:none}#rFig .rk-s{display:inline}}';
const f4 = x => String(+x.toFixed(4));
/* keyTimes and values from [[t (0..1), v], …]: times kept in order and apart */
function keyed(pts) {
  let last = -1; const kt = [], vs = [];
  pts.forEach(([t, v]) => { t = Math.min(1, Math.max(0, t)); if (t <= last) t = Math.min(1, last + 0.0005); last = t; kt.push(f4(t)); vs.push(v); });
  kt[0] = '0'; kt[kt.length - 1] = '1';
  return `keyTimes="${kt.join(';')}" values="${vs.join(';')}"`;
}
/* the timing placeholders: ⁅W:stage:a¦b¦loop¦phase⁆ opens a group seen in a window, ⁅M:stage:a¦b¦loop¦phase⁆ times an
   animateMotion. stage() fills in the stage; frame() turns them into SMIL once it knows how many stages there are. */
function expand(body, cycle) {
  const N = Math.max(1, ...[...body.matchAll(/data-stage="(\d+)"/g)].map(m => +m[1]));
  const T = N * SLOT + (cycle ? 0 : REST);
  return body.replace(/⁅([WMD]):(\w+):([^⁆]*)⁆/g, (all, kind, st, args) => {
    const [a, b, loop, ph, ez] = args.split('¦').map(Number);
    if (kind === 'D') { /* dash offset: loop holds the distance; moves in the window, or all the time outside a stage */
      if (st === '_') return `values="${f4(loop)};0" dur="${f4((b - a) * SLOT)}s" repeatCount="indefinite"`;
      const s0 = (+st - 1) * SLOT, t0 = Math.max(0, s0 + a * SLOT), t1 = Math.min(T - 0.05, s0 + b * SLOT), u = t => t / T;
      return `dur="${f4(T)}s" repeatCount="indefinite" ${keyed((t0 > 0 ? [[0, loop], [u(t0), loop]] : [[0, loop]]).concat([[u(t1), 0], [1, 0]]))}`;
    }
    if (st === '_') { /* not in a stage: runs all the time */
      if (kind === 'W') return loop ? `<g class="rk-m" opacity="0"><animate attributeName="opacity" dur="${f4(loop * SLOT)}s" begin="${f4(ph * SLOT)}s" repeatCount="indefinite" ${keyed([[0, 0], [FADE / (loop * SLOT), 1], [1 - FADE / (loop * SLOT), 1], [1, 0]])}/>` : '<g class="rk-m">';
      return `dur="${f4(loop * SLOT)}s" begin="${f4(ph * SLOT)}s" repeatCount="indefinite"` + (ez ? ` calcMode="spline" keyTimes="0;1" keyPoints="0;1" keySplines="${SPL[ez]}"` : '');
    }
    const s0 = (+st - 1) * SLOT, t0 = Math.max(0, s0 + a * SLOT), t1 = Math.min(T - 0.05, s0 + b * SLOT), u = t => t / T;
    if (kind === 'W') {
      const pts = t0 > 0 ? [[0, 0], [u(t0), 0]] : [[0, 0]];
      pts.push([u(t0 + FADE), 1], [u(t1 - FADE), 1], [u(t1), 0], [1, 0]);
      return `<g class="rk-m" opacity="0"><animate attributeName="opacity" dur="${f4(T)}s" repeatCount="indefinite" ${keyed(pts)}/>`;
    }
    const pts = t0 > 0 ? [[0, 0], [u(t0), 0]] : [[0, 0]];
    pts.push([u(t1), 1], [1, 1]);
    const spl = ez ? ` keySplines="${pts.slice(1).map((p, i) => i === pts.length - 3 ? SPL[ez] : '0 0 1 1').join(';')}"` : '';
    return `dur="${f4(T)}s" repeatCount="indefinite" calcMode="${ez ? 'spline' : 'linear'}"${spl} ${keyed(pts).replace('values=', 'keyPoints=')}`;
  });
}
const EASE = { in: 1, out: 2, inout: 3 }, SPL = ['', '.5 0 .9 .6', '.1 .4 .5 1', '.45 0 .55 1'];
const tok = (kind, o, a, b, loop = 0, ph = 0) => `⁅${kind}:${o.n || '_'}:${f4(a)}¦${f4(b)}¦${f4(loop)}¦${f4(ph)}¦${EASE[o.ease] || 0}⁆`;
const FLOWS = ['hot', 'cold', 'work', 'matter'];
const colourOf = c => HEADS[c] || K[c] || c;
/* light dashes travelling along d (drawn over a line of colour c and width w); o: { w, at, len, n, head, dash, speed } */
export function flow(d, c = 'ink', o = {}) {
  const w = o.w || 2.4, dash = o.dash || '3 9', per = dash.split(/[ ,]+/).map(Number).reduce((x, y) => x + y, 0);
  const sw = Math.max(1, Math.min(2.4, w * 0.48));
  return tok('W', o, o.at || 0, (o.at || 0) + (o.len || 1.6), 0, 0) +
    `<path d="${d}" fill="none" stroke="${K.white}" stroke-opacity=".85" stroke-width="${f4(sw)}" stroke-linecap="round" stroke-dasharray="${dash}"><animate attributeName="stroke-dashoffset" values="${per};0" dur="${f4(per / (o.speed || 18))}s" repeatCount="indefinite"/></path>` +
    (o.head ? `<path d="${d}" fill="none" stroke="none" stroke-width="${w}" marker-end="url(#{u}-ah-${HEADS[c] ? c : 'ink'})"/>` : '') + '</g>';
}
/* a dashed line whose dashes travel along d in its slot (and stand still between): the still line (rk-s) and its moving
   copy (rk-m). o: { at, len, n, speed, marker, cap, opacity, still (the still line's own markup, kept as it was drawn) } */
export function march(d, c = 'ink', dash = '4 3', w = 1.6, o = {}) {
  const ds = dash.split(/[ ,]+/).map(Number), per = ds.reduce((x, y) => x + y, 0) * (ds.length % 2 ? 2 : 1);
  const attrs = `d="${d}" fill="none" stroke="${colourOf(c)}" stroke-width="${w}" stroke-dasharray="${dash}"${o.cap ? ' stroke-linecap="round"' : ''}${o.marker ? ` marker-end="url(#{u}-ah-${HEADS[c] ? c : 'ink'})"` : ''}${o.opacity ? ` opacity="${o.opacity}"` : ''}`;
  const len = o.len || 1.6, steps = Math.max(1, Math.round(len * SLOT * (o.speed || 14) / per));
  return (o.still ? o.still.replace(/^<(\w+)/, '<$1 class="rk-s"') : `<path class="rk-s" ${attrs}/>`) + `<g class="rk-m"><path ${attrs}><animate attributeName="stroke-dashoffset" ${tok('D', o, o.at || 0, (o.at || 0) + len, steps * per, 0)}/></path></g>`;
}
/* inner shown only in its slot (a lamp dimmed, a flash, a fuse wire gone): nothing at all with Reduce Motion. o: { at, len, n } */
export const during = (inner, o = {}) => tok('W', o, o.at || 0, (o.at || 0) + (o.len || 1), 0, 0) + inner + '</g>';
/* a part that turns about (cx, cy) in its slot (a wheel, a turbine, a rotor): the still part (rk-s) and a turning copy
   (rk-m). o: { turns (clockwise; negative for anticlockwise), from (instead: swing from this angle back to the drawn one), at, len, n } */
export function spin(inner, cx, cy, o = {}) {
  const len = o.len || 1.6, turns = o.turns || 1;
  return `<g class="rk-s">${inner}</g><g class="rk-m" transform="translate(${cx} ${cy})"><g><animateTransform attributeName="transform" type="rotate" ${tok('D', o, o.at || 0, (o.at || 0) + len, o.from != null ? o.from : -360 * turns, 0)}/><g transform="translate(${-cx} ${-cy})">${inner}</g></g></g>`;
}
/* small marks for movers, drawn round 0 0 */
export const mark = (c, r = 3.6) => `<circle r="${r}" fill="${colourOf(c)}" stroke="${K.white}" stroke-width="1.2"/>`;
export const ring = (c, r = 3.8) => `<circle r="${r}" fill="${K.white}" fill-opacity=".7" stroke="${colourOf(c)}" stroke-width="1.5"/>`;
/* k marks (glyph) travelling along d, one after another; o: { k, gap, dur (slot units for one trip), at, n, rotate, loop,
   ease: 'in' (speeding up), 'out' (slowing down) or 'inout' } */
export function mover(d, glyph, o = {}) {
  const k = o.k || 1, dur = o.dur || 1.3, gap = o.gap == null ? 0.35 : o.gap;
  let s = '';
  for (let i = 0; i < k; i++) {
    const a = (o.at || 0) + i * gap, loop = o.loop || dur, ph = i * loop / k;
    s += tok('W', o, a, a + dur, loop, ph) + `<g>${glyph}<animateMotion path="${d}"${o.rotate ? ' rotate="auto"' : ''} ${tok('M', o, a, a + dur, loop, ph)}/></g></g>`;
  }
  return s;
}
const X = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const esc = X;

/* frame({ h, label, body }): the whole <svg>; body is the drawing. Marker and filter ids are made unique per call, so
   two diagrams can share a page; use them through arrow(), glow() and hatch(), never by hand. */
export function frame({ h = 500, label = 'Process diagram', body = '', cycle = false }) {
  const u = 'r' + (++uid);
  const marks = Object.entries(HEADS).map(([k, c]) => `<marker id="${u}-ah-${k}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`).join('');
  return `<svg class="rmap" viewBox="0 0 360 ${h}" width="100%" role="img" aria-label="${X(label)}" font-family="'Be Vietnam Pro', -apple-system, system-ui, sans-serif"><defs>${marks}
<filter id="${u}-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>
<pattern id="${u}-hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="${K.grey}"/><line x1="0" y1="0" x2="0" y2="10" stroke="${K.greyLine}" stroke-width="3"/></pattern><style>${MOTION_CSS}</style></defs>${expand(String(body), cycle).replace(/\{u\}/g, u)}</svg>`;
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
export function arrow(d, c = 'ink', o = {}) {
  const still = `<path d="${d}" fill="none" stroke="${HEADS[c] || c}" stroke-width="${o.w || 2.4}" stroke-linecap="round" stroke-linejoin="round"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''} marker-end="url(#{u}-ah-${HEADS[c] ? c : 'ink'})"/>`;
  if (!(o.flow == null ? FLOWS.includes(c) : o.flow)) return still;
  if (o.dash) return march(d, c, o.dash, o.w || 2.4, { ...o, marker: true, cap: true });
  return still + flow(d, c, { ...o, head: true });
}
/* a thick pipe, belt, cable or road line without a head */
export const pipe = (d, c = 'axis', w = 5) => `<path d="${d}" fill="none" stroke="${HEADS[c] || K[c] || c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
/* a wavy heat (or air) arrow from (x, y), going len px in direction dir ('up', 'down', 'left', 'right') */
export function wavyD(x, y, len, dir = 'up') {
  const n = Math.max(2, Math.round(len / 16)), s = len / n;
  let d = `M${x} ${y}`;
  for (let i = 0; i < n; i++) {
    const k = i % 2 ? -6 : 6;
    if (dir === 'up') d += ` q${k} ${-s / 2} 0 ${-s}`;
    if (dir === 'down') d += ` q${k} ${s / 2} 0 ${s}`;
    if (dir === 'right') d += ` q${s / 2} ${k} ${s} 0`;
    if (dir === 'left') d += ` q${-s / 2} ${k} ${-s} 0`;
  }
  return d;
}
export const wavy = (x, y, len, dir = 'up', c = 'hot', o = {}) => arrow(wavyD(x, y, len, dir), c, o);
/* a stage: everything that belongs to stage n goes inside, so Play and tapping can light it up */
export const stage = (n, inner) => `<g class="rstage" data-stage="${n}">${String(inner).replace(/⁅([WMD]):_:/g, `⁅$1:${n}:`)}</g>`;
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
