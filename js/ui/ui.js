/* Screens, the bottom sheet, the toast, sounds and haptics, and the term card shared by every screen */
import { S } from '../engine/core.js';
import { C } from '../engine/content.js';

export const $ = s => document.querySelector(s);
export const $$ = s => Array.prototype.slice.call(document.querySelectorAll(s));
/* text that came from data or from the person never goes into innerHTML without esc() */
export const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* a formula or symbol for HTML: escaped, with A_ci written as A<sub>ci</sub> */
export const mx = s => esc(s).replace(/_([A-Za-z0-9]+)/g, '<sub>$1</sub>');
/* zone tints: Atlat pastels, sky, then periwinkle (electric field), peach (circuits) and aqua-mint (magnetism, next release) */
export const TINTS = ['#f6e98f', '#f3b9d6', '#bfe3b4', '#f7c98b', '#d8c4ee', '#cfe6f0', '#cdd5f6', '#f8cdb6', '#c4e8df'];
export const tintOf = zoneId => TINTS[(C.zone[zoneId] && C.zone[zoneId].tint) || 0];

/* ---------- screens and tabs ---------- */
const painters = {};
export const onShow = (id, fn) => { painters[id] = fn; };
export let screen = '';
const TAB_OF = { learn: 'learn', lesson: 'learn', words: 'words', tour: 'words', practice: 'practice', session: 'practice', ref: 'ref', real: 'ref', progress: 'progress' };
const leaving = {};
export const onLeave = (id, fn) => { leaving[id] = fn; };
export function show(id, arg) {
  if (screen && screen !== id && leaving[screen]) leaving[screen]();
  screen = id;
  $$('.screen').forEach(el => el.classList.toggle('on', el.id === id));
  $$('.tab').forEach(t => t.setAttribute('aria-selected', String(t.dataset.tab === TAB_OF[id])));
  const b = document.querySelector('#' + id + ' .body'); if (b) b.scrollTop = 0;
  if (painters[id]) painters[id](arg);
}

/* ---------- bottom sheet ---------- */
let onClose = null;
export function openSheet(html, after, closed) {
  $('#sheetBody').innerHTML = html;
  $('#sheetBody').scrollTop = 0;
  $('#sheet').classList.add('open'); $('#scrim').classList.add('on');
  onClose = closed || null;
  const x = $('#sheetBody [data-close]'); if (x) x.onclick = closeSheet;
  if (after) after($('#sheetBody'));
}
export function closeSheet() {
  $('#sheet').classList.remove('open'); $('#scrim').classList.remove('on');
  if (onClose) { const f = onClose; onClose = null; f(); }
}
export const closeBtn = () => '<button class="x" type="button" data-close aria-label="Close">×</button>';

let toastT = 0;
export function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200);
}

/* ---------- feedback ---------- */
let ac = null;
export function blip(freq, ms, gain) {
  if (!S.cfg.sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + ms / 1000);
    o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + ms / 1000);
  } catch (e) { /* sound is a nicety */ }
}
/* Haptics as in Drill: navigator.vibrate on Android; on iPhone (iOS 18+) a hidden <input switch> ticks when flipped. */
export let hapticN = 0;
function tickOnce() { hapticN++; try { $('#hapt').click(); } catch (e) { /* none */ } }
export function haptic(kind) {
  if (!S.cfg.haptics) return;
  if (navigator.vibrate) { hapticN++; try { navigator.vibrate(kind === 'bad' ? [16, 40, 16] : kind === 'good' ? 12 : 6); } catch (e) { /* none */ } return; }
  tickOnce();
  if (kind === 'good') setTimeout(tickOnce, 90);
  if (kind === 'bad') { setTimeout(tickOnce, 110); setTimeout(tickOnce, 220); }
}
export function feedback(ok) { haptic(ok ? 'good' : 'bad'); blip(ok ? 880 : 220, ok ? 120 : 220, 0.05); }

/* ---------- the word card: as the person's own vocabulary lists are written ----------
   word (class) /IPA/: English definition | Vietnamese: Vietnamese definition, then the example, the family and notes.
   [data-say] buttons read their text aloud and [data-tour] opens the word's picture (wordlist.js listens for both). */
export const speakBtn = (text, label = 'Listen', us) => `<button class="spk" type="button" data-say="${esc(text)}"${us ? ' data-us="1"' : ''} aria-label="${esc(label)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" fill="currentColor"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>`;
export function termHtml(t, o = {}) {
  const f = C.formulas.filter(x => Object.keys(x.vars || {}).some(k => x.vars[k].en === t.en) || (t.symbol && x.show.indexOf(t.symbol) > -1 && x.zone === t.zone)).slice(0, 3);
  return `<div class="row"><div class="grow"><div class="kicker">${esc((C.zone[t.zone] || {}).name || '')} · ${esc(t.group || 'term')}</div>
      <h2 lang="en-GB">${esc(t.en)}</h2><div><span class="small">${esc(t.posName || t.pos)}</span> <span class="ipa">${esc(t.ipa)}</span>${t.ipaUS ? ` <span class="small">US</span> <span class="ipa">${esc(t.ipaUS)}</span>` : ''}</div></div>
      ${speakBtn(t.en, 'Listen to ' + t.en)}${closeBtn()}</div>
    <p lang="en-GB">${esc(t.def)}</p>
    <p class="vi" lang="vi"><b>${esc(t.vi)}</b>${t.viDef ? ': ' + esc(t.viDef) : ''}</p>
    ${t.means ? `<p class="means"><b>Write down:</b> ${mx(t.means)}</p>` : ''}
    ${t.ex ? `<p class="ex" lang="en-GB"><span class="small">Example</span> ${esc(t.ex)} ${speakBtn(t.ex, 'Listen to the example')}</p>` : ''}
    ${t.symbol || t.unit || t.family ? `<dl class="facts">${t.symbol ? `<dt>Symbol</dt><dd><i>${mx(t.symbol)}</i></dd>` : ''}${t.unit ? `<dt>Unit</dt><dd>${esc(t.unit)}</dd>` : ''}${t.family ? `<dt>Family</dt><dd>${esc(t.family)}</dd>` : ''}</dl>` : ''}
    ${t.note ? `<p class="small">${esc(t.note)}</p>` : ''}
    ${f.length ? `<h3>In formulas</h3>${f.map(x => `<span class="fbox">${mx(x.show)}</span>`).join('')}` : ''}
    ${t.demo && o.link !== false ? `<div class="btnrow"><button class="btn" type="button" data-tour="${esc(t.id)}">See it in the picture</button></div>` : ''}`;
}
/* a part of a picture that no term names: show what the demonstration calls it */
export function partHtml(demo, pid) {
  const p = (demo.parts || []).find(x => x.id === pid);
  return `<div class="row"><div class="grow"><div class="kicker">${esc(demo.name)}</div><h2>${esc(p ? p.en : pid)}</h2></div>${closeBtn()}</div>`;
}

export function init() {
  $('#scrim').addEventListener('click', closeSheet);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#sheet').classList.contains('open')) closeSheet(); });
  $$('.tab').forEach(t => t.addEventListener('click', () => show(t.dataset.tab)));
  document.addEventListener('touchstart', () => {}, { passive: true });   /* iOS :active styles */
}
