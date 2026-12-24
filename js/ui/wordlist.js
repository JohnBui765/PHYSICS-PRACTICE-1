/* Words: the word list in four groups per topic, search, the word card, word tours on the pictures, and How to say it.
   Built on Drill's SAT vocabulary: search folds case and Vietnamese accents, words that start with the search come
   first, at most 50 results; a word with a picture opens its picture at that word's step; Back returns to the same place. */
import { S, save } from '../engine/core.js';
import { C } from '../engine/content.js';
import { GROUPS, fold, listDef } from '../engine/words.js';
import { $, esc, mx, show, onShow, onLeave, openSheet, closeSheet, termHtml, tintOf, speakBtn, screen } from './ui.js';
import { mountDemo } from './stage.js';
import { say, SPEECH } from './speech.js';
import { sheetHtml } from './reference.js';

let seg = 'list', zone = 'all', query = '', scrollAt = 0;

function chips() {
  $('#wordChips').innerHTML = `<button class="chip" type="button" data-z="all" aria-pressed="${zone === 'all'}">All</button>` +
    C.zones.map((z, i) => `<button class="chip rc" type="button" data-z="${esc(z.id)}" aria-pressed="${zone === z.id}"><span class="num" style="background:${tintOf(z.id)}">${i + 1}</span><span>${esc(z.name)}</span></button>`).join('');
  $('#wordChips').querySelectorAll('[data-z]').forEach(b => b.onclick = () => { zone = b.dataset.z; scrollAt = 0; paint(); });
}
/* one entry, exactly as the person's own vocabulary lists read:
   19. word (class) /IPA/: short English definition | Vietnamese
   The example, word family, symbol, sound and picture are one tap away, on the word's card. */
const row = (t, extra = '') => `<button class="wentry" type="button" data-w="${esc(t.id)}" lang="en-GB"><span class="n">${t.n}.</span> <span class="w">${esc(t.en)}</span> (${esc(t.cls)}) <span class="ipa">${esc(t.ipa)}</span>: <span class="d">${esc(listDef(t.def))}</span> | <span class="v" lang="vi">${esc(t.vi)}</span>${extra}</button>`;

export function search(q) {
  const f = fold(q).trim();
  if (!f) return [];
  const score = t => {
    const en = fold(t.en), vi = fold(t.vi);
    if (en.startsWith(f)) return 0;
    if (en.indexOf(f) > -1) return 1;
    if (vi.startsWith(f)) return 2;
    if (vi.indexOf(f) > -1) return 3;
    if (fold(t.def + ' ' + (t.symbol || '')).indexOf(f) > -1) return 4;
    return 9;
  };
  return C.terms.map(t => [score(t), t]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || a[1].en.localeCompare(b[1].en)).slice(0, 50).map(x => x[1]);
}

function paintList() {
  const body = $('#wordsBody');
  if (query.trim()) {
    const found = search(query);
    body.innerHTML = `<p class="small">${found.length ? found.length + (found.length === 50 ? '+' : '') + ' found' : 'Nothing found. Try fewer letters, or the Vietnamese.'}</p>` +
      (found.length ? `<div class="group">${found.map(t => row(t, ` <span class="small">· ${esc(C.zone[t.zone].name)}</span>`)).join('')}</div>` : '');
  } else {
    const zs = C.zones.filter(z => zone === 'all' || z.id === zone);
    body.innerHTML = zs.map(z => {
      const ws = C.terms.filter(t => t.zone === z.id);
      return `<div class="zone-head"><span class="zone-dot" style="background:${tintOf(z.id)}"></span><div><b>${esc(z.name)}</b> <span class="vi">· ${esc(z.vi)}</span> <span class="small">· ${ws.length} words</span></div></div>` +
        GROUPS.map(g => { const gs = ws.filter(t => t.group === g); return gs.length ? `<h3>${esc(g)} · ${gs.length}</h3><div class="group">${gs.map(t => row(t)).join('')}</div>` : ''; }).join('');
    }).join('') + `<p class="small">British English and British IPA, with American sounds where they differ. Tap a word for its example, word family, sound and picture.</p>`;
  }
  body.querySelectorAll('[data-w]').forEach(b => b.onclick = () => openWord(C.term[b.dataset.w]));
}
export function openWord(t) {
  openSheet(termHtml(t));
}

