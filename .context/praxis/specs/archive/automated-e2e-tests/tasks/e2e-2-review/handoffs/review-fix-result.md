# Review-Fix Result — Phase 2 (automated-e2e-tests)

Timestamp: 2026-05-07T17:30:00Z

Execution path: **Inline fix**. Scope was pre-settled by the human-decision handoff (`handoffs/human-decision-result.md`); this step honoured the recorded decisions without re-scoping.

## Summary

All edits scoped by the human-decision handoff have been applied. Two code-trail edits (M1 spec.md, M3 tasks/index.yaml), one lesson edit (cross-source-schema-parity), four template edits (evaluator TR1 reconciliation, generator TR2 broadening, documentation Step 3a + 3b, new playwright-spec.md advisory), and one composition-diagram synchronisation. The orchestrator-managed `[ce]: fix - Restore validation gates` commit (`8ec03d9c`) had already remediated H1, so no code-level test-failure work was needed.

No mechanical validations were re-run — the review step had already verified all gates green (type-check exit 0, lint exit 0, tests 1761/1761 pass, build exit 0) per its independent re-run.

## Edits by File

### Code remediation

**`.context/praxis/specs/automated-e2e-tests/spec.md`** (M1 — Assumption Validation Log A5)

Updated the A5 row in the Assumption Validation Log table at line 67. Set `Current Status` from `Pending` to `Refined` (cross-suite-run aspect of the original assumption is being deferred — only the single-run REST-login-produces-valid-storageState half is validated). Set `Validated When` to `Phase 2 (e2e-2-1)`. Set `Validation Method` to a description of the storageState materialisation evidence (setup-free and setup-premium projects exit 0; storageState files materialise with correct-origin cookies and valid nonce; cookie-domain spot-check confirms no cross-environment contamination, with the cross-suite-run survival aspect explicitly flagged as deferred). Set `Outcome` to a one-sentence confirmation citing the byte sizes and rootURLs (`free.json` 2044 bytes / 7 cookies / rootURL `…/index.php?rest_route=/`; `premium.json` 2215 bytes / 8 cookies / rootURL `…/wp-json/`).

**`.context/praxis/specs/automated-e2e-tests/tasks/index.yaml`** (M3 — deviation meta-counter)

