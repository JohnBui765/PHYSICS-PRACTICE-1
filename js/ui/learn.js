/* Learn: the six zones as chips (Map Learning's region chips), each zone's lessons, and a lesson built
   around its live picture. Tapping a part of the picture opens its term card. */
import { NO_REAL } from '../real/index.js';
import { S, save, today } from '../engine/core.js';
import { C } from '../engine/content.js';
import { lessonMastery } from '../engine/mastery.js';
import { $, esc, mx, show, onShow, onLeave, openSheet, closeSheet, termHtml, partHtml, tintOf } from './ui.js';
import { mountDemo } from './stage.js';
import { pretty } from '../engine/expr.js';
import { startSession } from './practice.js';

export let zoneNow = 'foundations';
let stage = null, lessonNow = null, mountId = 0;

function chips() {
  $('#zoneChips').innerHTML = C.zones.map((z, i) => `<button class="chip rc" type="button" data-z="${esc(z.id)}" aria-pressed="${z.id === zoneNow}">
    <span class="num" style="background:${tintOf(z.id)}">${i + 1}</span><span>${esc(z.name)}<span class="sub">${esc(z.vi)}</span></span></button>`).join('');
  $('#zoneChips').querySelectorAll('[data-z]').forEach(b => b.onclick = () => { zoneNow = b.dataset.z; paintLearn(); });
  const on = $('#zoneChips [aria-pressed="true"]'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
export function paintLearn() {
  chips();
  const z = C.zone[zoneNow];
  const lessons = C.lessons.filter(l => l.zone === zoneNow);
  $('#learnBody').innerHTML = `<div class="zone-head"><span class="zone-dot" style="background:${tintOf(z.id)}"></span><div><b>${esc(z.name)}</b> <span class="vi">· ${esc(z.vi)}</span></div></div>
    <p class="small">${esc(z.idea)}</p>
    ${lessons.map((l, i) => {
      const m = lessonMastery(l);
      return `<button class="lrow" type="button" data-l="${esc(l.id)}"><span class="num" style="background:${tintOf(z.id)}">${i + 1}</span>
        <span class="grow"><span class="t">${esc(l.name)}</span><span class="s">${esc(l.vi)}${S.seen[l.id] ? '' : ' · new'}</span></span>
        <span class="meter" aria-label="${Math.round(m * 100)}% mastered"><i style="width:${Math.round(m * 100)}%"></i></span></button>`;
    }).join('')}`;
  $('#learnBody').querySelectorAll('[data-l]').forEach(b => b.onclick = () => openLesson(b.dataset.l));
}

/* the term a tapped part stands for: one in this lesson first, then any term on this picture */
function termFor(demoId, pid, l) {
  const inLesson = (l && l.terms || []).map(id => C.term[id]).filter(t => t && t.demo === demoId && t.part === pid);
  return inLesson[0] || C.terms.find(t => t.demo === demoId && t.part === pid) || null;
}

export async function openLesson(id, focus) {
  const l = C.lesson[id];
  if (!l) return;
  lessonNow = l; zoneNow = l.zone;
  if (!S.seen[l.id]) { S.seen[l.id] = today(); save('seen'); }
  show('lesson', { opening: true });
  const z = C.zone[l.zone], idx = C.lessons.filter(x => x.zone === l.zone).indexOf(l) + 1;
  $('#lessonKicker').textContent = z.name + ' · lesson ' + idx;
  $('#lessonTitle').textContent = l.name;
  $('#lessonVi').textContent = l.vi;
  $('#labelsBtn').setAttribute('aria-pressed', String(S.cfg.labels));
  const terms = (l.terms || []).map(t => C.term[t]).filter(Boolean);
  const formulas = (l.formulas || []).map(f => C.formula[f]).filter(Boolean);
  const rules = (l.rules || []).map(r => C.rule[r]).filter(Boolean);
  $('#lessonText').innerHTML = `
    ${l.try ? `<p class="try"><b>Try it:</b> ${esc(l.try)}</p>` : ''}
    <p>${esc(l.idea)}</p>
    <ul class="points">${(l.points || []).map(p => `<li>${esc(p)}</li>`).join('')}</ul>
    ${terms.length ? `<h3>Terms</h3><div>${terms.map(t => `<button class="tag" type="button" data-t="${esc(t.id)}">${esc(t.en)}</button>`).join('')}</div>` : ''}
    ${formulas.length ? `<h3>Formulas</h3><div>${formulas.map(f => `<button class="fbox" type="button" data-f="${esc(f.id)}" style="border:.5px solid var(--hair)">${mx(f.show)}</button>`).join('')}</div>` : ''}
    ${rules.map(r => `<h3>Rule</h3><div class="card"><b>${esc(r.name)}</b> <span class="vi">· ${esc(r.vi)}</span><p>${esc(r.statement)}</p><p class="vi">${esc(r.viStatement)}</p><p class="small">${esc(r.when)}</p>${NO_REAL.includes(r.id) ? '' : `<div class="btnrow"><button class="btn small" type="button" data-real-rule="${esc(r.id)}">In real life ›</button></div>`}</div>`).join('')}
    <div class="btnrow"><button class="btn primary" type="button" id="lessonPractise">Practise this lesson</button></div>`;
  $('#lessonText').querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
    const t = C.term[b.dataset.t];
    if (t.demo === l.demo && stage) { stage.highlight(t.part, 'ping'); }
    openSheet(termHtml(t), null, () => stage && stage.clear());
  });
  $('#lessonText').querySelectorAll('[data-f]').forEach(b => b.onclick = () => openFormula(C.formula[b.dataset.f]));
  $('#lessonPractise').onclick = () => startSession('lesson', { lesson: l.id });
  const my = ++mountId;
  if (stage) { stage.destroy(); stage = null; }
  const s = await mountDemo($('#lessonStage'), l.demo, {
    mode: 'learn', setup: l.setup, labels: S.cfg.labels,
    onPart: pid => {
      const t = termFor(l.demo, pid, l);
      stage.highlight(pid, 'glow');
      openSheet(t ? termHtml(t) : partHtml(stage.demo, pid), null, () => stage && stage.clear());
    }
  });
  if (my !== mountId) { s.destroy(); return; }
  stage = s;
  if (focus) setTimeout(() => stage && stage.highlight(focus, 'ping'), 60);
}

