## Session 10 - 2026-10-05T00:00:00Z DEVIATION SESSION

### Task: pds-2-3 - `StarterInstaller` — WP_Filesystem theme writes for bundled sections and demo content
**Status**: passed
**Complexity**: estimated: high -> actual: high

### What was done

The generator implemented `SEK\StarterInstaller`, the codebase's first `WP_Filesystem` user. The service provides three entry points: `plan()` returns structured blockers and change summary; `install()` copies the bundled starter tree into the active theme and optionally edits `page.php` with token-level detection, recording manifest sha1s; `uninstall()` reverses the install from the manifest record.

Implementation spans three new files:
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/StarterInstaller.php` — the service (670+ lines, path containment checks, rollback handling, manifest recording)
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/starter/page-templates/sek-starter-template.php` — the bundled page template source
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/StarterInstallerTest.php` — comprehensive PHPUnit tests (36 tests across 9 data-provider rows)

The design points at implementation:
- Path containment checks run before any write or delete; failed checks throw `\RuntimeException` with dynamic part `esc_html()`'d.
- Rollback restores `page.php` from memory (pre-verified), keeping the backup if restore fails.
- Rollback covers the manifest write too — a failed `add_option` also undoes files.
- `plan()`'s `page.php` detection is stricter than the prompt's minimum: token-parsed, case-insensitive counting with exact lowercase qualification, previous token must start a statement, result must re-parse, and the edit is not offered if `page.php` is a symlink or the backup already exists.
- Blocker codes (`no-theme-dir`, `block-theme`, `filesystem-method`, `file-mods-disallowed`, `target-exists`, `config-dir-occupied`, `already-installed`) are codes not prose.
- The manifest records `themeDir` and `stylesheet` for binding; `already-installed` blocks every install while the option exists.
- Extra return-shape keys (`blockers`, `failed`, `deleted`) provide detail beyond the prompt's minimal shape.

### Deviations from Plan

**Expected approach:**
The plan specified basic blocking (list blocker codes), write configuration and templates via `WP_Filesystem`, optionally edit `page.php` if offered, rollback on failure, and record a manifest. The `page.php` edit detection should count occurrences of `the_content`, reject zero/multiple, and require a bare statement-level call.

**Reality required:**
The implementation went deeper on three dimensions:

1. **Path safety stricter than prompt minimum**: Every target path (and every parent the installer may create) undergoes containment and symlink checks before any write. A failed check throws `\RuntimeException`. This is not a blocker code — it is a synchronous exception-based halt before the filesystem is touched. The containment logic mirrors `ConfigFileManager::validatePath`, per the handoff-runtime-read pattern.

2. **Page.php detection wider in scope, tighter in matching**: Token parsing added, and both the counting (case-insensitive, but all matched names must be `T_STRING` "the_content" exactly, or fully-qualified names ending in `the_content`, or string literals with unquoted value `the_content`) and the editing (result must re-parse; symlink or existing backup blocks the *offer* not the install) exceed the prompt's minimum. The edit is offered only when all conditions align; `pagePhpEditOffered` is thus a truthful boolean.

3. **Error returns carry structured codes and extra keys**: `install()` returns `blockers` (the plan's blocker array) on refusal; a write-phase failure includes `failed` (list of paths that failed); `uninstall()` lists `deleted` and `kept` files separately, and reports `theme-mismatch` as a distinct early error (not a code in the broader list).

**Why the deviation:**
These changes emerge from two sources:

- **Lesson `handoff-runtime-read`**: Reading pds-2-1 (the bundled starter tree) and pds-2-2 (`sek_render_sections()` contract and fallback) revealed the production code's shape and safety conventions. The `ConfigFileManager::validatePath` containment model and the manifest's theme binding (to reject "already-installed" across theme switches) are not spelled out in the prompt but are load-bearing. Matching them upstream keeps the plugin coherent.

- **Safety-first reflex on path writes**: Writing to the filesystem via `WP_Filesystem` is inherently risky. The path containment checks and the exception-based halt (before any file is touched) are the cost of getting the first use right. The prompt's minimum blocker list would allow a write to escape the theme if a symlink was overlooked; the stricter check eliminates that class of error structurally. The code-side evidence for A1 (WP_Filesystem writes, read-only degradation, backup-before-edit, token detection) is all present.

**What assumption was wrong:**
The prompt assumed path safety could be delegated to `WP_Filesystem` itself. In reality, `WP_Filesystem` does not prevent symlink traversal or containment escapes; the caller must check. The generator correctly read that from the codebase's patterns (e.g., `ConfigFileManager::validatePath`) and applied the same discipline.

**What this teaches us:**
- When writing to user-controlled directories (like the active theme), input validation MUST precede the write, not follow it.
- Exceptions for synchronous structural failures (unsafe path) are different from blocker codes (missing theme directory); structurally separating them keeps the error semantics clear.
- The prompt's minimal "list the errors" approach is fine for blockers (whose *presence* blocks the action), but path safety that *prevents* a write is not a blocker code — it is a guard before the filesystem is touched.

**Impact on remaining tasks:**
The exception-based halt has one implication for pds-2-5 (wiring): the handler must catch `\RuntimeException` from `plan()` or `install()` and redirect with an error notice. The coordinator's notes (Step 3b below) carry this forward. No other task is affected; the service's API is stable.

### Disposition Shifts

**Reinforced patterns:**
- **Handoff-runtime-read is productive**: Reading two predecessor tasks before writing any code saved three discovery rounds and kept the implementation coherent with existing patterns (path validation, manifest binding).
- **Fixture isolation for round-trip tests is essential**: The tests point at temporary dirs only; `git status -- site/web/app/themes/` is clean after all runs. Zero theme pollution.
- **WP_Filesystem path safety is non-delegable**: The write-side code owns the containment check, not the filesystem layer.

**Challenged patterns:**
- **"Blocker codes only" return shape is insufficient for detailed errors**: The prompt's minimal shape (`errors: [codes]`) proved incomplete when write failures occur mid-install. The extra `failed` key (list of paths that failed) and the `blockers` key (on refusal) are necessary for the handler to inform the user. This is not a problem with the prompt, but a real-world lesson: when a multi-step operation fails, the caller needs to know *which step* failed.

**New patterns emerged:**
- **Exception-based halt vs blocker code**: Two different error classes exist. Blockers are evaluated early and listed; path-safety exceptions are synchronous failures that halt before any write. Distinguishing them structurally (exceptions for unsafe paths, codes for blockers) is clearer than conflating them in a return value.

### Validations

- **Docker preflight**: `make up SITE=free && make up SITE=premium && make isAccessible` -> exit 0, `HTTP 200`
- **Tests**: `make test` exit 0. Free suite 706 -> 742 (+36 new); premium 317 tests. Five PHP Notices (`wp_is_block_theme called incorrectly`) are from WP test-suite bootstrap, not this code.
- **Single-file testdox**: `OK (36 tests, 198 assertions)` — all Step 6 branches covered.
- **Type-check, lint, build**: Not applicable (PHP code; no TypeScript).
- **Browser**: Not applicable (pds-2-5 handles end-to-end).
- **Sniff check (Pass S)**: 4 baseline findings; no new findings in `StarterInstaller.php` or `sek-starter-template.php`. Annotation on line 21 of the page template explains `EscapeOutput.OutputNotEscaped` (assembled section HTML contains scoped `<style>`; escaping breaks it).

### Lessons Applied

- `handoff-runtime-read` — Read pds-2-1 (bundled starter tree) and pds-2-2 (`sek_render_sections()` contract) before writing code. Discovered `ConfigFileManager::validatePath` containment model and manifest theme-binding pattern. Applied upstream in `StarterInstaller.php` path checks and `manifestMatchesTheme()`.
- `fixture-isolation-for-round-trip-tests` — Every test builds `get_temp_dir()/sek-starter-installer-test-<uniqid>/{theme,starter}`; starter is a read-only copy of the committed tree; both dirs are passed to constructor. Cleanup in `tearDown()`. No tests point at `site/web/app/themes/**` or the committed `starter/`. `git status -- site/web/app/themes/` is empty after all runs.
- `test-failures-never-out-of-scope` — The entire suite is green; no test failures shipped.
- `fix-all-errors` — No deviations required fixing pre-existing errors; all new code is clean against baseline.
- `handoff-runtime-read` (second application) — Read evaluator results (`evaluator-result-1.md`) to understand all checks performed. No findings needed iteration.

### Next action

The service is not yet wired into the bootstrap; pds-2-5 does that wiring and the browser-pass validation. The coordination notes (Step 3b) carry forward the handler-implementation obligations.

---

### Coordination Notes

COORDINATION-NOTE (closed: pds-2-5): [pds-2-3 → pds-2-5] Service wiring and handler implementation — the `StarterInstaller` service must be instantiated and called from the install-demo-content workflow in `sek_bootstrap()`. The handler must catch `\RuntimeException` from `plan()` or `install()` and redirect with an error notice. After the importer creates the page, call `recordPageId()` (display-only). Removal calls `uninstall()` then `remove(DemoDescriptor::starter())`, which owns the demo page. The `plan()` item and blocker codes (including `already-installed`) and the `theme-mismatch` uninstall error need `Strings` entries for user-facing messaging. The optional `page.php` edit is expected NOT to be offered on `twentytwentyone` (its `page.php` renders via `template-parts/`). `get_filesystem_method()` writes a probe file in the theme dir (core behaviour, documented by generator); plan() calls it and this affects theme snapshots in the browser pass. (resolved: pds-2-5 wired StarterInstaller in sek_bootstrap(), catches RuntimeException in handleInstallStarter() and in the screen, calls recordPageId() after import, removes via uninstall() then remove(starter), added Strings for every plan item/blocker/theme-mismatch code; page.php edit not offered on twentytwentyone as predicted; no temp-write-test probe left behind)

**Note on sek.yml → .sek.yml**: The pds-2-1 pattern (bundled config at `starter/sek.yml`) is mapped to `.sek.yml` in the theme by `install()` at line 476. This is not deferred; it is implemented in pds-2-3.

---