Updated the `meta.deviation_tracking` block at lines 35-39. Set `current_count` from `0` to `3` (the count of `budget_counted: true` entries in `e2e-2-1`'s deviations array — the storageState API parameter, the trailing-slash, and the WP_BASE_URL env timing). Set `tasks_with_deviations` from `[]` to `[e2e-2-1]`. The Docker per-site env override deviation remains `budget_counted: false` per its existing `notes` field flagging it as orchestrator-level. The `convention_note` was left unchanged.

### Lesson edit

**`.context/praxis/lessons/cross-source-schema-parity.md`** (Action 1 — Playwright examples)

Extended the "When it applies" bulleted list (lines 7-12) with a new fifth bullet covering Playwright project names (`setup-free`/`setup-premium`) and storageState paths (`playwright/.auth/free.json`/`playwright/.auth/premium.json`). The bullet calls out the writer-vs-reader role split (the setup spec's `STORAGE_STATE` constant is the writer; project `storageState:` fields are the readers) and names the runtime failure mode (silent project-skip or stale-auth) that the discipline prevents. Style matches the existing list — single-paragraph descriptive bullet, no separate examples sub-section, no extra headings.

The lesson's existing weight (5 / fundamental) was not changed — Phase 2 is a new application context but does not warrant a promotion above fundamental. The Validation paragraph was not re-edited because it tracks discovery-framework spec progress; Phase 2 of `automated-e2e-tests` would be a separate trace and is best captured as a When-it-applies extension rather than a Validation re-write.

### Template edits

**`.context/praxis/templates/evaluator/prompt.md`** (Recommendation 1 — TR1 reconciliation, Option A)

Two edits.

First, the Baseline-Failure Triage section (lines 122-138 in the original; verified by `rg -n "Baseline-Failure Triage" ...` before editing). Renamed the heading to `Baseline-Failure Triage (Stash-Test Pattern — Diagnostic Only)` and rewrote the prose. The new prose opens with the Option A directive verbatim from the human-decision handoff: "If a mechanical check fails, the verdict is NOT `pass`. The stash-test pattern is still useful for diagnosing whether the failure is from this diff or pre-existing, but the result is `iterate` (with the failure as a finding for the generator) or escalation to the human (if the failure is environmental and the generator cannot fix it). A `baseline: true` failure is a fail-eligible discovery, not an absolution." References `.context/praxis/lessons/test-failures-never-out-of-scope.md` (weight 5) and explains the chain pattern that previously authorised carry-forward across multiple tasks. The stash-test mechanics (git stash → re-run → compare → git stash pop) remain documented but are explicitly framed as **diagnostic only** that informs the finding sent back to the generator, not a verdict-shifting flag. Escalation to the human is the right shape when the failure is genuinely outside the generator's reach (canonical example: the orchestrator's `[ce]: fix - Restore validation gates by installing missing @testing-library/dom peer dep` commit `8ec03d9c`).

Second, the verdict rules table (lines 290-300 in the original; verified before editing). Removed the row "Failed checks all classified `baseline: true`, no qualitative issues → `pass`". Replaced the Baseline-failure exception paragraph with a "No baseline-pass exception" paragraph that names the lesson, explains the diagnostic-vs-verdict distinction, and documents the iterate-or-escalate routing. Added two explicit verdict-table rows for "Any mechanical check fails (regardless of `baseline: true` classification)" at iteration < 3 (→ `iterate`) and iteration = 3 (→ `fail`).

**`.context/praxis/templates/generator/general.md`** (Recommendation 2 — TR2 broadening)

Added a new directive paragraph at the top of the existing "Known peer-dependency conflicts (npm install)" subsection (verified location with `rg -n "peer-dependency" ...`). The directive instructs the generator to run `npm ls --depth=0 2>&1 | rg -i 'peer dep|missing|UNMET'` before starting any task with `type-check`, `test`, or `build` in its validations array, report any output in the handoff's Notes section, and treat missing peer deps as in-scope to fix. Names the canonical `@testing-library/dom` peer-of-`@testing-library/react` failure mode that drove the four consecutive `baseline: true` classifications across the spec's first four task evaluations. References the `test-failures-never-out-of-scope` lesson explicitly to reinforce that a peer-dep gap is fail-eligible rather than baseline-classifiable. The pre-existing "Known peer-dependency conflicts" paragraph (which covers the install-time `--legacy-peer-deps` shape) was preserved unchanged below the new preflight directive.

**`.context/praxis/templates/documentation/standard.md`** (Recommendations 3 + 6 — Assumption Log audit + deviation meta-counter)

Two new conditional sub-steps inserted between Step 3 (Update Task Status and Index Fields) and Step 4 (Evaluate Diagrams).

**Step 3a (Assumption Validation Log Audit)** is conditional — skip if the spec lacks an Assumption Validation Log section in `spec.md`. Otherwise, walk the log as an explicit four-point checklist for each row: read the row, check whether this task's evidence supports a status change, perform the Edit on `spec.md` if so (Current Status, Validated When, Validation Method, Outcome), or note the override decision in the documentation handoff if not. Replaces what was previously a contemplative pass with a mechanical pass. References the lifecycle states (Confirmed | Challenged | Invalidated | Refined).

**Step 3b (Deviation Meta-Counter Update)** is conditional — skip if `tasks/index.yaml` lacks a `meta.deviation_tracking` block, or if this task's `deviations` array contains no `budget_counted: true` entries. Otherwise, count the `budget_counted: true` entries (`n`), increment `meta.deviation_tracking.current_count` by `n` (NOT by 1), and append the task ID to `tasks_with_deviations` if not already present. The prose explicitly carves out `pre_approved: true` divergences and orchestrator-level out-of-task-scope deviations as NOT incrementing the counter. Includes the human-decision-handoff framing that `expected_per_10_tasks` is a reflection signal — descriptive, not constraining — surfaced during `/pause` or end-of-spec retrospective and not blocking progress.

**`.context/praxis/templates/documentation/deviation.md`** (parity edit — same Step 3a + meta-counter shape)

For consistency, mirrored the Step 3a Assumption Validation Log Audit into `deviation.md` between Step 3 and Step 4 (Record the Deviation). Also updated `deviation.md`'s existing Step 4 meta-level instruction to use the same `n`-based increment logic and the same out-of-scope framing as `standard.md`'s Step 3b. The previous deviation.md instruction said "Increment `current_count` by 1 / Add the task ID to `tasks_with_deviations` if not already present" — replaced with the count-`budget_counted: true`-entries form and the descriptive-not-constraining framing.

The reason both templates received the meta-counter edit: the documentation step's template selection happens at execution time (the agent autonomously picks `standard.md` or `deviation.md` based on the generator's handoff). The e2e-2-1 task itself produced four deviations but used `documentation/standard.md` because the deviations were classified by the generator as runtime discoveries within an otherwise-on-plan execution; future tasks might end up at either template, and the meta-counter logic must be identical.

