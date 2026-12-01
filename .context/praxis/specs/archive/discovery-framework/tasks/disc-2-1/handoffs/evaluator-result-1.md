# Evaluator Result: disc-2-1

## Pre-flight

**Validations array check**: Confirmed `disc-2-1` in `.context/praxis/specs/discovery-framework/tasks/index.yaml` has `validations: []`. Phase 1 (Mechanical Checks) is not applicable.

**Iteration**: 1 (confirmed from `handoffs/index.yaml`).

---

## Phase 1: Mechanical Checks

```
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed
```

No validations configured; all mechanical checks skipped per prompt.

---

## Phase S: Structural Verification

### Directory existence

`ls -la .frameworks/discovery/templates/` confirms both `frameworks/` and `questions/` subdirectories exist, alongside the inert `.gitkeep`.

`ls .frameworks/discovery/templates/frameworks/` returns exactly four files:
```
archetypes.md
dharma.md
golden-circle.md
ikigai.md
```

`ls .frameworks/discovery/templates/questions/` returns exactly four subdirectories:
```
archetypes/
dharma/
golden-circle/
ikigai/
```

### Per-framework file counts

| Framework | .md files | index.yaml total_questions | Spec target | Match |
|-----------|-----------|---------------------------|-------------|-------|
| ikigai | 7 | 7 | 5-8 | yes |
| dharma | 6 | 6 | 5-7 | yes |
| golden-circle | 7 | 7 | 5-8 | yes |
| archetypes | 6 | 6 | 5-7 | yes |

All `total_questions` values equal both the `questions:` array entry count and the actual `.md` file count in each directory. No drift.

### Scope containment

`git status` output:
```
On branch main
Changes not staged for commit:
	modified:   .context/praxis/specs/discovery-framework/tasks/disc-2-1/handoffs/index.yaml

Untracked files:
	.context/praxis/specs/discovery-framework/tasks/disc-2-1/handoffs/generator-result-1.md
	.context/praxis/specs/discovery-framework/tasks/disc-2-1/handoffs/process-reflection-generator.md
	.frameworks/discovery/templates/frameworks/
	.frameworks/discovery/templates/questions/
```

`git diff --stat HEAD` output:
```
 .../specs/discovery-framework/tasks/disc-2-1/handoffs/index.yaml   | 7 ++++++-
 1 file changed, 6 insertions(+), 1 deletion(-) 
```

Only the expected paths are touched. No `.ts`, `.tsx`, `.php` files modified. No changes to `routes.md`, `communication-style.md`, `docs/README.md`, `.frameworks/README.md`, or anywhere under `.context/discovery/`. Scope containment: **pass**.

**Phase S verdict: pass**

---

## Phase P: Pattern-Parity

### Reference

Checked `.context/praxis/lessons/index.yaml` top-level fields: `total_lessons`, `weight_scale`, `categories`, `lessons`.

### Top-level field presence (all four frameworks)

All four framework `index.yaml` files contain: `total_questions`, `weight_scale`, `framework_id`, `framework_category`, `coverage_lenses`, `questions`. The three discovery-schema additions (`framework_id`, `framework_category`, `coverage_lenses`) are present across all four.

### weight_scale consistency

All four files carry the identical string:
```
"1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"
```
No drift between frameworks.

### framework_category

All four files: `framework_category: identity`. Consistent.

### questions array entry fields

All 26 entries across all four index files carry all six required fields: `id`, `weight`, `lens`, `status`, `summary`, `file`. No missing fields.

### lens validity

All `lens` values in every entry appear in the respective `coverage_lenses` array. Sample verification:
- ikigai: all seven entries reference one of {what-you-love, what-you-are-good-at, what-the-world-needs, what-you-can-be-paid-for, integration} — confirmed
- dharma: all six entries reference one of {what-you-are-here-to-do, values-ranked, dharma-statement} — confirmed
- golden-circle: all seven entries reference one of {why, how, what} — confirmed
- archetypes: all six entries reference one of {primary-archetype, secondary-archetype, archetype-behaviour-in-practice} — confirmed

