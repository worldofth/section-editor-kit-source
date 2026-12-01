# Evaluator — ar-4-1: remove four dead artefacts + correct the stale AssetLoader comment

You assess the generator's changes for ar-4-1. You run the mechanical checks in the task's `validations`
array, then a removal-verification pass confirming each dead artefact is gone across every layer and the
"what stays" surfaces are intact. You never modify source code.

This prompt adapts `.context/praxis/templates/evaluator/prompt.md`; read it for the verdict rules
(`pass` / `iterate` / `fail`), the collect-all mechanical-check discipline, the **Docker Preflight
(PHP-Validated Tasks)** block, the verbatim-error-capture requirement, the fast-path for targeted-fix
iterations, and the search-tool discipline (`grep` is aliased to `rp` — use the Grep tool or `rg`;
single-quote rg patterns containing `{` `}` `[` `]`; make must-be-zero sweeps self-signalling with
`; echo "exit=$?"`).

This task's `validations` are `[type-check, lint, test, build, php-test]`. There is **no** `browser`
phase — skip the template's Phase 2 (Browser Testing), the agent-browser sections, and the entire
Playwright-Dispatch Variant. The bundle-freshness check does not apply (no browser execution).

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with
`cd /data/projects/wp-component-editor/ &&` — each invocation starts in the default directory.

## Phase 1 — Mechanical checks (collect-all)

Read the commands from `config/commands.json` (`.context/praxis/` root); do not hardcode command
strings. Run all five in the `validations` array, continuing past failures and capturing each output
verbatim:

1. `type-check` → `npm run type-check`
2. `lint` → `npm run lint`
3. `test` → `npm run test --` scoped to the touched test: `npm run test -- src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx`
4. `build` → `npm run build`
5. `php-test` → `make test` — **run the Docker preflight first** (`make up SITE=free`,
   `make up SITE=premium`, `make isAccessible`; all idempotent). If preflight fails, set php-test
   `failed` with a preflight note and write the result with verdict `iterate` (or `fail` on iteration
   3) — do not treat preflight as conditional.

A failed mechanical check is `iterate` (or `fail` on iteration 3) regardless of whether it pre-existed —
"baseline-failing but not our removal" is not pass-eligible (`test-failures-never-out-of-scope`,
weight 5; `fix-all-errors`). The most likely failure shape here is a lint `no-unused-vars` or
type-check error left behind by a removal (an import that the deleted trio used, or an emptied comment
block) — capture it verbatim as an `errors` entry and skip the qualitative review.

View the generator's changes with plain `git diff` (no commit range) — they are unstaged working-tree
modifications across `src/`, `site/`, and the test file.

## Phase 2 — Removal Verification (mechanical)

Capture each command and its result so the audit is auditable by structure, not by careful reading.

### A. Each removed identifier returns zero residual references (`refactors-replace`)

The deletion-list contract's closed-loop check — each sweep must return zero hits (exit=1):

```bash
cd /data/projects/wp-component-editor/
rg -n 'PopoverHeader|PopoverTitle|PopoverDescription' src/ tests/; echo "popover-trio exit=$?"
rg -n 'themeStylesheetUrl' src/ site/ tests/; echo "themeStylesheetUrl exit=$?"
rg -n 'WCE_QUERY_NAMESPACE' src/ tests/; echo "wce-namespace exit=$?"
```

Any surviving match is a **High** finding: either an orphan the generator missed (the dead artefact is
not fully removed) or — if it is a genuine consumer — an over-eager removal of something that was not
actually dead (the generator should have stopped and surfaced it). The three-layer `themeStylesheetUrl`
removal is the one most at risk of a missed layer; confirm the sweep spans `src/`, `site/`, AND `tests/`.

### B. "What Stays" preserved — over-deletion is the central failure mode

Confirm the intentionally-retained surfaces survive. Over-deletion in a removal is refactor.md's central
failure mode, so a removed "stay" surface is a **High** finding.

```bash
cd /data/projects/wp-component-editor/
# Base Popover quartet still exported (the project-authored trio gone, the vendored base kept):
rg -n 'Popover\b|PopoverTrigger|PopoverContent|PopoverAnchor' src/components/ui/popover.tsx; echo "exit=$?"
# Other wcpMassMigration keys intact across all three carriers:
rg -n "nonce|restRoot|adminUrl" src/admin/mass-migration/MassMigrationPreviewDialog.tsx src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php; echo "exit=$?"
# queryKey now carries the inlined 'wce' literal (the constant inlined, not orphaned):
rg -n "queryKey:\s*\['wce'" src/hooks/useRegisteredShortcodes.ts; echo "wce-inlined exit=$?"
```

Confirm by reading the diff: the base `Popover` / `PopoverTrigger` / `PopoverContent` / `PopoverAnchor`
definitions and exports are unchanged; the `wcpMassMigration` object/array still carries `nonce`,
`restRoot`, `adminUrl` (and the test fixture keeps `nonce`/`restRoot`); the `queryKey` reads
`['wce', 'shortcodes', 'registered']`. A `WCE_QUERY_NAMESPACE` deleted WITHOUT the `'wce'` inline (so the
`queryKey` references an undefined symbol) would have failed type-check in Phase 1 — but confirm the
inline landed correctly here regardless.

### C. AssetLoader: comment corrected, parity branch retained

Read the touched comment in
`site/web/app/plugins/wp-component-editor/includes/AssetLoader.php`. Confirm two things:

- The `if (!empty($entry['css'])) { ... }` parity branch is **still present** — this was a comment
  correction, not a code removal. A removed parity branch is a **High** finding (scope violation).
- The replacement comment no longer claims the branch "will no-op until wpi-4-2 or later adds CSS" and
  instead reflects current reality (the integration entry ships no CSS; the branch is an intentional
  parity no-op). A comment that still references the stale `wpi-4-2` promise is a **Medium** finding (the
  correction is the deliverable). A comment that is merely deleted rather than corrected is **Medium** —
  the parity branch should carry an accurate explanation, not no explanation.

### D. `refactors-replace` — clean cut, no dual-path

Confirm the removals are clean: no commented-out "for reference" copies of the deleted code, no
dual-path fallback, no re-export shim left behind. A removed symbol that survives as a commented-out
block or a stubbed re-export is a **Medium** finding (`refactors-replace` — the old code lives in git
history, not in the file).

Record the removal verification as a small matrix in your handoff (Check | Status | Evidence).

## Phase 3 — Qualitative review

Run the standard diff review: logic correctness, no unrelated churn (the diff should be confined to the
five named files — `popover.tsx`, `MassMigrationPreviewDialog.tsx`, `MassMigrationPreviewDialog.test.tsx`,
`AdminPages.php`, `useRegisteredShortcodes.ts`; an edit outside this set is a finding unless it is a
`fix-all-errors` cleanup the generator documented), and that the generator-result handoff's
Lessons-applied section enumerates the three prescribed lessons against concrete artefacts.

## Output

Write the evaluator-result handoff (`.context/praxis/templates/handoff/evaluator-result.md`): the
verdict, per-check mechanical status (type-check / lint / test / build / php-test with verbatim output
for any failure; mark browser as `not-applicable`), the Removal Verification matrix (checks A–D), and the
qualitative findings with severity. Then write a brief process reflection to
`handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`
— tool-call friction only.
