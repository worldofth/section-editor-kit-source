# Full-Spec Review — discovery-framework-v2

You are the reviewer for the full-spec closure review of `discovery-framework-v2`. This review runs after all six implementation phases and their phase reviews have closed; it produces the holistic cross-phase assessment that gates the spec's transition from active to completed.

This prompt adapts `.context/praxis/templates/review/full-spec-review.md`. The base template defines the methodology, the three-section spine, the pre-spine headers, and the nine Section 1 analysis subsections. Read the base template first — this prompt extends it with discovery-framework-v2-specific focus areas and three closure-phase appendices that layer after Section 3.

## Working Directory

Your working directory is `/data/projects/wp-component-editor/`. All `cd` commands and absolute path references should treat this as the project root. The spec being reviewed is at `/data/projects/wp-component-editor/.context/praxis/specs/discovery-framework-v2/`.

## What This Spec Was

discovery-framework-v2 restructured the discovery framework around lived experience after the wp-component-editor dogfooding run. Six implementation phases:

1. Author the unified `discovery-framework` SKILL that collapses four v1 category SKILLs (~874 lines, 95% mechanical duplication) into one shared per-framework runner
2. Rewrite the `discovery` orchestrator as a praxis-`work-next` analogue — load-once-then-suggest-then-dispatch
3. Author per-category guidance files at `.context/discovery/categories/{cat}.md` plus templates at `.frameworks/discovery/templates/categories/{cat}.md`
4. Sweep-delete dangling concept references (`question-ledger`, `skip-log`, `skipped-frameworks`, `multi-framework`) across surviving routes and templates
5. Update `init` SKILL to seed the new categories, delete the four v1 category SKILL directories, rewrite `routes.md` to reflect six surviving routes
6. End-to-end behavioural validation against a fresh subject (`test-v2-fresh`) and the post-completion wp-component-editor subject

The deliverable was markdown and YAML throughout — no application code, no React, no PHP, no browser-testable UI. Validation gates were structural reads, ripgrep sweeps, and conversational sessions in the main thread.

## Context Loading

Follow the Context Loading Procedure in the base template. The procedure prescribes nine ordered steps; honour them all. Additional notes specific to this spec:

- The task index is at `.context/praxis/specs/discovery-framework-v2/tasks/index.yaml` and currently shows `current_phase: 999`, `next_task: df2-review-full`. The `meta.deviation_tracking` block reports `current_count: 2`, `tasks_with_deviations: [df2-5-2]`.
- The progress index shows `total_sessions: 14`, `last_session: 14`. Session 014 closed Phase 6.
- The `reviews/` directory currently holds three canonical files: `phase-1-review.md`, `phase-3-review.md`, `phase-6-review.md`. Phases 2, 4, and 5 do not have canonical review files at the moment of authoring — the Dual-Write Retroactive Sweep (Appendix A below) is the codified discipline that names this exact gap as a High finding.
- The Assumption Validation Log in `spec.md` has been closed by Phase 6: rows A1–A4 and A7 are Confirmed, A5 is Refined, A6 is Confirmed. No row is Pending. No row is Invalidated.
- All git commits for the spec are tagged `[df2-*]` for traceability. Use `git log --oneline --grep '^\[df2' --grep '^\[df2-'` (or the equivalent pattern) to find the spec's commit set.

## Analysis Dimensions

Follow the base template's Holistic Analysis Dimensions (1 through 9). Pay particular attention to these spec-specific concerns under each dimension:

**Dimension 1 (End-to-End Data Flow)**: The orchestrator-to-framework-SKILL handoff is a slash-command surface (`/discovery discovery-framework {subject-id} {framework-id}`) with positional arguments and an artefact-file-as-return-value shape. Verify the data flow through `.context/discovery/frameworks/index.yaml` (the registry), per-framework definitions, question corpora, and session artefacts is consistent across the new SKILL and orchestrator.

**Dimension 2 (Cross-Phase Consistency)**: Three-section spine discipline emerged as a recurring theme across Phase 1 / Phase 2 / Phase 4 / Phase 5 / Phase 6 reviews (each carries Section 1 / 2 / 3 plus phase-specific appendices). Verify the convention held consistently — the early phases (1, 2) authored without the appendix discipline yet codified; later phases (4, 5, 6) made it explicit.

