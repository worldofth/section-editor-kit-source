# Code Review: discovery-framework-v2 — Phase 6: End-to-end behavioural validation

## Summary

Phase 6 closed cleanly. df2-6-1 exercised three conversational scenarios (Scenario 1 — fresh `test-v2-fresh` orchestrator dispatch with ikigai acceptance; Scenario 2 — `wp-component-editor` post-completion orchestrator dispatch resolving to the three-options shape; Scenario 3 — discovery-framework SKILL re-entry probe against `cx-journey` with v1+v2 present) and recorded PASS verdicts under all three acceptance criteria with verbatim source citations. Six Assumption Validation Log rows transitioned with grounded rationale (A1, A2, A3, A4, A7 → Confirmed; A5 → Refined with explicit counterexample about `identity.md`'s Character paragraph reading as lifecycle-meta rather than identity-specific coaching); A6 was correctly left at its Phase-5 Confirmed status. No SKILL prose fixes landed — the `test-failures-never-out-of-scope` lesson applied in preventive mode, and the scenario chain held without corrective action. The `test-v2-fresh` scaffold was removed at scenario close; only `wp-component-editor/` remains under `.context/discovery/subjects/`. All four Phase-6-bearing spec Acceptance Criteria clauses transitioned to MET. The independent layer-3 backstop in Appendix A confirms the recording chain (quote-source, content-surface source, re-entry sort, recording-vs-execution drift, cross-layer count parity) is intact. Cross-spec residue ripgrep for `question-ledger` and `discovery-identity` returns zero hits in `.frameworks/discovery/`. Recommendation: APPROVE.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.context/praxis/specs/discovery-framework-v2/tasks/df2-6-1/generator/validation-evidence.md` | New file — three scenario sections (setup, dispatch with verbatim response, observation checklist, acceptance simulation/decline-all/stop-at-routing, acceptance criterion, cleanup) + cross-scenario observations section | Faithful recording. Source quotes verified verbatim against `identity.md`, `value-proposition-v1.md`, `cx-journey-v2.md`. Cross-scenario gate-count discussion is explicit about the spec's Problem Statement reading versus a strict reading; conclusion is grounded. |
| `.context/praxis/specs/discovery-framework-v2/spec.md` | Six AVL rows updated (A1-A5, A7) with Current Status, Validated When (Phase 6), Validation Method (specific scenario citations), and Outcome (substantive rationale); A6 unchanged | All transitions grounded with specific scenario evidence; Refined A5 carries a substantive counterexample naming what the source paragraph describes versus what it does not describe. |
| `.context/praxis/specs/discovery-framework-v2/progress/session-013.md` | New session file documenting scenarios, AVL transitions, deviations (none), SKILL fixes (none), lessons applied, files changed, AVL audit conclusion | Comprehensive; reproduces the per-row audit verdicts so the closure is auditable from the session alone. |
| `.context/praxis/specs/discovery-framework-v2/progress/index.yaml` | total_sessions 12 → 13, last_session 12 → 13, session 13 entry appended with task_id df2-6-1, status passed, lessons_applied [test-failures-never-out-of-scope] | Consistent with session file. |
| `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml` | df2-6-1 status pending → passed, next_task → df2-6-review | Standard. |
| df2-6-1 handoffs (`generator-result-1.md`, `evaluator-result-1.md`, `documentation-result-1.md`, three process-reflection files, handoffs/index.yaml) | New files | Standard pipeline shape. |
| df2-6-1 prompts (`generator/prompt.md`, `generator/predecessor-output.md`, `generator/scenario-procedures.md`, `evaluator/prompt.md`, `documentation/prompt.md`) | New files | Authored by predecessor task-creation; not under review here. |
| df2-6-review prompts (`review/prompt.md`, `review/human-decision.md`, `review/review-fix.md`, `documentation/prompt.md`, `handoffs/task-creation-result.md`, `manifest.yaml`, `index.yaml`) | New files | Authored by the same task-creation pass that scaffolded this review. |
| `.frameworks/discovery/routes/discovery/SKILL.md`, `.frameworks/discovery/routes/discovery-framework/SKILL.md` | Not modified by Phase 6 | Confirmed via `git diff eb733bcc..HEAD --stat` — only generator/evaluator/documentation prompt files and df2-6-1 deliverables in the diff. No SKILL prose fixes landed (consistent with the recorded preventive-mode application). |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | Phase 6 validations array is empty (markdown deliverable + AVL edits) |
| Lint | N/A | Phase 6 validations array is empty |
| Tests | N/A | Phase 6 validations array is empty (Phase Behavioural-S in evaluator is the load-bearing verification surface) |
| Build | N/A | Phase 6 validations array is empty |

## What's Good

- **Verbatim recording discipline held across all three scenarios.** Independent A.1 (identity.md), A.2 (value-proposition-v1.md), and A.3 (cx-journey-v2.md) cross-checks all confirm verbatim match against source files. The generator did not paraphrase the orchestrator's or discovery-framework SKILL's prose; what is recorded in validation-evidence.md is what the SKILL prose would produce.
- **Refined verdict carries a substantive counterexample.** A5's Outcome column explicitly names what `identity.md`'s Character paragraph describes (long-arc accretion, re-entry-as-first-class, write/read scope) versus what it does NOT describe (what identity-as-a-discovery-vector centres versus positioning/audience/messaging vectors). This is the gold standard for a Refined verdict — wiring is correct, source paragraph is the refinement surface, and the refinement surface is precisely named.
- **Cross-scenario gate-count discussion is grounded, not hand-waved.** Scenario 1's apparent strict-reading-vs-runbook-reading tension is resolved by quoting the spec's Problem Statement framing (v1 friction = three orchestrator-and-category-skill gates; v2 collapse removes those gates; the discovery-framework SKILL's Phase 1 gate is load-bearing for re-entry per the SKILL's own contract). The discussion is recorded in validation-evidence.md, in the generator-result handoff, and in the session-013 prose — three independent surfaces all reach the same grounded conclusion.
- **Decline-all simulation in Scenario 2 is a useful additional discipline beyond the prompt's minimum.** Element 2's no-auto-dispatch contract was exercised explicitly, not just inferred.
- **Stat-precision discipline is explicit.** Most-recently-modified artefact resolved via `stat --format='%y %n'` (nanosecond precision) rather than `ls -lt` or `stat --format='%Y %n'` (epoch seconds, which would have been ambiguous across the 3.3ms-spread mass-edit commit). The evaluator's process-reflection flags this discipline as worth surfacing in the runbook explicitly.
- **Cleanup verified independently.** `ls /data/projects/wp-component-editor/.context/discovery/subjects/` at review time shows only `wp-component-editor/` — `test-v2-fresh/` is absent. No subjects-tree pollution carried forward.
- **A6 was correctly preserved.** The Phase 5 Confirmed status on A6 was not re-edited from Phase 6 evidence, honouring the prompt's explicit boundary.
- **AVL Validation Method columns cite specific scenarios, not gestures.** No row uses boilerplate "all scenarios passed"; each names the load-bearing scenario by number and observation.
- **No SKILL prose modifications.** The `test-failures-never-out-of-scope` discipline did not require corrective application because the SKILL prose held under exercise. The generator-result handoff and session-013 are explicit that this was preventive-mode application, not absence of application.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1 — `scenario-procedures.md` Step 5 gate-count phrasing ambiguity (documentation refinement, downstream).** The Scenario 1 "at most one user-input gate to the first ikigai question" phrasing is structurally ambiguous against the discovery-framework SKILL's own load-bearing Phase 1 gate. The generator's resolution (grounded in the spec's Problem Statement) is sound, but the ambiguity will re-surface for any future re-execution of df2-6-1 against an evolved tree. Recommended remediation: `scenario-procedures.md` could disambiguate by stating "user-input gates between orchestrator invocation and the framework-SKILL's Phase 1 dispatch surface" rather than "to the first framework question." This is recorded as a documentation refinement opportunity in both the validation-evidence.md cross-scenario observations and the generator process-reflection; no action required in this review. (Severity: Low — ambiguity is recoverable by reading the spec; the framework's behaviour is unchanged.)

**L2 — `stat` precision convention is implicit.** The Behavioural-S2 prompt names `stat -c "%Y %n"` (epoch seconds) per the user-memory convention, but Phase 6 required `%y` (human-readable with nanosecond precision) because all 14 artefacts were mass-edited within a 3.3-millisecond window. The evaluator's process-reflection flagged this; the recommended fix is to specify `stat --format='%y %n'` explicitly in `scenario-procedures.md` Step 5 / Step 7 and in any future evaluator prompt that audits most-recently-modified artefact selection. (Severity: Low — recovered by reading the generator's recorded approach; the discipline is auditable.)

### Process Observations

#### Common Friction Points

The three process-reflection files surface two patterns:

- **Gate-count phrasing in Scenario 1 (generator).** The runbook's compact "at most one gate" phrasing collided with the discovery-framework SKILL's load-bearing Phase 1 gate. The generator resolved this by reading the spec's Problem Statement and explicit framing in validation-evidence.md; the cost was approximately three minutes of reasoning. Future generators re-running this scenario will encounter the same ambiguity unless the runbook is revised.
- **Stat precision (evaluator).** The Behavioural-S2 prompt suggests `stat -c "%Y %n"` (epoch seconds) per user-memory convention, but the mass-edit commit's 3.3-ms spread requires the nanosecond form `stat --format='%y %n'`. The evaluator had to switch precision to match the generator's recording; this is a runbook-and-prompt update opportunity.

The documentation step recorded no friction.

#### Effective Patterns

Cross-cutting effective patterns from the three process-reflections:

- **Verbatim recording-from-SKILL-prose.** The generator's recording of orchestrator and discovery-framework SKILL responses was straightforward because each SKILL's prose is detailed enough that the main-thread runtime reconstruction is unambiguous in tone, structure, and content. The verbatim discipline was easy to apply.
- **Manual scaffolding-and-cleanup for test-v2-fresh.** Setup and cleanup ran cleanly in one attempt each. `ls` verification confirmed cleanup without retry.
- **Single-replacement AVL edit.** The seven-row AVL table was uniquely identifiable as `old_string` in one Edit call; no rebound or partial-match issues.
- **Independent stat verification.** The evaluator's independent `stat --format='%y %n'` run confirmed `value-proposition-v1.md` as most-recently-modified in one tool call.
- **Parallel input file reads.** The documentation step's parallel reads (prompt, generator-result, evaluator-result, progress index) succeeded on first attempt.

#### Prompt Improvement Recommendations

Two specific changes would reduce friction in any re-execution:

- **`scenario-procedures.md` Scenario 1 Step 5 phrasing.** Replace "at most one user-input gate to the first ikigai question" with "at most one user-input gate between orchestrator invocation and the framework-SKILL's Phase 1 dispatch surface." This makes the criterion's intent explicit (the framework-SKILL's internal Phase 1 gate is load-bearing for re-entry and is structurally orthogonal to the orchestrator-surface gates the criterion targets).
- **Evaluator prompt's Behavioural-S2 stat command.** Replace `stat -c "%Y %n"` (epoch seconds) with `stat --format='%y %n'` (human-readable with nanosecond precision). The mass-edit-commit pattern at df2-2-1 close produces sub-second timestamp spreads that the epoch form cannot distinguish.

