# Kelvin's content files (data/zone-*.json)

One file per zone of the skills map: `zone-foundations.json`, `zone-kinematics.json`, `zone-forces.json`,
`zone-energy.json`, `zone-thermal.json`, `zone-gas.json`, `zone-electric.json`, `zone-circuits.json`, `zone-magnetism.json`. Ids are saved with the person's progress:
**never rename an id once released**. Ids are lower case with hyphens and unique across ALL files.

Level: the Vietnamese general-education programme (GDPT 2018), Vật lí 10–12, taught in English with the
Vietnamese term beside every key word. British English. Vietnamese at native level, in the wording of the
2018 textbooks (e.g. độ dịch chuyển, gia tốc, hợp lực, nội năng, nhiệt dung riêng). SI units throughout.
g = 9.8 m/s² unless a problem says otherwise. First law of thermodynamics in the Vietnamese form
ΔU = Q + A (Q > 0 heat received, A > 0 work done ON the gas).

```json
{
  "id": "forces", "name": "Forces", "vi": "Lực và chuyển động", "tint": 2,
  "idea": "One sentence on what this zone is about.",
  "lessons": [ … ], "terms": [ … ], "formulas": [ … ], "rules": [ … ], "problems": [ … ]
}
```
`tint` is the zone's pastel: foundations 0, kinematics 1, forces 2, energy 3, thermal 4, gas 5 (sky), electric 6 (periwinkle), circuits 7 (peach),
magnetism 8 (aqua-mint), home 9 (soft green-grey). Electricity uses the script ℰ for emf (so it is never confused with the field E).

## lessons (about 5 per zone)
```json
{ "id": "newton-2", "name": "Newton's second law", "vi": "Định luật II Newton",
  "demo": "d08", "setup": { "F": 12, "m": 2 },
  "idea": "One or two plain sentences: the big idea.",
  "points": ["How-to point 1", "How-to point 2", "How-to point 3"],
  "try": "One thing to do with the picture, e.g. 'Double the mass and watch the acceleration arrow.'",
  "terms": ["resultant-force", "acceleration"], "formulas": ["newton-2"], "rules": ["newton-2-law"] }
```
`setup` is passed to the demonstration's `mount` as `st.setup` (only keys the demo reads).

## terms: now in data/words-<zone>.txt (since kelvin-v2)
The words are no longer in the JSON files. Each zone's word list is `data/words-<zone>.txt`; its format is the header comment
of `js/engine/words.js`. The fields below are what each entry becomes inside the app.

## terms (release 1's form)
```json
{ "id": "normal-force", "en": "normal force", "pos": "n", "ipa": "/ˈnɔːml fɔːs/",
  "def": "The push of a surface on an object, at right angles to the surface.",
  "vi": "phản lực", "viDef": "Lực do mặt tiếp xúc tác dụng lên vật, vuông góc với mặt tiếp xúc.",
  "symbol": "N", "unit": "N",
  "demo": "d08", "part": "normal" }
```
- `ipa`: British (Received Pronunciation), with slashes. `pos`: n, v, adj, n phr…
- `demo` + `part`: where the term can be SEEN (the part id must exist in that demo's `parts`). Terms with a
  demo/part feed Find it and Name it. A term with no picture leaves both out (it still appears in the glossary
  and in Name it as a wrong choice).
- `symbol` and `unit` only when the term is a quantity.

## formulas (5–8 per zone)
```json
{ "id": "newton-2", "name": "Newton's second law", "vi": "Định luật II Newton",
  "say": "a equals the resultant force divided by m", "sayUS": "(only where Americans say it differently)",
  "show": "a = ΣF ÷ m", "lhs": "a", "rhs": "F/m",
  "vars": {
    "a": { "sym": "a", "en": "acceleration", "vi": "gia tốc", "unit": "m/s²", "range": [0.1, 20] },
    "F": { "sym": "ΣF", "en": "resultant force", "vi": "hợp lực", "unit": "N", "range": [1, 100] },
    "m": { "sym": "m", "en": "mass", "vi": "khối lượng", "unit": "kg", "range": [0.1, 50] } },
  "solve": { "F": "m*a", "m": "F/a" },
  "demo": "d08", "parts": ["accel", "resultant", "cart"] }
```
- `lhs` is ONE variable; `rhs` an expression in the other variables (syntax below).
- `solve`: the formula rearranged for other variables (each is checked automatically: substituting must give
  back the same relation). These feed Rebuild (formula tiles). Give every rearrangement that a student
  should be able to do; skip ones that need logarithms or quadratics.
- `range`: realistic SI values, used to test rearrangements numerically (lo < hi, both positive unless the
  quantity can be negative).
- `show`: how the formula is printed (Unicode: × ÷ ² ³ √ Δ ρ λ θ μ Σ ½ …).

## rules (2–4 per zone: the laws and principles)
```json
{ "id": "newton-2-law", "name": "Newton's second law", "vi": "Định luật II Newton",
  "statement": "The acceleration of an object is in the direction of the resultant force, proportional to it and inversely proportional to the mass.",
  "viStatement": "Gia tốc của vật cùng hướng với hợp lực, có độ lớn tỉ lệ thuận với độ lớn hợp lực và tỉ lệ nghịch với khối lượng của vật.",
  "when": "When it holds, in one sentence.",
  "traps": ["A common mistake", "Another"],
  "tf": [ { "s": "A statement to judge.", "a": true, "why": "One line: why." }, … at least 6, mixed true and false ] }
```
True/false practice deals 4 statements from one rule (like part 2 of the national exam), so each rule needs
at least 6 statements, at least 2 true and 2 false. False statements should be real misconceptions.

## problems (Compute; 8–12 per zone)
```json
{ "id": "cart-accel", "lesson": "newton-2",
  "text": "A trolley of mass {m} kg is pulled with a resultant force of {F} N. Find its acceleration.",
  "vars": { "m": [1, 8, 0.5], "F": [4, 40, 2] },
  "given": { "W": "m*9.8" },
  "answer": "F/m", "unit": "m/s²", "sf": 2,
  "solution": "a = ΣF ÷ m = {F} ÷ {m} = {ans} m/s²" }
```
- `vars`: `[lo, hi, step]` (dealt with a seed) or `{ "pick": [..] }`. Choose ranges that never give
  impossible or silly situations (negative times, speeds faster than light, ice above 0 °C…).
- `given`: optional values worked out from vars (usable in text and solution).
- `answer`: expression for the answer in the SI unit `unit`. `sf`: significant figures asked for (the text
  should then say e.g. "to 2 significant figures"); without `sf` any answer within 1% is right.
- `solution`: one line, `{name}` fills values, `{ans}` the rounded answer.

## Expressions (answer, rhs, solve, given)
Plain ASCII: `+ - * / ^`, brackets, numbers (`3e8`), variable names `[A-Za-z_][A-Za-z0-9_]*`, `pi`,
functions `sqrt abs ln log exp sin cos tan asin acos atan`. **Trigonometry is in degrees.**
`2*g*h`, `sqrt(2*g*h)`, `m*c*(T2-T1)`, `v0*sin(a)`. Implicit products (`2g`) work but write `*`.