export function openFormula(f) {
  if (stage && lessonNow && f.demo === lessonNow.demo && (f.parts || [])[0]) stage.highlight(f.parts[0], 'glow');
  const vars = Object.keys(f.vars).map(k => { const v = f.vars[k]; return `<tr><td><i><b>${mx(v.sym)}</b></i></td><td>${esc(v.en)}<div class="small">${esc(v.vi)}</div></td><td>${esc(v.unit)}</td></tr>`; }).join('');
  const solve = Object.keys(f.solve || {}).map(k => `<span class="fbox" style="font-size:15px">${mx(f.vars[k].sym)} = ${mx(prettyExpr(f.solve[k], f))}</span>`).join('');
  openSheet(`<div class="row"><div class="grow"><div class="kicker">${esc((C.zone[f.zone] || {}).name)} · formula</div><h2>${esc(f.name)}</h2><div class="vi">${esc(f.vi)}</div></div>${closeBtn2()}</div>
    <p><span class="fbox">${mx(f.show)}</span></p>
    <table class="ftab"><tr><th>Symbol</th><th>Quantity</th><th>SI unit</th></tr>${vars}</table>
    ${solve ? `<h3>Rearranged</h3><div>${solve}</div>` : ''}`, null, () => stage && stage.clear());
}
const closeBtn2 = () => '<button class="x" type="button" data-close aria-label="Close">×</button>';

/* an expression from a content file, written for people (×, ÷, √, ², symbols) */
export const prettyExpr = (src, f) => pretty(src, n => (f.vars[n] ? f.vars[n].sym : n));

export function init() {
  onShow('learn', paintLearn);
  /* coming back to a lesson (from a word tour): open it again, so its picture is mounted */
  onShow('lesson', a => { if (!(a && a.opening) && lessonNow) openLesson(lessonNow.id); });
  onLeave('lesson', () => { if (stage) { stage.destroy(); stage = null; } closeSheet(); });
  $('#lessonBack').onclick = () => show('learn');
  $('#labelsBtn').onclick = () => {
    S.cfg.labels = !S.cfg.labels; save('cfg');
    $('#labelsBtn').setAttribute('aria-pressed', String(S.cfg.labels));
    if (stage) stage.setLabels(S.cfg.labels);
  };
}
