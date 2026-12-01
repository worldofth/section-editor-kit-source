# Task Creation Result — e2e-7.5-5

## Task overview

Task e2e-7.5-5 — "Investigate [SectionEditor] Container 0: Missing required elements warning — diagnose source call site and either fix the malformed-mount root cause or document workaround + Phase 8 follow-up; do NOT silently guard" — is the fifth task of Phase 7.5 and the only audit-shaped task in the phase. Its concrete deliverable is a markdown findings document at `tests/e2e/shared/section-editor-warning-diagnosis.md` recording the call-site diagnosis, the cause classification (product bug / test-environment artefact / framework warning), and the resolution path taken (small-fix-in-this-task / Phase-8-route / spec-or-fixture-adapt / no-action-needed).

The task exists because Phase 7 review's M2 finding flagged a recurring `[SectionEditor] Container 0: Missing required elements` console-error during kitchen-sink-premium dispatches. The kitchen-sink passes despite the warning, but silent warnings accumulate and become noise; left unattended, a future real warning would be invisible inside the noise. The task's value is BOTH the diagnosis (what the warning tells us) AND the discipline (M-severity findings get systematic triage, not silent skip).

The task has a non-trivial constraint that distinguishes it from a typical bug-fix: silent guarding is forbidden. Adding `// eslint-disable-next-line`, a `WCE_E2E_FIXTURES === '1'` runtime gate suppressing the warning, a `console.error` → `console.debug` log-level downgrade, or a comment-only "this is harmless during e2e" without addressing the root cause are all explicitly non-acceptable resolutions per `lessons/out-of-scope-validation` (weight 5). The deliverable's job is to make the warning's cause **visible**, not invisible.

The four candidate warn sites are at `src/main.tsx` lines 38, 46, 71, plus exception-handler sites at lines 56, 66, 79. The "Missing required elements" exact text narrows to lines 38 (hiddenInput / rootElement null) or 46 (configScript null); the static context file's "The four candidate warn sites" section provides verbatim code snippets. The investigation runbook narrows the candidate via dispatch-time console capture and live wp-admin probes.

## Template catalogue patterns referenced

The generator prompt uses **`generator/audit.md`** as the structural backbone. The pure-audit shape — deliverable IS a markdown findings document, no-fix discipline default, no source code modified outside the deliverable — exactly matches this task's needs. `audit.md`'s framing ("auditor, not implementer") plus its forbidden-side-effects discipline (no commits to non-deliverable paths) plus its scope-containment requirements (final `git status` shows only deliverable + handoffs/screenshots/) provide the structural guardrails this task needs.

The static context file `generator/m2-finding-and-investigation-runbook.md` is paired with `audit.md` per the catalogue's "typically paired with a procedure file" guidance. The runbook gives the seven-step procedure (read main.tsx, capture warning during dispatch, identify call site, server-side render path inspection, classify, decide small-fix vs Phase 8, restore working tree). This is the "audit-procedure.md" pattern documented in `audit-procedure-template.md`.

The task extends `audit.md`'s default no-fix discipline with a small-fix exception (< 30min, < 5 files, deliverable-first ordering). This is a deliberate departure documented in the prompt body and the manifest. The exception is opt-in: the default behaviour is no-fix with Phase-8-route or test-environment-artefact-diagnosis; the small-fix path is taken only when diagnosis converges on a clearly-bounded fix. The deliverable-first ordering protects against the "fix first, document later" anti-pattern that would lose the diagnosis trail.

The evaluator prompt adapts `evaluator/prompt-markdown-only.md` because the primary deliverable is markdown. Phase 1 mechanical checks are conditional — they run only if the generator chose the small-fix path. Phase 2 dispatches the kitchen-sink-premium project to verify the audit's verdict matches reality (warning still fires / warning resolved / classified as artefact). Phase 3 includes a forbidden-resolution audit (silent-guard pattern detection in the diff) that is unique to this task's domain.

The documentation prompt is `documentation/standard.md` with deviation variant fallback for the small-fix path. The audit_summary block in documentation-result is populated per the deliverable's findings counts.

