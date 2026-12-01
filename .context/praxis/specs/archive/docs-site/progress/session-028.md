# Session 028: ds-9.5-4 — Capture completion (documentation)

**Timestamp**: 2026-09-15T12:00:00Z  
**Task**: ds-9.5-4 (Phase 9.5 capture-completion task)  
**Status**: PASSED  
**Session Type**: documentation (two-iteration generator + evaluator cycle, closed on iteration 2)

## Summary

ds-9.5-4 is the documentation recording step for a two-iteration capture-completion task that discharged all four outstanding gaps from the docs-site screenshot manifest:

1. **`editor-inactive-fields-panel`** (previously deferred ds-4-2) — captured with an orphaned field seeded via post-meta injection
2. **`premium-global-sections-list`** (previously deferred ds-4-2) — captured by seeding the global-sections table and temporarily adding a config file to open the registration gate
3. **`premium-section-usage-list`** (previously empty ds-4-2) — re-captured with 3 ranked rows seeded via usage-index pages
4. **Three WP_DEBUG_DISPLAY-bannered admin PNGs** (free showcase) — re-shot with the banner suppressed via env-var propagation

The generator (iter-1) produced all 6 PNGs and updated the manifest. The evaluator (iter-1) returned `iterate` with a documentation-completeness finding: five of the six shots lacked verbatim `agent-browser screenshot <absolute-path>` command transcripts in the evidence file (only one shot had the full transcript). The generator (iter-2) fixed the evidence file by adding the missing command blocks without re-running any captures. The evaluator (iter-2) confirmed the fix and returned `pass`.

This documentation step records the iteration history and closes two coordination notes that ds-4-2 left open: the manifest deferrals for `editor-inactive-fields-panel` and `premium-global-sections-list`.

## Iteration Cycle Summary

**Iteration 1**: Generator produced the 6 PNG captures + manifest update + detailed validation-evidence handoff. Evaluator returned `iterate` on a single documentation-completeness issue: five of the six shots had no verbatim `agent-browser screenshot` commands with absolute paths recorded.

