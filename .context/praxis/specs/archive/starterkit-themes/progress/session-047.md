# Session 047: skt-8-1 documentation — theme rename

**Task**: skt-8-1 — Rename themes fieldwork→starterkit and fieldwork-classic→starterkit-classic  
**Phase**: 8 (Live starter-kit deployment + showcase)  
**Status**: PASSED  
**Date**: 2026-09-10  

## Summary

The generator executed a pure identifier rename across both starter-kit themes and all mutually-consistent references to them. `fieldwork` became `starterkit` and `fieldwork-classic` became `starterkit-classic`, touching 121 source files via `git mv` (preserving history) and 40 files requiring content edits to update the theme-name references. The evaluator independently re-ran the comprehensive reconciliation sweep and verified every occurrence against a dispositioned table, confirming no stale references remain.

Both PHPUnit suites (free: 544 tests/1771 assertions; premium: 257 tests/1342 assertions) and `npm run lint:config` passed clean against the renamed trees. No behaviour changed — this is a pure refactor.

## Rename Scope

**Staged via `git mv` (121 files):**
- `site/web/app/themes/fieldwork/` → `site/web/app/themes/starterkit/` (~50 files, both structure and embeds)
- `site/web/app/themes/fieldwork-classic/` → `site/web/app/themes/starterkit-classic/` (~60 files, both structure and embeds)
- `site/web/app/plugins/section-editor-kit/demo-content/fixtures/fieldwork-showcase.json` → `.../starterkit-showcase.json` (fixture file)

**Content edits (40 files):**
- Theme `style.css` headers (Theme Name, Text Domain, description prose) — both themes
- `composer.json` name fields — Sage theme
- PHP/Blade text-domain calls `__(..., 'fieldwork')` → `__(..., 'starterkit')` — 12 occurrences across functions.php, setup.php, filters.php, View/Composers/Post.php, three Blade template files
- Text-domain calls in classic theme — 3 occurrences across functions.php, header.php, index.php
- Importer constants: `SHOWCASE_PAGE_SLUG` and `FIXTURE_PATH` pointing to renamed fixture
- Fixture internal field: `newsletterForm.atts.source` echoing the slug
- Importer tests: theme-directory path literals and three slug-assertion lines (post_name, factory, get_posts readback)
- Importer classic test: theme-directory path and docblock prose
- Config/build: `site/.gitignore` negation lines and `package.json` `lint:config` script glob path
- Extensions (sweep-surfaced, non-catalogue items): npm package names, vite build-output paths, PHP version constant, wp_enqueue asset handles, three global-namespace PHP functions (`fieldwork_render_*`), theme-self-referential comment prose in CSS/JS/YAML, local icon convention terms (`fieldwork-local` → `starterkit-local`), build-icons.mjs header and regenerate paths

## Reconcile Outcome

Ran `rg -oi 'fieldwork[a-z-]*' $(git ls-files) site/.gitignore | sort | uniq -c` post-rename and enumerated all 1,753 occurrences across 17 case-insensitive forms. Every surviving occurrence was individually dispositioned:

- **Class 1 (demo-company copy, demo-page naming)** — 19 occurrences left unchanged: the `SHOWCASE_PAGE_TITLE` constant, operator UI copy naming the "Fieldwork" demo page, theme block find-us headings, fixture intro/team/contact/email/image metadata, and demo-image manifest comments. All correctly refer to the demo company brand and showcase page title, not the theme identity.

- **Class 2 (historical record, explicit Phase 8 carve-out)** — 6 occurrences left unchanged: Assumption Validation Log cells documenting past phases' evidence ("Live theme activation (fieldwork-classic)", "unreachable from fieldwork") and the Phase 8 naming-decision paragraph that must keep both names for narrative coherence.

- **Out-of-scope boundaries** — 1,717 occurrences in pipeline artefacts (task handoffs, progress index, phase reviews, praxis lessons, frontend design hierarchy, playground), vocabulary artifact names, and historical lesson citations. Task-pipeline edits are boundary-protected per the spec.

