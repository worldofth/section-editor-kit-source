# Session 029: pds-4.5-re-review-2 (Phase 4.5 second re-review: form-less field types and handle-reference children kept on save)

## Summary

The second Phase 4.5 re-review returned a recommendation of APPROVE with zero Critical, zero High, zero Medium and one Low finding (L1, a docs gap). Every prior finding (pds-4.5-re-review M1, L1, L2 and the two re-addressed notes) is RESOLVED. The maker chose "code fix all" and approved the lesson and template edits, so the review-fix step fixed L1 inline and applied one lesson sharpening and three template recommendations. All five sign-off points were accepted. The review task passes on remediation, Phase 4.5 is clean, `current_phase` advances to `5` and `next_task` becomes `pds-5-1`. Phase 5 is not started here.

## Review findings

The reviewer probed with new seeds through the real client (via `jiti`) and the real `handleSubmission()` to `readFile()`: 8 entry classes x 5 depths (depth 3 is new) x 3 shapes x 2 editors, 240 of 240 parse-equal on the free site and 240 of 240 on the premium site, with no leaks. The cause 3 nested drop was reproduced with the pre-fix client and is fixed down to depth 3. A PHP reversion on a scratch copy fails all 10 new cases. The mirror trait equals the client on independent seeds, and the 45-file corpus round-trips 45 of 45 unmounted and 45 of 45 mounted. The out-of-pipeline sweep was empty in both repos. Gates were all green (`make test` free 844 tests and premium 317, check-pot, type-check, lint, Vitest 2260, both builds, Playwright free 25 passed 2 skipped then premium 33 passed, `package:free`, `check:package` exit 1 on `placeholder-urls` at `section-editor-kit.php:31` only, exit 0 with `--allow-placeholder-urls`, docs-site 101 tests, 0 errors, 43 fragments, 34 pages).

| Id | Severity | Finding | Disposition |
|---|---|---|---|
| L1 | Low | `config-editor.mdx:69-75` does not say that a form-less field's card has no inputs and no Inactive Fields panel, so its label, handle and unknown keys are kept on save but shown nowhere; the paragraph at `:54-58` promises an Inactive Fields panel for field-level keys. | Fixed inline (docs-site). |

Previous findings: M1 RESOLVED at both boundaries (PHP stub rule in `transformFieldEntryToConfig()` at `ConfigTransformer.php:413-414`, with the dead flat fallback removed; client `reconcileFields()` children branch keeps handle references in place and unmatched items as shared `lostSectionStub()` stubs, `sectionsDataLayer.ts:308` and `:317`). L1 RESOLVED (docs-site `3b88bd5`). L2 RESOLVED (`session-026.md:38` names `07527e1`, `:34` explains the byte-identical PNGs). Coordination notes 3 and 4 RESOLVED at all four copies.

**Record correction (from the review handoff).** The pds-4.5-re-review M1 top-level "silent corruption" was in fact a blocked save in the real UI, because `SaveValidator` rejected a config holding a top-level form-less field; the direct-to-handler probe skipped that guard. The nested and handle-reference cases were silent deletions, as stated. The correction changes no outcome.

## Human decisions

Verbatim: "code fix all" and "lessons and templates approve".

**Decision 1 (code findings): REQUEST_CHANGES, fix all (L1).** No new task was needed.

**Sign-off points** (the orchestrator stated it would record all five as accepted unless the maker said otherwise; the maker did not object):

1. **AVL:** accepted. No assumption validates in sub-phase 4.5, and `spec.md` is unchanged in the reviewed range. No row is flipped (disposition below).
2. **What the author sees for form-less fields and handle references:** accepted as is. A form-less field shows as a red, collapsed "Unknown section type: <type>" card with no body, inputs, Inactive Fields panel or remove action; a handle reference shows as a muted, read-only "Referenced section: <handle>" card; both are saved unchanged at every depth. No follow-up requested.
3. **pds-4.5-3 D1** (`SaveValidator.tsx`): maker agreement recorded. `pre_approved: true` and `budget_counted: false` stay.
4. **pds-4.5-3 D2** (`ComponentCard.tsx` and `strings/editor.ts` display guard): confirmed as maker-approved. `pre_approved: false` and `budget_counted: true` stay.
5. **Content-editor behaviour change** (a removed-type children item is kept as a stub on save, not deleted, with no remove action): accepted; no follow-up requested.

