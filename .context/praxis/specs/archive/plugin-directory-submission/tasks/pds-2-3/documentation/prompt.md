# Documentation: pds-2-3 — `StarterInstaller`

You are the documentation step for task `pds-2-3` in spec `plugin-directory-submission`. Follow `.context/praxis/templates/documentation/deviation.md` in full. This is the codebase's first `WP_Filesystem` user and carries implementation judgement (path safety, detection, rollback), so departures are possible. This prompt adds only the task-specific notes.

Spec path: `.context/praxis/specs/plugin-directory-submission`. You do not modify source code, run tests, or run any state-changing git command; the orchestrator owns the commit. Read each file with the Read tool before editing it.

## What happened (for grounding)

pds-2-3 built `SEK\StarterInstaller`. It does five things:

- `plan()` returns structured items and blocker codes;
- `install()` copies the bundled starter tree into the theme through `WP_Filesystem` (writing `starter/sek.yml` as `.sek.yml`, plus the new `sek-starter-template.php` page template at the theme root), with an optional token-detected `page.php` edit and a backup written first;
- a mid-install failure rolls back;
- a `sek_starter_install` manifest option records sha1s;
- `uninstall()` reverses only what is untouched.

The service is not yet wired into the bootstrap; pds-2-5 does that. Ground the session in `git status` / `git diff --stat`, and quote the evaluator's branch-coverage table summary and Pass S count line.

## Step specifics

- **Steps 1–2**: if the generator reported deviations, use session `type: deviation`; if none, use `type: standard` and leave the task's `deviations` array empty. On a retry attempt, use `retry`. `lessons_applied` names whichever of `fixture-isolation-for-round-trip-tests` and `handoff-runtime-read` were genuinely applied.
- **Step 3**: on pass, set `pds-2-3` `status: passed`. `current_phase` stays 2. Recompute `next_task` with the template's priority order; expect `pds-2-4` (if not already passed) or `pds-2-5`.
- **Step 3a (AVL)**: A1 (theme writes directory-acceptable), A2 (custom page template the safe default) and A3 (guarded `page.php` edit passes review) gain code-side evidence here, but none reaches its validating step. A2 is validated in pds-2-5's browser pass, A1 is code-side in pds-2-5 with the human review deferred to Phase 6, and A3 is validated at pds-6-3. Leave all rows unchanged with a per-row reason, noting the code-side evidence (WP_Filesystem writes, read-only degradation, backup-before-edit, token detection) for pds-2-5. Do not narrate a `spec.md` edit you did not make.
- **Step 3b (coordination notes)**: sweep `rg -n 'COORDINATION-NOTE \(open\): \[pds-2-1 → pds-2-3\]' .context/praxis/specs/plugin-directory-submission/progress/`. If pds-2-1 emitted a `sek.yml` note addressed to this task and the generator's install map writes `sek.yml` as `.sek.yml`, flip that note in place at its source to `(closed: pds-2-3)` and record the flip. Emit a new open note `[pds-2-3 → pds-2-5]`. It says the service must be wired in `sek_bootstrap()`; the handler must call `recordPageId()` after the starter import (the id is display-only); removal calls `uninstall()` and then `remove(DemoDescriptor::starter())`, which owns the demo page; `plan()`'s item and blocker codes, including `already-installed`, plus the `theme-mismatch` uninstall error, need `Strings` entries; and the `page.php` edit is expected NOT to be offered on `twentytwentyone` (its `page.php` renders via `template-parts/`). Add a line for anything else deferred. Self-grep and record the count.
- **Step 4 (deviations)**: record each deviation the generator reported. The `sek.yml` → `.sek.yml` mapping, the page-template source file, codes-not-prose, `wp_is_file_mod_allowed`, the `config-dir-occupied` blocker, rollback, and deferring bootstrap wiring to pds-2-5 are all prompt-prescribed, not deviations.
- **Step 5 (diagrams)**: `diagrams` is empty. pds-2-5's documentation step authors `architecture/first-run-install-flow.md`; record in the handoff that the plan/install/uninstall shapes belong in it.
- **Step 6**: commit type `feat`. Example: `[pds-2-3]: feat - Add the StarterInstaller service for WP_Filesystem theme writes`.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