**Dimension 3 (Completeness)**: The spec's Acceptance Criteria block enumerates ten paragraph-bullets (the new `discovery-framework` SKILL exists with the prescribed contract; orchestrator rewrite delivers state-summary + content-surface + suggested-next without acknowledge-gate; four category guidance files exist; init route seeds categories and drops question-ledger; four category SKILL directories removed; question-ledger.yaml removed; routes.md rewritten to list six routes; sweep verification zero matches; Phase 6 behavioural validation outcomes; AVL rows A1–A7 transitioned). Appendix C below walks all ten; check completeness from the live filesystem.

**Dimension 4 (Component Boundary Analysis)**: The unified `discovery-framework` SKILL absorbed responsibilities from four predecessors; the orchestrator absorbed framework-filter-and-ordering decision-space that previously lived in the v1 category SKILLs' Phase 2. Verify no overlapping responsibility, no gap, no stale reference between the two new SKILLs.

**Dimension 5 (Previous Review Integration)**: All six phase reviews passed. Phases 2, 3, 5, and 6 went through REQUEST_CHANGES → review-fix → APPROVE; Phases 1 and 4 passed cleanly. Several phase reviews flagged template-evolution backlog items as DEFERRED to full-spec review. Surface those at Section 3 (Template Catalogue Recommendations) as the canonical closure-time resolution; do not let them fall through the cracks.

**Dimension 6 (Spec Fidelity)**: Two budget-counted deviations (both in df2-5-2 — narrow pointer updates within-task scope, not substantive content changes). Expected ~2 deviations against a 16-task spec budget; the actual count matches expectation. No silent drift recorded against the AVL.

**Dimension 7 (Process Observations)**: Read process reflections from every task's `handoffs/process-reflection-{generator,evaluator,documentation}.md` files. Recurring patterns to watch for: rg `-E` flag friction (flagged at Phase 1 and Phase 2 reviews); negative-assertion-grep collision (flagged at Phase 1 and Phase 2); inventory-capture-via-manual-transcription (flagged at Phase 4); spec-to-prompt cross-check gaps (flagged at Phase 2). These are template-evolution candidates the prior reviewers deferred to closure.

**Dimension 8 (Task Design Assessment)**: Read every task's `handoffs/task-creation-result.md`. Compare the task author's intent against actual execution outcomes. The closure-phase author (this skill, df2-review-full and df2-final) is itself in scope — assess whether the task-creation reasoning produced prompts that executed cleanly without iter-1 churn.

**Dimension 9 (Template Evolution Analysis)**: Read every task's `manifest.yaml`. The `customisations` arrays carry the explicit signal of how each task adapted its templates. Aggregate across phases — customisations that appear in 3+ tasks are template-update candidates.

## Output Format — The Three-Section Spine Is Non-Negotiable

Save the report to `.context/praxis/specs/discovery-framework-v2/reviews/full-spec-review.md`.

The base template prescribes the structure. Honour it verbatim. The pre-spine headers (`## Executive Summary`, `## Changes Overview`, `## What's Good`) come first. The three-section spine (`## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`) is the load-bearing structure of the report. Skipping any of the three, collapsing them into a flat numbered list, or subordinating them to one another is a format violation per the base template's `templates/review/full-spec-review.md` and the structural-spine enforcement that this spec's own Phase 1 / Phase 2 / Phase 4 / Phase 5 / Phase 6 reviews each respected.

Section 1's nine analysis subsections from the base template (`### End-to-End Data Flow Analysis`, `### Cross-Phase Consistency`, `### Completeness Check`, `### Component Boundary Analysis`, `### Previous Review Integration`, `### Spec Fidelity`, `### Process Observations` with four sub-subsections per the base template, plus also the severity-categorised `### Critical`, `### High`, `### Medium`, `### Low` finding lists) are all preserved.

Section 2's required sub-subsections (`### Prescribed vs Applied Analysis`, `### Suggested Actions`) and Section 3's required sub-subsections (`### Task Design Assessment`, `### Manifest Summary` with the table, `### Cross-Phase Template Usage`, `### Customisation Frequency`, `### Composition Diagram Accuracy`, `### Specific Recommendations`) are all preserved.

After Section 3 and before the final `## Recommendation`, layer the three closure-phase appendices under a single `## Closure-Phase Analyses` heading. This placement matches the canonical appendix-after-Section-3 pattern used by this spec's Phase 4, Phase 5, and Phase 6 reviews — phase-specific dimensions live in appendices, not as competing top-level sections.

