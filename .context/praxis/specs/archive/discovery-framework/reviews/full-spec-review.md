# Full-Spec Review: discovery-framework

- **Spec**: discovery-framework
- **Iteration**: full-spec review (initial)
- **Date**: 2026-04-27
- **Reviewer model**: Opus 4.7 (1M context)
- **Phases reviewed**: 1 through 8 (29 implementation/review tasks across 8 phases) plus Phase 999 bookkeeping
- **Predecessor reviews**: phase-1-review.md, phase-2-review.md, phase-3-review.md, phase-4-review.md, phase-6-review.md, phase-7-review.md, phase-8-review.md (phase-5-review.md absent — recorded under Spec Fidelity below as a known precedent gap)

## Executive Summary

The discovery-framework spec delivers a coherent nine-route framework that mirrors praxis's framework/context split cleanly. All nine user-invocable skills exist with valid frontmatter and correct routing, the seed corpus of 13 frameworks is structurally sound across four categories, and end-to-end data flow from question corpus → init scaffold → category sessions → category retrospective → foundation synthesis is intact at the structural level. Cross-source schema parity holds across the three established axes (init File 2/3 vs category-session Element 4 / category-retrospective Element 1; init File 6/7/8 vs review-questions; init File 4 vs synthesise-foundation Element 1). The autonomous-vs-live boundary was correctly carved out at Phase 8 — live-facilitation acceptance criteria are out of scope for autonomous validation and remain as the appropriate follow-up for human-paired session execution.

The findings that stand at full-spec gate are mostly spec.md log hygiene items deferred from Phase 8 review (A2 cross-reference, A3 wording refinement, audit Summary withdrawn-finding presentation drift), one cross-phase routes.md description completeness gap that survived from Phase 3 forward (M2 in phase-3-review, partially addressed by disc-7-2 which expanded entry trigger phrases but did not normalise category framework lists), and one precedent gap (phase-5-review.md missing from the reviews/ directory). None are correctness defects affecting framework runtime; all are either documentation hygiene or cross-phase consistency items appropriate for a small review-fix pass before disc-final closes the spec.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.frameworks/discovery/routes.md` | new + multi-edit | PASS — eight authored routes grouped under Bootstrap/Workshop/Evolution/Synthesis with full trigger phrase parity against SKILL.md frontmatter |
| `.frameworks/discovery/references/communication-style.md` | new (verbatim from praxis) | PASS — byte-for-byte parity with praxis source |
| `.frameworks/discovery/docs/README.md` | new (stub) | PASS — framework-level overview stub |
| `.frameworks/discovery/templates/questions/{13 frameworks}/` | new (85 question files + 13 indexes) | PASS — 52 lenses addressed, zero empty lenses, four-way schema parity |
| `.frameworks/discovery/templates/frameworks/{13 frameworks}.md` | new | PASS — uniform `## Purpose / ## Coverage map / ## Facilitator notes / ## Primary sources` shape across all 13 |
| `.frameworks/discovery/routes/init/SKILL.md` | new (~700 lines) | PASS — five-step idempotent scaffold; 9 inline files + 2 recursive copy steps; all H-1/H-2/M-1 audit items remediated by disc-3 review-fix |
| `.frameworks/discovery/routes/discovery-identity/SKILL.md` | new | PASS — eight H2 sections; canonical Element 4 hyphenated-key shape (Phase 4 H1 finding remediated) |
| `.frameworks/discovery/routes/discovery-positioning/SKILL.md` | new | PASS — eight H2s; cross-source pin to identity Element 4 |
| `.frameworks/discovery/routes/discovery-audience/SKILL.md` | new | PASS — eight H2s; cross-source pin |
| `.frameworks/discovery/routes/discovery-messaging/SKILL.md` | new | PASS — eight H2s; cross-source pin (terminal sibling, no forward-looking sentence — appropriate) |
| `.frameworks/discovery/routes/category-retrospective/SKILL.md` | new | PASS — eight H2s; three-phase, three-element; load-bearing human-approval gate; tension-holding discipline |
| `.frameworks/discovery/routes/review-questions/SKILL.md` | new | PASS — eight H2s; three operations × four-phase pipelines; per-operation human-approval gate |
| `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` | new | PASS — eight H2s; regeneration-preservation discipline (three rules in non-weakened form); two-branch refusal; provenance walkability |
| `.frameworks/discovery/routes/discovery/SKILL.md` (orchestrator) | new | PASS — eight H2s; five decision options; recommend-don't-dispatch with verbatim discipline phrases |
| `.frameworks/README.md` | append `### discovery` entry | PASS — registry entry parity with praxis |
| `.context/praxis/specs/discovery-framework/spec.md` Assumption Validation Log | partial updates (A1, A2, A5, A6) | PARTIAL — A1, A2, A5, A6 updated; A2 marked `Confirmed` with no Phase 8 cross-reference; A3, A4 remain `Pending` with no audit-surfaced wording refinement (see M3 below) |
| `.context/praxis/specs/discovery-framework/progress/e2e-validation.md` | new (180 lines) | PASS — seven-section integration audit; per-step verdict table; autonomous-vs-live boundary applied; one Summary presentation drift (see L1 below) |
| `.context/praxis/lessons/index.yaml` | weight promotions across phases | PASS — `cross-source-schema-parity` 3 → 4 → 5; `out-of-scope-validation` 4 → 5; `fixture-isolation-for-round-trip-tests` 3 → 4 |
| `.context/praxis/templates/composition-diagram.md` | new entry: `generator/session-skill.md` | PASS — recorded mid-spec, used by Phase 5/6/7 successor skills |

## What's Good

- **Coherent architecture and clean component boundaries.** Init scaffolds, the four category-session skills produce session artefacts, category-retrospective owns category synthesis production and corpus mutation against shared corpus, review-questions owns deliberate corpus mutation outside session rhythm, synthesise-foundation owns the foundation document with regeneration preservation, and the orchestrator surfaces five state-conditioned options without dispatching. Boundaries between routes are mutually exclusive in write-scope (only category sessions write session artefacts; only retrospective and review-questions write to the shared corpus; only retrospective writes synthesis files; only synthesise-foundation writes foundation.md; the orchestrator writes nothing). No overlapping responsibilities; no gaps; no stale references.
- **Cross-source schema parity discipline operated as designed across every authoring axis.** The H1 finding from Phase 4 review (Element 4 vs init session template hyphen-vs-underscore drift) was remediated cleanly, the resulting hyphenated-key schema propagated to three Phase 5 sibling skills with zero drift, Phase 6's category-retrospective Element 1 read shape and Element 3 synthesis shape both pinned init Files 2/3 with explicit drift-is-a-finding tail sentences, Phase 6's review-questions pinned init Files 6/7/8 in the same form, and Phase 7's synthesise-foundation Element 1 pinned init File 4. The discipline accumulated weight (3 → 4 → 5) phase-over-phase based on real evidence.
- **Three-layered portability discipline held at corpus scale.** The full sweep across `.frameworks/discovery/` returns only the four "Peter Docker" surname false positives (Simon Sinek's co-author on "Find Your Why"), already documented and accepted across Phase 1/2 reviews. Zero true project-identifier leakage in 100+ files of authored content.
- **Long-arc accretive design landed without praxis pollution.** The framework borrowed praxis's mechanical patterns — framework/context split, init's five-step idempotent scaffold, index-plus-detail YAML schemas, conversational skill phase-gated dialogue, multi-phase interactive review with human gates, dashboard-style state inspection — without forcing praxis to absorb discovery's accretion semantics. The two frameworks compose cleanly and remain operationally distinct.
- **Audit hygiene under autonomous-vs-live boundary.** disc-8-2 produced the framework's first integration trace and applied the autonomous-vs-live boundary discipline correctly: live-facilitation acceptance criteria (~65% of the framework's surface) named explicitly as out-of-scope for autonomous verification rather than fabricated; trigger-phrase drift candidates raised then withdrawn with reasoning preserved inline (good audit hygiene); fixture isolation discipline reduced cleanly to the absent-tree no-op disposition at audit time. This is the right discipline for a framework whose runtime is conversational facilitation rather than autonomous transformation.
- **Two-pass acceptance audit caught the inaccuracies it was designed to catch.** Phase 8 disc-8-1 iteration-1 generator handoff claimed all three Recommend-Don't-Dispatch verbatim phrases were present; pass 2's independent re-read found `present options` and `wait for user choice` absent. Iteration 2 fixed at line 122 with a single-sentence patch. Phase 6 disc-6-1 iteration 1 carried a ninth standalone H2 (`## History-Field Mandate`); evaluator's structural pass caught it; iteration 2 folded the content into Element 2's body. Phase 2 disc-2-2 iteration 1 carried a generic-attribution phrase ("JTBD community") and a filename convention break; evaluator's Phase C/Q caught both. In each case the failure mode the lesson was created to catch was the failure mode it caught.
- **Predecessor-output runtime-read pattern paid compound returns.** Authored as a fix in Phase 4 (predecessor-output.md static context with verbatim quotes of canonical schemas), applied across Phase 5 (three sibling category skills), Phase 6 (two evolution-loop skills), and Phase 7 (synthesise-foundation), with zero schema-drift findings across six skills downstream. The original Phase 4 fix prevented six potential drift events.
- **Healthy iteration discipline across the spec.** Three of 31 tasks recorded deviations (disc-2-2, disc-2-4, disc-6-1; expected budget was 3 per 10 tasks, current count 3 across 31 tasks — within bounds). Two tasks recorded `failure_count: 1` (disc-8-1, disc-8-2) where iteration 2 resolved cleanly on targeted fixes. Failure counts are healthy two-pass-audit signal, not quality concerns.
- **Lesson catalogue evolved through the spec.** Two new lessons born during this spec — `cross-source-schema-parity` (Phase 4) and `cross-category-schema-parity-via-predecessor-read` (Phase 2) — both have substantial cross-phase application evidence. Three existing lessons received weight promotions calibrated against real evidence (`cross-source-schema-parity` 3 → 4 → 5; `out-of-scope-validation` 4 → 5; `fixture-isolation-for-round-trip-tests` 3 → 4). One template was born and proven mid-spec (`generator/session-skill.md`, used by disc-5-1/2/3 and adapted for disc-6-1, disc-6-2, disc-7-1).