/* ---------- How to say it ---------- */
function paintSay() {
  const body = $('#wordsBody'), U = C.say.units, M = C.say.mistakes;
  const fs = C.formulas.filter(f => (zone === 'all' || f.zone === zone) && f.say);
  const sayRows = (rows, kind) => rows.map(r => `<div class="sayrow"><span class="shown">${mx(r[0])}</span><span class="read" lang="en-GB">${esc(r[1])}${r[2] ? ` <span class="ipa">/${esc(r[2])}/</span>` : ''}</span>${speakBtn(r[1], 'Listen: ' + r[1])}${r[3] ? `<span class="note">${esc(r[3])}</span>` : ''}</div>`).join('');
  let ways = '', last = '';
  (M['Ways to say it'] || []).forEach(r => {
    const idea = r[0] === '…' || r[0] === '...' ? last : r[0];
    if (idea !== last) ways += (last ? '</div>' : '') + `<div class="ways"><b>${esc(idea)}</b>`;
    ways += `<div class="sayrow"><span class="read" style="grid-column:1/3" lang="en-GB">${esc(r[1])} <span class="small">· ${esc(r[2])}</span></span>${speakBtn(r[1], 'Listen')}</div>`;
    last = idea;
  });
  if (last) ways += '</div>';
  body.innerHTML = `
    <p class="small">Tap a speaker to hear it. British readings first; American ones are marked US.</p>
    <h3>Formulas${zone === 'all' ? '' : ' · ' + esc(C.zone[zone].name)} · ${fs.length}</h3>
    <div class="group">${fs.map(f => `<div class="sayrow f"><span class="shown">${mx(f.show)}</span><span>${speakBtn(f.say, 'Listen: ' + f.say)}${f.sayUS ? speakBtn(f.sayUS, 'Listen to the American reading', true) : ''}</span><span class="read" lang="en-GB">${esc(f.say)}${f.sayUS ? `<span class="note" style="display:block">US: ${esc(f.sayUS)}</span>` : ''}</span></div>`).join('')}</div>
    ${['Units', 'Symbols', 'Numbers'].map(g => U[g] ? `<h3>${g} · ${U[g].length}</h3><div class="group">${sayRows(U[g])}</div>` : '').join('')}
    ${M['Ways to say it'] ? `<h3>Ways to say it</h3><div class="group">${ways}</div>` : ''}
    ${M.Mistakes ? `<h3>Mistakes to avoid · ${M.Mistakes.length}</h3><div class="group">${M.Mistakes.map(r => `<div class="mist"><span class="no">✗ ${esc(r[0])}</span><span class="yes">✓ ${esc(r[1])} ${speakBtn(r[1], 'Listen')}</span>${r[2] ? `<span class="from" lang="vi">from Vietnamese <i>${esc(r[2])}</i></span>` : ''}<span class="from">${esc(r[3] || '')}</span></div>`).join('')}</div>` : ''}`;
}

