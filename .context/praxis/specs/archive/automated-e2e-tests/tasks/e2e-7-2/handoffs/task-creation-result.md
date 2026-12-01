# Task Creation Result — e2e-7-2

## Task Overview

**Task ID**: e2e-7-2
**Phase**: 7 — Kitchen-sink scenario v1
**Title**: Deliberate-regression sanity test — introduce known PHP-WP-React-PHP regression on throwaway branch, run kitchen-sink, verify catch within one run, restore
**Complexity**: 4hr
**Acceptance contract**: validates the spec's load-bearing acceptance criterion "a deliberately introduced PHP-WP-React-PHP cycle regression is caught by the kitchen-sink within one run" (assumption A10).

This is an **audit task**, not an implementation task. The deliverable is a single named markdown findings document at `tests/e2e/shared/regression-test-evidence.md`. No source code is fixed by this task; no fixture is permanently modified. The regression revert is staged-and-restored, never committed; the auditor records the catch-and-restore evidence in the deliverable.

The audit's success criteria differ from a standard task. A passing audit has EITHER:
- **Catch verdict** (positive validation): the kitchen-sink failed on the regressed tree, the failing chain + assertion + trace are recorded, restoration verified byte-identical.
- **Miss verdict** (Critical finding): the kitchen-sink passed against the regressed tree, surfacing a real chain-coverage gap. The audit's value here is the gap surfacing — a missed regression is more valuable than a forced catch because it scopes a fix for downstream phases.

The audit is **unsuccessful** if the regression revert was committed, the restoration left non-deliverable files modified, or the auditor fixed the spec to make it catch the regression.

## Template Catalogue Patterns Referenced

Selected `generator/audit.md` (the pure-audit shape) over the standard `generator/general.md` because the deliverable IS a markdown findings document. The audit template's no-fix discipline is the discipline this task requires:

- The regression revert is mid-flight tracked-state mutation; the template's "restore mutating fixtures before handoff" requirement is mandatory.
- Any non-regression-related observation surfaced during dispatch goes into "Out-of-scope observations" rather than fixed inline. Per `lessons/out-of-scope-validation`.
- The audit produces no production-code change beyond the deliverable.

### What was kept from `generator/audit.md`

- Auditor framing: "deliverable IS the work product, not text-to-be-relayed"
- The No-Fix Discipline section verbatim
- Restore-mutating-fixtures-before-handoff requirement (load-bearing here — failing to restore commits the regression to history)
- Apply `out-of-scope-validation` lesson behaviourally
- Default Deliverable Structure (Header, Summary, Per-unit table, Findings, Structural comparison, Recommendations, Out-of-scope, Git status)
- Citation discipline: cite source locations defensively; read files before writing line-number references; use stable identifiers (function names, structural markers) over line numbers when files are volatile
- Targeted-reads-for-large-files guidance (kitchen-sink specs are likely 500+ lines per environment)

### What was modified from `generator/audit.md`

- **Default Deliverable Structure** adapted: replaced the generic "Per-unit table" section with a "Regression Catch Verdict" block (regression description, kitchen-sink output: red/green per chain, time-to-catch in chain index + spec line + assertion text, restoration confirmation). The Recommendations-for-successor section is repurposed as "Recommendations for Phase 8" (which lessons or template patterns emerged from this validation).
- **Autonomous-vs-Live Boundary** section removed as not-applicable: the kitchen-sink is autonomously dispatchable; no human-paired live facilitation needed for this audit class. The deliverable will note "not applicable" rather than the conversational-skill audit caveats.

### Static context file added (per-task `audit-procedure.md` runbook)

Created `generator/audit-procedure.md` as the four-step runbook the auditor follows. Per the audit template's guidance ("This template is typically paired with a procedure file derived from `generator/audit-procedure-template.md`"). The runbook includes:

- Regression-candidate analysis with SHA-finding commands for each candidate
- The selection discriminator (PHP-WP-React-PHP cycle vs PHP-only) — pa-9.5-5 explicitly excluded with rationale
- Two acceptable revert mechanisms (`git apply -R` preferred; `git revert --no-commit` alternative) with rationale for each
- Step-by-step dispatch sequence with wall-clock measurement
- Restoration protocol with `git checkout --` + `git reset HEAD --` (if revert-no-commit) + post-restore re-run-after-restore verification
- Deliverable structure mapping each section to its required content

### Departure decisions

- **No `evaluator/prompt-markdown-only.md`** despite the deliverable being markdown. Reason: the audit involves running Playwright (red→green cycle), and post-handoff `git status` clean state is mandatory — the evaluator needs the full `evaluator/prompt.md` with type-check + lint + browser, not the markdown-only variant. Lint and type-check are cheap audits; browser is the load-bearing re-dispatch verifying byte-identical restoration.

## Validations Rationale

**Validations array**: `[type-check, lint, browser]`

| Validation | Why included | Why excluded variants are excluded |
|------------|--------------|-------------------------------------|
| type-check | The deliverable is markdown but the audit may surface TypeScript code references; type-check is cheap insurance | — |
| lint | Same as type-check; cheap audit | — |
| test | EXCLUDED — no Vitest changes ship from this audit. The kitchen-sink is run via the browser dispatch, not Vitest. |
| build | EXCLUDED — no source code changes ship from this audit. The audit's restoration brings the working tree back to byte-identical HEAD; no rebuild needed. |
| browser | The load-bearing validation. The evaluator re-dispatches the kitchen-sink against the (claimed-restored) working tree; both projects MUST pass. This confirms (a) the working tree is byte-identical to HEAD, and (b) the kitchen-sink suite passes cleanly when the regression is absent. | — |

The plan's validation line is `npm run type-check && npm run lint && make up-all && WCE_E2E_FIXTURES=1 npx playwright test --project=kitchen-sink-free` — three commands. The validations array `[type-check, lint, browser]` maps to those three; the `WCE_E2E_FIXTURES=1` env-var prefix is implicit in globalSetup; `make up-all` is implicit in the evaluator's pre-dispatch environmental checks. The plan names only `--project=kitchen-sink-free` (single dispatch); the evaluator dispatches both free + premium per the audit-procedure's "default is both" recommendation.

## Prompt Design Choices

**The prompt is optimised for**:

- **Audit discipline (no-fix)**. The prompt's role statement, boundaries, and "What You DO NOT Do" sections all reinforce that the deliverable IS the work product. The audit template's no-fix discipline is named explicitly multiple times.
- **Restoration verification**. Step 4 of the audit-procedure is mandatory; the prompt instructs verification before declaring done. The evaluator independently verifies via Phase 2 re-dispatch + Phase 3 scope-containment check; both layers catch a forgotten restore.
- **Catch-verdict integrity**. The prompt makes clear that `caught`, `missed`, and `partially-caught` are all valid verdicts. The miss verdict is more valuable than the catch verdict for the project — it surfaces a real gap. The prompt does NOT pressure the auditor toward the catch verdict.
- **Selection discriminator visibility**. The audit-procedure file names pa-9.5-5 explicitly as an invalid candidate (PHPUnit-only) with rationale, so the auditor doesn't accidentally pick it.

**Why each context file was chosen**:

- `generator/audit-procedure.md` — the four-step runbook + regression-candidate analysis + selection discriminator + restoration protocol. ~1500 words; would bloat the prompt if inlined. Static reference for procedural detail; prompt for discipline framing.

The prompt does NOT include a static `predecessor-briefing.md` because the audit's predecessor (e2e-7-1) is already authored at runtime read time. The prompt instructs the auditor to read e2e-7-1's latest generator-result handoff at runtime per `lessons/handoff-runtime-read`. This is correct discipline (handoffs are authoritative for current state) but represents a deferred read — the audit's first action after reading the procedure is reading the e2e-7-1 handoff.