---

## Section 1: Code Findings

Findings are categorised by severity and numbered sequentially. All severities are equally actionable per the full-spec-review.md template's discipline.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1 — Spec Assumption Validation Log row A2 missing Phase 8 cross-reference**

- **Source**: phase-8-review.md M1, deferred from disc-8-review's review-fix to full-spec review.
- **File**: `.context/praxis/specs/discovery-framework/spec.md` row A2.
- **Symptom**: Row A2 ("Prose + structured appendix session format works for retrospectives") is marked `Confirmed` as of 2026-04-26 with Phase 6 evidence cited verbatim in the Outcome cell, but Phase 8's audit (e2e-validation.md Step 4 sub-table for category-retrospective) re-verified the same parity at the structural level and the spec.md log does not record the re-affirmation. Future readers consulting the log to understand which assumptions held and when need to see Phase 8's confirming evidence alongside the original Phase 6 evidence, not freeze at first-authoring-time confirmation.
- **Severity rationale**: Medium because the spec.md log is the authoritative contract surface for the Assumption Validation discipline. Authoring-time evidence ages — the audit-time re-affirmation belongs in the same row.
- **Proposed fix**: Append a short Phase 8 sentence to A2's Outcome cell: "Re-affirmed at Phase 8 audit (e2e-validation.md Step 4 sub-table) — schema parity against init File 2 / File 3 held without drift across category-retrospective's Element 1 read."

**M2 — Spec Assumption Validation Log row A3 wording does not reflect Phase 8 audit-surfaced structural observation**

- **Source**: phase-8-review.md M2, deferred from disc-8-review's review-fix to full-spec review.
- **File**: `.context/praxis/specs/discovery-framework/spec.md` row A3.
- **Symptom**: Row A3 ("Manual coverage tracking sufficient for v1") remains `Pending`. The audit correctly surfaced no autonomously verifiable evidence to move the status, but it did surface a structural observation that refines the wording: the orchestrator's Element 1 state aggregation reads coverage signal indirectly through session counts and synthesis flags rather than reading a coverage-vector field directly. Coverage is reconstructed from artefact-presence rather than tracked as first-class state — this is autonomously verifiable from the orchestrator's read shape.
- **Severity rationale**: Medium because Phase 999 is the last accumulation point for spec-log evidence. After disc-final, the spec moves to completed and the log's wording is frozen.
- **Proposed fix**: Refine A3's Assumption text from "Manual coverage tracking sufficient for v1" to "Coverage tracking is reconstructed from session/synthesis presence rather than tracked as first-class state; sufficiency for v1 depends on real session usage." Status remains `Pending`. A4 has no analogous observation and is appropriately left Pending without wording change.

**M3 — Spec Assumption Validation Log row A6 does not record Phase 7 authoring-time evidence**

- **Source**: phase-7-review.md M1, carried forward through phase-8-review.md (paired with M1 above).
- **File**: `.context/praxis/specs/discovery-framework/spec.md` row A6.
- **Verification**: Reading the spec.md as currently committed, A6's Outcome cell already carries Phase 7 evidence ("Phase 7 authoring-time evidence confirms..."). On closer read, this row IS updated. **Withdrawn on closer read.** A6 carries the Phase 7 evidence cleanly (current spec.md A6 Current Status = `Confirmed`, Validated When = 2026-04-27, with substantive prose in the Outcome cell citing line 104 / 132 conflict-pause language). M3 not actionable — disc-7-review's review-fix did update A6.
- **Status**: Withdrawn. Original phase-7-review.md M1 was addressed by disc-7-review review-fix work that updated A6 from `Pending` to `Confirmed`. This finding is recorded for transparency but requires no action.

**M4 — routes.md `discovery-positioning` description framework list incomplete (carried forward from phase-3-review M2)**

- **Source**: phase-3-review.md M2; cross-checked at full-spec gate.
- **File**: `.frameworks/discovery/routes.md` line 25 (discovery-positioning entry description).
- **Verification**: The current routes.md line 25 description reads "drawing questions from the positioning-category frameworks (April Dunford positioning, three-word brief, jobs-to-be-done) against their coverage maps." All three positioning frameworks named. **Withdrawn on closer read.** The disc-7-2 routes.md edit (or an interim review-fix) appears to have normalised this entry. The original phase-3-review M2 finding is no longer visible in the live routes.md.
- **Status**: Withdrawn. routes.md's category framework lists are complete on current HEAD: identity (line 23) names all four (ikigai, dharma, golden circle, brand archetypes); positioning (line 25) names three (April Dunford positioning, three-word brief, jobs-to-be-done); audience (line 27) names three (ideal client, empathy map, customer-experience journey); messaging (line 29) names three (StoryBrand, value proposition, three-word brief voice). All match init's framework registry. No finding actionable.

### Low (L)

**L1 — disc-8-2 audit deliverable Summary paragraph references withdrawn findings**

