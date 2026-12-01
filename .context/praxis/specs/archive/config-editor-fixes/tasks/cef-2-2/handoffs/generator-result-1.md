# Generator Result — cef-2-2: Remove Dev Harness

## What was implemented

The dev harness has been fully removed from the repository. This was a clean deletion: `src/dev/` (the entire subtree) and `dev.html` (repo root entry point) were deleted outright. The two npm scripts that launched and supported the harness (`dev:harness`, `lint:config:dev`) were removed from `package.json`. The corresponding validation entry (`lint-config-dev`) was removed from `.claude/config/commands.json`. References in documentation and template files were pruned per the target list: the `## Dev Harness` section in `ARCHITECTURE.md` (header + paragraph) was deleted, the `lint:config:dev` line in `README.md`'s Testing section was removed, the fixture-path callout in `composition-diagram.md` was rewritten to reference only the authoritative WordPress admin-route path, and the `### Fixture Path: WordPress Admin Route vs Dev-Harness Mirror` subsection in `php-evaluator.md` was deleted entirely.

Pre-verification confirmed zero production imports of `src/dev/` in any file under `src/` (excluding `src/dev/` itself), and `vite.config.ts` had no explicit reference to `dev.html` or `src/dev/`. Both pre-verified assumptions held.

## Files changed

**Deleted:**
- `/data/projects/wp-component-editor/src/dev/` — entire directory removed (DevApp.tsx, loadConfigs.ts, main.tsx, sampleData.ts, configs/ subtree)
- `/data/projects/wp-component-editor/dev.html` — dev harness HTML entry point removed

**Edited:**
- `/data/projects/wp-component-editor/package.json` — removed `"dev:harness"` and `"lint:config:dev"` npm script keys
- `/data/projects/wp-component-editor/.claude/config/commands.json` — removed `"lint-config-dev"` key from the `validation` block
- `/data/projects/wp-component-editor/ARCHITECTURE.md` — deleted `## Dev Harness` section (header + single paragraph); surrounding sections join cleanly with a single blank line
- `/data/projects/wp-component-editor/README.md` — removed `npm run lint:config:dev # validate dev harness configs` line from the Testing section
- `/data/projects/wp-component-editor/.claude/templates/composition-diagram.md` — rewrote the php-evaluator description bullet to drop the dev-harness mirror clause, retaining only the WordPress admin-route target reference
- `/data/projects/wp-component-editor/.claude/templates/evaluator/php-evaluator.md` — deleted the `### Fixture Path: WordPress Admin Route vs Dev-Harness Mirror` subsection (header, intro sentence, two bullet items, closing paragraph)

## Grep verification results

All five prescribed patterns were searched against the full repo excluding the allow-listed paths (`.claude/specs/`, `.claude/lessons/`, `.claude/memory/`, `skill-analysis/`, `dist/`, `node_modules/`, `site/`, `.git/`):

- `dev\.html` — **zero hits** outside allow-list (exit code 1)
- `dev:harness` — **zero hits** outside allow-list (exit code 1)
- `lint:config:dev` — **zero hits** outside allow-list (exit code 1)
- `src/dev` — **zero hits** outside allow-list (exit code 1)
- `lint-config-dev` — **zero hits** outside allow-list (exit code 1)

All five searches produced zero deny-list hits.

## Deviations

One near-scope finding noted for the record (not a deviation from execution, but a flagged observation per the `out-of-scope-validation` lesson):

The `notes` block in `.claude/config/commands.json` contains a `"harness-url"` key whose value reads: `"The dev harness is for local development only. Do NOT use it for browser testing — always test in the WordPress app instead."` This key is not in the five prescribed grep patterns (it doesn't match `dev.html`, `dev:harness`, `lint:config:dev`, `src/dev`, or `lint-config-dev`), and the target-files.md instruction for `commands.json` scoped the removal to the `lint-config-dev` validation entry only. The `notes` block is not named in the target list. Per the out-of-scope-validation lesson, this is flagged here rather than silently removed.

FINDING — potential follow-up: `"harness-url"` note in `.claude/config/commands.json` remains and references the now-deleted dev harness. This file is in the deny-list (root-level config). The key does not match any of the five prescribed patterns, and the target list did not include it. Flagging for human decision: expand task scope to remove this note, or defer to `cef-final`?

No other out-of-scope references were encountered. No "what stays" boundaries were crossed.

## Lessons applied

**refactors-replace**: The harness is gone entirely, not preserved in commented-out form or with any stub remaining. The `dev:harness` and `lint:config:dev` scripts were removed rather than disabled. No fallback path was kept. Before each deletion the question "does this remove the harness or just shave a symptom?" shaped the sequence — e.g., removing the npm scripts rather than just the configs directory, and removing the full `## Dev Harness` documentation section rather than just softening its language.

**out-of-scope-validation**: When the `notes."harness-url"` entry in `commands.json` was discovered — a conceptual reference not matching the five prescribed patterns and not named in the target list — the out-of-scope-validation pattern was applied: the finding is flagged above rather than silently removed. The implementation scope was not expanded.
