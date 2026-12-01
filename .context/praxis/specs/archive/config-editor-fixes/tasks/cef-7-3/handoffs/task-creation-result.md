# Task Creation Result — cef-7-3

## Task overview

cef-7-3 is the canonical Phase 7 verification: browser-driven end-to-end validation of the kitchen-sink section authored by cef-7-2. The deliverable, `render-fidelity-findings.md`, records per-field round-trip verdicts (pass / fail-render / fail-save / partial / blocked / not-tested) covering every user-editable field in `kitchen-sink.yaml`. The headline test is the `hidden` field's `sectionId` — the cef-4-3 implementation added the transformer cases but cef-7-1's audit confirmed no fixture had ever exercised the config-set value path through to render. cef-7-2 fixed the fixture (added `value: kitchen-sink-section-id` to the kitchen-sink hidden field, made the Blade emit it at `data-section-id` on the container `<div>` and at `[data-handle="sectionId"] pre`); cef-7-3 verifies the value actually reaches render. The deliverable also drives cef-7-fix-N task creation downstream — any non-pass verdict is a candidate for a fix task.

## Template catalogue patterns referenced

The generator prompt adapts `.claude/templates/generator/audit.md` as the discipline spine. cef-7-3 mirrors cef-7-1's audit structure (deliverable IS the work product; no-fix discipline; scope-containment via `git status` verification by the evaluator) but its procedure is browser-driven rather than read-only. The pairing convention with a separate procedure file is honoured: `generator/browser-procedure.md` is created as the runbook, derived from `.claude/templates/generator/audit-procedure-template.md` but tuned for the WP authoring + render path (snapshot → populate → save → render → verify → cleanup). The procedure's "Repository-specific paths and config" section names commands.json keys, the kitchen-sink artefacts, and Docker preflight commands.

A second static context file, `generator/test-values.md`, provides a deterministic value per field handle. This is unusual at the praxis layer but justified here: a values dictionary makes the validation reproducible across iterations (if the agent invents values at runtime, retry attempts pick different values and verdict comparisons across iterations are meaningless). The dictionary covers all 35 user-editable fields plus the four deliberate exclusions (with reason).

The evaluator prompt is heavily adapted from `.claude/templates/evaluator/prompt.md`. Phase 1 mechanical checks are skipped (validations is `[browser]` only — no type-check / lint / test / build apply since no source code is touched). Phase 2 is restructured around verifying the browser scenarios actually ran (5 checkpoint screenshots present; test page moved to Trash; no blocking error reported). The evaluator does NOT re-execute the scenarios — the generator does that work, and re-execution would be expensive and could interfere with the test-page state. Phase 3 is restructured into five sub-phases: scope containment (HARD GATE — kitchen-sink fixture must be byte-identical), deliverable completeness (sections present, row count matches, headline test detail present), verdict grounding (spot-check 3 random rows against test-values + screenshot 04), headline test specifically (verify the cited DOM excerpts match the verdict), and out-of-scope discipline.

The documentation prompt uses `.claude/templates/documentation/deviation.md`. Browser tests routinely surface unanticipated findings; the deviation template's `### Deviations from Plan` and `### Disposition Shifts` sections give the right scaffolding. The prompt includes explicit downgrade-to-standard instructions if the validation runs entirely clean (no deviations, all `pass` verdicts, no out-of-scope observations) — preventing inflated deviation tracking.

## Validations rationale

The task's `validations: [browser]` is correct for what it actually does:

- `browser` — confirmed in `.claude/config/commands.json` (browser scenarios via agent-browser; WP credentials and URLs are in `wordpress.*` keys). The browser scenario IS the validation.
- `type-check` / `lint` / `test` / `build` / `php-test` / `lint-config` / `lint-config-field-types` — all excluded because no source code, no tests, no fixture mutation, no PHP, no plugin YAML touched. cef-7-3 only mutates a WordPress database row (the test page) which is not in `git status`.

## Prompt design choices

The generator prompt is optimised for **complete browser execution + grounded verdict capture + no-fix discipline**. The largest single risk is silent fix-by-the-way — the agent notices a Blade rendering issue mid-validation and "improves" it, breaking out-of-scope-validation. The prompt names the lesson explicitly, lists the allowed-files set, and the evaluator's HARD GATE checks `git status` for any kitchen-sink fixture mutation.

The second-largest risk is fabricated verdicts — the agent reports `pass` for a field without actually checking the rendered DOM. The prompt requires verbatim DOM excerpts (not paraphrases) for every non-pass verdict, AND the evaluator spot-checks 3 random rows against the screenshot evidence. Two layers of defence.

