# Session 023: pds-4-review (Phase 4 review, review-fix)

## Summary

The Phase 4 review (readme + directory assets) returned REQUEST_CHANGES with 0 critical, 1 high, 2 medium and 4 low findings. The maker chose "fix all" and the review-fix step fixed all seven inline, with no deferrals. The maker then approved the retaken `wporg-assets/screenshot-4.png`, and approved a fractional Phase 4.5 for a data-loss defect the fix found in the config editor's save path. Phase 4 is clean and the task is `passed`. `current_phase` becomes 4.5 and `next_task` becomes `pds-4.5-1`.

## Review findings

Report: `reviews/phase-4-review.md`. Scope: pds-4-1 `961a615c`, pds-4-2 `587b342b`, pds-4-3a `6346cd85` (docs-site `b2f1d58`), pds-4-3 `4a1542f1` (docs-site `0ae2cd9`). Every gate was green on WordPress 7.1.2, still the latest stable release.

| ID | Severity | Finding | Disposition |
|---|---|---|---|
| H1 | High | FAQ "Only to Google" (`readme.txt:96-98`) is false on the embed-field path (`useOEmbedPreview.ts:34-36` to WordPress `/oembed/1.0/proxy` to the provider; `OEmbedField.tsx:112` loads the provider iframe), and External services lacks an embed paragraph | Fixed (readme only) |
| M1 | Medium | `readme.txt:59` "never overwrites an existing file" is false when the optional `page.php` edit is ticked (`StarterInstaller.php:232`) | Fixed |
| M2 | Medium | screenshot-4 product copy: "Add a section" on the field-list add button, "Block Padding" label, an em dash in the Migrations description, an "Inactive Fields 1" badge (routed from `[pds-4-3 → pds-4-review]`) | Fixed, retaken, maker-approved |
| L1 | Low | Makefile `WP_TESTS_LIB_ENSURE` trusts the installer's `head -1` directory pick | Fixed and proved |
| L2 | Low | `section_handle` `maxLength: 64` inert at the REST layer (routed from `[pds-4-2 → pds-4-review]`) | Fixed |
| L3 | Low | docs-site `install.mdx:92` claims the `sek` CLI can scaffold, but `cli/` is stripped and private (routed from `[pds-4-2 → docs-site]`) | Fixed (docs-site) |
| L4 | Low | pds-4-3a has no `manifest.yaml` or task-creation result | Fixed |

## Human decisions

Decision 1, verbatim: "code fix all" / "1. Section Padding" / "2. sure", then on clarification "1 yes" / "2 yes". Scope: fix all of H1, M1, M2, L1, L2, L3, L4. M2 choices: (b) the `block-padding` field type's label becomes "Section Padding" (handle unchanged); (d) add a Description field to the section config editor so a top-level `description:` is editable and no longer orphaned (the starter YAMLs keep `description:`); (a) and (c) as the reviewer described ("Add a field", and the Migrations description reworded without an em dash); then retake screenshot-4 for the maker.

Sign-off points, as the maker accepted the reviewer's read on all:

- Tags: approve as they are (`sections, page editor, live preview, yaml, classic themes`). Follow-up: none.
- Contributors: keep `tomhopkins`. Follow-up: `[pds-4-2 → pds-6-2]` stays open as the confirmation route.
- DoS FAQ: accept the free readme as it is, no extra note. Follow-up: none.
- WordPress version: proceed to Phase 5 on 7.1.2. Follow-up: Phase 5 re-checks currency before Plugin Check (new note `[pds-4-review → pds-5-2]` below).
- Alternative icon files: delete `wporg-assets/source/icon-alternative.svg` and `icon-alternative-256.png`. Follow-up: `wporg-assets/README.md`, the script header comment and the `commands.json` note were edited; the release-pipeline diagram prose was synced.
- Visual-approval gate shape: record it as a catalogue note (Rec 4). Follow-up: applied to `composition-diagram.md`.

Decision 2, verbatim: "approve lessons and templates". New `wp-test-library-follows-core-pin` (platform, weight 2), sharpen `trace-docs-claims-per-execution-path` (3 to 4), sharpen `capture-evidence-verified-not-re-run-for-asset-gates` (2 to 3): all approved. Decision 3: template Recs 1 to 8 all approved.

