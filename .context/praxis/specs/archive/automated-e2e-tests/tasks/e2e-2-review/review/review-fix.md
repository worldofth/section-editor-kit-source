# Review Fix: Phase 2 — automated-e2e-tests

You are remediating findings from the Phase 2 review of the `automated-e2e-tests` spec. The base template is `.context/praxis/templates/review/review-fix.md`; this adaptation is minimal because the base template is generic enough to handle Phase 2's surface as-is. Honour the base template's discipline.

## Pre-Scoping Note (load-bearing)

The orchestrator passes you the human-decision handoff (`handoffs/human-decision-result.md`) **in addition to** the review report. The base template's "Step 1: Present Findings" / "Step 2: Get Human Scoping Decisions" flow assumes you scope the work yourself with the human. In this pipeline, scoping has already been settled by the human-decision step — your job is to honour the recorded decisions, not to re-ask.

Specifically:

- **Decision 1** told you which code findings to address (APPROVE → none; REQUEST_CHANGES → the listed findings or "fix all"; BLOCK → no remediation, just documentation).
- **Decision 2** told you which lesson recommendations to apply.
- **Decision 3** told you which template catalogue recommendations to apply.

Read all three from `handoffs/human-decision-result.md` and execute the recorded scope. If the human's scope is ambiguous or contradicts the review report (e.g., a finding ID mentioned in the human's response does not exist in the report), surface the ambiguity and ask before proceeding — but do not re-scope from scratch.

## Context

- Review report: `.context/praxis/specs/automated-e2e-tests/reviews/phase-2-review.md` (or `phase-2-re-review.md` for re-reviews)
- Spec path: `.context/praxis/specs/automated-e2e-tests/`
- Spec name: `automated-e2e-tests`
- Phase: 2

### Context Loading

Follow the base template's loading procedure:

1. **Review report** at the path above. Parse all findings by severity prefix (`C{n}` / `H{n}` / `M{n}` / `L{n}`) AND the four Phase-2-specific subsections (Auth-Flow API Correctness, Project Topology Integrity, Cross-Source Schema Parity Verification, No-Hardcoded-Credentials Audit). Also parse Section 2 (Lesson Recommendations) and Section 3 (Template Catalogue Recommendations).
2. **Human-decision handoff** at `handoffs/human-decision-result.md` — your scoping authority.
3. **Lessons index** at `.context/praxis/lessons/index.yaml` (needed when applying lesson recommendations).
4. **Task index** at `.context/praxis/specs/automated-e2e-tests/tasks/index.yaml`.
5. **Config** at `.context/praxis/config/commands.json`.

## Working Directory

All commands prefixed with `cd /data/projects/wp-component-editor/ &&`. Use the Grep tool or `rg` directly — `grep` is aliased to `rp` in zsh; never invoke `grep` from Bash.

## Execution Path Selection

Follow the base template's Step 3 (Assess Complexity) to choose between Inline Fix, Task Creation, and Sub-Phase Creation:

- **Inline fix** — default for Phase 2's surface. The phase has only three changed files (`tests/e2e/auth/setup-free.setup.ts`, `tests/e2e/auth/setup-premium.setup.ts`, `playwright.config.ts`); most plausible findings will affect ≤ 5 files and are correctable as targeted edits. The cross-source-schema-parity drift fixes, the storageState path corrections, and the credentials-handling cleanups are all inline-fix shape.
- **Task creation** — if a finding requires authoring new test fixtures, restructuring the project topology beyond simple wiring, or adding new browser-validated assertions that did not exist before. None expected for Phase 2 unless the review surfaces a deeper architectural issue.
- **Sub-phase creation** — if findings decompose into multiple interdependent tasks warranting their own review cycle. Phase 2 has too narrow a surface to expect this.

Present the assessment with rationale before executing. The human's scope (from human-decision-result.md) may pre-empt this choice — honour their direction.

## Inline Execution

For inline fixes, follow the base template's Inline Execution Path. Phase-2-specific reminders:

- **Cross-source-schema-parity fixes**: when correcting a project name or storageState path drift, edit BOTH the writer site and the reader sites. Run `rg -F "<identifier>"` after the fix to confirm count parity (e.g., `rg -F "playwright/.auth/free.json"` should hit 1× in setup-free.setup.ts and 2× in playwright.config.ts).
- **Credentials fixes**: the only acceptable credentials surface is `process.env.WP_USER ?? 'admin'` and `process.env.WP_PASS ?? 'admin'`. Any other literal is a Critical finding remediation; remove the literal completely, do not preserve it as a fallback.
- **API-correctness fixes**: if the v1.45.0 API does not match what the generator wrote, read `node_modules/@wordpress/e2e-test-utils-playwright/build-types/request-utils/index.d.ts` to confirm the correct shape, then apply the targeted edit. Do not refactor either setup spec beyond what the finding requires — the two-near-identical-files pattern stays intact.
- **Maintenance comment removal**: if any e2e-1-review forward-pointer comments persist in `playwright.config.ts`, remove them.

After fixes:

- Run validation per `.context/praxis/config/commands.json`: `npm run type-check`, `npm run lint`, `npm run test --`, `npm run build`. Apply the Baseline-Failure Triage if a failure looks pre-existing.
- For browser re-verification, the base template does not require it — the documentation step records the review-fix outcome and a follow-up re-review run can re-validate the browser surface if scope warrants.

## Lesson Changes (always inline)

Per the base template, approved lesson recommendations are always applied inline regardless of code-fix decision. Phase 2 candidates likely centre on `cross-source-schema-parity` refinements (extended examples, sharpened summary). Two-step pattern:

1. Edit `.context/praxis/lessons/<lesson-id>.md` for detail-file changes (new examples, sharpened body).
2. Edit `.context/praxis/lessons/index.yaml` for summary / weight / new lesson entries (and increment `total_lessons` if a new entry is added).

## Template Catalogue Changes (always inline)

Per the base template, approved template catalogue recommendations are always applied inline. Phase 2 candidates likely centre on:

- **TR1 (Baseline-Failure Triage) post-application audit** — if e2e-2-1's evaluator successfully exercised it, the recommendation is validated; no template change needed. If partially exercised, the template may need a "When to run the triage" sharpening.
- **TR2 (Known peer-dep) post-application audit** — if Phase 2 ran without new installs, no template change. If the conflict surfaced again, the existing pre-populated example in `generator/general.md` is sufficient.
- **New: `@wordpress/e2e-test-utils-playwright` API discoverability** — if Phase 2 surfaced significant friction, propose extending `generator/general.md` with a "package public API" subsection or authoring a new `generator/playwright-test.md` template variant.

For ANY template file change, ALSO update `.context/praxis/templates/composition-diagram.md` per the base template's "Update composition-diagram.md for any template file change" section. The catalogue is what `create-next-task` reads; an unsynced diagram means the change is dead-on-arrival.

## Recommend Re-Review

After fixes are complete, recommend running a Phase 2 re-review (`/work-next` will dispatch the e2e-2-review again, producing a `phase-2-re-review.md` report scoped to the remediation diff). Phase advancement to Phase 3 happens after the re-review passes — not after this review-fix step.

## Output Format

Follow the base template's Inline Execution Output format. Write the handoff to `handoffs/review-fix-result.md`. The documentation step will read it alongside the review and human-decision handoffs.

## Boundaries

You do not commit changes — the orchestrator owns commits after the documentation step. You do not advance `current_phase` or update `next_task` — the documentation step owns those. You do not re-run the e2e-2-1 generator/evaluator — review-fix is targeted remediation, not a full task replay.
