# Session 14 - 2026-10-05T16:00:00Z

## Task: pds-2.5-1 - Docs-site: classic render default, template tag and first-run install
**Status**: passed
**Complexity**: 1hr (documentation step)

## What was done

The documentation step closed out the pds-2.5-1 review-fix task, which corrected four docs-site findings from the Phase 2 review sign-off. The generator implemented prose-only documentation updates in the nested docs-site repo and the evaluator verified all changes against the live plugin and theme source.

### Files changed (git-tracked)

**In-repo (.context/) changes only; docs-site changes listed below:**
- `progress/session-009.md` — three coordination notes flipped from `(open)` to `(closed: pds-2.5-1)` with resolved clauses
- `progress/session-012.md` — one coordination note flipped from `(open)` to `(closed: pds-2.5-1)` with resolved clause
- `progress/index.yaml` — session 014 registered
- `tasks/index.yaml` — pds-2.5-1 marked passed, next_task updated to pds-2.5-review

**Docs-site changes (nested repo):**
- `src/content/docs/defining-sections/render-pipeline.mdx` — rewrote "Classic PHP vs Blade" section for the new classic default and documented the Sage opt-in filter with explicit language (lines 60-88); added a paragraph in "Two render entry points" linking to the new template-tag page and updated "Where to go next" section
- `src/content/docs/defining-sections/render-sections-template-tag.mdx` — NEW prose-only page documenting the template tag signature, return value, `?int $postId` default, the empty-string fallback cases, the wrapper `<div data-sek-sections>` structure, preview behaviour, and the `the_content()` fallback pattern; includes a starter template code example with `function_exists` guard
- `src/content/docs/getting-started/demo-sections.mdx` — NEW prose-only page (no screenshot) covering what the install writes (section YAML, classic templates, post-type config, demo page, images, menu), the removal flow and kept-files state, read-only degradation with manual setup fallback, and the confirm-before-action pattern
- `astro.config.mjs` — two sidebar entries added: `render-sections-template-tag` (after render-pipeline in Defining Sections), `demo-sections` (after Install in Getting Started)
- `src/assets/screenshots/manifest.yaml` — corrected stale fixture path in comment from `site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php` to `tests/e2e/fixtures/views/blocks/mass-migration-test.blade.php`

Git status confirms scope: five modified/new `.mdx` and config files under docs-site. No other files changed.

### Evaluator results

All four docs-site gates ran green (exit 0):
- `npm run build`: 34 pages built (re-ran after final edits)
- `npm test`: 101 tests passed across 3 files
- `npm run type-check`: 0 errors, 0 warnings
- `npm run check:field-reference`: 43 fragments up to date

Built output verified: `dist/defining-sections/render-sections-template-tag/index.html` and `dist/getting-started/demo-sections/index.html` exist; sidebar links render on both pages and in install page (`dist/getting-started/install/index.html`).

Truthfulness audit: evaluator's truthfulness table traced 20 claim rows to live source (all TRUE) covering render-mode defaults, theme filters, template-tag signature, demo content structure, install confirmation flow, page.php edit rules, removal semantics, and blocker reasons. Zero false claims identified.

## Assumption Validation Log audit

`rg -n 'Assumption Validation Log' .context/praxis/specs/plugin-directory-submission/spec.md` returns 1 match (line 52, heading present).

The spec defines seven assumptions (A1-A7). Per the pds-2.5-1 prompt, no assumptions validate in sub-phase 2.5: A5 is about the docs site being *live*, not its content. All seven rows remain unchanged.

| ID | Action | Reason |
|---|---|---|
| A1, A2, A4 | No change | Already Confirmed (A1 code-side, closed-with-deferral to Phase 6); no new evidence in this task |
| A3 | No change | Pending; validating step is the wp.org human review (pds-6-3) |
| A5 | No change | Out-of-scope for sub-phase 2.5 (docs-site liveness is Phase 6 pre-submission, not docs content) |
| A6-A7 | No change | Pending; validating step is Phase 5 (Plugin Check) and Phase 6 (human review) |

## Coordination Notes closed

Four coordination notes flipped from `(open)` to `(closed: pds-2.5-1)` with resolved clauses, tracked across two source sessions:

**session-009.md (three notes):**
- Line 72: `[pds-2-2 → docs-site]` render-pipeline default — resolved by render-pipeline.mdx documentation update
- Line 74: `[pds-2-2 → docs-site]` manifest.yaml fixture path — resolved by manifest.yaml comment correction
- Line 76: `[pds-2-2 → docs-site]` template-tag documentation requirement — resolved by render-sections-template-tag.mdx

**session-012.md (one note):**
- Line 72: `[pds-2-5 → docs-site]` first-run install documentation — resolved by demo-sections.mdx

Coordination notes close verification: `rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/plugin-directory-submission/progress/` returns 11 distinct open notes, none of them the four closed here: the 8 Phase 1 notes (`session-001.md:102`, `:104`; `session-002.md:82`, `:84`, `:86`; `session-004.md:108`; `session-007.md:84` inbound `[ms-6-2]`; `session-007.md:85`) plus `session-009.md:78` (→ pds-6-4), `session-009.md:80` (→ pds-6-2) and `session-012.md:73` (→ pds-6-3). The `session-005.md`/`session-007.md` numbered-list copies are re-carry lists, not extra notes. (Corrected by the pds-2.5-review review-fix, L4a; the original line said 4.)

## Deferred Tokens

Generator emitted one deferred screenshot note. pds-2.5-review (M4) found it written here as a bullet with no owning task; its review-fix re-emitted it as a register token, owned by pds-4-3 per the human decision (scope addendum in `project-plan.md` § pds-4-3):

COORDINATION-NOTE (closed: pds-4-3): [pds-2.5-1 → pds-4-3] docs-site getting-started/demo-sections.mdx — prose-only; no first-run install screenshot is captured or wired through docs-site/src/assets/screenshots/manifest.yaml (deferred: pds-4-3 scope addendum; on its agent-browser run after a starter install, capture one docs-sized shot of the install confirmation screen, add the manifest.yaml record, and embed it on demo-sections.mdx in the nested docs-site repo) (resolved: pds-4-3 captured first-run-install-confirmation.png on the free site, added its manifest.yaml record and embedded it on getting-started/demo-sections.mdx under "What the install writes"; the four docs gates and the manifest two-way reconcile (records=30, problems=0) passed, evaluator-result-2 Phase D)

Self-grep: `rg -c 'COORDINATION-NOTE \(open\): \[pds-2.5-1' progress/session-014.md` → 1.

## Lessons Applied

- `handoff-runtime-read` — The documentation step verified coordination-note closure by reading live session files and flipping tokens in place, ensuring downstream phase-review open-note sweeps will not resurface resolved drifts.
- `test-failures-never-out-of-scope` — All four docs-site gates (build, test, type-check, field-reference) ran and exited 0; no baseline failures were passed through.
- `verify-framework-specifics-against-installed-source` — The generator checked the sidebar entries and page slugs against the built `dist/` output rather than trusting `astro.config.mjs` (generator-result-1.md § Lessons applied). (Added by the pds-2.5-review review-fix, L4d.)

## Next action

Task pds-2.5-1 is complete. Next task is pds-2.5-review (Phase 2.5 phase review), which will disposition all findings from the Phase 2-2.5 repair work and decide readiness for Phase 3.