**`.context/praxis/templates/generator/playwright-spec.md`** (Recommendation 4 — new advisory file)

Authored a new template file at `.context/praxis/templates/generator/playwright-spec.md`. Style matches existing generator templates (notably `react-island-on-php.md` and `general.md`): role statement at top, "Your Task" and "Context" sections, a numbered list of invariants with WRONG/RIGHT code blocks and "What to verify" bullets, a Mechanical Verification Before Declaring Done checklist, a "Lessons That Apply" section, a "What This Template Does NOT Cover" section, and a final Output Format section.

Covers the four invariants from the human-decision handoff:

1. **WHATWG URL trailing-slash invariant** — any base URL with a subpath (e.g., `https://example.com/wp/`) MUST end in `/`; without it, WHATWG URL resolution treats the subpath as a file-path sibling rather than a parent directory, and `login()`'s relative `wp-login.php` resolves to `https://example.com/wp-login.php` instead of `https://example.com/wp/wp-login.php`.

2. **Two-URL design** — instance-level `baseURL` (passed to `RequestUtils.setupRest()`, used by `login()` for relative-path requests) is the WP-subpath form with trailing slash; module-level `WP_BASE_URL` (read from `process.env.WP_BASE_URL` at module load time, used by `getAPIRootURL()` for REST discovery) is the SITE ROOT.

3. **Pre-imports `process.env.WP_BASE_URL` assignment** — explains the CJS source-order invariant that makes the pattern work in Playwright's runner (import statements compile to `require()` calls executed in source order; setting `process.env.WP_BASE_URL` before the import statement guarantees the env var is set before the package's `config.js` loads). Calls out that ESM-hoisting runtimes (native Node ESM, Vitest with `transformMode: 'web'`) would silently break this pattern.

4. **The build-types directory is the contract** — `node_modules/<pkg>/build-types/<area>/index.d.ts` is authoritative, the README is descriptive. For v1.45.0 the API uses `storageStatePath` (path string), not `storageState` (object form). When a type-check failure names a property of the package's public API, the FIRST debugging step is reading the build-types file.

Plus a Cross-Source Schema Parity section linking back to the lesson and naming the count-checks for `setup-free` (4× in `playwright.config.ts`) and `playwright/.auth/free.json` (1× in setup spec + 2× in config). References e2e-2-1's handoffs (`evaluator-result-4.md`, `generator-result-4.md`) as worked examples per the human-decision handoff's instruction.

**`.context/praxis/templates/composition-diagram.md`** (catalogue synchronisation)

Three updates to keep the catalogue in sync with the template-file changes:

