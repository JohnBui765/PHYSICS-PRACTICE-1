/* Progress: the concept map (each lesson fills with its zone's Atlat colour as its items move up the boxes,
   and its name is printed once it is mastered, as provinces do in Map Learning), settings and the backup. */
import { S, save, Store, SAVED_KEYS, VERSION, today } from '../engine/core.js';
import { C } from '../engine/content.js';
import { lessonMastery, level, lessonItems, isDue, tried } from '../engine/mastery.js';
import { $, esc, onShow, tintOf, toast, openSheet, closeSheet } from './ui.js';
import { openLesson } from './learn.js';

const FILL = [0, 0.3, 0.55, 0.8, 1];
function conceptMap() {
  const W = 360, colW = 172, pad = 8;
  /* each pair of zones gets the height its longer lesson list needs (2 lessons a row, so mastered names have room) */
  const rowsOf = z => Math.max(1, Math.ceil(C.lessons.filter(l => l.zone === z.id).length / 2));
  const rowTop = [pad];
  for (let i = 0; i < C.zones.length; i += 2) rowTop.push(rowTop[rowTop.length - 1] + 40 + 44 * Math.max(rowsOf(C.zones[i]), C.zones[i + 1] ? rowsOf(C.zones[i + 1]) : 0) + pad);
  const H = rowTop[rowTop.length - 1];
  let out = `<svg class="cmap" viewBox="0 0 ${W} ${H}" role="img" aria-label="Concept map of the lessons">`;
  C.zones.forEach((z, zi) => {
    const x0 = pad + (zi % 2) * (colW + pad), y0 = rowTop[Math.floor(zi / 2)], tint = tintOf(z.id), hh = rowTop[Math.floor(zi / 2) + 1] - y0 - pad;
    out += `<rect x="${x0}" y="${y0}" width="${colW}" height="${hh}" rx="16" fill="${tint}" fill-opacity=".22" stroke="${tint}" stroke-width="1.5"/>`;
    out += `<text x="${x0 + 10}" y="${y0 + 17}" font-size="11" font-weight="700" fill="#1f2b33">${zi + 1}. ${esc(z.name)}</text>`;
    const ls = C.lessons.filter(l => l.zone === z.id), cols = 2;
    const prev = [];
    ls.forEach((l, i) => {
      const cx = x0 + 43 + (i % cols) * (colW - 86), cy = y0 + 46 + Math.floor(i / cols) * 44;
      prev.push([cx, cy]);
      const lv = level(lessonMastery(l));
      out += `<g class="node" data-l="${esc(l.id)}" role="button" aria-label="${esc(l.name)}">` +
        `<circle cx="${cx}" cy="${cy}" r="15" fill="${lv ? tint : '#fffdf8'}" fill-opacity="${FILL[lv]}" stroke="${lv ? '#8b7d67' : 'rgba(31,43,51,.3)'}" stroke-width="1" ${lv ? '' : 'stroke-dasharray="3 2"'}/>` +
        `<text x="${cx}" y="${cy + 4}" font-size="11" font-weight="700" text-anchor="middle" fill="#1f2b33">${i + 1}</text>` +
        (lv === 4 ? `<text x="${cx}" y="${cy + 26}" font-size="8" text-anchor="middle" fill="#1f2b33">${esc(l.name.length > 17 ? l.name.slice(0, 16) + '…' : l.name)}</text>` : '') + '</g>';
    });
  });
  return out + '</svg>';
}

