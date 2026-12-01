# Code Review: content-generation - Phase 7: Cross-posting

## Summary

Phase 7 is the lightest phase in the content-generation spec: a single implementation task (`cg-7-1`) authoring the `cross-posting` generator template — a manual-assist "what to post, where" manifest generator — plus its catalogue registration in `composition-diagram.md`. The deliverable is `.context/praxis/templates/generator/cross-posting.md` (96 lines) and an 18-line pure-addition registration across `composition-diagram.md`'s `## Generator Templates` H3 block and its `## Template Reference` list.

The template's load-bearing correctness bar is the **manual-assist boundary**: cross-posting produces exactly one local manifest under `./content/{piece}/` and never posts, authenticates, schedules, emits into the marketing tree, writes under `.context/marketing/`, or edits the derivative files it reads. I independently re-verified this boundary and every structural contract against the live sources (the template, the spec, `editorial-calendar-v1.md`, `derivative-generation.md`, and `composition-diagram.md`) rather than trusting the task evaluator's recorded passes. The boundary is reproduced as load-bearing prose in three separate places, the runtime-reread of the live channel lanes is present and load-bearing, the underscored derivative fields are read as-is, and the catalogue registration landed in the correct generator-template shape on both surfaces. One Low finding (a grammatical typo in the newly-added catalogue prose) is the only defect found.

