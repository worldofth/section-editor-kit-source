# Review Result: e2e-5-review — Phase 5 Triage Summariser

## Review report location

The full review report is saved to:

`/data/projects/wp-component-editor/.context/praxis/specs/automated-e2e-tests/reviews/phase-5-review.md`

## Recommendation

**APPROVE**

## Summary

Phase 5 made the run-e2e route's contract executable. Two implementation tasks landed cleanly:

- **e2e-5-1** delivered `tests/e2e/shared/triage-summariser.ts` (a Node async wrapper around `pwtrace` using strict subprocess discipline), `tests/e2e/shared/triage-summariser.test.ts` (14 Vitest assertions), two committed binary trace fixtures (`sample-failure.zip` 5.8 KB, `sample-failure-with-noise.zip` 11 KB), and a surgical `vite.config.ts` exclude refactor. Two iterations: iter-1 passed all mechanical checks but evaluator flagged the `console`/`network` per-entry assertions as dead code (about:blank fixture had no console/network traffic); iter-2 added the noise fixture + unconditional per-entry assertions and passed.
- **e2e-5-2** added three targeted edits to `.frameworks/praxis/routes/run-e2e/SKILL.md`: a new `## Process` section (5-step dispatch flow), a new `### Worked Examples` sub-section under Scope-Change-vs-Regression Heuristic with one discriminating example per branch (cef-4-2 scope-change / cef-6-1 regression / pa-9-5 cannot-decide), and one revised bullet under "What This Route Does NOT Do". Single iteration, passed clean.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` clean. |
| Lint | PASS | `eslint .` clean. |
| Tests (full Vitest) | PASS | 111 test files, 1775 tests passing. |
| Tests (triage-summariser only) | PASS | 14/14; 5-second budget assertion measured 913ms (run 1) / 717ms (run 2). |
| Build | PASS | Vite build completed cleanly. |
| Subprocess injection grep | CLEAN | Zero forbidden patterns in executable code; one `shell:true` match is inside a documentation comment. |
| Fixture redaction grep | CLEAN | Only structural `"cookies":[]` (key-name-only, empty array) hits. No credential values. |
| Schema parity (4 sources × 7 keys) | CLEAN | All 28 parity points hold. |
| Git history (fixtures) | CLEAN | Each fixture has exactly one creation commit; no re-recording. |
| Working tree | CLEAN | `git status` clean; no leaked `wce-e2e-fixtures.php` in `site/web/app/mu-plugins/`; `git diff site/web/app/themes/` empty. |

## Findings Summary

- **Critical**: 0
- **High**: 0
- **Medium**: 3 — all defer-able
  - **M1**: Minor contract-text gap on `recent_actions` semantics for passing traces (TS implementation falls back to last-five-overall; SKILL.md/spec.md text says "before failure"). Defer to Phase 6 if surfaced.
  - **M2**: e2e-5-1 has one runtime-discovered deviation (`unzip -p` substituted for `adm-zip`) not recorded in `tasks/index.yaml`. Bookkeeping; the choice is sound. Reconcile in a future task-index update.
  - **M3**: Pre-existing trace-output-directory documentation drift (SKILL.md says `tests/e2e/test-results/`; Playwright default is `<project-root>/test-results/`). Inherited from e2e-3-3 / e2e-4-1; out of scope for Phase 5. Should be addressed via an unscheduled review trigger to align references in a future task.
- **Low**: 3 marginal improvements (status-enum-drift docstring, screenshots `if (length > 0)` guard, dom_snippet character-vs-line cap). Defer to future tightening passes.

## Lesson Recommendations

- **Promote `handoff-runtime-read` from weight 3 to weight 4** — three clean cross-spec applications now (cef-4-x, cef-5-3, e2e-5-2). The "live files win" override clause is load-bearing when the briefing is authored before the predecessor exists.
- **New lesson candidate: `subprocess-injection-via-args-array`** — Phase 5 demonstrates the discipline cleanly; future Node-subprocess work in this codebase will benefit from the four-pattern checklist (execFile only; args as array; no shell; no Sync variants).
- **New lesson candidate: `committed-binary-fixture-redaction-discipline`** — generalisable beyond Playwright traces (PNG, SQLite, tar.gz of mocked WP data). Captures the recording protocol, redaction grep, 200 KB cap, no-re-recording git discipline.
- **Sharpen `cross-source-schema-parity` summary with N-source framing** — Phase 5's 4-source × 7-key application (28 parity points) is the most demanding instance; the lesson detail can note the N-source framing explicitly. Already weight 5; no weight change.

## Template Catalogue Recommendations

- **New template: `generator/node-subprocess-wrapper.md`** — captures four-pattern subprocess discipline + binary-fixture redaction protocol + Date.now()-delta acceptance pattern + version-pin inline comment. Future tasks like a hypothetical `playwright-dispatch.ts` (Phase 6 may produce one) will benefit.
- **New template: `generator/praxis-route-update.md`** — captures sections-touch / sections-not-touch discipline + predecessor-runtime-read for cross-skill identifier consumption + Phase Po skip rationale + frontmatter no-change discipline. Pattern has appeared twice (e2e-4-1 authored, e2e-5-2 extended); third instance will warrant promotion.
- **Evaluator template tightening**: bundle the five subprocess-injection rg checks into a single Bash invocation with `;` chaining (avoids parallel-cancellation on expected non-zero exits); document the `"cookies":[]` HAR false-positive disambiguation explicitly in the fixture-redaction phase.

## Phase 5-Specific Verifications

All five Phase 5-specific focus areas verified clean:

- **Subprocess discipline**: zero forbidden patterns in executable code; args passed as arrays throughout; verified by reading `runPwtrace()`, `extractMetadataFromZip()`, and the screenshot loop.
- **Fixture redaction**: both fixtures clean; `git log` shows one creation commit each (no re-recording); only structural HAR `"cookies":[]` hits, no credential values.
- **Schema parity (4 sources × 7 keys)**: 28/28 parity points hold; per-section field names also exact-match across spec.md / SKILL.md / TS interface / test assertions.
- **5-second budget**: explicit `Date.now()`-delta measurement with `expect(elapsed).toBeLessThan(5000)`; Vitest timeout set to 10,000ms for headroom; measured 913ms / 717ms across two runs on this hardware. Substantive, not decorative.
- **Heuristic discrimination**: all three worked examples pass the "would this narrow my reasoning for a NEW failure that rhymes with it?" test. Each names real specs, real task IDs, real assertion texts with line numbers, and four-document evidence reads.

## Phase 6/7 Readiness

Phase 6 unblocked. The wrapper handles passing traces gracefully (no throw; `failed_step: null`, screenshots/dom_snippet empty). Two known caveats documented in the report (M3 trace-output directory; trace-entry compatibility `0-trace.trace` vs `trace.trace`) — both addressable in Phase 6 invocation code.

## Verdict

```yaml
verdict: APPROVE
iteration: 1
review_pass: true
```

Phase 5 closes; Phase 6 (spot-check suite v1) is unblocked. The next task in the pipeline is `e2e-5-review`'s human-decision gate, after which `e2e-6-1` becomes the next task per `tasks/index.yaml` dependency resolution (`[e2e-2-1 (passed), e2e-3-3 (passed), e2e-5-2 (passed)]` — all satisfied).