### file correspondence

Every `file:` value in every entry has a corresponding `.md` file on disk. Verified by reading all four directories.

### weight and status uniformity

All 26 entries carry `weight: 2` and `status: active`. No deviations.

### No YAML frontmatter

`rg -l "^---$" .frameworks/discovery/templates/questions/*/` returned no output (zero files with YAML frontmatter). All 26 detail files are plain markdown as required.

### Required sections in detail files

Grep tool counts for section headings across all 26 question detail files:
- `## Purpose`: 26 files — all present
- `## Expectation`: 26 files — all present
- `## History`: 26 files — all present

### Required sections in framework definition files

All four framework definition files (`ikigai.md`, `dharma.md`, `golden-circle.md`, `archetypes.md`) contain `## Purpose`, `## Coverage map`, and `## Primary sources`. All four also contain the optional `## Facilitator notes`. Confirmed.

**Phase P verdict: pass**

---

## Phase Po: Portability Grep

Command run:
```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|make isAccessible|docker|site/web/app" .frameworks/discovery/templates/
```

Output (all matches):
```
.frameworks/discovery/templates/frameworks/golden-circle.md:Sinek's 2009 TED talk ("How Great Leaders Inspire Action") made the framework widely known; the 2009 book "Start With Why" grounds it in case-study evidence; the 2017 book "Find Your Why" (with David Mead and Peter Docker) provides the most operational tools for individuals and teams finding their Why statement.
.frameworks/discovery/templates/frameworks/golden-circle.md:- Simon Sinek, David Mead, and Peter Docker — "Find Your Why: A Practical Guide for Discovering Purpose, for You and Your Team" (2017, Portfolio/Penguin). The operational companion to Start With Why; the WHY statement format and the story-gathering method for finding Why.
.frameworks/discovery/templates/questions/golden-circle/what-you-would-do-differently-if-you-could-start-again.md:- source: Simon Sinek, David Mead, and Peter Docker — "Find Your Why: A Practical Guide for Discovering Purpose, for You and Your Team" (2017, Portfolio/Penguin), ...
.frameworks/discovery/templates/questions/golden-circle/why-statement-draft.md:- source: Simon Sinek, David Mead, and Peter Docker — "Find Your Why: A Practical Guide for Discovering Purpose, for You and Your Team" (2017, Portfolio/Penguin), ...
```

**Assessment**: All four matches are "Peter Docker" — the human surname of Simon Sinek's co-author on "Find Your Why" (2017). The generator pre-flagged this as a known false positive in the Deviations section. Confirmed: "Docker" in these contexts is an author surname required by source-citation discipline, not a container-technology reference. Zero portability violations.

**Phase Po verdict: pass**

---

## Phase C: Source-Citation Spot-Check

### Every detail file has a source line

Using the Grep tool, confirmed all 26 files have `## History` sections. The raw `rg -L "^- source:"` bash command appeared to return matching content rather than non-matching files (likely a shell alias interaction), but the Grep tool confirmed all 26 files contain `- source:` lines. Zero files missing a source citation.

### Spot-check citations (2-3 per framework)

**ikigai** — sampled: `small-things-that-carry-you-through.md`, `recent-moment-of-aliveness-at-work.md`

- `small-things-that-carry-you-through.md`: Ken Mogi — "The Little Book of Ikigai" (2017, Quercus), Pillar 4 and Pillar 5. Ken Mogi is a named primary source in `category-1-specification.md`. The question is about small daily rituals that sustain purpose — Mogi's Pillar 4 (The Joy of Small Things) is an exact fit. Plausible: yes.
- `recent-moment-of-aliveness-at-work.md`: Héctor García and Francesc Miralles — "Ikigai" (2016, Hutchinson), centenarian research chapters. Both authors are named primary sources in the spec. The question asks for a recent moment when work felt alive — the centenarian research focuses on ikigai expressed through specific acts and relationships. Plausible: yes.

**dharma** — sampled: `two-values-you-would-protect-last.md`, `when-avoiding-your-work-costs-you.md`