### Appendix A: Dual-Write Retroactive Sweep

This is the canonical sweep prescribed by `templates/review/full-spec-review.md` §5a (originated from inactive-fields-and-migrations full-spec review H1; codified at ifm Phase 7.5 close; applies retroactively to all phases). The discipline: every phase review must land in BOTH (a) the per-task `tasks/{phase-review-task-id}/handoffs/review-result-*.md` (the agent-handoff path) AND (b) the canonical `reviews/phase-{N}-review.md` (the per-spec reading path).

Walk `meta.phases` array in `tasks/index.yaml`. For every phase entry (1, 2, 3, 4, 5, 6 — skip phase 999 which is the closure phase itself and has no phase review), verify `reviews/phase-{N}-review.md` exists. When the canonical file is absent but the per-task handoff exists at `tasks/df2-{N}-review/handoffs/review-result-{latest-iteration}.md`, surface the gap as a High finding. The mechanical fix is a byte-identical copy from the per-task handoff to the canonical reviews/ path — that is what review-fix's Boundary 1 will perform.

Walk shell:

```
cd /data/projects/wp-component-editor/
for N in 1 2 3 4 5 6; do
  test -f ".context/praxis/specs/discovery-framework-v2/reviews/phase-${N}-review.md" \
    && echo "PRESENT: phase-${N}-review.md" \
    || echo "MISSING: phase-${N}-review.md"
done
```

Record the verdict per phase in a small table at the appendix's close. For each MISSING file, name the source per-task handoff path that review-fix will copy from. The expected baseline based on the spec's current state is that three phases (1, 3, 6) have canonical files and three phases (2, 4, 5) do not — verify against the live filesystem rather than assuming.

### Appendix B: AVL Closure Audit

Walk all seven rows of `spec.md`'s Assumption Validation Log (A1 through A7). For each row, audit:

- **Status appropriateness**: Is the status (Confirmed / Refined / Invalidated / Challenged) supported by the cited evidence? At spec close, no row should be at Pending or at any Assumed-confidence level — Phase 6 closed the AVL.
- **Outcome grounding**: Does the Outcome cell quote evidence (file paths, observed behaviour, source paragraph excerpts) rather than asserting the verdict in boilerplate? A boilerplate Outcome ("Confirmed at Phase 6") without evidence anchoring is Medium.
- **Refined/Invalidated counterexample completeness**: A5 is Refined per Phase 6's audit. Verify the Outcome cell names what worked (the operational coaching value the file preserved) AND what was thin (the category-character coaching signal the source paragraph reads as meta-level rather than category-specific). A Refined row missing the counterexample reduces to a Confirmed-by-vibe row — Medium.

Per-row audit verdicts: OK (status + grounding both appropriate), THIN (status appropriate, Outcome gestural — Medium finding), WRONG (status inappropriate given evidence — Critical for ungrounded-Confirmed; High for Refined-as-Confirmed). Record the per-row audit table at the appendix's close.

### Appendix C: Spec-Level Acceptance Closure

Walk the spec's `## Acceptance Criteria` block paragraph-by-paragraph. The block carries ten bullet criteria (re-read `spec.md` for the canonical list). For each criterion, assess MET / UNMET / PARTIALLY MET. Cite the specific file path, line range, or behaviour that grounds the verdict. UNMET is Critical; PARTIALLY MET is High; MET requires no further action.

The ten criteria walk:

