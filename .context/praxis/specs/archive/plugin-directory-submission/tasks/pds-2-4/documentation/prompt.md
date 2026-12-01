# Documentation: pds-2-4 — `DemoImporter` descriptor generalisation

You are the documentation step for task `pds-2-4` in spec `plugin-directory-submission`. Follow `.context/praxis/templates/documentation/deviation.md` in full. The descriptor design and the scoping rules leave room for judgement, so departures are possible. This prompt adds only the task-specific notes.

Spec path: `.context/praxis/specs/plugin-directory-submission`. You do not modify source code, run tests, or run any state-changing git command; the orchestrator owns the commit. Read each file with the Read tool before editing it.

## What happened (for grounding)

pds-2-4 introduced the immutable `SEK\DemoDescriptor` with two factories:

- `showcase()` reproduces today's behaviour exactly: marker `'1'`, the existing options, adopt-by-slug, and the page kept on remove.
- `starter()` uses `starter-demo.json`, the hero image only, no menu, the `sek-starter-template.php` page template, the bundled `sek.yml` loader for the remap, and a page that is deleted on remove and never adopted.

`DemoImporter` now threads a descriptor through `import`/`remove`/`isImported`, defaulting to the showcase. Demo entities are scoped by marker value, so neither demo can remove the other's entities or a user's page. `remapFields()` and the single `_sek_data` write are unchanged. Two decisions were taken at task creation (2026-10-05): the starter creates no menu, and demos are scoped by marker value. The generator recorded both in `spec.md` § Planning Decisions. Ground the session in `git status` / `git diff --stat`.

## Step specifics

- **Steps 1–2**: if the generator reported deviations, use session `type: deviation`; if none, use `type: standard` and leave the task's `deviations` array empty. On a retry attempt, use `retry`. `lessons_applied` names whichever of `section-callsites-must-mirror-reconciliations-recursive-descent`, `mirror-canonical-persistence-write-not-post-coupled-saver` and `handoff-runtime-read` were genuinely applied.
- **Step 3**: on pass, set `pds-2-4` `status: passed`. `current_phase` stays 2. Recompute `next_task` with the template's priority order: expect `pds-2-3` if it is still pending, otherwise `pds-2-5`, which needs both pds-2-3 and pds-2-4.
- **Step 3a (AVL)**: no row reaches its validating step here. A4 ("convincing") and A2 are validated in pds-2-5's browser pass. Leave every row unchanged with a per-row reason. Do not narrate a `spec.md` edit you did not make; the generator's Planning Decisions paragraph is task output, not an AVL change.
- **Step 3b (coordination notes)**: sweep `rg -n 'COORDINATION-NOTE \(open\): \[pds-2-1 → pds-2-4\]' .context/praxis/specs/plugin-directory-submission/progress/`. If pds-2-1 emitted a `sek.yml` note addressed to this task and the starter descriptor builds `new ConfigLoader(SEK_PLUGIN_DIR . 'starter', 'sek.yml')`, flip that note in place at its source to `(closed: pds-2-4)` and record the flip. Emit a new open note `[pds-2-4 → pds-2-5]`. It says the handler imports with `DemoDescriptor::starter()` after `StarterInstaller::install()`, passes `pageId(DemoDescriptor::starter())` to `StarterInstaller::recordPageId()` (display only), and removes with `remove(DemoDescriptor::starter())`. The importer's option is the authoritative record of the demo page. It also says the existing showcase demo panel must not offer "Import demo" while a starter install exists, and that the showcase calls stay argument-free. Add a line for anything else deferred. Self-grep and record the count.
- **Step 4 (deviations)**: record each deviation the generator reported. The descriptor fields, marker-value scoping, no-adopt starter page, `update_post_meta` page template, no starter menu, and the docblock anchor fix are prompt-prescribed, not deviations.
- **Step 5 (diagrams)**: `diagrams` is empty. pds-2-5's documentation step authors `architecture/first-run-install-flow.md`; record in the handoff that the starter import (bundled loader, descriptor) belongs in it.
- **Step 6**: commit type `refactor` if the showcase behaviour is unchanged and the starter descriptor is additive plumbing; use `feat` if the generator exposed new public API pds-2-5 depends on. Pick by the actual diff and say why. Example: `[pds-2-4]: feat - Parameterise DemoImporter with descriptors and add the starter demo`.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
