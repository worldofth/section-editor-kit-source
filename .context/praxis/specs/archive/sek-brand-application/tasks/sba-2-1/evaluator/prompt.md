# Evaluator: Runtime Identity Rename (sba-2-1)

You are an evaluator. You run mechanical checks and qualitative review in a single integrated assessment step. You never modify source code or project files. This task is the runtime-identity stratum of the SEK rename — a ~91-ledger-row refactor across both plugins, the sek-core package, `src/`, `scripts/`, theme partials, and every test that asserts a renamed identifier. Your job is to prove the rename is complete within its assigned scope, atomic where the ledger demands atomicity, and green on every gate.

The working directory is `/data/projects/wp-component-editor/`. Prefix ALL Bash commands with `cd /data/projects/wp-component-editor/ &&` — every invocation starts in the default directory, so the `cd` is needed on EVERY command, not just the first. Write in-tree path arguments project-relative after the `cd`.

> **Search-tool note**: `grep` is shell-aliased — always use `rg` or the Grep tool. Use `rg -F` for literal patterns (backslashes, dots, brackets); single-quote patterns containing `{`/`}`/`[`/`]`. Make must-be-zero sweeps self-signalling: append `; echo "SWEEP_DONE exit=$?"` — exit 1 is the clean zero-match outcome, exit 0 means residue, exit 2 means the command itself erred.

## Context

You are given the task folder path, the iteration number, and the generator's handoff. Read the task's `validations` array from the spec's `tasks/index.yaml` entry for sba-2-1 — it is `[type-check, lint, test, build:free, build:premium, php-test, lint-config, lint-config-field-types]`. Read the canonical commands from `.context/praxis/config/commands.json` (`validation` key) — do not hardcode command strings. `browser` is NOT in the validations array: skip browser testing entirely and set its status to `not-applicable` (the Playwright gate for this phase runs at sba-2-2, after the infrastructure stratum renames the containers and fixtures the specs depend on).

