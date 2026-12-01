# Evaluator Result: disc-2-2

```yaml
# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed

# Verdict
verdict: iterate
iteration: 1
next_step: generator
```

---

## Phase 1: Mechanical Checks

**Not applicable.** Task `validations: []`. All mechanical checks skipped.

---

## Phase S: Structural Verification

**Verdict: pass**

### Directory existence

```
.frameworks/discovery/templates/
  frameworks/  (confirmed)
  questions/   (confirmed)
  .gitkeep

.frameworks/discovery/templates/frameworks/:
  archetypes.md
  dharma.md
  dunford-positioning.md    ← new
  golden-circle.md
  ikigai.md
  jobs-to-be-done.md        ← new
  three-word-brief.md       ← new
  (7 files total, 4 Cat 1 + 3 Cat 2 — correct)

.frameworks/discovery/templates/questions/:
  archetypes/
  dharma/
  dunford-positioning/      ← new
  golden-circle/
  ikigai/
  jobs-to-be-done/          ← new
  three-word-brief/         ← new
  (7 subdirectories total, 4 Cat 1 + 3 Cat 2 — correct)
```

### Per-framework file counts

**dunford-positioning:**
```
index.yaml
so-what-does-that-enable-for-customers.md
status-quo-as-the-real-competitor.md
what-makes-them-care-so-much.md
what-mental-shortcut-does-the-customer-use.md
what-would-customers-do-without-you.md
what-you-have-that-alternatives-lack.md
who-gets-the-most-value-fastest.md
```
7 `.md` files. `index.yaml` declares `total_questions: 7`. Questions array has 7 entries. Count matches. Within 6–8 target range. ✓

**three-word-brief:**
```
does-this-decision-feel-like-us.md
index.yaml
three-words-that-describe-the-brand-at-its-best.md
what-are-you-explicitly-not.md
which-generic-word-did-you-almost-choose.md
would-you-object-if-a-competitor-claimed-these-words.md
```
5 `.md` files. `index.yaml` declares `total_questions: 5`. Questions array has 5 entries. Count matches. Within 4–7 target range (deviation flagged by generator). ✓

**jobs-to-be-done:**
```
index.yaml
jtbd-statement-draft.md
what-did-done-well-look-like-to-them.md
what-did-they-want-to-feel-or-avoid-feeling.md
what-had-they-been-tolerating-before-they-acted.md
what-progress-was-the-customer-trying-to-make.md
what-was-happening-when-the-customer-reached-for-you.md
what-were-they-firing-when-they-hired-you.md
```
7 `.md` files. `index.yaml` declares `total_questions: 7`. Questions array has 7 entries. Count matches. Within 6–8 target range. ✓

### Scope containment

`git diff --stat` output:
```
.context/praxis/specs/discovery-framework/tasks/disc-2-2/handoffs/index.yaml | 7 ++++++-
1 file changed, 6 insertions, 1 deletion
```

`git status` shows the three framework definition files and three question subdirectories as **untracked new files** only. No Category 1 files modified (ikigai, dharma, golden-circle, archetypes untouched). No `.ts`, `.tsx`, `.php` files in diff. No changes to `routes.md`, Phase 1 deliverables, or `.context/discovery/`. No `three-word-brief-voice` directory or file. ✓

---

## Phase P: Pattern-Parity

**Verdict: pass**

### Cross-category schema parity

Canonical reference: `.frameworks/discovery/templates/questions/ikigai/index.yaml`

Category 1 top-level field order:
1. `total_questions`
2. `weight_scale`
3. *(blank line)*
4. `framework_id`
5. `framework_category`
6. `coverage_lenses`
7. *(blank line)*
8. `questions`

All three Category 2 index.yamls reproduce this exact field order and blank-line formatting. ✓

**`weight_scale` literal check:**
- ikigai/index.yaml: `"1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"`
- dunford-positioning/index.yaml: `"1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"` ✓
- three-word-brief/index.yaml: `"1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"` ✓
- jobs-to-be-done/index.yaml: `"1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"` ✓

**Questions array entry field order:**
Category 1 order: `id`, `weight`, `lens`, `status`, `summary`, `file` — all six fields.
All three Category 2 index.yamls reproduce this exact field order. ✓

**`framework_category` values:**
- dunford-positioning: `positioning` ✓
- three-word-brief: `positioning` ✓
- jobs-to-be-done: `positioning` ✓

**Lens membership:** Every `lens:` value in each framework's questions array appears in that framework's `coverage_lenses` list. ✓

**`file:` pointer existence:** Every `file:` value points at a `.md` file that exists in the framework's directory. Verified by cross-checking directory listings against index entries. ✓

