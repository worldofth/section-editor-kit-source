# Session 15 - 2026-10-05

## Task: pds-2.5-review - Phase 2.5 review — Docs-site render default, template tag and first-run install pages
**Status**: passed
**Type**: review-fix

## Summary

The Phase 2.5 review (iteration 1, `phase-review`) recommended REQUEST_CHANGES with 0 critical, 0 high, 4 medium and 4 low findings, all prose or record defects in the docs-site pages and the session-014 record. The human chose "code fix all" and "lessons and templates approve". The review-fix step fixed all eight findings (M1-M4, L1-L4), applied the new lesson and four template recommendations, and ran every gate green. Phase 2.5 is clean and `current_phase` advances to 3. A re-review is optional, because every fix is prose or a record and the only code touch is a comment-only docblock.

## Review Findings

Report: `.context/praxis/specs/plugin-directory-submission/reviews/phase-2.5-review.md`. Appendix A re-traced 21 claim groups: 2 were false on part of their domain (M1, M2), 2 were overstated (L1, L3), the rest true. Appendix B: the old-default sweep found 0 hits (positive control present); the audience sweep found the Sage-author pages without the opt-in (M3).

| Finding | Severity | Defect | Disposition |
|---|---|---|---|
| M1 | Medium | `render-pipeline.mdx` said the no-opt-in error names the template path on every path; the preview-fragment path shows bare text (`PreviewController.php:610-614`) | Fixed |
| M2 | Medium | `render-sections-template-tag.mdx` said "any template that calls the tag previews live"; the full-page preview renders only the assigned page template, then `page.php`, `singular.php`, `index.php` (Blade: page/singular/index views). The claim was inherited from the `helpers.php` docblock | Fixed (docs plus comment-only docblock) |
| M3 | Medium | `install.mdx` and `your-first-section.mdx` address Sage authors without the now-required `sek/render_mode` opt-in | Fixed |
| M4 | Medium | The deferred-screenshot note in `session-014.md` was a bullet, not a `COORDINATION-NOTE (open):` token, and its owner `docs-site` has no task | Fixed (token re-emitted, owner pds-4-3) |
| L1 | Low | "everything it wrote is undone" stated unconditionally | Fixed |
| L2 | Low | Only the fresh-state card was described; the kept-files state was missing | Fixed |
| L3 | Low | "no editor markup" on the live page was overstated | Fixed (now "no `data-section-id` markers") |
| L4 | Low | Four record errors in `session-014.md` plus the `lessons_applied` omission | Fixed |

Scope sweeps: the monorepo (`79cdbe20~1..HEAD`) and docs-site (`de24602..HEAD`) had no non-`[pds-]` commits; the marketing-site's last commit `1c50813` predates the phase. The review's four docs gates passed (docs-build 34 pages, docs-test 101/101, docs-type-check 0/0/0, docs-check-field-reference 43 fragments); monorepo gates were not applicable at review time.

## Human Decisions

Verbatim responses:

> code fix all
> lessons and templates approve

Decision 1 (code): REQUEST_CHANGES, fix all (M1-M4, L1-L4, including Low). Decision 2 (lessons): approve all, which covers the new lesson `trace-docs-claims-per-execution-path`. Decision 3 (templates): approve all, Section 3 Recommendations 1-4.

### Sign-off points (recorded as the human-decision handoff stated them)

1. **AVL**: "accepted — no assumption validates in sub-phase 2.5; no row flipped." This was the reviewer's confirmation, accepted under the human's "fix all".
2. **Screenshots owner**: the human did not answer explicitly. The orchestrator applied the reviewer's recommendation, **pds-4-3**, and surfaced it for override. Applied as a scope addendum to pds-4-3: one docs-sized capture of the first-run install confirmation screen on the same agent-browser run, a `docs-site/src/assets/screenshots/manifest.yaml` record, and the embed on `getting-started/demo-sections.mdx`.
3. **Marketing site** (the human did not answer explicitly; orchestrator default, report only): no note routed and nothing edited. The "a YAML file plus a Blade template" framing at `MechanismGrid.astro:37`, `MechanismSpine.astro:60`, `ArticleReadingBody.astro:38` (plus `CompareMatrix.astro:89` "Blade templates") is recorded here for the human's call. The review found 0 render-mode default claims in the marketing site.

Both orchestrator defaults remain open to human override.

## Remediation Applied

Source: `handoffs/review-fix-result-1.md`. The step ran inline in one pass, with no waves.

