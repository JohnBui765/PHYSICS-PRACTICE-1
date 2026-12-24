/* Formulas, terms and rules: the reference tab (Map Learning's Table tab, for physics), and printed A4 sheets. */
import { S, save, withSeed, rng } from '../engine/core.js';
import { C, lessonOf } from '../engine/content.js';
import { deal } from '../engine/check.js';
import { $, esc, mx, onShow, openSheet, closeSheet, termHtml, tintOf, show } from './ui.js';
import { openLesson, openFormula, prettyExpr } from './learn.js';

let seg = 'formulas', zone = 'all', query = '';
const zonesIn = () => C.zones.filter(z => zone === 'all' || z.id === zone);

function paintRef() {
  document.querySelectorAll('#refSeg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === seg)));
  $('#refChips').innerHTML = `<button class="chip" type="button" data-z="all" aria-pressed="${zone === 'all'}">All</button>` +
    C.zones.map(z => `<button class="chip" type="button" data-z="${esc(z.id)}" aria-pressed="${zone === z.id}"><span class="zone-dot" style="display:inline-block;vertical-align:-2px;margin-right:6px;background:${tintOf(z.id)}"></span>${esc(z.name)}</button>`).join('');
  $('#refChips').querySelectorAll('[data-z]').forEach(b => b.onclick = () => { zone = b.dataset.z; paintRef(); });
  const body = $('#refBody');
  if (seg === 'formulas') {
    body.innerHTML = zonesIn().map(z => `<h3>${esc(z.name)} · ${esc(z.vi)}</h3><table class="ftab">${C.formulas.filter(f => f.zone === z.id).map(f =>
      `<tr class="rowlink" data-f="${esc(f.id)}"><td class="fshow">${mx(f.show)}</td><td>${esc(f.name)}<div class="small">${esc(f.vi)}</div></td></tr>`).join('')}</table>`).join('');
    body.querySelectorAll('[data-f]').forEach(r => r.onclick = () => formulaCard(C.formula[r.dataset.f]));
  } else if (seg === 'terms') {
    const q = query.trim().toLowerCase();
    const list = C.terms.filter(t => (zone === 'all' || t.zone === zone) && (!q || (t.en + ' ' + t.vi + ' ' + (t.symbol || '')).toLowerCase().indexOf(q) > -1))
      .sort((a, b) => a.en.localeCompare(b.en));
    body.innerHTML = `<input class="search" id="termSearch" type="search" placeholder="Search in English or Vietnamese" value="${esc(query)}" autocomplete="off">
      <p class="small">${list.length} terms</p>` + list.map(t => `<div class="term-row" data-t="${esc(t.id)}" role="button" tabindex="0">
      <span class="en">${esc(t.en)}</span> <span class="small">(${esc(t.pos)})</span> <span class="ipa">${esc(t.ipa)}</span>
      <div>${esc(t.def)}</div><div class="vi">${esc(t.vi)}: ${esc(t.viDef)}</div></div>`).join('');
    const inp = $('#termSearch');
    inp.oninput = () => { query = inp.value; const pos = inp.selectionStart; paintRef(); const n = $('#termSearch'); n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) { /* fine */ } };
    body.querySelectorAll('[data-t]').forEach(r => r.onclick = () => termCard(C.term[r.dataset.t]));
  } else {
    body.innerHTML = zonesIn().map(z => `<h3>${esc(z.name)} · ${esc(z.vi)}</h3>` + C.rules.filter(r => r.zone === z.id).map(r => `<div class="card">
      <b>${esc(r.name)}</b> <span class="vi">· ${esc(r.vi)}</span><p>${esc(r.statement)}</p><p class="vi">${esc(r.viStatement)}</p>
      <p class="small"><b>When:</b> ${esc(r.when)}</p>${(r.traps || []).length ? `<p class="small"><b>Watch out:</b> ${r.traps.map(esc).join(' ')}</p>` : ''}</div>`).join('')).join('');
  }
}
function termCard(t) {
  openSheet(termHtml(t, { link: true }), el => {
    const b = el.querySelector('[data-see]');
    if (b) b.onclick = () => {
      const l = lessonOf('term', t.id) && lessonOf('term', t.id).demo === t.demo ? lessonOf('term', t.id) : C.lessons.find(x => x.demo === t.demo);
      closeSheet(); if (l) openLesson(l.id, t.part);
    };
  });
}
function formulaCard(f) {
  openFormula(f);
  const l = lessonOf('formula', f.id) || C.lessons.find(x => x.demo === f.demo);
  if (l) {
    const row = document.createElement('div'); row.className = 'btnrow';
    row.innerHTML = '<button class="btn" type="button" id="fSee">See it in the picture</button>';
    $('#sheetBody').appendChild(row);
    $('#fSee').onclick = () => { closeSheet(); openLesson(l.id, (f.parts || [])[0]); };
  }
}