**Weight and status uniformity:** All 19 question entries carry `weight: 2` and `status: active`. No variation; no unflagged deviation. ✓

### Detail-file structural parity

`rg -l "^## Purpose$"` returned 19 files (all question detail files across the three frameworks). ✓
`rg -l "^## Expectation$"` returned 19 files. ✓
`rg -l "^## History$"` returned 19 files. ✓

`rg -l "^---$"` returned zero results. No YAML frontmatter in any detail file. ✓

### Framework-definition structural parity

All three framework definition files contain `## Purpose`, `## Coverage map`, `## Facilitator notes`, and `## Primary sources`. Required sections (`## Purpose`, `## Coverage map`, `## Primary sources`) all present. ✓

Coverage map / coverage_lenses alignment:
- dunford-positioning.md Coverage map: `competitive-alternatives`, `unique-attributes`, `value`, `target-customers`, `market-category` → matches index.yaml `coverage_lenses` exactly ✓
- three-word-brief.md Coverage map: `brand-filter-words`, `trade-offs-declared` → matches index.yaml `coverage_lenses` exactly ✓
- jobs-to-be-done.md Coverage map: `situation`, `motivation`, `outcome` → matches index.yaml `coverage_lenses` exactly ✓

---

## Phase Po: Portability Grep

**Verdict: pass**

Command run:
```
rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|make isAccessible|docker|site/web/app" .frameworks/discovery/templates/questions/dunford-positioning/ .frameworks/discovery/templates/questions/three-word-brief/ .frameworks/discovery/templates/questions/jobs-to-be-done/ .frameworks/discovery/templates/frameworks/dunford-positioning.md .frameworks/discovery/templates/frameworks/three-word-brief.md .frameworks/discovery/templates/frameworks/jobs-to-be-done.md
```

Output: zero matches. ✓

---

## Phase C: Source-Citation Spot-Check

**Verdict: iterate — one generic-attribution finding**

### 1. Every detail file has a source line

`rg -L "^- source:" ...` returned zero results. All 19 question detail files contain a `source:` line. ✓

### 2. Spot-check citations (6 of 19 files reviewed)

**dunford-positioning** (3 spot-checked):

- `what-would-customers-do-without-you.md`: April Dunford — "Obviously Awesome" (2019, Ambient Press), Chapter 2 and Chapter 5 (Step 2). Named author, named work, chapter-level specificity. Question asks about customer alternatives; citation to Dunford's competitive-alternatives chapter is directly coherent. ✓
- `so-what-does-that-enable-for-customers.md`: April Dunford — "Obviously Awesome" (2019), Chapter 7 (Step 4), value-cluster framework. Named author, named work, chapter-level specificity. Question is about the value lens; citation is to the value chapter. Directly coherent. ✓
- `what-mental-shortcut-does-the-customer-use.md`: April Dunford — "Obviously Awesome" (2019) Chapter 9 + "Sales Pitch" (2023, Ambient Press). Two named works, both Dunford. Question is about market category; citation is to the market-category chapter. Coherent. ✓

**three-word-brief** (2 spot-checked):

- `which-generic-word-did-you-almost-choose.md`: Frank Luntz — "Words That Work" (2007, Hyperion). Named author, named work, publisher and year. Question probes near-miss word choices as a way to surface trade-offs; citation to Luntz's word-selection discipline is coherent. ✓
- `does-this-decision-feel-like-us.md`: Ann Handley — "Focus Your Marketing: Define Your 3(ish) Critical Words" (Content Marketing Institute); Amanda Todorovich (Cleveland Clinic) formulation as documented there. Named author, named article, named secondary figure documented within that source. Question applies a sniff-test filter; citation to the operational sniff-test formulation is coherent. ✓

**jobs-to-be-done** (1 spot-checked, see also finding below):

- `what-progress-was-the-customer-trying-to-make.md`: Clayton Christensen, Taddy Hall, Karen Dillon, David Duncan — "Competing Against Luck" (2016, HarperBusiness), Chapter 4. Named authors, named work, chapter-level specificity. Question addresses functional/emotional/social job dimensions; citation is to Chapter 4 which the handoff confirms develops the job narrative and those three dimensions. Coherent. ✓

### 3. Generic-attribution grep

**FINDING (Phase C — generic attribution):**

Command run:
```
rg -i "positioning literature|JTBD community|widely used .+ statement|common .+ practice|standard .+ questions|general .+ literature" .frameworks/discovery/templates/questions/dunford-positioning/ .frameworks/discovery/templates/questions/three-word-brief/ .frameworks/discovery/templates/questions/jobs-to-be-done/ .frameworks/discovery/templates/frameworks/dunford-positioning.md .frameworks/discovery/templates/frameworks/three-word-brief.md .frameworks/discovery/templates/frameworks/jobs-to-be-done.md
```