**Decision 2 (lessons): approve.** Sharpen `lossless-transform-boundaries-pass-unknown-keys-through` (the save path starts at the client's pre-submit guards); weight stays 3.

**Decision 3 (template catalogue): approve Recs 1, 2 and 3.**

## Remediation applied

Behaviour change: none. No plugin or client source changed; L1 is a docs sentence.

- **Docs (nested repo, committed by the orchestrator as `[pds-4.5-re-review-2]: docs - <subject>`):** `docs-site/src/content/docs/defining-sections/config-editor.mdx:69-78` (L1). The Unknown section type card is described as naming only the field type, with no inputs and no Inactive Fields panel, so the field's label, handle and any other keys are not shown in the editor but saving keeps them. This squares it with the Inactive Fields promise at `:54-58`.
- **Lessons:** `lossless-transform-boundaries-pass-unknown-keys-through` gains a "When it applies" bullet (for a client-mounted editor, the save path starts at the client's submit handler; exercise pre-submit validators such as `src/components/SaveValidator.tsx`, or run a live save asserting `notice=saved` or the file mtime before the read-back) and the pds-4.5-3 D1 origin layer. Weight stays 3; `total_lessons` stays 94.
- **Templates:** Rec 1 in `templates/review/review-fix.md` (Data-loss tasks: name the client pre-submit guards and require a live save that asserts its success signal); Rec 2 in `templates/generator/general.md` (a new "Assert the save's success signal before the read-back" paragraph); Rec 3 in `templates/documentation/standard.md` and `templates/review/phase-review.md` (the `echo '--- <name>'` separator rule, no `=====`); four catalogue notes in `templates/composition-diagram.md`.
- **Documentation step (this session):** pds-4.5-3's D1 rationale and D2 notes in `tasks/index.yaml` record the maker's decisions, with no flag or counter changed; status and top-level fields updated.

## Deferrals

None. L1 is fixed and nothing is deferred. The sub-object and form-handle-named-key limitations, the svgPath question and the content-editor and Multiple-switch notes stay carried to `pds-review-full` below.

## Follow-on tasks suggested

None. No re-review is needed: the review recommended APPROVE whether or not L1 was fixed, and the fix is one docs sentence that does not touch the save path.

## Lessons applied

`lossless-transform-boundaries-pass-unknown-keys-through` (sharpened by the review-fix). `lessons_applied` in the index lists it.

## Validation

Review-fix gates, all exit 0, run one at a time: `make isAccessible` free and premium; `make test` (free 844 tests, 8191 assertions, 1 skipped; premium 317 tests, 1659 assertions); `make check-pot`; `npm run type-check`; `npm run lint`; `npm run test -- --run` (137 files, 2260 tests); `build:free`; `build:premium`; docs-site `npm test` (101), `type-check` (0 errors), `check:field-reference` (43 up to date), `build` (34 pages, the built page contains the new sentence); `lessons/index.yaml` parse (94 entries); `git status -- site/web/app/themes/` empty. Playwright and packaging were not re-run because no runtime source changed; the review ran them green at HEAD `cd6d29d5`.

## Assumption Log audit

Spec under audit: `plugin-directory-submission` (`spec.md` Assumption Validation Log). No row targets sub-phase 4.5 and none validates here. Per Decision 1 sign-off point 1, every row is unchanged. The spec's rows (including A3, which stays Pending for pds-6-3, and A6, which stays carried to pds-5-2) are left as found.

## Deviation records

In `tasks/index.yaml`, pds-4.5-3's two deviation entries record the maker's decisions without changing any flag or counter. D1: the rationale's closing "Evaluator-accepted, not maker-approved." now says the maker agreed at pds-4.5-re-review-2 that the override applied (`pre_approved: true`, `budget_counted: false` stay). D2: the notes now read "confirmed as maker-approved at pds-4.5-re-review-2" (`pre_approved: false`, `budget_counted: true` stay). `meta.deviation_tracking` is unchanged.

## Coordination Notes

Disposition sweep: `rg -n 'COORDINATION-NOTE' progress/ spec.md` was run at the start of this step. Both `[pds-4.5-2 → pds-4.5-3]` notes are `(closed: pds-4.5-3)` at every copy (`session-026.md:75` and `:77`, `session-027.md:78` and `:79`, `session-028.md:127` and `:128`); `session-027.md:71` is a narrative mention, left as written. `spec.md` carries only a narrative mention of the ms-6-2 note (line 171), not a token. The review-fix created no new note and the review and human decisions created none. No note is closed or flipped by this step.

The two `[pds-4.5-3 → pds-review-full]` notes stay open and are re-carried below (owner: the closure review, `pds-review-full`, `pending`). The content-editor note gains the clause that the maker accepted the change at pds-4.5-re-review-2 (sign-off point 5), so the closure review only confirms and closes it. The 17 standing notes from `session-027.md:80-96` are re-carried verbatim.

COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-4.5-2 → pds-review-full] field-level sub-object keys — unknown keys inside a field's `options` map, a `validation` rule, `showWhen` and `adornment` are still dropped on save (probes in `handoffs/probe-after.txt` § SUB); stated in `config-editor.mdx` (deferred: keeping them needs a merge into an already-transformed sub-object, a second mechanism outside this task's design; the closure review decides whether it needs a task).
COORDINATION-NOTE (closed: pds-review-full): [pds-4.5-2 → pds-review-full] field-level keys named like an editor form handle or containing a dot — a field-level key in `FIELD_FORM_HANDLES` (for example `min`, `placeholder` or `options` on a type that does not use them) or containing a dot is not kept on save; stated in `config-editor.mdx` (deferred: the editor treats those names as its own form inputs or reconcile markers, so a provenance marker would be needed to tell them apart, which was judged out of this task's scope; the closure review decides).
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
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-4.5-3 → pds-review-full] children form Multiple switch — the children field's editor form shows the Multiple switch off for a field stored with `multiple: true` (seen live on both Kids and Related in `handoffs/live-config-editor-loaded.png`); display only: the save still writes `multiple: true` because the author never changes the switch, and the live read-back was parse-equal (pre-existing; deferred: a display defect in the children form, outside this task's scope; the closure review decides whether it needs a task).
COORDINATION-NOTE (closed: pds-review-full): [pds-4.5-3 → pds-review-full] content-editor behaviour change — the content editor reconciles with `preserveLostValues` true, so a children item whose section type was removed from the config is now kept as a lost-value stub rather than silently deleted on the next post save, matching how a `sections` field already treats a lost section (locked by the Vitest case "content editing: a children item of a known section is reconciled as before; one whose section was removed is now kept as a stub only when lost values are kept"; the evaluator accepted it and recommended listing it for the closure review; deferred: a consequence of the shared reconcile, intended and tested, but a user-visible change outside the config-editor scope for the closure review to weigh; the maker accepted the change at pds-4.5-re-review-2 (sign-off point 5, no follow-up requested), so the closure review only confirms and closes it).

Self-grep: `rg -c '^COORDINATION-NOTE \(open\):' progress/session-029.md` returns 19, matching the 19 re-carried notes (2 from pds-4.5-3 for `pds-review-full`, 2 from pds-4.5-2 for `pds-review-full`, 15 earlier-phase). Every owner is a not-yet-run task or `pds-review-full`. No new note, no closure.

## Task and index changes

`tasks/index.yaml`: `pds-4.5-re-review-2` set to `passed`, `failure_count` 0 (unchanged), `last_failure_reason` empty, `lessons` gains `lossless-transform-boundaries-pass-unknown-keys-through`; pds-4.5-3's D1 and D2 text updated as above; `current_phase` 4.5 to 5; `next_task` `pds-4.5-re-review-2` to `pds-5-1` (pending, all dependencies `passed`). `total_tasks` stays 39.

## Next action

- Run `pds-5-1` (Phase 5 begins).
- The orchestrator commits the monorepo and the nested docs-site repo with the two messages in the documentation-result handoff.

---
