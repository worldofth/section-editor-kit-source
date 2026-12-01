## Session 31 - 2026-10-07T03:00:00Z DEVIATION SESSION

### Task: pds-5-2 - Drive plugin_repo to zero errors on the packaged artifact and triage warnings (evaluator-first pipeline)
**Status**: passed
**Complexity**: 8hr -> actual: as estimated

### What was done

pds-5-2 ran on the evaluator-first pipeline over two generator calls and two evaluator calls, with one human decision between the generator calls. The first (assessment) evaluation packaged the plugin, ran `npm run check:package -- --allow-placeholder-urls` and `make plugin-check`, and inventoried every Plugin Check finding as P001 to P065. That assessment was not counted toward the three-failure guardrail. The first generator call worked the inventory, fixed what a fix could get right, wrote `pcp-report.md`, and stopped with `decision: needed` on one item (P001, `missing_composer_json_file`). The maker answered, the second generator call applied the answer, and the verification evaluation (counted evaluation 1) returned `pass`, so no counted failure was consumed.

`git status` and `git diff --stat` agree with that. Plugin source changed in `includes/AdminPages.php` (+58 lines), `includes/Strings.php`, `languages/section-editor-kit.pot` and `tests/AdminPagesTest.php` (+201): the decided `DISALLOW_FILE_MODS` fix to the manual setup form (P064), with a new `Strings` key `createConfigFileModsDisallowed`, a guard in `renderCreateConfigForm()`, a refusal in `handleCreateConfig()` before any write, and five PHPUnit tests. The packaging scripts changed under the maker's decision: `scripts/package-free.mjs` (+87), `scripts/check-package.mjs` (+79) and `scripts/check-package.test.ts` (+146, 13 new cases). `pcp-report.md` is new, with nine sections. No `phpcs:ignore` annotation was added or changed; the 58 shipped annotations (46 in `includes/`, 12 in `starter/`) are all pds-1-4's.

Final state, from the verification evaluator (`evaluator-result-2.md`):

- **Gate block:** `plugin_repo_errors` 0, `sek_core_plugin_repo_errors` 0, `sek_core_stub_plugin_repo_errors` 0, `third_party_vendor_items` 490 / 490, `result: pass`, `reasons: []`. Activation exit 0, all four log-line lists empty, 22 `SMOKE PASS` lines plus `SMOKE DONE smoke-complete`.
- **Per-pass type counts (ERROR / WARNING):** A 0 / 0; A_repo 0 / 0; V 477 / 82 (559); V_repo 477 / 82 (559); K 3 / 0; K_repo 3 / 0. Pass K's 3 ERRORs are the harness stub's own (`pass_k_ignored`), nothing under `src/`.
- **BYPASSED hit list:** `BYPASSED placeholder-urls` / `section-editor-kit.php:31: define('SEK_DOCS_BASE_URL', 'http://localhost:4321/');`, exactly the permitted hit.
- **Inventory before and after:** the frozen inventory had 65 rows. The gated ERROR count was 0 before and 0 after (the gate was green on first contact, so the task was triage, not repair). Pass A went from 1 WARNING (`missing_composer_json_file`) to no item at all. Final tally: packaging 1 (P001), accepted-warning 42 (P002 to P043, each with a reason), third-party 20 (P044 to P063, 490 items, not gated), fixed 1 (P064), observation 1 (P065); annotated 0, escalated 0. The verification evaluator diffed the final `build/pcp-report.json` against the frozen run per pass: A, A_repo, V and V_repo each remove exactly the one `composer.json` WARNING and add nothing.
- **Tests:** `make test` exit 0 (free 849 tests, 8242 assertions, 1 skipped; premium 317 tests, 1659 assertions); `vitest scripts/check-package.test.ts` 126 passed; `npm run type-check`, `npm run lint` and `make check-pot` exit 0. Playwright `spot-check-free` 25 passed, 2 skipped; `spot-check-premium` 33 passed.
- **Artifact:** 411 files, ZIP sha256 `ae9b91ab0987474fe166fb21829f679f569778f0f91280dc93756ca9c277ef71`, identical across the generator's two iterations and the evaluator's run.

