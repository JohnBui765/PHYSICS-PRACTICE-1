/* Kelvin — offline shell.
   All of the owner's apps share one site (johnbui765.github.io), so they share the browser's cache storage.
   This worker only opens, reads and deletes caches whose names start with PREFIX, and looks files up in its
   own cache only. Bump VERSION (here and in js/engine/core.js) after any change, and list every file in SHELL.
   A new version installs quietly, then waits: the page shows "A new version of Kelvin is ready" and the new
   worker takes over only when the owner taps Update (the page posts 'skipWaiting'). */
const PREFIX = 'physics-practice-1-';
const VERSION = 'kelvin-v7';
const CACHE = PREFIX + VERSION;
const SHELL = [
  './',
  './index.html',
  './apple-touch-icon.png',
  './css/app.css',
  './data/say-mistakes.txt',
  './data/say-units.txt',
  './data/words-circuits.txt',
  './data/words-electric.txt',
  './data/words-energy.txt',
  './data/words-forces.txt',
  './data/words-foundations.txt',
  './data/words-gas.txt',
  './data/words-kinematics.txt',
  './data/words-magnetism.txt',
  './data/words-home.txt',
  './data/words-thermal.txt',
  './data/zone-circuits.json',
  './data/zone-electric.json',
  './data/zone-energy.json',
  './data/zone-forces.json',
  './data/zone-foundations.json',
  './data/zone-gas.json',
  './data/zone-kinematics.json',
  './data/zone-magnetism.json',
  './data/zone-home.json',
  './data/zone-thermal.json',
  './fonts/be-vietnam-pro-latin-400-normal.woff2',
  './fonts/be-vietnam-pro-latin-600-normal.woff2',
  './fonts/be-vietnam-pro-latin-700-normal.woff2',
  './fonts/be-vietnam-pro-vietnamese-400-normal.woff2',
  './fonts/be-vietnam-pro-vietnamese-600-normal.woff2',
  './fonts/be-vietnam-pro-vietnamese-700-normal.woff2',
  './icon-192.png',
  './icon-512-maskable.png',
  './icon-512.png',
  './js/demos/ckit.js',
  './js/demos/d01-zoom.js',
  './js/demos/d02-ruler.js',
  './js/demos/d03-vectors.js',
  './js/demos/d04-motion.js',
  './js/demos/d05-freefall.js',
  './js/demos/d06-projectile.js',
  './js/demos/d07-slope.js',
  './js/demos/d08-cart.js',
  './js/demos/d09-lift.js',
  './js/demos/d10-track.js',
  './js/demos/d11-work.js',
  './js/demos/d12-pendulum.js',
  './js/demos/d13-particles.js',
  './js/demos/d14-heating.js',
  './js/demos/d15-mixing.js',
  './js/demos/d16-firstlaw.js',
  './js/demos/d17-cylinder.js',
  './js/demos/d18-pressure.js',
  './js/demos/d19-charges.js',
  './js/demos/d20-fieldlines.js',
  './js/demos/d21-plates.js',
  './js/demos/d22-capacitor.js',
  './js/demos/d23-current.js',
  './js/demos/d24-ohm.js',
  './js/demos/d25-series.js',
  './js/demos/d26-cell.js',
  './js/demos/d27-power.js',
  './js/demos/d28-fields.js',
  './js/demos/d29-wireforce.js',
  './js/demos/d30-induction.js',
  './js/demos/d31-generator.js',
  './js/demos/d32-emwave.js',
  './js/demos/d33-wallplate.js',
  './js/demos/d34-socket.js',
  './js/demos/d35-earthfault.js',
  './js/demos/d36-overload.js',
  './js/demos/d37-house.js',
  './js/demos/d38-faults.js',
  './js/demos/kit.js',
  './js/engine/check.js',
  './js/engine/content.js',
  './js/engine/core.js',
  './js/engine/expr.js',
  './js/engine/mastery.js',
  './js/engine/srs.js',
  './js/engine/words.js',
  './js/main.js',
  './js/real/index.js',
  './js/real/r01.js',
  './js/real/r02.js',
  './js/real/r03.js',
  './js/real/r04.js',
  './js/real/r05.js',
  './js/real/r06.js',
  './js/real/r07.js',
  './js/real/r08.js',
  './js/real/r09.js',
  './js/real/r10.js',
  './js/real/r11.js',
  './js/real/r12.js',
  './js/real/r13.js',
  './js/real/r14.js',
  './js/real/r15.js',
  './js/real/r16.js',
  './js/real/r17.js',
  './js/real/r18.js',
  './js/real/r19.js',
  './js/real/r20.js',
  './js/real/r21.js',
  './js/real/r22.js',
  './js/real/r23.js',
  './js/real/r24.js',
  './js/real/r25.js',
  './js/real/r26.js',
  './js/real/r27.js',
  './js/real/r28.js',
  './js/real/r29.js',
  './js/real/r30.js',
  './js/real/r31.js',
  './js/real/r32.js',
  './js/real/rkit.js',
  './js/ui/learn.js',
  './js/ui/practice.js',
  './js/ui/progress.js',
  './js/ui/reallife.js',
  './js/ui/reference.js',
  './js/ui/speech.js',
  './js/ui/stage.js',
  './js/ui/ui.js',
  './js/ui/wordlist.js',
  './manifest.json'
];

self.addEventListener('install', e => {
  /* cache: 'reload' skips the browser's HTTP cache, so a new CACHE never fills with the previous release's files */
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))));
});

self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

/* cache first, from this app's own cache only (caches.match would search every app's caches) */
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url), folder = new URL('./', self.location).pathname;
  if (url.origin !== self.location.origin || !url.pathname.startsWith(folder)) return;
  e.respondWith(caches.open(CACHE).then(cache =>
    cache.match(req, { ignoreSearch: url.pathname === folder || url.pathname.endsWith('/index.html') }).then(hit => hit || fetch(req).then(res => {
      if (res.ok && !url.pathname.includes('/tests/')) cache.put(req, res.clone()).catch(() => {});
      return res;
    }).catch(() => (req.mode === 'navigate' ? cache.match('./index.html') : Response.error())))
  ));
});
