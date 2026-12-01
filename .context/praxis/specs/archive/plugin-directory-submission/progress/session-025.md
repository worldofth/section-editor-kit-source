# Session 025: pds-4.5-review (Phase 4.5 review, REQUEST_CHANGES remediated, field-level fix routed to pds-4.5-2)

## Summary

The Phase 4.5 review recommended APPROVE with four review-fix items (0 critical, 0 high, 1 medium, 3 low). The maker answered "code fix all", and chose M1 route (b): fix the field-level defect in code now, as a new task. The review-fix step fixed L1, L2 and L3 inline and created `pds-4.5-2` plus `pds-4.5-re-review` for M1, so the review task is marked passed. The phase is not clean yet: `current_phase` stays `4.5`, Phase 5 waits on the re-review, and a re-review is built in.

## Review findings

The review scope was `pds-4.5-1` (monorepo `302abf75`, docs-site `41e9cb4`) against the pre-phase commit `75b686c1`. The recommendation was APPROVE. Validation was green: free PHPUnit 817 tests / 4751 assertions / 1 skipped, premium 317 / 1659, `check-pot`, type-check, lint, Vitest 136 files / 2247 tests, both builds, Playwright `spot-check-free` 25 passed 2 skipped and `spot-check-premium` 33 passed (the mass-migration flake did not recur), `package:free` exit 0, `check:package` exit 1 with `placeholder-urls` at `section-editor-kit.php:31` only (bypass list `:31` only), and the four docs-site gates. The reviewer's real-save-path probe of 7 payload cells plus precedence cells found every case parse-equal with no leak, a 45-file corpus round trip gave equal=45 differ=0, and the reversion re-proof failed 11 of 12 new tests on the pre-fix transformer.

| ID | Severity | Finding | Disposition |
|---|---|---|---|
| M1 | Medium | Unknown keys inside a field config are still silently deleted on save: `buildFieldValues()` (`ConfigTransformer.php:956`) and `transformFieldEntryToConfig()` (`:327`) are whitelists at every depth. | Routed to new task `pds-4.5-2` (route (b)). |
| L1 | Low | `config-editor.mdx:46-49` said an orphaned top-level key is "written back unchanged", with unstated exceptions (empty list or map, keys named `content` or `_filePath`, field-level keys). | Fixed inline (docs-site). |
| L2 | Low | `ConfigTransformer.php:182-183` comment cited `image` as passthrough though it is a transformed scalar; the test at `ConfigTransformerTest.php:1783` was misnamed and its comment mentioned a missing label. | Fixed inline. |
| L3 | Low | `session-024.md:39` called the docs edit "uncommitted"; it is docs-site `41e9cb4`. | Fixed inline. |

## Human decisions

Decision 1 (code findings), the maker's words verbatim: "code fix all". Result: REQUEST_CHANGES, fix all of M1, L1, L2, L3. The orchestrator asked which route "fix all" meant for M1 and stated its reading as (b), invited the maker to say "(a)" otherwise, and the maker's next reply ("approve all") did not choose (a), so M1 = (b) stands.

Sign-off points. The orchestrator stated it would record both as accepted unless the maker said otherwise; the maker did not object.

- AVL: "No assumption validates in 4.5; no row flipped. Accept." Accepted.
- `image` field: "Added: a section-editor Image text field after Icon. The right call (schema-valid SectionConfig.image, used as the picker thumbnail; preservation without the field is still tested). Caveat: a plain text path field, not a media picker, the same as icon." Accepted, the field is kept.

Decision 2 (lessons), the maker's words verbatim: "approve all". The new lesson `lossless-transform-boundaries-pass-unknown-keys-through` (weight 2, architecture) is approved.

Decision 3 (template catalogue), the maker's words verbatim: "approve all". Recs 1, 2 and 3 are approved.

## Remediation applied

The review-fix step took a mixed path and committed nothing.