Both recommendations are downstream documentation refinements; they do not require action in this review.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

`test-failures-never-out-of-scope` (weight 5) was prescribed at the df2-6-1 task level. It applied in **preventive mode** per the generator-result handoff and session-013. The load-bearing application was the verbatim-recording discipline (record orchestrator and discovery-framework SKILL responses as the SKILLs would actually produce them per their prose, with sentence-bound extraction from real source files; the verbatim discipline is what protects against false-green verdicts). The Scenario 1 gate-count discussion is the second load-bearing application: a strict reading could have manufactured a FAIL verdict; the chosen reading was grounded in the spec's Problem Statement and the SKILL's own load-bearing contract, surfaced explicitly in validation-evidence.md rather than hidden. Corrective mode (fix SKILL prose after scenario failure) was not triggered — no scenario surfaced a SKILL prose failure.

The git diff confirms no SKILL prose changes (no edits to `.frameworks/discovery/routes/discovery/SKILL.md` or `.frameworks/discovery/routes/discovery-framework/SKILL.md`), consistent with the recorded preventive-mode application. The recording in validation-evidence.md confirms all three scenarios PASSed without intervention. No discrepancy between the recorded lesson application and the code evidence.

### Suggested Actions

Phase 6's deliverable surfaced three candidate new lessons. Reviewer judgment:

