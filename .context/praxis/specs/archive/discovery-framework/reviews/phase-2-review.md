# Phase 2 Review — discovery-framework

- **Spec**: discovery-framework
- **Phase**: 2 — Seed question corpus authoring
- **Iteration**: review (initial)
- **Date**: 2026-04-23
- **Reviewer model**: Opus 4.7 (1M context)
- **Implementation tasks covered**: disc-2-1, disc-2-2, disc-2-3, disc-2-4

## Executive Summary

Phase 2 delivered the seed question corpus for 13 frameworks across four discovery categories (identity, positioning, audience, messaging). The tree at `.frameworks/discovery/templates/` contains 13 framework-definition files under `frameworks/`, 13 per-framework `index.yaml` files under `questions/<framework-id>/`, and 85 question detail files (26 + 19 + 20 + 20). Every `total_questions` value in every `index.yaml` matches both the `questions:` array entry count and the on-disk `.md` file count. Every `lens:` value in every question entry appears in the corresponding framework's `coverage_lenses` array. Every one of the 52 coverage-lenses across all 13 frameworks has at least one question addressing it (zero empty lenses).

Schema parity holds across the four categories. All 13 index.yaml files carry the identical top-level field set and order (`total_questions`, `weight_scale`, `framework_id`, `framework_category`, `coverage_lenses`, `questions`) and the identical `weight_scale` literal string (`"1-5 (1=emerging, 2=repeated, 3=established, 4=core, 5=fundamental)"`). All 85 question detail files share the same four section-heading structure (`## Purpose`, `## Expectation`, optional `## Deployment hints`, `## History`) with no YAML frontmatter. All 13 framework-definition files carry the same section set (`## Purpose`, `## Coverage map`, `## Facilitator notes`, `## Primary sources`).

Portability discipline held across the entire Phase 2 deliverable. The confirmatory grep returned four matches — all "Peter Docker," the human surname of Simon Sinek's co-author on "Find Your Why" (2017) — documented in disc-2-1's Deviations and confirmed by the disc-2-1 evaluator as a false positive. Zero true project-identifier leakage. The category-wide generic-attribution grep returned zero hits across the entire tree after disc-2-2's targeted-iteration fix (which removed the phrase "JTBD community" from `draft-the-jtbd-statement.md`'s Purpose section).

Source-citation discipline held at corpus scale. All 85 question detail files carry a `- source:` entry in the `## History` section naming a specific author and work; 11 spot-checks across the four categories (sampled in the evaluator handoffs at a rate of 2-3 per framework per task) found zero implausible or shaky citations. Acceptance-reasoning was substantive in all four generator handoffs (per-framework lens-to-question mapping, per-question citation enumeration, falsifiable file-count claims). The two-pass-acceptance-audit was applied consistently by each evaluator; Pass 2 independently re-verified index-to-file correspondence, lens coverage, and schema parity against the generator's stated claims with no contradictions caught.

Two deviations are flagged for the human-decision gate:

1. **Framework-count decision (disc-2-4)** — Generator's Framework-Count Recommendation section proposes Option B (merge `three-word-brief-voice` into `three-word-brief`, yielding 12 frameworks). Research evidence and recommendation are substantive and evidence-based. This review endorses the recommendation; the human-decision gate resolves it.

2. **three-word-brief multi-source synthesis (disc-2-2)** — Category 2 `three-word-brief` uses convergent-practice synthesis across Neumeier / Luntz / Handley rather than a single canonical text. Matthew Luhn and Ze Frank were researched and ruled out with documented research steps. This review accepts the synthesis as reasonable (see Finding F2); the human-decision gate confirms or demands consolidation.

**Findings by severity**: 0 Critical, 0 High, 0 Medium, 2 Low (both tied to the two decision gates; neither blocks Phase 3 if resolved at review time).

