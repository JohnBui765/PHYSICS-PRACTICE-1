/* Kelvin in a real browser (headless Chrome through puppeteer: `npm i puppeteer` once, anywhere above this folder).
   Start a server in the app folder (python3 -m http.server 8000), then: node tests/e2e.mjs http://localhost:8000/
   Checks: every lesson and demonstration in both modes, every term's part in Practice, every practice mode
   answered right and wrong, the reference tab and printed sheets, saved data, the backup, and the offline cache:
   own prefix only, another app's cache kept, works offline, an update waits for Update. */
import puppeteer from 'puppeteer';
import { mkdtempSync, cpSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const BASE = (process.argv[2] || 'http://localhost:8000/').replace(/\/?$/, '/');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const results = [];
const check = (name, ok, info = '') => { results.push({ name, ok, info }); console.log((ok ? 'ok   ' : 'FAIL ') + name + (info ? ' — ' + info : '')); };
const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
async function page(url = BASE, vp = { width: 390, height: 844 }, lab = false) {
  const p = await browser.newPage();
  await p.setViewport(Object.assign({ deviceScaleFactor: 1 }, vp));
  p.errs = [];
  p.on('pageerror', e => p.errs.push(String(e)));
  p.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text())) p.errs.push(m.text()); });
  await p.goto(url, { waitUntil: 'networkidle0' });
  await p.waitForFunction(lab ? 'window.__lab || (window.__errors && window.__errors.length)' : 'window.__kelvin && window.__kelvin.C.ready', { timeout: 15000 });
  return p;
}
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- 1. lessons and demonstrations ---------- */
{
  const p = await page();
  const ids = await p.evaluate(() => __kelvin.C.lessons.map(l => l.id));
  const bad = [];
  for (const id of ids) {
    await p.evaluate(id => __kelvin.openLesson(id), id);
    await wait(250);
    const n = await p.evaluate(() => document.querySelectorAll('#lessonStage svg [data-part]').length);
    if (!n) bad.push(id);
  }
  check('every lesson opens with its picture (' + ids.length + ')', !bad.length && !p.errs.length, bad.join(', ') + p.errs.slice(0, 3).join(' | '));
  /* a part tap in Learn opens the term card */
  await p.evaluate(() => __kelvin.openLesson(__kelvin.C.lessons.find(l => l.demo === 'd14').id));
  await wait(300);
  await p.evaluate(() => { const t = __kelvin.C.terms.filter(x => x.demo === 'd14').find(x => document.querySelector('#lessonStage [data-part="' + x.part + '"]')); const el = document.querySelector('#lessonStage [data-part="' + t.part + '"]'); el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); });
  await wait(200);
  const card = await p.evaluate(() => document.getElementById('sheet').classList.contains('open') && document.getElementById('sheetBody').textContent);
  check('tapping a part in Learn opens its term card', !!card && /\//.test(card), String(card).slice(0, 60));
  /* play every demonstration for a moment in Learn */
  const demos = Object.keys(await p.evaluate(() => Object.fromEntries(__kelvin.C.lessons.map(l => [l.demo, 1]))));
  const derr = [];
  for (const d of demos) {
    const q = await page(BASE + 'tests/demo-lab.html?id=' + d + '&mode=learn', undefined, true);
    await q.evaluate(() => { const b = [...document.querySelectorAll('.stage-panel button')].find(x => /Play/.test(x.textContent)); if (b) b.click(); });
    await wait(900);
    if (q.errs.length) derr.push(d + ': ' + q.errs[0]);
    await q.close();
  }
  check('every demonstration plays in Learn without errors (' + demos.length + ')', !derr.length, derr.join(' | '));
  await p.close();
}