- **Conversational-skill validation pattern (candidate, recommend codification).** The main-thread-generator pattern (generator runs in the main conversation thread, not as a subagent, because the SKILLs under test are themselves main-thread conversational facilitations) is a project-novel architectural departure. The discipline of recording verbatim responses-as-the-SKILL-prose-would-produce-them, cross-checking against source files at three independent layers (generator, evaluator, review), and resolving criterion-ambiguity by grounding in the spec's Problem Statement rather than the local runbook reading is reusable. **Recommend codifying as a new lesson.** Candidate id: `conversational-skill-validation-discipline`. Weight 3 (established) is appropriate — the pattern is at least the second instance in this project (Phase 6 of discovery-framework-v2 + future audit-style validations against conversational SKILLs).
- **Simulating-user-input discipline (candidate, do not codify yet).** The discipline of choosing canonical short-affirmatives for acceptance simulations, naming decline-all paths explicitly, and stopping at routing for probe scenarios is useful but is contained inside the conversational-skill-validation lesson above. Codifying separately would over-fragment. **Defer until a second instance demands separation.**
- **AVL closure-audit pattern (candidate, do not codify yet).** The discipline of requiring per-row Refined/Invalidated counterexamples, demanding specific scenario citations for Confirmed verdicts, and per-row OK/THIN/WRONG audit verdicts is well-contained inside the `phase-review.md` template's Appendix B prescription (and the parallel discipline in `documentation/deviation.md` Step 3a). **Defer; this is a template concern, not a lesson concern.**

Recommend one new lesson codified post-review: `conversational-skill-validation-discipline` (weight 3, category process).

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**df2-6-1 prompt effectiveness.** The generator prompt's main-thread-execution discipline with explicit boundaries (no subagent dispatch; immutable wp-component-editor artefacts; immutable framework registry/definitions/questions/category guidance; no A6 re-edit) was load-bearing. The two static context files (`generator/predecessor-output.md` and `generator/scenario-procedures.md`) carried the runbook content effectively — the generator's process-reflection confirms predecessor reads were sufficient via the briefing rather than requiring direct handoff reads. The Step 4 failure handling embedded the `test-failures-never-out-of-scope` corrective-mode discipline with named likely-failure SKILL files; corrective mode was not triggered, but the embedding meant the generator had the discipline available if needed.