**docs-site (nested repo, own commit), 5 files, +55/-9:**
- `defining-sections/render-pipeline.mdx` (M1): every plugin render without the opt-in becomes the `sek-preview-error` div "Template render failed" on all three paths; only the template tag and REST paths name the unresolvable path, while a live preview update shows bare text.
- `defining-sections/render-sections-template-tag.mdx` (M2, L3): § Live preview lists the fixed candidate set per post type and per Blade, says `front-page.php`, `page-{slug}.php`, `home.php` and `single-{type}.php` never preview, and gives the remedy; the live page "carries no `data-section-id` markers".
- `getting-started/demo-sections.mdx` (L1, L2, M2 consistency): the incomplete-undo clause, the kept-files card paragraph (title, description text, **Remove demo install**) and blocker bullet, and the preview-renders-the-assigned-template sentence linking § Live preview.
- `getting-started/install.mdx` (M3): step 4 paragraph with the Sage opt-in `add_filter('sek/render_mode', fn () => 'sage');`, the failure mode, and the link to `/defining-sections/render-pipeline/#classic-php-vs-blade`.
- `getting-started/your-first-section.mdx` (M3): a one-line opt-in note under the Blade tab.

**Monorepo:**
- `site/web/app/plugins/section-editor-kit/includes/helpers.php`: `sek_render_sections()` docblock aligned with the docs (comment-only; `git diff -w` shows only docblock lines; `php -l` clean).
- `progress/session-014.md`: M4 token at line 71, L4a-L4d corrections. `progress/index.yaml`: session 14 `lessons_applied` gains `verify-framework-specifics-against-installed-source`.
- `project-plan.md` § pds-4-3 scope addendum; `tasks/index.yaml` pds-4-3 `validations` gain the four docs gates (YAML parses, 32 tasks).
- Lessons: new `trace-docs-claims-per-execution-path` (weight 3, process); `total_lessons` 90 to 91, no weight changes.
- Templates (Section 3): Rec 1 (high) documentation-step model rule in `templates/base/standard-pipeline.yaml`, `templates/base/review-pipeline.yaml` and `.frameworks/praxis/routes/create-next-tasks/SKILL.md`, and applied to this task (`tasks/pds-2.5-review/index.yaml` and `manifest.yaml`: documentation `haiku` to `sonnet`); Rec 2 per-path clause in `templates/generator/product-docs-content.md`; Rec 3 Docs Truthfulness Audit in `templates/evaluator/prompt.md`; Rec 4 index-large-files line in `product-docs-content.md`; `templates/composition-diagram.md` synced.

## Deferrals

No findings were deferred. One observation was left out of the approved scope: `core-concepts/handles-and-blade.mdx:77-95` shows the Blade contract without the opt-in. The review dispositioned it out of scope as a file-layout page. A future docs pass could link § Classic PHP vs Blade there. No note was routed.

The deferred first-run install screenshot is owned by pds-4-3 through the token below, with the scope addendum in `project-plan.md`.

## Follow-on Tasks Suggested

None created. pds-4-3 has no task folder yet, so create-next-tasks will read the plan addendum for its scope.

## Lessons Applied

The review-fix step cited no existing lessons as influencing its approach. It created one: `trace-docs-claims-per-execution-path` (origin M1 and M2). The task entry therefore records `lessons: [trace-docs-claims-per-execution-path]`, which was applied as a new lesson rather than consulted.

## Validation

| Gate | Result |
|---|---|
| docs-build | exit 0; 34 pages; built anchors resolve (`#live-preview`, `#removing-the-demo-install`, `classic-php-vs-blade` from three pages) |
| docs-test | exit 0; 3 files, 101/101 |
| docs-type-check | exit 0; 0 errors, 0 warnings, 0 hints |
| docs-check-field-reference | exit 0; 43 fragments up to date |
| Stale-default sweep | 0 hits, with a positive control present |
| `make test` | exit 0; free 798 tests, 4523 assertions, 1 pre-existing skip; premium 317 tests, 1659 assertions |
| `make check-pot` | exit 0 |
| type-check / lint / test | exit 0 / 0 / 0 (135 files, 2123 tests) |
| `build:free` / `build:premium` | exit 0 / 0; no tracked `dist/` change |

## Assumption Validation Log audit (plugin-directory-submission spec.md)

This audits the spec-under-review's own AVL (`plugin-directory-submission/spec.md`, rows A1-A7). `spec.md` is untouched since `79cdbe20`. No assumption targets sub-phase 2.5, so every row is unchanged and the human's Decision 1 sign-off asked for no change.

