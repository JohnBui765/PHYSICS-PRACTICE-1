/* Checks the "In real life" modules (js/real/rNN.js) against the contract in js/real/rkit.js.
   node tests/validate-real.mjs [rNN …]   (no ids: all of them). Exit code 1 on any error. */
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseWords } from '../js/engine/words.js';
import { REAL_FILES } from '../js/real/index.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ZONES = ['foundations', 'kinematics', 'forces', 'energy', 'thermal', 'gas'];
export async function checkReal(only = []) {
  const errs = [], warns = [];
  const rules = {}, terms = {};
  ZONES.forEach(z => {
    JSON.parse(readFileSync(join(root, 'data', `zone-${z}.json`), 'utf8')).rules.forEach(r => { rules[r.id] = z; });
    parseWords(readFileSync(join(root, 'data', `words-${z}.txt`), 'utf8'), z).terms.forEach(t => { terms[t.id] = t; });
  });
  const ids = only.length ? only : REAL_FILES, seenRule = {};
  for (const id of ids) {
    const f = join(root, 'js', 'real', id + '.js');
    if (!existsSync(f)) { errs.push(`${id}: js/real/${id}.js missing`); continue; }
    let p;
    try { p = (await import(pathToFileURL(f).href)).default; } catch (e) { errs.push(`${id}: does not load: ${e.message}`); continue; }
    const E = m => errs.push(`${id}: ${m}`), W = m => warns.push(`${id}: ${m}`);
    if (p.id !== id) E(`id is '${p.id}'`);
    ['rule', 'zone', 'title', 'vi', 'intro', 'formula', 'para'].forEach(k => { if (!p[k] || typeof p[k] !== 'string') E(`${k} missing`); });
    if (rules[p.rule] !== p.zone) E(`rule '${p.rule}' is not a rule of zone '${p.zone}'`);
    if (seenRule[p.rule]) E(`rule '${p.rule}' already used by ${seenRule[p.rule]}`); seenRule[p.rule] = id;
    const st = p.stages || [];
    if (st.length < 3 || st.length > 6) E(`needs 3 to 6 stages (has ${st.length})`);
    if (st.filter(s => s.law).length !== 1) E('exactly one stage needs law: true');
    st.forEach((s, i) => { ['name', 'vi', 'text'].forEach(k => { if (!s[k]) E(`stage ${i + 1}: ${k} missing`); }); });
    for (const k of ['good', 'bad']) {
      if (!Array.isArray(p[k]) || p[k].length !== 3) E(`${k} needs 3 entries`);
      (p[k] || []).forEach((x, i) => {
        if (!x.h || !x.t) E(`${k} ${i + 1}: h or t missing`);
        if (!x.src || !x.src.title || !/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}\//i.test(x.src.url || '')) E(`${k} ${i + 1}: src needs a title and an https url`);
      });
    }
    const seq = (p.para.match(/\[\[[^\]]+\]\]/g) || []).length, pas = (p.para.match(/\{\{[^}]+\}\}/g) || []).length;
    if (seq < 4) E(`para marks ${seq} sequencers [[…]] (at least 4)`);
    if (pas < 4) E(`para marks ${pas} passive verbs {{…}} (at least 4)`);
    const wc = p.para.replace(/\[\[|\]\]|\{\{|\}\}/g, '').split(/\s+/).length;
    if (wc < 80 || wc > 150) W(`para has ${wc} words (aim 90 to 130)`);
    const ws = p.words || [];
    if (ws.length < 3 || ws.length > 6) E(`needs 3 to 6 words (has ${ws.length})`);
    ws.forEach(w => { if (!terms[w]) E(`word '${w}' not in any words file`); else if (terms[w].real !== id) E(`word '${w}' needs "real: ${id}"`); else if (terms[w].zone !== p.zone) W(`word '${w}' is in ${terms[w].zone}, not ${p.zone}`); });
    let svg = '';
    try { svg = p.svg(); } catch (e) { E('svg() throws: ' + e.message); }
    if (svg) {
      if (!/^<svg[\s>]/.test(svg)) E('svg() must start with <svg');
      if (/<script|on[a-z]+=|javascript:|<image|href="http/i.test(svg)) E('svg() has a script, handler, image or link');
      st.forEach((s, i) => { if (svg.indexOf(`data-stage="${i + 1}"`) < 0) E(`svg has no stage(${i + 1}, …)`); });
      const nums = (svg.match(/class="rnum"/g) || []).length; if (nums !== st.length) E(`svg has ${nums} num() badges for ${st.length} stages`);
      if (svg.indexOf('class="rglow"') < 0) E('svg has no glow() on the law stage');
      if (svg.indexOf('class="rlaw"') < 0) E('svg has no lawTag()');
      const small = [...svg.matchAll(/font-size="([\d.]+)"/g)].map(m => +m[1]).filter(x => x < 9.5);
      if (small.length) E(`text smaller than 9.5 px (${small.join(', ')})`);
      const vb = /viewBox="0 0 360 (\d+)"/.exec(svg); if (!vb || +vb[1] < 380 || +vb[1] > 560) E('viewBox must be 0 0 360 H with H 380 to 560');
    }
  }
  return { errs, warns, n: ids.length };
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const r = await checkReal(process.argv.slice(2));
  r.warns.forEach(w => console.log('warning: ' + w));
  r.errs.forEach(e => console.log('ERROR: ' + e));
  console.log(`real life: ${r.n} checked · ${r.errs.length} errors`);
  process.exit(r.errs.length ? 1 : 0);
}
