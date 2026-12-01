# Generator Result — cef-2-2: Remove Dev Harness (Iteration 2)

## What was implemented

This iteration addresses the single finding from evaluator-result-1: the inline "(dev harness)" parenthetical remaining in `ARCHITECTURE.md` line 16. The `## Dev Harness` section header and standalone paragraph were removed in iteration 1, but the ConfigProvider description in the Provider Hierarchy section still read: "holds the `PageTypeConfig` loaded from YAML (dev harness) or a `<script type="application/json">` tag (WordPress)." That sentence named a loading path that no longer exists. The fix removes the YAML / dev-harness clause entirely, leaving only the WordPress loading path.

Additionally, a broader grep for the phrase "dev harness" (as prose, not just the five prescribed patterns) surfaced additional references in deny-listed files that were not addressed by the original target list and are not covered by the five prescribed verification patterns. These are flagged below per the `out-of-scope-validation` lesson but were NOT silently fixed.

## Files changed

**Edited:**
- `/data/projects/wp-component-editor/ARCHITECTURE.md` — removed the "(dev harness)" parenthetical and the YAML loading clause from the ConfigProvider description in the Provider Hierarchy section (line 16). The sentence now reads: "holds the `PageTypeConfig` loaded from a `<script type="application/json">` tag (WordPress). The config is read-only after initialization."

No other files were changed in this iteration.

## Grep verification results

All five prescribed patterns were re-searched after the iteration 2 fix, excluding the allow-listed paths (`.claude/specs/`, `.claude/lessons/`, `.claude/memory/`, `skill-analysis/`, `dist/`, `node_modules/`, `site/`, `.git/`):

- `dev\.html` — **zero hits** outside allow-list
- `dev:harness` — **zero hits** outside allow-list
- `lint:config:dev` — **zero hits** outside allow-list
- `src/dev` — **zero hits** outside allow-list
- `lint-config-dev` — **zero hits** outside allow-list

All five prescribed patterns: clean.

## Deviations

None from the evaluator's prescribed fix. The evaluator's suggestion was applied verbatim: the YAML / dev-harness loading clause was removed, leaving the WordPress `<script type="application/json">` path as the sole described loading mechanism.

## Out-of-scope findings (flagged, not fixed)

A broader prose search (`rg "dev harness"`) surfaced the following references in deny-listed files that are NOT covered by the five prescribed grep patterns and are NOT named in `generator/target-files.md`:

**`src/types/index.ts`** (8 hits) — JSDoc comments on individual field-type interfaces reading "Requires WordPress -- renders in disabled read-only mode in the dev harness." and one comment reading "dev harness, it is built from YAML files loaded by `loadConfigs()`." These are documentation-only comments; no runtime behaviour references the harness.

**`src/lib/sectionsDataLayer.ts`** (1 hit) — JSDoc comment: "Called once before React mounts (in main.tsx and dev harness) to handle…" The function still exists and is called from `src/main.tsx`; only the dev-harness call site is gone.

**`src/contexts/EditorStateContext.tsx`** (1 hit) — JSDoc comment on a context method: "Replace the entire values record (used by dev harness for loading samples)." The method still exists; its doc comment still names the harness as the original caller.

**`README.md`** (1 hit) — The directory tree listing at line 84 still includes `│ ├── dev/ # Dev harness (DevApp, mock configs, sample data)`. The iteration 1 edit correctly removed the `lint:config:dev` script line, but this structural listing was not in the target-files.md partial-removal instruction for README.md.

**`future-plans.md`** (1 hit) — Line 97 ends with "Could live in the dev harness". This is a root-level doc file not mentioned in target-files.md.

**`.claude/config/commands.json`** (carried forward from iteration 1) — The `notes."harness-url"` key still reads: "The dev harness is for local development only. Do NOT use it for browser testing — always test in the WordPress app instead." This was flagged in generator-result-1 and remains unresolved.

FINDING — unexpected references not on the cef-2-2 target list:
> FAIL — unexpected reference in `src/types/index.ts` (8 JSDoc comments). This file is not on the cef-2-2 target list. Flagging for human decision: expand task scope or create a follow-up task?
> FAIL — unexpected reference in `src/lib/sectionsDataLayer.ts` (1 JSDoc comment). This file is not on the cef-2-2 target list. Flagging for human decision: expand task scope or create a follow-up task?
> FAIL — unexpected reference in `src/contexts/EditorStateContext.tsx` (1 JSDoc comment). This file is not on the cef-2-2 target list. Flagging for human decision: expand task scope or create a follow-up task?
> FAIL — unexpected reference in `README.md` (directory tree listing line 84). The target list scoped the README edit to the `lint:config:dev` script line only. Flagging for human decision: expand README edit scope or create a follow-up task?
> FAIL — unexpected reference in `future-plans.md`. This file is not on the cef-2-2 target list. Flagging for human decision: expand task scope or create a follow-up task?
> FINDING (carried forward from iteration 1) — `notes."harness-url"` in `.claude/config/commands.json` references the now-deleted dev harness. Flagging for human decision: expand task scope or defer to `cef-final`?

None of these were silently fixed. Implementation scope was not expanded.

## Lessons applied

**refactors-replace**: The iteration 2 fix removes the dev-harness loading clause entirely rather than softening it (e.g., "(no longer active)"). The sentence now describes only the WordPress path — the only path that exists. No preservation of the old text as a historical note.

**out-of-scope-validation**: The broader "dev harness" prose search surfaced six categories of references not covered by the prescribed five patterns and not in the target list. All six are flagged above rather than silently fixed. The implementation scope remains contained to what the target list authorised.