## Validations rationale

The task's `validations` array is `[type-check, lint, test, browser]` per the global tasks index. The choice rationale:

- **`type-check` included**: only relevant if generator took the small-fix path (modified TS code). Otherwise `not-applicable`. Including it in the validations array means the evaluator runs it conditionally without needing to re-classify.
- **`lint` included**: same reason as type-check, plus an additional purpose — the evaluator's Phase 3 silent-guard audit explicitly checks for new `eslint-disable` directives near the warn sites. Lint as a validations slot supports this audit.
- **`test` included**: Vitest unit suite as a regression check confirming the audit's small-fix (if any) doesn't break unrelated unit tests.
- **`build` excluded**: the audit is markdown-only by default; the small-fix exception's < 5-file budget makes a full bundle rebuild excessive signal. If a real product bug is fixed and rebuild verification matters, that's a finding for the evaluator to flag — but build isn't in the routine validation slot.
- **`browser` included**: kitchen-sink-premium dispatch is the only way to verify the audit's verdict (warning still fires / no longer fires) against reality. Required.
- **`php-test` excluded**: no PHP touched (or if touched in a small-fix scenario, the fix is bounded to a render-path file unlikely to require full PHPUnit re-run). Per the index entry, php-test is not validations.

Confirmed against `.context/praxis/config/commands.json`. The kitchen-sink dispatch shape uses `npx playwright test --project=kitchen-sink-premium` — the same Playwright-Dispatch Variant as other Phase 7.5 tasks.

## Prompt design choices

The generator prompt is optimised against six failure modes:

1. **Silent-guard violation as default reaction** — when an experienced developer sees a console.error firing in tests that pass, the natural reflex is "suppress it." The prompt explicitly enumerates five forbidden silent-guard patterns and re-states the prohibition in the boundaries section. The evaluator's Phase 3 audit detects all five via grep. Without the explicit list, generators frequently apply ONE of the five (typically the eslint-disable) and don't recognize it as the lesson violation it is.

2. **Wrong call site identification** — the warning text "Missing required elements" appears at lines 38 AND 46 of main.tsx (different child-element check failures). The static context file is explicit about this and directs the runbook's Step 2 to narrow the candidate via live wp-admin probe. Without the candidate enumeration, generators sometimes assume line 38 is the only candidate and don't investigate line 46.

3. **Scope creep into other Phase 7.5 tasks' domains** — the warning may correlate with the singleton fix (e2e-7.5-2), the global.yaml fixture (e2e-7.5-3), or Chain 4.3 (e2e-7.5-4). Without explicit boundaries, generators sometimes try to "improve" those neighboring artefacts. The boundaries section is explicit: those domains are out of scope for this task; if diagnosis touches them, route to a dependent Phase 8 task rather than modifying.

4. **Fix-first ordering** — even with the small-fix exception, the temptation is to fix the bug FIRST (it's in front of you, you're already in the file) THEN write the audit. This loses the diagnosis trail. The prompt explicitly requires deliverable-first ordering: write the diagnosis, then apply the fix, then document the fix in the deliverable's "Fix Applied In This Task" section. The evaluator's Phase 3 reviews the deliverable's structure to verify the diagnosis is recorded independently of the fix.

5. **Phase 8 task entry omission** — when taking the Phase-8-route, generators sometimes write the deliverable's "Recommendations for successor" section but forget to actually author the new task entry in `tests/index.yaml`. The recommendation becomes a comment in a markdown file rather than a queued task. The prompt's Step 5 directs the generator to add the task entry; the evaluator's Phase 3 verifies its existence via grep.