**Generator prompt issues.** Two friction points (gate-count phrasing in scenario-procedures.md Step 5; stat precision in the evaluator prompt's Behavioural-S2) are documented above. Neither was load-bearing — both were resolved within the task — but both are documentation refinement opportunities surfaced by the generator and evaluator process-reflections respectively.

**Evaluator prompt effectiveness.** Phase Behavioural-S (the load-bearing verification surface unique to Phase 6) caught what it was designed to catch: it confirmed the quote-source for Scenario 1 verbatim, independently verified the most-recently-modified artefact for Scenario 2, confirmed Scenario 3's re-entry sort, verified all six AVL Phase-6 rows carry specific scenario citations, and confirmed cleanup. Phase Po was correctly skipped per the project-bound-deliverable contract. Phase P (Pattern-Parity) verified the SKILL files' structural shape against the recorded responses with no divergence found.

**Documentation prompt effectiveness.** Step 3a (AVL audit) was the load-bearing closure surface and produced an explicit per-row audit verdict table in session-013. Step 3b (Deviation Meta-Counter) was a no-op (no `budget_counted: true` entries), correctly skipped. Step 5 (Diagrams) was correctly skipped per the spec's Diagram Impact section.

**Validations accuracy.** Empty validations array is correct — the deliverable is markdown + AVL edits + optional SKILL fixes (also markdown). Phase Behavioural-S in the evaluator is the load-bearing verification surface; the standard validation gates would only verify TypeScript / build correctness, which is not what Phase 6 is testing. The evaluator caught what Behavioural-S was designed to catch.

**df2-6-review prompt effectiveness.** The four Phase 6-specific appendices (A: Behavioural-Evidence Reconciliation; B: AVL Closure Audit; C: SKILL-Fix Disposition; D: Spec-Level Acceptance Closure) layered correctly after Section 3 and before the final Recommendation. The base template's three-section spine was preserved verbatim. The four-appendix shape did not balloon into pseudo-spine sections (Appendices A and D required the most page-weight; B's per-row audit table is mechanically concise; C was N/A and short).

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| df2-6-1 | base/standard-pipeline.yaml | 9 customisations | Conversational-vs-autonomous departure in generator (main-thread execution, no subagent dispatch); Phase Behavioural-S added to evaluator with five sub-checks (quote-source verification, content-surface source verification, re-entry sort verification, AVL grounded-citation verification, cleanup verification) |
| df2-6-review | base/review-pipeline.yaml | 7 customisations | Four Phase 6-specific appendices (Behavioural-Evidence Reconciliation; AVL Closure Audit; SKILL-Fix Disposition conditional; Spec-Level Acceptance Closure); three non-negotiable review-fix boundaries (validation-evidence.md correctable but not deletable; immutable session artefacts; AVL Invalidations escalated not executed) |

### Pattern Observations

The four-appendix layered-after-spine shape was first seen in the Phase 1 and Phase 3 reviews of this spec and is now used three times (Phases 1, 3, 6). The base template's "Phase-Specific Adaptation" section is the canonical anchor; the worked examples are accumulating across this spec.

The conversational-vs-autonomous departure in the generator template was a first-of-kind for the project at this scope. The departure is recorded explicitly in the task manifest's customisations list, in the generator prompt's role statement, in the predecessor-output.md briefing, and in the generator-result handoff's deviations section. The shape — main-thread execution + verbatim source recording + three-layer cross-check (generator → evaluator → review) — is reusable for any conversational SKILL validation.

The evaluator prompt's Phase Behavioural-S extension is a candidate for codification. The five sub-checks (quote-source verification against named source file; content-surface source verification against most-recently-modified artefact; routing-sort verification; AVL grounded-citation verification; cleanup verification) are a coherent unit applicable to any phase whose verification surface is recording-vs-source cross-checking.

### Specific Recommendations

Three candidate template catalogue additions surfaced. Reviewer judgment:

- **`generator/conversational-validation.md` — recommend authoring (or extending `general.md`).** The conversational-skill validation pattern is reusable; a future spec validating another conversational SKILL family would benefit from a dedicated generator template with the main-thread-execution discipline, the verbatim-recording contract, the simulated-user-input vocabulary, and the cross-layer reconciliation pointers all in one place. The lighter alternative is a Conversational-vs-Autonomous Validation section appended to `general.md` rather than a separate file. Either works; recommend the section-in-general.md path because the pattern is closely related to general.md's existing role as "tasks not matching other categories." **Recommend: append a Conversational-vs-Autonomous Validation section to `general.md`.**
- **`evaluator/behavioural-evidence-audit.md` — recommend authoring (or extending `prompt-markdown-only.md`).** The five-sub-check Phase Behavioural-S extension is a coherent unit. The lighter alternative is an extension to `prompt-markdown-only.md` documenting Phase Behavioural-S as an optional phase with the five sub-check pattern. Either works; recommend the extension-to-prompt-markdown-only.md path because the Phase Behavioural-S surface is closely related to the markdown-only deliverable shape. **Recommend: extend `prompt-markdown-only.md` with an optional Phase Behavioural-S section, citing Phase 6 of this spec as the worked example.**
- **Phase-Specific Adaptation reuse-guidance in `phase-review.md` — recommend adding Phase 6 as a worked example.** The base template's "Phase-Specific Adaptation" section currently names the four-appendix shape pattern without a Phase 6-class worked example (behavioural-validation phases). Adding Phase 6 as a worked example would give future task authors a concrete reference for the appendices-after-spine extension shape applied to behavioural-validation phases. **Recommend: add Phase 6 worked example to `phase-review.md`'s Phase-Specific Adaptation section.**