/* ---------- printed A4 sheets: the browser prints #print (Save as PDF on the iPhone's print screen) ---------- */
function printMenu() {
  const zn = zone === 'all' ? 'all topics' : C.zone[zone].name;
  openSheet(`<div class="row"><div class="grow"><div class="kicker">Print on A4</div><h2>${esc(zn)}</h2></div><button class="x" type="button" data-close aria-label="Close">×</button></div>
    <p class="small">The iPhone's print screen can also save the sheet as a PDF: pinch out on the preview, then Share.</p>
    <div class="btnrow" style="flex-direction:column;align-items:stretch">
      <button class="btn" type="button" data-p="formulas">Formula sheet</button>
      <button class="btn" type="button" data-p="terms">Glossary (English, IPA, Vietnamese)</button>
      <button class="btn" type="button" data-p="rules">Rules</button>
      <button class="btn" type="button" data-p="problems">12 problems, answers on the last page</button></div>`, el => {
    el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { closeSheet(); printSheet(b.dataset.p); });
  });
}
export function sheetHtml(kind, seed = Date.now() % 100000) {
  const zs = zonesIn(), title = zone === 'all' ? 'All topics' : C.zone[zone].name;
  const dec = S.cfg.decimal === 'comma' ? ',' : '.';
  let html = '';
  if (kind === 'formulas') html = `<h1>Kelvin · Formulas · ${esc(title)}</h1>` + zs.map(z => `<h2>${esc(z.name)} · ${esc(z.vi)}</h2><table>` +
    C.formulas.filter(f => f.zone === z.id).map(f => `<tr><td><b>${mx(f.show)}</b></td><td>${esc(f.name)}<br><i>${esc(f.vi)}</i></td><td>${Object.keys(f.vars).map(k => `${mx(f.vars[k].sym)}: ${esc(f.vars[k].en)} (${esc(f.vars[k].unit)})`).join('<br>')}</td></tr>`).join('') + '</table>').join('');
  if (kind === 'terms') html = `<h1>Kelvin · Glossary · ${esc(title)}</h1>` + zs.map(z => `<h2>${esc(z.name)} · ${esc(z.vi)}</h2>` +
    C.terms.filter(t => t.zone === z.id).sort((a, b) => a.en.localeCompare(b.en)).map(t => `<p class="pq"><b>${esc(t.en)}</b> (${esc(t.pos)}) ${esc(t.ipa)}: ${esc(t.def)} | <b>${esc(t.vi)}</b>: ${esc(t.viDef)}</p>`).join('')).join('');
  if (kind === 'rules') html = `<h1>Kelvin · Rules · ${esc(title)}</h1>` + zs.map(z => `<h2>${esc(z.name)} · ${esc(z.vi)}</h2>` +
    C.rules.filter(r => r.zone === z.id).map(r => `<div class="pq"><b>${esc(r.name)}</b> · <i>${esc(r.vi)}</i><br>${esc(r.statement)}<br><i>${esc(r.viStatement)}</i><br>When: ${esc(r.when)}</div>`).join('')).join('');
  if (kind === 'problems') {
    const pool = C.problems.filter(p => zone === 'all' || p.zone === zone);
    const dealt = withSeed(seed, () => { const ps = pool.slice().sort(() => rng() - 0.5).slice(0, 12); return ps.map(p => deal(p, rng, dec)); });
    html = `<h1>Kelvin · Problems · ${esc(title)}</h1><p>Give each answer with its unit. Take g = 9.8 m/s² unless a problem says otherwise.</p>` +
      dealt.map((d, i) => `<div class="pq"><b>${i + 1}.</b> ${esc(d.text)}<br><br>Answer: ______________ ${esc(d.unit)}</div>`).join('') +
      `<div class="pbreak"><h2>Answers</h2>${dealt.map((d, i) => `<p class="pq"><b>${i + 1}.</b> ${esc(d.ansText)} ${esc(d.unit)}${d.solution ? ' · ' + esc(d.solution) : ''}</p>`).join('')}</div>` +
      `<p class="foot">Sheet number ${seed}</p>`;
  }
  return html + '<p class="foot">Kelvin · physics in English with Vietnamese terms · © 2026 JohnBui765</p>';
}
function printSheet(kind) {
  $('#print').innerHTML = sheetHtml(kind);
  setTimeout(() => { try { window.print(); } catch (e) { /* no printing here */ } }, 50);
}

export function init() {
  onShow('ref', paintRef);
  document.querySelectorAll('#refSeg button').forEach(b => b.onclick = () => { seg = b.dataset.k; paintRef(); });
  $('#printBtn').onclick = printMenu;
}
export { prettyExpr };