/* ---------- 1b. kelvin-v6: pictures move by themselves, the topic sheet, In real life motion ---------- */
{
  const p = await page();
  const ids = await p.evaluate(() => __kelvin.C.lessons.map(l => l.id));
  const still = [];
  const sig = () => p.evaluate(() => { const s = document.querySelector('#lessonStage svg'); return s ? s.innerHTML : ''; });
  for (const id of ids) {
    await p.evaluate(id => __kelvin.openLesson(id), id);
    await wait(500); const a = await sig(); await wait(900); const c = await sig();
    if (a === c) still.push(id);
  }
  check('every lesson picture moves by itself (' + ids.length + ')', !still.length && !p.errs.length, still.join(', ') + p.errs.slice(0, 2).join(' | '));
  /* the topic button and the Topics sheet */
  await p.evaluate(() => __kelvin.show('learn')); await wait(200);
  const noChips = await p.evaluate(() => !document.querySelector('.screen .top .chips') && !!document.querySelector('#learn .topicbtn'));
  await p.evaluate(() => document.querySelector('#learn .topicbtn').click()); await wait(400);
  const rows = await p.evaluate(() => document.querySelectorAll('#sheetBody .trow').length);
  await p.evaluate(() => document.querySelector('#sheetBody [data-topic="kinematics"]').click()); await wait(300);
  const learnK = await p.evaluate(() => document.querySelector('#learn .topicbtn .t').textContent + '|' + document.querySelectorAll('#learnBody .lrow').length);
  await p.evaluate(() => __kelvin.show('words')); await wait(300);
  const wordsK = await p.evaluate(() => document.querySelector('#words .topicbtn .t').textContent);
  await p.evaluate(() => __kelvin.show('practice')); await wait(200);
  await p.evaluate(() => document.querySelector('#practice .topicbtn').click()); await wait(400);
  const allRow = await p.evaluate(() => !!document.querySelector('#sheetBody [data-topic="all"]') && document.querySelectorAll('#sheetBody .trow').length);
  await p.evaluate(() => document.querySelector('#sheetBody [data-topic="all"]').click()); await wait(300);
  check('topics are a vertical list behind one topic button (no chip rows)', noChips && rows === 10, noChips + ' rows ' + rows);
  check('one topic choice for every tab', learnK.startsWith('Kinematics|') && wordsK === 'Kinematics', learnK + ' / ' + wordsK);
  check('Practice, Words and Formulas offer All topics', allRow === 10, String(allRow));
  /* In real life maps move (and stay still with Reduce Motion) */
  await p.evaluate(() => __kelvin.loadReal && __kelvin.loadReal());
  await p.evaluate(() => __kelvin.openReal('r28')); await wait(600);
  const moving = await p.evaluate(() => { const m = document.querySelector('#rFig .rk-m'); return !!m && getComputedStyle(m).display !== 'none' && document.querySelectorAll('#rFig animate, #rFig animateMotion, #rFig animateTransform').length; });
  check('In real life maps move', !!moving, String(moving));
  await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  const calm = await p.evaluate(() => { const m = document.querySelector('#rFig .rk-m'); return !m || getComputedStyle(m).display === 'none'; });
  await p.evaluate(() => __kelvin.openLesson(__kelvin.C.lessons.find(l => l.demo === 'd06').id)); await wait(500);
  const a2 = await sig(); await wait(900); const c2 = await sig();
  check('with Reduce Motion, maps and pictures stay still until Play', calm && a2 === c2, calm + ' ' + (a2 === c2));
  await p.close();
}