This is a markdown/YAML deliverable with `validations: []` and no runtime surface; the validation step below is retuned to a markdown-review pass per the phase prompt. Phase 7 prescribes no lessons and closes no AVL row — both by design.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.context/praxis/templates/generator/cross-posting.md` | +96 (new) | PASS |
| `.context/praxis/templates/composition-diagram.md` | +18 | PASS (one Low typo — L1) |
| `.context/praxis/specs/content-generation/tasks/cg-7-1/handoffs/*` | +generator/evaluator/documentation results + reflections | PASS (bookkeeping) |
| `.context/praxis/specs/content-generation/tasks/cg-7-1/handoffs/index.yaml` | +17/-1 | PASS (bookkeeping) |
| `.context/praxis/specs/content-generation/progress/session-019.md` | +85 (new) | PASS |
| `.context/praxis/specs/content-generation/progress/index.yaml` | +12 | PASS |
| `.context/praxis/specs/content-generation/tasks/index.yaml` | +10 | PASS |

Scope containment confirmed: only the two declared deliverables and this task's own bookkeeping were touched. No application source, no `./content/` tree, no real manifest, no write into `.context/marketing/`, and no edits to any prior generator or phase-review template. Phase boundary: `0502e54b [cg-7-1]` is the sole implementation commit; the diff scope is `a0385139..HEAD`.

## Validation Results

Phase 7's deliverable is praxis-template markdown/YAML content; `cg-7-1`'s `validations` array is `[]` and there is no runtime surface. Per the phase prompt, the base template's runtime gates are substituted with a markdown-review pass. The absence of a runtime gate is by design and recorded in the task manifest — it is not reported as a finding.

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | N/A (markdown/YAML deliverable — no runtime surface) |
| Lint | N/A | N/A (markdown/YAML deliverable — no runtime surface) |
| Tests | N/A | N/A (markdown/YAML deliverable — no runtime surface) |
| Build | N/A | N/A (markdown/YAML deliverable — no runtime surface) |
| Markdown review (structural contracts) | PASS | 9/9 structural contracts verified (Appendix A); template family-shape parity holds against `log-emit.md` / `derivative-generation.md` |
| Catalogue registration | PASS | H3 subsection (line 817) + Template Reference line (line 1191) both present and in agreement; `rg -c '^### .generator/cross-posting' composition-diagram.md` returns 1 |
| Coordination-note sweep | PASS | No open notes for Phase 7 (see Section 1 Process Observations) |

## What's Good

- **The manual-assist boundary is reproduced with redundancy proportional to its importance.** It appears as the opening role statement ("You are not an automated poster"), a dedicated `## The manual-assist boundary (the load-bearing gotcha)` section with an explicit five-NEVERs enumeration, and again in `## What this step does NOT do`. The closing line — "If you are ever tempted to 'just publish it' — don't. The manifest is the deliverable. The human is the poster." — makes the scope-creep risk the plan named vivid rather than abstract.
- **The runtime-reread discipline is load-bearing, not decorative.** Line 26's bold "Do not hardcode the lane set" plus "Re-read the live `editorial-calendar-v1.md` session at run time, every time, and let what it says win over any list this template (or a prior run) carried forward" correctly frames the four lanes as this cycle's current lanes rather than permanent framework fact — the same template-author-embeds-runtime-reverification instinct cg-2-1 and cg-6-1 applied.
- **The cross-posting vs log-emit distinction is drawn sharply and in multiple places** (`## What this step is — and is not`, the boundary section, and the does-NOT-do section), so the two downstream siblings consuming the same derivative set are never confused.
- **The predecessor seam is handled as a pure read.** The template names the deliberate underscored spelling (`post_class:`, `derivative_of:`) as `derivative-generation.md`'s working-file convention, reads it as-is to decide placement, and explicitly does not normalise it into log-emit's hyphenated marketing-tree key — correctly staying out of that seam.
- **The basename-collision guard** (`cross-posting-manifest.md` deliberately distinct from the template's own `cross-posting.md` basename) is a thoughtful touch that prevents future prose from conflating the template with the artefact a piece produces from it.

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorized by severity and numbered sequentially. All severities are equally actionable.

### Critical (C)

None. No marketing-tree write, no posting path, no scheduling hook anywhere in the deliverable.

### High (H)

None. The manual-assist boundary is intact and load-bearing; no optional-post affordance, no scheduling hook, no `.context/marketing/` write, no derivative-file edit. The cross-posting/log-emit distinction is drawn explicitly.

### Medium (M)

None. The runtime-reread instruction is present and quoted (Appendix A, contract 4); no off-calendar surface (docs, in-product admin, email nurture) is listed as a placement target — on the contrary, lines 22, 68, and 80 each explicitly exclude them; the underscored derivative fields are read as-is with no normalisation.

### Low (L)

**L1 — Grammatical typo in the newly-added catalogue prose.** In `composition-diagram.md` line 819 (the `### \`generator/cross-posting.md\`` subsection introduced by this phase), the "what it is" paragraph reads "this template's deliverable never touches the marketing tree and never touches **the pieces's prose**". "pieces's" is a double-possessive typo; it should read "the piece's prose". This is cosmetic catalogue documentation and does not affect the template's behaviour, but it is a defect introduced in this phase's diff. Route to review-fix as a one-word edit; not blocking.

### Process Observations

#### Common Friction Points

Only one implementation task in the phase, so no cross-task friction pattern. The single generator process-reflection (`process-reflection-generator.md`) records one friction point: `composition-diagram.md` exceeds the Read tool's 256KB size cap, so a bare full-file Read failed and the generator fell back to the task prompt's pre-cited `rg -n` anchors (`^## Generator Templates`, `^## Template Reference`, `^## How to add a new entry`) plus scoped offset/limit windows. This is a recurring, well-understood friction on this file (it recurs on every task that registers a template) and was mitigated exactly as the `skill-implementation.md` guidance prescribes — the pre-cited anchors resolved in one Bash call each with no retries. Not a new systemic issue.

#### Effective Patterns

- **Pre-cited registration anchors worked as documented** — the two-anchor pre-citation (Generator Templates H3 block, Template Reference list) resolved in one call each, and both Edits matched their `old_string` anchors on the first attempt with no retry.
- **Reading live deliverables directly rather than via handoff** — the generator read `derivative-generation.md` and `log-emit.md` live (they are themselves the predecessor artefacts, not handoff-mediated outputs) to confirm the underscored working-file shape and to draw the sibling boundary sharply. This is the correct handoff-runtime-read discipline for a template that consumes sibling-template conventions.

#### Prompt Improvement Recommendations

None specific to Phase 7. The `composition-diagram.md` size-cap friction is a candidate for a standing note in `skill-implementation.md` (already effectively mitigated by the pre-cited-anchor convention), but it is not new and not worth a template change on the strength of one more instance. See Section 3.

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application for Phase 7.

### Prescribed vs Applied Analysis

`cg-7-1`'s `lessons` array in `tasks/index.yaml` is `[]` (line 197), and the matching progress session (`session-019.md`) records `lessons_applied: []` (progress index line 167). The Lesson Alignment Verification is therefore **vacuous-by-design** for this phase: there is no prescribed lesson to confirm applied, and no discrepancy to flag.

The plan's rationale for prescribing no lessons — "None — a small single-deliverable manifest template with no matching risk pattern" — is sound. The one real risk (scope creep past the manual-assist boundary) is guarded structurally by the prompt (boundary as load-bearing prose) and the evaluator (Phase C makes it the central check), not by a lesson. No universal lesson was triggered: the task is pure markdown authoring with no code paths, tests, type-checks, builds, or runtime execution, and no test/validation failure occurred.

The generator embedded **two light disciplines** rather than prescribed lessons, named explicitly in the task prompt as sensible defaults:

1. **Runtime re-read of the live editorial-calendar lanes** — the `## Context loading and target resolution on startup` section instructs the executing agent to read every source live and let the live file win, with the bold "Do not hardcode the lane set" plus a run-time re-read instruction at line 26.
2. **Channel-name consistency check** — the `## Channel-name consistency` section requires agreement across the derivative set, the live lanes, and the manifest rows, instructing the agent to flag (not silently resolve) drift.

### Suggested Actions

**No new lessons recommended.** Assessing whether either light discipline has crossed the threshold from a one-off sensible default into a repeatable pattern worth capturing:

- **Runtime re-read of live corpus** — this is NOT a new pattern; it is already an established, named sub-pattern. The catalogue entry itself attributes it to `spec-assumption-verification`'s "template-author-embeds-runtime-reverification" sub-pattern and notes that `translate-to-angle.md`, `draft-de-ai.md`, `derivative-generation.md`, and `log-emit.md` all carry it. Promoting it to its own lesson would duplicate `spec-assumption-verification` (which is already prescribed and applied across the spec). Recommend **no action** — the existing lesson covers it, and the four-template precedent is the right level of capture. If anything, this is corroborating evidence for `spec-assumption-verification`'s continued relevance, but a fifth instance in a light single-deliverable phase is not grounds for a weight increase.
- **Channel-name consistency check** — this is a sensible, template-local seam-integrity discipline (flag cross-surface drift rather than silently invent or drop a placement), but it is specific to the cross-posting manifest's three-surface reconciliation and has appeared exactly once. It has not crossed the one-off → repeatable-pattern threshold; there is no second consumer that would re-apply it. Recommend **no action** — capturing it as a lesson now would be premature abstraction from a single instance.

No weight adjustments, summary rewrites, deprecations, or merges are indicated by this phase.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

`cg-7-1` has a `task-creation-result.md` handoff. Assessment against actual execution:

- **Prompt effectiveness**: High. The generator produced exactly what the task-creation reasoning intended — a manual-assist manifest template optimised for the one load-bearing correctness bar (the boundary) and the clean predecessor seam (read the underscored fields, don't normalise them). The evaluator's 9-item Acceptance-Reasoning cross-check found no vacuous or contradicted item, and my independent Appendix A re-verification confirms every structural contract. The prompt's design choices (boundary as load-bearing prose, the log-emit distinction, the basename-collision guard, the runtime-reread discipline) all landed faithfully in the deliverable.
- **Prompt issues**: None traceable to prompt ambiguity. The one friction (composition-diagram.md size cap) is a tool/file-size limitation the prompt already pre-empted with cited anchors.
- **Template catalogue usage**: The generator adapted `generator/skill-implementation.md` (the praxis-infrastructure markdown-authoring backbone), the same family every prior content-template task in the spec used (cg-2-1, cg-3-2, cg-5-1, cg-6-1). No template combination was needed. The selection matched the task shape exactly — a single markdown authoring deliverable with a catalogue registration.
- **Validations accuracy**: `validations: []` is correct — there is no runtime surface and `commands.json` carries no gate for praxis-template authoring. The markdown-only evaluator (`prompt-markdown-only.md`) ran Phases S/P/Q always, Phase C light-touch, and Phase Po light-touch; Phases A/R/Behavioural-S were correctly not run (the deliverable is a template, not a live manifest or a conversational-skill recording). The evaluator caught what it should; nothing was too strict or too loose.

**Pre-approved deviation assessment.** The task-creation step substituted the plan's context-file list: dropped `repurposing-engine-v1.md` (a genuineness-discipline lessons journal, not a derivative set to place) and kept `editorial-calendar-v1.md` (channel lanes) plus `derivative-generation.md` (derivative set). This is recorded as pre-approved (`budget_counted: false`) in `tasks/index.yaml` and is a sound refinement — the plan's own Pattern line already routes the channel lanes to `editorial-calendar-v1.md`, and the substitution is more accurate than reading a lessons journal the task does not need. Confirmed the generator followed the substituted list and did not read `repurposing-engine-v1.md`. No concern.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| cg-7-1 | `generator/skill-implementation.md` (adapted) + `evaluator/prompt-markdown-only.md` + `documentation/deviation.md` | Context-list substitution (drop `repurposing-engine-v1.md`), pre-approved | None structural — deliverable matches the generator-template family shape (role/goal opening, "What this step is — and is not", `## Context loading and target resolution on startup`, working sections, `## What this step does NOT do`, `## Output format`) |

### Pattern Observations

Single-task phase — no 2+ recurrence patterns to surface.

- **Customisation candidates**: None (one task; the context-list substitution is a per-task refinement, not a template gap).
- **Context removal candidates**: `repurposing-engine-v1.md` was correctly dropped at task-creation time; no unused context reached the generator.
- **Optional step candidates**: N/A (single task).
- **Handoff format candidates**: None — every handoff (generator, evaluator, documentation, reflections) parsed cleanly and gave the downstream review sufficient context.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `.context/praxis/templates/composition-diagram.md` (content fix, not a template-mechanics change)
- **Change**: Correct the typo "the pieces's prose" → "the piece's prose" in the `### \`generator/cross-posting.md\`` subsection (line 819).
- **Evidence**: Introduced by cg-7-1's registration diff (Section 1, L1).
- **Rationale**: Cosmetic catalogue-prose correctness; route as a one-word review-fix edit.

No high- or medium-priority template recommendations. The generator-template family shape held cleanly for the seventh consecutive content-template task; the family is well-established and needs no evolution on the strength of this phase.

---

## Phase 7-Specific Analyses

### Appendix A — Cross-Posting Structural Contracts

Independently re-verified against the live deliverable and sources (not the evaluator's recorded passes). Line references are to `.context/praxis/templates/generator/cross-posting.md` unless noted.

| # | Contract | Present? | Evidence — file + sentence | Verdict |
|---|----------|----------|----------------------------|---------|
| 1 | Manual-assist boundary reproduced (produces exactly one local manifest; never posts / authenticates / schedules / emits into the marketing tree / writes under `.context/marketing/` / edits derivative files) | Yes | `## The manual-assist boundary` lines 52–58: "This step produces exactly one thing — the local manifest under `./content/{piece}/` — and does nothing else. It NEVER posts to or authenticates against any external platform... NEVER schedules a post. It NEVER emits a calendar-piece file or a log entry into the marketing tree... NEVER writes or mutates any file under `.context/marketing/`. It NEVER edits the derivative files it reads." All five NEVERs present; echoed in the opening (line 3) and `## What this step does NOT do` (lines 72–80). | PASS — no softening, no optional-post affordance, no scheduling hook |
| 2 | Cross-posting vs log-emit distinction (log-emit emits into the marketing tree; cross-posting writes a local `./content/{piece}/` reading aid) | Yes | Lines 8 ("**Is not**: `log-emit`... Cross-posting produces no marketing-tree artefact at all; its manifest is a local, human-facing reading aid"), 56 ("that is `log-emit`'s job, not this step's, and the two are not to be confused even though they read the same derivative set"), 74. | PASS — distinction drawn explicitly and repeatedly |
| 3 | Local `./content/{piece}/` storage convention (alongside `angle.md`, drafts, rationale trail, `derivatives/`; NOT under `.context/marketing/`) | Yes | `## The \`./content/{piece}/\` local-manifest convention` lines 60–64: "The manifest is a `./content/{piece}/` local artefact, not a marketing-tree emission... alongside `angle.md`, the `draft-v{n}.md` series, `change-rationale-trail.md`, and the `derivatives/` set... Name the file `./content/{piece}/cross-posting-manifest.md`." | PASS |
| 4 | Runtime-reread of live channel lanes (re-read live `editorial-calendar-v1.md` at run time; live lanes win; not a frozen set) | Yes | Line 26 (quoted verbatim): "**Do not hardcode the lane set.** The four lanes named above are this cycle's current lanes, not a permanent fact of the framework. A later cycle may re-lane — add a channel, drop one, change a cadence or altitude. Re-read the live `editorial-calendar-v1.md` session at run time, every time, and let what it says win over any list this template (or a prior run) carried forward." | PASS — load-bearing, not frozen |
| 5 | Reads underscored derivative fields as-is (READ `post_class:` / `derivative_of:` to decide placement; does not normalise or write them; does not edit derivative files) | Yes | Line 19: "Note the deliberate **underscored** spelling (`post_class:`, `derivative_of:`)... You read these fields as-is; you do **not** normalise them into any other spelling, and you do not edit the derivative files at all." Cross-checked `derivative-generation.md` lines 78–79: working-file schema carries underscored `post_class:` / `derivative_of:` (the latter present only when `post_class: drive-to-article`). The hyphenated marketing-tree `derivative-of` is never mentioned in `cross-posting.md`. | PASS |
| 6 | Per-derivative placement manifest (channel + post class + facet/altitude/register + lane guidance + drive-to-article anchor; one placement per derivative; places, does not re-derive) | Yes | `## The manifest` lines 32–40 enumerate exactly channel, post class, facet/altitude/register, placement guidance, and anchor (drive-to-article only); line 40: "one placement per derivative, mirroring `derivative-generation.md`'s one-post-per-channel set — this is not a cross-product." Places-not-re-derives at lines 9 and 78. | PASS |
| 7 | Post-class-aware placement + slotting motion (drive-to-article drives to anchor; native-value / probe stand alone; probe→article→derivative is placement context, not a schedule) | Yes | `## Post-class-aware placement and the slotting motion` lines 44–50: three placement rules stated; line 50 frames the overlapping probe→article→derivative rhythm "as placement context, not as a schedule this step commits." | PASS |
| 8 | Channel-name consistency (manifest channels match derivative `channel:` values and live lanes; off-calendar surfaces not placement targets) | Yes | `## Channel-name consistency` lines 66–68: agreement required across all three surfaces; flag drift rather than silently invent/drop; "a manifest channel that... targets an off-calendar surface (docs, in-product admin, email nurture), has drifted and should not appear." Off-calendar exclusion also at lines 22 and 80. Cross-checked `editorial-calendar-v1.md` line 7: docs, in-product admin, email nurture confirmed off-calendar. | PASS |
| 9 | Catalogue registration landed (generator-template shape — `## Generator Templates` H3 subsection AND `## Template Reference` list line, in agreement) | Yes | `composition-diagram.md` line 817: `### \`generator/cross-posting.md\`` H3 subsection with the per-subsection shape (what-it-is paragraph, "What it contains", "Suited for" list, "Examples" list, "Selection guidance"); line 1191: matching one-line `## Template Reference` → Generator Templates entry. Both name the identical backtick-wrapped path. `rg -c '^### .generator/cross-posting' composition-diagram.md` returns 1. This is the generator-template shape, not cg-4-1's review-template prose shape. | PASS (one cosmetic typo in the subsection prose — L1) |

All nine load-bearing contracts PASS. The only defect is the L1 typo in contract 9's subsection prose ("pieces's" → "piece's"), which does not affect any structural guarantee.

**Prior-phase carry-forward registration debt:** none outstanding. cg-2-1's original deferral of its own registration was resolved in Phase 2; cg-3-2, cg-5-1, and cg-6-1 each registered in-task; cg-7-1 follows that in-task precedent. No prior-phase registration debt carries into Phase 7.

### Appendix B — Spec-Level Acceptance Closure

**Acceptance criterion this phase establishes:** "Cross-posting produces a manual-assist what-to-post-where manifest" (spec.md line 112).

**Status: MET at the mechanism level (structural establishment), not yet exercised against a real derivative set.** Because Phase 7 authors the *template* rather than running it, closure is stated precisely: Phase 7 establishes the mechanism — the cross-posting generator template, its per-derivative placement manifest contract (channel + post class + facet/altitude/register + lane guidance + drive-to-article anchor, one row per derivative), its manual-assist boundary reproduced as load-bearing prose, and its runtime-reread of the live editorial-calendar lanes. Producing a real manifest against a real derivative set is a downstream real-content-run activity this praxis-expansion spec does not perform. The structural verification against the spec's requirement and the live `editorial-calendar-v1.md` / `derivative-generation.md` sources (Appendix A, 9/9 PASS) is the strongest evidence available at authoring time, and on that evidence the criterion's mechanism is fully and correctly established. `cross-posting.md` ships correctly as `validations: []` markdown authoring; the deferred behavioural landing is by design and is not a red finding.

**Assumption Validation Log.** Phase 7 (Cross-posting) bears on **none** of A1–A5 directly — cross-posting's manual-assist manifest is not one of the five tracked assumptions. This phase **closes no AVL row**:

- **A1** (opt-in flag inert by default) — stays **Confirmed** (cg-1-review). Unchanged.
- **A2** (marketing cycle briefing is authoritative reconciliation venue) — stays **Confirmed** (cg-2-review). Unchanged.
- **A3** (facet-differentiated derivatives survive a lighter de-AI pass without re-entering slop) — stays **Pending**. Not advanced by this phase.
- **A4** (content phase-review adapts cleanly from phase-review.md) — stays **Confirmed** (cg-4-review). Unchanged.
- **A5** (human-judgement stopping condition works as acceptance) — stays **Pending**. Not advanced by this phase.

No row is advanced on the strength of this phase. Because this is the last phase review before the full-spec review, note explicitly: **A3 and A5 reaching terminal status — required by the spec's Acceptance Criteria ("All five Assumption Validation Log rows reach a terminal status by spec close", spec.md line 112) before spec close — is `cg-review-full`'s concern, not this phase's.** Do not force a premature disposition here; A3 (the lighter-de-AI-pass survival question) and A5 (the human-judgement stopping condition) both require real-content-run evidence that this praxis-expansion spec does not generate, so their terminal status is the full-spec review's judgement call.

**Cross-spec residue check.** No Phase-1-through-Phase-6 concept was expected to be superseded by Phase 7 — cross-posting is a downstream sibling of log-emit (Phase 6) consuming the same derivative set (Phase 5), not a replacement for any prior mechanism. The two share the derivative set and the subject/cycle target-resolution procedure but write disjoint outputs (log-emit → marketing tree; cross-posting → local manifest), and the template draws that seam explicitly. No residue, no superseded concept, no stale cross-reference introduced.

---

## Recommendation: APPROVE

Phase 7 delivers a clean, correct, single-deliverable manifest template. The load-bearing manual-assist boundary — the one correctness bar the phase exists to hold — is reproduced as load-bearing prose in three places, with no posting path, no scheduling hook, no marketing-tree write, and no derivative-file edit anywhere in the template. All nine structural contracts (Appendix A) PASS on independent re-verification against the live sources; the catalogue registration landed in the correct generator-template shape on both surfaces and in agreement; the coordination-note sweep found no open notes for Phase 7; and the phase correctly closes no AVL row.

The only finding is L1, a one-word cosmetic typo in the newly-added catalogue prose ("pieces's" → "piece's"), which affects no structural guarantee and is not blocking. It can be corrected in a trivial review-fix edit or folded into `cg-review-full` — reviewer's/human's discretion. Because the sole finding is Low and non-blocking, the phase is sound as delivered.

- **APPROVE**: Changes are sound; the single Low finding (L1) can be addressed later or during the full-spec review.
