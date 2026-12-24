/* Checks every content file in data/ and every demonstration's parts, without a browser.
   node tests/validate.mjs            (all zone files that exist)
   node tests/validate.mjs forces gas (only these zones)
   Exits 1 when anything is wrong. */
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { compile, sameValue, parse } from '../js/engine/expr.js';
import { deal, judge, readTyped, fmt } from '../js/engine/check.js';
import { DEMO_FILES } from '../js/ui/stage.js';
import { ZONE_IDS } from '../js/engine/content.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const want = process.argv.slice(2).length ? process.argv.slice(2) : ZONE_IDS;
const errors = [], warns = [];
const err = m => errors.push(m), warn = m => warns.push(m);
let seed = 7; const random = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };

/* demonstrations: parts */
const parts = {};
for (const id of Object.keys(DEMO_FILES)) {
  const f = join(root, 'js/demos', DEMO_FILES[id] + '.js');
  if (!existsSync(f)) continue;
  try {
    const m = await import(f), d = m.demo;
    if (!d || d.id !== id) { err(`${id}: export const demo with id '${id}' missing`); continue; }
    if (!Array.isArray(d.parts) || !d.parts.length) err(`${id}: no parts`);
    if (typeof d.mount !== 'function') err(`${id}: no mount()`);
    if (!d.name || !d.vi || !d.zone) err(`${id}: name, vi and zone are needed`);
    const seen = new Set();
    (d.parts || []).forEach(p => { if (!p.id || !p.en) err(`${id}: a part needs id and en`); if (seen.has(p.id)) err(`${id}: part ${p.id} twice`); seen.add(p.id); });
    parts[id] = seen;
  } catch (e) { err(`${id}: cannot import (${e.message})`); }
}