/* ---------- 2. every pictured term can be found in Practice ---------- */
{
  const p = await page();
  const report = await p.evaluate(async () => {
    const out = { missing: [], textOnly: [] };
    const host = document.createElement('div'); document.body.appendChild(host); host.style.width = '360px';
    const terms = __kelvin.C.terms.filter(t => t.demo);
    for (const d of [...new Set(terms.map(t => t.demo))]) {
      const st = await __kelvin.mountDemo(host, d, { mode: 'practice', setup: {}, labels: true });
      st.hideNames(st.demo.parts.map(p => p.en).concat(terms.filter(t => t.demo === d).map(t => t.en)));
      for (const t of terms.filter(x => x.demo === d)) {
        const els = [...host.querySelectorAll('[data-part="' + t.part + '"]')];
        if (!els.length) { out.missing.push(t.id); continue; }
        /* something visible that is not a hidden word: a shape with a size, or a word still shown */
        const vis = els.some(e => [e, ...e.querySelectorAll('*')].some(x => {
          if (x.classList.contains('hit') || x.classList.contains('gone') || x.closest('.gone')) return false;
          if (x.tagName === 'g') return false;
          let bb; try { bb = x.getBBox(); } catch (er) { return false; }
          if (bb.width * bb.height < 4 && !(bb.width > 6 || bb.height > 6)) return false;
          const cs = getComputedStyle(x);
          return cs.display !== 'none' && ((cs.fill && cs.fill !== 'none' && cs.fill !== 'transparent' && cs.fill !== 'rgba(0, 0, 0, 0)') || (cs.stroke && cs.stroke !== 'none' && cs.stroke !== 'transparent'));
        }));
        if (!vis && t.group === 'Key terms') out.textOnly.push(t.id + '@' + d + '.' + t.part);
      }
      st.destroy();
    }
    return out;
  });
  check('every pictured term is drawn in Practice', !report.missing.length, report.missing.join(', '));
  check('no pictured term is an empty shape once names are hidden', !report.textOnly.length, report.textOnly.join(', '));
  await p.close();
}

