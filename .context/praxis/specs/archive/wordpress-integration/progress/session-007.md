## Session 7 - 2026-02-25T12:00:00Z

### Task: wi-2-3 - Configure gitignores for nested structure
**Status**: passed
**Complexity**: 30min

### What was done

Configured gitignore rules so that the `wp-component-editor` plugin directory is tracked by git while the rest of the Bedrock-managed WordPress installation remains properly excluded. The key change was adding a `!web/app/plugins/wp-component-editor/` exception to `site/.gitignore`, which already had `web/app/plugins/*` as a blanket exclusion. A dedicated `.gitignore` inside the plugin directory excludes `vendor/` and `dist/` (build artifacts that should never be committed). A `.gitkeep` placeholder ensures the plugin directory exists even before any plugin code is written.

Files changed: `site/.gitignore` (one line added), `site/web/app/plugins/wp-component-editor/.gitignore` (created, 2 rules), `site/web/app/plugins/wp-component-editor/.gitkeep` (created, empty placeholder).

### Decisions Made

The root `.gitignore` needed no changes because Bedrock's `site/.gitignore` handles all WordPress-specific exclusions using relative paths. The gitignore negation pattern (`!`) placed directly after the wildcard glob is the standard idiom for "exclude everything except this one directory." The `vendor/` and `dist/` rules in the plugin gitignore anticipate Composer dependencies and build output from later phases when the plugin gains actual PHP code and a build step.

### Validations

No automated validations were defined for this task. Verification was done manually via `git status`, confirming that `site/composer.json` is tracked, `site/vendor/` is ignored, `site/web/wp/` is ignored, `site/.env` is ignored, and the plugin directory is tracked.

### Learnings

Bedrock's gitignore structure is well-designed for exactly this pattern. The `web/app/plugins/*` glob with `!.gitkeep` already demonstrates the negation convention, so adding a second negation for the custom plugin fits naturally. No surprises here, which aligns with the observation from the pause session that reference-based adaptation produces fewer deviations.

### Phase 2 Complete

This was the final task in Phase 2 (Bedrock Installation). All three phase 2 tasks (wi-2-1 through wi-2-3) have passed. The task is marked as requiring human review at this phase boundary to verify gitignore nesting, WordPress loading, and WP-CLI functionality before proceeding to Phase 3 (Sage Theme).

### Next action

Phase boundary stop. Human review of the Bedrock installation before proceeding to Phase 3 (Sage Theme scaffolding, starting with wi-3-1).

---
