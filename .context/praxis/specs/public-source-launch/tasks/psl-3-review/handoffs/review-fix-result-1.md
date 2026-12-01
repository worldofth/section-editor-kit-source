---
task_id: psl-3-review
step: review-fix
iteration: 1
timestamp: 2026-11-27T14:30:00Z
status: complete
path: inline
---

# Review Fix: Phase 3 (Channel builds, updater, free 1.0.1)

`handoffs/human-decision-result-1.md` set the scope and was authoritative, so the template's Steps 1 and 2 were skipped. The decisions were:

- Code: fix all, with no opt-outs. That is H1, H2, M1 (the default: fix in source now), M2 (the default: content anchors), and L1 to L7. L6 belongs to the orchestrator.
- Lessons: approve all (Suggested Actions 1 to 6).
- Templates: approve all (Recommendations 1 to 9).

Everything was fixed inline. No task, sub-phase or phase 3.5 was created. Phase 4 readiness stands: the Vitest run and `check:prefix` are green again. As in the psl-1-review and psl-2-review precedents, this handoff is the review-fix record, and the documentation step that runs next writes the progress session. Nothing on `worldofth/section-editor-kit` was touched. The only remote reads were two read-only `curl` downloads of the published 1.0.1 assets, used for comparison.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---|---|---|---|
| H1: allowlist `example:` pointer stale, Vitest red | High | Fixed (by M2) | The `heredoc-labels` example is now the content anchor `operations/release-free.md :: cat > "$tmp/tier-a.mjs" <<'SEK_TIER_A_EOF'` (the line is `:166` today). M2 replaced the line pointer, not patched it, so a future edit above the line cannot break it again. The full Vitest run is green: 3451/3451 (see Validation). |
| H2: `check:prefix` red on the 1.0.1 changelog and Upgrade Notice | High | Fixed | New allowlist rule `rename-notice-old-calls`, pattern `` `sek\(\)` or `sek_render_sections\(\)` ``. The reason cites D7 (no compatibility layer) and the shipped readme. The example is a content anchor on the `readme.txt` changelog line. The shipped readme is not edited. The rule covers `readme.txt:121` and `:133` and `docs-site/.../changelog.mdx:23`. `check:prefix` exits 0 (`clean: 0 hits (1034 files scanned, 31 binary skipped)`), and `--include-docs` reads 73 hits in 16 files again, with no changelog hit. A new test (`the rename-notice-old-calls rule covers the 1.0.1 notice and only the notice`) proves three things: the notice line has no hits; removing the rule brings back `fn-sek` and `fn-sek-render-sections`; and a plain call, a backticked call on its own, and the pair joined by "and" still report. The existing invariants (no rule matches a row's old form, no rule shadows a row) hold. Old forms in the test are assembled from parts, and the self-scans pass. AC3's sweep clause reads MET again. |
| M1: package-URL validation bypassable after the tag | Medium | Fixed in source (ships at the next release) | **PHP** (`GitHubUpdater::validate()`): new constant `PACKAGE_ASSET = 'section-editor-kit.zip'`. After the tag check, `$path !== PACKAGE_PATH_PREFIX . $version . '/' . PACKAGE_ASSET` returns `bad-package-path`, so a wrong tag still answers `package-tag-mismatch`. The docblock's reason-code list states the second path check and its cause (Requests' `Iri::remove_dot_segments`). The two filters, the basename guard and the first-argument passthrough are untouched. **JS port** (`scripts/build-update-json.mjs` `validateManifest`): the same check with the exported `PACKAGE_ASSET`. The generator's `package` field now uses the constant, and the output bytes are unchanged. **Fixture** (`cases.json`, 27 to 30 rows): dot-segments raw, dot-segments `%2e`, and a wrong asset name, all `bad-package-path`, read by both runners. **Differential re-recorded from PHP** (php-cli, `wp eval-file`): every recorded row (267 GENERATED, 432 PORT_LENGTH, 30 EDGES, 27 fixture) plus 17 M1 probes went through the old and then the new `validate()`. Old PHP agreed with all 756 recorded answers, and all 17 probes read `valid` (the gap confirmed). New PHP changed exactly 3 recorded answers: the two GENERATED `…/1.0.0/x.zip` valid rows and EDGES `tag followed by a sub-path`. It rejected 15 of 17 probes; the exact path plus a query or a fragment stays valid, as before. The JS port agrees with new PHP on all 773 rows. GENERATED was regenerated with the release-path suffix set to the exact asset path (`…/1.0.0/section-editor-kit.zip`, 53 rows). With that suffix, all 267 PHP answers equal the old recorded ones (2 valid, 6 path, 160 host, 99 scheme), so the table keeps its two valid authority controls. The header comment records the regeneration. EDGES `tag followed by a sub-path` is re-recorded as `bad-package-path`. **Mutants** (one per attribute, `cp -p` backup and `cmp` restore): removing the PHP check fails 3 PHPUnit cases (the 3 new fixture rows); removing the JS check fails 4 Vitest cases (the 3 fixture rows and the sub-path edge). **Shipped bytes:** the github ZIP moves from `5c5346f7…a61842` to `52a605868bbca0bbc9af064577472929c96c9b4b03da768f2ef5312e92276169`. `diff -rq` against the downloaded 1.0.1 asset (sha checked equal to `5c5346f7…`) lists exactly one file, `includes/Updater/GitHubUpdater.php`; `dist/` is identical. `update.json` moves to `8cb240a1…ae29`, and against the published 1.0.1 `update.json` only the `sha256` field differs. `last_updated` will move once the orchestrator commits, because `cases.json` and the class sit under the plugin path. The wporg ZIP is unchanged (`5d432c84…62644c`), because the wporg channel drops `includes/Updater/`. Anyone repeating "the release is the build" for 1.0.1 must do it at `f3e071fb`. psl-4-2's `dist/` comparison is unaffected. |
| M2: allowlist anchor scheme | Medium | Fixed (content anchors) | Each of the 26 non-`none` examples was migrated once by script to `'<file> :: <excerpt>'`, a single-quoted YAML scalar. Before the migration, each excerpt was checked to be unique in its file and to hold the pattern match. The allowlist header's `example` field text now describes the anchor: the ` :: ` separator, unique in its file, the pattern matching inside the excerpt, the quoting rule, and the psl-3-review origin. The `check-prefix-sweep.test.ts` case is rewritten. It splits on the first ` :: `, requires exactly one line of the file to contain the excerpt, and requires the pattern to match both the excerpt and that line. `none` examples keep their evidence rule. **Mutants** (each failed exactly 1 test, restored with `cmp`): a line-pointer form (`no ' :: ' separator`); a non-unique excerpt `SEK_TIER_A_EOF` (2 lines); an absent excerpt (0 lines); an excerpt without the hit (`pattern must match inside the excerpt`); a stale H2 anchor (0 lines). A broadened H2 pattern `sek\(\)` failed 3 tests: the two invariants and the H2 case. **Positive control:** two lines inserted above the heredoc line (the H1 class) left the suite green at 55/55; the chapter was restored with `cmp`. `commands.json` `notes.check-prefix` gains a prose clause for the anchor format and for the H2 practice (key names unchanged). |
| L1: stale "until psl-3-4" comments | Low | Fixed | `check-package.mjs:191` now reads `(github: includes/Updater/GitHubUpdater.php; wporg: none)`. The `resolveInspectRules` doc says the seam proves `requiredPaths` "with a list the real channel rules do not hold". `package-free.mjs:48-49` says the wporg ZIP never holds `includes/Updater/` and the github ZIP differs only by that tree, the header and the classmap, which matches review O1. Every comment kept its line count (asserted by script). |
| L2: stale Tier A count | Low | Fixed | The test title is now `loads every Tier A name and a disjoint-enough Tier B set` (count-free; the assertions stay at 95). In `release-free.md` Block D step 4, the assertions read `toHaveLength(<current count>)` / `.toBe(<current count>)`, with "95 since the 1.0.1 refresh", in the same line, so no line moves. Block D stays in `unrun_blocks`. |
| L3: seven `specs/go-live/` lines | Low | Fixed | Replaced in place with `.context/praxis/specs/archive/go-live/` in `launch.md`, `release-pro.md` and `accounts.md` (all three files keep their line counts). Every cited target exists (`tasks/gl-2-1/handoffs/setup-result-1.md`, `tasks/gl-6-2/handoffs/runbook-result-1.md`, `spec.md`). `rg -n -F 'specs/go-live/' operations/` reads 0. |
| L4: `release-pipeline.md:250` names the legacy build path | Low | Fixed | The key point now names `build/github/section-editor-kit/` and keeps the 1.0.0 figures as dated history, naming the pre-channel `build/section-editor-kit/` for them. A front-matter changelog entry was added. Prose outside the fence only, so no render is owed for this edit. |
| L5: Block M lacks "confirm Block L first" | Low | Fixed | One prose paragraph at Block M's opening: run it only after Block L passed, with Block L's last line printing the commit the signed tag points at, equal to `<MIRROR_COMMIT>`. It names the 1.0.1 order slip. No fence change, so `unrun_blocks` is unchanged. |
| L6: render two diagrams | Low | Orchestrator-owned (not run here) | Per the report and the decision record, the main thread runs `npx --yes @mermaid-js/mermaid-cli` on `release-pipeline.md` and `go-live-topology.md`. This step edited no fence (L4 is prose outside the fence). Render notes `session-023.md:142` and `:152` are left `(open)` for whoever records the render. |
| L7: duplicate Yoast banner | Low | Fixed | Deleted the stray `// ─── Bootstrap IIFE ───` banner and its blank line (the real one is now at `:284`). I rebuilt both bundles before and after the edit. Before: free and Pro `dist/` sha256 lists equal to the pre-existing build. After: `yoastIntegration-B_P2_rdm.js` has the same name and the same bytes in both free and Pro `dist/`. The only file that moved in either tree is `yoastIntegration-B_P2_rdm.js.map`, its embedded source. The packagers strip `*.map` (`package-free.mjs:645`, `package-pro.mjs` `isStrippedDistPath`), and psl-4-2's gate applies the same stripping. So the shipped `dist/` is unchanged, which the 1.0.1 asset diff above confirms. **Live check** (Yoast active, then restored): `wp plugin list` before showed wordpress-seo 27.6 inactive; I activated it, logged in with agent-browser, and opened page 4 "Fieldwork" with no manual trigger. `YoastSEO.app.pluggable.plugins` = `["replaceVariablePlugin","addFeaturedImagePlugin","WPComponentEditor"]`, chunk `yoastIntegration-B_P2_rdm.js` loaded, 2 `render-content` requests. Screenshot: `handoffs/screenshots/review-fix-01-yoast-registered.png`. Browser closed, Yoast deactivated, and `wp plugin list` afterwards equals the before state. Nothing was edited or saved. |