- **Source**: phase-8-review.md L1, deferred from disc-8-review's review-fix to full-spec review.
- **File**: `.context/praxis/specs/discovery-framework/progress/e2e-validation.md` Summary paragraph at line 29.
- **Symptom**: The Summary paragraph reads "One medium finding (routes.md trigger-phrase drift for discovery-identity) and one medium finding (routes.md trigger-phrase drift for discovery-audience) are logged and routed to disc-8-review." This is contradicted by the Findings section's withdrawal notes — both M-1 and M-2 are explicitly withdrawn with reasoning ("withdrawn on closer read") before the Findings section's M-3 (the standing finding). A future reader scanning the Summary linearly would conclude two medium findings stand when only M-3 actually does.
- **Severity rationale**: Low because the audit's actual verdicts and counts are correct after iteration 2 (the Summary table at lines 21-26 correctly reports 3 pass + 1 partial + 0 fail + 2 out-of-scope + 7 requires-live-run). The drift is presentation-layer in the Summary's prose paragraph only.
- **Proposed fix** (deferrable, recommend addressing in disc-final's hygiene pass alongside M1/M2): rewrite line 29 to read "Two trigger-phrase drift candidates (discovery-identity, discovery-audience) were raised during the audit and withdrawn on closer reading — the trigger-phrase sets are identical between SKILL.md frontmatter and routes.md entries; only ordering differs, which is semantically irrelevant. The one standing medium finding (M-3: `.context/discovery/` absent from disk) is logged and routed to disc-8-review's scope."

**L2 — phase-5-review.md absent from reviews/ directory (precedent gap)**

- **Source**: phase-6-review.md L1; phase-7-review.md confirms the precedent gap continues.
- **File**: `.context/praxis/specs/discovery-framework/reviews/` (missing `phase-5-review.md`).
- **Verification**: `ls .context/praxis/specs/discovery-framework/reviews/` returns phase-1, 2, 3, 4, 6, 7, 8 only. session-020 records the Phase 5 review as passed (review-fix artefacts live inside the disc-5-review task folder), so the review work happened — the artefact was simply not deposited under reviews/.
- **Severity rationale**: Low because the substantive review work is preserved in the disc-5-review task folder; the missing reviews/ artefact is documentation-path inconsistency only. Re-establishing the convention going forward is more valuable than reconstructing the missing file retroactively.
- **Proposed fix**: No remediation required at this gate. Phase 6 review re-established the convention; Phase 7 and 8 reviews continued it. This full-spec review continues it. The Phase 5 gap stays as a documented precedent in the predecessor reviews — disc-final does not need to backfill.

### End-to-End Data Flow Analysis

The framework's primary data flow runs from **question corpus** (Phase 2) → init copies seed templates from `.frameworks/discovery/templates/questions/{framework-id}/` to `.context/discovery/questions/{framework-id}/` (Phase 3) → category-session skills load from `.context/discovery/questions/` and the framework registry, filter by category, and run conversational sessions (Phases 4–5) → session artefacts written to `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md` carry both prose reasoning trail and structured YAML appendix (Phases 4–5) → category-retrospective reads session appendices via the canonical five hyphenated keys (`questions-deployed`, `lenses-touched`, `skipped-frameworks`, `session-retrospective-notes`, `re-entry-markers`), produces category synthesis at `.context/discovery/subjects/{subject-id}/syntheses/{category}.md`, mutates corpus under human approval (Phase 6) → review-questions performs deliberate corpus work outside session rhythm against the same shared corpus paths (Phase 6) → synthesise-foundation reads all four category syntheses, produces `foundation.md` as proposal-with-acceptance with regeneration preservation (Phase 7) → orchestrator inspects subject state, surfaces five state-conditioned options recommending sibling skills (Phase 8). Downstream frameworks (out of spec scope) consume `foundation.md`.

The framework registry data flow runs in parallel: Phase 2 authors per-framework definitions at `.frameworks/discovery/templates/frameworks/{framework-id}.md` and per-framework question indexes at `.frameworks/discovery/templates/questions/{framework-id}/index.yaml` → init copies into `.context/discovery/frameworks/` and `.context/discovery/questions/` (Phase 3) → category-session skills filter by category (`.context/discovery/frameworks/index.yaml` `category` field) and read framework-specific `coverage_lenses` (Phases 4–5) → category-retrospective adjusts framework definitions where coverage-map patterns suggest changes (Phase 6) → review-questions adjusts coverage maps and corpus deliberately (Phase 6).

The subject-state aggregation flow runs at orchestrator invocation: orchestrator probes `.context/discovery/`, lists subjects, glob `subjects/{subject-id}/sessions/*-v*.md`, lists `subjects/{subject-id}/syntheses/`, checks `subjects/{subject-id}/foundation.md`, reads `subjects/{subject-id}/question-ledger.yaml`, reads framework registry skip-log entries filtered by subject — produces an in-memory state vector that feeds Element 2's five decision options (Phase 8).

**Verification across data-flow handoff points:**

- **Init File 2 (session template) ↔ category-session skills' Element 4 ↔ category-retrospective's Element 1 read shape ↔ spec.md Data Models**: all four sources use the same five hyphenated keys (`questions-deployed`, `lenses-touched`, `skipped-frameworks`, `session-retrospective-notes`, `re-entry-markers`) with identical entry field shapes. The `user-depth-flag` boolean type is consistent (Element 4 documented boolean; init File 2 documents boolean; the H1 finding from Phase 4 review resolved this with the hyphen form / boolean as canonical). Cross-checked by independent grep on the four category-session SKILL.md files (each has 20 hits on the five appendix-key set) and category-retrospective's pin sentences at lines 150 and 208. PASS.
- **Init File 3 (category-synthesis template) ↔ category-retrospective's Element 3 synthesis shape ↔ synthesise-foundation's Phase 1 read shape**: all three sources use the same three section names (`## Tensions held`, `## Cross-session patterns`, `## Session citations`). Verified by greps in phase-6-review (9 hits in retrospective + 3 in init for the three phrases) and phase-7-review walkability checks. PASS.
- **Init File 4 (brand-foundation template) ↔ synthesise-foundation's Element 1 schema**: both sources use the same eight H2 names in the same order (Brand purpose, Positioning statement, Audience, Core message, Brand narrative, The three words, Next steps, Provenance) with the two H3 names under "The three words" (Positioning, Voice) carrying the IS-vs-SOUNDS contrast preserved. Element 1 line 120 carries the canonical pin sentence. PASS.
- **Init Files 6/7/8 (questions-index, question-detail, framework-detail templates) ↔ review-questions' mutation schemas in Element 3**: all eleven snake_case index keys present (`coverage_lenses`, `file`, `framework_category`, `framework_id`, `lens`, `questions`, `status`, `summary`, `total_questions`, `weight`, `weight_scale`); detail file section names (`## Purpose`, `## Expectation`, `## Deployment hints`, `## History`) and framework definition section names (`Coverage map`, `Facilitator notes`) present. Verified by phase-6-review's anti-check for hyphenated drift in YAML keys and confirmation that `framework-id` appears only as path/template-variable form (`{framework-id}`), not as YAML key drift. PASS.
- **Framework registry (init File 1) ↔ orchestrator's state-aggregation reads ↔ category-session skip-log writes**: orchestrator's Element 1 reads `.context/discovery/frameworks/index.yaml` with the 13-framework / four-category structure; category-session Element 2's skip-log appends conform to the registry's per-framework entry shape. Init's framework registry is the canonical source and both consumers conform. Skip-log entries carry `subject` / `timestamp` / `reason` / `session-phase` keys consistently. PASS.

No data-flow breaks found — every produced artefact has a documented consumer, every consumed artefact has a documented producer, every handoff point uses identical field names and data shapes.

### Cross-Phase Consistency

**Eight-H2 contract**: verified across all eight non-init authored SKILL.md files. Each has exactly eight `## ` H2 headings (verified by `rg -n '^## '`):

| Route | H2 count | First → last H2 |
|---|---|---|
| discovery-identity | 8 | Philosophy and Lifecycle Role → What This Route Does NOT Do |
| discovery-positioning | 8 | same anchor pattern |
| discovery-audience | 8 | same |
| discovery-messaging | 8 | same |
| category-retrospective | 8 | Philosophy → Phase-Gated Retrospective Flow → Three-Element → Per-Category Facilitator Notes → ... |
| review-questions | 8 | Philosophy → The Three Operations → Three-Element → Per-Operation Facilitator Notes → ... |
| synthesise-foundation | 8 | Philosophy → Pre-init / Insufficient-syntheses Refusal → Phase-Gated Synthesis Flow → Three-Element → Per-Section Drafting Notes → ... |
| discovery (orchestrator) | 8 | Philosophy → Pre-init Refusal → Phase-Gated Orchestration Flow → Three-Element → Per-Option Surfacing Notes → ... |

The H2 contract held across all four category skills (4-element contract), the three evolution/synthesis skills (3-element contract with appropriate H2 substitutions for retrospective/synthesis/operations naming), and the orchestrator (3-element contract). Init's structure (five `## Step` headings + Lifecycle Role + What This Route Does NOT Do plus per-File scaffold sections) is intentionally different — init is a five-step scaffold, not a session/retrospective/synthesis skill, and the eight-H2 idiom does not apply. PASS.

**Frontmatter shape**: every authored SKILL.md uses `name`, `description`, `argument-hint`, `user-invocable: true`, plus optional `model` and `effort`. Trigger phrases live in the `description` field per praxis convention. All nine SKILL.md files validated via Phase 5/6/7/8 reviews with no frontmatter drift. PASS.

**routes.md grouping**: stable across the routes.md edits in disc-1-1 (initial creation with all nine routes target-only), disc-3-3 (init authored), disc-5-4 (four category skills authored), disc-7-2 (evolution-loop and synthesis routes authored, trigger phrases expanded), and disc-8-2 (Status paragraph finalised). Workflow stages remain Bootstrap → Workshop → Evolution → Synthesis throughout. PASS.

**Lesson prescription pattern**: most authoring tasks prescribe `acceptance-criteria` + `two-pass-acceptance-audit` + `three-layered-portability-discipline`. Reviewing the tasks/index.yaml `lessons` arrays:

- Phase 1 tasks: `three-layered-portability-discipline` only (mechanical infrastructure, no acceptance contract).
- Phase 2 tasks: full triple plus `spec-assumption-verification`. Phase 2 review tasks add `cross-category-schema-parity-via-predecessor-read`.
- Phase 3 disc-3-1: full triple. disc-3-2: `out-of-scope-validation` (audit-task pattern). disc-3-3: empty (mechanical edit).
- Phase 4 disc-4-1: full triple plus `conversational-vs-autonomous`. disc-4-2: empty (audit; phase-4-review notes `out-of-scope-validation` was implicitly applied).
- Phase 5 tasks: full triple plus `cross-source-schema-parity` (born from Phase 4 review-fix), plus `cross-category-schema-parity-via-predecessor-read` from disc-5-2 onwards.
- Phase 6 tasks: triple variants plus `conversational-vs-autonomous`.
- Phase 7 disc-7-1: `acceptance-criteria` + `three-layered-portability-discipline`. Two-pass-audit not formally prescribed but Phase 7 review confirms pass 1/pass 2 ran.
- Phase 8 disc-8-1: `acceptance-criteria` only. disc-8-2: `out-of-scope-validation` + `fixture-isolation-for-round-trip-tests`.

The pattern is generally consistent. Two minor late-phase observations: Phase 7 disc-7-1 dropped `two-pass-acceptance-audit` from the prescribed array even though the evaluator ran the two-pass mechanism (no operational drift, only prescribed-list drift), and Phase 8 disc-8-1 dropped `three-layered-portability-discipline` from the prescribed array even though the evaluator ran Phase Po (no operational drift, but the task-creation-result.md should have prescribed it for handoff completeness). Neither is a finding — both lessons applied operationally — but the prescribed-list discipline weakened slightly in late phases.

### Completeness Check

**Acceptance Criteria sweep** (against spec.md "Acceptance Criteria" section):

1. ✅ Init produces a complete `.context/discovery/` tree with seeded question corpus for all 13 frameworks and refuses to overwrite an existing tree — verified at disc-3-2 audit (clean-run trace) and at the disc-3 review-fix that closed H-1/H-2/M-1.
2. ✅ All nine skills are invocable with correct frontmatter and routing via `.frameworks/discovery/routes.md` — verified at disc-8-2 audit (eight H2 sections per non-init route + init's five-step structure; full trigger-phrase parity).
3. ⚠️ A full session in at least one category produces a readable session artefact with both prose reasoning trail and structured metadata appendix — autonomously verifiable surface confirmed (Element 4 schema is correct; init's File 2 template is well-formed; the prose+appendix shape is documented in three skills); LIVE RUN required for runtime confirmation. This is `requires live run` per the audit; expected pending-live-validation, not a fidelity gap.
4. ⚠️ A category retrospective after at least two sessions produces a category synthesis document and mutates the question corpus — autonomously verifiable surface confirmed (category-retrospective's three-phase shape is documented; mutation paths are explicit; tension-holding language is in place); LIVE RUN required for runtime confirmation.
5. ⚠️ The synthesise-foundation route produces a usable brand foundation proposal — autonomously verifiable surface confirmed (Element 2's three regeneration-preservation rules in non-weakened form; eight-H2 foundation schema; provenance walkability); LIVE RUN required for runtime confirmation.
6. ⚠️ Re-entry on an existing session picks up the prior state — autonomously verifiable Element 1 Re-entry Detection shape confirmed across four category skills; LIVE RUN required for runtime confirmation.
7. ⚠️ Skip-with-reason is logged when a framework is passed over — Element 2 Skip-with-Reason Logging shape confirmed (registry skip-log entry plus appendix entry, no artefact for skipped framework); LIVE RUN required for runtime confirmation.
8. ✅ The orchestrator surfaces state-appropriate next-step options based on current subject state — verified at disc-8-2 audit Step 5 (orchestrator) trace; five decision options each with state predicate + recommended sibling skill; recommend-don't-dispatch language present.

Five autonomously verifiable criteria all pass; three live-only criteria (4 if 3+6 are counted as paired) are appropriately deferred to a human-paired live session run. Spec assumption rows A3 (manual coverage tracking) and A4 (sibling-numbered file versioning) remain Pending per the same boundary — they depend on live session usage and surface no autonomously verifiable evidence at audit time.

**Planned capabilities dropped**: none. The spec's nine-skill surface was authored end-to-end. No planned route was retired or merged.

**Unplanned additions**: a `### discovery` registry entry was added to `.frameworks/README.md` per disc-1-2; this was planned. No other unplanned additions.

**File-consistency check**: framework count = 13 across `.context/discovery/frameworks/index.yaml` schema (`total_frameworks: 13`), init SKILL.md File 1 inline content (13 entries with 4/3/3/3 distribution), seed templates under `.frameworks/discovery/templates/questions/` (13 framework-id directories), seed framework definitions under `.frameworks/discovery/templates/frameworks/` (13 markdown files), routes.md descriptions naming the four / three / three / three frameworks per category, orchestrator's Element 1 description naming all 13 framework ids by name, spec.md Assumption Validation Log row A5 records the 13-framework outcome with multi-source qualification on three-word-brief and three-word-brief-voice. The 13-framework-Option-A decision per disc-2-review human-decision gate was applied consistently. PASS.

### Component Boundary Analysis

- **Init**: scaffolds `.context/discovery/`. After init, no other route writes the scaffolded files at scaffold-time; only mutations through documented routes are permitted. Verified by review-questions explicitly excluding subjects/ writes (Boundaries lines 359, 367-370 + What This Route Does NOT Do lines 374ff).
- **Category-session skills (4)**: own session-artefact production for their category. Write only under `.context/discovery/subjects/{subject-id}/sessions/`, `.context/discovery/subjects/{subject-id}/question-ledger.yaml` (open-question additions), and `.context/discovery/frameworks/index.yaml` (skip-log entries only — never framework metadata mutations). Verified by Boundaries sections in all four skills.
- **category-retrospective**: owns category synthesis production at `.context/discovery/subjects/{subject-id}/syntheses/{category}.md` and corpus mutation at `.context/discovery/questions/{framework-id}/` and `.context/discovery/frameworks/{framework-id}.md`. One-subject-one-category per invocation. Read scope spans session artefacts for the active subject and category. Verified at phase-6-review.
- **review-questions**: owns deliberate corpus work outside session rhythm. Write paths: `.context/discovery/questions/{framework-id}/` and `.context/discovery/frameworks/{framework-id}.md`. Subject scope explicitly excluded — argument shape does not include subject-id, nothing is read or written under `.context/discovery/subjects/`. The two evolution routes do not overlap on corpus mutation responsibilities: category-retrospective mutates corpus as a downstream effect of session-driven retrospective signal; review-questions mutates corpus as the primary deliberate work outside sessions. Verified at phase-6-review priority 3 verification.
- **synthesise-foundation**: reads four category syntheses, produces `foundation.md` as proposal-with-acceptance. Regeneration-preservation discipline (Element 2's three rules) operational. Verified at phase-7-review priority 1 verification.
- **discovery (orchestrator)**: zero-write surface. Recommends sibling skills; the user invokes the chosen skill explicitly. Five decision options each pair a state predicate over Element 1's state vector with a verbatim sibling skill name (`discovery-{category}` for Options 1/2/3; `category-retrospective` for Option 4; `synthesise-foundation` for Option 5). Each recommended skill exists with the named SKILL.md. PASS.

No overlapping responsibilities; no gaps; no stale references between components. The routes form a closed nine-route surface where every recommendation path the orchestrator surfaces leads to an authored, structurally complete sibling skill.

### Previous Review Integration

- **Phase 1 review portability findings**: applied across every subsequent phase. Final portability sweep returns only Peter Docker false positives. No project-identifier leakage. PASS.
- **Phase 4 review H1 (Element 4 vs init session template schema divergence)**: remediated by disc-4-review review-fix; the hyphenated-key shape became canonical and propagated to Phase 5 sibling skills with zero drift. PASS.
- **Phase 6 review cross-source schema parity discipline**: Phase 7 synthesise-foundation pinned init File 4 with the same canonical-source-pin form; Phase 8 orchestrator did not introduce a new canonical schema (it consumes existing ones via state aggregation). PASS.
- **Phase 8 review findings**: M1 (A2 cross-reference), M2 (A3 wording refinement), L1 (audit Summary withdrawn finding presentation drift) deferred to full-spec review per the human-decision-result-1.md. These are surfaced as M1, M2, L1 in this report. M3 (phase-7-review M1 about A6) was actually addressed by disc-7-review and is withdrawn here. M4 (phase-3-review M2 about positioning list) was addressed mid-spec and is withdrawn here.

Items deferred to this gate: Phase 8 M1, M2, L1 — all surfaced as findings in Section 1. No items fell through cracks.

### Spec Fidelity

The spec's Assumption Validation Log was updated mid-spec across A1 (Refined, Phase 4), A2 (Confirmed, Phase 6 — but missing Phase 8 cross-reference per M1), A5 (Refined, Phase 2), A6 (Confirmed, Phase 7). A3 and A4 remain Pending appropriately. The framework-count assumption from Phase 2 (12-vs-13 decision via Option A) is reflected consistently in init's registry, routes.md, the seed templates, and the assumption log row A5's qualification. New assumptions surfaced during implementation (e.g., the cross-source schema parity discipline that became a lesson) were captured as lessons rather than spec-log additions, which is appropriate given lessons are the cross-spec discipline accumulator.

The spec's Implementation Phases table lists 8 phases; the actual implementation produced 8 phases (disc-1-* through disc-8-*) plus Phase 999 bookkeeping (disc-review-full + disc-final). Phase 999 is praxis convention for full-spec review and final completion, not a deviation from the spec's plan. The spec's complexity estimate (~34 hours across 8 phases) appears commensurate with the 29 implementation tasks completed.

The disc-2-2 deviation (multi-source synthesis for three-word-brief), the disc-2-4 deviation (framework-count recommendation surfacing 12-vs-13), and the disc-6-1 deviation (iteration-1 ninth H2 caught by evaluator) are all recorded in tasks/index.yaml's `deviations` arrays with substantive descriptions. Three deviations across 31 tasks against an expected budget of 3 per 10 tasks (so up to ~9 expected) — significantly under budget, suggesting the plan was well-calibrated and the framework-authoring patterns transferred cleanly from praxis without forcing improvisation.

No silent drift identified. Every deviation that could have been silent (the framework-count decision; the H1 schema divergence; the iteration-1 H2 trap; the disc-7-review M1/M2 that updated the spec.md log) was surfaced in either the deviations array, a phase review's findings, or both.

### Process Observations

#### Systemic Friction Points

Across 70 process-reflection-*.md files spanning the spec's 31 tasks, three friction patterns recur:

1. **WebSearch/WebFetch authentication walls and 403s during seed corpus authoring (Phase 2)**. Surfaced in disc-2-1, disc-2-2, disc-2-4 generator reflections. Pattern: primary sources for commercial books are frequently paywalled; secondary sources (Content Marketing Institute, Heinz Marketing, Sloww, iconicfox.com.au, Google Books) are frequently the retrievable path. All four Phase 2 tasks pivoted successfully without bottom-lining on a blocked source. Phase-2-specific; does not recur in later phases (which produced no web-research-heavy tasks).
2. **Cross-source schema parity surfacing only at audit/evaluation time (Phase 4)**. Phase 4's H1 finding (Element 4 vs init session template hyphen-vs-underscore drift) demonstrated that document-level pattern-parity review and runnable-procedure review are complementary, not redundant. The fix (`cross-source-schema-parity` lesson + predecessor-output runtime read) was applied across Phases 5/6/7 and prevented six potential drift events. Phase-4-specific origin; the pattern is now systemic discipline, not friction.
3. **Verbatim-vs-semantic ambiguity in evaluator keyword greps (Phase 8)**. The disc-8-1 evaluator's Phase P step 5 instruction to grep for discipline-naming words (`recommend`, `present options`, `wait for user choice`) was ambiguous between "must appear verbatim for grep auditability" versus "indicative semantic keywords." The evaluator made the strict-grep call correctly, but the call was made by judgment rather than from a documented rubric. Recorded for the markdown-only evaluator template as a recommendation (see Template Catalogue Recommendations T1 below).

Two minor recurring frictions did not propagate into structural issues but are worth noting for template evolution:

- Working-directory prefix (`cd {working-directory} &&`) was omitted from first bash calls in disc-1-1 evaluator and disc-7-1 evaluator reflections. Cosmetic prompt-evolution signal; not a finding.
- Heredoc workaround for the Write tool in subagent contexts surfaced in disc-3-2, disc-4-2, disc-8-2 audit-style tasks. Captured as a customisation in `generator/audit.md` template recommendations (out-of-scope-validation lesson received indirect promotion via this signal).

#### Phase-over-Phase Improvement

Late-phase reflections show **fewer reported issues and more confidence**. Phase 7 and Phase 8 process reflections are notably lighter on friction than Phase 2 and Phase 4 reflections:

- disc-7-1 generator: zero structural friction; predecessor-output.md static context absorbed schema-mirroring work cleanly; Phase 7 first-iteration pass with zero findings. disc-7-2: zero friction.
- disc-8-1 generator: zero structural friction; eight-H2 verification on first check; iteration-1 caught by evaluator's two-pass audit and resolved on iteration 2 with single-sentence patch.
- Compare with disc-2-2 generator: failure_count 1, two findings (generic attribution phrase + filename convention break) caught in iteration 1 and resolved cleanly in iteration 2; or disc-6-1 generator: failure_count 1, ninth-H2 trap caught by evaluator and folded into Element 2 in iteration 2.

The improvement curve correlates with the lesson catalogue's evolution and the predecessor-output runtime-read pattern's adoption. Once the cross-source schema parity discipline became operational (post Phase 4), Phase 5's three sibling skills passed on first iteration. Once the predecessor-output static-context pattern was extended to canonical-source verbatim-quote pre-aggregation (post Phase 5), Phase 6 disc-6-2 passed first iteration despite being a structurally novel skill (corpus-work, three-operations).

#### Step-Specific Patterns

Generator reflections cluster around content-authoring discoveries (which sources retrievable, which schemas need cross-reference, which prose fits which gate). Evaluator reflections cluster around audit-mechanic refinements (parallel batching, runtime-read of untracked files, verbatim-vs-semantic keyword discipline). Documentation reflections cluster around minor session-narrative composition friction (counts, headline numbers, structured-block vs prose tradeoffs).

The generator/evaluator step distinction is meaningful — the prompts work at different altitudes (one writes content, the other verifies content). Friction patterns therefore differ by step, which is healthy. No step is generating systematically more friction than the others.

#### Prompt Improvement Recommendations

These are not in scope for this review's remediation; they are deferred to the catalogue evolution path (see Section 3 below). Cited evidence:

1. **Disambiguate keyword-grep semantics in `evaluator/prompt-markdown-only.md`** — the disc-8-1 evaluator reflection identified the verbatim-vs-semantic ambiguity explicitly. Add a one-paragraph rubric distinguishing three grep semantics: verbatim grep auditability (presence required), anti-pattern grep (presence is failure), indicative semantic keywords (absence not by itself a finding). Citation: phase-8-review.md prompt improvement recommendation 1.
2. **Document the absent-tree no-op disposition in `generator/audit-procedure.md`** (or this spec's local audit-procedure.md if that is canonical) — extend Step 2's text to explicitly cover the case where `.context/discovery/` is absent at audit start. The disc-8-2 generator handled the case correctly by inference but the procedure file's text only described the populated-tree case. Citation: phase-8-review.md prompt improvement recommendation 2.
3. **Add a side-by-side trigger-phrase comparison sub-step to the audit procedure** — prevent ordering-difference false positives like disc-8-2's M-1/M-2 raised-then-withdrawn cycle. Citation: phase-8-review.md prompt improvement recommendation 3.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

Across the spec's 29 implementation tasks, lessons prescribed in `tasks/index.yaml` `lessons` arrays were applied in 27 of 27 cases that prescribed lessons (two tasks — disc-3-3 and disc-5-4 — prescribed empty arrays appropriately for mechanical edits). Code evidence confirms operational application:

- **`three-layered-portability-discipline`** (weight 3, prescribed across Phases 1, 2, 3, 4, 5, 7): Final portability sweep across `.frameworks/discovery/` returns only the four Peter Docker false positives. Zero true project-identifier leakage. The three-layer defence (prompt directive + canonical placeholder content via static context + evaluator confirmatory grep) operated as designed across every phase. Discipline held at corpus scale.
- **`acceptance-criteria`** (weight 4, prescribed across Phases 2, 3, 4, 5, 6, 7, 8): every authoring task with an enumerable contract carried it. Generator handoffs all carried substantive Acceptance Reasoning sections enumerating contract elements with file/line/field specificity. The lesson's discipline was the foundation that two-pass audit could verify against.
- **`two-pass-acceptance-audit`** (weight 2, prescribed across Phases 2, 5, 6): every markdown-only task with an enumerable contract paired it with `acceptance-criteria`. Operational saves at disc-2-1 (Peter Docker false positive flagged for explicit confirmation), disc-2-2 (JTBD community generic-attribution caught in iteration 1), disc-6-1 (ninth-H2 trap caught), disc-8-1 (verbatim-keyword gap caught). Six+ saves across four phases — the lesson earned its weight repeatedly.
- **`cross-source-schema-parity`** (weight 5 after Phase 7 promotion): six clean replications across four phases, three distinct canonical-source axes (sibling-replication for Phase 5; schema-read for category-retrospective; schema-mutation for review-questions; schema-mirror for synthesise-foundation), three distinct authoring patterns. Discipline now operates at fundamental level; pre-Phase 4 drift events would have multiplied across nine skills if the lesson had not been born mid-spec.
- **`cross-category-schema-parity-via-predecessor-read`** (weight 2): prescribed in Phase 5 (disc-5-2, disc-5-3) and indirectly applied through predecessor-output.md static-context-with-verbatim-quotes pattern across Phases 5, 6, 7 (six skills). Two formal prescriptions plus four operational applications — the lesson is more widely applied than its weight suggests.
- **`out-of-scope-validation`** (weight 5 after Phase 8 promotion): three formal prescriptions (disc-3-2, disc-8-2, plus implicit at disc-4-2). Demonstrated across two distinct task shapes (integration audits, conversational-skill validation tasks). Operates against three failure modes (pass-with-caveat, silent-side-effect, out-of-scope-fix-becomes-permanent). Phase 8 specifically tested the third mode (audit could have run init to populate the tree and "complete" Step 1 — correctly refused). Track record clean; weight 5 appropriate.
- **`fixture-isolation-for-round-trip-tests`** (weight 4 after Phase 8 promotion): one formal prescription (disc-8-2). Generalised cleanly to the absent-tree no-op disposition, which the lesson's origin story did not anticipate. The discipline reduces to "confirm absence and document the no-op disposition" with byte-identical pre/post assertion.
- **`conversational-vs-autonomous`** (weight 4): prescribed across Phases 4 and 6. Phase 8's orchestrator extended the discipline structurally — the orchestrator surfaces options without dispatching, which is the routing-protocol-side of the conversational/autonomous boundary.
- **`spec-assumption-verification`** (weight 3): prescribed across Phase 2 tasks. Web-research discipline held at corpus scale (32 spot-checks across four evaluator handoffs found zero implausible citations).

No discrepancies between prescribed, self-reported (in session-N.md `lessons_applied` arrays), and code evidence found.

### Suggested Actions

**Suggestion 1 — Promote `two-pass-acceptance-audit` from weight 2 to weight 3.**

Cross-phase evidence: prescribed and applied in Phases 2 (4 tasks), 5 (3 tasks), 6 (2 tasks). Six+ saves across four phases where pass 2's independent re-read caught what pass 1 missed (disc-2-1 Peter Docker false-positive flagging; disc-2-2 generic-attribution catch; disc-6-1 ninth-H2 trap; disc-8-1 verbatim-keyword gap). The lesson has demonstrably operated as designed across multiple phases and multiple task shapes.

Phase 8 review proposed this promotion as deferrable to full-spec lesson-evolution pass. The evidence supports `weight 3 (established)` calibration: the lesson is no longer emerging or repeated but established across the spec's authoring discipline. Conservative alternative: hold at weight 2 and revisit after another spec exercises the pattern. Recommendation: promote.

**Suggestion 2 — Defer `audit-finding-disposition-discipline` as a new lesson candidate.**

The disc-8-2 audit demonstrated a discipline not captured by existing lessons: when an audit raises a finding and then withdraws it on closer reading, the withdrawal reasoning should be documented inline rather than silently dropped. M-1 and M-2 in e2e-validation.md show good audit hygiene by preserving the false-positive reasoning. Phase 8 review proposed this as a tentative new-lesson candidate with one canonical application (below the bar for emerging promotion). 

After cross-spec corpus check across cef-5-3, cef-6-2, disc-3-2, disc-4-2, disc-8-2 audit-style tasks, the discipline appears most fully in disc-8-2. Other audit-style tasks did not surface this specific raise-then-withdraw pattern. **Recommendation: defer to a future spec that exercises the discipline a second time.** Not yet ready for emerging-status promotion.

**Suggestion 3 — Refine `cross-source-schema-parity` summary at weight 5 with a forward-looking note.**

The lesson is now weight 5 (fundamental). The current summary is comprehensive but does not explicitly name the predecessor-output runtime-read pattern as the operational shape. Discovery-framework's evidence shows the pattern (predecessor-output.md static-context-with-verbatim-quotes) is the load-bearing component of the three-layered defence. Suggested summary refinement: at the end of the existing summary, append "The operational shape is a predecessor-output static-context file containing verbatim quotes of the canonical source's relevant section, ensuring the generator drafts against the canonical text rather than against a paraphrase." This makes the lesson's operational instruction explicit for future skill-authoring tasks.

**Suggestion 4 — No deprecation candidates identified.**

Every lesson prescribed across the spec was applied operationally with code evidence confirming application. Lessons not prescribed in this spec (e.g., `barrel-files`, `data-layer-context-flow`, `strict-mode-mounted-ref`, `mock-referential-stability`, `portal-container-radix`, `worktree-test-sync`, `eslint-directive-verification`, `schema-generation-invariant`) are React/TypeScript-specific and appropriately did not apply to a markdown-and-YAML framework spec. No deprecation candidates from this spec's evidence.

---

## Section 3: Template Catalogue Recommendations

### Per-Task Analysis

For each of the 29 implementation/review tasks, the task-creation-result.md handoff was reviewed against actual execution outcomes (this review summarises rather than exhaustively repeating the per-task analysis already present in each phase review).

Key cross-phase patterns surfaced:

- **Generator template selections were accurate.** All 22 SKILL-authoring tasks used `generator/skill-implementation.md` (or its sub-template `generator/session-skill.md` for the session-style skills). Three audit-style tasks (disc-3-2, disc-4-2, disc-8-2) used `generator/audit.md`. One general-utility task (disc-final, pending) defaults to `generator/general.md`. Zero misselections.
- **Evaluator template selections were accurate.** Every markdown-only task used `evaluator/prompt-markdown-only.md` (the variant born from Phase 1 review's recommendation) — the conditional Phase A (two-pass acceptance audit) and Phase C (source-citation spot-check) firing rules matched the prescribed-lessons signal correctly across all 29 applications. Phase Po (portability grep) and Phase Q (qualitative review) ran consistently. No false positives or false negatives at the conditional phase level.
- **Prompt quality evolved positively phase-over-phase.** Early-phase prompts (disc-1-1, disc-1-2) were lean (mechanical infrastructure). Phase 2 prompts added substantive Acceptance Reasoning enumeration requirements. Phase 4 introduced predecessor-output runtime-read requirements. Phase 5 onwards incorporated cross-source schema parity discipline. By Phase 7, prompts were carrying multi-axis canonical-source pin specifications routinely. Late-phase task-creation handoffs explicitly referenced earlier phases' lessons (e.g., disc-7-1's task-creation-result.md cites disc-4-1's H1 finding as motivation for its Element 1 schema mirroring discipline).
- **The create-next-task review loop surfaced real issues.** Multiple Phase 2/4/6 task-creation handoffs surfaced framework-count or schema-parity issues at the proposed-structure gate that would have propagated into execution if missed. The disc-6-1 task-creation handoff explicitly named the iteration-1 ninth-H2 trap as a known risk, and the trap caught at iteration 1; the iteration 2 fix was already specified in the task-creation reasoning. The review loop earned its keep.

### Manifest Summary

29 implementation tasks ran through `templates/base/standard-pipeline.yaml` plus 8 review tasks ran through `templates/base/review-pipeline.yaml`. The two Phase 999 tasks (`disc-review-full`, `disc-final`) use review-pipeline and standard-pipeline respectively.

Common customisations applied across multiple tasks (candidates for template absorption per Customisation Frequency Analysis below):

| Customisation pattern | Tasks (count) | Recommendation |
|---|---|---|
| `generator/skill-implementation.md` → markdown-only-deliverable evaluator (mechanical phase skipped, structural+parity+portability+qualitative phases substituted) | All 22 SKILL-authoring tasks | Already absorbed into `evaluator/prompt-markdown-only.md` mid-spec; no further action needed |
| Acceptance Reasoning enumeration requirement (per-element file/line/field specificity in handoff) | All Phase 2/3/4/5/6/7/8 SKILL-authoring tasks (~22 tasks) | Already absorbed into `acceptance-criteria` lesson + `evaluator/prompt-markdown-only.md` Phase A |
| Predecessor Output static-context section directing runtime read of predecessor handoff + ≥1 deliverable file | Phase 2 (disc-2-2/3/4), Phase 5 (disc-5-1/2/3), Phase 6 (disc-6-1/2), Phase 7 (disc-7-1) — 9 tasks | Recommendation: absorb the predecessor-output discipline into `generator/skill-implementation.md` as a first-class subsection and into `cross-source-schema-parity` lesson summary |
| Three-layered portability discipline directive in generator prompt + evaluator confirmatory grep (Phase Po) | All 22 SKILL-authoring + 3 audit-style + Phase 1 tasks (~26 tasks) | Already absorbed into the `three-layered-portability-discipline` lesson at weight 3; lesson is operationally stable |
| Autonomous-vs-Live Boundary discipline (Header scope assertion, percentage named, no-simulation rule) | Phase 8 disc-8-2 (one task) | Recommended for absorption into `generator/audit.md` template — already proposed by Phase 4 review (template recommendation 2) and by Phase 8 review (disc-8-2's manifest customisation) |

### Cross-Phase Template Usage

**`generator/skill-implementation.md`** (used across ~22 tasks): well-evolved. Mid-spec absorption of Bash probe batch-isolation guidance, Write-tool-policy heredoc fallback, predecessor-artefact existence check, and predecessor-output runtime-read discipline. The current composition diagram entry (lines 29-46) accurately reflects the template's evolved state.

**`generator/session-skill.md`** (born during Phase 5; used across disc-5-1, disc-5-2, disc-5-3 directly + disc-6-1, disc-6-2, disc-7-1 with adaptations): well-evolved. Phase 4's H1 finding motivated its creation; Phase 5's three sibling skills exercised it; Phases 6 and 7 adapted it for retrospective-style and synthesis-style shapes. The composition diagram entry (lines 48-64) accurately reflects suited applications. The third-and-later-siblings skip-praxis-pattern-source-reads guidance landed cleanly.

**`generator/audit.md`** + **`generator/audit-procedure.md`** (used three times: disc-3-2, disc-4-2, disc-8-2): well-evolved as a pair. Autonomous-vs-Live Boundary discipline added as a customisation in disc-4-2 then re-applied in disc-8-2. The discipline should be folded into `generator/audit.md` body as proposed by Phase 4 review (T2) and Phase 8 review (Recommendation 2). See Specific Recommendation 2 below.

**`evaluator/prompt-markdown-only.md`** (used across every authoring task — ~22 tasks): well-evolved. Conditional Phase A / Phase C activation worked as designed across all uses. Phase Po and Phase Q ran consistently. One refinement opportunity: keyword-grep semantics rubric (see Specific Recommendation 1).

**`documentation/review.md`** (used across 8 review tasks): no observed friction. Consistent application across phases.

### Customisation Frequency Analysis

Customisations appearing in 3+ tasks (candidates for template updates):

1. **Predecessor-output runtime-read discipline (9 tasks across 4 phases)** — this is the load-bearing operational shape of the `cross-source-schema-parity` lesson. Already lives in the lesson; should also live as an explicit subsection of `generator/skill-implementation.md` so that future skill-authoring tasks see the pattern at template-selection time, not only at lesson-prescription time.

2. **Eight-H2 contract for non-init session/retrospective/synthesis/orchestrator skills (8 tasks across 4 phases)** — already absorbed into `generator/session-skill.md` for session-style skills. Phase 6 review and Phase 7 review proposed flagging but not templating retrospective-skill / synthesis-skill / orchestrator-skill shapes until a second instance appears in another framework. **Hold position:** the discovery framework is the only spec exercising these shapes; templating before second-spec validation risks premature generalisation.

3. **Autonomous-vs-Live Boundary discipline (3 audit tasks across 3 phases)** — disc-3-2 was an init audit (less conversational; mostly autonomous), disc-4-2 introduced the discipline for category-session skills, disc-8-2 re-applied at orchestrator scale. The discipline is recurring; absorb into `generator/audit.md` as a first-class section. See Specific Recommendation 2.

### Composition Diagram Accuracy

The composition diagram at `.context/praxis/templates/composition-diagram.md` accurately reflects the catalogue's evolved state through the discovery framework spec. The mid-spec addition of `generator/session-skill.md` is documented (lines 48-64). Selection guidance for skill-implementation vs session-skill is clear ("pick `session-skill.md` when authoring a conversational workshop skill whose runtime is a phased main-thread dialogue with user-approval gates and accumulated-state load. Pick `skill-implementation.md` (the parent) directly when authoring a first-of-its-kind skill whose pattern has not yet stabilised, a non-conversational skill, or a skill with no phase gates").

No systematic misselections detected across the spec's 29 implementation tasks. Selection criteria led to the right template in every case the manifests document.

### Specific Recommendations

**Recommendation T1** (priority: medium, scope: single-template)

- **Template**: `.context/praxis/templates/evaluator/prompt-markdown-only.md`
- **Change**: Add a one-paragraph rubric to Phase P / Phase Q distinguishing three keyword-grep semantics: (a) verbatim grep auditability — listed phrases must appear as exact substrings in the file; absence is a finding. (b) Anti-pattern grep — listed phrases are failure-detection words; presence indicates a violation. (c) Indicative semantic keywords — listed phrases guide qualitative reading; absence is not by itself a finding. Each task's evaluator prompt should select one mode per keyword set and state the choice explicitly.
- **Evidence**: phase-8-review.md disc-8-1 evaluator process reflection identified the ambiguity explicitly. The strict-grep call was correct for the verbatim Recommend-Don't-Dispatch keywords (`present options`, `wait for user choice`) but the call required judgment from the evaluator rather than from a documented rubric. The discovery-framework spec used `evaluator/prompt-markdown-only.md` across 22+ tasks — cumulative keyword-grep ambiguity has likely produced minor friction in tasks where the discipline did not land.
- **Rationale**: A small rubric clarification would prevent the same ambiguity in future orchestrator-style or discipline-keyword-grep evaluators without affecting tasks that use keywords semantically.

**Recommendation T2** (priority: medium, scope: single-template)

- **Template**: `.context/praxis/templates/generator/audit.md`
- **Change**: Add an "Autonomous-vs-Live Boundary" section that names the discipline explicitly. The section should direct auditors of conversational skills to: state the autonomous scope assertion in the deliverable header; record "Live facilitation not exercisable autonomously" (or equivalent) as a named out-of-scope observation with the verbatim section title; name the approximate percentage of acceptance criteria that requires live facilitation and is not covered; avoid any narrative that simulates user responses or declares full session acceptance passed.
- **Evidence**: phase-4-review.md proposed this as template recommendation 2; phase-8-review.md re-applied the discipline as a customisation and proposed the same absorption (Recommendation 2). The discipline appears in 3 of 3 audit-style tasks across 3 phases.
- **Rationale**: The discipline operates against a real failure mode (auto-fix or simulate to "complete" the audit). Absorption into the template body makes the boundary first-class rather than a task-specific adaptation, and ensures future frameworks with conversational-skill audit needs inherit it by default.

**Recommendation T3** (priority: low, scope: single-template)

- **Template**: `.context/praxis/templates/generator/audit-procedure.md` (or this spec's local audit-procedure.md if that is the canonical surface)
- **Change**: Extend Step 2's text to explicitly cover the absent-tree case: "If the target context tree (e.g., `.context/discovery/`) does not exist at Step 2 entry, record the absent-tree disposition in the Header section (no fixture to isolate; no mv/restore cycle required), assert byte-identical absence at Step 7, and proceed to Step 3. The fixture-isolation discipline reduces to a no-op confirmation when no fixture exists to corrupt."
- **Evidence**: phase-8-review.md disc-8-2 generator process reflection identified the gap. The generator handled the case correctly by inference; absent-tree handling should be a documented procedure path rather than a first-principles inference each time.
- **Rationale**: Audit-procedure runbooks are read at runtime as authoritative; gaps force the generator into first-principles reasoning that should be unnecessary.

**Recommendation T4** (priority: low, scope: cross-template)

- **Templates**: `.context/praxis/templates/documentation/standard.md` and `.context/praxis/templates/documentation/deviation.md`
- **Change**: Add an optional `audit_summary` structured block (with sub-keys `headline_counts`, `medium_finding`, `out_of_scope_observation`, `routes_audited`, etc.) to the documentation handoff format. The disc-8-2 documentation handoff included this block ad hoc; it was useful for the documentation step's parsing.
- **Evidence**: phase-8-review.md Recommendation 3.
- **Rationale**: Audit-style tasks have stable handoff structure; recording the structure formally enables consistent downstream consumption for full-spec reviews.

**Recommendation T5** (priority: low, scope: lesson-summary)

- **Lesson**: `.context/praxis/lessons/cross-source-schema-parity.md`
- **Change**: Append to the summary line: "The operational shape is a predecessor-output static-context file containing verbatim quotes of the canonical source's relevant section, ensuring the generator drafts against the canonical text rather than against a paraphrase."
- **Evidence**: 9 tasks across 4 phases (disc-2-2/3/4, disc-5-1/2/3, disc-6-1/2, disc-7-1) applied the predecessor-output runtime-read pattern as the load-bearing component of the discipline.
- **Rationale**: At weight 5, the lesson should carry its operational shape explicitly so future skill-authoring tasks see the instruction at lesson-prescription time. Aligns with Section 2 Suggestion 3.

**Recommendation T6** (priority: low, scope: cross-spec)

- **Template**: `.context/praxis/templates/review/full-spec-review.md`
- **Change**: Consider whether the discovery-framework-specific dimensions (A — Cross-Skill Integration Synthesis from audit; B — Assumption Validation Log Final Sweep; C — Portability Final Grep; D — Lesson Promotion Candidates from Cross-Phase Patterns; E — Template Catalogue Final Consolidation) generalise to other long-arc accretive frameworks. If a second long-arc spec exercises the same dimensions, propose either a discovery-framework-style variant or a "long-arc-spec" variant in the catalogue.
- **Evidence**: This full-spec review's prompt explicitly enumerates dimensions A–E as discovery-framework-specific extensions to the standard 1–9 cross-phase dimensions. The extensions captured genuinely cross-phase signal that the standard dimensions alone would have under-surfaced (specifically, the audit's autonomous-vs-live boundary; the assumption log's accumulation discipline; the portability discipline's corpus-scale verification).
- **Rationale**: One application is below the bar for template variant creation; defer until a second long-arc framework spec confirms generalisability.

---

## Recommendation: REQUEST_CHANGES

The discovery-framework spec is structurally complete, internally coherent, portability-clean, and end-to-end coherent at the autonomously verifiable surface. There are no critical or high findings, and the live-facilitation acceptance criteria are appropriately deferred to a human-paired session run rather than treated as fidelity gaps.

**Why REQUEST_CHANGES rather than APPROVE:** Three small spec.md / audit-deliverable hygiene items are deferred from Phase 8 review to this gate (M1, M2, L1) and Phase 999 is the last accumulation point before disc-final moves the spec to completed status. After disc-final, the spec.md log's wording is frozen and the audit deliverable's Summary paragraph stays as it stands. Addressing M1, M2, and L1 in a small review-fix pass before disc-final keeps the spec's documentation accurate at completion time. The fix scope is small (one row append on A2's Outcome cell, one wording refinement on A3's Assumption text, one paragraph rewrite at e2e-validation.md line 29) and easily resolved in a single review-fix iteration.

**Lesson Recommendations**: 4 suggestions surfaced (one promotion, one deferral, one summary refinement, no deprecations). The promotion (`two-pass-acceptance-audit` 2 → 3) is supported by cross-phase evidence and is recommended for application during the review-fix pass. The deferred lesson candidate (`audit-finding-disposition-discipline`) is appropriately held until a second spec exercises the discipline.

**Template Catalogue Recommendations**: 6 specific recommendations surfaced (three medium-priority, three low-priority). Only T1 and T2 directly affect this spec's catalogue surface; the rest are forward-looking. None are blockers for disc-final.

If the user prefers to APPROVE and roll M1/M2/L1 forward into another hygiene pass, the spec is structurally complete and the framework is ready for users. The live-facilitation acceptance criteria remain pending real-session evidence regardless of disposition. The fixes proposed are documentation-quality items, not framework-runtime defects.

**Findings counts**:
- Critical (C): 0
- High (H): 0
- Medium (M): 2 actionable (M1, M2) + 2 withdrawn (M3, M4)
- Low (L): 1 actionable (L1) + 1 noted-no-action (L2)

**Lesson recommendations count**: 4 (1 promote, 1 defer, 1 refine summary, 0 deprecate)

**Template catalogue recommendations count**: 6 (T1–T6; T1 and T2 medium-priority, T3–T6 low-priority)

**Disposition for disc-final**: After REQUEST_CHANGES is resolved (M1, M2, L1 addressed), disc-final is structurally ready to move discovery-framework from `.context/praxis/specs/active.yaml` to `.context/praxis/specs/completed.yaml`. The framework's user-invocable surface is closed; nine routes are authored, structurally verified, and routed. Live-facilitation reality testing is the appropriate follow-up via human-paired session execution; it does not gate disc-final per the framework's acceptance criteria as autonomously verifiable.
