/* In real life: one everyday process per law, drawn like an IELTS Writing Task 1 process map (js/real/rNN.js).
   The law's stage glows; Play walks through the stages; tapping a stage in the picture or in the list lights both up.
   Each page ends with what engineers gain and risk, a model Task 1 paragraph, the process's words and practice. */
import { C } from '../engine/content.js';
import { listDef } from '../engine/words.js';
import { REAL_FILES } from '../real/index.js';
import { $, esc, mx, show, onShow, onLeave, tintOf, screen, openSheet } from './ui.js';

export const R = { list: [], by: {}, byRule: {}, ready: null };
const RM = matchMedia('(prefers-reduced-motion: reduce)');

export function loadReal() {
  if (!R.ready) R.ready = Promise.all(REAL_FILES.map(id => import(`../real/${id}.js`).then(m => m.default).catch(() => null))).then(ps => {
    R.list = ps.filter(Boolean).sort((a, b) => REAL_FILES.indexOf(a.id) - REAL_FILES.indexOf(b.id));
    R.list.forEach(p => { R.by[p.id] = p; R.byRule[p.rule] = p; });
    return R;
  });
  return R.ready;
}
/* the paragraph with its marks drawn: sequencers underlined in yellow, passive verbs in the work colour */
export const paraHtml = s => esc(s).replace(/\[\[(.+?)\]\]/g, '<span class="sq">$1</span>').replace(/\{\{(.+?)\}\}/g, '<i>$1</i>');
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
const lawStage = p => p.stages.findIndex(s => s.law) + 1;