Output (verbatim):
```
.frameworks/discovery/templates/questions/jobs-to-be-done/jtbd-statement-draft.md:This question synthesises the `outcome` lens — and the full set of situation and motivation questions that preceded it — into a single, structured statement. The JTBD statement format "When [situation], I want to [motivation], so I can [outcome]" is a widely used working template in the JTBD community, most directly associated with Bob Moesta and Alan Klement's facilitation practice.
```

**File:** `.frameworks/discovery/templates/questions/jobs-to-be-done/jtbd-statement-draft.md`
**Section:** `## Purpose` (line 3)
**Matched phrase:** `"widely used working template in the JTBD community"`

The phrase appears in the `## Purpose` description rather than in the `## History` source field. The `source:` field in `## History` correctly names Moesta and Klement with specific works. However, the evaluator prompt is unambiguous: hits from the generic-attribution grep are findings and must be flagged regardless of section. The phrase "JTBD community" is community-attribution language rather than named-author attribution. The adjacent qualifier "most directly associated with Bob Moesta and Alan Klement's facilitation practice" partially mitigates the vagueness but does not eliminate it — "JTBD community" as a named authority is not an author or a work.

**Required fix:** Replace the generic attribution phrase in the Purpose section with a formulation that names specific authors rather than the community. For example: "The JTBD statement format 'When [situation], I want to [motivation], so I can [outcome]' is a working template developed in Bob Moesta and Alan Klement's facilitation practice — used as the synthesis vehicle across Moesta's _Demand-Side Sales 101_ (2020) and Klement's _When Coffee and Kale Compete_ (2016)."

---

## Phase A: Two-Pass Acceptance Audit

**Verdict: pass**

### Pass 1 — Handoff substantiveness

The handoff Acceptance Reasoning section is non-boilerplate. It maps each framework to its lens coverage with explicit question IDs:

- **dunford-positioning**: States `total_questions: 7`. Enumerates all five lenses (`competitive-alternatives` → 2 questions, `unique-attributes` → 1, `value` → 1, `target-customers` → 2, `market-category` → 1). All five lenses from the category-2-specification named. ✓
- **three-word-brief**: States `total_questions: 5`. Enumerates both lenses (`brand-filter-words` → 3 questions, `trade-offs-declared` → 2 questions). Both lenses named. ✓
- **jobs-to-be-done**: States `total_questions: 7`. Enumerates all three lenses (`situation` → 2 questions, `motivation` → 3, `outcome` → 2). All three lenses named. ✓

**Schema-parity claim:** The handoff contains an explicit section titled "Schema-parity claim with Category 1" that names every field: `total_questions`, `weight_scale`, `framework_id`, `framework_category`, `coverage_lenses`, `questions` (top-level) and `id`, `weight`, `lens`, `status`, `summary`, `file` (questions-array entries). It names the one deliberate variation (`framework_category: positioning` vs `identity`). ✓

**File correspondence assertion:** Handoff explicitly asserts "Every entry in the `questions` array has a corresponding `.md` file with a matching `file:` field value" for each framework and names the count match. ✓

### Pass 2 — Independent verification

**dunford-positioning:**
- `total_questions: 7` in index.yaml → 7 entries in `questions:` array → 7 `.md` files in directory. ✓
- Lens coverage independently verified via `rg "lens:" index.yaml`: `competitive-alternatives` (2), `unique-attributes` (1), `value` (1), `target-customers` (2), `market-category` (1). All five lenses covered, no empty-lens finding. ✓

**three-word-brief:**
- `total_questions: 5` → 5 entries → 5 `.md` files. ✓
- Lens coverage: `brand-filter-words` (3), `trade-offs-declared` (2). Both lenses covered. ✓

**jobs-to-be-done:**
- `total_questions: 7` → 7 entries → 7 `.md` files. ✓
- Lens coverage: `situation` (2), `motivation` (3), `outcome` (2). All three lenses covered. ✓

**Schema-parity (independent):**
Compared dunford-positioning/index.yaml directly against ikigai/index.yaml:
- Top-level field set and order: identical ✓
- `weight_scale` literal: identical ✓
- Questions-array entry fields and order (`id`, `weight`, `lens`, `status`, `summary`, `file`): identical ✓
- No structural drift detected.

No handoff claims contradicted by re-read. ✓

---

## Phase Q: Qualitative Review