- Added a new entry for `generator/playwright-spec.md` in the Generator Templates section (between `react-island-on-php.md` and `refactor.md`), with the standard "What it contains / Suited for / Examples / Selection guidance" shape used by other entries.
- Added a one-line entry to the Template Reference list under Generator Templates pointing at the same advisory.
- Updated the existing `evaluator/prompt.md` and `evaluator/php-evaluator.md` descriptions in the Evaluator Templates section to reflect the e2e-2-review TR1 reconciliation (Option A — `baseline: true` is now diagnostic-only, no `baseline-pass` row in the verdict table).
- Updated the `general.md` description to document the new Peer-dependency preflight directive.
- Added a new paragraph after the existing "audit_summary block" paragraph in the Documentation Templates section describing the new Step 3a (Assumption Validation Log Audit) and Step 3b (Deviation Meta-Counter Update) sub-steps, plus the parity edits in `deviation.md`.

## Findings During the Work

- **No template files in unexpected locations.** The review report's line ranges for the evaluator template (lines 122-138 for the Baseline-Failure Triage section, lines 290-300 for the verdict rules table) and the generator template (lines 79-90 for the Known peer-dep section) were verified by `rg -n` lookups before editing and matched. Both files held shape between review and review-fix.

- **`documentation/standard.md` did not previously have any spec.md update language at all.** The review's Recommendation 3 was framed as "Strengthen the Assumption Validation Log update instruction" but the prior instruction did not exist — the documentation prompt instructed the agent on session writing, index updates, diagram evaluation, and commit messages, but not on `spec.md` updates. The fix took the form of adding a new conditional sub-step (Step 3a) rather than tightening an existing pass.

- **`documentation/deviation.md`'s Step 4 already had a meta-counter instruction** (`Increment current_count by 1 / Add the task ID to tasks_with_deviations if not already present`), but it incremented by 1 rather than by the count of `budget_counted: true` entries. Updated for consistency with the new `standard.md` Step 3b, and parity-mirrored Step 3a (Assumption Validation Log Audit) into `deviation.md` so both templates carry the same audit discipline regardless of which one the documentation agent autonomously selects.

- **No Playwright-related template was previously available.** `generator/playwright-spec.md` is a genuinely new template, not an extension of an existing one. The composition-diagram entry positions it between `react-island-on-php.md` (which addresses a related but distinct WordPress-host wiring shape) and `refactor.md`.

- **The `cross-source-schema-parity.md` lesson's main `Validation` paragraph tracks the discovery-framework spec's promotion history** (weights 2 → 3 → 4 → 5 across phases 4 → 5 → 6 → 7). Adding a Phase-2-of-`automated-e2e-tests` evidence trace as a Validation extension would have required either inventing a new weight tier or re-promoting the existing weight 5 — neither felt right. The fix took the form of extending the "When it applies" bulleted list with the Playwright project-name and storageState-path examples (single-paragraph addition, matching the existing bullet style), which is the shape Action 1 of the human-decision handoff requested.

## Re-Review Recommendation

After review-fix is documented, the orchestrator should dispatch a Phase 2 re-review (`e2e-2-review` re-run, producing `phase-2-re-review.md` scoped to this remediation diff). Phase advancement to Phase 3 happens after the re-review passes — not after this step.

The re-review's surface is intentionally narrow: it should verify the M1 spec.md edit and M3 tasks/index.yaml edit applied cleanly, the lesson extension reads naturally against the existing list, the evaluator and generator template edits hold shape against the lesson references, the documentation template steps are parseable and unambiguous, the new playwright-spec.md advisory aligns with the four invariants in the e2e-2-1 worked example, and the composition-diagram synchronisation does not introduce stale references. The mechanical gates (type-check, lint, test, build) will still be green at HEAD because no source code was modified — only spec, lessons, and templates.

## Boundaries Honoured

- No `git add` / `git commit` / `git push` run.
- `current_phase` and `next_task` in `tasks/index.yaml` were NOT modified — the documentation step owns those fields after a re-review pass.
- e2e-2-1 was not re-run; review-fix is targeted remediation, not a full task replay.
- No mechanical validations re-run — the review step had already verified all four gates green at HEAD.
