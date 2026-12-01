## Session 2 - 2026-08-03T14:30:00Z DEVIATION SESSION

### Task: cg-1-2 - work-next main-thread execution branch for flagged co-authoring/pause steps (A1 reality-test)
**Status**: passed
**Complexity**: 4hr
**Type**: deviation

### What was done

Implemented the main-thread co-authoring/pause execution branch in work-next that runs flagged steps inline with per-turn human pause-loop. The implementation:

- Split `#### E. Launch the subagent` in `/data/projects/wp-component-editor/.frameworks/praxis/routes/work-next/SKILL.md` into E.1 (autonomous dispatch, prior content preserved verbatim) and E.2 (new main-thread execution for `type: human` / `type: co-authoring`)
- Added a `### Main-thread pause-loop (\`type: co-authoring\`)` subsection under `## Control Flow` in work-next/SKILL.md
- Extended the Rule-4 "only stoppers" sentence to name `type: human`/`type: co-authoring` steps alongside the pre-existing `human-decision` name-convention stopper
- Updated `/data/projects/wp-component-editor/.frameworks/praxis/diagrams/orchestrator-control-flow.md` with `CHECK_TYPE`, `MAIN_THREAD_EXEC`, and `LOOP_DECISION` nodes inside the `step_loop` subgraph
- Updated `/data/projects/wp-component-editor/.frameworks/praxis/diagrams/task-execution-pipeline.md` with a new `Human` participant and an alternative main-thread path block (present → wait → loop on `decisions.continue` → record → resume)

The implementation leaves every unflagged step's autonomous fire-and-forget dispatch byte-for-byte unchanged. E.1 is entered whenever `type` is absent, which remains every step in every pipeline that exists today. The branch entry is gated strictly on presence: "When `type` is absent, follow E.1 below — nothing changes."

### Deviations from Plan

**Expected approach:**
The plan's `cg-1-2` description called for implementing the main-thread co-authoring branch "that runs flagged steps inline with per-turn human pause-loop" without specifying details about the flag's exact semantics or the execution-branch shape.

**Reality required:**
Two runtime divergences surfaced during implementation and were incorporated in-scope:

1. **Pre-existing Mermaid parse failure fixed in scope.** The `task-execution-pipeline.md` diagram contained a pre-existing lexer-breaker (a literal `;` inside a `Note` label) that failed `@mermaid-js/mermaid-cli` parsing. Per lesson `test-failures-never-out-of-scope` (weight 5), a failing validation gate — even one classified as baseline/pre-existing — is not passable-through. The generator fixed it in scope with a one-character edit (`;` → `,`), preserving the sentence's meaning exactly, and re-ran the parse check: clean.