| Row | Status after this session | Disposition |
|---|---|---|
| A1 | Confirmed (code-side); closed-with-deferral to pds-6-3 | Unchanged |
| A2 | Confirmed | Unchanged |
| A3 | Pending (validating step pds-6-3) | Unchanged |
| A4 | Confirmed | Unchanged |
| A5 | Pending (pds-6-1) | Unchanged |
| A6 | Pending (pds-5-2) | Unchanged |
| A7 | Pending (human review gate) | Unchanged |

## Coordination Notes

Sweep: `rg -n 'COORDINATION-NOTE' progress/ spec.md` was run at the start of this step.

**Closed, as found.** The four notes routed to pds-2.5-1 read `(closed: pds-2.5-1)` at every copy: `session-009.md:72`, `:74`, `:76` and `session-012.md:72`. These are verified against docs-site `4adb9f6`. Every other closed token found is also closed in place (`(closed: pds-2-5)` at `session-010.md:95`, `session-011.md:78`, `session-012.md:67`, `:68`; `(closed: phase-2-review)` at `session-012.md:74`-`:76`; `(closed: phase-1-review)` at `session-001.md:98`, `:100`).

**Created or flipped in this step:** the pds-2.5-1 deferred-screenshot note was re-emitted as a token in `session-014.md:71` (`[pds-2.5-1 → pds-4-3]`, open). No note was closed in this step. No new note arose from the human decisions. The marketing-site observation was routed as report-only.

**Still open.** Of the re-carried notes below, `session-007.md:84` mirrors `spec.md:171`; the live register copy of the ms-6-2 note is in `marketing-site/progress/session-028.md`. The `session-005.md`/`session-007.md` numbered lists are re-carry lists of the same notes, not extra ones.