function paintProgress() {
  const keys = C.lessons.flatMap(lessonItems);
  const triedN = keys.filter(tried).length, dueN = keys.filter(isDue).length;
  const mastered = C.lessons.filter(l => level(lessonMastery(l)) === 4).length;
  const c = S.cfg;
  $('#progressBody').innerHTML = `
    <div class="statgrid"><div class="stat"><b>${mastered}/${C.lessons.length}</b><span>lessons mastered</span></div>
      <div class="stat"><b>${triedN}/${keys.length}</b><span>items tried</span></div><div class="stat"><b>${dueN}</b><span>due today</span></div></div>
    ${conceptMap()}
    <p class="small">A lesson fills with its topic's colour as you get its items right on different days; its name appears once it is mastered. Tap one to open it.</p>
    <h3>Settings</h3>
    <div class="card">
      <div class="sw"><span>Decimal mark on the keypad</span><span class="seg" id="decSeg" style="width:150px"><button type="button" data-d="point" aria-pressed="${c.decimal === 'point'}">2.5</button><button type="button" data-d="comma" aria-pressed="${c.decimal === 'comma'}">2,5</button></span></div>
      <label class="sw"><span>Name it: type the term<span class="small" style="display:block;font-weight:400">Off: choose from word buttons</span></span><input type="checkbox" id="setType" ${c.typeNames ? 'checked' : ''}></label>
      <label class="sw"><span>Labels on the pictures</span><input type="checkbox" id="setLabels" ${c.labels ? 'checked' : ''}></label>
      <label class="sw"><span>Sounds</span><input type="checkbox" id="setSound" ${c.sound ? 'checked' : ''}></label>
      <label class="sw"><span>Haptics</span><input type="checkbox" id="setHaptics" ${c.haptics ? 'checked' : ''}></label>
    </div>
    <h3>Backup</h3>
    <div class="card"><p class="small">Your progress is kept on this device only (${Store.mode === 'idb' ? 'in its database' : Store.mode === 'local' ? 'in local storage' : 'in memory only: it will not survive a reload'}).</p>
      <div class="btnrow"><button class="btn" type="button" id="bkExport">Export a backup</button><button class="btn" type="button" id="bkImport">Import a backup</button></div>
      <input type="file" id="bkFile" accept="application/json,.json" hidden></div>
    <h3>About</h3>
    <div class="card small"><p>Kelvin ${esc(VERSION)} · core physics of the Vietnamese programme (Vật lí 10–12), in English with Vietnamese terms.</p>
      <p>Lessons, pictures and problems were written for Kelvin. Font: Be Vietnam Pro (SIL Open Font Licence). © 2026 JohnBui765. All rights reserved.</p></div>`;
  $('#progressBody').querySelectorAll('.node').forEach(n => n.addEventListener('click', () => openLesson(n.dataset.l)));
  $('#decSeg').querySelectorAll('button').forEach(b => b.onclick = () => { S.cfg.decimal = b.dataset.d; save('cfg'); paintProgress(); });
  const bind = (id, k) => { $(id).onchange = () => { S.cfg[k] = $(id).checked; save('cfg'); }; };
  bind('#setType', 'typeNames'); bind('#setLabels', 'labels'); bind('#setSound', 'sound'); bind('#setHaptics', 'haptics');
  $('#bkExport').onclick = exportBackup;
  $('#bkImport').onclick = () => $('#bkFile').click();
  $('#bkFile').onchange = () => { const f = $('#bkFile').files[0]; if (f) f.text().then(importBackup).catch(() => toast('That file could not be read.')); $('#bkFile').value = ''; };
}

export function backupData() {
  const data = {};
  SAVED_KEYS.forEach(k => { data['phys.' + k] = S[k]; });
  return { app: 'kelvin', v: 1, version: VERSION, saved: new Date().toISOString(), data };
}
async function exportBackup() {
  const text = JSON.stringify(backupData());
  const name = 'kelvin-backup-' + today() + '.json';
  const file = typeof File === 'function' ? new File([text], name, { type: 'application/json' }) : null;
  if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: name }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
/* an import adds to what is here: a key is replaced only by the backup's value for it. Nothing else changes. */
export function importBackup(text) {
  let b; try { b = JSON.parse(text); } catch (e) { toast('That is not a Kelvin backup.'); return false; }
  if (!b || b.app !== 'kelvin' || !b.data) { toast('That is not a Kelvin backup.'); return false; }
  openSheet(`<h2>Import this backup?</h2><p>It was saved on ${esc(String(b.saved || '').slice(0, 10))}. Your progress on this device will be replaced by the backup's.</p>
    <div class="btnrow"><button class="btn" type="button" data-close>Cancel</button><button class="btn primary" type="button" id="bkYes">Import</button></div>`, el => {
    el.querySelector('#bkYes').onclick = () => {
      SAVED_KEYS.forEach(k => { if (b.data['phys.' + k] != null) S[k] = k === 'cfg' ? Object.assign({}, S.cfg, b.data['phys.cfg']) : b.data['phys.' + k]; });
      save(); closeSheet(); toast('Backup imported.'); paintProgress();
    };
  });
  return true;
}

export function init() { onShow('progress', paintProgress); }
