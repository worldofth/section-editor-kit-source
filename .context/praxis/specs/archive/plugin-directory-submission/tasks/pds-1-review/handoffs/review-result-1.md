# Review Result: pds-1-review (iteration 1)

```yaml
agent_step: review
task_id: pds-1-review
review_type: phase-review
phase: 1
report: .context/praxis/specs/plugin-directory-submission/reviews/phase-1-review.md
re_review: false
recommendation: APPROVE
review_fix_load: "6 items, ~small (M1 one-line menu fix + test/browser check; L1-L3 small PHP hardenings, one new test; L4 session-004 wording; L5 two token flips)"
findings:
  critical: 0
  high: 0
  medium: 1
  low: 5
appendix_a_verdicts:
  no_upsell_in_free_build: MET
  no_remote_cdn_font_load: MET
  no_production_error_log: MET
validation:
  type-check: pass
  lint: pass
  test: pass        # 135 files / 2123 tests
  build:free: pass  # main-D5rPvyjM.js, deterministic on rebuild
  build:premium: pass
  php-test: pass    # free 668 (1 pre-existing skip), premium 316
  check-pot: pass
  plugin-check: reproduces  # S/R 3E/1W (was 188/78); plugin_repo 3E/1W; Pass C src 0
  browser: pass     # free sek-config, premium sek-pro-section-usage, negative free edit.php
source_files_modified: none
git_commits: none
```

## Summary

Phase 1 is coherent, and all three acceptance-criterion slices are MET with enumerated domains:

- **Upsell.** The free compiled JS/CSS has 0 hard-gate hits across 38 non-map files. The teaser sweep's 2 hits are both code-only. The 2 `example.com` hits are an input placeholder and a URL-parse base, not links, and match pds-1-2's inventory.
- **Fonts.** There are 0 CDN references in either plugin. All 4 font resources load locally on both sites, and the woff2 and OFL files are byte-identical to the Fontsource 5.3.0 tarballs.
- **`error_log`.** 0 calls across 31 first-party shipped PHP files and 7 runtime vendor packages.

My independent Plugin Check re-run reproduces 3 `plugin_repo` ERRORs and 1 WARNING. All four belong to later tasks (B004/B005/B044 to pds-3-1, B043 to pds-4-2). Every baseline `plugin_repo` ERROR has an owner, and none is `out-of-scope`.

## Findings (numbered = review-fix scope)

- **M1:** `AdminPages.php:84-85` calls `add_submenu_page(null, …)`. That raises PHP 8.1+ "Passing null" deprecations on every admin request, which a wp.org reviewer running `WP_DEBUG` would see. It is pre-existing and unowned. Fix: pass `''` as the parent; the hook name `admin_page_sek-config-edit` is unchanged.
- **L1:** `PostMeta.php:85-87` stores a JSON scalar `sek_data` body verbatim for users without `unfiltered_html`. It is inert at every reader today. Fix: reject non-array bodies for those users, add a test, and tighten the B045 annotation reason.
- **L2:** `SectionRenderService.php:264` escapes the template path with `esc_html` at the throw, and the catch at `:187` escapes it again with `htmlspecialchars` (double-encode). Fix: use `esc_html` at the catch.
- **L3:** `AdminPages.php:368`: on a `wp_json_encode` failure `$initialValues` becomes `''` rather than the `'{}'` fallback. Fix: `?: '{}'`.
- **L4:** `session-004.md:12,89,104` has three factual slips: "packaged artifact" (it was the dev tree), "validates A6 exclusively", and A7's validating phase.
- **L5:** flip `session-001.md:98` (`[pds-1-1 → pds-1-4]`) and `:100` (`[pds-1-1 → pds-1-3]`) to `(closed: phase-1-review)`. Both are resolved in phase. This review ran read-only, so it did not flip them.

## Items flagged by pds-1-4 for this review

- **D1 (8 msgids → numbered placeholders):** recommend **confirm as-is**. It is the only fix for a `plugin_repo` ERROR, the WordPress i18n standard, and leaves `sprintf` output unchanged. No `.po`/`.mo` ships, so no translation is invalidated, and `check-pot` is green.
- **PostMeta scalar caveat:** assessed as L1 (Low; inert at all enumerated readers, hardening recommended).
- **B015/B046 inaccurate baseline reasons:** no change. The baseline is frozen, and the annotations carry the true reasons, which I verified against `WP_Filesystem_Direct::move()` and `ConfigTransformer::editorToConfig()`.
- **`add_submenu_page(null)` deprecation:** routed as M1.

## Sign-off points (for the human-decision gate)

- **AVL:** no row flipped; `spec.md` is untouched in the phase. Dev-tree A6 evidence now exists: 39 honoured annotations, including on ERROR sniffs. B039/B040 were fixed with `%i` rather than annotated, so A6 may close as "Refined" at pds-5-2.
- **Prefixing:** Plugin Check is vacuous (empty inferred prefix list) and WARNING-only. My recommendation is to accept for now, plan a small pre-submission rename for the bootstrap globals, and leave the theme-facing `sek*` API to the wp.org review with a rationale.
- **Escalated findings:** none.
- **Map residue:** approved and the evidence is unchanged (the same 3 modules; 0 premium tokens in non-map files).

## Section 2 / Section 3 headlines

- **Lessons:** two new candidates, `phpcs-ignore-on-the-reported-line` and `prefer-escaping-fix-over-annotation`. Two sharpenings: maps embed `sourcesContent` (`bundle-rebuild-precondition…`), and the deregister step in `negative-enqueue-assertion-discipline` (weight 3 → 4).
- **Templates:** six recommendations. The high-priority one is to remove `php-evaluator.md`'s baseline-pass exception, which all 3 PHP evaluators had to override. Medium: name the tool-baseline-then-sweep pattern, and add a Plugin Check annotation dimension plus a runtime-notice check to `php-evaluator.md`. Low: the `general.md` composer flag caveat, `rg -L` in Search-Tool Discipline, and emitting review-addressed notes as register tokens.

## Coordination notes

There are 9 open tokens:
- 2 resolved in phase (L5 flips).
- 7 re-carried: `[pds-1-1 → pds-3-1]`, `[pds-1-1 → pds-4-2]`, `[pds-1-2 → pds-3-1]`, two `[pds-1-2 → pds-3-2]`, `[pds-1-4 → pds-5-2 / A6]`, and the inbound `[ms-6-2]`.

No `[… → human decision]` notes exist. The documentation prompt's expected `[pds-1-1 → pds-6-1]` note was never created, because no `defer:pds-6-1` rows exist.

## Side effects

- `npm run build:free` / `build:premium` regenerated the gitignored `dist/` trees. The working tree is clean (`git status` empty).
- The Plugin Check Pass C stub (`/tmp/sek-core-check` in the free php-cli container) was removed.
- The agent-browser session is closed.
- Evidence files are in the session scratchpad (`val/`): gate logs, the Plugin Check JSON and two screenshots.
