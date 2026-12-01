# Review Result — bsh-2-review: Phase 2, Free-plugin config-load surfacing (H3)

**Verdict: APPROVE** (one Low finding, deferrable; no task marked `failed`)

Full report: `.context/praxis/specs/boundary-safety-hardening/reviews/phase-2-review.md`
Process reflection: `tasks/bsh-2-review/handoffs/process-reflection-review.md`

## What was reviewed

Phase 2 is the single task `bsh-2-1` (commit `bffdf593`): mirror `ConfigLoader::addAdminNotice` into
`ConfigFileManager` and surface the three silent `ParseException` swallows (constructor `.wce.yml`,
`listSections()`, `listPostTypes()`), plus three free-suite regression tests in `ConfigFileManagerTest`.

## Outcome by dimension

- **Mirror fidelity** — PASS. `ConfigFileManager::addAdminNotice` (lines 430–435) is structurally
  identical to `ConfigLoader::addAdminNotice` (lines 467–472): `private`, `admin_notices` hook, closure
  capturing `$message`, `notice notice-error` div, `esc_html`.
- **Over-surfacing guardrail (source)** — PASS. All three composed messages use `basename(...)`; no
  absolute path is concatenated. `$e->getMessage()` is included (matches reference, acceptable).
- **Three-site completeness** — PASS. All three swallows surface a notice before the preserved
  `return`/`continue`; no fourth site; `readFile`/`duplicateFile` re-throw as `\RuntimeException` and
  were correctly ruled out, not redundantly noticed.
- **Validation gate** — PASS, both PHP suites green. Free: 462 tests / 1398 assertions / 1 skipped;
  premium: `OK (254 tests, 1353 assertions)`; exit 0. `--testdox` confirmed the 3 H3 tests ran in the
  free suite (37 tests, up from 34 baseline) — not silently skipped.
- **Tests assert registration, not the pre-fix empty return** — PASS. Each test asserts a callback was
  added to `admin_notices` (count delta) and output-captures the basename; would fail against unfixed code.
- **Fixture isolation** — PASS. Malformed YAML written to the `setUp` throwaway tmp dir, torn down;
  `git status` clean, no tracked config mutated.
- **Lesson alignment** — All four prescribed lessons (`handoff-runtime-read`,
  `fixture-isolation-for-round-trip-tests`, `premium-suite-default-test`,
  `test-failures-never-out-of-scope`) applied with code/test + narrative evidence; no discrepancies.
  The iteration-1 red gate (3 failing tests) was fixed in-pipeline before pass.

## Findings

- **C/H/M: none.**
- **L1 (Low, deferrable)**: The over-surfacing guardrail lost its automated regression pin. The
  iteration-2 generator correctly removed `assertStringNotContainsString($this->themeDir, $out)`
  (Symfony's `ParseException` text embeds the absolute path our code does not control, so the assertion
  was wrong). But the guardrail is now verified only by the positive `assertStringContainsString(<basename>)`
  — which would still pass if the composed prefix regressed from `basename($absolutePath)` to
  `$absolutePath`. Source is correct today; this is latent-drift coverage, not a present defect. Suggested
  fix: assert the composed basename-form prefix string (e.g. `Failed to parse section config "bad-section.yaml"`).

## Lesson Recommendations

No new lessons, no weight changes. The one process event (the `has_action`-returns-boolean test bug)
is a WP-API mechanics misstep caught in one iteration, best addressed as a prompt refinement, not a lesson.

## Template Catalogue Recommendations (both Medium, non-blocking)

- **R1 — `templates/generator/general.md`**: note that `has_action(string $tag)` returns boolean, not a
  count; prescribe the `$GLOBALS['wp_filter'][$tag]->callbacks` traversal or `do_action` + output-capture
  as registration proof. (bsh-2-1 iteration-1 cost one round-trip on this.)
- **R2 — `templates/evaluator/prompt.md`**: note that `assertStringNotContainsString(<absolutePath>)` is
  not an adequate over-surfacing assertion when the notice includes `$e->getMessage()` — assert the
  composed basename-form prefix instead. (Closes L1 at the source for future tasks.)

## Recommendation

APPROVE. H3 is fully closed, the gate is green across both suites, mirror fidelity is exact, and all
prescribed lessons applied. L1 is a deferrable test-coverage gap (re-pin the guardrail in a follow-on
or the full-spec review). R1/R2 are future-task prompt refinements. Phase 2 is done; no task `failed`.
