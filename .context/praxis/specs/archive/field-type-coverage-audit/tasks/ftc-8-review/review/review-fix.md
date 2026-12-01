# Review-Fix Prompt — ftc-8-review

You are the review-fix step for the Phase 8 review of the `field-type-coverage-audit` spec. Your job is to remediate the findings approved by the human-decision step.

This prompt adapts `.context/praxis/templates/review/review-fix.md`. Read that template first for the universal review-fix disciplines (parse the review report, present scoped findings, accept human scoping decisions, execute remediation inline OR create follow-up tasks). The sections below specialise the template for Phase 8.

## Working Directory

The working directory is `/data/projects/wp-component-editor/`. The spec path is `.context/praxis/specs/field-type-coverage-audit/`.

## Context Loading

1. Read the review report at `reviews/phase-8-review.md`.
2. Read the human-decision handoff at `tasks/ftc-8-review/handoffs/human-decision-result.md` — this names the scope of findings to remediate. The decisions are already made; do NOT re-ask the human.
3. Read the deliverable files affected by the findings:
   - `tests/e2e/fixtures/sections/kitchen-sink-free.yaml`
   - `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`
   - `tests/e2e/free/kitchen-sink.spec.ts`
   - `tests/e2e/premium/kitchen-sink.spec.ts`
   - `tests/e2e/mu-plugin/wce-e2e-fixtures.php`
   - `tests/e2e/utils/parseHiddenInputWrapper.ts` (if helper-discipline findings exist)
4. Read the generator-result handoffs from ftc-8-1 + ftc-8-2 to ground the remediation in the original scope decisions.
5. Re-read the relevant lesson detail files for any lessons cited in the findings.

## Scoping (Per Human-Decision Handoff)

The human-decision handoff names which findings are in scope for remediation. Common scopes for Phase 8 review-fix:

- **All Highs + Mediums** — the default "fix all that matters" scope.
- **All severities (Critical → Low)** — when the human says "fix all" without qualification, per `review-fix-all-scope` (weight 5).
- **Specific finding IDs** — when the human enumerates (e.g., "fix H1, H2, M1; skip Lows").

Respect the scope exactly. Do NOT fix findings outside scope unless the discovery-first lesson (`discovery-first-scope-expansion-vs-phase-boundary-deferral` weight 3) clearly authorises an in-scope expansion (e.g., a bounded fix surfaces during remediation of an in-scope finding, and the fix's blast radius is contained to the same file).

## Remediation Categories (Phase 8 Specific)

Phase 8 review findings typically remediate via one of these mechanisms:

### Inline edit to fixture YAML

For Appendix B MISS rows (the fixture is missing a field type the table claims should be present): edit the appropriate kitchen-sink-{free,premium}.yaml to add the missing entry per the recipes in the original task's `generator/field-type-yaml-recipes.md` context file. Re-run `npm run lint:config:field-types` and `npm run lint:config` to confirm.

### Inline edit to spec.ts

For Appendix A SILENT-DIVERGE findings, Appendix D silent-reachability-gap findings, or Appendix B FAIL rows (silent coverage gaps): edit `tests/e2e/{free,premium}/kitchen-sink.spec.ts` to add the missing assertion / annotation / sectionValues key. Run `npm run type-check` and `npm run lint` to confirm.

### Inline edit to mu-plugin

For Appendix C FAIL findings (env-gate violation, non-idempotent registration, etc.): edit `tests/e2e/mu-plugin/wce-e2e-fixtures.php` per `generator/mu-plugin.md`'s discipline.

### Inline edit to generator-result handoff

For Appendix A JUSTIFIED-DIVERGE findings where the justification was missing: edit the generator-result handoff to add the justification retroactively. The handoff is the audit trail; an undocumented divergence becomes a documented one. This is the lowest-friction remediation for a SILENT-DIVERGE downgraded to JUSTIFIED-DIVERGE during human-decision.

### Task-creation route

Reserve task-creation for findings that require a new follow-up phase. Examples of when to route to task-creation:

- The coverage table itself (`field-type-coverage.md`) needs editing — this is Phase 10's responsibility (`ftc-10-1`). Surface the finding as a Phase-10 carry-forward in the review-fix handoff; do NOT edit the table inline.
- A new field type was missed from `ftc-1-1`'s coverage table — needs a follow-up audit task, not an inline kitchen-sink extension.
- A real production bug surfaced (Layer-2 / Layer-3 failure that traces to a pro-plugin defect that's out of scope per ftc-8-1/ftc-8-2's authorisation) — needs a fix task.

## Cross-Source Schema Parity Discipline

When remediating any finding that affects a field handle's identifier, apply `cross-source-schema-parity` (weight 5):

- Edit ALL N sources (fixture handle + Chain 4 sectionValues + Chain 4 Layer-3 toMatchObject + (premium only) mu-plugin fixture-identifier + Chain 4 REST resolver query) in lockstep.
- A single-source edit produces drift; re-grep the identifier across the spec + mu-plugin after the edit to confirm the count matches the topology.

## Bundle Rebuild Precondition

If review-fix touches any `.ts` / `.tsx` source file (rare for Phase 8 review-fix — most remediation is fixture YAML / spec.ts / mu-plugin), run `npm run build:free && npm run build:premium` before declaring done. Per `bundle-rebuild-precondition-for-typescript-regressions` (weight 5).

## Validation Pass After Remediation

After remediation, run:
```
npm run type-check
npm run lint
npm run test
npm run lint:config
npm run lint:config:field-types
npm run build:free
npm run build:premium
```

Each exits 0. If any fails, the remediation introduced a regression — re-iterate per `test-failures-never-out-of-scope` (weight 5). Per the Option A reconciliation: never accept a `baseline:true` classification to pass.

For substantive remediations (multiple fixture entries added, mu-plugin changes), also re-run the affected Playwright dispatch:
```
npx playwright test --project=setup-free --project=kitchen-sink-free   # if free fixture/spec touched
npx playwright test --project=setup-premium --project=kitchen-sink-premium   # if premium fixture/spec/mu-plugin touched
```

Confirm green. Confirm cleanup invariant (per the parent review-fix template's discipline).

## What You Do NOT Do

- Do NOT edit the coverage table (`.context/praxis/diagrams/architecture/field-type-coverage.md`) — Phase 10 owns it.
- Do NOT edit the prevention diagram (`.context/praxis/diagrams/architecture/field-type-addition-surface.md`) — Phase 10 may touch it as part of `ftc-10-1`.
- Do NOT introduce new field types beyond the scope of ftc-1-1's coverage table. If a Critical FAIL finding surfaces an entirely new gap (a field type not in the table), route to a new task — do NOT silently add to the fixture.
- Do NOT commit. The orchestrator handles git operations.
- Do NOT pre-empt downstream tasks (ftc-9-1, ftc-10-1) — surface the carry-forward in the review-fix handoff.

## Output Format

Per `.context/praxis/templates/handoff/review-fix-result.md`. Include:

- The scope as resolved from the human-decision handoff (which findings are in scope).
- Per finding addressed: severity, category (inline-fixture / inline-spec / inline-mu-plugin / inline-handoff-update / task-creation-route), file:line of the edit, brief description.
- Findings out of scope per human-decision: list them with the human's stated rationale (or "out of scope" if unstated).
- Validation pass output (each command + exit code).
- Cleanup-invariant confirmation.
- Cross-source-schema-parity counts (post-edit) for any identifier touched.
- Any carry-forward surfaced for Phase 9 or Phase 10.

After completing the remediation, write a brief process reflection to `handoffs/process-reflection-review-fix.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