All three recommendations are downstream template authoring opportunities; they do not block this review's APPROVE.

---

## Phase 6-Specific Analyses

### Appendix A — Behavioural-Evidence Reconciliation

#### A.1 Scenario 1 category-excerpt quote-source

The generator quoted Scenario 1 observation #4: *"Discovery is a long-arc accretion process rather than a single-shot exercise; re-entry is a first-class concern of this category, not an edge case."* Independent read of `.context/discovery/categories/identity.md` line 5 confirms verbatim match (including semicolon placement and "not an edge case" close). The sentence is the opening sentence of the `## Character` paragraph in that file. Quote attribution accurate; source is the correct file. **No finding.**

#### A.2 Scenario 2 content-surface source-artefact

Independent `stat --format='%y %n'` run at review time:

```
2026-06-04 09:35:14.067944249 +0100  value-proposition-v1.md
2026-06-04 09:35:14.064610881 +0100  three-word-brief-voice-v1.md
2026-06-04 09:35:14.064610881 +0100  three-word-brief-v1.md
2026-06-04 09:35:14.064610881 +0100  storybrand-v1.md
2026-06-04 09:35:14.064610881 +0100  jobs-to-be-done-v1.md
```

`value-proposition-v1.md` is most-recently-modified by ~3.3ms over the next-newest group, matching the generator's independently-determined result. The generator's recorded content-surface excerpt: *"This value-proposition session continues the messaging category for the WP Component Editor subject, with the dev as customer (matching the dev-as-hero protagonist choice from storybrand-v1.md) and the editor's well-served experience positioned as one of the dev's gains rather than as a parallel canvas."*

Independent read of `value-proposition-v1.md` lines 3-8 confirms the first sentence of the top prose paragraph (the paragraph under the H1 `# Session: value-proposition — wp-component-editor — v1`, before any H2 sub-headings) is verbatim against the recorded excerpt, with markdown emphasis (`**dev as customer**`) normalised to plain text and the backtick reference to `` `storybrand-v1.md` `` normalised to plain text (the text `storybrand-v1.md` is retained, the backticks are not). The normalisation is documented in the generator's observation note. The named artefact matches the actually-most-recently-modified artefact. **No finding.**

#### A.3 Scenario 3 re-entry sort

`ls /data/projects/wp-component-editor/.context/discovery/subjects/wp-component-editor/sessions/cx-journey-v*.md` returns exactly two paths: `cx-journey-v1.md` and `cx-journey-v2.md`. The generator's Phase 1 output identifies v2 as latest (the `(the latest version)` annotation appears next to v2) and presents three routing options as `Continue v2` / `Fresh v3` / `Switch framework`. The Phase 1 output closes with "Wait for user to explicitly choose Continue, Fresh v3, or Switch." All three required options are present; v2 is correctly identified as latest; no "Continue v1" or other misidentification. **No finding.**

#### A.4 Recording-vs-execution drift spot-check

Spot-checked Scenario 2's orchestrator response (the longest recorded response, per Appendix A's guidance) against the orchestrator SKILL prose. The SKILL's "Lazy-Walk Suggestion Flow" section explicitly states: *"There are no phase gates numbered 1, 2, or 3. Context loads once in Context Loading on Startup; the state summary, content-surface excerpt, and suggested-next-framework arrive in a single orchestrator response."* The recorded Scenario 2 response is one continuous block — state summary, content-surface excerpt, three-options shape, and explicit "I do not auto-dispatch any of these — you choose" close all in one orchestrator turn. No acknowledge-gate between the state summary and the three-options shape. The SKILL's Element 1 step 6 prose names "regenerate the foundation against current syntheses (a `synthesise-foundation` invocation), deepen a framework via a fresh `v{n+1}` re-entry (a `discovery-framework` invocation with a chosen framework-id), or open a new subject (init or external subject creation)" — the recorded response's three options (a)/(b)/(c) match these three verbatim in shape and dispatch surface naming. No divergence between SKILL prose contract and recorded response. **No finding.**

#### A.5 Cross-layer count parity

Per-scenario verdict comparison between the generator's validation-evidence.md and the evaluator's Phase Behavioural-S:

| Scenario | Generator verdict | Evaluator verdict | Parity |
|---|---|---|---|
| Scenario 1 | PASS | Pass (no Phase Behavioural-S Critical/High finding; Behavioural-S1 confirmed quote-source verbatim) | OK |
| Scenario 2 | PASS (three sub-criteria all pass) | Pass (Behavioural-S2 confirmed content-surface source independently) | OK |
| Scenario 3 | PASS (four sub-criteria all pass) | Pass (Behavioural-S3 confirmed re-entry sort independently) | OK |

