# Session 032: pds-5-review (Phase 5 review: Plugin Check gate)

## Summary

The Phase 5 review recommended APPROVE with zero Critical, High and Medium findings and four Lows (L1 to L4), all documentation or bookkeeping drift. The maker chose REQUEST_CHANGES "fix all" on Decision 1, so review-fix landed all four Lows inline together with the approved lesson and template changes, and the maker confirmed all seven sign-off points with no-change answers. The phase is clean: the gate is green on an independent re-run, no plugin runtime source changed in the fix, and Phase 6 may start.

## Review findings

| Id | Severity | Finding | Disposition |
|---|---|---|---|
| L1 | Low | `Makefile:196` help text promised an exit 0/1/2 contract that `make` cannot deliver (make returns 0 or 2); pds-5-1 D1 claimed the limit was documented there | Fixed (comment only): help text now says make returns 0 or 2 and points at `bash scripts/plugin-check.sh` for the 1-versus-2 split |
| L2 | Low | `commands.json` `notes.package-free` omitted the generated production-only `composer.json` | Fixed: one sentence added, each clause verified against `scripts/package-free.mjs`; closed the packaging-contract note |
| L3 | Low | `release-pipeline.md` said 23 smoke assertions (it is 22 plus `SMOKE DONE`) and kept a stale future-tense "Dashed means planned" key point | Fixed: count, key point and the intro's tense; mermaid parse re-run, exit 0, one chart |
| L4 | Low | pds-5-2 deviation D1 had `pre_approved: true` with `budget_counted: true`, violating `deviation.md:292` | Fixed: `budget_counted: false`, `current_count` 7 to 6, same change in session-031 |

The reviewer's independent re-run agreed with `pcp-report.md` on every count: `make plugin-check` exit 0 three times, Pass A and A-repo 0 items, gate 0/0/0, third-party 490/490, `production 0`, activation clean, 22 smoke assertions plus DONE, teardown verified from outside after every run. Planted controls proved every gated partition (`chmod` reaches only Pass K-repo), and a strip control reproduced 82 items with 58 of 58 governed lines matched. All 12 sampled annotation reasons were true, `PostMeta.php:65` included. Every regression gate was green (free 849 tests, premium 317, Vitest 2272, Playwright 25+2 skipped and 33).

## Human decisions

Verbatim: "code fix all" and "lessons and templates approve".

**Decision 1 (code findings): REQUEST_CHANGES, fix all (L1 to L4).** No task and no fractional phase was created, so no 5.5 phase exists.

**Decision 2 (lessons): approve all.** New lesson `scanner-default-ignores-hide-first-party-code`; sharpen `verify-framework-specifics-against-installed-source` and `enumerate-then-reconcile-for-completeness-contracts`; rewrite the `docker-exec-container-name-hardcoding-coupling` summary into positive form.

**Decision 3 (template catalogue): approve all five.** Loop rules (a) to (e) in `evaluator-first-pipeline.yaml`; Task 0 and "enumerate from what ships" in `generator/general.md`; three zsh-hazard bullets; annotation items (e) and (f) in `php-evaluator.md`; the `pre_approved` implies `budget_counted: false` invariant in `deviation.md`.

### Sign-off points (maker's answers, verbatim)

The maker's first reply did not address the seven sign-off points, so the orchestrator confirmed them in a follow-up turn. The maker answered "1. confirm 2. accept 3. sure 4. keep 5. accept 6. proceed 7. confirm".

