/* The stage: where a demonstration is mounted, tapped and highlighted (Learn and Practice share it).
   Highlights follow Map Learning: Ping (rings that spread), Glow (a soft halo) and a green or red flash. */

export const DEMO_FILES = {
  d01: 'd01-zoom', d02: 'd02-ruler', d03: 'd03-vectors', d04: 'd04-motion', d05: 'd05-freefall', d06: 'd06-projectile',
  d07: 'd07-slope', d08: 'd08-cart', d09: 'd09-lift', d10: 'd10-track', d11: 'd11-work', d12: 'd12-pendulum',
  d13: 'd13-particles', d14: 'd14-heating', d15: 'd15-mixing', d16: 'd16-firstlaw', d17: 'd17-cylinder', d18: 'd18-pressure',
  /* kelvin-v4: electric field (d19–d22) and current and circuits (d23–d27) */
  d19: 'd19-charges', d20: 'd20-fieldlines', d21: 'd21-plates', d22: 'd22-capacitor',
  d23: 'd23-current', d24: 'd24-ohm', d25: 'd25-series', d26: 'd26-cell', d27: 'd27-power',
  /* kelvin-v5: magnetism and induction (d28–d32) */
  d28: 'd28-fields', d29: 'd29-wireforce', d30: 'd30-induction', d31: 'd31-generator', d32: 'd32-emwave',
  /* kelvin-v7 (household electricity): the wall plate from the owner's photos */
  d33: 'd33-wallplate', d34: 'd34-socket', d35: 'd35-earthfault', d36: 'd36-overload', d37: 'd37-house', d38: 'd38-faults'
};
const loaded = {};
export function loadDemo(id) {
  if (!DEMO_FILES[id]) return Promise.reject(new Error('no demonstration ' + id));
  if (!loaded[id]) loaded[id] = import('../demos/' + DEMO_FILES[id] + '.js').then(m => m.demo);
  return loaded[id];
}

const NS = 'http://www.w3.org/2000/svg';
const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* mountDemo(host, id, { mode, setup, labels, onPart }) -> stage
   host gets the picture and, in Learn, the panel of controls under it. */
export async function mountDemo(host, id, o = {}) {
  const demo = await loadDemo(id);
  host.replaceChildren();
  host.classList.add('stage');
  const h = demo.h || 240;
  const fig = document.createElement('div'); fig.className = 'stage-fig';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 360 ${h}`);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', demo.name);
  svg.classList.add('demo-svg');
  fig.appendChild(svg);
  host.appendChild(fig);
  const panel = document.createElement('div'); panel.className = 'stage-panel';
  host.appendChild(panel);
  const mode = o.mode || 'learn';
  if (mode === 'practice') panel.hidden = true;
  const st = { svg, panel, mode, setup: o.setup || {}, reduced: reducedMotion(), demo, loops: [] };
  st.autoplay = !st.reduced && mode === 'learn' && o.autoplay !== false;
  let api = {};
  try { api = demo.mount(st) || {}; } catch (e) { console.error(e); panel.textContent = 'This picture could not be drawn.'; }
  /* plays by itself while on screen (kelvin-v6); pauses when it scrolls away or the app is hidden */
  let seen = false, io = null;
  const wake = () => {
    if (!st.autoplay) return;
    const go = seen && document.visibilityState !== 'hidden';
    st.loops.filter(l => l.main).forEach(l => { if (go && !l.held) l.play(); else if (!go) l.pause(); });
  };
  if (st.autoplay) {
    if (typeof IntersectionObserver === 'function') { io = new IntersectionObserver(es => { seen = es.some(e => e.isIntersecting); wake(); }, { threshold: 0.2 }); io.observe(fig); }
    else { seen = true; wake(); }
    document.addEventListener('visibilitychange', wake);
  }
  const hl = document.createElementNS(NS, 'g'); hl.setAttribute('class', 'hl-layer');
  svg.appendChild(hl);
  st.hl = hl;

  let cur = null, raf = 0;
  /* the box around every shape of a part, in viewBox units */
  function box(pid) {
    const els = svg.querySelectorAll('[data-part="' + pid + '"]');
    if (!els.length) return null;
    const inv = svg.getScreenCTM() && svg.getScreenCTM().inverse();
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    els.forEach(e => {
      let bb; try { bb = e.getBBox(); } catch (err) { return; }
      const m = inv && e.getScreenCTM() ? inv.multiply(e.getScreenCTM()) : null;
      [[bb.x, bb.y], [bb.x + bb.width, bb.y], [bb.x, bb.y + bb.height], [bb.x + bb.width, bb.y + bb.height]].forEach(([x, y]) => {
        const p = m ? { x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f } : { x, y };
        x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y);
      });
    });
    return isFinite(x0) ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } : null;
  }
  function drawHl() {
    hl.replaceChildren();
    if (!cur) return;
    svg.appendChild(hl);   /* stay on top of anything the demonstration added */
    const b = box(cur.id);
    if (!b) return;
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, rx = Math.max(10, b.w / 2 + 6), ry = Math.max(10, b.h / 2 + 6);
    const add = (tag, attrs) => { const e = document.createElementNS(NS, tag); Object.keys(attrs).forEach(k => e.setAttribute(k, attrs[k])); hl.appendChild(e); return e; };
    if (cur.style === 'glow') add('ellipse', { cx, cy, rx, ry, class: 'hl-glow' });
    else if (cur.style === 'flash-ok' || cur.style === 'flash-bad') add('rect', { x: b.x - 4, y: b.y - 4, width: b.w + 8, height: b.h + 8, rx: 6, class: cur.style });
    else {
      add('ellipse', { cx, cy, rx, ry, class: 'hl-ring' });
      if (!st.reduced) add('ellipse', { cx, cy, rx, ry, class: 'hl-ping' });
    }
  }
  const follow = () => { drawHl(); raf = cur ? requestAnimationFrame(follow) : 0; };
  const stage = {
    demo, st, svg, panel,
    highlight(pid, style = 'ping') { cur = pid ? { id: pid, style } : null; cancelAnimationFrame(raf); if (cur) follow(); else hl.replaceChildren(); },
    flash(pid, ok) { stage.highlight(pid, ok ? 'flash-ok' : 'flash-bad'); },
    clear() { stage.highlight(null); },
    setLabels(on) { svg.classList.toggle('nolabels', !on); },
    /* Practice: hide only the words that would give an answer away (any label containing one of these names);
       numbers, symbols and scales stay, as on an exam diagram */
    hideNames(names) {
      const ns = names.map(n => String(n).toLowerCase()).filter(n => n.length > 2);
      svg.querySelectorAll('text').forEach(t => {
        const s = (t.textContent || '').toLowerCase();
        t.classList.toggle('gone', ns.some(n => s.indexOf(n) > -1));
      });
    },
    /* the parts that are drawn right now */
    shown() { return demo.parts.map(p => p.id).filter(pid => svg.querySelector('[data-part="' + pid + '"]')); },
    destroy() { cancelAnimationFrame(raf); if (io) io.disconnect(); document.removeEventListener('visibilitychange', wake); st.loops.forEach(l => l.pause()); try { api.destroy && api.destroy(); } catch (e) { /* gone anyway */ } host.replaceChildren(); }
  };
  stage.setLabels(o.labels !== false);
  svg.addEventListener('pointerdown', e => {
    const t = e.target.closest && e.target.closest('[data-part]');
    if (t && o.onPart) o.onPart(t.getAttribute('data-part'), e);
  });
  return stage;
}