WordPress currency: pinned 7.1.2, latest offer 7.1.3, readme `Tested up to: 7.1`, same major.minor, so no `outdated_tested_upto_header` and no decision item.

In-scope fixes (not deviations): a TS2352 type-check failure introduced by the packaging change was fixed in the same pass with a JSDoc `@returns {Record<string, unknown>}` and a typed local in `package-free.mjs`; the IDE copy of the diagnostic seen later by the orchestrator was stale (`tsc -b --noEmit --force` exits 0). The documentation step also made two harness-notes edits the generator could not: `.context/praxis/config/commands.json` `notes.plugin-check` no longer says to expect `missing_composer_json_file` (it now says Pass A is expected to report no items), gains the sentence that an `ARTIFACT=` run overwrites `build/pcp-report.json`, and `notes.check-package` now says the root `composer.json` is checked against the production projection.

### Human decisions

#### Decision 1 (`handoffs/decision-1.md`), Q1: should the packaged free plugin ship a `composer.json`?

Asked in `generator-result-1.md` § For the human. Maker's answer, verbatim:

> yeh happy with the recommendation of option 2

Interpretation recorded in `decision-1.md`: **Option 2, ship a production-only `composer.json` generated at package time, keeping `section-editor-kit/sek-core` in `require`.** The shipped file carries name, description, type, license, `require` (php, symfony/yaml, `section-editor-kit/sek-core: "*"`, opis/json-schema) and the `SEK\\` PSR-4 autoload; no monorepo path and no dev keys. `sek-core` is not on Packagist, but it ships under `vendor/`, so the entry is inert.

### Deviations from Plan

**Expected approach:**
Fix Plugin Check findings in plugin source, annotate the ones a fix would get wrong, and leave the packaging scripts alone (they change only after a human decision).

**Reality required:**
P001 (`missing_composer_json_file`) can only be cleared by changing the packaging contract. `package:free` used to delete the staged `composer.json` and `check:package` failed any root `composer.json` as cruft. After decision 1, `package:free` overwrites the staged file with a generated production-only manifest, `check:package` leaves it out of the byte-equal tracked comparison and requires it byte-equal to the same projection (`productionComposerJsonText`, imported from the packager so the two cannot disagree), and the tests gained 13 cases.

**Why the deviation:**
- The packaging scripts belong to pds-3-1 and pds-3-2, both closed. The task prompt permits a change only after a human decision, and the maker made it (D1 below; `pre_approved: true`, citing `decision-1.md`).
- The generator reported no deviation, since the change is the decided remedy named in the prompt. It is recorded here with `budget_counted: false`. The documentation prompt asked for `budget_counted: true`, and this session first recorded it that way (`current_count` 6 to 7); the pds-5-review review-fix (L4) reconciled it, because `documentation/deviation.md`'s invariant (`pre_approved: true` always implies `budget_counted: false`) overrides a task prompt. This deviation leaves `current_count` at 6 and adds one to `sanctioned_count` (12 to 13 as recorded here; the same review-fix recounted the entries and corrected a pre-existing undercount, so it now reads 14).

**What assumption was wrong:**
That the only Pass A item would be an accepted warning. It was a packaging-contract artefact: deleting `composer.json` while shipping `vendor/autoload.php` is exactly what Plugin Check's File_Type_Check looks for.

**What this teaches us:**
- A packager that strips a file and a checker that forbids it can jointly produce a finding that no source edit can clear; the fix belongs at the contract, with the packager as the only producer and the checker verifying against the same function.
- `.mjs` exports imported by a `.ts` test need JSDoc types, or `tsc -b` infers `{}`.
- A harness control run (`ARTIFACT=`) overwrites the shared `build/pcp-report.json`; follow it with a real run before quoting the report.

**Impact on remaining tasks:**
- pds-5-review should read `decision-1.md` as a change to the pds-3-1 and pds-3-2 contracts.
- pds-6-1 is unchanged: its placeholder swap still decides whether `check:package` exits 0 without the flag.

### Disposition Shifts