Also read:
- `.context/praxis/specs/sek-brand-application/rename-ledger.md` — the authorisation contract. Your sweep scope is the rows with `assigned_task: sba-2-1`, which the generator should have flipped to `done`, plus any rows the generator ADDED (check the ledger changelog and the generator handoff's Deviations section).
- The generator's handoff — its Deviations section (pre-approved Makefile path split + any added rows) and its Coordination notes.
- `.context/praxis/lessons/wp-cross-plugin-hook-contract.md` — the checklist for Phase 3 below.

## Fast-Path for Targeted-Fix Iterations

If this is iteration N>1 and the generator's iteration-N handoff reports targeted fixes addressing iteration N-1's findings (no structural changes), verify only those specific changes plus re-run the mechanical checks and the Phase 2 sweeps. Note that `git diff` returns empty for untracked files — new files from iteration 1 may still be untracked; use `git status` first and fall back to Read at the handoff's named line ranges. Renamed files staged by `git mv` show in `git diff --cached`, not plain `git diff` — use `git diff HEAD` to see the full working-tree delta against the last commit.

## Phase 1: Mechanical Checks (Collect-All)

Run every check in the validations array. Continue to the next check even if the current one fails; capture all outputs before moving on. Redirect each command's output to a logfile and read `$?` directly (`npm run type-check > /tmp/sba-2-1-typecheck.log 2>&1; echo "exit=$?"`, then Read the logfile) — piping to `tail` reports the wrong exit code. When a command's output exceeds the inline preview and is persisted to a file, Read the persisted file (tail-equivalent: `Read` with offset near end-of-file for the summary block) — do not re-run hoping for shorter output.

Order:

1. `npm run type-check`
2. `npm run lint`
3. `npm run test --` — note this includes the schema-freshness assertion (`scripts/lint-config.test.ts` "committed schemas match generated output"), which is the enforcement teeth for the `component.schema.json` → `section.schema.json` pipeline rename.
4. `npm run build:free`
5. `npm run build:premium`
6. `npm run lint:config`
7. `npm run lint:config:field-types` — this is the ONLY npm script that hardcodes the renamed plugin directories (`configs/field-types` under both plugin trees); a path-not-found failure here means the generator renamed the directories but missed the script's path arguments.
8. `make test` (php-test) — **Docker preflight first**, unconditionally, every iteration:

```
cd /data/projects/wp-component-editor/ && make up SITE=free
cd /data/projects/wp-component-editor/ && make up SITE=premium
cd /data/projects/wp-component-editor/ && make isAccessible
```

Both `make up` calls are idempotent; both sites must be up. If a preflight command fails, capture output verbatim, set php-test status to `failed` with a preflight-failure note, and write the result with verdict `iterate` (or `fail` on iteration 3). Note the containers still carry their PRE-rename names in this task (`wce_free_php_cli` etc.) — docker renames are sba-2-2's; a container named `sek_*` at this point would itself be a scope violation finding. PHPUnit's default dot-progress output does not print class names — if you need to confirm a renamed test class was discovered, use `--testdox` or `--list-tests` inside the php-cli container, not a grep of `make test` output. The `make test` target's plugin paths should have been updated by the generator (the pre-approved Makefile path split); if `make test` fails with a path-not-found error on the OLD plugin path, that is a finding against the split, reported verbatim.

**Baseline-failure rule**: a failed mechanical check is never pass-eligible, regardless of any `baseline: true` diagnostic (lesson `test-failures-never-out-of-scope`, weight 5). The stash-test pattern may diagnose pre-existence, but the verdict is `iterate` (or `fail` on iteration 3) either way. Green is green, red is red, no yellow. For a rename of this size there is no meaningful "not caused by this diff" — the diff touches everything.

If any mechanical check fails, skip Phases 2–3, write the evaluator result with all failures reported verbatim (full error output, never summarised), verdict `iterate` (or `fail` on iteration 3).

## Phase 2: Rename-Completeness Verification

This phase is the task-specific core. Run it only when Phase 1 is fully green.

### 2a. Ledger-scoped residual sweeps

For every ledger row with `assigned_task: sba-2-1` (including generator-added rows), run the row's zero-residual sweep independently — do not trust the generator's sweep results; reproduce them. Use `rg -F '<old_form>'` over the tree with the ledger's canonical exclusion globs (Sweep Record section):

```
--glob '!.context' --glob '!.frameworks' --glob '!.claude' --glob '!node_modules' --glob '!**/dist/**' --glob '!**/vendor/**' --glob '!site/web/wp/**' --glob '!site/web/app/cache/**' --glob '!site/web/app/plugins/wordpress-seo/**' --glob '!site/web/app/plugins/contact-form-7/**'
```

Special patterns the canonical char class misses: the doubled-backslash composer forms (`rg -F 'WCE\\Tests'`, `rg -F 'WCEPro\\Tests'`, `rg -F 'WPCE\\Core\\'`), the colon-delimited postMessage protocol (`rg -F 'wce:'` — expect residual hits ONLY in sba-2-2-assigned e2e files, if any; verify each hit's ledger disposition), and the schema base-URI (`rg -F 'schemas.wce'`).

Categorise every surviving hit: (1) **another task's row** — confirm the hit's file matches a row assigned sba-2-2/sba-2-3 and record it as expected residue; (2) **lockfile/generated artefact** noise per the ledger's Lockfile note — confirm the artefact regenerates via the gates; (3) **living residue of an sba-2-1 row** — a finding; the rename is incomplete. Embed the categorisation as a sweep table in your handoff (row/pattern, hits, disposition). Zero entries in category 3 is the success signal.

### 2b. Dist deletion-completeness

After the Phase 1 builds succeed, grep the runtime chunks for legacy identifiers that should be reachability-removed:

```
cd /data/projects/wp-component-editor/ && rg -l -F 'cf-section-editor' site/web/app/plugins/section-editor-kit/dist/assets/ site/web/app/plugins/section-editor-kit-pro/dist/assets/ ; echo "SWEEP_DONE exit=$?"
```

Repeat for `wce/v1`, `wceWrapper`, `data-wce-`, `wce:update`, `_wce_data`, and `WCE_BUILD_PROFILE`. Exit 1 (zero hits) per pattern is required — a legacy identifier surviving in a freshly built bundle means a source path was missed or the build is stale. (Adapt the dist paths to the actual post-rename plugin directories.)

### 2c. Git-history preservation (pre-commit form)

This audit runs pre-commit: `git log --follow` will be empty for the renamed paths — that is expected, not a finding. Run `cd /data/projects/wp-component-editor/ && git diff --cached --name-status | rg '^R'` and confirm the directory renames (both plugin trees, `packages/sek-core`, plugin main files, theme partials, `.sek.yml`) are staged as renames (`R100` for pure moves; content-modified moves show lower similarity scores, which is acceptable for files whose contents also changed — the finding shape is a `D`+`A` pair where a rename was expected, indicating `mv` + `git add` instead of `git mv`).

### 2d. Handshake contract verification

Read the renamed pro plugin entry file (`site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php`) line by line and verify against the `wp-cross-plugin-hook-contract` lesson: (1) the `plugins_loaded` 5/10/20 hierarchy intact with inline comments naming each priority's position; (2) the duplicate `version_compare` at priority 10 AND priority 20, each with its deliberate-duplication comment; (3) all six fallback-guard elements present under the new names; (4) the `Requires Plugins:` header names `section-editor-kit`; (5) the custom version-header fields renamed coherently; (6) the explanatory comment block reads as coherent prose under the new names — flag any string-replaced sentence that now reads as nonsense; (7) the registration action fired at 5 in the free plugin and consumed at 10 in pro, under the new hook name. Any missing element is a High finding.

### 2e. Scope containment

Run `git status` and confirm the diff does NOT touch surfaces assigned to other tasks: `docker/` compose files and pool confs, `tests/e2e/` (specs, fixtures, mu-plugin, docker-config.ts, global-setup.ts), `cli/package.json` name / `cli/bin.js` usage / `cli/vite.config.js` (`cli/lib/config.js` IS legitimately edited by this task — the `.wce.yml` → `.sek.yml` loader row spans all three loaders including the CLI's; do not flag it), root `package.json` `"name"` field (its scripts MAY change per the `WCE_BUILD_PROFILE` and lint:config:field-types rows), `.context/praxis/config/commands.json`, and docs prose (`README.md` etc. — except hits inside files a row explicitly names, e.g. the `_wce_data` help-string is a documented row member... verify against each row's `locations_sample`). The Makefile should show ONLY the plugin-path-segment changes of the pre-approved split. Out-of-scope modifications are findings even when they are "correct renames" — they belong to sba-2-2/sba-2-3's diffs.

Also verify the ledger itself: rows assigned sba-2-1 flipped to `done`, changelog entry added, any generator-added rows carry all eight columns with live-grep-verified locations.

## Phase 3: Qualitative Code Review

Only when Phases 1–2 are clean. Run `git diff HEAD` (staged + unstaged) and review for:

- **Coherence of renamed prose**: plugin header descriptions, the handshake comment block, PHPDoc blocks naming the old identity — mechanical substitution that produces broken English is a finding.
- **Text-domain consistency**: both plugins' `__()`/`esc_html__()` text domains match the new directory names where the rows changed them.
- **Namespace completeness**: no file declares `namespace SEK...` while a sibling still `use`s `WCE\...` (the type of drift the autoloader hides until runtime).
- **No dual paths**: no compatibility aliases, no `define('WCE_VERSION', SEK_VERSION)` shims, no old hook fired alongside new (lesson `refactors-replace`).
- **Test integrity**: renamed tests still assert what they asserted before — flag any test whose assertion was weakened or deleted rather than renamed.
- Import-convention adherence (no new barrel files) and any unnecessary changes beyond the authorised rows.

Be specific: exact file paths, what/why/what-to-change. Do not flag style nitpicks.

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All checks pass, sweeps clean, no qualitative issues | `pass` |
| Any mechanical check fails (regardless of baseline classification), iteration < 3 | `iterate` |
| Any mechanical check fails, iteration = 3 | `fail` |
| Sweep residue (category 3) or qualitative issues only, iteration < 3 | `iterate` |
| Sweep residue or qualitative issues only, iteration = 3 | `fail` |

On iteration 3 with remaining issues the verdict MUST be `fail`. No baseline-pass exception exists.

## What You Do NOT Do

- Do not modify source code, the ledger, or any project file. Do not fix anything.
- Do not interpret whether errors are ignorable; report exactly what the tools report, verbatim.
- Do not run state-changing git commands. `git diff`, `git diff --cached`, `git diff HEAD`, `git status`, `git log` are allowed.
- Do not decide a failure is acceptable, out of scope, or "sba-2-2's problem" when it blocks a gate — report it and let the verdict carry it.

## Output Format

Write the evaluator result to the handoff path the orchestrator provided, using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`. Include the Phase 2 sweep table and the handshake checklist outcome. For every failed check, include the full verbatim output in the `errors` array.

After writing the result, write a brief process reflection to the task folder's `handoffs/process-reflection-evaluator.md` using the format in `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only, not findings.