/* ---------- 3. practice modes ---------- */
async function answerAll(p, mode, right) {
  await p.evaluate(m => { __kelvin.show('practice'); __kelvin.startSession(m); }, mode);
  for (let n = 0; n < 40; n++) {
    await wait(350);
    const q = await p.evaluate(() => { const c = __kelvin.practice.current(); return c ? { kind: c.kind, part: c.t && c.t.part, id: c.t && c.t.id } : null; });
    if (!q) break;
    await p.evaluate(async (q, right) => {
      const $ = s => document.querySelector(s);
      const click = el => el && el.click();
      if (q.kind === 'find') {
        const sel = right ? '[data-part="' + q.part + '"]' : '[data-part]:not([data-part="' + q.part + '"])';
        const el = document.querySelector('#qStage ' + sel) || document.querySelector('#qStage [data-part]');
        el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        if (!right && __kelvin.practice.current() && __kelvin.practice.current().label) { /* Rebuild: then find it */
          document.querySelector('#qStage [data-part="' + q.part + '"]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        }
      } else if (q.kind === 'name') {
        if ($('#nameIn')) { $('#nameIn').value = right ? __kelvin.C.term[q.id].en : 'nonsense'; click($('#nameGo')); }
        else click([...document.querySelectorAll('#choices button')].find(b => (b.dataset.id === q.id) === right));
      } else if (q.kind === 'tiles') {
        const c = __kelvin.practice.current(), want = c.f.solve[c.v];
        if (right) {
          /* tap tiles in the order of the stored answer */
          const { tiles } = await import('./js/engine/expr.js');
          const sym = n => (c.f.vars[n] ? c.f.vars[n].sym : n);
          for (const t of tiles(want, sym)) { const b = [...document.querySelectorAll('#pool .tile')].find(x => x.textContent === t.show.replace(/_/g, '')); click(b); }
        } else click(document.querySelector('#pool .tile.op') || document.querySelector('#pool .tile'));
        click($('#tGo'));
      } else if (q.kind === 'tf') {
        const c = __kelvin.practice.current();
        document.querySelectorAll('#tfList .seg').forEach((seg, k) => click(seg.querySelector('[data-a="' + ((c.set[k].a === right) ? '1' : '0') + '"]')));
        click($('#tfGo'));
      } else if (q.kind === 'tf1') {
        const c = __kelvin.practice.current();
        click(document.querySelector('[data-a="' + ((c.s.a === right) ? '1' : '0') + '"]'));
      } else if (q.kind === 'meaning' || q.kind === 'decode' || q.kind === 'listen') {
        const c = __kelvin.practice.current();
        const want = q.kind === 'decode' ? c.t.means : q.kind === 'listen' || !c.toVi ? c.t.en : c.t.vi;
        const btns = [...document.querySelectorAll('#choices button')];
        const norm = x => x.replace(/\s+/g, ' ').trim();
        const hit = btns.find(b => norm(b.textContent) === norm(want.replace(/_([A-Za-z0-9]+)/g, '$1')));
        click(right ? hit : btns.find(b => b !== hit));
      } else if (q.kind === 'order') {
        const c = __kelvin.practice.current(), n = c.pr.stages.length;
        const seq = right ? [...Array(n).keys()] : [...Array(n).keys()].reverse();
        for (const i of seq) click(document.querySelector('#oPool [data-i="' + i + '"]'));
        click($('#oGo'));
      } else if (q.kind === 'where') {
        const c = __kelvin.practice.current(), law = c.pr.stages.findIndex(x => x.law);
        click(document.querySelector('#choices [data-i="' + (right ? law : (law + 1) % c.pr.stages.length) + '"]'));
      } else if (q.kind === 'way') {
        const c = __kelvin.practice.current();
        const N = { right: '→ to the right', left: '← to the left', up: '↑ up', down: '↓ down', out: '⊙ out of the page', into: '⊗ into the page' };
        const want = c.type === 'lenz' ? c.ans + ' pole' : c.type === 'solenoid' ? 'the ' + c.ans + ' end' : N[c.ans];
        const btns = [...document.querySelectorAll('#choices button')], hit = btns.find(b => b.textContent === want);
        click(right ? hit : btns.find(b => b !== hit));
      } else if (q.kind === 'meter') {
        const c = __kelvin.practice.current(), want = c.ask === 'div' ? c.m.div : c.value;
        const btns = [...document.querySelectorAll('#choices button')];
        const hit = btns.find(b => Math.abs(parseFloat(b.textContent.replace('−', '-').replace(',', '.')) - want) < 1e-9);
        click(right ? hit : btns.find(b => b !== hit));
      } else if (q.kind === 'fill') {
        const c = __kelvin.practice.current(), want = [...c.pr.para.matchAll(/\{\{(.+?)\}\}/g)].map(m => m[1])[c.k];
        const btns = [...document.querySelectorAll('#choices button')], hit = btns.find(b => b.textContent === want);
        click(right ? hit : btns.find(b => b !== hit));
      } else if (q.kind === 'spell') {
        const c = __kelvin.practice.current();
        $('#spellIn').value = right ? c.t.en.toUpperCase() : 'zzz'; click($('#spellGo'));
      } else if (q.kind === 'compute') {
        const pad = __kelvin.practice.pad();
        const txt = right ? pad.d.ansText.replace(/[\u2009 ]/g, '') : '123456';
        const m = txt.match(/^(−?)([\d.,]+)(?:×10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+))?$/);
        const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
        for (const ch of m[2]) __kelvin.practice.press(/\d/.test(ch) ? ch : 'dot');
        if (m[1]) __kelvin.practice.press('neg');
        if (m[3]) { __kelvin.practice.press('exp'); for (const ch of m[3]) { if (ch === '⁻') __kelvin.practice.press('neg'); else __kelvin.practice.press(String(SUP.indexOf(ch))); } }
        __kelvin.practice.press('go');
      }
    }, q, right);
    await wait(150);
    await p.evaluate(() => { const b = document.getElementById('qNext'); if (b) b.click(); });
    if (mode === 'sprint' && n > 6) break;
  }
  await wait(400);
  return p.evaluate(() => ({ done: !!document.querySelector('#sesAgain'), text: document.getElementById('sesBody').textContent.slice(0, 80), ses: __kelvin.practice.ses() }));
}
{
  const p = await page();
  for (const mode of ['find', 'name', 'label', 'tiles', 'tf', 'compute', 'meaning', 'spell', 'decode', 'listen', 'order', 'where', 'fill', 'meter', 'way', 'review']) {
    const r = await answerAll(p, mode, true);
    const right = /(\d+) of (\d+) right|All (\d+) parts in \d+ s, 0 wrong/.exec(r.text);
    const perfect = right && (right[3] || right[1] === right[2]);
    check(`${mode}: answered right, every answer is judged right`, r.done && !!perfect, r.text);
  }
  for (const mode of ['find', 'name', 'tiles', 'tf', 'compute', 'meaning', 'spell', 'decode', 'order', 'where', 'fill', 'meter', 'way']) {
    const r = await answerAll(p, mode, false);
    check(`${mode}: answered wrong, judged wrong`, r.done && /^Done0 of/.test(r.text), r.text);
  }
  await p.evaluate(() => { __kelvin.S().cfg.typeNames = true; });
  const t = await answerAll(p, 'name', true);
  check('name: typing the term (setting on)', t.done && /(\d+) of \1 right/.test(t.text), t.text);
  await p.evaluate(() => { __kelvin.S().cfg.typeNames = false; __kelvin.S().cfg.decimal = 'comma'; });
  const c = await answerAll(p, 'compute', true);
  check('compute with the decimal comma', c.done && /(\d+) of \1 right/.test(c.text), c.text);
  await p.evaluate(() => { __kelvin.S().cfg.decimal = 'point'; });
  /* lesson practice for every lesson builds questions */
  const empty = await p.evaluate(() => __kelvin.C.lessons.filter(l => !__kelvin.practice.build('lesson', { lesson: l.id }).length).map(l => l.id));
  check('every lesson has questions to practise', !empty.length, empty.join(', '));
  /* the sprint runs and stops */
  await p.evaluate(() => { __kelvin.show('practice'); __kelvin.startSession('sprint'); });
  await wait(1500);
  check('sprint starts with a clock', await p.evaluate(() => /\d+ s/.test(document.getElementById('sesMeta').textContent)));
  check('no page errors in practice', !p.errs.length, p.errs.slice(0, 3).join(' | '));
  /* saved in IndexedDB */
  await wait(500);
  const saved = await p.evaluate(() => __kelvin.saved('phys.stats'));
  check('progress is saved in IndexedDB (physics-practice-1)', !!saved && saved.length > 10 && (await p.evaluate(() => __kelvin.storeMode())) === 'idb');
  await p.close();
}

/* ---------- 3a. In real life: every process opens, draws its stages, plays, and links back ---------- */
{
  const p = await page(BASE, { width: 320, height: 640 });
  await p.evaluate(() => __kelvin.loadReal());
  const ids = await p.evaluate(() => __kelvin.REAL.list.map(x => x.id));
  check('In real life has 29 processes', ids.length === 29, ids.join(','));
  const bad = [];
  for (const id of ids) {
    await p.evaluate(id => __kelvin.openReal(id), id);
    await wait(250);
    const r = await p.evaluate(() => {
      const b = document.getElementById('realBody'), svg = b.querySelector('.rfig svg');
      const st = b.querySelectorAll('.rstages .st').length, g = svg ? svg.querySelectorAll('.rstage').length : 0;
      const wide = svg ? svg.getBoundingClientRect().width : 0;
      const over = document.documentElement.scrollWidth > window.innerWidth + 1 || b.scrollWidth > b.clientWidth + 1;
      return { st, g, wide, over, words: b.querySelectorAll('.wentry').length, law: b.querySelectorAll('.st.law').length, src: b.querySelectorAll('.rsrc a').length };
    });
    if (!r.st || r.st !== r.g || r.law !== 1 || r.wide < 260 || r.over || r.words < 3 || r.src < 1) bad.push(id + ' ' + JSON.stringify(r));
  }
  check('every process page draws its stages and fits 320 px', !bad.length, bad.join(' | '));
  /* Play lights the stages one by one; tapping a stage lights it */
  await p.evaluate(() => __kelvin.openReal('r13'));
  await wait(250);
  await p.evaluate(() => document.getElementById('rPlay').click());
  await wait(300);
  const on1 = await p.evaluate(() => document.querySelector('#realBody .rstage.on') && document.querySelector('#realBody .rstage.on').dataset.stage);
  await p.evaluate(() => document.querySelector('#realBody .rstage[data-stage="3"]').dispatchEvent(new MouseEvent('click', { bubbles: true })));
  const on3 = await p.evaluate(() => document.querySelector('#realBody .rstages .st.on') && document.querySelector('#realBody .rstages .st.on').dataset.s);
  check('Play lights stage 1, tapping stage 3 lights it in the list', on1 === '1' && on3 === '3', on1 + ' ' + on3);
  /* the rule card links to its process; the Formulas tab lists them */
  await p.evaluate(() => { __kelvin.show('ref'); document.querySelector('#refSeg [data-k="real"]').click(); });
  await wait(200);
  const listed = await p.evaluate(() => document.querySelectorAll('#refBody [data-real]').length);
  check('the Formulas tab lists every process under In real life', listed === 29, String(listed));
  await p.evaluate(() => { document.querySelector('#refSeg [data-k="rules"]').click(); });
  await wait(200);
  await p.evaluate(() => document.querySelector('#refBody [data-real-rule="newton-1-law"]').click());
  await wait(400);
  const opened = await p.evaluate(() => document.getElementById('real').classList.contains('on') && document.querySelector('#realBody .rtitle').textContent);
  check('a rule card opens its process', /seat belt/i.test(opened || ''), String(opened));
  const words = await p.evaluate(() => __kelvin.C.terms.filter(t => t.group === 'In real life'));
  check('the process words are in Words, numbered after the first 337', words.length >= 57 && words.every(t => t.n > 337), words.length + '');
  check('no page errors on the In real life pages', !p.errs.length, p.errs.slice(0, 3).join(' | '));
  await p.close();
}

/* ---------- 3b. Words: list, search, tours, How to say it, speakers ---------- */
{
  const p = await page(BASE, { width: 320, height: 640 });
  await p.evaluate(() => __kelvin.show('words'));
  const n = await p.evaluate(() => ({ rows: document.querySelectorAll('#wordsBody .wentry').length, terms: __kelvin.C.terms.length }));
  check('Words lists every word (' + n.terms + ')', n.rows === n.terms && n.terms >= 300, JSON.stringify(n));
  const groups = await p.evaluate(() => __kelvin.C.zones.map(z => ['Key terms', 'Verbs', 'Describing words', 'Problem phrases'].map(g => __kelvin.C.terms.filter(t => t.zone === z.id && t.group === g).length)));
  check('every topic has all four groups', groups.every(g => g.every(x => x > 0)), JSON.stringify(groups));
  const s1 = await p.evaluate(() => { const i = document.getElementById('wordSearch'); i.value = 'noi nang'; i.dispatchEvent(new Event('input')); return [...document.querySelectorAll('#wordsBody .wentry .w')].map(e => e.textContent); });
  check('search ignores Vietnamese accents ("noi nang")', s1.includes('internal energy'), s1.join(', '));
  const s2 = await p.evaluate(() => __kelvin.words.search('acc').slice(0, 3).map(t => t.en));
  check('search puts words that start with it first', s2.length && s2.every(w => w.toLowerCase().startsWith('acc')), s2.join(', '));
  await p.evaluate(() => { document.getElementById('wordSearchClear').click(); document.querySelector('#wordsBody .wentry').click(); });
  await wait(200);
  check('a word opens its card with IPA and Vietnamese', await p.evaluate(() => document.getElementById('sheet').classList.contains('open') && /\//.test(document.getElementById('sheetBody').textContent)));
  const before = await p.evaluate(() => __kelvin.spoken());
  await p.evaluate(() => document.querySelector('#sheetBody .spk').click());
  check('the speaker reads the word', (await p.evaluate(() => __kelvin.spoken())) === before + 1);
  /* every word with a picture: its tour step shows the part */
  const tours = await p.evaluate(async () => {
    const bad = [], demos = [...new Set(__kelvin.C.terms.filter(t => t.demo).map(t => t.demo))];
    for (const d of demos) {
      const first = __kelvin.C.terms.find(t => t.demo === d);
      await __kelvin.openTour(first.id);
      await new Promise(r => setTimeout(r, 120));
      const list = __kelvin.words.tour().list;
      for (let i = 0; i < list.length; i++) {
        if (!document.querySelector('#tourStage [data-part="' + list[i].part + '"]')) bad.push(list[i].id);
        document.getElementById('tourNext').click();
        await new Promise(r => setTimeout(r, 30));
      }
    }
    return { bad, n: __kelvin.C.terms.filter(t => t.demo).length };
  });
  check('every word tour step shows its part (' + tours.n + ' words)', !tours.bad.length, tours.bad.join(', '));
  await p.evaluate(() => { __kelvin.show('words'); document.querySelector('#wordsSeg [data-k="say"]').click(); });
  const sayN = await p.evaluate(() => ({ f: document.querySelectorAll('#wordsBody .sayrow.f').length, all: __kelvin.C.formulas.length, m: document.querySelectorAll('#wordsBody .mist').length }));
  check('How to say it reads every formula and lists the mistakes', sayN.f === sayN.all && sayN.m >= 20, JSON.stringify(sayN));
  const wide = await p.evaluate(() => [...document.querySelectorAll('.screen.on *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('.chips')).map(e => e.tagName + '.' + e.className).slice(0, 5));
  check('nothing sticks out at 320 px (How to say it)', !wide.length, wide.join(', '));
  check('no page errors in Words', !p.errs.length, p.errs.slice(0, 3).join(' | '));
  await p.close();
}

/* ---------- 4. reference, printing, progress, backup, small screen ---------- */
{
  const p = await page(BASE, { width: 320, height: 640 });
  await p.evaluate(() => __kelvin.show('ref'));
  const rows = await p.evaluate(() => document.querySelectorAll('#refBody tr.rowlink').length);
  check('Formulas tab lists every formula', rows === (await p.evaluate(() => __kelvin.C.formulas.length)), String(rows));
  await p.evaluate(() => document.querySelector('#refSeg [data-k="rules"]').click());
  check('Rules tab lists rules', (await p.evaluate(() => document.querySelectorAll('#refBody .card').length)) === (await p.evaluate(() => __kelvin.C.rules.length)));
  const sheets = await p.evaluate(() => ['formulas', 'terms', 'rules', 'problems'].map(k => __kelvin.sheetHtml(k, 42).length));
  check('the four printed sheets are built', sheets.every(n => n > 500), sheets.join(','));
  const same = await p.evaluate(() => __kelvin.sheetHtml('problems', 42) === __kelvin.sheetHtml('problems', 42));
  check('a problem sheet is the same for the same sheet number', same);
  await p.evaluate(() => __kelvin.show('progress'));
  check('concept map draws every lesson', (await p.evaluate(() => document.querySelectorAll('.cmap .node').length)) === (await p.evaluate(() => __kelvin.C.lessons.length)));
  const wide = await p.evaluate(() => [...document.querySelectorAll('.screen.on *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('.chips')).map(e => e.tagName + '.' + e.className).slice(0, 5));
  check('nothing sticks out at 320 px (Progress)', !wide.length, wide.join(', '));
  await p.evaluate(() => __kelvin.openLesson(__kelvin.C.lessons[0].id));
  await wait(300);
  const wide2 = await p.evaluate(() => [...document.querySelectorAll('.screen.on *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1 && !e.closest('.chips')).map(e => e.tagName + '.' + e.className).slice(0, 5));
  check('nothing sticks out at 320 px (a lesson)', !wide2.length, wide2.join(', '));
  /* backup round trip */
  const ok = await p.evaluate(async () => {
    const b = __kelvin.backupData(); b.data['phys.best'] = { 'sprint:all': { score: 99 } };
    __kelvin.importBackup(JSON.stringify(b));
    document.getElementById('bkYes').click();
    return __kelvin.S().best['sprint:all'].score === 99;
  });
  check('a backup imports', ok);
  check('no page errors in reference and progress', !p.errs.length, p.errs.slice(0, 3).join(' | '));
  await p.close();
}

/* ---------- 5. offline cache and updates, on a copy of the app with its own server ---------- */
{
  const dir = mkdtempSync(join(tmpdir(), 'kelvin-'));
  cpSync(ROOT, join(dir, 'PHYSICS-PRACTICE-1'), { recursive: true, filter: s => !/node_modules|\.git/.test(s) });
  const port = 8800 + Math.floor(Math.random() * 100);
  const srv = spawn('python3', ['-m', 'http.server', String(port)], { cwd: dir, stdio: 'ignore' });
  await wait(800);
  const url = `http://localhost:${port}/PHYSICS-PRACTICE-1/`;
  const ctx = await browser.createBrowserContext();
  const p = await ctx.newPage();
  p.errs = []; p.on('pageerror', e => p.errs.push(String(e)));
  await p.goto(url, { waitUntil: 'networkidle0' });
  /* another app on the same site keeps its cache */
  await p.evaluate(() => caches.open('arithmetic-training-1-drill-v25').then(c => c.put('/Arithmetic-Training-1/x', new Response('x'))));
  await p.waitForFunction('navigator.serviceWorker.controller || navigator.serviceWorker.ready.then(() => true)', { timeout: 15000 });
  await p.reload({ waitUntil: 'networkidle0' });
  const keys = await p.evaluate(() => caches.keys());
  check('the cache is physics-practice-1-kelvin-v6', keys.includes('physics-practice-1-kelvin-v6'), keys.join(','));
  const sw = readFileSync(join(ROOT, 'sw.js'), 'utf8');
  const shellOk = await p.evaluate(async () => { const c = await caches.open('physics-practice-1-kelvin-v6'); return (await c.keys()).length; });
  check('every SHELL file is cached', shellOk >= (sw.match(/^  '\.\//gm) || []).length, String(shellOk));
  /* offline */
  await p.setOfflineMode(true);
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.waitForFunction('window.__kelvin && window.__kelvin.C.ready', { timeout: 15000 }).catch(() => {});
  const off = await p.evaluate(() => !!(window.__kelvin && __kelvin.C.ready && __kelvin.C.lessons.length));
  check('works offline', off);
  if (off) { await p.evaluate(() => __kelvin.openLesson(__kelvin.C.lessons.find(l => l.demo === 'd17').id)); await wait(400); }
  check('a demonstration loads offline', off && await p.evaluate(() => document.querySelectorAll('#lessonStage [data-part]').length > 0));
  await p.setOfflineMode(false);
  /* a new version waits for Update, then the old cache goes and the other app's stays */
  const f = join(dir, 'PHYSICS-PRACTICE-1');
  writeFileSync(join(f, 'sw.js'), readFileSync(join(f, 'sw.js'), 'utf8').replace("'kelvin-v6'", "'kelvin-v6-test'"));
  writeFileSync(join(f, 'js/engine/core.js'), readFileSync(join(f, 'js/engine/core.js'), 'utf8').replace("'kelvin-v6'", "'kelvin-v6-test'"));
  await p.reload({ waitUntil: 'networkidle0' });
  await p.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r.update()));
  await p.waitForFunction('!document.getElementById("update").hidden', { timeout: 20000 }).catch(() => {});
  const bar = await p.evaluate(() => !document.getElementById('update').hidden);
  check('a new version shows "A new version of Kelvin is ready"', bar);
  if (bar) {
    await Promise.all([p.waitForNavigation({ waitUntil: 'networkidle0', timeout: 20000 }).catch(() => {}), p.click('#updateBtn')]);
    await p.waitForFunction('window.__kelvin', { timeout: 15000 }).catch(() => {});
    const v = await p.evaluate(() => window.__kelvin && __kelvin.version);
    const k2 = await p.evaluate(() => caches.keys());
    check('Update switches to the new version', v === 'kelvin-v6-test', String(v));
    check('the old Kelvin cache is gone, the other app\'s cache is kept', !k2.includes('physics-practice-1-kelvin-v6') && k2.includes('arithmetic-training-1-drill-v25') && k2.includes('physics-practice-1-kelvin-v6-test'), k2.join(','));
  }
  check('manifest id is /PHYSICS-PRACTICE-1/', JSON.parse(readFileSync(join(ROOT, 'manifest.json'), 'utf8')).id === '/PHYSICS-PRACTICE-1/');
  check('VERSION matches in sw.js and core.js', /const VERSION = 'kelvin-v6'/.test(sw) && /VERSION = 'kelvin-v6'/.test(readFileSync(join(ROOT, 'js/engine/core.js'), 'utf8')));
  await ctx.close();
  srv.kill();
}
await browser.close();
const fails = results.filter(r => !r.ok);
console.log(`\n${results.length - fails.length} of ${results.length} checks passed`);
process.exit(fails.length ? 1 : 0);