function paint() {
  document.querySelectorAll('#wordsSeg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === seg)));
  $('#wordSearchRow').hidden = seg !== 'list';
  $('#wordSearchClear').hidden = !query;
  chips();
  if (seg === 'list') paintList(); else paintSay();
  const b = document.querySelector('#words .body'); if (b) b.scrollTop = scrollAt;
}

/* ---------- word tours: the picture, one word a step (Drill's "one word a step"), the part highlighted ---------- */
let tour = null, tourStage = null, tourMount = 0;
export const tourWords = demoId => C.terms.filter(t => t.demo === demoId);
export async function openTour(id, from) {
  const t = C.term[id];
  if (!t || !t.demo) return;
  const list = tourWords(t.demo);
  tour = { demo: t.demo, list, i: Math.max(0, list.indexOf(t)), from: from || screen };
  if (screen === 'words') scrollAt = document.querySelector('#words .body').scrollTop;
  closeSheet();
  show('tour');
  const my = ++tourMount;
  if (tourStage) { tourStage.destroy(); tourStage = null; }
  const st = await mountDemo($('#tourStage'), t.demo, { mode: 'practice', setup: {}, labels: true });
  if (my !== tourMount) { st.destroy(); return; }
  tourStage = st;
  paintTour();
}
function paintTour() {
  if (!tour || !tourStage) return;
  const t = tour.list[tour.i], n = tour.list.length;
  $('#tourKicker').textContent = 'Word tour · ' + tourStage.demo.name;
  $('#tourMeta').textContent = (tour.i + 1) + ' of ' + n;
  $('#tourBar').style.width = ((tour.i + 1) / n * 100) + '%';
  tourStage.highlight(t.part, 'ping');
  $('#tourWord').innerHTML = `<div class="tour-head"><div class="grow"><div class="kicker">${esc(t.group)} · ${esc(C.zone[t.zone].name)}</div>
      <div class="big" lang="en-GB"><span class="hlw">${esc(t.en)}</span></div>
      <div><span class="small">${esc(t.posName)}</span> <span class="ipa">${esc(t.ipa)}</span> · <span class="vi" lang="vi">${esc(t.vi)}</span></div></div>${speakBtn(t.en, 'Listen to ' + t.en)}</div>
    <p lang="en-GB">${esc(t.ex || t.def)}</p>${t.means ? `<p class="means">Write down: ${mx(t.means)}</p>` : ''}
    <div class="btnrow" style="margin-top:4px"><button class="btn small" type="button" id="tourMore">More about this word</button></div>`;
  $('#tourMore').onclick = () => openSheet(termHtml(t, { link: false }));
  $('#tourPrev').disabled = tour.i === 0;
  $('#tourNext').textContent = tour.i === n - 1 ? 'Done' : 'Next';
}
function tourStep(d) {
  if (!tour) return;
  if (tour.i + d >= tour.list.length) { show(tour.from === 'tour' ? 'words' : tour.from || 'words'); return; }
  tour.i = Math.max(0, tour.i + d); paintTour();
}

export function init() {
  onShow('words', paint);
  onLeave('tour', () => { if (tourStage) { tourStage.destroy(); tourStage = null; } });
  document.querySelectorAll('#wordsSeg button').forEach(b => b.onclick = () => { seg = b.dataset.k; scrollAt = 0; paint(); });
  const inp = $('#wordSearch');
  inp.addEventListener('input', () => { query = inp.value; $('#wordSearchClear').hidden = !query; paintList(); document.querySelector('#words .body').scrollTop = 0; });
  $('#wordSearchClear').onclick = () => { query = ''; inp.value = ''; $('#wordSearchClear').hidden = true; paintList(); inp.focus(); };
  $('#wordsPrint').onclick = () => {
    const prev = document.getElementById('print');
    prev.innerHTML = sheetHtml('terms', 0, zone);
    setTimeout(() => { try { window.print(); } catch (e) { /* no printing here */ } }, 50);
  };
  $('#tourBack').onclick = () => show(tour && tour.from && tour.from !== 'tour' ? tour.from : 'words');
  $('#tourPrev').onclick = () => tourStep(-1);
  $('#tourNext').onclick = () => tourStep(1);
  /* speakers and "See it in the picture" anywhere in the app */
  document.addEventListener('click', e => {
    const s = e.target.closest && e.target.closest('[data-say]');
    if (s) { e.stopPropagation(); e.preventDefault(); say(s.dataset.say, { us: s.dataset.us === '1' }); return; }
    const tb = e.target.closest && e.target.closest('[data-tour]');
    if (tb) { e.preventDefault(); openTour(tb.dataset.tour); }
  }, true);
  if (!SPEECH) document.documentElement.classList.add('nospeech');
}
export const _wtest = { search, tour: () => tour, paint: () => paint() };