const ids = new Map();
const uniq = (kind, id, zone) => { if (!id || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) err(`${zone}: bad ${kind} id '${id}'`); if (ids.has(id)) err(`${zone}: id '${id}' also used in ${ids.get(id)}`); ids.set(id, zone + ' ' + kind); };
const zones = [];
for (const z of want) {
  const f = join(root, 'data', 'zone-' + z + '.json');
  if (!existsSync(f)) { warn(`zone-${z}.json not written yet`); continue; }
  let d; try { d = JSON.parse(readFileSync(f, 'utf8')); } catch (e) { err(`zone-${z}.json: not valid JSON (${e.message})`); continue; }
  if (d.id !== z) err(`zone-${z}.json: id should be '${z}'`);
  ['name', 'vi', 'idea'].forEach(k => { if (!d[k]) err(`${z}: zone ${k} missing`); });
  zones.push(d);
}
const all = { term: {}, formula: {}, rule: {}, lesson: {}, problem: {} };
zones.forEach(d => {
  ['lessons', 'terms', 'formulas', 'rules', 'problems'].forEach(k => { if (!Array.isArray(d[k]) || !d[k].length) err(`${d.id}: ${k} missing or empty`); });
  (d.terms || []).forEach(t => { uniq('term', t.id, d.id); all.term[t.id] = t; });
  (d.formulas || []).forEach(t => { uniq('formula', t.id, d.id); all.formula[t.id] = t; });
  (d.rules || []).forEach(t => { uniq('rule', t.id, d.id); all.rule[t.id] = t; });
  (d.lessons || []).forEach(t => { uniq('lesson', t.id, d.id); all.lesson[t.id] = t; });
  (d.problems || []).forEach(t => { uniq('problem', t.id, d.id); all.problem[t.id] = t; });
});
let nProblems = 0, nRearr = 0, nPictured = 0;
zones.forEach(d => {
  const Z = d.id;
  (d.terms || []).forEach(t => {
    ['en', 'pos', 'ipa', 'def', 'vi', 'viDef'].forEach(k => { if (!t[k]) err(`${Z} term ${t.id}: ${k} missing`); });
    if (t.ipa && !/^\/.+\/$/.test(t.ipa)) err(`${Z} term ${t.id}: ipa should be in slashes`);
    if (t.demo || t.part) {
      if (!parts[t.demo]) err(`${Z} term ${t.id}: demo ${t.demo} not found`);
      else if (!parts[t.demo].has(t.part)) err(`${Z} term ${t.id}: part '${t.part}' is not in ${t.demo}'s parts`);
      else nPictured++;
    }
  });
  (d.formulas || []).forEach(f => {
    ['name', 'vi', 'show', 'lhs', 'rhs', 'vars'].forEach(k => { if (!f[k]) err(`${Z} formula ${f.id}: ${k} missing`); });
    if (!f.vars) return;
    const ranges = {};
    Object.keys(f.vars).forEach(v => {
      const x = f.vars[v];
      ['sym', 'en', 'vi', 'unit', 'range'].forEach(k => { if (x[k] == null) err(`${Z} formula ${f.id} var ${v}: ${k} missing`); });
      if (x.range && !(x.range[0] < x.range[1])) err(`${Z} formula ${f.id} var ${v}: range lo < hi`);
      ranges[v] = x.range || [1, 2];
    });
    let used; try { used = compile(f.rhs).vars; } catch (e) { err(`${Z} formula ${f.id}: rhs does not parse (${e.message})`); return; }
    used.forEach(v => { if (!f.vars[v]) err(`${Z} formula ${f.id}: rhs uses '${v}' with no entry in vars`); });
    if (!f.vars[f.lhs]) err(`${Z} formula ${f.id}: lhs '${f.lhs}' not in vars`);
    /* each rearrangement: pick values for the other vars, compute lhs from rhs, then the solved var must come back */
    Object.keys(f.solve || {}).forEach(target => {
      nRearr++;
      if (!f.vars[target]) { err(`${Z} formula ${f.id}: solve for '${target}' not in vars`); return; }
      let fs, fr; try { fs = compile(f.solve[target]); fr = compile(f.rhs); } catch (e) { err(`${Z} formula ${f.id} solve ${target}: does not parse (${e.message})`); return; }
      if (fs.vars.indexOf(target) > -1) err(`${Z} formula ${f.id} solve ${target}: uses ${target} itself`);
      let ok = 0;
      for (let i = 0; i < 40 && ok < 8; i++) {
        const v = {};
        Object.keys(ranges).forEach(k => { v[k] = ranges[k][0] + (ranges[k][1] - ranges[k][0]) * random(); });
        v[f.lhs] = fr(v);
        if (!isFinite(v[f.lhs])) continue;
        const back = fs(v);
        if (!isFinite(back)) continue;
        ok++;
        if (Math.abs(back - v[target]) > 1e-6 * Math.max(1, Math.abs(v[target]))) { err(`${Z} formula ${f.id}: solve for ${target} = ${f.solve[target]} does not give back ${target} (${fmt(back)} vs ${fmt(v[target])})`); break; }
      }
      if (!ok) err(`${Z} formula ${f.id} solve ${target}: never finite inside the ranges`);
    });
  });
  (d.rules || []).forEach(r => {
    ['name', 'vi', 'statement', 'viStatement', 'when'].forEach(k => { if (!r[k]) err(`${Z} rule ${r.id}: ${k} missing`); });
    const tf = r.tf || [];
    if (tf.length < 6) err(`${Z} rule ${r.id}: needs at least 6 true/false statements (has ${tf.length})`);
    const nt = tf.filter(x => x.a === true).length, nf = tf.filter(x => x.a === false).length;
    if (nt < 2 || nf < 2) err(`${Z} rule ${r.id}: needs at least 2 true and 2 false statements`);
    tf.forEach((x, i) => { if (!x.s || typeof x.a !== 'boolean' || !x.why) err(`${Z} rule ${r.id} tf ${i}: s, a (true/false) and why are needed`); });
  });
  (d.lessons || []).forEach(l => {
    ['name', 'vi', 'demo', 'idea'].forEach(k => { if (!l[k]) err(`${Z} lesson ${l.id}: ${k} missing`); });
    if (!Array.isArray(l.points) || l.points.length < 2) err(`${Z} lesson ${l.id}: points (2–4) missing`);
    if (l.demo && !DEMO_FILES[l.demo]) err(`${Z} lesson ${l.id}: no demonstration ${l.demo}`);
    else if (l.demo && !parts[l.demo]) warn(`${Z} lesson ${l.id}: demonstration ${l.demo} not written yet`);
    (l.terms || []).forEach(x => { if (!all.term[x]) err(`${Z} lesson ${l.id}: term '${x}' does not exist`); });
    (l.formulas || []).forEach(x => { if (!all.formula[x]) err(`${Z} lesson ${l.id}: formula '${x}' does not exist`); });
    (l.rules || []).forEach(x => { if (!all.rule[x]) err(`${Z} lesson ${l.id}: rule '${x}' does not exist`); });
  });
  (d.problems || []).forEach(p => {
    nProblems++;
    ['lesson', 'text', 'answer', 'unit', 'solution'].forEach(k => { if (p[k] == null) err(`${Z} problem ${p.id}: ${k} missing`); });
    if (p.lesson && !all.lesson[p.lesson]) err(`${Z} problem ${p.id}: lesson '${p.lesson}' does not exist`);
    const holes = (String(p.text) + ' ' + String(p.solution)).match(/\{(\w+)\}/g) || [];
    holes.forEach(h => { const k = h.slice(1, -1); if (k !== 'ans' && !(p.vars && k in p.vars) && !(p.given && k in p.given)) err(`${Z} problem ${p.id}: {${k}} is not in vars or given`); });
    if (p.sf && !/significant figure/.test(p.text)) warn(`${Z} problem ${p.id}: sf is set but the text doesn't say how many significant figures`);
    for (let i = 0; i < 60; i++) {
      let q; try { q = deal(p, random); } catch (e) { err(`${Z} problem ${p.id}: cannot deal (${e.message})`); break; }
      if (!isFinite(q.answer)) { err(`${Z} problem ${p.id}: answer not finite for ${JSON.stringify(q.values)}`); break; }
      if (/\{\w+\}/.test(q.text)) { err(`${Z} problem ${p.id}: unfilled {…} in text`); break; }
      /* the shown answer must itself be judged right */
      const shown = Number(q.ansText.replace(/[\u2009 ]/g, '').replace('−', '-').replace(/×10(.*)$/, ''));
      if (/×/.test(q.ansText)) continue;
      if (!judge(shown, q.answer, { sf: q.sf, tol: q.tol, mantissa: q.ansText.replace('−', '-').replace(/[\u2009 ]/g, '') }).ok) { err(`${Z} problem ${p.id}: the rounded answer ${q.ansText} is judged wrong`); break; }
    }
  });
});
console.log(`zones ${zones.length} · lessons ${Object.keys(all.lesson).length} · terms ${Object.keys(all.term).length} (${nPictured} with a picture) · formulas ${Object.keys(all.formula).length} (${nRearr} rearrangements) · rules ${Object.keys(all.rule).length} · problems ${nProblems} · demos ${Object.keys(parts).length}`);
warns.forEach(w => console.log('warning: ' + w));
errors.forEach(e => console.log('ERROR: ' + e));
console.log(errors.length ? `${errors.length} errors` : 'no errors');
process.exit(errors.length ? 1 : 0);
