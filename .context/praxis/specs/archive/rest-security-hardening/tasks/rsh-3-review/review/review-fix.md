# Review Fix — rsh-3-review: Phase 3 (Input bounding & resource limits)

You remediate the approved findings from the Phase 3 review. This prompt adapts `.context/praxis/templates/review/review-fix.md` — follow that template's methodology (present findings, assess complexity for inline-fix vs task-creation vs sub-phase, execute, validate, apply lesson/template changes inline, recommend re-review).

Review report: `.context/praxis/specs/rest-security-hardening/reviews/phase-3-review.md`. Spec path: `.context/praxis/specs/rest-security-hardening`.

## Scope is already decided — honour the human-decision handoff

The human-decision step already recorded which findings, lessons, and template recommendations to apply (read `handoffs/human-decision-result.md`). Do NOT re-ask the human for scope — execute the recorded decisions. (This compensates for the known drift between the review-fix template, which assumes it scopes with the human itself, and the actual pipeline, where the human-decision step owns scoping.)

## Phase 3 specifics — likely fix shapes

- **A missing or weak bound test** — add the over-cap/over-batch rejection assertion (e.g. `ids[]` > 100 → 400; `batch_size` over max → 400) or the seed-more-than-LIMIT assertion the review found absent.
- **A cap that truncates instead of rejecting** — change the `resolve` `ids[]` `validate_callback` to return a `\WP_Error` with `['status' => 400]` rather than silently slicing the array.
- **An un-parameterised `LIMIT`** — move a hardcoded LIMIT into `$wpdb->prepare(...)` as a positional `%d`.
- **A `value_override` constraint that is wrong-shaped** — re-fit it to what `handleMigrationsApply` actually does (loosen an over-tight constraint that rejects a legitimate override, or tighten one that lets an unbounded value through).
- **A same-statement double-table-reference introduced under pagination** (`mysql-temporary-table-reopen`) — split a `COUNT(*)`-plus-data subquery or UNION into separate prepared statements / distinct aliases.
- **A pagination scheme that skips or double-processes** — add/repair the deterministic `ORDER BY` and the coverage test so every post is processed exactly once. This is a data-integrity fix on a write path — treat as correctness-first.
- **An outcome recorded without dual-recording** — add the missing `## Outcome decision: A/B/C` heading or the `deviations[0]` (`pre_approved: true, budget_counted: false`) entry so both read paths resolve.
- **A silent React change violating A5** — this is the most serious shape. If any `.tsx`/`.ts` was edited without a recorded human approval (i.e. not a sanctioned Outcome C), REVERT it and re-bound the work server-side (Outcome B internal chunking); A5 is a hard spec constraint.

**A pagination skip/double-process on a write path, a silent A5-violating React change, or an entirely absent bound are the findings that could be Critical/BLOCK** — treat them as correctness-first, not cosmetic.

## Validation after fixes

Run `make test` (both suites — `WP_TESTS_LOAD_SEK_PRO=1` is in the Makefile). Fix all validation errors encountered, including pre-existing ones (`test-failures-never-out-of-scope`, weight 5). Confirm the named bound/pagination tests are discovered via `--testdox`, not merely an aggregate `OK`. These are server-side PHP changes with no browser surface in this phase — no bundle rebuild, no agent-browser cycle (Phase 6 owns the end-to-end role matrix).

Apply any approved Section 2 lesson-index edits and Section 3 template-catalogue edits inline (they are metadata, not code — apply regardless of the code-fix path), and update `templates/composition-diagram.md` if any template file was added/renamed/removed. Record everything in the review-fix handoff and recommend a re-review (usually yes for any fix touching the pagination write-path or the outcome-decision record).