**Verdict: iterate — one finding**

### Question quality

All 19 questions are open-ended, non-leading, and non-double-barreled. Typical examples:

- "What would customers do if your offering did not exist?" — open, not assumption-laden.
- "What had the customer been putting up with — and for how long — before they finally decided to act?" — open, grounds in specifics.
- "If a direct competitor claimed exactly these three words, would you feel that they had taken something that belongs to you?" — hypothetical but non-leading; either answer is valid.

No leading or assumption-laden questions found across 19 files.

### Purpose / Expectation coherence

All `## Purpose` sections open the named lens and explain what it surfaces rather than restating the question. All `## Expectation` sections describe depth of answer required. No one-line Expectations or Purpose sections that restate the question. ✓

### Framework-definition consistency

Coverage map bullets in each framework definition file match the `coverage_lenses` array in the corresponding index.yaml exactly. No drift. ✓

### Weight uniformity

All 19 entries carry `weight: 2`. ✓

### Filename conventions

All filenames are kebab-case. 18 of 19 are descriptive question-based names (e.g., `what-would-customers-do-without-you`, `what-had-they-been-tolerating-before-they-acted`).

**FINDING (Phase Q — filename):**

File: `.frameworks/discovery/templates/questions/jobs-to-be-done/jtbd-statement-draft.md`

The filename `jtbd-statement-draft` describes a deliverable (a draft statement) rather than a question or inquiry. The evaluator prompt's convention is "descriptive (e.g., `what-would-customers-do-without-us` not `q1` or `dunford-question-1`)." While `jtbd-statement-draft` is neither a number-based nor a framework-prefixed shorthand, it names the exercise output rather than the question being asked. The actual question title in the file is "Draft a JTBD statement: 'When [situation], our customers want to [motivation], so they can [outcome].'" — a more question-oriented filename such as `draft-the-jtbd-statement.md` would be consistent with the rest of the corpus. Minor finding; the file is identifiable, but it breaks the question-based naming pattern used by the other 18 files.

### JTBD statement structure

The `jtbd-statement-draft.md` question title is: "Draft a JTBD statement: 'When [situation], our customers want to [motivation], so they can [outcome].'" — the canonical "When / motivation / outcome" structure is explicitly invoked in the question title itself. The `## Purpose` section explains the structure. The `## Expectation` section applies Christensen's criterion ("phrased as progress"). The lens is `outcome` (synthesis). JTBD statement structure requirement is met. ✓

### Deviation assessment: Matthew Luhn and Ze Frank

The generator documented that both sources were researched via web search before any decision to omit them. Luhn's "The Best Story Wins" (2018) was confirmed to focus on narrative storytelling for business, not brand-filter-word selection. Ze Frank's public work was confirmed to be largely video-based with no citeable written primary source. The assessment is:

**Reasonable.** The generator did not assume absence — it actively researched both and recorded what was found. The 5-question count meets the spec's 4–7 lower bound. Three solid primary sources (Neumeier, Luntz, Handley) were found and used with chapter-level specificity. The deviation is documented precisely in the Deviations section with the research steps recorded. No further iteration is warranted on this deviation.

---

## Findings Summary

Two findings require correction before pass:

### Finding 1 — Generic attribution language (Phase C)

**File:** `.frameworks/discovery/templates/questions/jobs-to-be-done/jtbd-statement-draft.md`
**Section:** `## Purpose`
**Matched phrase:** `"widely used working template in the JTBD community"`
**Required fix:** Replace the generic community-attribution phrase with a specific named-author attribution. The `source:` field in `## History` already names Moesta and Klement; the Purpose section should also name them directly rather than attributing the format to "the JTBD community."

### Finding 2 — Filename breaks question-based naming convention (Phase Q)

**File:** `.frameworks/discovery/templates/questions/jobs-to-be-done/jtbd-statement-draft.md`
**Issue:** Filename describes the exercise deliverable (`jtbd-statement-draft`) rather than the question being asked.
**Required fix:** Rename to a question-oriented kebab-case name, e.g., `draft-the-jtbd-statement.md`, and update the corresponding `file:` field in `jobs-to-be-done/index.yaml` from `jtbd-statement-draft.md` to the new filename.

Note: Both findings affect the same file. The generator can address them in a single targeted iteration pass covering only `jtbd-statement-draft.md` and `jobs-to-be-done/index.yaml`.

---

## Overall Verdict

`iterate` — 2 findings in 1 file (Phase C generic attribution; Phase Q filename convention). Both are targeted fixes in `jtbd-statement-draft.md` plus a one-line update to `jobs-to-be-done/index.yaml`. No structural changes required.
