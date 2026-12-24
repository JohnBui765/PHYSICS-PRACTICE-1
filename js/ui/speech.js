/* Speech: a word or a formula read aloud with the best English voice on the device, British first.
   The voice ranking is Drill's (js/ui/voice.js in Arithmetic-Training-1): the browser's own voices (Web Speech API),
   so nothing is fetched by Kelvin. Quality is often only in the voice's id (compact vs enhanced), so voices are ranked
   Premium, Enhanced, then Standard, British first among the natural ones; novelty voices are left out. A voice that
   needs internet is skipped offline, and if it fails the reading is tried once with a voice on the device. */
export const SPEECH = typeof speechSynthesis !== 'undefined' && typeof SpeechSynthesisUtterance === 'function';
const VC_NOVELTY = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;
const VC_RANK = { premium: 3, enhanced: 2, standard: 1, novelty: 0 };
const VC_LABEL = { premium: 'Premium', enhanced: 'Enhanced', standard: 'Standard', novelty: 'Novelty' };
const VC_ACCENT = { GB: 'British', US: 'American', AU: 'Australian', IE: 'Irish', ZA: 'South African', IN: 'Indian', NZ: 'New Zealand', CA: 'Canadian', SG: 'Singaporean' };
export const vcId = v => v.voiceURI || v.name;
const vcOnline = v => v.localService === false;
function vcQuality(v) {
  const uri = String(v.voiceURI || '').toLowerCase(), name = String(v.name || ''), both = uri + ' ' + name.toLowerCase();
  if (uri.indexOf('eloquence') > -1 || VC_NOVELTY.test(name)) return 'novelty';
  if (/ttsbundle\..*-premium/.test(uri)) return 'enhanced';            /* an older iOS name for Enhanced */
  if (/\bpremium\b|\.premium\.|neural|\(natural\)|\bnatural\b/.test(both)) return 'premium';
  if (/enhanced|siri/.test(both) || /^google /i.test(name)) return 'enhanced';   /* Chrome's Google voices: online, smoother than the built-in ones */
  return 'standard';
}
/* "Microsoft Sonia Online (Natural) - English (United Kingdom)" → "Microsoft Sonia Online"; "Daniel (Enhanced)" → "Daniel" */
const vcName = v => String(v.name || '').replace(/\s+-\s+English.*$/i, '').replace(/\s*\(.*?\)\s*/g, ' ').replace(/\s+/g, ' ').trim() || 'Voice';
function vcAccent(v) {
  const r = (String(v.lang || '').split(/[-_]/)[1] || '').toUpperCase();
  return VC_ACCENT[r] || (r ? 'English (' + r + ')' : 'English');
}
const vcDesc = v => VC_LABEL[vcQuality(v)] + ' · ' + vcAccent(v) + (vcOnline(v) ? ' · needs internet' : '');
function vcScore(v) {
  const q = VC_RANK[vcQuality(v)], lang = v.lang || '', gb = /^en[-_]GB/i.test(lang) ? 50 : 0;
  return (q >= 2 ? 200 + gb + q * 10 : q * 100 + gb) + (/^en[-_]US/i.test(lang) ? 5 : 0) + (vcOnline(v) ? 0 : 3);
}
/* the English voices, best first, without novelty voices or repeats */
function vcList() {
  const seen = {};
  return (SPEECH ? speechSynthesis.getVoices() || [] : [])
    .filter(v => /^en([-_]|$)/i.test(v.lang || '') && vcQuality(v) !== 'novelty' && !seen[vcId(v)] && (seen[vcId(v)] = 1))
    .map((v, i) => ({ v, i })).sort((a, b) => vcScore(b.v) - vcScore(a.v) || a.i - b.i).map(x => x.v);
}
/* the voice to use: the one chosen on the Voice screen, else the best;
   local only = leave out voices that need internet (offline, or after one of them failed) */
export const vcUsable = localOnly => vcList().filter(v => !vcOnline(v) || !(localOnly || navigator.onLine === false));
export function bestVoice(localOnly) { return vcUsable(localOnly)[0] || null; }

export const voiceName = () => { const v = bestVoice(); return v ? vcName(v) + ' · ' + vcDesc(v) : ''; };
export let spoken = 0;   /* for the tests */
let current = null;
/* say(text, rate): stops anything being read, then reads text. US = true picks an American voice when there is one */
export function say(text, o = {}) {
  if (!SPEECH || !text) return false;
  const busy = speechSynthesis.speaking || speechSynthesis.pending;
  speechSynthesis.cancel();
  const go = localOnly => {
    const list = vcUsable(localOnly);
    const v = (o.us && list.find(x => /^en[-_]US/i.test(x.lang))) || list[0] || null;
    const u = new SpeechSynthesisUtterance(text);
    if (v) u.voice = v;
    u.lang = v ? v.lang : (o.us ? 'en-US' : 'en-GB');
    u.rate = o.rate || 0.9;
    u.onerror = e => { if (!localOnly && v && vcOnline(v) && !/interrupted|canceled/.test(e && e.error || '')) go(true); };
    current = u; spoken++;
    /* iOS drops speech queued in the same moment as cancel(), so then it waits a moment */
    if (busy) setTimeout(() => { if (current === u) speechSynthesis.speak(u); }, 60); else speechSynthesis.speak(u);
  };
  go(navigator.onLine === false);
  return true;
}
/* voices arrive late in some browsers: ask once so the list is ready by the first tap */
export function init() { if (SPEECH) { try { speechSynthesis.getVoices(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', () => {}); } catch (e) { /* none */ } } }