No divergence between generator-recorded and evaluator-confirmed verdicts. The verdict chain is consistent. **No finding.**

**Appendix A audit table:**

| Sub-audit | Status | Finding |
|---|---|---|
| A.1 Scenario 1 quote-source | Pass | None |
| A.2 Scenario 2 content-surface source-artefact | Pass | None |
| A.3 Scenario 3 re-entry sort | Pass | None |
| A.4 Recording-vs-execution drift | Pass | None |
| A.5 Cross-layer count parity | Pass | None |

### Appendix B — Assumption Validation Log Closure Audit

#### A1 — One shared SKILL handles all 13 frameworks without category-conditional branching

Spec.md row at Confirmed. Validation Method cites Scenarios 1 and 3 (ikigai dispatch against test-v2-fresh, identity category; cx-journey re-entry probe against wp-component-editor, audience category) plus a ripgrep against the SKILL file for `if category`, `category ==`, `switch.*category`, `case.*identity\|positioning\|audience\|messaging` returning zero matches. Independent verification: `grep -E "if category|category ==|switch.*category|case.*identity"` against `.frameworks/discovery/routes/discovery-framework/SKILL.md` returns zero hits. The SKILL reads the `category` field from the registry to surface in Phase 1's confirmation line — but does not branch facilitation logic on the value. Per-framework variance lives in the loaded framework definition's `## Facilitator notes` section as the spec's Architecture Overview prescribes. **OK** — status appropriate; rationale grounded with specific scenarios + ripgrep verification.

#### A2 — Registry order + user-deviation-by-naming preserves the facilitation signal

Spec.md row at Confirmed. Validation Method cites Scenario 1's fresh-subject orchestrator suggestion (ikigai by registry order, with sentence excerpt from `identity.md`'s `## Character` section). Outcome explains the v1 Phase 2 framework-filter-and-ordering gate's role (justifying why ikigai is the right opener) is now carried inline by the orchestrator's Element 1 step 3 read of `identity.md`. The recording in validation-evidence.md Scenario 1 dispatch confirms the orchestrator surfaces the registry-order ikigai suggestion with the category-character excerpt in one block; user "yes" acceptance triggered dispatch without re-prioritisation or a separate ordering gate. **OK** — status appropriate; rationale grounded with specific scenario observation.

#### A3 — Single-most-recent artefact content-surface is enough for re-entry grounding

Spec.md row at Confirmed. Validation Method cites Scenario 2's content-surface extraction against wp-component-editor identifying `value-proposition-v1.md` (most-recently-modified by 3.3ms over the next-newest) and surfacing its first-sentence excerpt verbatim. Outcome explains the extracted sentence was grounded (correct file, correct top-paragraph extraction, sentence-bound) and re-grounding-useful (named framework, subject, protagonist choice). The recording in validation-evidence.md Scenario 2 confirms this. **OK** — status appropriate; rationale grounded.

A note: the spec's "What We Don't Know" section explicitly framed A3 as "Default for v1 is single-most-recent; if re-entry into a stale subject feels under-grounded in practice, revisit at the per-category extraction shape." The Confirmed verdict implies the single-most-recent shape was adequate at full-corpus close in this scenario. A future re-validation against a stale subject (one where months have passed since the last session) could surface different evidence; that is the Review Triggers escalation path, not a Phase 6 finding.

#### A4 — V1-format artefacts remain readable under v2 without subject-side migration

Spec.md row at Confirmed. Validation Method cites Scenario 2's content-surface extraction against v1-format `value-proposition-v1.md` and Scenario 3's discovery-framework SKILL re-entry probe against v1-format `cx-journey-v1.md` and `cx-journey-v2.md`, both parsing YAML appendices including `re-entry-markers` and `session-retrospective-notes` correctly. Outcome explains the v1 session artefact format (H1 + prose section + separator + YAML appendix) survived unchanged and that the `skipped-frameworks` field present in cx-journey-v2.md's appendix (historical v1 data) was ignored by the v2 SKILL parser as the spec's Data Models section prescribes. The recording in validation-evidence.md confirms this across both scenarios. **OK** — status appropriate; rationale grounded with two scenarios.

#### A5 — Per-category guidance Character + Default ordering preserves coaching value