- `two-values-you-would-protect-last.md`: Brené Brown — "Dare to Lead" (2018, Random House), core values clarification exercise. Brown is listed in the spec as a values-adjacent source for the `values-ranked` lens. The question forces narrowing to two non-negotiable values — Brown's exercise specifically asks for two. Exact match. Plausible: yes.
- `when-avoiding-your-work-costs-you.md`: Stephen Cope — "The Great Work of Your Life" (2012, Bantam), Pillar 3. Cope is a named primary source. The question examines the internal and external cost of avoiding dharmic work — Cope's analysis of dharmic avoidance is the direct source. Plausible: yes.

**golden-circle** — sampled: `belief-that-drives-the-work.md`, `thing-you-refuse-to-do-even-when-it-would-be-easier.md`

- `belief-that-drives-the-work.md`: Simon Sinek — "Start With Why" (2009) + "How Great Leaders Inspire Action" (2009, TED talk). Both sources are named in the spec. The question asks what belief drives the work — Sinek's Why is explicitly defined as a "cause, belief, or purpose." Plausible: yes.
- `thing-you-refuse-to-do-even-when-it-would-be-easier.md`: Simon Sinek — "Start With Why" (2009) + TED talk (2009). Named sources. The question targets the How ring through refusals — Sinek's How ring is the "specific actions and values" that express the Why, including things one will not do. Plausible: yes.

**archetypes** — sampled: `secondary-archetype-that-adds-dimension.md`, `what-the-audience-feels-in-the-presence-of-this-brand.md`

- `secondary-archetype-that-adds-dimension.md`: Margaret Mark and Carol Pearson — "The Hero and the Outlaw" (2001). Named primary source. The question asks about the secondary archetype that keeps the primary from becoming a parody — the 70/30 primary/secondary recommendation and the secondary-prevents-caricature framing are drawn directly from the book. Plausible: yes.
- `what-the-audience-feels-in-the-presence-of-this-brand.md`: Margaret Mark and Carol Pearson — "The Hero and the Outlaw" (2001), audience experience framework. Named primary source. The question asks what the audience feels at two time horizons — Mark and Pearson's framework is grounded in the emotional experiences archetypes produce for audiences. Plausible: yes.

Total spot-checked: 8 citations. All 8 name a specific author and work; all 8 are drawn from the spec-named primary sources; all 8 are plausibly connected to their question texts. No contradictory or implausible citations found.

### Generic-attribution grep

`rg -i "common practice|widely taught|standard .+ questions|general .+ literature" .frameworks/discovery/templates/questions/` returned zero matches.

**Phase C verdict: pass**

---

## Phase A: Two-Pass Acceptance Audit

### Pass 1 — Handoff substantiveness

The Acceptance Reasoning section in `generator-result-1.md` is substantive. For each of the four frameworks it states:

1. The exact `total_questions` value declared in `index.yaml`
2. The exact list of `.md` files in the directory by filename
3. An explicit confirmation that the count matches
4. A per-lens breakdown naming the covering question ID(s) for each lens
5. A per-file source citation enumeration naming author and work

This is not boilerplate. Every claim is falsifiable at the file level.

**Lens enumeration completeness check** (against spec):

- ikigai (five lenses per spec): what-you-love, what-you-are-good-at, what-the-world-needs, what-you-can-be-paid-for, integration — all five named and mapped to question IDs. Pass.
- dharma (three lenses per spec): what-you-are-here-to-do, values-ranked, dharma-statement — all three named and mapped. Pass.
- golden-circle (three lenses per spec): why, how, what — all three named and mapped. Pass.
- archetypes (three lenses per spec): primary-archetype, secondary-archetype, archetype-behaviour-in-practice — all three named and mapped. Pass.

The handoff also explicitly asserts that every index entry has a corresponding detail file — the claim Pass 2 independently verifies.

### Pass 2 — Independent verification

**total_questions vs array vs file count**: All four match (7/7/7, 6/6/6, 7/7/7, 6/6/6).

