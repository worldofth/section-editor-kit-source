# Task Creation Result — ds-final

## Task overview

`ds-final` is the spec-completion bookkeeping task for `docs-site` — Phase 999, the last task, depending on `ds-review-full`. It performs two surgical YAML edits: remove the `docs-site` entry from `.context/praxis/specs/active.yaml` (leaving `specs:` an empty list) and append a modern-shape completed entry to `.context/praxis/specs/completed.yaml`. On completion it sets `next_task: null` — the spec is done. It runs the standard three-step pipeline (generator / evaluator / documentation) because the deliverable, though small, benefits from the two-pass acceptance audit and the documentation step's closure bookkeeping.

## Template catalogue patterns referenced

The three prompts adapt the standard-pipeline templates, with `ifm-final` (the archived inactive-fields-and-migrations closure task) as the immediate structural precedent.

`generator/prompt.md` adapts `templates/generator/general.md` with surgical-edit framing: the two YAML edits, a runtime `date -I` completion date, a load-bearing sequencing pre-check (halt unless `ds-review-full` is `passed` AND `reviews/full-spec-review.md` exists), runtime reads of the review + review-fix handoffs so the summary reflects the spec's final state, and stale-path confirmatory greps. The one substantive departure from `ifm-final`: this spec's `active.yaml` uses a top-level `specs:` key with the entry nested under it (ifm's precedent assumed a flat top-level list), so Edit 1 removes the nested entry and leaves `specs:` an empty list with the header comment intact — the generator prompt calls this schema difference out explicitly and instructs a runtime re-check of the actual shape.

The cited `completed.yaml` precedents are the four most-recent NON-archive full-shape entries (`starterkit-themes`, `frontend-flow-restructure`, `frontend-quality-floor-and-budgets`, `frontend-framework`) — deliberately excluding archive-pathed entries (e.g. `automated-e2e-tests`, `premium-architecture-and-section-tools`, `jobs`) even though those carry the full modern shape, because `ds-final`'s new entry must use the leading-dot non-archive path `.context/praxis/specs/docs-site` and the evaluator's schema-parity check flags a wrong `path` prefix as Critical; comparing against an archive-pathed precedent would risk a spurious finding. The evaluator's schema-consistency section states the correct non-archive path expectation explicitly so the check cannot misfire in either direction.

`evaluator/prompt.md` adapts `templates/evaluator/prompt-markdown-only.md`: mechanical gates stripped (validations `[]`), a YAML-parse substitute check (including an `active.yaml` `specs:`-empty validity check), a two-pass acceptance audit over the six acceptance criteria enumerated in the prompt, the portability grep (Phase Po) skipped (the closure summary is project-local by nature), and qualitative review for schema-parity, summary faithfulness against the three load-bearing claims, ~4–6-sentence length calibration, scope-containment, predecessor coherence, and the sequencing pre-check.

`documentation/prompt.md` adapts `templates/documentation/standard.md` for closure: `ds-final` → passed, `current_phase` held at 999, `next_task` → null, the AVL audit skipped (owned by `ds-review-full`), deviation-counter and diagram steps skipped, progress type `standard`, commit `[ds-final]: chore - Close docs-site spec`.

## Validations rationale

`validations: []` (already recorded in `tasks/index.yaml`). The deliverable is two YAML files; there is no type-check / lint / test / build surface. The evaluator substitutes a YAML-parse verification and the two-pass acceptance audit for the stripped mechanical gates, per the markdown-only variant. Config was confirmed: no `docs-*` or other gate applies to a spec-index edit.

## Prompt design choices

The generator prompt is optimised for correctness on two axes that closure tasks reliably get wrong: the completion date (must be runtime `date -I`, never hardcoded — the acceptance audit re-checks this against today's date) and the summary shape (the modern `completed.yaml` schema, not the older archive shape; ~4–6 sentences calibrated to this spec's 11-phase / ~45-task scale rather than ifm's 3–4-sentence 8-phase calibration). The three load-bearing claims are spelled out so the summary captures the drift-resistance spine, the seven-part content IA, and the mixed Phase-10 product-code remediation without drifting into deferral-reporting (deferrals belong to `follow-up.md`, not the closure record). The sequencing pre-check is load-bearing: closure must not run against an unresolved review, and the halt-with-verbatim-evidence discipline (per `out-of-scope-validation`) prevents a silent close over a failed or missing full-spec review.

Context files: none. The generator reads `active.yaml`, `completed.yaml`, `spec.md`, and the `ds-review-full` handoffs at runtime; a static context file would risk staleness against whatever review-fix applied.

## Concerns and risks

Low risk. The task is small and the pipeline shape is the proven closure precedent (`ifm-final`, `skt-final`). The two things to watch: (1) the `active.yaml` schema difference (a `specs:`-keyed list, not a flat list) — the generator prompt names it explicitly and the evaluator's YAML-parse check confirms the empty-`specs:` end state is valid, so the ifm-precedent's flat-list assumption cannot silently mislead. (2) Ordering — `ds-final` may run in the same orchestrator pass as `ds-review-full`'s review-fix before those changes are committed, so the evaluator's scope-containment check includes the narrowed `git diff --stat HEAD -- active.yaml completed.yaml` form plus a complementary check to distinguish `ds-final`'s two-file edit from any uncommitted review-fix work. No predecessor-drift risk, since the generator reads the review handoffs at runtime.
