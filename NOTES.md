# Kelvin — notes

Current release: **kelvin-v7** (`VERSION` in `sw.js` and `js/engine/core.js`; the cache is `physics-practice-1-kelvin-v7`).

## What's in kelvin-v7: electricity at home
Why: the owner asked for household electricity, "build from fundamental standard socket, then elevate the goal post gradually",
UK-style (`physics-app-assessment/household-electricity-assessment.md`, approved with "You have my go").

**Acceptance list**
- [x] Zone 10. Electricity at home · Điện trong gia đình (`home`, tint 9, soft green-grey `#e0e5c4`, OKLCH L ≈ 0.91, C ≈ 0.045):
  7 lessons climbing from one socket to the whole house: the standard socket; connecting a socket safely; switches and the
  wall plate; mains supply and parallel circuits; fuses, breakers and cable sizes; earthing and the RCD; the whole house.
  Depth: UK GCSE Physics (AQA 4.2.3–4.2.4, Edexcel's safety devices) plus City & Guilds 2365 Level 2; BS 7671 terms; Vietnam's
  220 V practice, QCVN 12:2014/BXD and TCVN 7447 beside them. Topics sheet line: "Công nghệ 12 + UK GCSE".
- [x] Six demonstrations: d33 the wall plate from the owner's photos (Front, Behind, Diagram; Safe version), d34 the standard
  socket (socket faces; the eight steps of safe isolation and terminating), d35 earth fault and RCD on a TT earth, d36 breaker
  and cable sizing (I_b ≤ I_n ≤ I_z, heat, trips), d37 the Corner House (first-guess layout) as a single-line diagram with a
  circuit schedule, floor strips and bathroom zones, d38 Spot the fault (d33 as found; its parts are the five faults, so Find it
  and Name it work as a spot-the-fault drill).
- [x] 7 formulas, 6 rules (switch in the line, earthing, RCD, breaker and cable, bathroom zones, safe isolation), 15 problems;
  131 words numbered 651 to 781; In real life r30 RCD, r31 MCB, r32 where an earth fault current goes.
- [x] Saved data unchanged; new ids only.

## Test results (kelvin-v7)
- `node tests/validate.mjs`: no errors (5 warnings: examples that use the abbreviation, e.g. "MCB", not the full word).
- The six new demonstrations drawn in Node with a small DOM stand-in (every part drawn in Learn and in Practice) and their SVG
  rendered to phone-sized pictures.
- `node tests/e2e.mjs` NOT run: this computer has no browser, and Puppeteer was not installed. Its topic-count check now
  expects 10 topics. Not tested on a phone; taps and motion in the new pictures are untested in a browser.

## What's in kelvin-v6: phone layout, calmer colour, pictures that move
Why: the owner found the phone screen messy (`physics-app-assessment/ui-assessment.md`, approved with "Do both at once").

**Acceptance list**
- [x] The sideways topic chip rows in Learn, Words, Practice and Formulas are gone. Each tab has one topic button that opens
  the Topics sheet: a vertical list of the nine topics (Map Learning's Country list), with "N lessons · Vật lí 1x · N mastered"
  and a tick on the current one; Words, Practice and Formulas add All topics. One choice (`S.cfg.scope`) for every tab.
- [x] Learn's lessons sit in one card with hairlines: grey numbers, ✓ when mastered, "new", or a green progress ring.
- [x] Colour: the nine topic tints at equal lightness (OKLCH L ≈ 0.91, C ≈ 0.045) in `ui.js` TINTS and `--z0…--z8`; controls grey
  and ink; no shadows on cards, chips or pictures (sheets keep one).
- [x] Every lesson picture plays by itself while on screen and pauses off screen or when the app is hidden (`stage.js`,
  `kit.js` loop registry, `rest()` for replays). A person's Pause holds. Reduce Motion and Practice: unchanged (wait for Play).
- [x] New motion: d02 ruler (rod slides in, parallax, five readings and ±), d03 vectors (tip to tail, resultant, components),
  d07 slope (tilts until it slips at tan θ = μ; the third-law pair pulses), d25 series/parallel (current dots and meters),
  d26 cell (charge lifted by ℰ, Ir and IR drops; readings plot until the line meets ℰ); strobe trails in d04–d06; d22 charges
  and discharges in a cycle; d08, d17 and d29 show their law by themselves.
- [x] All 29 In real life maps move: arrows flow stage by stage, marks travel along the paths, the law stage pulses
  (SVG SMIL inside each map; still with Reduce Motion, in Practice and in print).
- [x] Lessons, words, rules, formulas and saved progress unchanged (one setup gained `"pair": true`).

## Test results (kelvin-v6)
- `node tests/validate.mjs`: no errors.
- `node tests/e2e.mjs`: 81 of 81 in headless Chrome (new: every lesson picture moves by itself, topic sheet, one topic for
  every tab, In real life motion, Reduce Motion stays still). Not tested on a real phone.


## What's in kelvin-v5: electricity, part 2 (Vật lí 12)
Why: part 2 of the approved electricity plan (`physics-app-assessment/electricity-assessment.md`); the owner said "Start part 2".

**Acceptance list**
- [x] Zone 9. Magnetism and induction · Từ trường (`magnetism`, tint 8, aqua-mint), Kết nối tri thức Vật lí 12 Bài 14–19: 6 lessons.
- [x] Five demonstrations: d28 magnetic fields (bar magnet, straight wire, solenoid, compasses), d29 force on a wire (F = BIl sin θ,
  left-hand rule, the wire swings), d30 magnet and coil (the plan's sample, polished: the winding's sense is drawn and the current
  follows Lenz's law), d31 AC generator with a transformer mode, d32 electromagnetic waves with the spectrum.
- [x] 10 formulas (22 rearrangements), 7 rules, 12 problems; 81 words numbered 570 to 650.
- [x] In real life r26–r29: electromagnetic door lock, fan motor, induction hob, wind turbine; sources checked.
- [x] New practice mode Which way? (field of a wire, seen side on and end on; the N end of a solenoid; force on a wire, two views;
  Lenz's law), all answers from cross products; Daily review brings it back.
- [x] Tests: validate covers the new zone and demos; e2e checks 29 processes and the new mode.

## Test results (kelvin-v5)
- `node tests/validate.mjs`: no errors (9 zones, 53 lessons, 650 words, 76 formulas, 37 rules, 106 problems, 32 demos, 29 processes).
- `node tests/e2e.mjs`: 75 of 75 in headless Chrome. Not tested on a real phone.


## What's in kelvin-v4: electricity, part 1 (Vật lí 11)
Why: the owner chose electricity and magnetism as the next topic. Plan: `physics-app-assessment/electricity-assessment.md`, approved with
all picks on 24 December 2026 (three topics, two releases with Vật lí 11 first, In real life included, Which way? and Read the meter).

**Acceptance list**
- [x] Two new zones: 7. Electric field · Điện trường (`electric`, tint 6, periwinkle) and 8. Current and circuits · Dòng điện, mạch
  điện (`circuits`, tint 7, peach), Kết nối tri thức Vật lí 11 Bài 16–26: 12 lessons.
- [x] Nine demonstrations: d19 two charges, d20 field lines, d21 parallel plates (fire a charge; potential and work), d22 charging a
  capacitor, d23 current in a wire, d24 Ohm's law bench, d25 series and parallel, d26 a real cell (with the practical), d27 power and
  energy. `js/demos/ckit.js` draws circuit symbols. New colours in kit.js: C.field, C.I, C.pos, C.neg (charges always with a sign).
- [x] 20 formulas (50 rearrangements), 9 rules, 24 problems.
- [x] 144 words (numbered 426 to 569: later zones are numbered in full after release 3's 425, so no old number moves);
  electricity units and symbols in How to say it (C, A, V, V/m, Ω, F, μF, kWh, ℰ, ε…).
- [x] In real life r20–r25: laser printer, spray painting, camera flash, dimmer, motorbike starter, kettle and fuse; sources checked.
- [x] New practice mode Read the meter (7 lab dials: read the needle, or find the smallest division); Daily review brings it back.
- [x] Tests: validate covers the new zones and demos; e2e checks 25 processes and the new mode.

## Test results (kelvin-v4)
- `node tests/validate.mjs`: no errors (8 zones, 47 lessons, 569 words, 66 formulas, 30 rules, 94 problems, 27 demos, 25 processes).
- `node tests/e2e.mjs`: 73 of 73 in headless Chrome. Not tested on a real phone.


## What's in kelvin-v3: In real life
Why: the owner asked for an everyday application of each law, drawn like an IELTS Writing Task 1 process map, with the law's stage
highlighted and the risks and benefits when engineers use it well. Plan: `physics-app-assessment/everyday-laws-proposal.md`, approved
with all picks on 24 December 2026 (19 processes as listed, a section in the Formulas tab, one model paragraph each, all at once).

**Acceptance list**
- [x] 19 processes, one per law (all rules but "Units and the SI" and "Writing a measured result"), each a module `js/real/rNN.js`
  following the contract at the top of `js/real/rkit.js`; `js/real/index.js` lists them.
- [x] Each page: law chip (opens the rule), intro, process map (numbered stages; the law's stage glows yellow with its formula),
  Play the stages, tap a stage in the picture or the list, the stages in the passive voice, three benefits and three risks with
  sources, a model IELTS Task 1 paragraph (sequencers and passive verbs marked), the process's words in the list format, practice.
- [x] Every risk and benefit has a source that was opened and read; notes per process (kept with the build, not in the app).
- [x] The Formulas tab has a third segment, In real life; every rule card and lesson rule card has an "In real life" button.
- [x] Three practice modes: Put the stages in order (a cycle may start at any stage), Where does the law apply?, Fill the paragraph
  (passive verbs). Daily review brings them back once tried.
- [x] 88 new words in a fifth group per topic, In real life (`real: rNN`), numbered after the first 337 so old numbers stay.
- [x] Tests: `tests/validate-real.mjs` (the contract, sources, marks, words, SVG: stages, badges, glow, no text under 9.5 px),
  called by `validate.mjs`; `e2e.mjs` opens all 19 pages at 320 px, Play and tap, the Formulas list, a rule link, the three modes.

## Test results (kelvin-v3)
- `node tests/validate.mjs`: no errors (425 words; 19 processes).
- `node tests/e2e.mjs`: 71 of 71 in headless Chrome. Not tested on a real phone.


## What's in kelvin-v2: the Words section
Why: the owner asked to focus on vocabulary, learning from Drill's SAT vocabulary. Plan: `physics-app-assessment/vocabulary-assessment.md`,
approved with all picks on 24 December 2026 (a fifth Words tab, the list drafted by Claude for the owner to correct, British IPA first,
a speaker on each word now).

**Acceptance list**
- [x] Words tab (fifth tab): Word list and How to say it, topic chips, Print.
- [x] The words live in `data/words-<zone>.txt`, in Drill's plain text format (`word|class|Vietnamese|definition|IPA`) with indented
      fields (`id`, `vi`, `ex`, `family`, `us`, `sym`, `unit`, `pic`, `means`, `note`, `also`). Release 1's 117 terms moved there with their
      ids and picture parts unchanged, so saved progress keeps working. Zone JSON files no longer hold terms.
- [x] 337 entries in four groups per topic: Key terms 172, Verbs 63, Describing words 42, Problem phrases 60; every entry with class
      in full, British IPA (American where it differs), English definition, Vietnamese term and definition, an example sentence.
      Problem phrases say what to write down (`starts from rest` → v₀ = 0).
- [x] The list matches the owner's vocabulary-list picture: `N. word (class) /IPA/: definition | Vietnamese`, one plain line
  per word, numbers running on (fixed per word: `number()` in `words.js`), short classes n, v, adj, phr, phr v (`short()`),
  definitions lower-case with no full stop (`listDef()`); the rest is on the word card. The printed word list uses the same line.
- [x] Search folds case and Vietnamese accents ("noi nang" finds "nội năng"); words that start with the search come first; at most 50.
- [x] The word card: word (class) /IPA/: definition | Vietnamese: definition, example, family, notes, symbol and unit, formulas, speaker.
- [x] Word tours: 234 words have a part on a picture; a word opens its picture at its step (the part pings), with Back and Next
      through the picture's words. New picture parts were added in 16 of the 18 demonstrations; none was removed or renamed.
- [x] How to say it: all 46 formulas read aloud (with US readings where they differ), 33 units, 24 symbols, 15 numbers,
      38 ways to say it and 32 mistakes traced to Vietnamese (✗, ✓, the Vietnamese it comes from, why).
- [x] Speaker buttons use Drill's voice ranking (Premium, Enhanced, Standard; British first; online voices skipped offline).
- [x] Practice: Meaning, Spell it, Listen (shown only where the device can speak), Decode the problem; Daily review and
      lesson practice take words too. Find it and Name it keep to key terms on pictures.
- [x] Tests: `validate.mjs` checks the word files (format, classes, IPA, vi, ex, means, ids, picture parts, group sizes) and
      the say files; `e2e.mjs` 58 checks, including search, every tour step, the speaker, every word mode right and wrong.


## What was in kelvin-v1: release 1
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

## Test results (kelvin-v2)
- `node tests/validate.mjs`: no errors (337 words, 234 with a picture; 46 formulas, 106 rearrangements).
- `node tests/e2e.mjs`: 58 of 58 in headless Chrome. Two test fixes: tile text with a subscript (ΔA_dc) is matched as shown, and a
  wrong formula answer taps an operator tile, which can never be right on its own.
- Not tested on a real iPhone or Android phone.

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