Second gate (`human-decision-result-2.md`), maker's verbatim answer: "yes". Recorded interpretation, stated back to the maker: screenshot-4 retake approved, and the config-editor save defect to be fixed now, before Phase 5, as fractional Phase 4.5 (`pds-4.5-1` plus `pds-4.5-review`), with pds-5-1 depending on `pds-4.5-review`.

## Remediation applied

- **Readme (H1, M1):** `readme.txt:98` FAQ now names both cases (Google once a Maps key is saved; the embed provider through WordPress's own oEmbed service when an editor enters a URL). A new External services paragraph with two bullets covers what is sent and when (nothing until a URL is typed or pasted; opening a page with an embed sends nothing; successful answers cached a day). `readme.txt:59` now reads "Apart from the optional `page.php` edit above, the install never overwrites an existing file."
- **Config editor (M2):** `ComponentList` takes `itemKind: 'section' | 'field'`; `SectionsField` and `ChildrenField` pass `'field'` when `listsFieldTypes()` is true (new `FIELD_TYPES_LIST` in `sectionLists.ts`). `InsertionPoint` gains `label` and `insertAtLabel`, and `ComponentSelectorModal` gains `title`; defaults keep the page editor unchanged. New strings in `src/strings/editor.ts`. `block-padding.yaml` label is "Section Padding". `AdminPages.php`: the Migrations description is reworded and the section editor gains a Description textarea (`ConfigTransformer` already round-trips top-level `description`). The e2e string sweep found three `/add a section/i` hits, all on the page editor, so none was affected.
- **Docs-site:** `defining-sections/config-editor.mdx` now lists `description` and the post-type editor's actual fields; `getting-started/install.mdx:92-95` states the CLI is not part of the plugin ZIP (L3).
- **L1:** `Makefile` asserts `+ EXTRACTED_DIR=wordpress-develop-$TAG` in the install log before writing the marker. Negative proof with a planted stale tree, positive control on four recorded logs, and a real `make test-install SITE=free` reinstall.
- **L2:** `RestController.php` `section_handle` gets `validate_callback => rest_validate_request_arg`; `RestControllerTest` covers 65 (400) and 64 (201), and the 65-character test fails without the fix.
- **L4:** `tasks/pds-4-3a/manifest.yaml` and `handoffs/task-creation-result.md` written retroactively.
- **Alternative icons:** deleted from the working tree (the orchestrator stages the deletion).
- **Lessons:** one new (`wp-test-library-follows-core-pin`), two sharpened; `total_lessons` 92 to 93.
- **Templates:** eight recommendations applied across `evaluator/prompt.md`, `generator/{general,node-build-script,product-docs-content}.md`, `documentation/deviation.md`, `composition-diagram.md` and `.frameworks/praxis/routes/work-next/SKILL.md`.

### Maker approval of the changed artwork

`review-fix-result-1.md` carries a `## For the maker` block for the changed `screenshot-4.png`. The maker's answer, obtained after review-fix, is in `human-decision-result-2.md`: approved ("yes"). No `review-fix-capture-runbook.md` exists, because the browser was available. The re-capture is recorded in the review-fix result's capture log, whose before and after dumps were `diff`-identical (STATE-IDENTICAL). The new image is 1382 x 2000, sha256 `924bb6ac…`, showing the Description field, no Inactive Fields badge, "Section Padding", "Add a field" and the reworded Migrations line. I did not re-view the PNG in this step: the review-fix agent recorded viewing it against the caption, and the maker approved it afterwards.

## Deferrals

None from the findings. Observations needing no action are recorded in the review: the stale `VersionGateTest.php:6` docblock and the pro header "SEK tested up to 1.1.0" (leave for the next pro release), the prefix-less docs-site commit `b2f1d58`, the child-block-theme edge, manual setup ignoring `DISALLOW_FILE_MODS` (a `pds-5-2` triage candidate; the readme makes no claim about it), hard-coded English config-editor labels, and a stale manifest header schema summary.

## Follow-on tasks suggested

`pds-4.5-1` (fix) and `pds-4.5-review` were created by review-fix through the Task Creation Path, per the maker's second decision. The defect: when reconcile leaves a top-level `lostValues` entry, `HiddenInput` serialises `{ $sekWrapper, values, lostValues }`, but `ConfigFormHandler` passes it straight to `ConfigTransformer::editorToConfig()`, which has no unwrap and returns `['fields'=>[]]`. Label, handle and every field are dropped on save. The new Description field closes the starter case, but the valid `image:` key and any other unexpected key still hit it. `meta.phases` gains 4.5, `meta.total_tasks` is 35, and `pds-5-1` plus `pds-review-full` now depend on `pds-4.5-review`.

## Lessons applied

None cited as applied. The review-fix agent reports the new and sharpened lessons under "Remediation applied". It applied `string-rename-breaks-value-asserting-e2e-specs` as a pre-check for the M2 string sweep. The session index entry lists it.

## Validation

Review-fix, all from the repo root, all exit 0 unless stated: type-check, lint, Vitest 136 files with 2244/2244 (was 2237), `build:free` and `build:premium`, `make-pot` then `check-pot` (no `.pot` change), `make test` (free 805 tests, 4673 assertions, 1 skipped; premium 317 tests, 1659 assertions), Playwright `spot-check-free` 25 passed 2 skipped and `spot-check-premium` 33 passed (equal to pds-4-1), Plugin Check `plugin_readme` clean, Pass S exactly B004, B005, B044, `package:free`, `check:package` exit 1 on `placeholder-urls` only (`section-editor-kit.php:31`) and 0 with `--allow-placeholder-urls` (hit list `:31` only), `build:wporg-assets` twice with identical hashes, `check:wporg-assets`, and docs-site build 34 pages, test 101/101, type-check 0 errors, `check:field-reference` 43. The full closure set was re-run after the runtime-source changes.

## Assumption Log audit (spec-under-review: plugin-directory-submission, `spec.md` AVL)

Phase 4 validates no row, and review-fix did not touch `spec.md` (`git status` shows it unmodified), so no `git diff -- spec.md` hunk applies. Per-row disposition:

- A1: unchanged (`Confirmed (code-side); closed-with-deferral`).
- A2: unchanged (`Confirmed`, terminal).
- A3: unchanged (`Pending`; validating step is the wp.org human review, pds-6-3).
- A4: unchanged (`Confirmed`, terminal).
- A5: unchanged (`Pending`).
- A6: unchanged (`Pending`; pds-5-2 re-runs Plugin Check on the packaged artifact).
- A7: unchanged (`Pending`).

## Coordination notes

Sweep `rg -n 'COORDINATION-NOTE' progress/ spec.md` ran at the start. Phase-4 notes across every copy:

- `[pds-1-1 → pds-4-2]`: all five token copies already `(closed: pds-4-2)` (B043 gone in the reviewer's Pass S). The remaining hits are prose mentions in session-019/020/022. No flip due.
- `[pds-2.5-1 → pds-4-3]`: all three token copies already `(closed: pds-4-3)`; the reviewer confirmed the built page renders the image. No flip due.
- `[pds-4-3a → pds-4-3]`: `(closed: pds-4-3)` at session-021:79, screenshot-1 viewed. No flip due.
- `[pds-4-3 → pds-4-review]` (session-022:87), `[pds-4-2 → pds-4-review]` (session-020:67) and `[pds-4-2 → docs-site]` (session-020:65): flipped to `(closed: pds-4-review)` by review-fix, one copy each. Verified present.
- `[pds-4-1 → pds-4-review]` (session-019:50): this step flipped it in place to `(closed: pds-4-review)` with a resolution clause, and re-carries it below as `[pds-4-review → pds-review-full]`. No reopened closures: the reviewer found none unsupported.

Re-carried open notes follow, each as a line-start token. There are 16 in total: 11 earlier-phase re-carries, 2 from pds-4-2, and 3 new from this session.

COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-4-2 → pds-6-1] readme.txt — add the docs-site and marketing-site links once the production domains exist: Description gets a closing `= Documentation =` paragraph linking the docs home and the marketing site home (the plugin homepage); Installation "Install the demo sections" links `getting-started/demo-sections/`; Installation "Configure a theme by hand" links `getting-started/install/#plugin-only-path`, `reference/sek-yml/`, `getting-started/your-first-section/` and `defining-sections/render-sections-template-tag/`; the FAQ "Can my theme use Blade templates?" links `defining-sections/render-pipeline/#classic-php-vs-blade`; External services links `reference/field-types-catalogue/#map` (deferred: `check:package`'s `placeholder-urls` rule scans `readme.txt`, so no link can be added before the real domains exist; original token at session-020.md:61). Phase-4 review: still true, and the H1 embed paragraph added no link.
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-4-2 → pds-6-2] readme.txt Contributors — the wp.org account did not exist at pds-4-2, so Contributors: tomhopkins is unconfirmed; the runbook must confirm or correct it after account creation and before the ZIP upload (re-run package:free after any edit). Phase-4 review: the maker kept `tomhopkins` (original token at session-020.md:63).
COORDINATION-NOTE (closed: pds-5-2): [pds-3-1 → pds-5-2] build/section-editor-kit/vendor — the artifact ships upstream package files (opis 223 files, symfony 29) that may include markdown or LICENSE files; Plugin Check exempts `vendor/` from `hidden_files`, but the other file-type checks were not run against vendor (deferred: the Plugin Check run against the packaged artifact is pds-5-2's scope, not the packager's). (resolved: pds-5-2 Pass V and Pass K ran on the artifact, no File_Type_Check item on vendor files, P063 and P001 gone; pcp-report.md § 4)
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-3-2 → pds-6-1] check:package placeholder-urls must exit 0 after the domain swap (it currently fails only on SEK_DOCS_BASE_URL at section-editor-kit.php:31); drop --allow-placeholder-urls from pds-5-2's loop once green (deferred: the domains are bought and swapped by pds-6-1, per maker decision D1). Phase-4 review: still true, `check:package` exits 1 on `placeholder-urls` at `:31` only.
COORDINATION-NOTE (closed: pds-5-2): [pds-1-4 → pds-5-2 / A6] Plugin Check honours line-scoped `// phpcs:ignore <code> -- <reason>` annotations, including on ERROR-type findings (rename, NonEnqueuedScript, OutputNotEscaped, ExceptionNotEscaped). The dev-tree evidence for A6 exists; Phase 5 (pds-5-2) re-runs Plugin Check against the packaged artifact to confirm the same safety holds at distribution time. (resolved: pds-5-2 confirmed 58 of 58 phpcs:ignore annotations honoured on the packaged artifact, A6 Confirmed; pcp-report.md § 6)
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-2-2 → pds-6-4] starter-kit ZIP integrity: the regenerated starter-kit ZIP must carry `site/web/app/themes/starterkit/app/filters.php`'s new `sek/render_mode` opt-in; after the classic default flip, a Sage starterkit without it renders error divs (deferred: pds-6-4's unzip check covers it; original token at session-009.md:78).
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-2-2 → pds-6-2] prefix inventory: one new theme-facing global function, `sek_render_sections()` (`includes/helpers.php`), joins the theme-facing group; reviewer's prefix-rationale synthesis should cover it (deferred: pds-6-2 task scope; original token at session-009.md:80).
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-2-5 → pds-6-3] A3 guarded page.php edit — validated only in PHPUnit (pds-2-3, pds-2-5) and not offered on twentytwentyone, so no live-browser evidence exists; the spec.md A3 row stays Pending (deferred: its validating step is the wp.org human review, pds-6-3). Phase-4 review: the readme M1 fix now qualifies "never overwrites" for this optional edit.
COORDINATION-NOTE (closed: merged into the session-033 closure token): [ms-6-2, re-carried → plugin-directory-submission] starter-kit README wp.org URL swap, re-carried to Phase 6; stays open until the swap lands (inbound from the marketing-site spec; original token at session-007.md:84, mirrored at spec.md:171; live register copy in marketing-site session-028.md).
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-1-review → pds-6-2] the wp.org submission runbook must carry the reviewer-facing rationale for keeping the short `sek_` prefix, anchored in project-plan.md § pds-6-2 with the corrected inventory: theme-facing `sek()` / `sek_text()` / `sek_compose_shortcode_value()` (keep; renaming breaks every theme); free⇄PRO `sek_docs_url()` / `sek_extension_registry()` (coordinated rename possible but costly); internal `sek_bootstrap()` (cheap to rename). Owner: pds-6-2, consumed by pds-6-3 (original token at session-007.md:85).
COORDINATION-NOTE (closed: pds-5-2): [pds-3-review → pds-5-2] .context/praxis/config/commands.json check-package token — runs `npm run check:package` without the flag, which exits 1 by design until pds-6-1; pds-5-2 runs `npm run check:package -- --allow-placeholder-urls` and asserts the BYPASSED placeholder-urls hit list is exactly `section-editor-kit.php:31`, so a new placeholder cannot hide under the flag (deferred: Plugin Check on the artifact is pds-5-2's scope). (resolved: pds-5-2 BYPASSED hit list is exactly section-editor-kit.php:31 on every run; pcp-report.md § 2)
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-3-review → pds-6-1] package.json (repo root) — add a `release:free` script (`package:free` then `check:package`, no flag) once pds-6-1's domain swap makes the check green; until then the two steps stay separate and the Phase 6 runbook sequences them (deferred: wiring it earlier would make the packager's token exit 1 unless the flag were hard-coded; human sign-off point 3).
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-3-review → pds-6-2] release runbook — add a step to re-derive pro-minus-free identifiers by pds-1-2's method at each release where Pro gained features, and review new names into `TIER_A_IDENTIFIERS` in scripts/check-package.mjs; the check-time pro-minus-free is not mechanical (392 raw names, hand-filtered), so the 64-name snapshot ages (deferred: human sign-off point 4).
COORDINATION-NOTE (closed: pds-4.5-1): [pds-4-review → pds-4.5-1] config editor save data loss — `ConfigFormHandler` passes the `{ $sekWrapper, values, lostValues }` payload that `HiddenInput` emits (when reconcile leaves any top-level `lostValues`) straight to `ConfigTransformer::editorToConfig()`, which has no unwrap and returns `['fields'=>[]]`, dropping label, handle and every field; the new Description field closes the starter case only, so the valid `image:` key and any other unexpected top-level key still lose the whole config on save (deferred: the maker chose to fix it before Phase 5 as fractional Phase 4.5, task context `tasks/pds-4.5-1.md`; pds-4.5-1's documentation step closes this note). Resolution (pds-4.5-1, session-024): `ConfigTransformer::editorToConfig()` now unwraps the `$sekWrapper` payload once at the boundary and writes every `lostValues` key back verbatim, both transformer directions pass untransformed top-level keys through, and an Image field was added; live check STATE-IDENTICAL.
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-4-review → pds-review-full] relative `svgPath` — `tests/e2e/fixtures/sections/kitchen-sink-free.yaml:257` has `svgPath: icons/feature-icons.svg`, which `useSvgSprite` fetches as `/wp/wp-admin/icons/feature-icons.svg` (404; the sprite lives at `dist/icons/feature-icons.svg`); how a relative `svgPath` should resolve (theme URL, plugin `dist` URL or absolute-only) is a product decision outside this spec; the wp.org artifact is unaffected and the bundled starter uses no `svgPath`, but the starter-kit theme YAML is affected (deferred: re-carried from `[pds-4-1 → pds-4-review]`, session-019.md:50, per the phase review; the closure review decides whether it becomes a product task).
COORDINATION-NOTE (closed: pds-5-2): [pds-4-review → pds-5-2] WordPress currency — Phase 4 proceeds on 7.1.2, the latest stable at review time; pds-5-1 or pds-5-2 must re-check the latest release (for example `composer show -a roots/wordpress`, or Plugin Check's version-check API) before the Plugin Check run, because a 7.2 release brings the B043 `outdated_tested_upto_header` finding back and needs a `Tested up to:` bump and a test-library re-pin (deferred: a maker sign-off point, the release timing is unknowable now). (resolved: pds-5-2 currency check, latest offer 7.1.3 against readme Tested up to 7.1, same major.minor; pcp-report.md § 1, § 9)

Self-grep: `rg -c '^COORDINATION-NOTE \(open\):' progress/session-023.md` returns 16, matching the 13 re-carries plus 3 new notes. One note of the 3 (`[pds-4-review → pds-4.5-1]`) is owned by the next task and closes there.