The third risk is incomplete browser execution — the validation aborts mid-scenario due to a CLI ref-stale error or Docker hiccup, but the agent reports partial findings as if complete. The prompt's self-check enumerates required completion criteria; the evaluator verifies all 5 checkpoint screenshots are present and the test page disposition is recorded.

The fourth risk is fixture contamination — the agent saves through `kitchen-sink.yaml` (the canonical committed fixture) instead of using the WordPress test page. The `fixture-isolation-for-round-trip-tests` lesson (newly added in cef-7-0) governs this; the prompt names the lesson and the procedure clarifies "the page being authored is the test bed; the kitchen-sink fixture is the COMMITTED test surface".

The fifth risk is URL silent-fallback — a wrong URL silently resolves to a fallback handler, masking failures. The `spec-assumed-URL-verification` lesson (also newly added in cef-7-0) governs this; the procedure's Step 0 explicitly enumerates the URLs to verify before authoring scenarios.

The two static context files (`browser-procedure.md` and `test-values.md`) carry the operational knowledge. Without them, the agent would re-derive scenario steps and per-field test values from the kitchen-sink fixture on each iteration — fragile and non-reproducible. The dictionary's deterministic values make verdict comparison auditable.

The evaluator prompt is optimised for **scope-containment as a hard gate + verdict-grounding as a spot-check**. Verifying every row would be expensive (35+ fields × spot-check overhead); spot-checking 3 random rows is the right balance — fabricated verdicts cluster (an agent that fabricates one tends to fabricate many), so spot-checking 3 catches systemic fabrication.

The documentation prompt elevates the headline finding (hidden-field `sectionId` verdict) to the first paragraph of the session, because that single bit is what cef-7-review and cef-final ultimately consume.

## Concerns and risks

- **Browser scenarios are flaky.** Re-snapshot discipline, Maps API availability, media library state, Docker uptime — all introduce variance. The procedure's Step 0 enumerates preflight checks; the lesson `spec-assumed-URL-verification` is prescribed; the test-values dictionary marks Maps-dependent fields as eligible for `blocked` verdict. Residual risk: a flaky retry produces different verdicts across iterations. Mitigation: the deterministic test-values dictionary keeps authored values constant; verdict variance across iterations would itself be a finding.
- **Compound-field verdicts may legitimately be `partial`.** If `address.formatted` renders correctly but `address.placeId` doesn't, the field is partially passing. The procedure's verdict rubric includes `partial` explicitly. The evaluator accepts `partial` as a valid verdict (not a fabrication).
- **Tabs flattening at render time** depends on the Blade's accessor pattern (`$data['ksTabs']['tabOne']['tabOneHeading']`). cef-7-2's generator-result confirmed PHP-level data structure includes `__kind: 'tabs'` discriminator. The Blade reads via the nested-array path, NOT via flattening. The browser test reads from the rendered DOM at `[data-handle="tabOneHeading"]` — invisible to the storage shape. Risk is low.
- **`sections` field rendering is ambiguous** (per cef-7-1's audit). cef-7-2 chose to emit the handle list (didn't attempt sub-section rendering). The browser test reads what's actually rendered — handle list or sub-sections, whichever cef-7-2 produced. Verdict captures actual behaviour.
- **Test page may not be cleanable.** If the WordPress install denies trash-permission or the agent-browser session crashes mid-cleanup, the test page may remain in a non-trash state. Mitigation: procedure's Step 6 mandates the trash action and requires recording the disposition. If trash fails, the deliverable's Method section records "could not move to Trash; left in [state]". Not a blocker for verdict — the validation findings are valid even if cleanup is partial.
- **Maps API may not be configured in the test environment.** `address`, `location`, `map` may all be `blocked`. Acceptable per the test-values dictionary — flagged as not a fail.
- **Predecessor was cef-7-2 (passed with deviation).** cef-7-2's deviation: schema fix in `src/types/index.ts` (added `value?: string` to hidden union; ran `generate:schema`). Already landed in main; cef-7-3 doesn't act on it. Per `handoff-runtime-read`: cef-7-3 reads cef-7-2's generator-result-1.md at runtime to confirm storage shapes for compound fields and tabs.
- **Sequential dependency from cef-7-fix-N to cef-7-review.** If cef-7-3's deliverable surfaces non-pass verdicts, the human will likely want to spawn cef-7-fix-N tasks (via another `/create-tasks` round) BEFORE cef-7-review runs. The orchestrator should not auto-advance to cef-7-review without human sign-off on the findings — flagged in the documentation prompt as a soft cue ("surface this in your session entry but do not modify the index speculatively").
- **`requires_human_review: true`** per index entry — the human reads `render-fidelity-findings.md` before any cef-7-fix-N task creation OR cef-7-review dispatch.
