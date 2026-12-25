/* The demonstration kit: colours, SVG drawing helpers, controls and the animation loop that every
   demonstration (js/demos/dNN-*.js) is built from. It runs in the browser only, but importing it does
   nothing: every function here is a declaration.

   ---------------------------------------------------------------------------------------------------
   HOW A DEMONSTRATION IS WRITTEN (the contract; js/demos/d08-cart.js is the worked example)
   ---------------------------------------------------------------------------------------------------
   export const demo = {
     id: 'd08', name: 'Cart and push', vi: 'Xe đẩy và lực kéo', zone: 'forces',
     h: 240,                                 // optional: viewBox height (width is always W = 360)
     parts: [ { id: 'force', en: 'applied force' }, … ],   // every part a term can point at
     mount(st) { …; return { destroy() {…} }; }
   };
   st (made by the stage) holds:
     st.svg    the <svg> (viewBox 0 0 360 h). Draw into your own <g> layers, never into st.hl.
     st.panel  an HTML <div> under the picture for sliders, buttons and readouts (use the kit functions).
     st.mode   'learn' or 'practice'. In practice the picture must be STILL and COMPLETE: every part in
               `parts` drawn, nothing animating, no panel controls needed (the stage hides the panel).
     st.setup  the lesson's "setup" object from the zone file (any keys your demo understands), or {}.
     st.reduced  true when the person asked for reduced motion: start paused, never auto-play.
   Rules:
   - Mark every tappable part with part(g, id) or the `part` option of a helper. The stage finds parts with
     [data-part="id"] and draws the yellow highlight around them, so a part may be any group of shapes.
   - Every id in `parts` must be drawn in the demo's default state (Find it and Name it rely on it).
   - Words on the picture go through label() (class "lbl"): the stage hides them all in Find it and Name it.
   - Colours: C.* only, one meaning each (C.s position/displacement/volume, C.v velocity, C.a acceleration,
     C.F force, C.Q heat and rising temperature, C.E work and energy, C.m matter, C.ax axes; for electricity
     C.field field lines, C.I current, C.pos and C.neg charges, always with a + or − sign). C.hl yellow
     is reserved for highlights. Fills: ATLAS pastels, SKY, JADE.
   - Physics in SI units inside the demo; what is shown is rounded with fmt().
   - No timers of your own: use loop(). destroy() must stop the loop and remove listeners you added to
     window or document (listeners on your own elements go away with them).
   --------------------------------------------------------------------------------------------------- */
import { fmt } from '../engine/check.js';
export { fmt };

export const W = 360;
const NS = 'http://www.w3.org/2000/svg';

/* Map Learning's colours (its :root and accent palette), with one physics meaning each */
export const C = {
  s: '#1d6a98',    /* position, displacement, volume */
  v: '#2e8b57',    /* velocity */
  a: '#d9822b',    /* acceleration */
  F: '#7b4fc4',    /* force */
  Q: '#c2417a',    /* heat, temperature rising */
  E: '#0e8f8f',    /* work, energy */
  m: '#8a5a2b',    /* matter: mass, particles, objects */
  ax: '#3f4b57',   /* axes, scales, labels */
  hl: '#ffd43b',   /* highlight (reserved) */
  ink: '#1f2b33', muted: '#5b6870', paper: '#fffdf8', hair: 'rgba(31,43,51,.14)',
  ok: '#23824d', bad: '#c43b3b', cold: '#2d6a93',
  /* electricity and magnetism (kelvin-v4): one meaning each */
  field: '#4c5fd5',   /* field lines: electric field E and magnetic field B */
  I: '#c0631b',       /* electric current (conventional, + to −) and the current arrow */
  pos: '#d4533f',     /* positive charge: always drawn with a + sign as well */
  neg: '#2d6a93'      /* negative charge (electrons): always drawn with a − sign as well */
};
/* pastels for magnet poles (next release) and for charged plates */
export const NPOLE = '#f3b9d6', SPOLE = '#cfe6f0';
/* the Atlat pastels (fills), Map Learning's sea, and its jade family for background shapes */
export const ATLAS = ['#f6e98f', '#f3b9d6', '#bfe3b4', '#f7c98b', '#d8c4ee'];
export const SKY = '#cfe6f0';
export const JADE = ['#c8ead0', '#afe1df', '#b4d9bc', '#9bd0cd', '#a2c7aa', '#89bebc'];
export const GROUND = '#d9d5d0';   /* Map Learning's "other land" grey-beige: floors, walls, tables */