1. **`composer.json` in the artifact** ("confirm"): Option 2 stands, the generated production-only manifest with `sek-core` kept in `require`. No change. Follow-up: none (the reviewer suggested one sentence about the non-Packagist `section-editor-kit/sek-core` in the pds-6-2 runbook's reviewer notes; this is an observation for the pds-6-2 author, not a task).
2. **AC 6 reading** ("accept"): AC 6's "resolved" is satisfied by the default wp.org view (Pass A: 0 items) plus the written reasons for P002 to P063. Follow-up: the `[pds-5-2 → pds-5-review]` AC 6 note is flipped to `(closed: pds-5-review)` at `session-031.md:116` (see Coordination notes). Appendix A (b) of the review, which held the second AC 6 clause "MET only provisionally", is now settled as MET under this reading.
3. **Full-spec review timing** ("sure"): see the dedicated heading below.
4. **Third-party vendor findings** ("keep"): the packages stay (composer 24, opis/json-schema 149, opis/string 91, opis/uri 2, symfony/deprecation-contracts 6, symfony/polyfill-ctype 4, symfony/yaml 210, `autoload.php` 4). The report's account stands for the human review. Follow-up: none.
5. **A7 deferral wording** ("accept"): `Confirmed (code-side); closed-with-deferral (human review → Phase 6)` stands as written, carried by `[pds-5-2 → pds-6-3]`. Follow-up: none.
6. **WordPress currency** ("proceed"): proceed on the current pin; 7.1.3 is a patch release of the 7.1 `Tested up to`. Follow-up: none now; the re-check before upload stays a `pcp-report.md` § 9 item for the pds-6-2 runbook, and no 5.5 patch bump was requested.
7. **Readiness for Phase 6** ("confirm"): Phase 6 may start. Follow-up: none. The reviewer's caveat stands: `next_task: pds-6-2` only postpones pds-6-1 by one task, because work-next has no blocked state. The pds-6-1 task carries its own domains-bought block.

### Maker's answer for whoever authors `pds-review-full`

The maker's answer to the full-spec timing question is "sure", confirming the reviewer's read: **keep the full-spec review last**, so `pds-review-full` waits for every phase review including `pds-6-review`. This is record-only. No dependency was changed here or in review-fix. Observation for that author: `pds-review-full`'s `dependencies` in `tasks/index.yaml` (line 835) do not list `pds-2.5-review`. That predates Phase 5, and the list will not list any `pds-5.5-review` either, since no 5.5 phase exists. The reviewer also noted that the "after the runbook" alternative from the plan's Phase 6 Gotchas would need a restructured full-spec task, not a dependency edit, and that an early run would meet A3 and A5 still `Pending`.

## Remediation applied

Behaviour change: none. Plugin runtime source, `scripts/*.mjs` and the harness did not change, and the packaged artifact is byte-identical to the reviewed one (ZIP sha256 `ae9b91ab…ef71`).

- **Code and config:** `Makefile` (L1 comment), `.context/praxis/config/commands.json` (L2 note), `.context/praxis/diagrams/architecture/release-pipeline.md` (L3).
- **Bookkeeping:** `tasks/index.yaml` pds-5-2 D1 flag, `current_count` 7 to 6, plus a recount that found 14 `pre_approved: true` entries against `sanctioned_count: 13` (pds-2-2 holds four, the comment said three; the same 14 sit in HEAD), so `sanctioned_count` is now 14. This goes slightly past L4's letter; to undo it, restore 13 and the old comment. `session-031.md` line 46 states the reconciled flag and both numbers.
- **Lessons:** one new (`scanner-default-ignores-hide-first-party-code`, platform, weight 2), two sharpened, one summary rewritten; `total_lessons` 94 to 95 and the index checks out (95 entries, unique ids, every file exists).
- **Templates:** five approved recommendations across `base/evaluator-first-pipeline.yaml`, `generator/general.md` (Recs 2 and 3), `evaluator/php-evaluator.md` and `documentation/deviation.md`, plus a `composition-diagram.md` sync.
- **Observation (not in approved scope):** `templates/evaluator/php-evaluator.md` still hardcodes `docker exec sek_premium_php_cli` in about ten examples (`:55`, `:111-168`), the pattern Rec 3 removed from `general.md`. A candidate for a later review's template recommendation.

## Deferrals

None from review-fix. The sign-off answers created no follow-up. A7's human-review dimension and the AC-6-adjacent third-party review stay with pds-6-3 through the existing notes, and `tasks_with_deviations` was left unchanged by review-fix (it still lists pds-5-2 and omits pds-2-4 and pds-4-3a, which hold only pre-approved deviations; the spec's list already includes pds-1-4 on the same basis).

## Follow-on tasks suggested

None. A re-review is not recommended: the four fixes are a comment, a note, a diagram and bookkeeping, every gate is green, and the artifact is unchanged.

## Lessons applied

None cited by review-fix as influencing its approach. The review itself confirmed that the prescribed lessons for pds-5-1 (`docker-exec-container-name-hardcoding-coupling`) and pds-5-2 (`out-of-scope-validation`, `flip-avl-row-at-validating-phase-not-closure`) were applied and effective.

## Validation