- **Code (no behaviour change):** the `ConfigTransformer.php:182-184` comment now names the post type's schema-valid `sections:` list; the test is renamed `test_configToEditor_passes_a_post_type_schema_key_through` with a matching inline comment (runs by name: OK, 1 test, 3 assertions).
- **Docs (docs-site):** `docs-site/src/content/docs/defining-sections/config-editor.mdx:49-53` now states that a key whose value is an empty list or map, and a key named `content` or `_filePath`, are not carried through the editor. The field-level sentence is left for `pds-4.5-2` to add, so the paragraph is true now and needs no rewrite later.
- **Progress:** `session-024.md:39` corrected (L3), and its note `[pds-4.5-1 → pds-4.5-review]` re-addressed in place to `[pds-4.5-1 → pds-4.5-2]`, still open.
- **M1 as tasks:** `tasks/pds-4.5-2.md` and `tasks/pds-4.5-2/` (standard pipeline, generator opus, evaluator sonnet, documentation sonnet; probe table per Rec 1; write back each content entry's `lostValues` recursively, never unconsumed form values), and `tasks/pds-4.5-re-review/` (review pipeline, mirrors this task). Wiring: `pds-4.5-2` depends on `pds-4.5-review`, `pds-4.5-re-review` on `pds-4.5-2`, and `pds-5-1` and `pds-review-full` also depend on `pds-4.5-re-review`. `total_tasks` went 35 to 37. The maker's decision allowed "a re-review or the existing phase gate"; a re-review was chosen so this task is not held open across an implementation task and the Phase 4.5 boundary cannot be crossed until `pds-4.5-2` passes and is reviewed.
- **Lesson:** `lessons/lossless-transform-boundaries-pass-unknown-keys-through.md` written, `lessons/index.yaml` entry appended, `total_lessons` 93 to 94. No weight changes.
- **Templates:** `review/review-fix.md` (Rec 1, data-loss task contexts probe both transform directions and every payload shape), `evaluator/prompt.md` (Rec 2, fully qualified PHP class for `wp eval` probes and the `eval-file` scope note), `review/phase-review.md` (Rec 3, superseded re-carry copies dispositioned once), and `composition-diagram.md` (three "as of the pds-4.5-review update" notes).
- **Downstream prompt:** this task's `documentation/prompt.md` now says `current_phase` stays `4.5` and to expect `pds-4.5-2`.

## Deferrals

None beyond M1's routing to `pds-4.5-2`. The review-fix gave `pds-4.5-2` the maker's required outcome: field-level unknown keys survive verbatim at every nesting depth in both editors and payload shapes.

## Follow-on tasks suggested

`pds-4.5-2` (the M1 fix, next task) and `pds-4.5-re-review` (re-review, after `pds-4.5-2`). Phase 5 starts only after the re-review passes.

## Lessons applied

None cited as influencing the remediation approach. The new lesson `lossless-transform-boundaries-pass-unknown-keys-through` was created and its guidance is built into the `pds-4.5-2` task context.

## Validation

All review-fix gates exit 0 from the repo root, run one at a time: `make isAccessible` both sites, `make test` (free 817 tests / 4751 assertions / 1 skipped, premium 317 / 1659, unchanged because the rename keeps the count), `make check-pot`, `npm run type-check`, `npm run lint`, `npm run test -- --run` (136 files, 2247 tests), `build:free`, `build:premium`, Playwright `spot-check-free` (25 passed, 2 skipped) then `spot-check-premium` (33 passed), `package:free` (410 files, 473 zip entries), `check:package` exit 1 with `placeholder-urls` at `:31` only (expected) and exit 0 with `--allow-placeholder-urls` (bypass list `:31` only), docs-site `npm test` 101/101, type-check 0 errors, `check:field-reference` 43 up to date, build 34 pages. `git status -- site/web/app/themes/` is empty.

## Assumption Log audit

Spec under audit: `plugin-directory-submission` (its own AVL in `spec.md`). No assumption validates in sub-phase 4.5; every row is unchanged. Per-row disposition: A1 to A7 left as-is (A3 stays Pending, owned by the wp.org human review in pds-6-3; A6's Phase 5 re-run is carried by the open `[pds-1-4 → pds-5-2 / A6]` note). The maker's AVL sign-off asked for no change.

## Coordination notes

Sweep `rg -n 'COORDINATION-NOTE' progress/ spec.md` ran at the start. Dispositions as found:

- `[pds-4-review → pds-4.5-1]`: one token copy, `session-023.md:107`, already `(closed: pds-4.5-1)`; confirmed. The other hits (`session-024.md`) are prose mentions, and there is no `(open)` copy in `progress/` or `spec.md`.
- `[pds-4.5-1 → pds-4.5-2]` (`session-024.md:53`): the review-fix re-addressed it from `pds-4.5-review`, still `(open)`. Owner `pds-4.5-2` has not run, and its documentation step closes it. Re-carried below.
- No note closed in this step and none flipped by the review itself. `(closed: …)` copies from earlier sessions are untouched.
- `[ms-6-2, re-carried → plugin-directory-submission]` stands at `spec.md:171` and `session-023.md:102`; re-carried once below.
- The 15 earlier-phase open notes from `session-023.md` are re-carried below (one copy each, text verbatim), and `[pds-4-review → pds-4.5-1]` is not re-carried because it is closed.

Re-carried open notes follow, each as a line-start token. There are 16 in total: 15 earlier re-carries plus the re-addressed `[pds-4.5-1 → pds-4.5-2]`. No new note was created by the review, the human decisions or the review-fix.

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
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-4-review → pds-review-full] relative `svgPath` — `tests/e2e/fixtures/sections/kitchen-sink-free.yaml:257` has `svgPath: icons/feature-icons.svg`, which `useSvgSprite` fetches as `/wp/wp-admin/icons/feature-icons.svg` (404; the sprite lives at `dist/icons/feature-icons.svg`); how a relative `svgPath` should resolve (theme URL, plugin `dist` URL or absolute-only) is a product decision outside this spec; the wp.org artifact is unaffected and the bundled starter uses no `svgPath`, but the starter-kit theme YAML is affected (deferred: re-carried from `[pds-4-1 → pds-4-review]`, session-019.md:50, per the phase review; the closure review decides whether it becomes a product task).
COORDINATION-NOTE (closed: pds-5-2): [pds-4-review → pds-5-2] WordPress currency — Phase 4 proceeds on 7.1.2, the latest stable at review time; pds-5-1 or pds-5-2 must re-check the latest release (for example `composer show -a roots/wordpress`, or Plugin Check's version-check API) before the Plugin Check run, because a 7.2 release brings the B043 `outdated_tested_upto_header` finding back and needs a `Tested up to:` bump and a test-library re-pin (deferred: a maker sign-off point, the release timing is unknowable now). (resolved: pds-5-2 currency check, latest offer 7.1.3 against readme Tested up to 7.1, same major.minor; pcp-report.md § 1, § 9)
COORDINATION-NOTE (closed: pds-4.5-2): [pds-4.5-1 → pds-4.5-2] field-level unknown keys — `ConfigTransformer::buildFieldValues()` and `transformFieldEntryToConfig()` are whitelists, so a field config such as `{label, handle, type, x_note: field-level}` loses `x_note` on a `configToEditor()` to `editorToConfig()` round trip; the sibling of the top-level defect, not fixed here because this task was scoped to top-level keys (deferred: the review decides whether it needs a task; the generator's probe is in generator-result-1.md). Re-addressed by the pds-4.5-review review-fix from `pds-4.5-review` to `pds-4.5-2`: the review raised it as finding M1, and the maker chose route (b), fix it in code now as task pds-4.5-2 (task context `tasks/pds-4.5-2.md`); pds-4.5-2's documentation step closes this note. Resolved by pds-4.5-2: field-level unknown keys are now preserved at every nesting depth (field-entry lostValues written back verbatim, load-side delivery in each entry's lostValues, exact round-trip tests, 45-file corpus, live save STATE-IDENTICAL); closed by pds-4.5-2's documentation step (session-026.md).

Self-grep: `rg -c '^COORDINATION-NOTE \(open\):' progress/session-025.md` returns 16, matching the 16 re-carried notes (15 earlier plus the re-addressed `[pds-4.5-1 → pds-4.5-2]`). Owners are all not-yet-run tasks (`pds-4.5-2`, `pds-5-2`, `pds-6-1` to `pds-6-4`) or the closure task `pds-review-full`; the `[ms-6-2]` note awaits the Phase 6 URL swap.
