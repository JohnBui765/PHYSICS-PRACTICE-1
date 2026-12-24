# Kelvin — notes

Current release: **kelvin-v1** (`VERSION` in `sw.js` and `js/engine/core.js`; the cache is `physics-practice-1-kelvin-v1`).

## What's in kelvin-v1: release 1
Why: the owner wants a physics app in the spirit of Drill, for the Vietnamese programme taught in English, built around
terminology, formulas and rules, with live graphic demonstrations as the most important part, in Map Learning's look.
Plan: `physics-app-assessment/assessment.md` (version 2), approved with all picks on 24 December 2026.

**Acceptance list**
- [x] New repository layout `PHYSICS-PRACTICE-1`; manifest `id` `/PHYSICS-PRACTICE-1/`, `start_url` and `scope` `./`.
- [x] Cache prefix `physics-practice-1-`; the worker deletes only its own old caches and looks only in its own cache
      (tested: Drill's `arithmetic-training-1-drill-v25` cache is kept). IndexedDB `physics-practice-1`, keys `phys.*`.
      Drill's `drill-v…` clean-up rule is not copied.
- [x] Drill's engine: `Store` (IndexedDB, persist, unsaved-write notes, localStorage fallback), seeded RNG (`?seed=N`),
      spaced review boxes, the update bar ("A new version of Kelvin is ready", Later, Update).
- [x] Map Learning's look: paper, ink, Atlat pastels (six zone tints), frosted cards, region-style chips, tab bar,
      Ping / Glow highlights and green/red flashes, Be Vietnam Pro self-hosted with Vietnamese subsets.
- [x] Physics colour key with one meaning per colour; every arrow and curve labelled with its symbol.
- [x] 18 demonstrations (`js/demos/d01`–`d18`), each with parts, Learn controls, Play/Pause, and a still complete frame for Practice.
- [x] Six zones, 35 lessons, 117 terms (81 on a picture) with English, IPA, Vietnamese and both definitions,
      46 formulas with 106 rearrangements, 21 rules with 6+ true/false statements each, 70 Compute problem templates.
- [x] Learn: zone chips, lesson list with mastery meter, lesson page with the picture, Try it, idea, points, terms,
      formulas and rules; tapping a part or a term opens its card; Labels on/off.
- [x] Practice: Daily review, Find it, Name it (word buttons; typing as a setting), Rebuild a picture (against the clock,
      personal best), Rebuild a formula (tiles, checked numerically so every correct form passes), True or false
      (4 statements, the exam's 0.1 / 0.25 / 0.5 / 1 scale), Compute (keypad with ×10ⁿ, ±, decimal point or comma;
      tolerance and significant figures; worked solution), Sprint (60 s, best kept); practise one lesson.
- [x] Formulas tab: formulas with symbols, Vietnamese names and SI units; searchable glossary; rules; printed A4 sheets
      (formula sheet, glossary, rules, 12 seeded problems with answers on the last page).
- [x] Progress: concept map filling with zone colour, mastered names printed; settings; backup export (share sheet or
      download) and import.
- [x] Tests: `tests/validate.mjs` (content, parts, rearrangements, problems dealt 60 times each), `tests/e2e.mjs`
      (42 checks in headless Chrome, incl. offline and update), `tests/demo-lab.html`.

## Test results (kelvin-v1)
- `node tests/validate.mjs`: no errors.
- `node tests/e2e.mjs`: 42 of 42 checks passed (headless Chrome, 390 and 320 px wide).
- Not tested: a real iPhone or iPad (Safari), Windows, printing on paper.

## Open issues
- A physics teacher should review the lesson text, Vietnamese terms and true/false statements before students use it.
- Unit chips (choosing km/h or m/s yourself) are not built: every Compute answer shows its unit.
- Printed sheets use the browser's print (Save as PDF on the iPhone), not Drill's PDF writer, so Vietnamese prints correctly.
- Release 2: momentum, circular motion, oscillations, waves; Listen mode. Release 3: electricity, magnetism, nuclear
  physics; exam mode; private import of past papers.