export function pageHtml(p) {
  const z = C.zone[p.zone], r = C.rule[p.rule], zi = C.zones.indexOf(z) + 1;
  const words = (p.words || []).map(id => C.term[id]).filter(Boolean);
  const pr = (x, k) => `<div class="pr ${k}"><b>${esc(x.h)}</b> ${esc(x.t)}</div>`;
  const srcs = p.good.concat(p.bad).map(x => x.src).filter((s, i, a) => s && a.findIndex(y => y.url === s.url) === i);
  return `<div class="kicker">In real life · ${zi}. ${esc(z ? z.name : '')}</div>
  <h1 class="rtitle">${esc(p.title)}</h1><div class="vi rvi">${esc(p.vi)}</div>
  <button class="lawchip" type="button" data-rule="${esc(p.rule)}"><span class="num" style="background:${tintOf(p.zone)}">${zi}</span><span>${esc(r ? r.name : p.rule)} · ${mx(p.formula)}</span></button>
  <p class="rintro">${esc(p.intro)}</p>
  <div class="rfig" id="rFig">${p.svg()}</div>
  <div class="btnrow"><button class="btn" type="button" id="rPlay">▶ Play the stages</button><span class="small">or tap a stage</span></div>
  <h3>The ${p.stages.length === 3 ? 'three' : p.stages.length === 4 ? 'four' : p.stages.length === 5 ? 'five' : 'six'} stages${p.cycle ? ', in a cycle' : ''}</h3>
  <div class="group rstages">${p.stages.map((s, i) => `<button class="st${s.law ? ' law' : ''}" type="button" data-s="${i + 1}"><span class="n">${i + 1}</span><span><b>${esc(s.name)}</b> <span class="vi">· ${esc(s.vi)}</span>${s.law ? '<span class="tag">the law at work</span>' : ''}<br>${mx(s.text)}</span></button>`).join('')}</div>
  ${p.whole ? `<p class="small rwhole">${mx(p.whole)}</p>` : ''}
  <h3>When engineers use the law well</h3><div class="group">${p.good.map(x => pr(x, 'good')).join('')}</div>
  <h3>When the law is ignored</h3><div class="group">${p.bad.map(x => pr(x, 'bad')).join('')}</div>
  <h3>Describe the process (IELTS Writing Task 1)</h3><div class="group"><p class="rpara" lang="en-GB">${paraHtml(p.para)}</p></div>
  <h3>Words in this process</h3><div class="group">${words.map(t => `<button class="wentry" type="button" data-w="${esc(t.id)}" lang="en-GB"><span class="n">${t.n}.</span> <span class="w">${esc(t.en)}</span> (${esc(t.cls || t.pos)}) <span class="ipa">${esc(t.ipa)}</span>: <span class="d">${esc(listDef(t.def))}</span> | <span class="v" lang="vi">${esc(t.vi)}</span></button>`).join('')}</div>
  <h3>Practise it</h3><div class="chips rpractise"><button class="chip" type="button" data-m="order">Put the stages in order</button><button class="chip" type="button" data-m="where">Where does the law apply?</button><button class="chip" type="button" data-m="fill">Fill the paragraph</button></div>
  <p class="small rsrc">Sources: ${srcs.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a> (${esc(host(s.url))})`).join(' · ')}</p>`;
}

/* light up stage n in the picture and the list (0: none) */
export function lightStage(root, n, scroll) {
  root.querySelectorAll('.rstage').forEach(g => { g.classList.toggle('on', +g.dataset.stage === n); g.classList.toggle('dim', n > 0 && +g.dataset.stage !== n); });
  root.querySelectorAll('.rstages .st').forEach(b => b.classList.toggle('on', +b.dataset.s === n));
  if (scroll && n) { const b = root.querySelector(`.rstages .st[data-s="${n}"]`); if (b) b.scrollIntoView({ block: 'nearest', behavior: RM.matches ? 'auto' : 'smooth' }); }
}

let cur = null, from = 'ref', playT = 0;
function stopPlay() { clearTimeout(playT); playT = 0; const b = $('#rPlay'); if (b) b.textContent = '▶ Play the stages'; }
export async function openReal(id, back) {
  await loadReal();
  const p = R.by[id]; if (!p) return;
  if (screen !== 'real') from = back || screen || 'ref';
  cur = p;
  show('real', { id });
}
function paint() {
  const p = cur, body = $('#realBody');
  body.innerHTML = pageHtml(p);
  $('#realKicker').textContent = 'In real life';
  const fig = $('#rFig');
  fig.querySelectorAll('.rstage').forEach(g => g.addEventListener('click', () => { stopPlay(); lightStage(body, +g.dataset.stage, true); }));
  body.querySelectorAll('.rstages .st').forEach(b => b.onclick = () => { stopPlay(); lightStage(body, +b.dataset.s, false); });
  $('#rPlay').onclick = () => {
    if (playT) { stopPlay(); lightStage(body, 0); return; }
    let n = 0; $('#rPlay').textContent = '■ Stop';
    const step = () => { n++; if (n > p.stages.length) { stopPlay(); lightStage(body, 0); return; } lightStage(body, n, true); playT = setTimeout(step, RM.matches ? 3200 : 2600); };
    step();
  };
  body.querySelector('.lawchip').onclick = () => { const r = C.rule[p.rule]; if (r) openSheet(`<div class="row"><div class="grow"><div class="kicker">Rule</div><h2>${esc(r.name)}</h2></div><button class="x" type="button" data-close aria-label="Close">×</button></div><p class="vi">${esc(r.vi)}</p><p>${esc(r.statement)}</p><p class="vi">${esc(r.viStatement)}</p><p class="small"><b>When:</b> ${esc(r.when)}</p>`); };
  body.querySelectorAll('[data-w]').forEach(b => b.onclick = () => import('./wordlist.js').then(m => m.openWord(C.term[b.dataset.w])));
  body.querySelectorAll('.rpractise [data-m]').forEach(b => b.onclick = () => import('./practice.js').then(m => m.startSession(b.dataset.m, { real: p.id })));
}
/* the list for the Formulas tab: by topic, each process with its law */
export function listHtml(zone) {
  return C.zones.filter(z => zone === 'all' || z.id === zone).map(z => {
    const ps = R.list.filter(p => p.zone === z.id);
    return ps.length ? `<div class="zone-head"><span class="zone-dot" style="background:${tintOf(z.id)}"></span><div><b>${esc(z.name)}</b> <span class="vi">· ${esc(z.vi)}</span></div></div><div class="group">` +
      ps.map(p => `<button class="lrow" type="button" data-real="${esc(p.id)}"><span class="grow"><span class="t">${esc(p.title)}</span><span class="s">${esc((C.rule[p.rule] || {}).name || '')} · stage ${lawStage(p)} of ${p.stages.length}</span></span><span class="chev">›</span></button>`).join('') + '</div>' : '';
  }).join('');
}
export function init() {
  onShow('real', () => { if (cur) paint(); });
  onLeave('real', stopPlay);
  $('#realBack').onclick = () => { stopPlay(); show(from === 'real' ? 'ref' : from); };
  /* any [data-real="rNN"] or [data-real-rule="rule id"] button anywhere opens its process */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-real], [data-real-rule]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    if (b.dataset.real) openReal(b.dataset.real);
    else loadReal().then(() => { const p = R.byRule[b.dataset.realRule]; if (p) { import('./ui.js').then(m => m.closeSheet && m.closeSheet()); openReal(p.id); } });
  }, true);
  loadReal();
}