2. **Folded `type: human` into E.2 alongside `type: co-authoring`, rather than restricting the new branch to `co-authoring` only.** The task prompt's own framing states cg-1-2 "partly completes work-next" because human-decision main-thread mechanics "only really exist in the audit route today," and cg-1-1's schema formally documents `type: human` as a value in the same field alongside `type: co-authoring` (the "richer sibling" relationship the spec names explicitly). Writing the branch as "if `type` is present at all → main-thread; `co-authoring` loops, `human` is one-shot" is a faithful, minimal realisation of "identified by the flag/step-type cg-1-1 defined" (cg-1-1 defined three values under one field, not one), and it is purely additive: no currently-authored task-folder pipeline sets `type: human` today (the review pipeline's `human-decision` step is recognised by step-name convention, a separate mechanism left untouched), so this addition changes zero existing behaviour.

**Why the deviations:**
- Deviation 1: Pre-existing baseline failure; a discipline (test-failures-never-out-of-scope) mandates fixing it rather than reporting it through.
- Deviation 2: The spec's own framing treats human-decision as a sibling that work-next should handle. The generator judged this addition in-scope because it does not touch any Sections-NOT-to-TOUCH area, does not weaken any existing discipline, and is purely additive.

**What assumption was wrong:**
No assumption about flag name/semantics was wrong. The handoff's "Predecessor Output runtime-read" section confirms zero drift between cg-1-1's claims and the live deliverables — the flag field is `type`, the values are `human`, `orchestrator`, `co-authoring`, default-absent semantics hold exactly as documented.

**What this teaches us:**
- The inert-by-default guarantees for the flag hold — unflagged steps are unchanged, the new branch is unreachable for any pipeline that exists today.
- Baseline validation failures are not negotiable even when pre-existing — the harness's test-failures-never-out-of-scope discipline is in force across the whole pipeline, not just new-code paths.
- Schema parity across sources (task-folder-schema.md, co-authoring-pipeline.yaml, work-next/SKILL.md, the two diagrams) is maintained byte-for-byte.

**Impact on remaining tasks:**
No impact on remaining Phase 1 tasks (cg-1-1 is closed; cg-1-review is the next human-decision gate). The A1 reality-test procedure handed forward to cg-1-review remains unchanged by these deviations — the procedure tests both the no-pause case (existing standard pipeline) and the flagged pause-and-resume case (co-authoring pipeline), and both test surfaces remain as specified.

### Disposition Shifts

**Reinforced patterns:**
- Inert-by-default semantics for opt-in flags: the new main-thread execution branch is purely additive and does not perturb any existing pipeline's behaviour.
- Cross-source parity discipline: `co-authoring` (hyphenated, byte-identical) appears consistently across five files — task-folder-schema.md, co-authoring-pipeline.yaml, work-next/SKILL.md, orchestrator-control-flow.md, task-execution-pipeline.md.
- Predecessor-output runtime-read: the handoff read cg-1-1's generator-result-1.md plus live deliverables, confirmed zero drift between claim and reality, and cited the read explicitly.

**Challenged patterns:**
None. The two deviations (baseline Mermaid fix, human-decision folding) both supported the spec's stated intent rather than challenging it.

**New patterns emerged:**
- Baseline validation failures (in this case, a pre-existing Mermaid parse error) are within-scope fixes under the test-failures-never-out-of-scope discipline. The harness's validation gates are non-negotiable; they apply to baseline code as much as new code.
- Schema field folding (putting multiple step-type values into a single `type:` field and branching on presence + value) is cleaner than a parallel boolean flag and keeps the dispatch logic simple.

### Validations

- Mermaid parse: PASS (both `orchestrator-control-flow.md` and `task-execution-pipeline.md` produce valid SVG via @mermaid-js/mermaid-cli)
- Cross-source schema parity: PASS (`co-authoring` hyphenated consistently in all five files)
- Inert-by-default: PASS (unflagged steps unchanged; E.1 is prior E content verbatim; `standard-pipeline.yaml` and `evaluator-first-pipeline.yaml` untouched, never set `type` field)
- Structural verification: PASS (evaluator confirmed scope containment, pattern-parity, and hand-off of A1 reality-test procedure)

### Assumption Validation Log Audit

Reviewed `spec.md` Assumption Validation Log (rows A1–A5). This task ships the implementation and structural verification of A1 (inert-by-default) but does NOT run the behavioural proof.

**A1 Disposition:**
**Current Status**: Remains Pending. The enablement code exists and is structurally verified (the flag field is present, the inert-by-default dispatch is correctly gated on presence, unflagged steps run unchanged), but the behavioural proof (existing standard pipeline runs unchanged with no pause; a flagged step pauses+loops+resumes) has not yet run. Per the task prompt, the behavioural reality-test runs main-thread at the cg-1-review human-decision step.

**Validation Method**: Structural verification via `git diff`, cold-read pre-flight, cross-source five-file grep, and Mermaid parse self-check. Behavioural validation deferred to cg-1-review.

**Outcome**: Code is ready for the main-thread reality-test. The inert-by-default shape is structurally sound; the test procedure is concrete and executable (see Coordination Notes below).

**Other rows (A2–A5)**: No colour for these rows this phase. They remain Pending and do not change.

### Coordination Notes

COORDINATION-NOTE (closed: cg-1-review): [cg-1-2] Assumption A1 reality-test execution — A1 (inert-by-default) remains Pending and awaits behavioural proof at the cg-1-review main-thread gate. The concrete, executable procedure from the generator handoff should be run then: (1) pick an existing task using the flat `pipeline:` dialect with no `type` field (e.g., cg-1-1's own `index.yaml`) and confirm no main-thread pause; (2) author or simulate a throwaway task-folder using `co-authoring-pipeline.yaml` as template, run `/praxis work-next`, and confirm no-dispatch / present-and-wait / loop-on-continue (at least once) / resume-on-satisfied; (3) record the verdict against A1 in `spec.md`'s Assumption Validation Log, citing task IDs and transcript excerpts for both legs.

### Lessons Applied

- **cross-source-schema-parity** (weight 5): Applied. Five-file grep confirms `co-authoring` (hyphenated, consistent spelling) appears in task-folder-schema.md, co-authoring-pipeline.yaml, work-next/SKILL.md, orchestrator-control-flow.md, and task-execution-pipeline.md. Parity table in generator handoff.
- **handoff-runtime-read** (weight 5): Applied. The generator read cg-1-1's `generator-result-1.md` plus live `task-folder-schema.md` and `co-authoring-pipeline.yaml`, confirmed zero drift, and cited the runtime-read explicitly in the Acceptance Reasoning section.
- **deterministic-dispatch-vs-dynamic-execution** (weight 3): Applied. E.1 explicitly framed as "deterministic autonomous dispatch" and E.2 as "dynamic main-thread execution." Diagrams render the two as visually distinct paths (LAUNCH_AGENT node vs. MAIN_THREAD_EXEC node with no subagent participant).
- **test-failures-never-out-of-scope** (weight 5): Applied. The generator fixed the pre-existing Mermaid lexer-breaker (`;` → `,` in task-execution-pipeline.md) rather than reporting the parse-check failure as "baseline, not my problem." Re-ran the parse check: clean.
- **conversational-skill-validation-discipline** (weight 4): Applied. The generator did not attempt to fabricate or simulate the A1 behavioural reality-test; instead handed a concrete, executable procedure forward to the cg-1-review main-thread gate.
- **agent-git-discipline** (weight 3): Applied. No `git add`/`git commit` run at any point in the generator phase.

### Next action

- cg-1-review main-thread human-decision gate: execute the concrete A1 reality-test procedure from the Coordination Notes above.
- Update A1 status in `spec.md`'s Assumption Validation Log to `Confirmed` (if both no-pause and flagged-pause tests pass), `Refined` (if evidence suggests a qualification), or `Challenged`/`Invalidated` (if evidence contradicts the assumption).

### Diagram evaluation

**content-piece-flow.md**: This diagram is at prescriptive status and was not edited by cg-1-2. The generator's work modified the two framework diagrams (orchestrator-control-flow.md and task-execution-pipeline.md), which are already-existing and were directly edited by the generator as part of the implementation. The prescriptive content-piece-flow.md remains accurate to the implementation and requires no update. **Status**: No action needed.