## Deferred Findings

| Finding | Severity | Reason |
|---|---|---|
| L6: render `release-pipeline.md` and `go-live-topology.md` | Low | Orchestrator-owned by the decision record. It is not deferred in substance: the orchestrator runs it after this step. |

No other finding was deferred.

## Sign-off answers (recorded for the documentation step)

1. **A4:** keep the wording. Record-only; `spec.md` is not edited. The documentation step confirms the watch item and reopen trigger in its `[… → psl-6-4 (follow-up.md)]` note: `update.json` fetch failures on GitHub-channel installs, and a 1.0.1+ GitHub copy not seeing a newer release within a day.
2. **`Tested up to`:** stays 7.1, with the hand-off to psl-6-4 confirmed (tokens `session-023.md:124` and `:128` stand). No 1.0.2 now. Note: M1 now sits in source waiting for the next release, which is one more reason for that release to happen.
3. **Yoast handle `'WPComponentEditor'`:** kept in this spec. **The documentation step emits `COORDINATION-NOTE (open): [psl-3-review → psl-6-4 (follow-up.md)]`** to rename the handle at the next free release, as a `dist/`-changing edit.
4. **M1 / M2:** defaults taken, done above.
5. **Readiness:** no hold, no phase 3.5. psl-4-1 may start once this lands. For psl-4-2: the reference stays the published 1.0.1 asset (`5c5346f7…`, `dist/` only), and today's tree reproduces that `dist/` byte for byte.

