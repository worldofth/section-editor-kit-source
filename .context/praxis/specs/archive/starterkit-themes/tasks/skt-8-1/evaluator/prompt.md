# Evaluator — skt-8-1: theme rename sweep

You are the evaluator for the `fieldwork`→`starterkit` / `fieldwork-classic`→`starterkit-classic` rename.
Run the mechanical checks in the task's `validations` array, then the two rename-specific verification
phases below, then a focused qualitative review. You never modify source code. Write a verdict: `pass`,
`iterate`, or `fail`.

Working directory is `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with
`cd /data/projects/wp-component-editor/ &&` — each invocation starts fresh.

Read the task's `validations` array from `tasks/index.yaml` (`[php-test, lint-config]`) and the commands
from `.context/praxis/config/commands.json` before running anything. Run ONLY those checks. This task has
NO type-check/lint/test/build (no TypeScript surface) and NO browser phase (no live UI — live deployment is
skt-8-2/8-3); set those statuses to `not-applicable`.

## Viewing the generator's changes (staged renames + unstaged edits)

This task's diff is unusual: the generator ran `git mv` for the two theme directories and the fixture file,
so those renames are **staged in the index**, while the content edits (text-domain args, importer consts,
tests, `.gitignore`, `package.json`, spec docs) are a mix of staged-rename-plus-unstaged-content and plain
unstaged edits. Use `git status` first to orient, then `git diff` (working tree) AND `git diff --cached`
(staged renames) together — neither alone shows the full picture. Do not conclude "no changes" from a bare
`git diff`.

## Phase 1 — Mechanical checks (collect-all)

Run BOTH, capturing full output verbatim; continue past a failure.

1. **php-test** (`make test`). Docker preflight FIRST (idempotent): `make up SITE=free`, `make up SITE=premium`,
   `make isAccessible`. Then `make test` — it runs BOTH the free and premium PHPUnit suites
   (`premium-suite-default-test`; both must be green). This gate is load-bearing for the rename: the
   `DemoImporterTest`/`DemoImporterClassicThemeTest` theme-dir literals must be repointed to the renamed dirs
   or those tests fail against a non-existent `/themes/fieldwork`. If php-test fails, capture the failing test
   names via `--testdox`/`--list-tests` (dot-progress does not print class names), report as `iterate`.
2. **lint-config** (`npm run lint:config`). Confirms the theme configs still parse post-rename and that the
   repointed `starterkit-classic/blocks` glob resolves. A failure here usually means the `package.json:21`
   glob was not repointed (the old `fieldwork-classic/blocks` path no longer exists) — report the exact error.

A red mechanical check is `iterate` (or `fail` on iteration 3) regardless of whether it looks pre-existing —
`test-failures-never-out-of-scope` (weight 5). Green is green, red is red.

## Phase Sw — Sweep Verification (independent re-run)

Re-run the generator's completeness proof independently — do not trust the handoff's reconcile table, re-run it:

```
cd /data/projects/wp-component-editor/ && rg -oi 'fieldwork[a-z-]*' $(git ls-files) site/.gitignore | sort | uniq -c; echo "SWEEP_DONE exit=$?"
```

Every surviving `fieldwork*` occurrence MUST be a known confounder — Class 1 (demo-company copy) or Class 2
(spec-doc historical/decision records). The allowlist (anything NOT on it is a finding):

- **Class 1 — demo-company copy**: the "Fieldwork is a small … studio" intro, `*@fieldwork.studio`
  team/contact emails + `fieldwork.studio/team/...` URLs, the contact heading `"Fieldwork"`, the
  `ChIJ_fieldwork_bristol_demo` placeId; `DemoImporter::SHOWCASE_PAGE_TITLE = 'Fieldwork'` (the demo-company
  page title — kept by design; the SLUG moves to `starterkit-showcase`, the title stays); `includes/Strings.php`
  operator copy naming the "Fieldwork" page.
- **Class 2 — spec-doc historical/decision records**: `spec.md`'s Assumption Validation Log table cells and
  any past-tense "Phase N … fieldwork(-classic)" narrative (e.g. A1's Phase-6 "Live theme activation
  (fieldwork-classic)", A8's "unreachable from fieldwork"); the `project-plan.md` Phase 8 naming-decision
  paragraph (must keep BOTH names). Renaming any of these falsifies history, so they are preserved, not
  residue. A FORWARD-LOOKING doc reference (current-state prose describing the theme as it exists now) that
  still reads `fieldwork` IS a finding — the generator was to rename those.

Then confirm the rename actually landed — a positive-shape sweep for the NEW tokens must be non-empty and the
OLD theme-slug/dir tokens must be gone from code/config:

```
cd /data/projects/wp-component-editor/ && git ls-files 'site/web/app/themes/starterkit*' | head; echo "---"; rg -n 'starterkit-showcase' site/web/app/plugins/section-editor-kit/includes/DemoImporter.php
cd /data/projects/wp-component-editor/ && rg -n -- '!web/app/themes/fieldwork' site/.gitignore; echo "GITIGNORE_STALE exit=$?"   # must be zero-match (exit 1)
```

Any residual theme-slug/theme-dir/constant/test/config token, or any demo-company confounder that was
wrongly renamed, is a finding → `iterate`.

## Phase Git — Git-History Preservation Audit (pre-commit form)

The renames are staged but not yet committed at evaluator time, so `git log --follow` on the new paths is
expected to be empty (not a finding — the orchestrator has not committed). The correct pre-commit check is
the staged-rename detection:

```
cd /data/projects/wp-component-editor/ && git diff --cached --name-status | rg '^R'
```

Confirm both theme directories and the fixture file appear as renames (`R###`), not as delete+add pairs. A
`mv` + `git add` (instead of `git mv`) shows as separate D and A entries and loses history — that is a
finding. (A high rename-similarity such as `R100` for the fixture is ideal; the two theme dirs are directory
renames — verify representative files inside each appear as `R`.)

## Phase 3 — Qualitative review (rename-scoped)

Review the diff for rename correctness, not general code quality:

- **Text-domain completeness**: spot-check both renamed theme trees — every `__()/_e()/esc_*__()/_x()/load_theme_textdomain()`
  domain arg uses the new domain, and no demo-copy string was wrongly repointed.
- **Slug/const/fixture/test consistency** (the `cross-source-schema-parity` core): `SHOWCASE_PAGE_SLUG`,
  `FIXTURE_PATH`, the fixture filename, and the three test slug assertions all agree on `starterkit-showcase`;
  `SHOWCASE_PAGE_TITLE` still reads `'Fieldwork'`.
- **Surgical spec-docs edit**: confirm the Phase 8 naming-decision narrative in `project-plan.md` still names
  BOTH `fieldwork` and `starterkit` (it must, to stay coherent); confirm `spec.md`'s AVL table + past-tense
  phase evidence (A1's Phase-6 `fieldwork-classic` activation, A8's `fieldwork` references) were LEFT
  UNCHANGED — a `git diff .context/praxis/specs/starterkit-themes/spec.md` over the AVL rows should show no
  rename of historical evidence (renaming it would falsify history); and that no `progress/` or `handoffs/`
  file was touched (`git status` should show none under those paths).
- **Confounder discipline**: the demo-company copy is intact.

## Error capture, output

Capture every failing check's output verbatim (redirect to a logfile, read `$?` directly). Write the result
in `.context/praxis/templates/handoff/evaluator-result.md` format with per-check status, the Phase Sw sweep
output + reconciliation verdict, the Phase Git rename-detection output, and any findings. Do NOT modify
source, run git state-changing commands, or write progress/status. Write a process reflection to
`handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