Review-fix gates: `make up` and `make isAccessible` both sites exit 0; `make test` free 849 tests, 8242 assertions, 1 skipped, premium 317 tests, 1659 assertions; `make check-pot` up to date; `npm run package:free` exit 0 with 411 files and the unchanged ZIP hash; `check:package -- --allow-placeholder-urls` exit 0 with the BYPASSED list exactly `section-editor-kit.php:31`; `make plugin-check` exit 0 (Pass A 0, V 559, K 3, gate 0/0/0, third-party 490); teardown clean from outside; mermaid parse exit 0. Type-check, lint, Vitest, builds and Playwright were not re-run in review-fix because nothing they cover changed; the review's own runs of all of them were green (type-check, lint, 137 files and 2272 tests, both builds, Playwright 25+2 skipped and 33).

## Assumption Validation Log audit

The audit is of this spec's own AVL (`plugin-directory-submission/spec.md`). `git diff -- .context/praxis/specs/plugin-directory-submission/spec.md` is empty: neither review-fix nor this step edited `spec.md`, so there is no hunk to quote. Per-row disposition:

- **A1:** unchanged (`Confirmed (code-side); closed-with-deferral (human review → Phase 6)`, as Phase 2 left it).
- **A2:** unchanged (`Confirmed`).
- **A3:** unchanged, `Pending`, validating step pds-6-3, Phase 2 evidence PHPUnit-only, as Phase 2 left it.
- **A4:** unchanged (`Confirmed`).
- **A5:** `Pending`, explicitly deferred to pds-6-1 (blocked until the domains are bought and live, D1), no evidence in Phase 5.
- **A6:** `Confirmed`, terminal, as pds-5-2 left it. The reviewer reproduced its control independently.
- **A7:** `Confirmed (code-side); closed-with-deferral (human review → Phase 6)`, as pds-5-2 left it; the maker accepted the wording.

## Diagram evaluation

`release-pipeline.md` was changed by review-fix (L3: node count, key point, `tasks` frontmatter, changelog entry; `updated` stays 2026-10-07). The harness stages and the packaging pipeline did not change in review-fix (the L2 edit documents an existing pds-5-2 behaviour, the generated `composer.json`, which the diagram already shows). Decision: no further diagram update, so I made no edit to the diagram.

## Coordination notes

Sweep: `rg -n 'COORDINATION-NOTE' progress/ spec.md`, with the Phase-5 tags re-searched by `rg -n -F` over `progress/`.

**Phase-5 notes, state across every copy (found closed, no stale `(open)` copy):**

- `[pds-3-1 → pds-5-2]`: closed in every copy (seven files carry the tag; the only lines matching "open" are prose and self-grep lines in session-018, not notes). No flip needed.
- `[pds-1-4 → pds-5-2 / A6]`: closed in every copy (ten files; the only "open" match is a disposition line in session-025, not a note). No flip needed.
- `[pds-3-review → pds-5-2]`: closed in every copy (six files; only a session-018 self-grep line matches "open"). No flip needed.
- `[pds-4-review → pds-5-2]`: closed in every copy (five files; no "open" match at all). No flip needed.
- The review found every closure supported by fresh evidence, so no note was reopened.

**Notes addressed to this review:**

- `[pds-5-2 → pds-5-review]` AC 6 reading: flipped in place at `session-031.md:116` from `(open)` to `(closed: pds-5-review)`, with a resolution clause appended, on the maker's acceptance (sign-off 2).
- `[pds-5-2 → pds-5-review]` packaging-contract change: already `(closed: pds-5-review)` at `session-031.md:117`, flipped by review-fix when it landed L2. Not re-carried.

**New notes:** none. The review, the human decisions and review-fix created no new note. `[pds-5-2 → pds-6-3]` was present (`session-031.md:113`), so no gap needed filling. Two `[pds-5-2 → pds-review-full]` notes exist from pds-5-2 and are re-carried below.

Still-open notes, re-carried (Phase 6 and inbound first, then `pds-review-full`). The older copies in sessions 029 and 031 are superseded by these; this session is the live ledger.

COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-4-2 → pds-6-1] readme.txt — add the docs-site and marketing-site links once the production domains exist: Description gets a closing `= Documentation =` paragraph linking the docs home and the marketing site home (the plugin homepage); Installation "Install the demo sections" links `getting-started/demo-sections/`; Installation "Configure a theme by hand" links `getting-started/install/#plugin-only-path`, `reference/sek-yml/`, `getting-started/your-first-section/` and `defining-sections/render-sections-template-tag/`; the FAQ "Can my theme use Blade templates?" links `defining-sections/render-pipeline/#classic-php-vs-blade`; External services links `reference/field-types-catalogue/#map` (deferred: `check:package`'s `placeholder-urls` rule scans `readme.txt`, so no link can be added before the real domains exist; original token at session-020.md:61). Phase-4 review: still true, and the H1 embed paragraph added no link.
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-4-2 → pds-6-2] readme.txt Contributors — the wp.org account did not exist at pds-4-2, so Contributors: tomhopkins is unconfirmed; the runbook must confirm or correct it after account creation and before the ZIP upload (re-run package:free after any edit). Phase-4 review: the maker kept `tomhopkins` (original token at session-020.md:63).
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-3-2 → pds-6-1] check:package placeholder-urls must exit 0 after the domain swap (it currently fails only on SEK_DOCS_BASE_URL at section-editor-kit.php:31); drop --allow-placeholder-urls from pds-5-2's loop once green (deferred: the domains are bought and swapped by pds-6-1, per maker decision D1). Phase-4 review: still true, `check:package` exits 1 on `placeholder-urls` at `:31` only.
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-2-2 → pds-6-4] starter-kit ZIP integrity: the regenerated starter-kit ZIP must carry `site/web/app/themes/starterkit/app/filters.php`'s new `sek/render_mode` opt-in; after the classic default flip, a Sage starterkit without it renders error divs (deferred: pds-6-4's unzip check covers it; original token at session-009.md:78).
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-2-2 → pds-6-2] prefix inventory: one new theme-facing global function, `sek_render_sections()` (`includes/helpers.php`), joins the theme-facing group; reviewer's prefix-rationale synthesis should cover it (deferred: pds-6-2 task scope; original token at session-009.md:80).
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-2-5 → pds-6-3] A3 guarded page.php edit — validated only in PHPUnit (pds-2-3, pds-2-5) and not offered on twentytwentyone, so no live-browser evidence exists; the spec.md A3 row stays Pending (deferred: its validating step is the wp.org human review, pds-6-3). Phase-4 review: the readme M1 fix now qualifies "never overwrites" for this optional edit.
COORDINATION-NOTE (closed: merged into the session-033 closure token): [ms-6-2, re-carried → plugin-directory-submission] starter-kit README wp.org URL swap, re-carried to Phase 6; stays open until the swap lands (inbound from the marketing-site spec; original token at session-007.md:84, mirrored at spec.md:171; live register copy in marketing-site session-028.md).
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-1-review → pds-6-2] the wp.org submission runbook must carry the reviewer-facing rationale for keeping the short `sek_` prefix, anchored in project-plan.md § pds-6-2 with the corrected inventory: theme-facing `sek()` / `sek_text()` / `sek_compose_shortcode_value()` (keep; renaming breaks every theme); free⇄PRO `sek_docs_url()` / `sek_extension_registry()` (coordinated rename possible but costly); internal `sek_bootstrap()` (cheap to rename). Owner: pds-6-2, consumed by pds-6-3 (original token at session-007.md:85).
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-3-review → pds-6-1] package.json (repo root) — add a `release:free` script (`package:free` then `check:package`, no flag) once pds-6-1's domain swap makes the check green; until then the two steps stay separate and the Phase 6 runbook sequences them (deferred: wiring it earlier would make the packager's token exit 1 unless the flag were hard-coded; human sign-off point 3).
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-3-review → pds-6-2] release runbook — add a step to re-derive pro-minus-free identifiers by pds-1-2's method at each release where Pro gained features, and review new names into `TIER_A_IDENTIFIERS` in scripts/check-package.mjs; the check-time pro-minus-free is not mechanical (392 raw names, hand-filtered), so the 64-name snapshot ages (deferred: human sign-off point 4).
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-5-2 → pds-6-3] A7 human-review dimension — the artifact ships un-minified dist/ JavaScript (main bundle 20,524 lines, about 35 characters per line, `minify: false`) and no source maps; whether the wp.org reviewer accepts that as guideline #4's human-readable code is confirmed only at the human review (deferred: the review happens at submission, pds-6-3).
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-4.5-2 → pds-review-full] field-level sub-object keys — unknown keys inside a field's `options` map, a `validation` rule, `showWhen` and `adornment` are still dropped on save (probes in `handoffs/probe-after.txt` § SUB); stated in `config-editor.mdx` (deferred: keeping them needs a merge into an already-transformed sub-object, a second mechanism outside this task's design; the closure review decides whether it needs a task).
COORDINATION-NOTE (closed: pds-review-full): [pds-4.5-2 → pds-review-full] field-level keys named like an editor form handle or containing a dot — a field-level key in `FIELD_FORM_HANDLES` (for example `min`, `placeholder` or `options` on a type that does not use them) or containing a dot is not kept on save; stated in `config-editor.mdx` (deferred: the editor treats those names as its own form inputs or reconcile markers, so a provenance marker would be needed to tell them apart, which was judged out of this task's scope; the closure review decides).
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-4-review → pds-review-full] relative `svgPath` — `tests/e2e/fixtures/sections/kitchen-sink-free.yaml:257` has `svgPath: icons/feature-icons.svg`, which `useSvgSprite` fetches as `/wp/wp-admin/icons/feature-icons.svg` (404; the sprite lives at `dist/icons/feature-icons.svg`); how a relative `svgPath` should resolve (theme URL, plugin `dist` URL or absolute-only) is a product decision outside this spec; the wp.org artifact is unaffected and the bundled starter uses no `svgPath`, but the starter-kit theme YAML is affected (deferred: re-carried from `[pds-4-1 → pds-4-review]`, session-019.md:50, per the phase review; the closure review decides whether it becomes a product task).
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-4.5-3 → pds-review-full] children form Multiple switch — the children field's editor form shows the Multiple switch off for a field stored with `multiple: true` (seen live on both Kids and Related in `handoffs/live-config-editor-loaded.png`); display only: the save still writes `multiple: true` because the author never changes the switch, and the live read-back was parse-equal (pre-existing; deferred: a display defect in the children form, outside this task's scope; the closure review decides whether it needs a task).
COORDINATION-NOTE (closed: pds-review-full): [pds-4.5-3 → pds-review-full] content-editor behaviour change — the content editor reconciles with `preserveLostValues` true, so a children item whose section type was removed from the config is now kept as a lost-value stub rather than silently deleted on the next post save, matching how a `sections` field already treats a lost section (locked by the Vitest case "content editing: a children item of a known section is reconciled as before; one whose section was removed is now kept as a stub only when lost values are kept"; the evaluator accepted it and recommended listing it for the closure review; deferred: a consequence of the shared reconcile, intended and tested, but a user-visible change outside the config-editor scope for the closure review to weigh; the maker accepted the change at pds-4.5-re-review-2 (sign-off point 5, no follow-up requested), so the closure review only confirms and closes it).
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-5-2 → pds-review-full] hard-coded English labels — the config editor's field labels and descriptions in includes/AdminPages.php:474-542 (renderEditorPage(), post-type and section editor configs) are bare literals, not __()/Strings; Plugin Check does not flag them and wp.org does not require it (deferred: an i18n completeness decision, not a submission blocker).
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-5-2 → pds-review-full] file-mod permission is inconsistent across theme writes — the starter install (StarterInstaller::blockers(), context sek_starter_install) and, since pds-5-2, the manual setup form (AdminPages, context sek_create_config) refuse when wp_is_file_mod_allowed() is false, but ConfigFileManager's writeFile/deleteFile/duplicateFile/renameFile (the config editor) and StarterInstaller::uninstall() still write or delete theme files (deferred: outside pds-5-2's decided scope; a product decision whether DISALLOW_FILE_MODS should also lock the config editor and the removal).

Self-grep: `rg -c '^COORDINATION-NOTE \(open\):' progress/session-032.md` returns 18, matching the 18 re-carried notes: 15 earlier-phase and ownerless-until-Phase-6 notes (10 Phase 6 plus the inbound `ms-6-2` note, and 5 for `pds-review-full`) plus the 3 emitted by pds-5-2 (`[pds-5-2 → pds-6-3]` and two `[pds-5-2 → pds-review-full]`). Every owner is a not-yet-run task or `pds-review-full`. No new note, one flip (AC 6), one prior closure confirmed (packaging contract).