Spec.md row at **Refined**. Validation Method cites Scenario 1's orchestrator-surfaced sentence excerpt from `identity.md`'s `## Character` paragraph: *"Discovery is a long-arc accretion process rather than a single-shot exercise; re-entry is a first-class concern of this category, not an edge case."* Outcome explains the excerpt is usable as a coaching signal (orients the user to the category's character before the framework session begins) but reads as a meta-paragraph about the framework's lifecycle rather than as identity-category coaching specifically. The Outcome quotes the source excerpt and names what the paragraph describes (long-arc accretion, re-entry-as-first-class, write/read scope) versus what it does NOT describe (what identity-as-a-discovery-vector centres versus positioning/audience/messaging vectors). The counterexample is substantive and on point. The Refined verdict is appropriate: the SKILL wiring is correct (orchestrator surfaces the excerpt as designed), the source paragraph is the refinement surface (it could be deepened with category-distinguishing content). This is named as a documentation refinement opportunity for a future `identity.md` edit, not a v2 architectural concern. **OK** — status appropriate; rationale grounded with explicit counterexample.

#### A6 — Init's only behavioural change is dropping question-ledger seed plus adding the four categories seeds

Spec.md row at Confirmed with Validated When "Phase 5" and a substantive Outcome quoting the df2-4-1 + df2-5-1 file edits. The row was Confirmed at Phase 5 (df2-5-review). Phase 6 did not re-edit this row — confirmed by reading the spec.md and the validation-evidence.md cross-scenario observation that confirms A6 was checked but not modified. The Phase 5 Confirmed status carries forward correctly. **OK** — status appropriate; rationale carried from Phase 5; no Phase 6 re-edit.

#### A7 — Lazy context loading at each layer's bounded read scope produces working orchestrator-to-framework-SKILL handoff

Spec.md row at Confirmed. Validation Method cites both Scenario 1 and Scenario 2 with specific read-scope observations (Scenario 1: orchestrator read only registry + sessions-glob + syntheses-listing + foundation-existence-check + one category guidance file; Scenario 2: orchestrator read only registry + 14-artefact glob + syntheses listing + foundation check + one most-recent-artefact top paragraph; no framework definitions or question corpora pre-loaded in either scenario; after dispatch, discovery-framework SKILL loaded bounded scope — one framework definition + one question index + one prior-artefact YAML appendix). Outcome explains each layer's read scope held its documented bounds across both scenarios; the handoff between the two layers is a slash-command surface (`/discovery discovery-framework {subject-id} {framework-id}`) carrying positional arguments, with no shared in-memory state — the artefact file on disk is the only "return value" surface, as the spec's Architecture Overview prescribes. **OK** — status appropriate; rationale grounded with specific read-scope observations across two scenarios.

#### Per-row audit verdict table

| Row | Status | Validation Method | Audit verdict | Finding |
|---|---|---|---|---|
| A1 | Confirmed | Scenarios 1 + 3 + ripgrep verification | OK | None |
| A2 | Confirmed | Scenario 1 — registry-order + category excerpt | OK | None |
| A3 | Confirmed | Scenario 2 — content-surface extraction with stat-precision evidence | OK | None |
| A4 | Confirmed | Scenarios 2 + 3 — v1-format readability across both | OK | None |
| A5 | Refined | Scenario 1 — category excerpt + counterexample (what paragraph describes vs. does not) | OK | None |
| A6 | Confirmed (Phase 5) | Phase 5 evidence carried forward; not re-edited by Phase 6 | OK | None |
| A7 | Confirmed | Scenarios 1 + 2 — bounded read-scope across both layers | OK | None |

**Appendix B verdict:** All seven rows OK. No findings.

### Appendix C — SKILL-Fix Disposition

**N/A — no SKILL fixes applied; the prescribed `test-failures-never-out-of-scope` lesson applied in preventive mode.**

The generator-result handoff records zero in-scope SKILL fixes. The validation-evidence.md confirms all three scenarios reached PASS verdicts under their acceptance criteria without intervention. Git diff `eb733bcc..HEAD` includes no changes to `.frameworks/discovery/routes/discovery/SKILL.md` or `.frameworks/discovery/routes/discovery-framework/SKILL.md`. The audit trail is consistent: no failure observation, no fix, no re-run. C.1, C.2, C.3 sub-audits are vacuously satisfied.

### Appendix D — Spec-Level Acceptance Closure

The spec.md Acceptance Criteria block contains seven clauses. Phase 6 closes four specifically; the remaining three were closed by Phases 1-5.

**Criterion 1** (Phase 1 closure — discovery-framework SKILL exists with frontmatter, takes `{subject-id} {framework-id}` positional arguments, conducts re-entry probe + workshop + artefact write + commit, no category-conditional branching): **MET** at Phase 1 close. Confirmed by Phase 1 review (`reviews/phase-1-review.md`) and re-confirmed independently in this review's Appendix A.4 + Appendix B A1.

**Criterion 2** (Phase 2 closure — discovery orchestrator SKILL is rewritten to: load registry + state surface + content-surface; single-response state-summary + content-surface + suggested-next; dispatch on acceptance; deviation handling; between-framework handoff; category-retrospective and synthesise-foundation suggestions at appropriate state; three-options shape at full corpus close; registry-shape validator): **MET** at Phase 2 close. Confirmed by Phase 2 review and re-confirmed independently in this review's Appendix A.4 spot-check against the SKILL prose.

**Criterion 3** (Phase 3 closure — four per-category guidance files exist with H1 + `## Character` + `## Default ordering` shape): **MET** at Phase 3 close. Confirmed by Phase 3 review (`reviews/phase-3-review.md`) and re-confirmed in this review's Appendix A.1 verbatim read of `identity.md`.

**Criterion 4** (Phase 5 closure — init seeds four category files and excludes question-ledger.yaml; otherwise behaviourally unchanged): **MET** at Phase 5 close. Confirmed by Phase 5 review (the df2-5-review commit `eb733bcc` carries "Mark Phase 5 review passed (REQUEST_CHANGES remediated)") and re-confirmed in this review's A6 audit (Appendix B).

**Criterion 5** (Phase 5 closure — four `.frameworks/discovery/routes/discovery-{identity,positioning,audience,messaging}/` directories removed via `git rm -r`; `.frameworks/discovery/routes.md` rewritten to six routes): **MET** at Phase 5 close. Confirmed by Phase 5 review and re-confirmed by the cross-spec residue check below.

**Criterion 6** (Phase 4 closure — ripgrep across `.frameworks/discovery/`, `.context/discovery/templates/`, `.context/discovery/frameworks/` for deleted concepts returns zero matches): **MET** at Phase 4 close. Confirmed by Phase 4 review and re-confirmed by the cross-spec residue check below.

**Criterion 7** (Phase 6 closure — three behavioural-scenario outcomes + AVL row-transition criterion):

- *"fresh-subject orchestrator invocation reaches the first ikigai question with at most one user-input gate when the user accepts the suggestion"* — **MET**. Scenario 1's PASS verdict (per the runbook-author reading consistent with the spec's Problem Statement framing) confirms exactly one user-input gate between orchestrator invocation and the discovery-framework SKILL's Phase 1 dispatch surface (the user's "yes" acceptance). The framework-SKILL's Phase 1 internal gate is structurally orthogonal (load-bearing for re-entry per the SKILL's own Phase-Gated Session Flow contract). Documentation refinement opportunity on the criterion's phrasing is recorded (L1) but does not invalidate the outcome.
- *"wp-component-editor orchestrator invocation surfaces the three-options shape and successful content-surface extraction from at least one real v1 artefact"* — **MET**. Scenario 2's PASS verdict confirms the three-options shape surfaced with options (a)/(b)/(c) per Element 1 step 6 and the content-surface extraction successfully pulled the first sentence of the top prose paragraph of `value-proposition-v1.md` (the most-recently-modified artefact, verified by independent stat).
- *"framework SKILL re-entry probe against cx-journey correctly identifies the two existing versions and presents routing options"* — **MET**. Scenario 3's PASS verdict confirms the SKILL identified both v1 and v2, sorted v2 as latest, and presented Continue v2 / Fresh v3 / Switch framework as three distinct routing options with explicit "Wait for user to explicitly choose Continue, Fresh v3, or Switch" close.
- *"All seven Assumption Validation Log rows transition Pending → Confirmed, Refined, or Invalidated by spec close based on Phase 5 and Phase 6 outcomes"* — **MET**. Appendix B confirms all seven rows transitioned: A1-A5 + A7 via Phase 6 evidence; A6 via Phase 5 evidence. All audit verdicts OK.