- **Ambiguous dispositions, disclosed:** Two cases that don't fit literal Class 1/2 were reasoning-resolved and flagged as deviations: the task-list entry's before→after notation documenting the rename itself (skt-8-1 description in project-plan.md), treated as part of the decision-paragraph narrative carve-out; and the "canonical twelve-section 'Fieldwork' vocabulary" phrase pointing to the still-`fieldwork-`-named vocabulary artifact, left unchanged for consistency with the named file.

- **Specification documents:** Zero edits required. Both `spec.md` and `project-plan.md` show no diff. Every "fieldwork" occurrence in both files resolves to Class 1, Class 2, or the reasoned ambiguous cases above — no forward-looking theme-slug/theme-dir reference was found unrenamed.

The generator's exit-criterion sweep reported 1,753 occurrences; the evaluator's independent re-run on the same command returned identical totals, confirming no drift between task-time and eval-time.

## Validation

**PHPUnit:** Both suites green.
- Free suite: 544 tests, 1771 assertions, 1 skipped (pre-existing, unrelated)
- Premium suite: 257 tests, 1342 assertions, 0 skipped

**Lint:** `npm run lint:config` passed.
- `site/web/app/themes/*/resources/views/blocks` + `site/web/app/themes/starterkit-classic/blocks` → 37 files, 37 passed
- Post-type configs → 5 files, 5 passed

No new failures; the renamed configuration is valid.

## Assumption Validation Log

The Assumption Validation Log (A1–A9) exists in spec.md. This task is a pure rename and changes no assumptions — a rename validates no new evidence. The rows were reviewed; none change this phase. A1–A8 remain at their current states (A1–A3 and A8 Confirmed, A6 Confirmed); A4–A5 Confirmed; A7 Confirmed; A9 Confirmed. No row closes and no row flips this phase because this phase adds no rendering, testing, or implementation evidence — only an identifier consistency pass. This is correctly recorded as "no row closes this phase" disposition: the spec is unchanged, and the renaming preserves the existing validation evidence intact.

## Deviations from Plan

The task carried six deviations, all pre-approved at task creation and settled via the reconciliation analysis:

1. **Text-domain-sweep breadth (scope_expansion, pre-approved)** — The catalogue item 4 named a translation-domain sweep; the inventory-independent sweep surfaced a wider set of theme-self-referential occurrences inside the renamed trees (npm package names, vite build-output paths, PHP version constant, wp_enqueue asset handles, global-namespace functions, build-icons log messages, comment prose). Each was individually dispositioned as theme-identity before editing and confirmed unreferenced elsewhere via grep. This scope expansion was flagged at task creation as a foreseeable consequence of the enumerate-then-reconcile discipline and approved in scope.

2. **Vite build-output path treated as required, not optional (technical_constraint, pre-approved)** — The Sage theme's `base:` path in vite.config.js points at the theme directory and would silently break asset URLs if left unrenamed. Updating it was required by the "do not change behaviour" boundary constraint, not optional. Pre-approved as a necessary inclusion in the rename scope.

3. **Ambiguous occurrence: task-list before→after notation (reasoning_resolved, pre-approved)** — The skt-8-1 task-list entry documents the rename with `` `fieldwork-showcase`→`starterkit-showcase` `` before→after notation. Not literally Class 2 (decision paragraph) but shares identical shape (needs both names for legibility). Kept unchanged to preserve narrative coherence with the explicit Phase 8 decision carve-out. Disclosed and flagged as ambiguous rather than silently resolved.

4. **Ambiguous occurrence: vocabulary artifact naming (reasoning_resolved, pre-approved)** — "Canonical twelve-section 'Fieldwork' vocabulary" names the same concept the still-`fieldwork-`-named `.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md` artifact is named. Item 10 scopes the doc-prose sweep to `spec.md`/`project-plan.md` only (not the vocabulary artifact); left unchanged to keep the prose aligned with the artifact filename. Flagged as a reasoned carve-out rather than a literal Class 1/2 disposition.