6. **"No longer reproduces" diagnosis as a non-deliverable** — if Step 0 confirms the warning no longer fires (likely because e2e-7.5-2's singleton fix incidentally resolved it), the generator might think "no warning to investigate, task is no-op." The prompt explicitly directs that a clean "no longer reproduces" deliverable IS the right artifact: it documents the disappearance, identifies which earlier change likely closed the warning, and serves as a precedent for future regression tracking.

The static context file `generator/m2-finding-and-investigation-runbook.md` carries seven distinct load-bearing pieces of context: M2 finding text, three acceptable deliverable outcomes, forbidden-resolution list, four candidate warn-site locations, seven-step investigation runbook, deliverable structure, scope-classification criteria. Inlining any of these into the prompt body bloats it; the structured static context file makes them rereadable in iter-N+1 if the task retries.

## Concerns and risks

**Warning may have already been resolved**. e2e-7.5-2's view-finder singleton fix may have incidentally resolved the SectionEditor warning if the warning was a downstream consequence of the factory-binding bug. If so, Step 0 of the runbook will find no warning to investigate, and the audit's deliverable becomes a "no longer reproduces" record. This is acceptable — but the audit is still required as a structured artefact rather than skipping the task.

**Console-output capture from Playwright**. Playwright's default reporter prints test output but may suppress console events for passing tests. The runbook directs the generator to use `--reporter=list` or DEBUG env vars to capture console output during dispatch. If the default capture doesn't include the warning, the generator may need to enable `page.on('console')` event capture in the kitchen-sink spec — which would be a kitchen-sink-spec edit out of scope for this task. The runbook addresses this by suggesting agent-browser as a fallback live-probe alternative.

**Small-fix budget clarification (post-review-fix)**. The original "< 5 files" boundary was ambiguous on whether file count meant distinct files modified, edits applied, or total diff line count. After the phase review's REQUEST_CHANGES iteration, the runbook's Step 6 now defines the budget precisely: ≤ 5 distinct files modified per `git status` count (multiple edits to one file count as 1 file); the audit deliverable does NOT count toward the 5-file budget; no NEW files created (other than the audit deliverable itself); fixes spanning multiple subsystems (e.g., PHP render + TypeScript hook + stylesheet) don't qualify even at low line count. The prompt and evaluator both reflect the clarified definition, which removes the prior ambiguity.

**Silent-guard pattern false positives**. The evaluator's Phase 3 silent-guard audit greps for `eslint-disable`, `WCE_E2E_FIXTURES`, and `console.warn|console.debug|console.log` in the diff. The first two are unambiguous; the third has a false-positive risk — a legitimate small-fix that happens to add a benign console.log elsewhere in main.tsx would trip the grep. The evaluator prompt addresses this by directing the evaluator to read the deliverable's "Fix Applied In This Task" section to discriminate; if the deliverable says "fix is structural, no log-level change" and the diff shows a new `console.log`, that IS a finding.

**Phase 8 task ID collision**. If the generator chooses Phase-8-route and authors a new task entry, the chosen task ID (e.g., `e2e-8-fix-section-editor-warning`) must not collide with existing or planned task IDs. `tests/index.yaml` already has `e2e-8-1` (lessons capture), `e2e-8-review`, `e2e-review-full`, `e2e-final`. The generator should pick a non-conflicting ID like `e2e-8-2-fix-section-editor` or use a dedicated audit-driven slug. The evaluator's Phase-8 task entry audit checks for unique ID and proper `dependencies` setup but doesn't enforce a specific naming convention.

**Server-side renderer file location ambiguity**. The runbook directs the generator to find where the section-editor container DOM is generated. The likely candidates are `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` and Blade templates, but the exact location is implementation-specific. If the renderer is spread across multiple files (e.g., AdminPages.php emits the wrapper div, a separate template emits the inner script tags), the diagnosis requires tracing across files. The runbook addresses this by directing wide grep for `cf-section-editor`, `data-cms`, `data-config` — but the generator may need to follow render flow across PHP / Blade / WordPress hooks to find the discrepancy.

**Diagnostic depth vs task complexity**. The task is allocated 2hr complexity, which is tight for a deep root-cause investigation. The runbook's seven steps are designed to converge quickly; if Step 4's classification is uncertain, the generator should default to Phase-8-route rather than continuing to dig (the route IS the legitimate "I need more time" outcome). The deliverable then becomes a structured handoff rather than a complete diagnosis.