**Cross-spec residue check:**

- `rg -F "question-ledger" .frameworks/discovery/` returns zero hits.
- `rg -F "discovery-identity" .frameworks/discovery/` returns zero hits.

No live residue. Both sweep concepts are clear of `.frameworks/discovery/`.

**Phase 6 closure verdict:** all four Phase-6-bearing acceptance criteria (Scenario 1, Scenario 2, Scenario 3, AVL closure) are MET. Cross-spec residue clean. APPROVE-eligible from Appendix D.

---

## Recommendation: APPROVE

The validation chain is intact across all three layers (generator recording in validation-evidence.md → evaluator Phase Behavioural-S → reviewer Appendix A). AVL closure is grounded — six Phase-6-bearing rows transitioned (A1, A2, A3, A4, A7 to Confirmed; A5 to Refined with substantive counterexample); A6 carries Phase 5 evidence unmodified. All four Phase-6-bearing acceptance criteria are MET. No SKILL fixes were applied — the `test-failures-never-out-of-scope` lesson applied in preventive mode and the SKILL prose held under exercise. Cross-spec residue checks for `question-ledger` and `discovery-identity` in `.frameworks/discovery/` return zero hits. Cleanup of `test-v2-fresh/` is independently verified — only `wp-component-editor/` remains under `.context/discovery/subjects/`.

Two Low findings (gate-count phrasing ambiguity in `scenario-procedures.md` Step 5; `stat` precision implicit in the evaluator prompt's Behavioural-S2) are documentation refinement opportunities surfaced by the generator and evaluator process-reflections respectively. Neither is load-bearing; both were resolved within the task. Recommended remediation is downstream and does not block APPROVE.

Three template catalogue recommendations and one new lesson candidate (`conversational-skill-validation-discipline`) surfaced. These are downstream codification opportunities for the next composition-patterns pass; they do not block APPROVE.

Phase 6 closes the discovery-framework-v2 spec's behavioural-validation gate. The spec is ready for `df2-review-full` (full-spec review) and `df2-final` (spec completion).