/* ---------- SVG ---------- */
export function el(parent, tag, attrs, text) {
  const e = document.createElementNS(NS, tag);
  if (attrs) Object.keys(attrs).forEach(k => { if (attrs[k] != null) e.setAttribute(k, attrs[k]); });
  if (text != null) e.textContent = text;
  if (parent) parent.appendChild(e);
  return e;
}
/* a layer you can clear and redraw every frame: layer.replaceChildren() */
export const layer = (parent, cls) => el(parent, 'g', cls ? { class: cls } : null);
/* mark a group as a tappable part */
export function part(g, id) { if (id) g.setAttribute('data-part', id); return g; }
const n2 = x => Math.round(x * 100) / 100;

/* text with a paper halo so it reads over lines. o: { size, anchor ('middle'|'start'|'end'), weight,
   colour, part, italic, cls } — words are labels (hidden in Find it / Name it) unless cls is given. */
export function label(parent, x, y, text, o = {}) {
  return el(parent, 'text', {
    x: n2(x), y: n2(y), class: o.cls || 'lbl', 'text-anchor': o.anchor || 'middle', 'dominant-baseline': 'middle',
    fill: o.colour || C.ink, 'font-size': o.size || 11, 'font-weight': o.weight || 600,
    'font-style': o.italic ? 'italic' : null, 'data-part': o.part || null
  }, text);
}
/* a symbol in italics (v, F, Q…), also a label */
export const sym = (parent, x, y, text, colour, o = {}) => label(parent, x, y, text, Object.assign({ italic: true, colour, size: 12 }, o));