**Reinforced patterns:**
- Escalate a decision-class item rather than pass it with a caveat (`out-of-scope-validation`): P001 stayed `escalated` until the maker decided, then closed by a fix with the WARNING's absence proven by re-run.
- Planted and stripped controls prove a gate: the A6 control run, with all 58 annotations stripped, showed an item of each named sniff on each governed line.

**Challenged patterns:**
- The assumption that a hand-inspected inventory count is stable: the assessment counted 46 annotations and the tree holds 58, because `starter/` was outside its sweep paths; the report § 6 explains it.

**New patterns emerged:**
- Generated release metadata with a projection function shared by packager and checker (the shipped `composer.json`).

### Validations
- Type-check: PASS (`npm run type-check` exit 0; `tsc -b --noEmit --force` exit 0)
- Lint: PASS (`npm run lint` exit 0)
- Tests: PASS (`make test` exit 0; vitest `check-package.test.ts` 126 passed)
- Build: not applicable (`npm run package:free` exit 0)
- Check-pot: PASS (`make check-pot` exit 0)
- Check-package: PASS (`--allow-placeholder-urls`, exit 0, BYPASSED list exactly `section-editor-kit.php:31`)
- Plugin Check: PASS (`make plugin-check` exit 0, gate pass, Pass A and A_repo 0 items)
- Browser: PASS (`spot-check-free` 25 passed, 2 skipped; `spot-check-premium` 33 passed)

### Assumption Log audit

Command: `rg -n 'Assumption Validation Log' .context/praxis/specs/plugin-directory-submission/spec.md`, result: `52:### Assumption Validation Log`. The log audited is this spec's own (A1 to A7). The prescribed set for this task is A5, A6 and A7; A1 to A4 are already terminal or tied to Phase 6 and this task produced no evidence for them, so they are unchanged.

