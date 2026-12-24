/* Screens, the bottom sheet, the toast, sounds and haptics, and the term card shared by every screen */
import { S } from '../engine/core.js';
import { C } from '../engine/content.js';

export const $ = s => document.querySelector(s);
export const $$ = s => Array.prototype.slice.call(document.querySelectorAll(s));
/* text that came from data or from the person never goes into innerHTML without esc() */
export const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* a formula or symbol for HTML: escaped, with A_ci written as A<sub>ci</sub> */
export const mx = s => esc(s).replace(/_([A-Za-z0-9]+)/g, '<sub>$1</sub>');
export const TINTS = ['#f6e98f', '#f3b9d6', '#bfe3b4', '#f7c98b', '#d8c4ee', '#cfe6f0'];
export const tintOf = zoneId => TINTS[(C.zone[zoneId] && C.zone[zoneId].tint) || 0];

/* ---------- screens and tabs ---------- */
const painters = {};
export const onShow = (id, fn) => { painters[id] = fn; };
export let screen = '';
const TAB_OF = { learn: 'learn', lesson: 'learn', practice: 'practice', session: 'practice', ref: 'ref', progress: 'progress' };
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

/* ---------- the term card: English, Vietnamese, IPA, definition, symbol and unit, where it appears ---------- */
export function termHtml(t, o = {}) {
  const f = C.formulas.filter(x => Object.keys(x.vars || {}).some(k => x.vars[k].en === t.en) || (t.symbol && x.show.indexOf(t.symbol) > -1 && x.zone === t.zone)).slice(0, 3);
  return `<div class="row"><div class="grow"><div class="kicker">${esc((C.zone[t.zone] || {}).name || '')} · term</div>
      <h2>${esc(t.en)}</h2><div><span class="ipa">${esc(t.ipa)}</span> <span class="small">(${esc(t.pos)})</span></div></div>${closeBtn()}</div>
    <p>${esc(t.def)}</p>
    <p class="vi"><b>${esc(t.vi)}</b>: ${esc(t.viDef)}</p>
    ${t.symbol || t.unit ? `<dl class="facts">${t.symbol ? `<dt>Symbol</dt><dd><i>${esc(t.symbol)}</i></dd>` : ''}${t.unit ? `<dt>Unit</dt><dd>${esc(t.unit)}</dd>` : ''}</dl>` : ''}
    ${f.length ? `<h3>In formulas</h3>${f.map(x => `<span class="fbox">${mx(x.show)}</span>`).join('')}` : ''}
    ${o.link && t.demo ? `<div class="btnrow"><button class="btn" type="button" data-see="${esc(t.id)}">See it in the picture</button></div>` : ''}`;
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