export function line(parent, x1, y1, x2, y2, colour = C.ax, o = {}) {
  return el(parent, 'line', { x1: n2(x1), y1: n2(y1), x2: n2(x2), y2: n2(y2), stroke: colour, 'stroke-width': o.w || 1.5,
    'stroke-dasharray': o.dash || null, 'stroke-linecap': 'round', 'data-part': o.part || null, opacity: o.opacity });
}
/* a polyline through points [[x, y], …] */
export function path(parent, pts, colour = C.ax, o = {}) {
  if (!pts.length) return null;
  const d = 'M' + pts.map(p => n2(p[0]) + ' ' + n2(p[1])).join('L') + (o.close ? 'Z' : '');
  return el(parent, 'path', { d, fill: o.fill || 'none', stroke: o.fill && !o.stroke ? 'none' : colour, 'stroke-width': o.w || 2,
    'stroke-dasharray': o.dash || null, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', opacity: o.opacity, 'data-part': o.part || null });
}
export function rect(parent, x, y, w, h, o = {}) {
  return el(parent, 'rect', { x: n2(x), y: n2(y), width: n2(Math.max(0, w)), height: n2(Math.max(0, h)), rx: o.r || 0,
    fill: o.fill || 'none', stroke: o.stroke || null, 'stroke-width': o.stroke ? (o.w || 1.5) : null, opacity: o.opacity, 'data-part': o.part || null });
}
export function circle(parent, x, y, r, o = {}) {
  return el(parent, 'circle', { cx: n2(x), cy: n2(y), r: n2(r), fill: o.fill || 'none', stroke: o.stroke || null,
    'stroke-width': o.stroke ? (o.w || 1.5) : null, opacity: o.opacity, 'data-part': o.part || null });
}

/* An arrow from (x1, y1) to (x2, y2): a vector. o: { w, label, labelAt (0–1, default .55), side (+1/−1),
   part, dash }. With a part, a wide invisible stroke makes it easy to tap. Zero-length arrows draw nothing
   but keep their part (as a dot), so Find it still works. */
export function arrow(parent, x1, y1, x2, y2, colour, o = {}) {
  const g = el(parent, 'g', { 'data-part': o.part || null });
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), w = o.w || 2.4;
  if (len < 0.5) { circle(g, x1, y1, 2.5, { fill: colour }); return g; }
  const ux = dx / len, uy = dy / len, head = Math.min(9 + w, len * 0.6), hw = head * 0.42;
  const bx = x2 - ux * head, by = y2 - uy * head;
  if (o.part) el(g, 'line', { x1: n2(x1), y1: n2(y1), x2: n2(x2), y2: n2(y2), stroke: 'transparent', 'stroke-width': 18, class: 'hit' });
  el(g, 'line', { x1: n2(x1), y1: n2(y1), x2: n2(bx), y2: n2(by), stroke: colour, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-dasharray': o.dash || null });
  el(g, 'path', { d: `M${n2(x2)} ${n2(y2)}L${n2(bx - uy * hw)} ${n2(by + ux * hw)}L${n2(bx + uy * hw)} ${n2(by - ux * hw)}Z`, fill: colour });
  if (o.label) {
    const t = o.labelAt != null ? o.labelAt : 0.55, side = o.side || 1;
    const lx = x1 + dx * t - uy * 11 * side, ly = y1 + dy * t + ux * 11 * side;
    sym(g, lx, ly, o.label, colour);
  }
  return g;
}

/* A graph: axes with labels and a few ticks. o: { x, y, w, h (the plotting box), xmin, xmax, ymin, ymax,
   xlabel, ylabel, xticks: [..], yticks: [..], part (for the axes), grid: true }.
   Returns { g, px(x), py(y), plot(points, colour, opt) } where points are in DATA units. */
export function graph(parent, o) {
  const g = el(parent, 'g');
  const px = x => o.x + (x - o.xmin) / (o.xmax - o.xmin) * o.w;
  const py = y => o.y + o.h - (y - o.ymin) / (o.ymax - o.ymin) * o.h;
  rect(g, o.x, o.y, o.w, o.h, { fill: C.paper });
  if (o.grid !== false) {
    (o.xticks || []).forEach(t => line(g, px(t), o.y, px(t), o.y + o.h, C.hair, { w: 1 }));
    (o.yticks || []).forEach(t => line(g, o.x, py(t), o.x + o.w, py(t), C.hair, { w: 1 }));
  }
  const axes = el(g, 'g', { 'data-part': o.part || null });
  const x0 = px(Math.max(o.xmin, Math.min(o.xmax, 0))), y0 = py(Math.max(o.ymin, Math.min(o.ymax, 0)));
  arrow(axes, o.x, y0, o.x + o.w + 8, y0, C.ax, { w: 1.3 });
  arrow(axes, x0, o.y + o.h, x0, o.y - 8, C.ax, { w: 1.3 });
  (o.xticks || []).forEach(t => label(g, px(t), o.y + o.h + 9, fmt(t, 3), { size: 9, weight: 400, colour: C.muted, cls: 'tick' }));
  (o.yticks || []).forEach(t => label(g, o.x - 4, py(t), fmt(t, 3), { size: 9, weight: 400, colour: C.muted, anchor: 'end', cls: 'tick' }));
  if (o.xlabel) label(g, o.x + o.w + 6, y0 + 12, o.xlabel, { size: 10, anchor: 'end', colour: C.ax, italic: true, cls: 'axis' });
  if (o.ylabel) label(g, x0 + 6, o.y - 6, o.ylabel, { size: 10, anchor: 'start', colour: C.ax, italic: true, cls: 'axis' });
  const plot = (points, colour, opt = {}) => path(opt.into || g, points.map(p => [px(p[0]), py(p[1])]), colour, opt);
  return { g, px, py, plot };
}

/* A drag handle on the picture: a round grip (44-px touch area in screen pixels is ensured by a large
   invisible circle). onDrag(x, y) receives viewBox coordinates; return nothing. */
export function handle(st, parent, x, y, onDrag, o = {}) {
  const g = el(parent, 'g', { class: 'grip', 'data-part': o.part || null, transform: `translate(${n2(x)} ${n2(y)})` });
  el(g, 'circle', { r: 20, fill: 'transparent' });
  el(g, 'circle', { r: 7, fill: C.paper, stroke: o.colour || C.ax, 'stroke-width': 2 });
  g.addEventListener('pointerdown', e => {
    if (st.mode !== 'learn') return;
    e.preventDefault(); e.stopPropagation();
    g.setPointerCapture(e.pointerId);
    const move = ev => { const p = toSvg(st.svg, ev.clientX, ev.clientY); onDrag(p.x, p.y); };
    const up = () => { g.removeEventListener('pointermove', move); g.removeEventListener('pointerup', up); g.removeEventListener('pointercancel', up); };
    g.addEventListener('pointermove', move); g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
  });
  return { g, move(nx, ny) { g.setAttribute('transform', `translate(${n2(nx)} ${n2(ny)})`); } };
}
export function toSvg(svg, cx, cy) {
  const p = svg.createSVGPoint(); p.x = cx; p.y = cy;
  const m = svg.getScreenCTM();
  return m ? p.matrixTransform(m.inverse()) : { x: 0, y: 0 };
}

/* ---------- controls in the panel (HTML) ---------- */
const hel = (parent, tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; parent.appendChild(e); return e; };
/* slider: o = { label, min, max, step, value, unit, sf (digits shown, default 3), colour, onInput(v) } -> { get, set } */
export function slider(panel, o) {
  const row = hel(panel, 'label', 'ctl');
  const name = hel(row, 'span', 'ctl-name', o.label);
  if (o.colour) name.style.color = o.colour;
  const input = hel(row, 'input');
  Object.assign(input, { type: 'range', min: o.min, max: o.max, step: o.step || 'any', value: o.value });
  const val = hel(row, 'span', 'ctl-val');
  const show = () => { val.textContent = fmt(+input.value, o.sf || 3) + (o.unit ? ' ' + o.unit : ''); };
  input.addEventListener('input', () => { show(); if (o.onInput) o.onInput(+input.value); });
  show();
  return { get: () => +input.value, set: v => { input.value = v; show(); }, el: row };
}
/* buttons in one row: [{ label, onClick, id }] -> { el, btn(id) } */
export function buttons(panel, list) {
  const row = hel(panel, 'div', 'ctl-row');
  const by = {};
  list.forEach(b => { const e = hel(row, 'button', 'btn small', b.label); e.type = 'button'; e.onclick = b.onClick; if (b.id) by[b.id] = e; });
  return { el: row, btn: id => by[id] };
}
/* on/off switch: o = { label, value, onChange(v) } */
export function toggle(panel, o) {
  const row = hel(panel, 'label', 'ctl sw');
  hel(row, 'span', 'ctl-name', o.label);
  const input = hel(row, 'input');
  input.type = 'checkbox'; input.checked = !!o.value; input.setAttribute('switch', '');
  input.addEventListener('change', () => o.onChange && o.onChange(input.checked));
  return { get: () => input.checked, set: v => { input.checked = !!v; } };
}
/* live numbers: items = [{ key, label, colour }] -> { set(key, text) } */
export function readout(panel, items) {
  const box = hel(panel, 'div', 'readout');
  const by = {};
  items.forEach(it => {
    const cell = hel(box, 'div', 'ro');
    const l = hel(cell, 'span', 'ro-l', it.label); if (it.colour) l.style.color = it.colour;
    by[it.key] = hel(cell, 'span', 'ro-v', '—');
  });
  return { set: (k, t) => { if (by[k]) by[k].textContent = t; } };
}
/* a one-line explanation under the controls that can change as the picture changes */
export const note = (panel, text) => { const p = hel(panel, 'p', 'ctl-note', text); return { set: t => { p.textContent = t; } }; };

/* ---------- time ----------
   loop(st, step) calls step(dt, t) every frame (dt in seconds, capped at 0.05) while running.
   Returns { play(), pause(), toggle(), running, button(panel) } — button() adds a Play/Pause button.
   It starts paused when st.reduced is true or st.mode is 'practice'.
   Since kelvin-v6 the stage plays a picture by itself: when st.autoplay is true (Learn, and Reduce Motion is off), every
   loop that has a Play button, or was made with { auto: true }, plays while the picture is on screen and pauses when it
   scrolls away or the app is hidden. A person's own Pause holds until they press Play again.
   A picture that runs once (a throw, a heating) should replay by itself when st.autoplay is true: at its end, wait with
   rest(st) and then start again (see rest below), instead of pausing for good. */
export function loop(st, step, o = {}) {
  let raf = 0, last = 0, t = 0, on = false, btn = null;
  const frame = now => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now; t += dt;
    step(dt, t);
    if (on) raf = requestAnimationFrame(frame);
  };
  const api = {
    get running() { return on; },
    play() { if (on || st.mode === 'practice') return; on = true; last = 0; raf = requestAnimationFrame(frame); if (btn) btn.textContent = 'Pause'; },
    pause() { on = false; cancelAnimationFrame(raf); if (btn) btn.textContent = o.playLabel || 'Play'; },
    toggle() { if (on) api.pause(); else api.play(); },
    reset() { t = 0; },
    main: !!o.auto, held: false,
    button(panel, extra) {
      api.main = true;
      const r = buttons(panel, [{ label: o.playLabel || 'Play', onClick: () => { api.toggle(); api.held = !on; }, id: 'play' }].concat(extra || []));
      btn = r.btn('play'); btn.textContent = on ? 'Pause' : (o.playLabel || 'Play'); return r;
    }
  };
  (st.loops || (st.loops = [])).push(api);
  if (o.auto && !st.reduced && st.mode !== 'practice') api.play();
  return api;
}
/* rest(st, seconds) -> wait(dt): a pause at the end of a run before it starts again. Call wait(dt) every frame once the
   run is over; it returns true once, when the rest is over (then reset and carry on). It always returns false when
   st.autoplay is false, so with Reduce Motion a run still stops at its end and waits for Play. No timers. */
export function rest(st, seconds = 1.4) {
  let w = 0;
  return dt => { if (!st.autoplay) return false; w += dt; if (w >= seconds) { w = 0; return true; } return false; };
}