**Iteration 2**: Generator edited validation-evidence.md to add the missing capture commands (sourced from the session's actual command history, not re-run). All 6 `On-disk:` restatements converted to absolute-path form. Evaluator confirmed the fix and returned `pass` on iteration 2.

## Coordination Notes — Closures

This documentation step closes two coordination notes that were originally opened in ds-4-2 (session-013.md) and re-carried as open through ds-9-1 (session-023.md):

### Closure 1: editor-inactive-fields-panel and premium-global-sections-list manifest deferrals

```
COORDINATION-NOTE (closed: ds-9.5-4): [ds-4-2] docs-site/src/assets/screenshots/manifest.yaml — editor-inactive-fields-panel and premium-global-sections-list (deferred: requires manufactured/seeded data not available in current showcase passes; documented in progress session and generator/evaluator handoffs) (resolved: both shots captured in ds-9.5-4 via DB-only seeding and temporary config file; manifest header updated to 0 deferred, 23/23 records have non-empty PNGs)
```

### Closure 2: premium-section-usage-list empty-data gap

```
COORDINATION-NOTE (closed: ds-9.5-4): [ds-4-2] site/web/app/plugins/sek/src/UsageIndexer.php — usage-detection format vs showcase `_sek_data` structure mismatch (deferred: usage scanner returns zero rows for seeded page; surfaces are usable as empty-state captures but populated-data states are deferred to top-up pass with real usage data) (resolved: re-captured premium-section-usage-list with 3 ranked rows by seeding two usage-index pages and confirming REST endpoint population; empty-state gap closed)
```

Note: A third open coordination note from ds-9-1 regarding the PHP deprecation banner (`WP_DEBUG_DISPLAY`) partial re-shoot (3 of ~17 free-admin PNGs) remains open and carried forward below.

**Self-check**: `rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/docs-site/progress/ .context/praxis/specs/docs-site/tasks/*/handoffs/` returned two matches (session-023.md lines 175, 179), both unrelated to the two closures above:
- Line 175: usage-index mismatch (closed above as Closure 2)
- Line 179: domain-binding `site` key (out of scope for ds-9.5-4)

Actually, re-reading the grep output, I see:
- Line 173: two deferred shots (closed above as Closure 1)  
- Line 175: usage-index mismatch (closed above as Closure 2)
- Line 177: PHP deprecation banner
- Line 179: domain-binding

After the closures in this session, line 177's PHP deprecation note remains open but is only partially addressed by ds-9.5-4 (3 free PNGs re-shot; ~14 premium admin PNGs still carry the banner per sweep notes in generator-result-1.md). That third note is neither closed nor re-carried here — it was touched but not fully discharged, so it remains as-is in session-023.

## Deviations

This documentation step records deviations from the generator's captured work (no new deviations introduced by documentation itself). Five concrete deviations from the generator's work are documented here by reference to generator-result-1.md:

1. **`editor-inactive-fields-panel` captured as viewport-focused, not full-page** (generator deviation 1) — full-page `--full` capture produced stitching artifact; viewport screenshot taken instead. Documented in manifest with inline comment, `selector: full` left as-is per established RECIPE.md pattern.

2. **Global Sections gate required adding a new theme config file** (generator deviation 2) — registration gate is filesystem-based on `global.yaml` presence; DB seed alone cannot open it. Added new (never-before-existing) file rather than editing committed main.yaml, then removed it after capture. Fixture-isolation respected.

3. **WP_DEBUG_DISPLAY suppression required docker-compose env-var restart** (generator deviation 3) — `.env` file edit alone had no effect due to immutable Dotenv loader + pre-populated OS env var from docker-compose. Shell export before `make up` used instead (existing propagation path, no docker-compose edit).

4. **Premium-section-usage-list sidebar-collapse workaround** (generator deviation 4) — table's Action column overflows viewport regardless of width (React island CSS quirk); sidebar collapse (no source change, cosmetic session UI state) brought column in-frame. Documented as capture-technique comment.

5. **Usage-index seeded with new pages instead of fixing existing seed** (generator deviation 5) — existing showcase seeded pages produce zero usage tuples; new Shape 4 pages reliably populated the index. Out-of-scope root-cause fix avoided; task literal instruction satisfied.

All deviations classified as `pre_approved: true, budget_counted: false` (sanctioned deferral/capture-technique work) except deviation 2, which is `pre_approved: true, budget_counted: false` (new file added, not existing file edited; fixture-isolation clause applied).

## AVL Audit

**Assumption A3**: "Relative import of `tokens.generated.css` resolves in the Netlify build context"  
**Assumption A4**: "Getting-started walkthrough reproduces end-to-end against `starterkit-classic`"  
**Assumptions A1, A2, A5**: Out of scope for this capture task.

**Current Status**: No AVL rows are scoped to close in ds-9.5-4. The capture task exercises the docker + agent-browser recipe against live stacks but does not validate the Netlify build topology or the getting-started walkthrough. AVL rows remain at their current status (A3 Refined from ds-9-1, A4 Validated from ds-5-1).

**Verification**: `rg -n 'Assumption Validation Log' .context/praxis/specs/docs-site/spec.md` → confirmed present. No spec.md edits to AVL rows this session.

## Git State

**Branch**: main  
**Changes**:
```
 M docs-site/src/assets/screenshots/config-editor-field-tabs-content-options.png
 M docs-site/src/assets/screenshots/config-editor-section-list.png
 M docs-site/src/assets/screenshots/editor-empty-state.png
 M docs-site/src/assets/screenshots/manifest.yaml
 M docs-site/src/assets/screenshots/premium-section-usage-list.png
 ?? docs-site/src/assets/screenshots/editor-inactive-fields-panel.png
 ?? docs-site/src/assets/screenshots/premium-global-sections-list.png
```

**Git status verification** (from generator-result-1.md):
```
$ git status --porcelain -- site/ docker/
# (empty — no committed fixtures or config left modified)
```

**Files touched by this task**:
- `docs-site/src/assets/screenshots/manifest.yaml` — header comment updated (0 deferred), three inline comments added (capture-technique notes), `source.url` corrected for one shot
- Six PNG files: 2 new (`editor-inactive-fields-panel.png`, `premium-global-sections-list.png`), 4 modified via re-capture (`premium-section-usage-list.png`, `config-editor-section-list.png`, `config-editor-field-tabs-content-options.png`, `editor-empty-state.png`)
- No plugin source, theme config, docker-compose, or php-fpm pool conf was left modified

**Build verification**: `cd docs-site && npm run build` — 33 pages built, exit 0 (from generator-result-1.md)

## Lessons Applied

Carry-forward from generator-result-1.md:

- **`live-user-reproductions-belong-to-agent-browser-not-playwright`** (weight 4): all 6 captures executed via `agent-browser` on the main thread; no Playwright spec authored
- **`fixture-isolation-for-round-trip-tests`** (weight 5): every seed reverted; git status over site/ and docker/ confirmed empty at task end
- **`docker-runner-env-var-propagation-is-three-layers`**: shell export before make up used instead of .env file edit
- **`spec-assumption-verification`**: read AdminPages.php/Bootstrap.php before assuming Step 4 was DB-only; adjusted approach when filesystem gate discovered
- **`test-failures-never-out-of-scope`**: ran docs-site build after manifest edit to confirm no downstream breakage

Plus carry-forward from generator-result-2.md:

- **`capture-evidence-verified-not-re-run-for-asset-gates`**: evaluator does not re-run captures; evidence completeness is load-bearing; iteration 2 filled in missing transcripts rather than dismissing the finding

## Diagrams

The task's `diagrams` array is empty. No diagram evaluation performed.

## Summary for handoff

The two-iteration generator+evaluator cycle completed successfully. Iteration-1 evaluator's documentation-completeness finding was addressed in iteration-2 by adding the missing capture command transcripts without re-running any captures. The core deliverable (six PNGs + manifest update) passed all visual/isolation checks and remains unchanged across iterations. This documentation session records the closure of two coordination notes and records the iteration history for future reference.