**Per-lens coverage from index.yaml** (independent re-read):

ikigai:
- `what-you-love`: `lens: what-you-love` appears twice — confirmed
- `what-you-are-good-at`: `lens: what-you-are-good-at` appears once — confirmed
- `what-the-world-needs`: `lens: what-the-world-needs` appears once — confirmed
- `what-you-can-be-paid-for`: `lens: what-you-can-be-paid-for` appears once — confirmed
- `integration`: `lens: integration` appears twice — confirmed

dharma:
- `what-you-are-here-to-do`: appears three times — confirmed
- `values-ranked`: appears twice — confirmed
- `dharma-statement`: appears once — confirmed

golden-circle:
- `why`: appears four times — confirmed
- `how`: appears twice — confirmed
- `what`: appears once — confirmed

archetypes:
- `primary-archetype`: appears twice — confirmed
- `secondary-archetype`: appears once — confirmed
- `archetype-behaviour-in-practice`: appears three times — confirmed

No empty-lens findings. All 14 lenses across all four frameworks have at least one question. The handoff's claims survive independent re-read without contradiction.

**Phase A verdict: pass**

---

## Phase Q: Qualitative Review

### Question quality

All 26 question texts are open-ended, non-leading, and non-double-barreled. Sample assessment:

- "What kind of work makes time disappear for you?" — open, phenomenological, not leading.
- "Whose vision of what you should be doing have you been following — and how much of it is actually yours?" — two-part but coherent (the second clause is an elaboration of the first, not a separate question); not leading; invites honest self-examination.
- "Looking at the twelve archetypes [...] which one most recognisably speaks as your brand?" — direct but not leading; offers the full list to prevent anchoring.
- "Complete this statement: 'To [the contribution you make to others] so that [the impact that makes possible].'" — structured prompt, not a leading question.
- No "Why do you think your brand needs to be a [X] archetype?" style assumption-laden questions found anywhere.

### Purpose / expectation coherence

Reviewed all 26 Purpose and Expectation sections. Findings:

- Purpose sections describe what lens the question opens and why it was selected. None merely restate the question text.
- Expectation sections are multi-sentence prose paragraphs with concrete examples of strong vs. surface answers. None are one-liners. The pattern of providing a specific good-answer example vs. a generic bad-answer example is consistent and useful throughout.

### Framework-definition consistency

Coverage map sections in all four framework definition files list the same lens IDs as the respective `coverage_lenses` arrays in the index.yaml files. Spot-confirmed:
- `ikigai.md` Coverage map lists five lenses matching `ikigai/index.yaml coverage_lenses` exactly.
- `archetypes.md` Coverage map lists three lenses matching `archetypes/index.yaml coverage_lenses` exactly.
No drift.

### Weight uniformity

All 26 question entries carry `weight: 2`. Confirmed across all four index files.

### Deployment hints quality

All deployment hints sections are prose describing session-deployment guidance: when the question lands well, what facilitator moves it pairs with, how to handle common failure modes. None duplicate the question text or are one-liners. Several are notably rich (e.g., `whose-dharma-you-are-not-living.md` describes the Bhagavad Gita framing as useful facilitator background; `what-makes-time-disappear.md` notes this is as much a warm-up as a discovery question).

### Filename conventions

All 26 question IDs are descriptive kebab-case. Examples: `what-makes-time-disappear`, `whose-dharma-you-are-not-living`, `thing-you-refuse-to-do-even-when-it-would-be-easier`, `what-the-audience-feels-in-the-presence-of-this-brand`. No generic IDs (`q1`, `ikigai-question-1`, etc.) found.

**Phase Q verdict: pass**

---

## Overall Verdict

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed

verdict: pass
iteration: 1
```

All phases pass. No findings. The deliverable — four framework definition files, four index.yaml files, and 26 question detail files — is structurally correct, pattern-compliant, portability-clean, source-cited at the required specificity, and qualitatively strong. The generator's Acceptance Reasoning section survived the independent two-pass audit without contradiction on any claim.
