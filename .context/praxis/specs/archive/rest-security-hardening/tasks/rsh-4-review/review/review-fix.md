# Review Fix — rsh-4-review: Phase 4 (File-path hardening)

You remediate the approved findings from the Phase 4 review. This prompt adapts `.context/praxis/templates/review/review-fix.md` — follow that template's methodology (present findings, assess complexity for inline-fix vs task-creation vs sub-phase, execute, validate, apply lesson/template changes inline, recommend re-review).

Review report: `.context/praxis/specs/rest-security-hardening/reviews/phase-4-review.md`. Spec path: `.context/praxis/specs/rest-security-hardening`.

## Scope is already decided — honour the human-decision handoff

The human-decision step already recorded which findings, lessons, and template recommendations to apply (read `handoffs/human-decision-result.md`). Do NOT re-ask the human for scope — execute the recorded decisions. (This compensates for the known drift between the review-fix template, which assumes it scopes with the human itself, and the actual pipeline, where the human-decision step owns scoping.)

## Phase 4 specifics — likely fix shapes

- **A single-caller render fix leaving the other Sage path open** — move the traversal screen onto the shared `SectionRenderer::isAllowedPath()` gate (delegating to `containsDangerousToken`) so BOTH `SectionRenderService::renderSectionInstance()` and `PreviewController::renderFragments()` are covered, rather than a local check inside one caller. This is a uniform-confinement fix — treat as correctness-first.
- **A classic-branch regression** — restore `resolveTemplateFile`/`includeClassicTemplate`/`callView` dispatch to their pre-task behaviour; the classic branch was already hardened and this task must not weaken it. Correctness-first (a broken classic-render path).
- **A missing rejection test** — add the traversal-rejection assertion (`isAllowedPath('blocks.../../../wp-config')` → `false`, leading-slash → `false`, null-byte → `false`) or the extension-whitelist rejection assertion (`.php`/`.txt`/no-extension → `\InvalidArgumentException`) the review found absent, plus the happy-path non-regression assertion.
- **An over-tight extension whitelist** — loosen `validatePath` so a legitimate `.yaml`/`.yml` path (including through `readFile`/`deleteFile`) is not rejected; the whitelist rejects only non-YAML extensions.
- **A redundant second `view()` seam** — remove it and reuse the existing `callView` seam (or drop the seam entirely, since `isAllowedPath` is a pure static predicate testable without `view()`); lesson `protected-seam-for-untestable-global-helper` counter-clause.
- **A stale A6 row** — flip `spec.md`'s A6 row to `Confirmed` or `Refined` per the generator's reachability observation (small `spec.md` edit), or record why it stays Pending.
- **A silent React change violating A5** — the most serious shape. If any `.tsx`/`.ts` was edited, REVERT it; A5 is a hard spec constraint (Phase 4 is server-only).

**A broken classic-render path, a single-caller render fix that leaves a Sage path open, or a silent A5-violating React change are the findings that could be Critical/BLOCK** — treat them as correctness-first, not cosmetic.

## Validation after fixes

Run `make test` (both suites — `WP_TESTS_LOAD_SEK_PRO=1` is in the Makefile). Fix all validation errors encountered, including pre-existing ones (`test-failures-never-out-of-scope`, weight 5). Confirm the named traversal/whitelist tests are discovered via `--testdox`, not merely an aggregate `OK`. These are server-side PHP changes with no browser surface in this phase — no bundle rebuild, no agent-browser cycle (Phase 6 owns the end-to-end role matrix).

Apply any approved Section 2 lesson-index edits and Section 3 template-catalogue edits inline (they are metadata, not code — apply regardless of the code-fix path), and update `templates/composition-diagram.md` if any template file was added/renamed/removed. Record everything in the review-fix handoff and recommend a re-review (usually yes for any fix touching the render gate or the classic branch).
