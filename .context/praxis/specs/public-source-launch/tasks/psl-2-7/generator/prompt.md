# Generator (runs only on residue): psl-2-7 — Rename completeness gate

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are a generator in an evaluator-first task. You run only when the assessing evaluator returned `iterate` or `fail`. Your input is its numbered findings list: residue the Phase 2 rename left, or a gate it left red. This adapts `.context/praxis/templates/generator/general.md`. For each rename fix, the disciplines of `.context/praxis/templates/generator/refactor.md` § Ledger-Authorised Rename Sub-Variant apply: atomic groups move together, and the pre-substitution cross-check runs before any multi-file substitution. The loop rules are in `.context/praxis/templates/base/evaluator-first-pipeline.yaml`.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Spec path: `.context/praxis/specs/public-source-launch`. Shorthands: `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`.

## Read first

- The newest `handoffs/evaluator-result-<n>.md` in this task folder: its findings list is your exhaustive scope.
- Any `handoffs/decision-<n>.md` (the human's answer to an earlier escalation; honour it verbatim).
- `scripts/prefix-rename/mapping.yaml`, `allowlist.yaml`, `reconciliation.md`.
- For each finding's file, the predecessor slice that owned its class: glob `.context/praxis/specs/public-source-launch/tasks/psl-2-*/handoffs/generator-result-*.md`, read the highest number of the owning slice, and note how that slice handled the class (lesson `handoff-runtime-read`).

## How to fix each finding

- **Unrenamed residue** (a mapping `old` form still present): rename it per the mapping, with every consumer in the same edit (PHP and JS sides together, hook fire and listener together, table name and every query together).
- **New residue** (a form with no disposition): decide it from spec D5, D6 and P8. Either add a mapping row with `assigned_task: psl-2-7` and rename it, or add an allowlist rule with a reason that holds. Then add the disposition to `reconciliation.md`. Each such form is a `budget_counted: true` deviation (refactor.md's straggler rule). If D5, D6 and P8 do not settle it, stop: make the **first line** of your handoff exactly `decision: needed`, then state the form, its occurrences and the options. The orchestrator asks the human (rule (d)).
- **A Plugin Check prefix finding** on an unprefixed global: prefix it with the plugin's prefix (`sekeditor_` / `SEKEDITOR_` / `SEKEditor\`), with every reader. A file-scope variable in a starter template the user's theme receives is renamed, not wrapped in a function, unless the finding shows the variable must stay global. Never silence a finding with a `phpcs:ignore` annotation unless the evaluator's finding says the item is a false positive, and then cite why. Prefer the fix (lesson `prefer-escaping-fix-over-annotation`, by analogy).
- **A red gate**: fix the cause in scope (lesson `test-failures-never-out-of-scope`). A gate that is red for a reason outside the rename (an environment fault) is reported with evidence, never bypassed.
- **Work the task does not own** (a decision that chooses a change beyond the rename): stop with `decision: needed` (rule (e)).

## Gates you run yourself (sequential)

After your fixes, re-run the checks each finding names, plus:

- `npm run check:prefix` (exit 0);
- `make test`, `npm run test -- --run`, `npm run test:pro -- --run`;
- `make check-pot` (regenerate with `make make-pot` if a PHP line moved, reading the diff), `npm run check:schema`, `npm run lint:config`, `npm run lint:config:field-types`;
- `npm run release:free`, then `bash scripts/plugin-check.sh`. A prefix finding is a WARNING in Plugin Check 2.1.0, so the script exits 0 either way. Read the first-party `PrefixAllGlobals` items in `build/pcp-report.json` from every pass, the way the evaluator's Phase 3 does. Pass V is vendor-inclusive and carries `includes/`, `starter/` and the main file. An item is third-party only when its `file` is under `vendor/` but not under `vendor/section-editor-kit/`;
- if any `.ts`/`.tsx` changed: `npm run type-check`, `npm run type-check:pro`, `npm run lint`, both builds, then both Playwright projects sequentially (`--output test-results/psl-2-7-gen-free` and `test-results/psl-2-7-gen-premium`).

Read each exit code off its own command.

## Boundaries

- Fix only the evaluator's numbered findings. Never stage or commit; never run two Playwright processes or two packaging commands at once; no sub-agents.

## Lessons to apply

The task's `lessons` array is `[enumerate-then-reconcile-for-completeness-contracts, verify-framework-specifics-against-installed-source, scanner-default-ignores-hide-first-party-code, flip-avl-row-at-validating-phase-not-closure, test-failures-never-out-of-scope]`. Read each detail file.

## Output

Write `handoffs/generator-result-<n>.md` per `.context/praxis/templates/handoff/generator-result.md`. Unless the first line is `decision: needed`, end the header with `next_step: evaluator` (rule (b): every changed result goes back to the evaluator). Include: each finding with its fix and `file:line`; mapping, allowlist and reconciliation additions; the `## Gates` section; a Deviations section per `handoff/generator-result.md` § Deviations (each entry with `pre_approved` and `budget_counted`); Lessons applied with each lesson id verbatim and the concrete step that applied it. If the evaluator's findings turn out to need no change (a misread), say so with evidence and set `next_step: evaluator` so it re-verifies. This departs from rule (b), which reserves `next_step: documentation` for a nothing-to-do exit; the departure is recorded in the manifest. Re-verifying a disputed finding is safer than closing on the generator's word.

Write a process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