## Lesson Changes Applied

All in `.context/praxis/lessons/`. `total_lessons` goes from 110 to 111, and `index.yaml` parses with 111 entries, 111 unique ids and every `file` present.

1. **New `line-number-anchors-couple-every-edit-above-them`** (testing, weight 3). The detail file was written first, then the index entry was appended and `total_lessons` incremented. The evidence is the four Phase 3 breaks and the M2 mutants and positive control.
2. **`runbook-corrections-follow-the-record`**, weight 3 to 4. A new "Validation facet" paragraph (the correcting step runs the tests that read its edited files; evidence H1). The Validation line records the weight change, and the index summary gains the facet clause.
3. **`rehearse-by-identity-independent-values`**, weight 2 to 3. A new "No-wall-clock facet" paragraph (dates derived from inputs, not the clock; evidence: psl-3-6 `compare_f` and psl-3-5's corrected claim), with a corollary that a fixture under the shipped path moves `last_updated`. The Validation line and the index summary are updated.
4. **`cross-source-schema-parity`**, weight stays 5. A new "Third-party-parser facets" section: (a) a generated differential over every axis from iteration 1, with a valid control and a checked mix; (b) parity is not conformance (M1, with this step's re-recorded figures). The index summary gains both facets.
5. **`defer-to-a-successor-owner-not-the-closure-task`**, no weight change. A new "Inserted-task route" paragraph (the psl-3-4a re-address worked end to end). The index summary gains the clause.
6. **No new lesson** for the successor-turned-on gate entry. It is carried in `node-build-script.md`'s Channel-aware gates paragraph (Rec 8).

## Template Catalogue Changes Applied

- **Rec 1** (`evaluator/prompt.md`, the gitignored-build-output callout): the example path is now `build/<channel>/section-editor-kit/` (for example `build/wporg/…`), and the callout notes that the pre-channel path is gone.
- **Rec 2** (`generator/product-docs-content.md`, the content-keyed gates bullet): names `npm run release:free`, or the channel-explicit `package:free -- --channel=wporg` then `check:package -- --channel=wporg`. It says the bare commands exit 1 and 2. "re-opens all four" is now "re-opens every one of them", since the gate count changed.
- **Rec 3** (`documentation/standard.md` Step 3f): new item 5, run the tests that read the edited files and fix a red result in the step (H1 origin). `deviation.md` points to Step 3f rather than copying it, so one edit covers both. The `offset 1 limit 301` hint refers to `deviation.md` and is unaffected.
- **Rec 4** (`.frameworks/praxis/routes/create-next-tasks/SKILL.md` Step 4): new bullet. A spec-level completeness gate joins the validations of every task that edits text in its domain, until the spec closes (H2 origin).
- **Rec 5** (`base/irreversible-operation-pipeline.yaml` rule (f)): execute blocks are written to a repo-local gitignored directory (`build/release-run/`, confirmed ignored by `.gitignore:59`) and run with a captured log, never `/tmp`. The header's amendment line records it.
- **Rec 6** (same file, rule (d)): new "Repeat release on an existing target" check, with the psl-3-6 evidence. Rule letters are unchanged, and the YAML parses (5 pipeline steps).
- **Rec 7** (`evaluator/prompt.md`): new `#### Live install of a released plugin` under the Bespoke Executable Phase, after the Live served-bytes comparison. It covers the stable-URL install in a port-probed throwaway stack, the in-process update read, server-side `plugins_api`, a throwaway admin with output to `/dev/null`, the Thickbox iframe URL, and `Update URI:\s+`. **Section map regenerated** by a script that reproduces HEAD's 64-entry map exactly before the edit. After the edit it is a fixed point (64 entries, every range starting at its heading).
- **Rec 8** (`generator/node-build-script.md`, Paired Release-Gate Checker Shape): new "Channel-aware gates" paragraph. It covers the frozen `channelRules` with no channel-name branch, `requiredPaths` left empty by the gate's author and turned on by the creator's successor, failing closed on an unknown channel, and `String#match` over `RegExp#exec` for a clean subprocess sweep. This template has no section map.
- **Rec 9** (`create-next-tasks/SKILL.md` Step R1 item 13): the heading now says "at every severity", the body covers High, Medium and Low, and a dated every-severity origin was added (R2-L6/R2-L7 to R3-H1/M1/M2).
- **Composition diagram sync** (`templates/composition-diagram.md`):
  - irreversible-pipeline paragraph: an "As of the psl-3-review update" sentence (Recs 5, 6);
  - `node-build-script.md`: a channel-artefact "Suited for" bullet, a psl-3-1/3-2/3-4 example, and an "As of" paragraph (Rec 8);
  - `evaluator/prompt.md`: an "As of" bullet for the Live install subsection (Recs 7, 1);
  - `documentation/standard.md`: an "As of" paragraph for Step 3f item 5 (Rec 3).
  
  No template file was created, renamed or removed, so the Template Reference list stays accurate. Recs 2, 4 and 9 change guidance within each file's existing scope.

## Coordination notes

Flipped in place in the newest register, `session-023.md`, to `(closed: phase-3-review)`. Each body is verbatim, with a `[closed by phase-3-review review-fix, finding …]` clause appended:

- `:116` `[psl-3-6 → psl-3-review]` Block M (L5);
- `:130` `[psl-3-4a → psl-3-review]` Yoast handle and banner (L7, plus sign-off point 3, with the follow-up token left to the documentation step);
- `:132` `[psl-3-4 → psl-3-review]` stale go-live paths (L3);
- `:134` `[psl-3-4 → psl-3-review]` stale header comments (L1);
- `:150` `[psl-3-1, re-carried → psl-3-review]` allowlist anchoring (M2).

`rg -c '^COORDINATION-NOTE \(closed: phase-3-review\)' progress/session-023.md` = 8 (these 5 plus the review's 3). Older `(open)` copies in sessions 016 to 022 are superseded duplicates, as the review's disposition table says.

Still `(open)` and addressed `→ psl-3-review`, by routing:

- `:142` and `:152`: the L6 render notes. They close when the orchestrator records the mermaid-cli exits.
- `:114`, `:120`, `:146` and `:148`: the Section 3 notes. The review routed them to the documentation step to close at sign-off. Their Recs (5, 7, 1, 2) are applied above, so the documentation step can close them citing this handoff.

For the documentation step to emit:

- `[psl-3-review → psl-6-4 (follow-up.md)]`: the Yoast handle rename at the next free release (sign-off 3), and the A4 watch item if it is not already covered by `:110`.
- Re-carry the psl-4-1, psl-4-2 and psl-5-1 notes as the review listed them. For psl-4-2, the 1.0.1 reference in `:112` stands, and today's `dist/` reproduces it. For psl-5-1, `changelog.mdx:23` is now covered by `rename-notice-old-calls`, and `--include-docs` reads 73/16.

## Validation

All gates ran sequentially from the repo root, each exit read from its own command. Logs are in the session scratchpad (`logs/`).

| Check | Result |
|---|---|
| `make up SITE=free` / `make up SITE=premium` | 0 / 0 |
| `make isAccessible SITE=free` / `SITE=premium` | 0 / 0 |
| `make test` | 0. Free `Tests: 942, Assertions: 8403, Skipped: 1` (review: 939; +3 fixture cases). Premium `OK (342 tests, 1736 assertions)` (unchanged). `GitHubUpdaterTest` alone: 70 tests (was 67) |
| `make check-pot` | 0. Both `.pot` up to date (no string changed) |
| `npm run type-check` / `type-check:pro` / `lint` | 0 / 0 / 0 |
| `npm run test -- --run` | 0. 136 files, **3451** tests (review 3446 + 1 failing; +1 H2 case, +3 fixture rows) |
| `npm run test:pro -- --run` | 0. 17 files, 163 tests |
| `npx vitest run scripts/check-prefix-sweep.test.ts` | 0. 55 tests (54 + H2 case); mutants and positive control as described under M2 |
| `npx vitest run scripts/build-update-json.test.ts` | 0. 802 tests; mutants as described under M1 |
| `npm run build:free` / `build:premium` | 0 / 0, twice (before and after L7). The `.js` chunk is unchanged, and only the `.map` moved (L7) |
| `npm run release:free` | 0. `OK: every rule passed` for both channels. github `52a60586…276169` (moved: M1, an intended shipped-byte change in `GitHubUpdater.php` only, which ships at the next release). wporg `5d432c84…62644c` (unchanged). `update.json` `8cb240a1…ae29` (only `sha256` differs from the published 1.0.1). Dirty-tree WARNING expected before the orchestrator commits |
| `npm run release:pro` | 0. `OK: every rule passed`, `c733f828…eb9e63` (unchanged) |
| `bash scripts/plugin-check.sh` | 0. `gate result: pass`. A 0/0, A_repo 0/0, V 477/14, V_repo 477/14, K 3/0, K_repo 3/0, equal to the review; teardown complete. The script was not changed, so no planted control was re-run |
| `npm run check:prefix` | 0. `clean: 0 hits (1034 files scanned, 31 binary skipped)` |
| `npm run check:prefix -- --include-docs` | 1, as expected (psl-5-1's stratum): `73 hits in 16 files`, back to the recorded figure |
| `npm run check:free-source` | 0. `277 files scanned, 0 hits` |
| Live Yoast check | Pass, state restored (see L7) |
| `jq empty commands.json`; `yaml.safe_load` of `lessons/index.yaml` and the pipeline YAML | All parse |
| `git status --porcelain` | 30 modified and 5 untracked. Modified: this step's edits plus the two pre-existing files, `session-023.md` (now also my flips) and `handoffs/index.yaml` (the orchestrator's). Untracked: the new lesson, the review's report, the review and human-decision handoffs, and `screenshots/` (now also `review-fix-01-yoast-registered.png`). This handoff adds one more. `docs-site` and `marketing-site`: 0 lines |

**Closure-gate rule** (runtime source changed after the review's gate run): option (a), the full gate set was re-run. The changes are `GitHubUpdater.php` (shipped PHP), `src/integrations/yoast/index.ts` (a comment) and the build scripts. Both PHP suites, both Vitest suites, both builds, both release chains, Plugin Check, the prefix sweeps and the live Yoast check are all green above. No Playwright project was in the review's gate set, and none was run.

Transient state, all restored: `build/` was rebuilt (gitignored), and `build/pcp-report.json` holds a real run. Yoast on the free site is inactive again. The php-cli container's three probe files under `/tmp` were deleted by explicit path. The agent-browser session is closed.

## Files changed

- Code and tests:
  - `site/web/app/plugins/section-editor-kit/includes/Updater/GitHubUpdater.php`;
  - `site/web/app/plugins/section-editor-kit/tests/fixtures/update-json/cases.json`;
  - `scripts/{build-update-json.mjs, build-update-json.test.ts, check-package.mjs, check-package.test.ts, package-free.mjs, check-prefix-sweep.test.ts}`;
  - `src/integrations/yoast/index.ts`.
- Rename contract: `scripts/prefix-rename/allowlist.yaml`.
- Chapters: `operations/{release-free.md, release-pro.md, launch.md, accounts.md}`.
- Records:
  - `.context/praxis/config/commands.json`;
  - `.context/praxis/diagrams/architecture/release-pipeline.md`;
  - `.context/praxis/specs/public-source-launch/progress/session-023.md`;
  - `tasks/psl-3-review/handoffs/screenshots/review-fix-01-yoast-registered.png`;
  - this handoff.
- Lessons: `.context/praxis/lessons/{index.yaml, line-number-anchors-couple-every-edit-above-them.md (new), runbook-corrections-follow-the-record.md, rehearse-by-identity-independent-values.md, cross-source-schema-parity.md, defer-to-a-successor-owner-not-the-closure-task.md}`.
- Templates:
  - `.context/praxis/templates/{composition-diagram.md, documentation/standard.md, evaluator/prompt.md, generator/node-build-script.md, generator/product-docs-content.md, base/irreversible-operation-pipeline.yaml}`;
  - `.frameworks/praxis/routes/create-next-tasks/SKILL.md`.
- Pre-existing and not mine: `tasks/psl-3-review/handoffs/index.yaml` and the untracked review artefacts. This step did not register itself in `handoffs/index.yaml`; the orchestrator registers handoffs.

Nothing was staged or committed.

## Recommendation

No re-review is needed for findings of this size. Next: the orchestrator runs L6 (mermaid-cli on both diagrams), then the documentation step. That step should read this handoff's "Sign-off answers" and "Coordination notes" sections.
