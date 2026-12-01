# Task Creation Result — rsh-3-1

## Task overview

- **ID**: rsh-3-1
- **Title**: Array/list bounds — resolve `ids[]` cap, `value_override` validation, clipboard + global-sections list `LIMIT`s
- **Phase**: 3 (Input bounding & resource limits)
- **What it accomplishes**: The low-risk half of Phase 3. Bounds four caller-influenced surfaces so a distributed marketplace install cannot be driven into an unbounded loop or result set: a max-length cap on the `resolve` `ids[]` array, a `validate_callback` + type on the previously-unvalidated `value_override` apply parameter, and a `LIMIT` on the clipboard and global-sections list queries. No contract shift, no pagination (that is rsh-3-2).

## Template catalogue patterns referenced

- **Base**: `templates/base/standard-pipeline.yaml` (generator → evaluator → documentation).
- **Generator**: `templates/generator/general.md`, **adapted** to Mode-B (empty `context[]` + annotated runtime-read list). RestController.php is large and line-drifted by rsh-1-1/rsh-2-2; edit sites are cited by structural marker (route path, handler name, query text) with advisory current line numbers from the dependency briefing, and the generator is told to re-locate by marker (`handoff-runtime-read`, weight 5). A Predecessor Output section records that neither rsh-1-1 (manageOptionsPermission) nor rsh-2-2 (sanitize helpers) touched the four Phase-3 edit regions.
- **Evaluator**: `templates/evaluator/prompt.md`, **adapted** — stripped type-check/lint/build (A5, not-applicable) and browser (no UI flow); retained `php-test` (both suites). Qualitative review tuned to the four bounds, prepared-statement discipline, and `mysql-temporary-table-reopen` non-regression.
- **Documentation**: `templates/documentation/standard.md` (well-specified mechanical bounds against named callsites + a defined test contract; not exploratory).

## Validations rationale

- **`[php-test]`** — the deliverable is server-side PHP (`validate_callback` + prepared-query edits) exercised entirely by PHPUnit across both suites. Confirmed present in `.context/praxis/config/commands.json` (`php-test` → `make test`).
- **No `type-check`/`lint`/`build`** — zero TypeScript touched (A5); recorded not-applicable.
- **No `browser`** — no user-facing UI flow; the bounds are request-validation and query-level, fully unit-testable. (Phase 3's browser reality-testing is not part of this task; the phase's end-to-end role matrix lands in Phase 6.)

## Prompt design choices

- The generator prompt names all four bounds with the current structural markers and advisory line numbers from the dependency briefing (resolve route ~538 / ids validate_callback ~543–556; value_override ~385–387; `ClipboardRepository::list_for_user` ~43 / query ~51–56; `GlobalSectionsRepository::list` ~63 / query ~87–90), and points at `usage/rebuild` args (~174–192) as the house arg-schema idiom.
- Cap values are left to the generator to choose within stated bounds (ids max = 100 per the plan; the two LIMITs and the `value_override` size bound are generator-chosen with a required handoff rationale) — the reviewer and rsh-3-2 will read the chosen values from the handoff.
- The `mysql-temporary-table-reopen` discipline is stated as a **non-regression** constraint (both SELECTs are single-table today; keep them single-reference; run any count as a separate statement) rather than as an active hazard — this task does not introduce a UNION/self-JOIN, but the discipline is embedded so the generator does not accidentally create one.
- Explicit boundaries keep the generator off Phase 1's `permission_callback` surface and rsh-2-2's sanitize helpers.

## Predecessor deviations

None affecting this task. rsh-1-1 recorded one deviation (an in-scope `RestControllerTest::tearDown()` REST-server reset — test-isolation fix, no production route/handler change). rsh-2-1 and rsh-2-2 both recorded "None." None of the three touched the four Phase-3 edit regions.

## Concerns and risks

- **`value_override` shape is handler-dependent.** The correct constraint depends on what `handleMigrationsApply` does with the value (opaque JSON vs structured). The prompt directs the generator to read the handler first and shape the constraint to reality rather than over-constraining — a legitimate-override false-reject would be a regression. This is the one place the task carries genuine (small) shaping latitude.
- **LIMIT values are judgement calls.** Chosen caps must be high enough not to truncate legitimate result sets (per-user clipboards; site-wide global sections) yet bound the worst case. The handoff rationale makes the choice auditable at review.
- **Thin blast radius otherwise** — four independent, single-statement/single-arg edits against verified callsites; expected to land near-clean.

## Post-review revisions (Phase 3 review, REQUEST_CHANGES — fix all)

- **5.1** — `handoff-runtime-read` added to the task's `lessons` array and to the documentation prompt's prescribed-lessons + Lessons-Applied list. It is the exact discipline governing the advisory-line re-location this task depends on, so the documentation `lessons_applied` and the phase-review lesson audit now capture it.
- **9.1** — the `value_override` serialized-size cap latitude is now anchored to a ~64 KB–100 KB ballpark in the generator prompt (generator picks + justifies a concrete value; the deliverable is a defense-in-depth addition beyond the spec's minimum "a validate_callback"), and the evaluator explicitly accepts any documented, handler-justified cap — removing the open-ended-number generator/evaluator disagreement risk.
- **9.3** — the `ids[]` cap provenance is corrected: the spec Requirements mandate "a hard maximum length"; the concrete `100` comes from the project plan's rsh-3-1 section.
