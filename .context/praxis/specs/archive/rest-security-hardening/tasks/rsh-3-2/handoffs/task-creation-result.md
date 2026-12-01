# Task Creation Result — rsh-3-2

## Task overview

- **ID**: rsh-3-2
- **Title**: Paginate `migrations/preview` (content-type) + `apply-all` reusing the `usage/rebuild` pattern (A5-tension three-outcome)
- **Phase**: 3 (Input bounding & resource limits)
- **What it accomplishes**: Bounds the two unbatched administrative sweeps so a single request cannot resolve and process an unbounded number of posts. The load-bearing decision is *how* to bound them without breaking spec assumption A5 ("no React/TypeScript changes") — resolved empirically via a three-outcome (A/B/C) diagnostic before any implementation.

## Template catalogue patterns referenced

- **Base**: `templates/base/standard-pipeline.yaml`.
- **COMBINING two generator patterns**:
  - `templates/generator/general.md` — backbone for the PHP pagination implementation.
  - `templates/generator/three-outcome-categorisation-context.md` — the static-context file `generator/architectural-question.md` was authored from this template to frame the A5 tension as A/B/C with a verification-first discipline and the dual-recording convention. Both patterns were needed because the task is simultaneously a normal implementation (general.md) AND an empirical architectural decision that gates acceptance (three-outcome).
- **Evaluator**: `templates/evaluator/prompt.md`, **adapted** — stripped type-check/lint/build (A5) and browser; retained `php-test`. Added an **architectural-decision verification** phase (2a) that greps the `## Outcome decision:` heading by name, confirms rejected-outcome rationales + `deviations[0]` flags, spot-checks the fix shape against the chosen outcome, and confirms A5 (zero `.ts`/`.tsx`).
- **Documentation**: `templates/documentation/deviation.md` — the outcome decision is recorded as `deviations[0]`, and the task carries genuine design latitude (which outcome; internal-chunk shape).

## Validations rationale

- **`[php-test]`** — server-side PHP pagination exercised by PHPUnit across both suites. Confirmed in `commands.json`.
- **No `type-check`/`lint`/`build`** — zero TypeScript (A5); not-applicable.
- **No `browser`** — the A5 diagnostic is prose in the handoff, not a browser cycle; the sweeps are `manage_options`-gated admin operations verified by seed-more-than-a-batch PHPUnit tests. Phase 6 owns the end-to-end role matrix.

## Prompt design choices

- **Verification-first ordering.** Step 0 forces the generator to grep the React `apply-all`/`preview` callers live and categorise BEFORE reading `usage/rebuild`'s internals — inverting the natural instinct to copy the offset/batch contract and silently assume the client loops (which would bake in an A5 violation). Embeds `spec-assumption-verification` (weight 3).
- **Dual-recording pinned verbatim.** The static context and prompt both name the `## Outcome decision: A/B/C` heading literal and the `deviations[0]` (`pre_approved: true, budget_counted: false`) shape, so the generator follows the canonical convention and the evaluator's by-name grep resolves. Embeds `three-outcome-diagnostic-framework` (weight 5).
- **Outcome C is a hard stop.** The prompt and static context both state that Outcome C means STOP + escalate (the task carries `requires_human_review: true`) and forbid any silent React edit. A5 is treated as a hard spec constraint, not a preference.
- **`mysql-temporary-table-reopen` as forward-looking discipline.** Any new id-fetch/count must stay single-table-reference (count as a separate statement) — embedded because the pagination work is exactly where a naive `COUNT(*)`-plus-data subquery could be introduced.
- **Predecessor runtime-read.** rsh-3-1 (same file, immediate predecessor) shifted line numbers and chose cap values; the prompt directs a runtime read of rsh-3-1's handoff plus re-location by structural marker (`handoff-runtime-read`, weight 5).

## Predecessor deviations

None affecting the plan's assumptions. rsh-3-1 (immediate predecessor) will have recorded its chosen cap values — read at runtime, not yet known at authoring time. rsh-1-1 recorded one in-scope test-isolation deviation; rsh-2-1/rsh-2-2 recorded "None." `migrations/apply-all` and `migrations/preview` are already `manage_options`-gated (rsh-1-1 confirmed migrations were already admin), which is what makes internal chunking (Outcome B) acceptable for v1.

## Concerns and risks

- **The outcome is genuinely unknown at authoring time.** The `manage_options` gate makes Outcome B (internal chunking) viable, but the outcome is not pre-ranked — the live grep of the React callers decides. If the callers already loop (A), the client-facing contract is correct and cheaper; if a client change is unavoidable (C), the task escalates rather than completing — the pipeline must route to a human decision. This is the highest-uncertainty task in the phase (with rsh-2-2), consistent with the deviation budget's reasoning.
- **Chunk correctness under a stable order.** The bound must not skip or double-process posts across pages/chunks — the prompt and evaluator both require a deterministic `ORDER BY` and a coverage test. This is the subtle failure mode most likely to slip through a happy-path test.
- **Do-not-disturb surfaces.** The task loops around rsh-2-2's `writePostData` sanitize write without altering it, and must not touch Phase 1 `permission_callback`s or rsh-3-1's `resolve`/list bounds. Boundaries are stated explicitly in both the prompt and the static context.

## Post-review revisions (Phase 3 review, REQUEST_CHANGES — fix all)

- **5.1** — `handoff-runtime-read` added to the task's `lessons` array and to the documentation prompt's prescribed-lessons + Lessons-Applied list (rsh-3-1 is a same-file immediate predecessor whose handoff must be read at runtime and whose edit sites must be re-located by marker).
- **9.2** — `generator/architectural-question.md` no longer ranks the outcomes ("Outcome B is the most likely" removed). It now states only that the `manage_options` gate makes Outcome B *viable*, and reiterates "the grep decides" — avoiding an anchor against the verify-first `spec-assumption-verification` discipline the task is built on.
- **1.1** — the documentation prompt now requires an acceptance-criteria wording reconciliation: if Outcome B is selected, the progress session must note that the spec's literal "paginate" wording is satisfied by internal bounded chunking because the true criterion is "per-request work is bounded". The review prompt carries the matching reviewer-side clause so an Outcome-B implementation is not read as a criterion miss.
