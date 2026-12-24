/* The word lists: data/words-<zone>.txt, in Drill's plain text format so they can be edited by hand.
   No DOM. Every field is shown through esc() only.

   # 3. Forces · Lực và chuyển động            a section (one per file)
   ## Key terms                                 a group: Key terms, Verbs, Describing words, Problem phrases
   word|class|Vietnamese|English definition|IPA (British, no slashes)      one entry, as in Drill's SAT list
     id: normal-force        optional; saved with progress, so never change it once released (default: from the word)
     vi: Vietnamese definition
     ex: An example sentence that uses the word.
     family: normal (adjective) · normally (adverb)
     us: American IPA, only where it differs
     sym: N        unit: N        (for a quantity)
     pic: d07.normal          the demonstration and part where the word can be seen (word tours, Find it, Name it)
     means: v₀ = 0            (problem phrases) what the phrase tells you to write down
     note: a usage note (UK/US, a trap)
     also: other accepted spellings for Spell it, comma separated

   data/say-units.txt and data/say-mistakes.txt hold How to say it (format at the top of each file). */

export const CLASS = { n: 'noun', v: 'verb', adj: 'adjective', adv: 'adverb', prep: 'preposition', abbr: 'abbreviation', prefix: 'prefix',
  phr: 'phrase', 'n phr': 'noun phrase', 'v phr': 'verb phrase', 'adj phr': 'adjective phrase', 'adv phr': 'adverb phrase', 'prep phr': 'prepositional phrase' };
export const GROUPS = ['Key terms', 'Verbs', 'Describing words', 'Problem phrases', 'In real life'];
/* the groups of release 2 come first in the numbering, so their numbers (1 to 337) never move */
const FIRST = GROUPS.slice(0, 4);
/* the short class the person's own vocabulary lists use: n, v, adj, adv, phr, phr v
   (a compound noun such as "kinetic energy" is a noun; "a smooth surface" is a phrase; verb + particle is a phrasal verb) */
const PARTICLE = /^\S+ (on|in|out|up|down|off|away|back|over|through|forward)$/;
export function short(t) {
  const c = t.pos;
  if (c === 'n phr') return /^(a|an|the) /i.test(t.en) ? 'phr' : 'n';
  if (c === 'v phr') return PARTICLE.test(t.en) ? 'phr v' : 'phr';
  if (/ phr$/.test(c)) return 'phr';
  return c;
}
/* the definition as it reads after the colon in a list line: lower-case start, no full stop ("SI" and the like stay) */
export const listDef = d => String(d).replace(/\.\s*$/, '').replace(/^(\(?)([A-Z])(?=[a-z\s])/, (m, b, c) => b + c.toLowerCase());
/* one running number per word, in the order of the full list (topics, then groups, then the file's order),
   so a word keeps its number in a topic, in search results and on the printed list */
/* Numbers follow the releases, so a released word never changes its number: release 2's words of zones 1–6 (1 to 337),
   release 3's In real life words of zones 1–6 (338 to 425), then each later zone in full, group by group (426 on). */
const OLD = ['foundations', 'kinematics', 'forces', 'energy', 'thermal', 'gas'];
export function number(terms, zones) {
  let n = 0;
  const old = zones.filter(z => OLD.includes(z.id)), later = zones.filter(z => !OLD.includes(z.id));
  old.forEach(z => FIRST.forEach(g => terms.forEach(t => { if (t.zone === z.id && t.group === g) t.n = ++n; })));
  old.forEach(z => terms.forEach(t => { if (t.zone === z.id && t.group === 'In real life') t.n = ++n; }));
  later.forEach(z => GROUPS.forEach(g => terms.forEach(t => { if (t.zone === z.id && t.group === g) t.n = ++n; })));
}
const KEYS = ['id', 'vi', 'ex', 'family', 'us', 'sym', 'unit', 'pic', 'means', 'note', 'also', 'real'];

export const slug = w => String(w).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/* search folds case and Vietnamese accents on both sides: "noi nang" finds "nội năng" (đ is folded by hand) */
export const fold = x => String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');

/* parseWords(text, zoneId) -> { n, name, vi, entries, errors } */
export function parseWords(text, zoneId) {
  const out = { n: 0, name: '', vi: '', entries: [], errors: [] };
  let group = GROUPS[0], cur = null;
  String(text).split('\n').forEach((raw, i) => {
    const line = raw.replace(/\s+$/, '');
    if (!line.trim() || /^\s*\/\//.test(line)) return;
    let m;
    if ((m = /^#\s*(\d+)\.\s*(.+?)(?:\s*·\s*(.+))?$/.exec(line)) && !line.startsWith('##')) { out.n = +m[1]; out.name = m[2]; out.vi = m[3] || ''; return; }
    if ((m = /^##\s*(.+)$/.exec(line))) { group = m[1].trim(); if (GROUPS.indexOf(group) < 0) out.errors.push(`line ${i + 1}: unknown group "${group}"`); return; }
    if ((m = /^\s+([a-z]+):\s*(.*)$/.exec(line))) {
      if (!cur) { out.errors.push(`line ${i + 1}: a field before any entry`); return; }
      if (KEYS.indexOf(m[1]) < 0) { out.errors.push(`line ${i + 1}: unknown field "${m[1]}"`); return; }
      cur[m[1]] = m[2].trim();
      return;
    }
    const f = line.split('|').map(x => x.trim());
    if (f.length !== 5) { out.errors.push(`line ${i + 1}: an entry needs 5 fields word|class|Vietnamese|definition|IPA (has ${f.length})`); cur = null; return; }
    cur = { w: f[0], c: f[1], viTerm: f[2], def: f[3], ipa: f[4], group, line: i + 1 };
    out.entries.push(cur);
  });
  /* as Kelvin's term objects (the shape release 1 used), so lessons, pictures and practice keep working */
  out.terms = out.entries.map(e => {
    const [demo, part] = e.pic ? e.pic.split('.') : [null, null];
    return {
      id: e.id || slug(e.w), en: e.w, pos: e.c, posName: CLASS[e.c] || e.c, cls: '', ipa: '/' + e.ipa + '/', ipaUS: e.us ? '/' + e.us + '/' : '',
      def: e.def, vi: e.viTerm, viDef: e.vi || '', ex: e.ex || '', family: e.family || '', symbol: e.sym || '', unit: e.unit || '',
      demo: demo || null, part: part || null, real: e.real || '', means: e.means || '', note: e.note || '', also: e.also ? e.also.split(',').map(s => s.trim()).filter(Boolean) : [],
      group: e.group, zone: zoneId, line: e.line
    };
  });
  return out;
}

/* How to say it: "## Group" then lines of fields split by |.
   say-units.txt:    ## Units · ## Symbols · ## Numbers      shown|read aloud|IPA (British)|note
   say-mistakes.txt: ## Mistakes   wrong|right|the Vietnamese it comes from|why
                     ## Ways to say it   idea|way of saying it|where you hear it (everyday, formal, exam, UK, US…) */
export function parseSay(text) {
  const groups = {}; let g = null;
  String(text).split('\n').forEach(raw => {
    const line = raw.trim();
    if (!line || line.startsWith('//') || /^#[^#]/.test(line)) return;
    const m = /^##\s*(.+)$/.exec(line);
    if (m) { g = m[1].trim(); groups[g] = groups[g] || []; return; }
    if (g) groups[g].push(line.split('|').map(x => x.trim()));
  });
  return groups;
}
