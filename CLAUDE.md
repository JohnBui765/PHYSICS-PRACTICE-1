# Kelvin — notes for Claude Code

Kelvin teaches core physics of the Vietnamese programme (GDPT 2018, Vật lí 10–12) in English with Vietnamese terms.
It is a PWA served by GitHub Pages from this repository's root: plain HTML, CSS and ES modules, no build step.
It takes Drill's engine (Arithmetic-Training-1: storage, offline cache, update bar, spaced review, keypad) and
Map Learning's look (MAP-LEARNING: warm paper, Atlat pastels, frosted cards, chips, Be Vietnam Pro, Ping/Glow highlights).

## Files
- `index.html` — the markup of every screen (Learn, Lesson, Words, Tour, Practice, Session, Formulas, Progress); loads `css/app.css`, `js/main.js`
- `css/app.css` — all the styles, including the print styles for A4 sheets
- `js/main.js` — start-up: core, `Store.open()`, state, every screen's `init()`, content, service worker, update bar, test hooks (`window.__kelvin`)
- `js/engine/` — no DOM: `core.js` (VERSION, seeded random numbers, dates, `Store`, state `S`), `srs.js` (Drill's boxes),
  `expr.js` (the only expression parser; trigonometry in degrees), `check.js` (number formatting, keypad reading,
  judging with tolerance and significant figures, dealing Compute problems), `content.js` (loads `data/zone-*.json`),
  `mastery.js` (item keys, progress per lesson), `words.js` (reads the word lists and How to say it)
- `js/ui/` — `ui.js` (screens, sheet, toast, haptics, term card, `esc`, `mx`), `stage.js` (mounts a demonstration,
  parts, highlights), `learn.js`, `practice.js`, `reference.js` (Formulas tab and printed sheets), `progress.js`,
  `wordlist.js` (Words tab, search, word tours, How to say it), `speech.js` (Drill's voice ranking, the speakers)
- `js/real/` — In real life: `rkit.js` (its header is the contract), `index.js` (the list), `r01`–`r19` (one everyday process per law)
- `js/demos/ckit.js` — circuit symbols (cell, resistor, rheostat, lamp, switch, meters, current arrows) for d22–d27
- `js/demos/` — `kit.js` (colours, SVG helpers, controls, loop: its header is the contract for a demonstration) and
  `d01-zoom.js` … `d38-faults.js` (d33–d38: electricity at home), loaded when first needed (`DEMO_FILES` in `stage.js`)
- `data/zone-*.json` — the ten zones' lessons, formulas, rules and problems. Schema: `CONTENT.md`
- `data/words-*.txt` — the ten word lists, in Drill's text format (header of `js/engine/words.js`); `data/say-units.txt`,
  `data/say-mistakes.txt` — How to say it
- `fonts/` — Be Vietnam Pro (Latin and Vietnamese subsets, 400/600/700) and its OFL licence
- `sw.js` — the offline cache; `manifest.json`, `icon-*.png`, `apple-touch-icon.png`
- `tests/` — `validate.mjs` (content and parts, Node only), `e2e.mjs` (headless Chrome), `demo-lab.html` (one demo alone)

## Rules
1. No frameworks, build steps, CDNs or requests to other sites. Fonts are self-hosted (`fonts/`).
2. Never use `eval`, `new Function`, or `innerHTML` with data or user text unless it went through `esc()` (or `mx()` for formulas).
   `expr.js` is the only way text becomes maths.
3. The look follows Map Learning: paper `#fffdf8`, ink `#1f2b33`, Atlat pastels for zones and fills, frosted cards,
   44-px targets, a layout that works at 320 px, light theme only, Reduce Motion and Reduce Transparency respected.
   Since kelvin-v6: controls are grey and ink only; topic colour (the equal-lightness tints in ui.js TINTS) appears only on
   the topic badge, a small dot and inside the pictures. Topics are picked from the Topics sheet (ui.js topicButton), never a
   sideways chip row. Every picture plays by itself on screen (stage.js) and replays with kit.js rest(); In real life maps
   animate with SVG inside rkit.js frame(), hidden under Reduce Motion.
   The physics colour key (kit.js `C`) has one meaning per colour: blue position/displacement/volume, green velocity,
   orange acceleration, purple force, pink-red heat, teal work/energy, brown matter, slate axes; yellow is for highlights only.
   Every arrow and curve carries its symbol, so colour is never the only clue.
4. Practice numbers go in on the app's own keypad; the phone keyboard opens only for search and for Name it with
   "type the term" switched on.
5. Never lose user data. Saved keys are `phys.*` in IndexedDB `physics-practice-1` (store `kv`). Item keys
   (`term:id`, `formula:id:var`, `rule:id`, `problem:id`) and zone and lesson ids are saved: never rename them.
6. All the owner's PWAs share johnbui765.github.io. The manifest `id` stays `/PHYSICS-PRACTICE-1/`. Cache names start
   with `physics-practice-1-`; the service worker deletes only caches with that prefix and looks only in its own cache.
   Change `VERSION` in `sw.js` and `js/engine/core.js` for every release and list every file in `SHELL`.
7. UI and lesson text in British English; Vietnamese in the 2018 textbooks' wording; IPA in British RP.
8. All randomness goes through the seeded RNG (`?seed=N`).
9. Physics: SI units, g = 9.8 m/s², first law in the Vietnamese form ΔU = A + Q. A demonstration's numbers come from the
   same formulas as the content; in Practice a picture is still and complete.

## Working
- Do only the phase you are asked for. Before finishing: `node tests/validate.mjs` (no errors), serve the folder and run
  `node tests/e2e.mjs http://localhost:8000/` (needs `npm i puppeteer` once), tick the acceptance list in `NOTES.md`, bump `VERSION`.
- The owner never commits through Claude: deliver a zip of the changed files plus an assessment.

## Commands
- Serve: `python3 -m http.server 8000`, then open http://localhost:8000/
- One demonstration: http://localhost:8000/tests/demo-lab.html?id=d14&mode=practice&hl=melting