COORDINATION-NOTE (closed: pds-4-3): [pds-2.5-1 → pds-4-3] docs-site getting-started/demo-sections.mdx — prose-only; no first-run install screenshot is captured or wired through docs-site/src/assets/screenshots/manifest.yaml (deferred: pds-4-3 scope addendum in project-plan.md § pds-4-3; one docs-sized shot of the install confirmation screen on its agent-browser run, a manifest.yaml record, and an embed on demo-sections.mdx in the nested docs-site repo; original token at session-014.md:71) (resolved: pds-4-3 captured first-run-install-confirmation.png on the free site, added its manifest.yaml record and embedded it on getting-started/demo-sections.mdx under "What the install writes"; the four docs gates and the manifest two-way reconcile (records=30, problems=0) passed, evaluator-result-2 Phase D)
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-2-2 → pds-6-4] starter-kit ZIP integrity: the regenerated starter-kit ZIP must carry `site/web/app/themes/starterkit/app/filters.php`'s new `sek/render_mode` opt-in; after the classic default flip, a Sage starterkit without it renders error divs (deferred: pds-6-4's unzip check covers it; original token at session-009.md:78).
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-2-2 → pds-6-2] prefix inventory: one new theme-facing global function, `sek_render_sections()` (`includes/helpers.php`), joins the theme-facing group; reviewer's prefix-rationale synthesis should cover it (deferred: pds-6-2 task scope; original token at session-009.md:80).
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-2-5 → pds-6-3] A3 guarded page.php edit — validated only in PHPUnit (pds-2-3, pds-2-5) and not offered on twentytwentyone, so no live-browser evidence exists; the spec.md A3 row stays Pending (deferred: its validating step is the wp.org human review, pds-6-3; original token at session-012.md:73).
COORDINATION-NOTE (closed: pds-3-1): [pds-1-1 → pds-3-1] pcp-baseline.md — 3 strip rows (3 findings) dispositioned strip:pds-3-1: B004 (.phpunit.result.cache), B005 (phpunit.xml.dist), B044 (.gitignore). The packaging step must exclude these dev/VCS files (original token at session-001.md:102). (resolved: pds-3-1 — scripts/package-free.mjs strips phpunit.xml.dist and .gitignore as tracked plugin-root entries and .phpunit.result.cache by STRIP_TOP_LEVEL plus the hard-exclude belt; evaluator Phase 3 step 3 found all three absent from the unzipped artifact)
COORDINATION-NOTE (closed: pds-4-2): [pds-1-1 → pds-4-2] pcp-baseline.md — B043 (readme.txt, outdated_tested_upto_header) dispositioned readme:pds-4-2. The `Tested up to: 6.7` metadata is behind the current WordPress release (7.1 per Plugin Check's API lookup at run time); pds-4-2 should take the target from a fresh run before submission (original token at session-001.md:104). (resolved: pds-4-2 set `Tested up to: 7.1` in readme.txt; the Plugin Check Pass S rerun no longer reports B043)
COORDINATION-NOTE (closed: pds-3-1): [pds-1-2 → pds-3-1] free dist/*.map — sourcesContent still carries premium tokens; package:free must strip every .map and every sourceMappingURL comment (deferred: maps are removed at packaging, Phase 3; original token at session-002.md:82). (resolved: pds-3-1 — all 33 .map files stripped and 33 sourceMappingURL comment lines removed; evaluator: unzip -Z1 | rg '\.map$' and rg -uu -F sourceMappingURL over the extract both returned no hits, with a positive control)
COORDINATION-NOTE (closed: pds-3-2): [pds-1-2 → pds-3-2] check:package denylist — pro-only identifiers recorded in tasks/pds-1-2/handoffs/generator-result-1.md (section "Pro-only identifiers"); the denylist's migration-engine entries come from this list (deferred: the checker is authored in Phase 3; original token at session-002.md:84). (resolved: pds-3-2 — premium-denylist built from the pds-1-2 list: Tier A loads all 64 names, whole-identifier, over dist/**/*.{js,css}; Tier B 9 substring tokens over every text file outside third-party vendor; 5 exact-line allowlist entries each reasoned in the generator handoff; GlobalSectionsTab/GlobalSectionField deliberately excluded; evaluator: independent rg -uu sweeps returned exactly the 5 allowlisted Tier B lines and 0 Tier A hits, and 12 mutations fired premium-denylist or its co-failures as expected)
COORDINATION-NOTE (closed: pds-3-2): [pds-1-2 → pds-3-2] check:package placeholder-URL rule — legitimate placeholder-host hits in the free compiled JS need allowlist entries so the rule does not fire on them (deferred: the checker is authored in Phase 3; original token at session-002.md:86). (resolved: pds-3-2 — placeholder-urls is URL-shaped with two allowlisted bundle shapes, linkUrlPlaceholder "https://example.com" and new URL(url, "http://example.com") at main-D5rPvyjM.js:7316 and :19685; evaluator: independent URL-shape sweep returned exactly those two plus section-editor-kit.php:31, and the two shapes stayed quiet in check:package)
COORDINATION-NOTE (closed: pds-5-2): [pds-1-4 → pds-5-2 / A6] Plugin Check honours line-scoped `// phpcs:ignore <code> -- <reason>` annotations, including on ERROR-type findings; Phase 5 (pds-5-2) re-runs Plugin Check against the packaged artifact to confirm the same safety holds at distribution time (original token at session-004.md:108). (resolved: pds-5-2 confirmed 58 of 58 phpcs:ignore annotations honoured on the packaged artifact, A6 Confirmed; pcp-report.md § 6)
COORDINATION-NOTE (closed: merged into the session-033 closure token): [ms-6-2, re-carried → plugin-directory-submission] starter-kit README wp.org URL swap, re-carried to Phase 6; stays open until the swap lands (inbound from the marketing-site spec; original token at session-007.md:84, mirrored at spec.md:171; live register copy in marketing-site session-028.md).
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-1-review → pds-6-2] the wp.org submission runbook must carry the reviewer-facing rationale for keeping the short `sek_` prefix, anchored in project-plan.md § pds-6-2 with the corrected inventory: theme-facing `sek()` / `sek_text()` / `sek_compose_shortcode_value()` (keep; renaming breaks every theme); free⇄PRO `sek_docs_url()` / `sek_extension_registry()` (coordinated rename possible but costly); internal `sek_bootstrap()` (cheap to rename). Owner: pds-6-2, consumed by pds-6-3 (original token at session-007.md:85).

Self-grep: `rg -c '^COORDINATION-NOTE \(open\):' progress/session-015.md` returns **12**, matching the 12 distinct open notes (the new pds-4-3 note, 3 Phase 2 re-carries, 8 Phase 1 re-carries).

## Diagrams

None associated with sub-phase 2.5 (`diagrams: []`). Review-fix changed only a comment-only docblock in `helpers.php`, so no architecture diagram is affected.

## Next Action

Phase 2.5 is complete. `current_phase` advances to 3 and `next_task` becomes `pds-3-1`, whose dependencies (`pds-1-review`, `pds-1.5-review`, `pds-2-review`, `pds-2.5-review`) are all passed. Phase 3 is not started here.