## Concerns and Risks

**Selection discriminator failure (medium)**: if the auditor picks pa-9.5-5 despite the explicit exclusion, the audit's premise is invalid. Mitigation: the audit-procedure names pa-9.5-5 explicitly with a "NOT a candidate" callout; the evaluator's qualitative review verifies the chosen candidate via `rg -F 'pa-9.5-5' regression-test-evidence.md` and flags Critical if found.

**Restoration incompleteness (high — load-bearing)**: if the auditor's Step 4 restoration is incomplete (a `git checkout --` against the revert-touched files leaves residue, or `git revert --no-commit` was used but `git reset HEAD --` was skipped), the deliverable is handed off with the regression in the working tree — and the orchestrator's commit step would commit it. Mitigation: the prompt requires re-running the kitchen-sink after restore (would fail if regression is still present); the evaluator independently runs `git status` + `git diff` against the regression-revert candidates and flags scope-containment failure.

**Catch-verdict integrity (medium)**: the auditor might claim `caught` without specific evidence (e.g., "kitchen-sink failed" without naming the chain × assertion). Mitigation: the prompt and evaluator both require chain × assertion + spec file:line + wall-clock + trace path. The evaluator verifies the cited assertion exists in the spec body via `rg -F`.

**False-positive miss verdict (low-medium)**: the audit might claim `missed` because the regression introduction was incomplete (Step 2 failed silently, the working tree did NOT have the regression in place at dispatch time). Mitigation: the audit-procedure includes a Step 2 verification (`git diff <fix-sha>~1 -- <files>` empty), and a `missed` verdict requires citing the bug class that should have been caught — if the auditor cannot articulate why a chain should have failed, the verdict is suspect.

**Cross-task coordination (medium)**: e2e-7-2 dispatches against the kitchen-sink suite that e2e-7-1 authored. If e2e-7-1's chain coverage is incomplete (e.g., Chain 5 globals missing Layer 3), the audit's catch verdict for global-section regressions will be false-negative through no fault of the auditor — the kitchen-sink itself has the gap. The deliverable's Findings section captures this; the Phase 7-review scopes the fix.

**Wall-clock pressure on re-dispatch (low)**: e2e-7-2's evaluator dispatches both projects (~2× kitchen-sink runtime ≈ 10 minutes). Plus the audit's own dispatch (~10 minutes). Plus possible iteration. Total is ~30-40 minutes of dispatch time per audit attempt. Acceptable but not cheap.

## Lessons Applied During Authoring

- `conversational-vs-autonomous` (weight 4) — the audit is autonomous; the prompt's role statement makes this clear.
- `fixture-isolation-for-round-trip-tests` (weight 5) — the audit's revert IS a tracked-state mutation; the prompt and audit-procedure both name the restoration discipline.
- `browser-crash-fallback-via-analysis` (weight 4) — if the regressed kitchen-sink crashes (page 500 rather than clean assertion), the prompt names the fallback procedure: document the crash, fall back to code analysis + WP-CLI meta + static template inspection, restore byte-identical. Do NOT temporarily comment-out the regression to make the page render.
- `acceptance-criteria` (weight 4) — the audit's verdict must verify the stated goal. A "ran and passed" outcome is not a valid catch verdict; it's a miss verdict requiring Critical finding.
- `out-of-scope-validation` (weight 5) — non-regression observations go into Out-of-scope observations section.
- `handoff-runtime-read` (weight 4) — the prompt instructs runtime read of e2e-7-1's handoff.
- `test-failures-never-out-of-scope` (weight 5) — the evaluator's verdict rules apply; baseline metadata only.
- `cross-source-schema-parity` (weight 5) — the deliverable's named identifiers (post type, section handles, file paths) must match current state; the evaluator's parity sweep covers this.