5. **Spec-docs edit for item 10: zero edits required (research_finding, pre-approved)** — Expected item 10 to require at least one Approach/Architecture-prose edit in `spec.md` or `project-plan.md`. Enumerated every occurrence in both files and dispositioned each individually — none qualify as forward-looking theme-slug/theme-dir reference outside the AVL table and decision paragraph. Both files remain untouched, confirmed via `git status`.

6. **PHPUnit + lint:config run as verification (validation_confidence, pre-approved)** — Ran both PHPUnit suites and `npm run lint:config` against the renamed trees via full `make up → make test → make down` cycle to verify the renames held together end-to-end, not merely trust static grep. Both suites green. Docker was not running at task start and was brought down after testing.

All six deviations were pre-approved via the task-creation context and the reconciliation discipline; none represent runtime-discovered divergences from the plan. `budget_counted: false` for all.

## Lessons Applied

**`cross-source-schema-parity`** (weight 5) — The rename had to stay byte-identical across six sources (theme directories, style.css headers, composer.json, importer constants, fixture internal fields, PHPUnit tests, gitignore, and package.json lint glob). Cross-checked each pairing before editing (e.g., `FIXTURE_PATH` filename matched the renamed fixture's new name; fixture's `source` field echoed the `SHOWCASE_PAGE_SLUG`). PHPUnit suites served as the cross-runner regression net — both green, confirming the rename stayed coherent end-to-end. The lesson's "renamed-identifier sweep across data, config, and prose" discipline drove the item-10 investigation (enumerated every doc-prose occurrence and verified none were stale slug references rather than stopping at "catalogue said spec docs need updating").

**`enumerate-then-reconcile-for-completeness-contracts`** (weight 3) — Ran the inventory-independent `rg -oi 'fieldwork[a-z-]*'` sweep both mid-task (discovering the extension items in Deviation #1) and as the final exit-criterion gate (all 1,753 occurrences reconciled row-by-row). Every one of the 17 distinct case-insensitive forms was manually dispositioned — none were sampled or assumed-clean by extrapolation from the catalogue. The catalogue functioned as the floor, not the ceiling, per the lesson's core discipline.

**`out-of-scope-validation`** (universal, load-bearing) — Correctly deferred boundary-protected artefacts (task-pipeline files, vocabulary artifact, playground, lessons) as out-of-scope per item 10's explicit scoping to `spec.md`/`project-plan.md` only. Preserved the boundary while still executing a comprehensive sweep (the `rg` reconciliation reached all files, then filtered out the protected set before applying changes).

**`agent-git-discipline`** (universal, load-bearing) — Used `git mv` for all directory/file moves to preserve history (confirmed R100 entries in `git diff --cached --name-status`, not delete+add pairs). Staged changes cleanly before any edits, verified with `git status --short`.

## Disposition Shifts

**Reinforced patterns:** The enumerate-then-reconcile discipline (yielding 1,753 → dispositioned across 1,717 out-of-scope, 19 Class 1, 6 Class 2, 11 reasoned/ambiguous) proved robust for a rename of this scope. Comprehensive sweep + manual disposition table caught every case without false positives or misses. The cross-source parity lesson held across six distinct surface types (theme dirs, PHP/YAML configs, fixture, tests, build scripts).

**New pattern:** Ambiguous dispositions (cases that don't fit pre-defined buckets) benefit from explicit flagging in the deviation record rather than silent resolution. The two ambiguous cases here (task-list notation, vocabulary artifact naming) were resolved consistently by referencing the underlying constraint (narrative coherence for decision paragraph, filename consistency for artifact naming) and recorded transparently so reviewers understand the reasoning.

## Coordination Notes

None — this task's changes are self-contained. No sibling task in Phase 8 shares the renamed files; skt-8-1 is the sole Phase 8 task at the time of this documentation.