- **A6: `Confirmed`.** `Validated When` Phase 5 (pds-5-2), 2026-10-07. 58 of 58 line-scoped `phpcs:ignore` annotations are honoured on the packaged artifact, including on ERROR-type findings; the REST/nonce part is proven by annotation, and the interpolated-table-name part was superseded in pds-1-4 (D2) by a code fix with `%i`, so no table-name annotation exists.
- **A7: `Confirmed (code-side); closed-with-deferral (human review → Phase 6)`.** The code-side dimension was confirmed in Phase 5: `minify: false`, a readable main bundle of 728,993 characters over 20,524 lines, no source maps. The wp.org human-review dimension is routed to pds-6-3 by the `[pds-5-2 → pds-6-3]` note below, and the `Outcome` cell does not say "stays Pending". (The generator's handoff said 20,525 lines; the evaluator measured 20,524, and the row uses the measured figure.)
- **A5: stays `Pending`.** No A5 evidence landed in Phase 5. The empty `Validated When` and `Outcome` cells now carry an explicit deferral to pds-6-1's live link check once the domains are bought (D1).

`git diff -- .context/praxis/specs/plugin-directory-submission/spec.md` (changed AVL rows):

```
-| A5 | Marketing + docs sites are live before submission, so `SEK_DOCS_BASE_URL` resolves | Assumed (medium confidence) | Pending | - | Pre-submission checklist | - |
-| A6 | PCP REST/nonce + interpolated-table-name warnings are resolvable via justified `phpcs:ignore` | Assumed (medium confidence) | Pending | - | Local Plugin Check run | - |
-| A7 | Un-minified source-in-plugin satisfies guideline #4 with no external repo required | Assumed (high confidence) | Pending | - | Human review gate | - |
+| A5 | Marketing + docs sites are live before submission, so `SEK_DOCS_BASE_URL` resolves | Assumed (medium confidence) | Pending | Phase 6 (pds-6-1), blocked until the docs and marketing domains are bought and live (D1); no evidence in Phase 5 | Pre-submission checklist (`pcp-report.md` § 9) | Not validated in Phase 5, deferred explicitly to pds-6-1's live link check once the domains are bought (D1). pds-5-2 confirmed the artifact's only placeholder URL is `SEK_DOCS_BASE_URL` (`section-editor-kit.php:31`, the single BYPASSED `placeholder-urls` hit); the Plugin URI and readme links move with the same swap. |
+| A6 | PCP REST/nonce + interpolated-table-name warnings are resolvable via justified `phpcs:ignore` | Assumed (medium confidence) | Confirmed | Phase 5 (pds-5-2), 2026-10-07, on the packaged artifact | `make plugin-check` on `build/section-editor-kit` (Plugin Check 2.1.0, WordPress 7.1.2, production, WP_DEBUG off). On the final artifact (ZIP sha256 `ae9b91ab…ef71`) Pass A and Pass A_repo report no item at all, so none falls on any of the 58 annotated lines (46 in `includes/`, 12 in `starter/`). A control run on a scratch copy of the earlier artifact with the 58 annotation comments removed and line numbers kept reports an item of exactly each named sniff on each governed line (82 items: 18 ERROR, 64 WARNING) and nothing elsewhere. The annotated PHP is byte-identical between the two artifacts. Evidence: `pcp-report.md` § 6; verified by the pds-5-2 verification evaluator. | Line-scoped `phpcs:ignore` annotations are honoured on the distributed artifact, including on ERROR-type findings (OutputNotEscaped 14, ExceptionNotEscaped 2, rename_rename 1, NonEnqueuedScript 1). The REST/nonce part is proven by annotation: 15 NonceVerification ignores (14 Recommended, 1 Missing) are honoured. The interpolated-table-name part was superseded in pds-1-4 (D2): the `{$table}` findings were fixed in code with the `%i` identifier placeholder, so no table-name annotation exists and none was needed; the 10 remaining DirectDatabaseQuery ignores on the plugin-owned clipboard table are honoured. |
+| A7 | Un-minified source-in-plugin satisfies guideline #4 with no external repo required | Assumed (high confidence) | Confirmed (code-side); closed-with-deferral (human review → Phase 6) | Code-side dimension confirmed in Phase 5 (pds-5-2), 2026-10-07; the wp.org human-review dimension is closed-with-deferral to pds-6-3 | Shipped artifact inspection: `vite.config.ts:83` has `minify: false`; `dist/assets/main-DkLBzE7M.js` is 728,993 characters over 20,524 lines (about 35 characters per line) with readable identifiers; the few 1-2 character function names are third-party code shipped pre-minified by its publishers (sonner, cmdk) or genuine names (`is`, `cn`); no `.map` file ships and `check:package` `no-source-maps` passes. Human review gate (pds-6-3) for the remaining dimension. | The artifact ships human-readable, un-minified JavaScript, so guideline #4 is met on the code side with no external source repository. Whether the wp.org reviewer accepts it is the human-review dimension, routed to pds-6-3 by `COORDINATION-NOTE [pds-5-2 → pds-6-3]`; not overclaimed here. |
```

### Coordination Notes

Inbound sweep: `rg -n -F '→ pds-5-2]'` over `progress/` and `spec.md` returned 18 hits (24 flips below cover the open copies, including the pds-1-4 / A6 tag that the sweep pattern does not match; the remaining hits are prose or self-grep lines). Every note addressed to pds-5-2 was closed on the evidence, flipping every copy in place: 24 line-start or numbered copies across sessions 004, 005, 007, 015, 016, 018, 023, 025, 027 and 029 (sessions 005 and 007 are backticked numbered-list re-carries, so only the state token inside the backticks changed). After the flip, `rg -n 'COORDINATION-NOTE \(open\): \[[^]]*→ pds-5-2' progress/` returns no hits.

- `[pds-3-1 → pds-5-2]` vendor file types: closed (Pass V and Pass K ran on the artifact, no File_Type_Check item on vendor files, P063 absent, P001 resolved). Six copies: sessions 016, 018, 023, 025, 027, 029.
- `[pds-1-4 → pds-5-2 / A6]` annotations honoured: closed (58 of 58 honoured, `pcp-report.md` § 6). Nine copies: sessions 004, 005 (backticked), 007 (backticked), 015, 018, 023, 025, 027, 029.
- `[pds-3-review → pds-5-2]` BYPASSED hit list: closed (exactly `section-editor-kit.php:31` on every run). Five copies: sessions 018, 023, 025, 027, 029.
- `[pds-4-review → pds-5-2]` WordPress currency: closed (latest offer 7.1.3, `Tested up to: 7.1`, same major.minor). Four copies: sessions 023, 025, 027, 029.
- `[pds-3-2 → pds-6-1]` stays open: it belongs to pds-6-1 and is not re-carried here.

New notes (owner self-check against `tasks/index.yaml`: pds-5-review, pds-6-3 and pds-review-full are all `status: pending` and run after this task, and each can act on its note):

COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-5-2 → pds-6-3] A7 human-review dimension — the artifact ships un-minified dist/ JavaScript (main bundle 20,524 lines, about 35 characters per line, `minify: false`) and no source maps; whether the wp.org reviewer accepts that as guideline #4's human-readable code is confirmed only at the human review (deferred: the review happens at submission, pds-6-3).
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-5-2 → pds-review-full] hard-coded English labels — the config editor's field labels and descriptions in includes/AdminPages.php:474-542 (renderEditorPage(), post-type and section editor configs) are bare literals, not __()/Strings; Plugin Check does not flag them and wp.org does not require it (deferred: an i18n completeness decision, not a submission blocker).
COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-5-2 → pds-review-full] file-mod permission is inconsistent across theme writes — the starter install (StarterInstaller::blockers(), context sek_starter_install) and, since pds-5-2, the manual setup form (AdminPages, context sek_create_config) refuse when wp_is_file_mod_allowed() is false, but ConfigFileManager's writeFile/deleteFile/duplicateFile/renameFile (the config editor) and StarterInstaller::uninstall() still write or delete theme files (deferred: outside pds-5-2's decided scope; a product decision whether DISALLOW_FILE_MODS should also lock the config editor and the removal).
COORDINATION-NOTE (closed: pds-5-review): [pds-5-2 → pds-5-review] AC 6 reading — pcp-report.md § 8 lists P002 to P043 as accepted warnings (each with a stated reason) and P044 to P063 as third-party; the reading still needs the maker's sign-off at the phase review (deferred: a human reading of the acceptance criterion, not a defect in this task; resolved at the pds-5-review human-decision gate, session-032: the maker accepted the reading that AC 6's "resolved" is satisfied by the default wp.org view plus the written reasons for P002-P063).
COORDINATION-NOTE (closed: pds-5-review): [pds-5-2 → pds-5-review] packaging-contract change under decision-1 — package:free now ships a generated production-only composer.json that names section-editor-kit/sek-core (not on Packagist, shipped under vendor/, so inert), and check:package source-parity verifies it; pds-3-1 and pds-3-2's deliverables changed (deferred: the reviewer of those contracts should read decision-1.md and confirm the commands.json notes now match). (resolved: pds-5-review read decision-1.md, the three script diffs and the shipped composer.json and judged the contract sound; notes.plugin-check and notes.check-package already matched, and the pds-5-review review-fix (L2) added the generated production-only composer.json to notes.package-free)