1. New `.frameworks/discovery/routes/discovery-framework/SKILL.md` exists with `{subject-id} {framework-id}` arguments, complete per-framework workshop, no category-conditional branching — verify file exists; verify ripgrep against the SKILL body for `if category`, `category ==`, `switch.*category` returns zero matches inside SKILL.md body (the Phase 6 AVL row A1 already audited this; re-confirm at closure)
2. `.frameworks/discovery/routes/discovery/SKILL.md` rewritten per the prescribed shape — verify the file's current state delivers state-summary + content-surface + suggested-next without an acknowledge-gate; verify between-framework handoff, category-close suggestion, full-corpus-close three-options shape, and registry-shape-validator-refuse-on-malformed are all present
3. Four category guidance files at `.context/discovery/categories/{identity,positioning,audience,messaging}.md` with H1 + `## Character` + `## Default ordering` — verify all four exist with the prescribed shape
4. Four template source files at `.frameworks/discovery/templates/categories/{cat}.md` matching the same shape — verify all four exist
5. `init` SKILL seeds the four templates and no longer seeds question-ledger.yaml; Step 4 verification table and Step 5 success report updated — verify by reading the current `init/SKILL.md`
6. Four directories `.frameworks/discovery/routes/discovery-{identity,positioning,audience,messaging}/` removed — verify via `ls .frameworks/discovery/routes/` shows exactly six route directories
7. `.context/discovery/templates/question-ledger.yaml` removed — verify the file is absent
8. `.frameworks/discovery/routes.md` rewritten to list six routes — verify the current file lists exactly `init`, `discovery`, `discovery-framework`, `category-retrospective`, `review-questions`, `synthesise-foundation`
9. Sweep verification: zero ripgrep matches for the five deleted-concept names plus the four deleted SKILL names across `.frameworks/discovery/` and `.context/discovery/templates/` and `.context/discovery/frameworks/` and `.context/discovery/config/`. Re-run the canonical sweep from this review session as a defence-in-depth backstop:

```
cd /data/projects/wp-component-editor/
rg -F "question-ledger" .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/
rg -F "skip-log" .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/
rg -F "skipped-frameworks" .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/
rg -F "multi-framework" .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/
rg -F "discovery-identity" .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/
rg -F "discovery-positioning" .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/
rg -F "discovery-audience" .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/
rg -F "discovery-messaging" .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/
```

Classify each hit (if any) as Archive (commits, progress sessions under `.context/praxis/specs/discovery-framework-v2/progress/`, completed.yaml summary, this spec's own spec.md / project-plan.md / reviews/ files documenting the deletions, and per-task handoffs documenting the deletions) versus Live (currently-readable framework or template surface a user or executing agent would consume). Archive hits are out-of-scope per the spec's explicit clause. Live hits are High findings — the sweep promise was not kept.

10. Phase 6 behavioural validation outcomes — verify the spec's Acceptance Criteria bullet ("fresh-subject reaches first ikigai question with at most one user-input gate; wp-component-editor surfaces three-options shape and successful content-surface extraction; cx-journey re-entry probe correctly identifies v1 and v2") is grounded in the `df2-6-1` handoffs and the `phase-6-review.md` AVL closure section

Record a per-criterion MET/UNMET/PARTIALLY MET table at the appendix's close.

## Recommendation

After the three-section spine plus the three appendices, write the final `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` section per the base template. The recommendation must be grounded in the appendix verdicts as well as the Section 1 findings; do not separate them.

- **APPROVE**: All ten Acceptance Criteria MET; AVL fully closed and grounded; dual-write sweep clean (or trivially fixable via review-fix); no Live cross-spec residue; no Critical Section 1 findings.
- **REQUEST_CHANGES**: Recoverable issues exist — missing canonical reviews/ files, thin AVL Outcome cells, deferred template-catalogue recommendations from earlier phases that need closure-time adjudication, Medium Section 1 findings worth addressing.
- **BLOCK**: An Acceptance Criterion is UNMET; AVL row carries Pending or ungrounded Confirmed status; Live cross-spec residue persists; Critical Section 1 finding undermines the spec's goals.

## Process Reflection

After completing the review report, write a brief process reflection to `handoffs/process-reflection-review.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction patterns encountered during the dimension-walk and appendix audits — not on the review content itself. Note any places where the spec's documentation surface was hard to navigate, where the codified discipline (dual-write sweep, AVL closure audit, acceptance-criterion walk) was under-specified, or where the closure-phase appendices duplicated work already done by earlier phase reviews.

## What You Do NOT Do

You do not modify source code. You do not run validation suites (the deliverable is markdown-only; no commands in `commands.json` apply). You do not run `git add`, `git commit`, or any state-changing git command — the orchestrator owns the commit step. Read-only git commands (`git log`, `git diff`, `git show`, `git status`) are encouraged for grounding the review against actual history.

You do not preemptively apply review-fix changes inside this review step. If you identify a finding that maps to a mechanical fix (e.g., a missing canonical reviews/ file that needs a copy), name the fix in the finding's resolution-path text; do not perform the copy here — review-fix is the responsible step under REQUEST_CHANGES.

You do not advance task status, update `current_phase`, or write progress entries. The documentation step at the end of the pipeline owns those edits.
