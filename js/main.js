/* Kelvin: start-up. Engine first, then the screens, then the content, then the service worker. */
import { init as initCore, Store, S, VERSION, loadState } from './engine/core.js';
import { C, loadContent } from './engine/content.js';
import { init as initUi, $, show, hapticN } from './ui/ui.js';
import { init as initLearn, openLesson } from './ui/learn.js';
import { init as initPractice, startSession, _test } from './ui/practice.js';
import { init as initRef, sheetHtml } from './ui/reference.js';
import { init as initReal, openReal, loadReal, R as REAL } from './ui/reallife.js';
import { init as initProgress, backupData, importBackup } from './ui/progress.js';
import { mountDemo } from './ui/stage.js';
import { init as initWords, openTour, _wtest } from './ui/wordlist.js';
import { init as initSpeech, spoken } from './ui/speech.js';
import { evaluate, sameValue } from './engine/expr.js';
import { deal, judge } from './engine/check.js';

/* ---------- updates: a new version installs quietly and waits for Update (as in Drill) ---------- */
let updating = false;
function offerUpdate(reg) {
  if (!reg.waiting || !navigator.serviceWorker.controller) return;   /* the first install asks nothing */
  $('#update').hidden = false;
  $('#updateBtn').onclick = () => {
    updating = true; $('#updateBtn').disabled = true; $('#updateMsg').textContent = 'Updating…';
    if (reg.waiting) reg.waiting.postMessage('skipWaiting');
  };
  $('#updateLater').onclick = () => { $('#update').hidden = true; };
}

initCore();
await Store.open();
loadState();
initUi(); initSpeech(); initLearn(); initWords(); initPractice(); initRef(); initReal(); initProgress();
try {
  await loadContent();
  show('learn');
} catch (e) {
  show('learn');
  document.querySelector('#learn .body').innerHTML = '<div class="wrap"><div class="card"><p>Kelvin could not read its lessons. Open it once while online; after that it works offline.</p></div></div>';
}
if (!Store.live) {
  const p = document.createElement('p'); p.className = 'small'; p.style.color = 'var(--bad)';
  p.textContent = 'Storage is blocked here, so progress will not survive a reload. Open Kelvin in Safari or Chrome, outside a private window.';
  const b = document.getElementById('learnBody'); if (b) b.appendChild(p);
}

/* test hooks (tests/e2e.mjs) */
window.__kelvin = {
  version: VERSION, C, S: () => S, saved: k => Store.saved(k), storeMode: () => Store.mode,
  show, openLesson, startSession, openReal, loadReal, REAL, practice: _test, mountDemo, evaluate, sameValue, deal, judge, sheetHtml, backupData, importBackup,
  hapticCount: () => hapticN, openTour, words: _wtest, spoken: () => spoken
};

if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (updating) location.reload(); });
  navigator.serviceWorker.register('./sw.js').then(reg => {
    offerUpdate(reg);
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      if (w) w.addEventListener('statechange', () => { if (w.state === 'installed') offerUpdate(reg); });
    });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
  }).catch(() => {});
}