Self-grep: `rg -n 'COORDINATION-NOTE \(open\)' progress/session-031.md` returns 5 lines, equal to the 5 notes emitted. No re-carried notes.

### Lessons Applied
`out-of-scope-validation` (prescribed) - applied: P001 was escalated, decided, then fixed and re-run instead of being passed with a caveat; the stale `commands.json` sentence outside the generator's boundary was routed to this step and edited here.
`flip-avl-row-at-validating-phase-not-closure` (prescribed) - applied: A6 and A7 flipped to terminal states in this validating phase, A7 in the split-evidence form with the deferred dimension routed to an open `[pds-5-2 → pds-6-3]` note; A5 stays `Pending` with an explicit deferral to pds-6-1.
`test-failures-never-out-of-scope` - applied: the TS2352 type-check failure the packaging change introduced was fixed in the same pass, and `make test` and `make check-pot` were re-run although no PHP or string changed in the second call.
`sweep-table-in-handoff` - applied: `pcp-report.md` § 4 keeps exactly one row per P-ID (65 rows), with a delta table in `generator-result-2.md`.
`prefer-escaping-fix-over-annotation` - applied: P001 was removed at its cause (the missing file) and P064 by a guard, not accepted or annotated; no annotation was added.

### Next action
- pds-5-review (Phase 5 review), which owns the AC 6 sign-off and the two notes addressed to it.

---