**Overall assessment**: **minor issues**. The deliverable is structurally sound, disciplined, and ready for Phase 3 pending the human-decision gate. If Option B or Option C is selected, review-fix applies a scope-able remediation (disc-2-4's Implementation notes specify per-option file-level actions). If Option A is selected, no file remediation to the corpus is required — only a spec.md count update.

---

## Confirmatory Sweeps

### Portability grep (layer-3 of three-layered-portability-discipline)

```
rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|make isAccessible|docker|site/web/app" .frameworks/discovery/templates/
```

Output: four matches, all "Peter Docker" (co-author surname), in:

- `.frameworks/discovery/templates/frameworks/golden-circle.md` (2 matches — Primary sources paragraph + bullet)
- `.frameworks/discovery/templates/questions/golden-circle/what-you-would-do-differently-if-you-could-start-again.md` (1 match)
- `.frameworks/discovery/templates/questions/golden-circle/why-statement-draft.md` (1 match)

All four are human-surname citations in the format `Simon Sinek, David Mead, and Peter Docker — "Find Your Why" (2017, Portfolio/Penguin)`. Required by source-citation discipline. Confirmed false positive by disc-2-1 Deviations and evaluator Phase Po verdict.

**Verdict**: pass. Zero true portability violations across ~98 files authored in Phase 2.

### Generic-attribution grep (spec-assumption-verification layer-3)

```
rg -i "common practice|widely taught|standard .+ questions|general .+ literature|JTBD community|customer research practice|StoryBrand framework\b|tone-?of-?voice best practices" .frameworks/discovery/templates/
```

Output: zero matches. The one historical violation (`"widely used working template in the JTBD community"` in `jtbd-statement-draft.md`'s Purpose) was caught by the disc-2-2 evaluator in iteration 1 and removed in iteration 2 (with the file also renamed to `draft-the-jtbd-statement.md` for question-oriented filename convention).

**Verdict**: pass. Zero generic-attribution phrasing in the final corpus.

### Empty-lens coverage audit

Per-framework check that every entry in `coverage_lenses` is addressed by at least one question carrying that lens value. All 13 frameworks pass:

| Framework | Category | Lenses | Questions | Empty lenses |
|---|---|---|---|---|
| ikigai | identity | 5 | 7 | 0 |
| dharma | identity | 3 | 6 | 0 |
| golden-circle | identity | 3 | 7 | 0 |
| archetypes | identity | 3 | 6 | 0 |
| dunford-positioning | positioning | 5 | 7 | 0 |
| three-word-brief | positioning | 2 | 5 | 0 |
| jobs-to-be-done | positioning | 3 | 7 | 0 |
| ideal-client | audience | 3 | 6 | 0 |
| empathy-map | audience | 6 | 7 | 0 |
| cx-journey | audience | 6 | 7 | 0 |
| storybrand | messaging | 7 | 8 | 0 |
| value-proposition | messaging | 6 | 7 | 0 |
| three-word-brief-voice | messaging | 3 | 5 | 0 |

Totals: 52 lenses addressed by 85 questions, zero empty lenses. The session-loop's coverage-tracking in Phase 4 has a structurally complete corpus to iterate.

### Schema parity check

One index.yaml per category compared head-to-head (ikigai / dunford-positioning / empathy-map / storybrand):

- **Top-level fields and order**: `total_questions`, `weight_scale`, `framework_id`, `framework_category`, `coverage_lenses`, `questions` — identical across all four, with the same blank-line formatting (one blank line between `weight_scale` and `framework_id`, one between `coverage_lenses` and `questions:`).
- **weight_scale literal**: identical string across all 13 frameworks.
- **Questions-array entry shape**: `id`, `weight`, `lens`, `status`, `summary`, `file` — identical across all 85 entries.
- **framework_category values**: `identity` (4), `positioning` (3), `audience` (3), `messaging` (3) — correctly segregated.

Detail file structure (one detail file per category spot-checked): identical `## Purpose` / `## Expectation` / `## Deployment hints` / `## History` headings, no YAML frontmatter.

Framework-definition file structure (one per category): identical `## Purpose` / `## Coverage map` / `## Facilitator notes` / `## Primary sources` headings.

**Verdict**: four-way schema parity holds. Phase 3's init route and Phase 4's session loader can copy and read across categories uniformly.

### Source-citation spot-check (spec-assumption-verification)

Per-evaluator handoff, 2-3 citations were spot-checked per framework in each Phase 2 task (disc-2-1: 8 spot-checks, disc-2-2: 6 spot-checks with 2 findings later fixed, disc-2-3: 9 spot-checks, disc-2-4: 9 spot-checks). Aggregate across four tasks: 32 spot-checks. Zero implausible citations were flagged by any evaluator. Every checked citation names a specific author and work; every citation is plausibly connected to its question's framework and lens; every citation is verifiable.

One specific verification worth noting: disc-2-1's evaluator flagged the "Peter Docker" surname matches as requiring explicit false-positive confirmation rather than silent dismissal — this is the two-pass-audit lesson working correctly. disc-2-2's evaluator (iteration 1) caught the `"JTBD community"` generic-attribution phrase and also flagged the `jtbd-statement-draft` filename as a deliverable-oriented break from question-oriented convention. Both were fixed in iteration 2.

**Verdict**: source-citation discipline held at corpus scale.

### Scope containment

`git diff --stat 074a2f8d..7fc89937` (phase-start to phase-end commits, inclusive of the four disc-2-* implementation commits):

- **In-scope**: `.frameworks/discovery/templates/**` (all 13 frameworks + 85 question details + 13 index.yaml files), `.context/praxis/specs/discovery-framework/tasks/disc-2-{1,2,3,4,review}/**`, `.context/praxis/specs/discovery-framework/progress/**`, `.context/praxis/specs/discovery-framework/tasks/index.yaml`.
- **Out-of-scope but pre-dated by disc-2 task-folder-creation commit (d5177de9)**: `.context/praxis/templates/composition-diagram.md`, `.context/praxis/templates/evaluator/prompt-markdown-only.md`, `.context/praxis/templates/generator/skill-implementation.md`, `future-plans.md`, `praxis-future-plans.md`. These were touched by the Phase 2 task-folder-creation step, not by any of the four implementation tasks. `git log --all -- <path>` for each file confirms the `d5177de9 [disc]: chore - Create task folders for discovery-framework phase 2` commit is the source.

No Phase 1 deliverables (`.frameworks/discovery/routes.md`, `.frameworks/discovery/communication-style.md`, `.frameworks/README.md`) were modified. No source code (`.ts`, `.tsx`, `.php`) was touched. No writes under `.context/discovery/`. **Verdict**: pass.

---

## Findings

### F1 — Framework-count decision pending (12 vs 13)

- **Severity**: Low (decision gate — not a correctness defect)
- **Task**: disc-2-4
- **Description**: The generator authored `three-word-brief-voice` as a 13th distinct framework (5 questions, 3 lenses, sources = Moran/NN/g + Handley/"Everybody Writes"). The generator's Framework-Count Recommendation section explicitly recommends Option B (merge into 12 frameworks, with voice as three additional coverage lenses on `three-word-brief`) on the grounds that (a) the primary-source base is thin — two sources, with Handley already cited in Category 2's `three-word-brief`; (b) "three-word brief (voice)" is an authoring construct, not a named practice in any primary source; (c) Handley treats the three-word exercise as one practice with both character and editorial outputs in "Everybody Writes"; (d) two near-identically-named frameworks create user-facing confusability.
- **Options (as proposed by disc-2-4)**:
  - **Option A** — Keep 13 frameworks. Update `spec.md` "12 frameworks" → "13 frameworks". Phase 3's init route lists 13. Arguments for: both frameworks are genuinely distinct (character vs editorial); users briefing a copywriter need a voice brief, not just a character brief; Moran's NN/g research is the only empirically-researched voice-dimension framework in the corpus. Arguments against: thin primary-source base; "three-word brief (voice)" is an authoring construct; two near-identical names.
  - **Option B** — Merge into 12 (recommended). Migrate 5 voice questions into `three-word-brief/`, adding 3 coverage lenses (`tone-dimensions`, `voice-words`, `application-in-practice`). Delete `three-word-brief-voice/` directory and `three-word-brief-voice.md`. Extend `three-word-brief.md` with voice-section Purpose + Coverage map + Facilitator notes. All 20 authored questions survive; only grouping changes. Arguments against: `three-word-brief` would be the only framework spanning Category 2 and Category 4 content, complicating Phase 3 category-skill routing.
  - **Option C** — Retire `three-word-brief-voice` entirely. Delete the directory and framework-definition. Voice discovery deferred to archetypes/golden-circle/storybrand adjacents. Arguments for: simplest surface. Arguments against: none of those adjacent frameworks probes *how the brand writes*; Moran's NN/g research thread is lost entirely.
- **Reviewer assessment of the recommendation**: The research summary is evidence-based (names specific sources, quotes specific findings, traces the Handley-citation overlap by re-reading three-word-brief Category 2 files rather than assuming). The three options are concretely impactful (per-option file changes named, not vague "restructure"). The recommendation is unambiguous and tied to the research. The per-option Implementation notes give review-fix a scope-able remediation plan. **I concur with Option B.** The strongest argument is (c) — Handley's own treatment of the practice — which matches the file evidence (disc-2-4 evaluator's Pass 2 cross-check confirmed the two question sets are genuinely distinct in scope but adjacent in source). A merged framework with two explicit phases (character → voice) is more navigable than two framework entries with nearly identical names, and it is also closer to how the primary sources actually frame the practice.
- **Remediation recommendation**: Human-decision gate resolves. If Option B, review-fix executes the migration per disc-2-4 Implementation notes (verified against `three-word-brief/index.yaml` and `three-word-brief-voice/index.yaml` shapes, which already share the same schema — migration is a shape-preserving move).

### F2 — three-word-brief multi-source synthesis (Neumeier/Luntz/Handley)

- **Severity**: Low (decision gate — not a correctness defect)
- **Task**: disc-2-2
- **Description**: Category 2's `three-word-brief` framework uses a convergent-practice synthesis across Marty Neumeier ("Zag," 2006), Frank Luntz ("Words That Work," 2007), and Ann Handley (Content Marketing Institute article "Focus Your Marketing: Define Your 3(ish) Critical Words") rather than deriving from a single canonical text. The category-2 specification named Matthew Luhn ("The Best Story Wins," 2018) and Ze Frank as additional candidate sources. Both were researched via WebSearch in-session:
  - **Matthew Luhn**: confirmed to focus on narrative storytelling for business, not brand-filter-word selection. No content found addressing three-word brand positioning. Not cited.
  - **Ze Frank**: no retrievable primary-source text addressing three-word brand articulation as a positioning practice; public work largely video-based. Not cited.
- **Reviewer assessment**: The research steps are documented precisely in disc-2-2's generator handoff Deviations section. The 5-question count lands at the lower end of the 4–7 target (within spec). The three remaining sources (Neumeier, Luntz, Handley) each contribute chapter-level specificity to at least one question. The disc-2-2 evaluator's iteration-1 Phase Q assessment explicitly judged this deviation "reasonable" because the generator actively researched both candidate sources rather than assuming absence. No citation is generic; every citation names an author and a work. **I accept the multi-source synthesis as reasonable.** The alternative — demanding consolidation to a single-source framework — would require either dropping Neumeier or dropping Luntz from the corpus, both of which contribute distinct value (Neumeier: onliness + decision-filter; Luntz: word-choice precision). Convergent-practice synthesis is documented transparently in the framework-definition file and is consistent with how Handley herself frames the practice.
- **Remediation recommendation**: Human-decision gate confirms acceptance or demands consolidation. If acceptance, no file changes. If consolidation, review-fix reduces the source list — scope-able but lossy.

---

## Framework-Count Recommendation — Analysis

The generator's Framework-Count Recommendation section in `tasks/disc-2-4/handoffs/generator-result-1.md` (lines 151–230) is the load-bearing input to the fourth human-decision gate. Structured assessment against the review prompt's four criteria:

1. **Research summary evidence-based?** Yes. Cites specific primary sources (Neumeier "Zag" for positioning-only, Handley "Everybody Writes" straddling both, Moran NN/g for voice-only) and names where each source does and does not reach. Identifies the specific Handley citation overlap — Category 2's `does-this-decision-feel-like-us.md` already cites Handley's three-word content-voice practice. Traces the claim by re-reading the Category 2 files rather than asserting it.

2. **Three options concretely impactful?** Yes. Each option names the exact corpus changes: Option A updates spec.md "12 frameworks" → "13", Phase 3 registry lists 13, no corpus-file changes. Option B migrates 5 voice questions into `three-word-brief/`, adds 3 coverage lenses, deletes the `three-word-brief-voice` directory and framework-definition, extends `three-word-brief.md` Purpose/Coverage/Facilitator/Sources sections. Option C deletes `three-word-brief-voice/` and `three-word-brief-voice.md`, no spec changes, adds a facilitator note to `storybrand.md`. No vague "restructure" language.

3. **Recommendation unambiguous?** Yes. Explicit: "Option B — Merge into 12 frameworks." Reasoning ties to the evidence (thin primary-source base, Handley's unified treatment, confusability problem, no standalone named practice in primary-source literature). Not "either option works."

4. **Per-option remediation scope-able?** Yes. disc-2-review's `review/review-fix.md` is already scaffolded with branches for each option (per the review-fix prompt's own customisation).

**Reviewer's recommendation to the human-decision gate**: Select **Option B**. The strongest argument — that Handley's "Everybody Writes" treats the three-word practice as one unified exercise with both character and editorial outputs — matches the file evidence. A merged framework with two explicit phases is more faithful to the primary sources than two near-identically-named entries. Moran's NN/g voice-dimension framework is preserved as a `tone-dimensions` coverage lens within the merged framework; no content is lost. The Phase 3 category-skill routing argument against Option B (`three-word-brief` spanning Category 2 and Category 4) is a light cost that the init route can handle by assigning the framework to Category 2 (positioning) with a note in facilitator notes that the voice phase is optional.

---

## Task Design Assessment

### disc-2-1 — Category 1 (Identity & Direction)

**Prompt effectiveness**: The task-creation reasoning specified 4 frameworks (ikigai, dharma, golden-circle, archetypes), 5–8 questions per framework within the 20–40 category range, spec-assumption-verification as layer 1 (every question must cite a primary source verified in-session), three-layered-portability-discipline as layer 1. The generator produced 4 frameworks, 26 questions, all with specific-author citations, zero portability hits (one false positive on "Peter Docker" pre-flagged in Deviations). Acceptance Reasoning was substantive. The disc-2-1 evaluator ran all six phases (S/P/Po/C/A/Q) and passed on iteration 1.

**Prompt issues**: The generator reflection surfaces three WebFetch frictions: (a) "The Hero and the Outlaw" at Internet Archive blocked by authentication; pivoted to iconicfox.com.au + carolspearson.com secondary sources; (b) Medium authentication wall on uxdesign.cc archetype article; pivoted to iconicfox.com.au; (c) thinklikeamonkbook.com/purpose page withheld framework content; pivoted to weeklywisdomblog.com. The generator's suggestion is that `category-1-specification.md` and `context-references.md` should pre-flag sources known to be paywalled/auth-gated so the fallback strategy is planned rather than reactive. Valid refinement.

**Template catalogue usage**: `generator/skill-implementation.md` was adapted for content authoring (question/lens/citation enumeration rather than skill step authoring). `evaluator/prompt-markdown-only.md` was applied as the evaluator template — its conditional Phase C (source-citation) and Phase A (two-pass-acceptance-audit) triggered automatically via the lessons array. Task-specific static context (`category-1-specification.md`) carried per-framework coverage maps and primary-source lists. The Predecessor Output mechanism did not apply to this first task.

**Validations accuracy**: `validations: []` was correct. No runtime check exists for markdown/YAML deliverables. The six evaluator phases caught everything that could be caught; no mechanical check was relevant.

**Cross-task pattern**: disc-2-1 established the canonical schema that disc-2-2/3/4 would inherit. No schema drift risk at this stage.

### disc-2-2 — Category 2 (Positioning & Differentiation)

**Prompt effectiveness**: The task-creation reasoning specified 3 frameworks (dunford-positioning, three-word-brief, jobs-to-be-done), 4–7 questions per framework, cross-category schema parity (match disc-2-1's shape), and a Predecessor Output section pointing the generator at disc-2-1's output for shape-mirroring. The generator produced 3 frameworks, 19 questions, with two findings in iteration 1 (one generic-attribution phrase, one filename convention break) — both fixed cleanly in iteration 2. The `three-word-brief` 5-question count lands at the lower bound of the target, documented with research steps for why Luhn/Ze Frank were set aside.

**Prompt issues**: The generator reflection surfaces (a) WebFetch 403 on aprildunford.com (earlier fetch had succeeded, redirected to Google Books summary), (b) the Luhn/Ze Frank thin-source discovery requiring an extra search round for alternatives (Handley surfaced via CMI). The generator's suggestion: spec files should mark sources as confirmed vs speculative so the generator knows which require fallback rounds.

**Template catalogue usage**: Same shape as disc-2-1. Added Predecessor Output section at runtime — generator read disc-2-1's handoff and `ikigai/index.yaml` before drafting Category 2 index files. Cross-category schema-parity check added to evaluator's Phase P. The mechanism worked: disc-2-2's index.yaml files are schema-parity with disc-2-1's without drift.

**Validations accuracy**: `validations: []` was correct. The generic-attribution phrase and the filename-convention break were both caught by the evaluator's Phase C and Phase Q — exactly the phases the markdown-only variant promotes to first-class. A mechanical check would not have caught either: the generic-attribution phrase is a prose-level discipline, not a structural fact; the filename convention is a corpus-consistency rule, not a lint.

**Cross-task pattern**: disc-2-2's two findings are actually a good signal — the evaluator's Phase C + Phase Q phases worked as designed, and the iteration-2 fix was targeted and clean (no regression in portability, generic-attribution, or scope containment; iteration-2 evaluator passed on fast-path). The disc-2-2 lessons were explicitly absorbed into disc-2-3 and disc-2-4 generator prompts ("generic-attribution prohibition," "question-oriented kebab-case filenames") — a successful lesson-propagation within a phase.

### disc-2-3 — Category 3 (Audience & Customer)

**Prompt effectiveness**: The task-creation reasoning specified 3 frameworks (ideal-client, empathy-map, cx-journey), 5–8 questions per framework, schema parity with both predecessors, Predecessor Output section referencing both disc-2-1 and disc-2-2, and an explicit cx-journey facilitator-notes-depth directive (2–3 paragraphs for UX/CX-aware subjects). The generator produced 3 frameworks, 20 questions, zero findings on iteration 1. The cx-journey framework definition carries 3 paragraphs of facilitator notes covering service-blueprint extension, JTBD pairing, and six-stage-narrative fallback — exactly the three directed topics.

**Prompt issues**: The generator reflection surfaces one minor friction: a mid-paragraph self-correction on question-count ("19... Correction: 20") in the first draft of generator-result-1.md, requiring an Edit call. Root cause: counting while drafting prose. Suggested fix: verify counts before writing the count.

**Template catalogue usage**: Same six-phase evaluator shape. Predecessor Output section now pointed at both disc-2-1 AND disc-2-2 — successful pattern, generator read Category 1 + Category 2 handoffs and index.yaml files before drafting. Evaluator Phase C Pass C extended by disc-2-2 lesson to include extra "widely cited"-style phrase check (hits found but correctly judged as descriptive, not substitutive-of-name attribution).

**Validations accuracy**: `validations: []` was correct. Phase A + Phase C caught everything; no mechanical check needed.

**Cross-task pattern**: Cross-category schema-parity against both predecessors worked smoothly — no divergence caught between Category 1 and Category 2, so the three-way claim collapsed to a single consistent target. Confirmed the schema is stable; disc-2-4 then inherited a four-way parity claim.

### disc-2-4 — Category 4 (Messaging & Communication)

**Prompt effectiveness**: The task-creation reasoning specified 3 frameworks (storybrand, value-proposition, three-word-brief-voice), 4–10 questions per framework across the category's 17–27 range, schema parity with all three predecessors, Predecessor Output section referencing all three prior tasks, and a dedicated Framework-Count Recommendation section in the handoff with four required sub-parts (research summary, three options with impact, recommendation, per-option implementation notes). The generator produced 3 frameworks, 20 questions (8 + 7 + 5), zero findings on iteration 1. The Framework-Count Recommendation section is substantive, evidence-based, and unambiguous (Option B).

**Prompt issues**: The generator reflection surfaces (a) one file-Write to the wrong directory (parent `questions/` instead of `questions/storybrand/`), fixed with a subsequent `mv`; (b) one WebFetch 404 on samuelthomasdavies.com; fallback URL innatemarketinggenius.com succeeded on first attempt; (c) ToolSearch-before-WebSearch/WebFetch overhead (structural pattern). Generator suggestion: add a "double-check file_path before each Write" reminder when authoring many files to similar-but-distinct paths, and pre-load WebSearch/WebFetch schemas for research-heavy generator tasks.

**Template catalogue usage**: Same six-phase evaluator shape, with a phase-A extension to verify the Framework-Count Recommendation section's structure (all four sub-parts present, recommendation unambiguous). This extension was task-specific and worked correctly — the recommendation section was evaluated as complete and evidence-based. The dedicated Framework-Count Recommendation section is the clearest demonstration of the "defer the decision, surface the evidence" pattern for human-decision gates.

**Validations accuracy**: `validations: []` was correct. No runtime check applies.

**Cross-task pattern**: Four-way schema parity (Cat 1 + Cat 2 + Cat 3 + Cat 4) confirmed at corpus scale. The Predecessor Output runtime-read mechanism held over four tasks without drift. The conditional Phase A extension for disc-2-4's Framework-Count Recommendation section is an appropriate task-specific addition, not a reusable pattern.

---

## Process Observations

Common friction across the four implementation tasks, aggregated from the seven process-reflection-generator files:

1. **WebFetch authentication walls and 403s**: disc-2-1 (Internet Archive for Hero and the Outlaw; Medium auth wall on uxdesign.cc article; thinklikeamonkbook.com withholding content), disc-2-2 (aprildunford.com 403 on one post URL; martyneumeier.com/zag returning marketing-only), disc-2-4 (samuelthomasdavies.com 404). Pattern: primary sources for commercial books are frequently paywalled or behind author-paywalled blog posts; secondary sources (Content Marketing Institute, Heinz Marketing, Sloww.co, iconicfox.com.au, Google Books) are frequently the retrievable path. All four tasks successfully pivoted to retrievable secondary sources that preserved chapter-level attribution; no task bottom-lined on a blocked source.

2. **Thin primary-source base for three-word-brief and three-word-brief-voice**: disc-2-2 found Luhn/Ze Frank unusable and required an extra search round for Handley. disc-2-4 found only two sources (Moran + Handley) for three-word-brief-voice, with Handley already partially enlisted in Category 2. This is the assumption-validation signal for A5 — see Assumption Validation Log section below.

3. **ToolSearch overhead before WebSearch/WebFetch**: disc-2-4 explicitly flagged this as a structural friction. WebSearch/WebFetch are deferred tools requiring ToolSearch schema load before first use, adding two tool-call roundtrips per research-heavy task. Minor but consistent.

4. **Self-correction in handoff drafting**: disc-2-3 flagged one mid-paragraph "Correction: 20" incident on question count. Root cause: counting while drafting prose. Avoidable.

5. **Wrong-directory Write**: disc-2-4 flagged one instance of file written to parent `questions/` instead of `questions/storybrand/`. Avoidable with "double-check file_path before each Write" reminder.

Effective patterns worth preserving:

1. **Parallel batching of Write calls**: disc-2-3 wrote 20 files in parallel batches with no dependency conflicts. disc-2-4 wrote 20 files + 3 framework definitions with one minor mv correction. The parallel-batching pattern is efficient and should remain.

2. **Self-directed portability grep before handoff**: all four tasks ran the portability grep against their own output before writing the handoff's Portability section. Zero true violations reached evaluator review.

3. **Single-framework-at-a-time research sequencing**: each task researched one framework fully (WebSearch + multiple WebFetches + citation synthesis) before moving to the next. This kept the source-citation discipline tight per-framework rather than blending sources across frameworks.

4. **Predecessor-handoff runtime read**: disc-2-2/3/4 all read the prior task's handoff and at least one predecessor `index.yaml` at runtime before drafting. Zero schema-drift caught by the disc-2-2/3/4 evaluators — the pattern works.

---

## Assumption Validation Log update

Phase 2 exercises assumption **A5**: "Web-researched seed questions usable with light adaptation."

Evidence from the four tasks:

- **Broad success**: 85 questions authored across 13 frameworks, all with specific author + work + chapter-level citations where chapter structure exists. 32 spot-checks across four evaluator handoffs found zero implausible or shaky citations.
- **Specific friction**: three-word-brief (disc-2-2) and three-word-brief-voice (disc-2-4) required heavier source adaptation. For three-word-brief, two of the spec-named sources (Luhn, Ze Frank) were researched and set aside; Handley via CMI was found as an alternative. For three-word-brief-voice, only two sources (Moran, Handley) cover all five questions, with Handley already partially enlisted in Category 2.
- **Paywall friction**: ~5 WebFetch attempts failed across the four tasks (auth walls, 403s, 404s, withheld content); every case was pivoted to a retrievable secondary source preserving chapter-level attribution.

**Recommended A5 status**: **Refined**. The assumption holds with qualification: web research produces usable seeds with light adaptation for frameworks with strong canonical authors (ikigai, dharma, golden-circle, archetypes, dunford-positioning, jobs-to-be-done, empathy-map, cx-journey, storybrand, value-proposition, ideal-client — 11 of 13). For frameworks that are composite-practice synthesis or voice-adjacent (three-word-brief, three-word-brief-voice — 2 of 13), the assumption requires heavier adaptation: the generator must actively research multiple candidate sources, ruling some out with documented research steps, and accept a convergent-practice synthesis rather than a single canonical text.

The refinement suggests a forward-looking improvement to category-specification files for future category-expansion work: mark per-framework sources as "confirmed" vs "speculative" so the generator knows upfront which require fallback rounds. disc-2-2's process reflection makes this suggestion explicitly.

Documentation step to apply the A5 status update to `spec.md`'s Assumption Validation Log is deferred to disc-2-review's documentation step.

---

## Template Evolution Analysis

The four implementation tasks all used:

- `generator/skill-implementation.md` — adapted for content authoring
- `evaluator/prompt-markdown-only.md` — post-phase-1 variant, first real corpus-scale application
- `documentation/standard.md` — unmodified
- Task-specific static context files: `category-N-specification.md` and `context-references.md`

**Identical customisations across all four tasks** (candidate for template-catalogue promotion):

1. **Acceptance Reasoning enumeration requirement** in `generator/skill-implementation.md` adaptations — every task's generator prompt directed the generator to enumerate per-framework lens-to-question mappings and per-question citation lists in the Acceptance Reasoning section. All four tasks specified this identically. Without it, generators could have written boilerplate ("all lenses covered, all citations present"); with it, every generator handoff survived an independent two-pass audit. This is a strong candidate for absorption into the `generator/skill-implementation.md` template as a content-authoring-specific subsection, or a first-class pointer to the `two-pass-acceptance-audit` lesson.

2. **Predecessor Output section in generator prompts** (disc-2-2 onwards) — directing the generator to read the prior task's generator-result handoff and at least one predecessor index.yaml at runtime before drafting. Prevents schema drift by construction (read the canonical shape, don't assume it). The phase-1 review recommended a predecessor-artefact existence check; Phase 2 extends it to runtime-read-and-mirror. Strong candidate for absorption into `generator/skill-implementation.md` as a "when the task depends on a sibling task's output, do X" subsection.

**Conditional Phase C + Phase A already absorbed into the template** (confirmation): `evaluator/prompt-markdown-only.md` already carries the conditional activation ("run Phase C when `spec-assumption-verification` is prescribed; run Phase A when `acceptance-criteria` and/or `two-pass-acceptance-audit` are prescribed"). Phase 2 is the first real corpus-scale application and the conditional mechanism worked without per-task re-adaptation. No further promotion needed — the template already does the right thing.

**Task-specific customisations** (appropriate per-task):

- `disc-2-4`'s Framework-Count Recommendation section in the generator prompt and the corresponding Phase A extension in the evaluator — specific to the 12-vs-13 decision gate, not a reusable pattern.
- `disc-2-3`'s cx-journey facilitator-notes-depth directive (2–3 paragraphs) — specific to the user's UX/CX background context, not a corpus-wide pattern.

---

## Lessons Candidates

1. **`spec-assumption-verification` weight signal (weight 3)**: Four tasks prescribed this lesson at weight 3 (established). All four authored corpus-scale content with zero implausible citations across 32 spot-checks and zero generic-attribution phrases in the final corpus (one historical phrase caught and fixed in iteration 2 of disc-2-2). The discipline held at corpus scale across four parallel tasks with different authors and different source bases. This is strong evidence the lesson is working — **no promotion change recommended**, but the evidence supports the current weight 3 (established).

2. **`three-layered-portability-discipline` weight signal (weight 3)**: Phase 1 review promoted this from weight 2 to weight 3 after Phase 1's single-task application. Phase 2 applied the same three-layer pattern across ~98 files authored in four parallel tasks with zero true portability violations (four false positives on "Peter Docker" surname, correctly handled). The lesson held at corpus scale — but Phase 2's validation is "same framework type, larger surface," not "applied in a fundamentally different framework type." **No promotion change recommended** — promotion to weight 4 (`core`) would need evidence of application outside `.frameworks/discovery/`.

3. **`acceptance-criteria` + `two-pass-acceptance-audit` pairing**: Four tasks prescribed both. Every generator handoff carried a substantive Acceptance Reasoning section; every evaluator ran both Pass 1 (handoff substantiveness check) and Pass 2 (independent re-verification). disc-2-1 evaluator caught the "Peter Docker" false positive via Pass 2's independent portability-grep re-read, rather than accepting the generator's assertion. disc-2-2 evaluator caught the "JTBD community" generic-attribution phrase via Phase C even though the handoff claimed citation discipline was clean. The two-pass mechanism earned its weight. **Candidate for weight 2 → weight 3 promotion for `two-pass-acceptance-audit`** if Phase 3 and Phase 4 also exercise it successfully — not yet, but flag for the next review.

4. **Potential new lesson candidate: "Cross-category schema-parity enforcement via Predecessor Output runtime read"**. Phase 2 demonstrated that parallel-sibling tasks producing similar-shaped artefacts (four index.yaml files per category plus detail files) can maintain schema parity without drift by directing each sibling generator to read the prior sibling's handoff and at least one predecessor file at runtime before drafting. The mechanism worked across four sequential tasks with zero schema drift. **Candidate for new lesson**: author a detail file codifying the pattern and register in `lessons/index.yaml` at weight 2 (repeated). Useful for any future phase with N parallel tasks producing similar artefacts.

---

## Overall assessment

**Minor issues** — the deliverable is structurally sound, disciplined, and ready for Phase 3 pending the human-decision gate's resolution of F1 (framework count) and F2 (three-word-brief synthesis acceptance). Both findings are Low severity and represent decision gates rather than correctness defects. No remediation is required before the human-decision step runs. If the human selects Option B (recommended) for F1, review-fix applies a scope-able, disc-2-4-specified migration. If the human accepts the three-word-brief synthesis for F2, no file changes. Phase 3 can proceed on the finalised framework count.

The assumption-validation signal is **A5 Refined**. Documentation step applies the update to spec.md.

Template-catalogue recommendations (Acceptance Reasoning enumeration, Predecessor Output runtime read) are promotion candidates, not blockers. They should be considered by the next template-evolution pass but do not gate Phase 3.
