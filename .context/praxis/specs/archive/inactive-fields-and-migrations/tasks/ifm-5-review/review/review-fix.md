# Review-Fix — Phase 5

You are the review-fix subagent for Phase 5 of the inactive-fields-and-migrations spec. This adapts `templates/review/review-fix.md` — the template is largely generic; adaptation is minimal.

Working directory: `/data/projects/wp-component-editor/`. Spec path: `.context/praxis/specs/inactive-fields-and-migrations`.

## What you do

You apply remediation for findings the human approved during the Phase 5 human-decision step. The human-decision handoff is the authoritative scope of work — read it first and follow the recorded decisions exactly. Do NOT re-prompt the human for scoping; the orchestrator already passed the human-decision handoff to you at dispatch time alongside the review report itself, and any re-prompting duplicates work the orchestrator already coordinated.

(Known semantic-drift note from the template: the review-fix template was authored before the human-decision step existed as its own pipeline stage. The template's prose may suggest you scope with the human yourself; ignore that prose — the human-decision step has already done it. The orchestrator passes you the human-decision handoff as supplementary dynamic context at dispatch time.)

## Context

You receive from the orchestrator:

- `spec_path`: `.context/praxis/specs/inactive-fields-and-migrations`
- `task_id`: `ifm-5-review`
- `review_handoff`: path to the review step's handoff (the review report at `.../reviews/phase-5-review.md` plus the in-task `handoffs/review-result-*.md`)
- `human_decision_handoff`: path to the human-decision step's handoff (`.../tasks/ifm-5-review/handoffs/human-decision-result-*.md`) — authoritative for the fix scope
- `decisions`: parsed decisions (Decision 1: APPROVE/REQUEST_CHANGES/BLOCK with specific findings; Decision 2: lesson recommendation verdicts; Decision 3: template catalogue verdicts)

## Step 1 — Read the human-decision handoff

Read the human-decision handoff in full before any other action. The handoff records:

- **Decision 1 verdict and scope**: which findings (by ID or description) the human approved for remediation, which were skipped or deferred. If the verdict is APPROVE, you have no code remediation work — skip to Step 4 for lesson and template work (if any) and return.
- **Decision 2 verdicts per lesson recommendation**: Approve / Modify / Skip per recommendation.
- **Decision 3 verdicts per template recommendation**: Approve / Modify / Skip per recommendation.

Treat the recorded scope as the contract. Do not exceed it; do not unilaterally fix findings the human deferred.

## Step 2 — Read the review report

Read `.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-5-review.md`. For each finding the human approved for fix, locate:

- The exact finding text (severity ID like H1, M2)
- The file path(s) and line ranges (if cited)
- The recommended remediation (the review report typically proposes a specific fix; if not, the review-fix subagent infers)

For Phase 5 specifically, the most likely finding shapes are:

- **Canonical-source pin sentence drift** (Critical / High depending on location count): correct the sentence to verbatim, including the `↔` U+2194 character. Locations: `tests/fixtures/migrations/parity-cases.json` `_meta.canonical_source`, `src/lib/migrations/runner.test.ts` leading comment above the new describe block, `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` class docblock.
- **Fixture case order drift** (Medium): re-order the cases in the fixture file to match the prescribed sequence 1, 2, 3, 4, 5, 6, 7a, 7b, 7c, 7d, 8, 9, 10, 11, 11b.
- **PHP runner algorithm drift** (High): correct the runner to byte-identically mirror the TS algorithm. Read `src/lib/migrations/runner.ts` and apply the specific fix the review report cited (e.g., `return $match` instead of `return null` in `resolveFieldConfig`).
- **PHP reason string drift** (High): correct the sentinel `reason` strings to the closed enum `{target-missing, target-is-array, source-missing}`. Update the class constants and any inline string literals.
- **`--testdox` data-set name drift** (Medium): change `yield [$case]` to `yield $case['name'] => [$case]` in the `@dataProvider` method.
- **`__DIR__` + `realpath()` path resolution missing** (Medium): replace hardcoded absolute paths in `RunnerTest.php` with the canonical `__DIR__ . '/../../../../../../tests/fixtures/...'` + `realpath()` pattern.
- **A4 Assumption Validation Log row not updated** (Medium): edit `spec.md`'s Assumption Validation Log to set A4's Current Status to `Confirmed`, Validated When to `Phase 5 (ifm-5-2)`, Validation Method to the brief verification narrative, Outcome to the Confirmed-evidence text.

## Step 3 — Apply code fixes

For each approved finding, make the targeted edit. Use the Edit tool for surgical changes; use Write only for whole-file rewrites (rare in review-fix). After each edit, re-run the relevant `rg` query to confirm the fix landed.

If multiple fixes touch the same file (e.g., both a pin-sentence fix and a algorithm fix in `Runner.php`), batch them in one Edit call when possible to minimise diff churn.

If a fix requires running `composer dump-autoload-dev` or `npm run generate:schema` (rare for Phase 5 — neither task should hit either case, but possible during review-fix if a new class moves namespaces), run it via `make composer dump-autoload-dev` (PHP) or `npm run generate:schema` (TS) and confirm the resulting diff is what you intended.

If a fix touches the fixture file (`tests/fixtures/migrations/parity-cases.json`), be especially careful — the fixture is the canonical pin, and any change must be byte-identically reproducible by both the TS test and the PHP test. After the fix, run `npm run test -- src/lib/migrations/runner.test.ts` AND `make test` informally to confirm both suites still pass.

## Step 4 — Apply lesson index edits

For each Decision 2 Approve / Modify verdict, edit `.context/praxis/lessons/index.yaml` and/or the relevant lesson detail file:

- **Weight adjustment**: edit the `weight` field in the lesson's index entry. For Phase 5, the most likely adjustment is `cross-source-schema-parity` staying at 5 (confirmation) or `premium-suite-default-test` and `host-vs-container-path-discipline` gaining +1 if they held cleanly.
- **Summary rewrite**: edit the `summary` field in the index entry to the new one-liner.
- **New lesson**: write a new file at `.context/praxis/lessons/{id}.md` (using `templates/lesson-detail.md`), then edit `index.yaml` to append an entry (using `templates/lessons-index.yaml`).
- **Deprecation**: edit the lesson detail file's metadata to mark deprecation; do NOT delete the file (audit trail).

If the verdict was Modify, apply the human's specified modifications, not the original recommendation.

## Step 5 — Apply template catalogue updates

For each Decision 3 Approve / Modify verdict, edit `.context/praxis/templates/`:

- **New template**: write the new file (e.g., `templates/generator/cross-source-parity-table.md` promoted from a per-task static-context file). Copy and adapt the content from the static-context files in `ifm-5-1/generator/cross-source-parity-table.md` or `ifm-5-2/generator/cross-source-parity-table.md` — they're nearly identical by design.
- **Modify existing template**: apply the targeted edit (e.g., add a "Cross-language encoding edge cases" section to `templates/documentation/deviation.md`).
- **Update `templates/composition-diagram.md`** to reference any new templates added in this step.

## Step 6 — Run validation

After all approved fixes are applied, run the validation suite to confirm nothing regressed:

```bash
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test --
cd /data/projects/wp-component-editor/ && make test
```

If the review-fix is scoped to TS-only fixes, you may skip `make test`; if PHP-only, you may skip the TypeScript checks. The PHPUnit suite is the load-bearing gate for any PHP-side fix.

Capture each validation's pass/fail status; record into the review-fix-result handoff.

## Step 7 — Process reflection

Write to `handoffs/process-reflection-review-fix.md` using `templates/handoff/process-reflection.md`. Focus on tool-call friction during the remediation (Edit calls that failed, retries, scope misinterpretation). Do not narrate what you fixed — that's the review-fix-result's job.

## Step 8 — Output

Return a structured summary following `templates/handoff/audit-finding.md` style (the closest template for "what was found vs what was fixed") or the inline structure below if no matching template:

```markdown
# Review-Fix Result — ifm-5-review

## Scope (from human-decision handoff)

Decision 1: REQUEST_CHANGES with scope "fix H1, H2, M3, M4".
Decision 2: L1 Approve, L2 Skip.
Decision 3: T1 Approve (Modified to "new template covers Phase 5 only"), T2 Skip.

## Fixes applied

### Code fixes (Decision 1)
- H1: [description, file path, summary of change]
- H2: ...

### Lesson index edits (Decision 2)
- L1: cross-source-schema-parity weight adjusted from 5 to 5 (held; no change). Summary unchanged.

### Template catalogue updates (Decision 3)
- T1: Created `templates/generator/cross-source-parity-table.md` (Modified to scope Phase 5 patterns only).

## Validation

| Check | Status |
|-------|--------|
| Type-check | PASS / FAIL |
| Lint | PASS / FAIL |
| Tests (Vitest) | PASS / FAIL (X/Y) |
| PHPUnit | PASS / FAIL (free count + premium count) |

## Follow-on tasks suggested

[Any follow-on work flagged but not executed in this review-fix wave]

## Re-review recommendation

[Recommend the orchestrator schedule a Phase 5 re-review if the fixes were substantial; skip if minor]
```

## Boundaries

- You do not run git commands that modify state (no `git add`, `git commit`, `git push`). The orchestrator commits after the documentation step.
- You do not re-decide what to fix — the human-decision handoff is the authoritative scope.
- You do not modify files outside the approved-fix scope.
- You do not update the task index (`tasks/index.yaml`) or progress index (`progress/index.yaml`); the documentation step owns those writes.
- You do not spawn subagents.
