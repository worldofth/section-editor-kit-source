# Code Review: public-source-launch - Phase 3: Channel builds, updater, free 1.0.1

## Summary

Phase 3 made one free source tree produce two artifacts and shipped the first public artefact of this spec.

- **Channels.** `github` carries the `Update URI` header and `includes/Updater/`; `wporg` carries neither (psl-3-1).
- **New gate rules.** The free gate gained go-live W-4's `vendor-tree` and `inclusion` rules (psl-3-2).
- **Updater.** A self-contained GitHub updater on `update_plugins_github.com` and `plugins_api` (psl-3-3).
- **Release tooling.** `release:free` writes a deterministic `update.json` (psl-3-4).
- **Yoast.** The bridge now registers on a normal load (psl-3-4a).
- **Versions.** Free moved to 1.0.1 and Pro's minimum moved with it (psl-3-5).
- **Release.** Free 1.0.1 is published on the mirror as an immutable release with two assets (psl-3-6).

The release itself is sound, and I reproduced it from today's tree:

- `npm run release:free` at HEAD rebuilt the published ZIP byte for byte (`5c5346f7…a61842`). It also rebuilt `update.json` (`5628f9bf…09f950`) and the wporg ZIP (`5d432c84…62644c`). No shipped input changed since the release commit `f3e071fb`.
- The served assets, the mirror clone and a fresh sandbox install agree with the record. The sandbox install from the stable URL read `no_update 1.0.1`, and `plugins_api` answered.
- The channel contract holds by content. All 18 gate-scope probes matched their pre-written expectations.

Two gates are red at HEAD. Neither was caught, because no Phase 3 task ran them after the change that broke them:

- **The full Vitest run fails one test.** psl-3-6's documentation step edited `operations/release-free.md` and moved a line that an allowlist `example:` pointer names (H1).
- **`npm run check:prefix` reports 4 hits.** psl-3-5's 1.0.1 changelog entry and Upgrade Notice name `sek()` and `sek_render_sections()` on purpose, and no allowlist rule covers them (H2). Spec acceptance criterion 3 is therefore UNMET at HEAD.

I also found a validation gap in the updater (M1). A package URL with dot-segments after the tag passes both validators. WordPress's HTTP layer then normalises the URL to a path outside the repo prefix. A4 and A7 are terminal and supported.

## Changes Overview

Phase range `64fcd909..c2cec3c5` (10 commits). Outside `.context/`: 30 files, +6509/−303 (`git diff --stat 64fcd909..HEAD -- . ':!.context'`).

| File | Changes | Assessment |
|---|---|---|
| `scripts/package-free.mjs` (+ test) | +422 / +214: `channelRules`, `channelOutputs`, `filterKeptForChannel`, `insertChannelHeader`, `requiredPaths` | PASS (stale header comment `:48-49`, L1) |
| `scripts/check-package.mjs` (+ test) | +1009 / +1411: `updater`, `vendor-tree`, `inclusion`, channel-aware `main-file`; Tier A 64 → 95 (`f3e071fb`) | PASS (stale comments `:191`, `:1297-1298`, L1; stale test title `check-package.test.ts:1026`, L2) |
| `scripts/build-update-json.mjs` (+ test) | +510 / +1224, new | PASS (validator gap shared with PHP, M1) |
| `FREE/includes/Updater/GitHubUpdater.php` (+ test, `cases.json`) | +329 / +581 / +429, new | WARN (M1) |
| `FREE/section-editor-kit.php`, `readme.txt`, `.pot`, `DocsLinksTest.php` | 1.0.1; `SEKEDITOR_PLUGIN_FILE` plus the guarded loader; changelog and Upgrade Notice | WARN (readme names old identifiers that no allowlist rule covers, H2) |
| `PRO/section-editor-kit-pro.php`, `VersionGateTest.php` | minimum 1.0.1, own version 1.0.0 | PASS |
| `src/integrations/yoast/index.ts` (+ test) | event on `window` plus a bounded poll, registered once | PASS (duplicate banner `:219`, L7) |
| `src/editor/bootstrap.test.tsx` | root unmount in `afterEach` (psl-3-2 D2) | PASS |
| `package.json`, `plugin-check.sh`, `assemble-release-mirror.mjs`, `pro-sandbox.sh`, `Makefile`, `release-mirror/*` | five-step `release:free`; channel paths | PASS |
| `scripts/prefix-rename/allowlist.yaml` | three pointer moves (`:71` ×2, `:111`) | FAIL (`:111` stale since `c2cec3c5`, H1) |
| `operations/release-free.md`, `release-pro.md`, `release-wporg-svn.md`, `README.md` | two channels, two assets, seven run corrections plus D1, `unrun_blocks: [D, F, N]` | PASS (Block M order note, L5; Block D step 4 count text, L2) |
| `docs-site` `4854cb1` `changelog.mdx` | 1.0.1 entry | PASS (2 more docs-stratum `check:prefix` hits, covered by H2's fix) |
| `f3e071fb [release]` (out-of-pipeline prefix, chapter-prescribed Block E commit) | Tier A refresh and the inverted test | PASS (stale test title, L2) |
| `48a1c937 [ce]` | task creation | PASS |

The out-of-pipeline sweep found nothing unexpected:

- Monorepo, `git log --oneline 48a1c937~1..HEAD | rg -v '\[psl-'`: 2 lines. `48a1c937 [ce]` is task creation. `f3e071fb [release]` is release-free.md Block E's own commit, reviewed above.
- docs-site since 2026-11-26: only `4854cb1 [psl-3-5]`.
- marketing-site: no commits.

## Validation Results

Run sequentially on 2026-11-27, each exit read off the command. Logs are in the review's scratch dir.

| Check | Status | Notes |
|---|---|---|
| Docker preflight | PASS | `make up` and `make isAccessible`, both sites, exit 0 |
| Type-check / type-check:pro | PASS | exit 0 / 0 |
| Lint | PASS | exit 0 |
| Tests (Vitest free) | **FAIL** | exit 1: 136 files, **3446/3447**. `check-prefix-sweep.test.ts > every allowlist example is a real tracked line …` fails with `heredoc-labels example operations/release-free.md:164: expected false to be true` (H1). Count = psl-3-4's 3439 + psl-3-4a's 8. |
| Tests (Vitest Pro) | PASS | 17 files, 163 tests |
| `make test` | PASS | free `Tests: 939, Assertions: 8400, Skipped: 1`; premium `OK (342 tests, 1736 assertions)`. Equals psl-3-5 and psl-3-6 Block B. |
| `make check-pot` | PASS | both `.pot` up to date |
| `release:free` | PASS | both `OK: every rule passed`. github `5c5346f7…a61842`, wporg `5d432c84…62644c`, `update.json` `5628f9bf…09f950`: equal to `execute-result-1.md` `release_sha256`, `wporg_sha256`, `update_json_sha256`. A second `build:update-json` gave the same sha (deterministic). |
| `release:pro` | PASS | `OK: every rule passed`, `c733f828…eb9e63`. Differs from psl-3-1's P0 `c80e25ba…`, explained under Observations O5. |
| `plugin-check.sh` (real, run twice) | PASS | exit 0; A 0/0, A_repo 0/0, V 477/14, V_repo 477/14, K 3/0, K_repo 3/0. Equals the baseline. |
| Plugin Check planted control | PASS | `Update URI` line in a scratch wporg copy: exit 1, `plugin_updater_detected` in A, A_repo, V, V_repo. A real run followed. |
| `check:prefix` | **FAIL** | exit 1: `FAILED: 4 hits in 1 file` (`readme.txt:121`, `:133`; `fn-sek`, `fn-sek-render-sections`) (H2) |
| `check:prefix --include-docs` | FAIL (docs stratum is psl-5-1's) | 79 hits in 18 files. The recorded figure is 73/16; the 6 extra are H2's 4 plus `changelog.mdx:23` ×2. |
| `check:free-source` | PASS | 277 files, 0 hits |
| docs-site build / test | PASS | 36 pages / 6 files, 176 tests |

The evaluators' recorded values differ from mine only in the two red gates. In both cases the gate went red after the last run that included it:

- `check-prefix-sweep.test.ts` was green at psl-3-4 and broke at `c2cec3c5`.
- `check:prefix` last ran green at psl-2-review. No Phase 3 task listed it, and `7f715d14` added the hits.

## What's Good

- **The release is the build.** Three identity-independent comparisons (digests, a content tree hash, a git tree) matched across:
  - the generator, the evaluator and the maker's run, across an overnight machine restart;
  - the verifier's public reads;
  - today's rebuild.

  `last_updated` is taken from the last commit that touched the plugin path, never the clock. That is what kept `update.json` reproducible through the Block E bookkeeping commit.
- **Channel differences are data.** `channelRules()` is read by the packager, the checker, `inclusion` and the classmap. No channel name is compared anywhere in the checker.
- **The gate headers state their own scope.** I ran 18 probes from the stated unread classes and accepted gap, each with its expectation written first, and every one matched:
  - a stray `vendor/acme/evil.php` fires `vendor-tree`;
  - a loader `require` fires `vendor-tree`;
  - a github copy without `GitHubUpdater.php` fires `updater` + `vendor-tree`;
  - an untracked `includes/` PHP file fires `inclusion` alone, by the CLI too;
  - a pattern in `dist/*.js`, in an `.inc` file, past 8 KB or inside `vendor/symfony/yaml` fires nothing, as designed;
  - the `eval('')` accepted gap passes.
- **The updater matches core.** It matches WordPress 7.1.2's `wp_update_plugins()` Update URI block (`update.php:508-583`) on every point I checked:
  - the basename guard returns the first argument by identity, for both `false` and a non-false array, which I re-proved in the sandbox;
  - TTLs are 12 h and 1 h, and a failure is cached as its own value;
  - `force-check` requires `update_plugins`;
  - host equality is exact, and the semver check is anchored with `\A…\z`;
  - `wp_kses_post` runs on both sections;
  - exactly two filters are registered (`$wp_filter` count 1 each in the sandbox).
- **Plugin Check patterns are transcribed from the installed source.** All 11 patterns plus the file pattern match `Plugin_Updater_Check.php` 2.1.0 lines 157, 190-197 and 233-235 one by one, case flags included (`i` on 193, 194, 234, 235). The plan's `auto_update_plugin\b` was rejected for the installed `#auto_update_plugin#`.
- **psl-3-4a fixed two independent defects.** Both were read from Yoast 27.6's minified `post-edit.js` and jQuery 3.7.1: the early return, and the `document`-bound listener. On a plain load I saw `WPComponentEditor` registered and two `render-content/4` requests (screenshot `review-01-yoast-registered.png`).
- **The release chapter took every run correction.** All seven corrections and D1 are in the chapter's current text at the lines session-023 names. `unrun_blocks: [D, F, N]` follows the README rule.

---

## Section 1: Code Findings

Every numbered finding is a change review-fix makes by default. Remediation note, the first line of every fix: **a defect in the published 1.0.1 is never fixed by re-cutting it.** Nothing below edits the release or a shipped readme byte. A fix to shipped source reaches users in the next release (1.0.2), which is a task-creating answer.

### Critical (C)

None.

### High (H)

**H1. The full Vitest run is red at HEAD: an allowlist `example:` pointer went stale when psl-3-6's documentation step edited the release chapter.**

- **Where:** `scripts/prefix-rename/allowlist.yaml:111` (`heredoc-labels`, `example: operations/release-free.md:164`).
- **What happened:**
  - Commit `c2cec3c5` applied chapter correction 1 (Block D step 1). It added two lines at `operations/release-free.md:151-154`, which moved `cat > "$tmp/tier-a.mjs" <<'SEK_TIER_A_EOF'` from `:164` to `:166`.
  - `check-prefix-sweep.test.ts` ("every allowlist example is a real tracked line its pattern matches") now fails.
  - session-023 § Validations says "This step ran no tests and no builds", so the commit landed red. This breaks the non-prescribed universal lesson `test-failures-never-out-of-scope`.
  - It is the fourth time this phase that the allowlist's line-number anchor broke on an unrelated edit (psl-3-1 D1, psl-3-2 D1, psl-3-4 D1, now this).
- **Failure scenario:** any agent's next `npm run test -- --run` exits 1, and under the maker's rule that makes the next task (psl-4-1) inherit a red baseline.
- **Fix:** set the pointer to `operations/release-free.md:166`. Re-run `npm run test -- --run` (expect 3447/3447) and `npm run check:prefix -- --slice psl-2-6` or the full sweep. M2 removes the class.

**H2. `npm run check:prefix` is red at HEAD: the 1.0.1 changelog entry and Upgrade Notice name the old functions, and no allowlist rule covers them.**

- **Where:** `FREE/readme.txt:121` and `:133`, both reading "… calls `` `sek()` `` or `` `sek_render_sections()` ` …". Introduced by `7f715d14` (psl-3-5).
- **Why no one saw it:** psl-3-5's validations (`php-test, check-pot, release-free, plugin-check, docs-build, docs-test`) and psl-3-6's (`release-free`) omit `check-prefix`. The Vitest `check-prefix-sweep.test.ts` checks allowlist examples, not the tree-wide zero-hit result.
- **The prose is correct.** It is the D7 "no compatibility layer" notice and must name the old calls. It shipped in 1.0.1 and must not be edited: the readme is a shipped input.
- **Failure scenario:**
  - Spec acceptance criterion 3 ("the rename sweep returns zero hits outside the allowlist") reads UNMET at HEAD.
  - psl-5-1 now meets 79 docs-stratum hits instead of the recorded 73 (`changelog.mdx:23` adds 2). It could "fix" the changelog by renaming old names that must stay.
- **Fix:**
  - Add one allowlist rule with a context-anchored pattern covering the three changelog lines. For example, `` id: rename-notice-old-calls ``, pattern `` `sek\(\)` or `sek_render_sections\(\)` ``, reason "the 1.0.1 changelog and Upgrade Notice name the pre-rename calls on purpose (D7: no compatibility layer)", example `site/web/app/plugins/section-editor-kit/readme.txt:121`.
  - The pattern carries backticks and " or ", so it does not match any mapping row's bare `old` form. That keeps the allowlist invariant `check-prefix-sweep.test.ts` asserts.
  - Then `npm run check:prefix` should exit 0 (`clean: 0 hits`) and `--include-docs` should read 73 hits in 16 files again.
  - Run the full Vitest run too.

### Medium (M)

**M1. The package-URL validation can be bypassed with dot-segments after the tag, and both validators accept it.**

- **Where:** `FREE/includes/Updater/GitHubUpdater.php:220-227` and the port in `scripts/build-update-json.mjs` `validateManifest`.
- **The gap:**
  - `validate()` checks `str_starts_with($path, PACKAGE_PATH_PREFIX)` and that the next segment equals `version`. Nothing after the tag is checked.
  - Probed in the free php-cli container, `…/releases/download/1.0.1/../../../../../attacker/repo/releases/download/1.0.1/evil.zip` returns `NULL` (valid). The `%2e%2e` form returns `NULL` too. The JS port returns `null` for both (parity holds; correctness does not).
  - WordPress's HTTP layer normalises the URL: `WpOrg\Requests\Iri` runs `remove_dot_segments` (`Requests/src/Iri.php:974`, applied at `Requests.php:692`). Core's `download_url()` therefore fetches `https://github.com/attacker/repo/…`.
  - The spec requirement ("path starting `/worldofth/section-editor-kit/releases/download/`") is met as a string, but not as the request the consumer makes.
  - session-018 says the tag check "also catches traversal". That holds only for traversal before the tag (`cases.json:343`).
- **Threat:** low. The manifest is the maker's own immutable release asset over TLS. The validator is defence in depth against a wrong or tampered manifest, and in that role it has a hole.
- **Fix (source; ships in the next release):**
  - In both validators, require the exact path `PACKAGE_PATH_PREFIX . version . '/section-editor-kit.zip'` (the only form the generator writes). The alternative is to reject any `.`/`..` segment and any `%2e`. Answer `bad-package-path`.
  - Add `cases.json` rows for the raw and percent-encoded forms, so PHPUnit and Vitest both pin them.
  - Regenerate any Vitest differential table row whose recorded PHP answer changes.
  - psl-4-2's reproducibility gate compares `dist/` only (`project-plan.md:442`), so this PHP and script change does not disturb it. The current tree's github ZIP will no longer equal the 1.0.1 asset, so anyone repeating "the release is the build" must do it at `f3e071fb`.
- **Opt-out:** route it to `follow-up.md` for the next release.

**M2. The allowlist's line-number `example:` anchors break on any edit above the pointed line. Decide the scheme. (Closes `[psl-3-1 → psl-3-review]` allowlist note, `session-023.md:150`.)**

- **Evidence:** four breaks in one phase, each discovered only in a full-suite run after the release builds:
  - psl-3-1 D1 (`check-package.mjs:90` → `:174`);
  - psl-3-2 D1 (`:174` → `:295`);
  - psl-3-4 D1 (`release-free.md:162` → `:164`);
  - H1 (`:164` → `:166`).

  Three of Phase 3's five budget-counted deviations are this one class.
- **Fix (decision: adopt a content anchor):**
  - Change `example:` to `file` plus a literal line excerpt (for example `example: operations/release-free.md :: cat > "$tmp/tier-a.mjs" <<'SEK_TIER_A_EOF'`).
  - Teach `check-prefix-sweep.test.ts` to find the excerpt in the tracked file and apply the pattern to that line.
  - Migrate every existing example once.
  - Note in the allowlist header that the excerpt must be unique in its file.
- **Opt-out:** keep line numbers and rely on Section 3 Rec 3 (every step that edits a tracked file runs the tests that read it).

### Low (L)

**L1. Three header comments in the packager and checker still describe the pre-psl-3-4 state. (Closes `[psl-3-4 → psl-3-review]` header note, `session-023.md:134`.)**

- `scripts/check-package.mjs:191` says "(github: none until psl-3-4)". The list holds `includes/Updater/GitHubUpdater.php` (`package-free.mjs:304`).
- `check-package.mjs:1297-1298` says the override exists "while the real github list is empty".
- `scripts/package-free.mjs:48-49` says the wporg ZIP is "byte-identical to the pre-channel build/section-editor-kit.zip" because there is "no includes/Updater/ in the source yet".

**Fix:** reword each in place, keeping each comment's line count so `allowlist.yaml:71` (`check-package.mjs:295`) does not move. Re-run `check-prefix-sweep.test.ts`.

**L2. The Tier A count is stale in a test title and in the chapter.**

- `scripts/check-package.test.ts:1026` reads `it('loads all 64 Tier A names …')` but asserts 95 (`f3e071fb`).
- `operations/release-free.md:210` (Block D step 4) still quotes `toHaveLength(64)` and `size).toBe(64)` as the assertions to raise.

**Fix:** make the title count-free ("loads every Tier A name …") or say 95. In the chapter, write the assertions as `toHaveLength(<current count>)` in the same line, so no line moves. Block D is already in `unrun_blocks`.

**L3. Seven chapter lines still point at `.context/praxis/specs/go-live/`, which no longer exists. (Closes `[psl-3-4 → psl-3-review]` path note, `session-023.md:132`.)**

`rg -n -F 'specs/go-live/' operations/` lists `launch.md:26`, `release-pro.md:27` and `accounts.md:25,26,29,130,502`. The tree has only `.context/praxis/specs/archive/go-live`.

**Fix:** replace in place with `.context/praxis/specs/archive/go-live/`, so no line count changes. `launch.md` is run in Phase 6.

**L4. A live key point in `release-pipeline.md` still names the legacy build path.**

`.context/praxis/diagrams/architecture/release-pipeline.md:250` (key point "The GitHub release is a solid stage…") says `npm run mirror:free -- <working copy>` turns `build/section-editor-kit/` into the public repo's file set. The assembler reads `build/github/section-editor-kit/`, and the fence's M_ASSEMBLE node already says so.

**Fix:** a prose edit outside the fence: name `build/github/section-editor-kit/`, and keep the 1.0.0 figures as dated history.

**L5. Block M does not tell the maker to confirm Block L first. (Closes `[psl-3-6 → psl-3-review]` Block M note, `session-023.md:116`.)**

At 1.0.1 the maker ran Block M before Block L. The `rev-parse "$tag^{commit}"` guard stopped it with nothing pushed (`execute-result-1.md:230-237`). The guard works, but the chapter can save the round trip.

**Fix:** add one prose sentence to Block M's opening (`operations/release-free.md` after `:546`): run it only after Block L's last line printed the signed tag pointing at the Block J commit. It is prose, not a command, so `unrun_blocks` is unchanged. The new line moves lines below `:546` only; no allowlist example points there, but run `check-prefix-sweep.test.ts` anyway.

**L6. Two fence-edited diagrams have never been rendered. (Closes `[psl-3-2 → psl-3-review]` (`session-023.md:142`) and `[psl-3-1 → psl-3-review]` (`session-023.md:152`).)**

- `release-pipeline.md`: psl-3-2's additions plus psl-3-6's full redraw.
- `go-live-topology.md`: psl-3-1's FREEART label.

My read of `git show c2cec3c5 -- release-pipeline.md` finds the quoting and brackets balanced, a `direction TB` inside the new `upd` subgraph, and no semicolon, raw angle bracket or pipe inside a new label. No node id was removed.

**Fix (main thread or maker; never a dispatched step):** `npx --yes @mermaid-js/mermaid-cli -i .context/praxis/diagrams/architecture/release-pipeline.md -o <scratch>/release-pipeline.svg` and the same for `go-live-topology.md`. Record both exit codes. No fence change is expected.

**L7. A duplicate `// ─── Bootstrap IIFE ───` banner labels nothing. (Part of `[psl-3-4a → psl-3-review]`, `session-023.md:130`; the handle half is a sign-off point.)**

`src/integrations/yoast/index.ts:219` is followed directly by `// ─── Registration (exactly once) ───` at `:221`. The real IIFE banner is at `:286`.

**Fix:** delete line 219. Then rebuild with `npm run build:free` and confirm the Yoast chunk name and bytes are unchanged (`yoastIntegration-B_P2_rdm.js`). Comments are minified away, which keeps psl-4-2's `dist/` comparison against 1.0.1 intact. If the bytes do move, revert and leave the banner.

### Observations (no action)

- **O1. Channel diff shape.** `diff -rq build/wporg/section-editor-kit build/github/section-editor-kit` shows four entries:
  - `includes/Updater/` only in github;
  - the main file, differing by exactly the `Update URI` line;
  - `autoload_classmap.php` and `autoload_static.php`, each differing by exactly the `SEKEditor\Updater\GitHubUpdater` row.

  The classmap rows follow from `--classmap-authoritative` over the channel's own tree, so "exactly one file differs" (psl-3-1's statement, made before the updater existed) is now four entries by design.
- **O2. `last_updated` is the plugin-path commit date, not the release date.** `update.json` reads `2026-11-26T14:21:52Z` (commit `7f715d14`); the release was published 2026-11-27. This departs from the spec Data Models wording ("release date") and is the task-creation decision "update.json is deterministic per plugin tree", implemented as decided.
- **O3. Decided scope implemented as decided:** D8, D9, D10 and D7; D2 (Pro own version 1.0.0, minimum 1.0.1, both active on the premium site); P4; `requiredPaths` turned on by psl-3-4; the free-owned `vendor-tree` (no `check-package-pro.mjs` import); psl-3-3's shared fixture (27 cases, both runners); psl-3-4's wider chapter sweep (only the dated `release-wporg-svn.md:549` keeps the legacy path); psl-3-4a inserted; the widened validations on psl-3-1 and psl-3-5.
- **O4. The version gate held.** `wp plugin list` on the premium site: `section-editor-kit active 1.0.1`, `section-editor-kit-pro active 1.0.0`. `wp eval` prints `SEKEDITOR_VERSION 1.0.1`, `SEKEDITORP_REQUIRES_SEKEDITOR_VERSION 1.0.1`, `SEKEDITORP_VERSION 1.0.0`. `Tested up to: 7.1` follows decision 3: the latest offer is still `7.1.5` today. Hand-offs exist at `[psl-3-5 → psl-6-4 (follow-up.md)]` and `[psl-3-6 → psl-6-4 (follow-up.md)]`.
- **O5. The Pro artefact moved for Pro-side reasons only.** `release:pro` gives `c733f828…eb9e63`, not psl-3-1's P0 `c80e25ba…`. Since `2150ee34`, two Pro inputs changed: psl-3-5's Pro header and constant (D2), and psl-3-4a's `src/integrations/yoast/index.ts` (Option A: Pro's bundle contains free `src/`). No free-only change moved it. Pro Vitest 163/163 and PHPUnit 342 are green.
- **O6. A3 watch points held in the real run.** A and A_repo report 0 items. V and V_repo have exactly one first-party item, the accepted `InvalidPrefixPassed` "sekeditor/theme" WARNING at `includes/AdminPages.php:1`. No `plugin_updater_detected`, `update_modification_detected` or `inlined_react_dom` item appears in any pass. A3 stays `Refined`; A2, A5 and A6 stay `Pending`.
- **O7. The deviation trigger fired; no re-plan is needed.** Four Phase 3 tasks deviated (psl-3-1, psl-3-2, psl-3-4, psl-3-6), so the spec's review trigger "three or more tasks deviate from plan" fired. `meta.deviation_tracking` reconciles: 12 budget-counted entries (`rg -c 'budget_counted: true'` 13 minus the comment line) and 7 sanctioned (8 minus the comment line), matching `current_count: 12` and `sanctioned_count: 7`. Phase 3 contributes 5 counted entries (3-1 ×1, 3-2 ×2, 3-4 ×1, 3-6 ×1). No re-plan is needed, because three of the five are one systemic class (M2) and the other two are one-offs (a jsdom teardown race, a Tier A test premise). The budget sits at 12 against the 6-13 band with Phases 4 to 6 ahead, so M2 matters for the remaining headroom.
- **O8. A stray October file in `build/`.** `build/section-editor-kit-pro-1.0.1-test.zip` (2026-10-14, gl-2-4's sandbox test build) is gitignored and harmless.

### Process Observations

#### Common Friction Points

- **Oversized coordination-note sweeps.** The re-carry register grew to 28 open tokens per session, and `rg` over `progress/` produced 50 to 142 KB outputs that were persisted to file. This hit the documentation steps of psl-3-1, 3-3, 3-4a, 3-5 and 3-6. Verbatim re-carry by script also inserted empty strings twice (perl `$ENV{}` on an unexported variable: psl-3-2, psl-3-4a docs).
- **Read-cap truncation** of `deviation.md`, `general.md`, `lessons/index.yaml` and the release chapter: psl-3-1 docs, psl-3-3 gen, psl-3-5 gen, psl-3-6 gen. The `offset 1 limit 301` split pointer in `documentation/standard.md` is off by the Step 4 boundary (psl-3-1 docs reflection).
- **The allowlist pointer:** psl-3-1 gen, psl-3-2 gen, psl-3-4 session, and now H1.
- **`rg` over `commands.json`** dumps whole note strings: psl-3-4a gen and eval. `jq` is the fix.
- **zsh hazards:** psl-3-4 eval, psl-3-6 docs. `pkill -f` matched its own shell: psl-3-4 gen and eval.
- **Scratch location:** Vitest mutants must live under `src/` (psl-3-4a gen and eval); `/tmp` was lost on restart (psl-3-6 execute).

#### Effective Patterns

- Reading the installed framework source before writing a rule or a stub: Plugin Check 2.1.0, core `update.php` and `plugin-install.php` (which led to `external => true`), Yoast `post-edit.js` and jQuery 3.7.1.
- Code mutants with a `cp -p` backup and `cmp` restore. Every mutation row with its expectation written first.
- Generated differentials against PHP's recorded answers, with a checked accept/reject mix and a valid control row (the psl-3-4 retry).
- Writing growing outputs to files before reading them (pipefail).
- Port-keyed sandbox teardown (psl-3-3, psl-3-6, and this review).
- The rehearse-then-compare design: three comparisons on identity-independent values.

#### Prompt Improvement Recommendations

The template-level ones are in Section 3. Task-level ones from the reflections:

- name "the first bash fence under Block B" (psl-3-5);
- label task-creation counts "at HEAD `<sha>`" (psl-3-6 gen read 14 commits against an unlabelled 11);
- tell the evaluator the host has no php (psl-3-3);
- name the scratch-mutant directory (psl-3-4a).

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

| Task | Prescribed | Self-report (session) | Code evidence |
|---|---|---|---|
| psl-3-1 | enumerate-then-reconcile, one-mutant, subprocess-args, schema-generation-invariant, verify-framework-specifics | all five, plus test-failures-never-out-of-scope (D1) | **Confirmed.** Pattern table transcribed with a re-read test; 11 mutation rows; no new subprocess; legacy outputs deleted, not moved. |
| psl-3-2 | git-listed-packagers, enumerate-then-reconcile, one-mutant | all three, plus test-failures (D2), subprocess | **Confirmed.** `inclusion` walks the disk; my P4 and I1 to I4 probes behave as the header states. |
| psl-3-3 | one-mutant, verify-framework-specifics, prefer-escaping, cross-source-parity | all four | **Confirmed**, but cross-source parity proved agreement, not conformance to the consumer: both validators share M1's gap. |
| psl-3-4 | cross-source-parity, subprocess-args, runbook-corrections, pipefail | all four, plus verify-framework-specifics at the retry | **Confirmed.** The three failures came from the parity lesson's untested axis (port length), not from ignoring it. |
| psl-3-4a | bundle-rebuild, module-store ordering, one-mutant, verify-framework-specifics | all four | **Confirmed.** I rebuilt today and the live registration holds. |
| psl-3-5 | wp-cross-plugin-hook-contract, schema-generation-invariant, premium-suite-default | all three | **Confirmed.** Edit order free first, both active, `.pot` via `make make-pot`. Not prescribed and not run: the spec's completeness gate `check:prefix` (H2). |
| psl-3-6 | rehearse-by-identity, agent-git-discipline, live-checks-served-bytes, port-keyed, maker-run-fences, flip-avl, pipefail | all seven | **Confirmed** (my rebuild and served reads agree). **Violated, not prescribed:** `test-failures-never-out-of-scope`. The documentation step edited a file a test reads and committed without running the suite (H1). |

Lessons that demonstrably prevented a known mistake:

- `verify-framework-specifics-against-installed-source`: the `auto_update_plugin` form; Yoast's `window`-targeted event; `external => true`; the port-length rule read from the installed `wp_parse_url`.
- `rehearse-by-identity-independent-values`: the comparisons survived a restart and a bookkeeping commit.
- `server-process-discovery-is-port-keyed`: three sandbox teardowns, all port-probed.

### Suggested Actions

1. **New lesson `line-number-anchors-couple-every-edit-above-them`** (category testing, weight 3).
   - **Rule:** a committed fixture that names a `file:line` couples every edit above that line in that file to an unrelated test. Anchor on content (a unique excerpt), or name the test in every prompt that edits the file.
   - **Evidence:** four breaks in Phase 3 (M2, H1), each surfacing only in a full-suite run after the release builds and Plugin Check. Three budget-counted deviations.
2. **Sharpen `runbook-corrections-follow-the-record`** (weight 3 → 4).
   - **Add:** "The correcting step's validation follows its edits: when it edits a tracked file, it runs the tests that read that file (here `check-prefix-sweep.test.ts` reads `operations/` lines) before handing back."
   - **Evidence:** H1, where psl-3-6's documentation step applied seven corrections, ran nothing, and the commit landed red.
3. **Sharpen `rehearse-by-identity-independent-values`** (weight 2 → 3).
   - **Add the facet:** "a rehearsed artefact carries no wall-clock value; derive any date from the inputs (the committer date of the last commit touching the shipped path), so a rehearsal digest equals the real run's even across a restart or a bookkeeping commit."
   - **Evidence:** psl-3-6 `compare_f` matched after the Block E commit and an overnight restart. psl-3-5's generator wrongly claimed the digest "changes on every run" and was corrected from the script's Determinism header.
4. **Sharpen `cross-source-schema-parity`** (weight 5, two facets).
   - **(a) Port of a third-party parser:** generate the differential over every axis, including lengths, from iteration 1, with a known-valid control row and a checked accept/reject mix. Evidence: psl-3-4's iterate, iterate, fail on the port-length axis (sessions 019 and 020).
   - **(b) Parity is not conformance:** two validators that agree can share a hole. Also judge the rule against what the downstream consumer actually does with the value (here WP Requests' dot-segment normalisation). Evidence: M1.
5. **Record the inserted-task route in `defer-to-a-successor-owner-not-the-closure-task`** (no weight change).
   - **Add:** "a note addressed to the next phase's task creation is acceptable when that creation step will run before the work is due; the first documentation step after insertion re-addresses it to the inserted task id."
   - **Evidence:** `[psl-2-review → psl-3 task creation]`. psl-3-4a was inserted, session-016 re-addressed the note to psl-3-4a and closed the original as superseded, and session-021 closed all five copies with the live check. The route worked end to end.
6. **No new lesson for "the successor turns on a gate entry the creator's file needs."** psl-3-1 left `requiredPaths` empty and psl-3-4 listed the file, so every task ended green. It worked cleanly, in one instance. It belongs in the paired-checker template shape (Section 3 Rec 8), not in the lessons corpus.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **psl-3-1** (`node-build-script.md`, 8hr)
  - **Prompt effectiveness:** high. One iteration, every attribute probed, consumer sweeps found rows the prompt did not list.
  - **Prompt issues:** the boundary list did not cover the allowlist pointer (D1).
  - **Validations:** correct and widened (`release-pro`).
- **psl-3-2** (`node-build-script.md`)
  - **Prompt effectiveness:** effective.
  - **Prompt issues:** D1 is the same pointer trap. D2 was a pre-existing flake the orchestrator correctly refused to pass.
  - **Validations:** fine.
- **psl-3-3** (`general.md` + `php-cross-source-parity.md`)
  - **Prompt effectiveness:** effective; the generator's open decisions (header check, `external`, tag check) were sound.
  - **Prompt issues:** the prompt asked for traversal protection but no fixture probed traversal after the tag (M1).
  - **Validations:** no browser step was needed until psl-3-6.
- **psl-3-4** (`node-build-script.md`)
  - **Prompt effectiveness:** three iterations failed on one class, a guardrail reset, then a pass.
  - **Prompt issues:** the prompt asserted JS/PHP reason-code identity "over the fixture", and no fact row covered `parse_url`'s port handling. The retry prompt also did not say that `cases.json` sits under the plugin path and so moves `last_updated`.
  - **Validations:** correct.
- **psl-3-4a** (`general.md`)
  - **Prompt effectiveness:** effective; the live check was specified and run twice.
- **psl-3-5** (`general.md` + `php-evaluator.md`)
  - **Prompt effectiveness:** effective.
  - **Validations:** missed `check-prefix` while the task wrote prose naming old identifiers (H2).
- **psl-3-6** (irreversible-operation pipeline)
  - **Prompt effectiveness:** the pipeline held. Rehearsal comparisons, guards and verification all worked.
  - **Prompt issues:** in the execute and verify prompts. Scratch fences went to `/tmp` and were lost on restart. The verify pattern assumed one space in `Update URI:`. The Thickbox iframe could not be targeted. `wp user create --prompt=user_pass` echoed the password. The documentation step ran no test after chapter edits (H1).

**Review loop (from the eight identical `task-creation-review-<n>.md` per round).** Four rounds; the loop rules held:

- Round 1 had a 141-row live-tree fact table (114 true, 12 false, 15 unverifiable) plus 17 proposed-fix rows.
- Rounds 2 to 4 were delta reviews with RESOLVED/UNRESOLVED/REGRESSED tables.
- The loop stopped at 0 High and 0 Medium.

One conformance gap: Step R1 item 13 says every fix text gets a PROPOSED row, but rounds 1 and 2 gave them only for High and Medium. Rounds 3 and 4 were caused entirely by unprobed Low fixes:

- R2-L7's wording "document-only trigger does not register" was false against jQuery 3.7.1 and became R3-H1.
- R2-L6 became R3-M1 and R3-M2.

Facts that proved wrong at execution and were absent from the fact table:

- the allowlist coupling;
- the port-length axis;
- the `Update URI` padding in the verify pattern;
- the Thickbox iframe;
- the `/tmp` lifetime.

None was marked TRUE.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|---|---|---|---|
| psl-3-1 | templates/base/standard-pipeline.yaml | node-build-script / prompt / standard, ~13 lines | none structural; D1 outside boundary |
| psl-3-2 | templates/base/standard-pipeline.yaml | node-build-script / prompt / standard, ~8 | evaluator pass overridden by the orchestrator for F1 (maker rule) |
| psl-3-3 | templates/base/standard-pipeline.yaml | general / php-cross-source-parity / standard, ~12 | none |
| psl-3-4 | templates/base/standard-pipeline.yaml | node-build-script / prompt / standard, ~12 | three-failures guardrail, maker reset, a retry section added to the generator prompt |
| psl-3-4a | templates/base/standard-pipeline.yaml | general / prompt / standard, ~9 | none |
| psl-3-5 | templates/base/standard-pipeline.yaml | general / php-evaluator / standard, ~9 | none |
| psl-3-6 | templates/base/irreversible-operation-pipeline.yaml | node-build-script / prompt / execute (main thread) / verify (prompt) / standard, ~14 | execute spanned two days and a restart; scratch moved to `build/release-run/` |

### Pattern Observations

- **Customisation candidates:**
  - `node-build-script.md` was customised in four tasks (3-1, 3-2, 3-4, 3-6) for channel-aware packaging and paired gates. Its § Paired Release-Gate Checker Shape has no channel or `requiredPaths` guidance (Rec 8).
  - `evaluator/prompt.md` was used as the verify template for a live plugin install. It has no live-install pattern (Rec 7).
- **Context removal candidates:** none observed.
- **Optional step candidates:** none. Every step ran in every task.
- **Handoff format candidates:** the coordination-note register's verbatim re-carry, 28 tokens per session and growing, costs every documentation step a large read and copy. That is a `documentation/standard.md` Step 3d concern for the full-spec review; no change is proposed here beyond noting the cost.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template:** `.context/praxis/templates/evaluator/prompt.md` § the "Gitignored build output is invisible to `rg`" callout (line 102).
- **Change:** replace the example path `build/section-editor-kit/` with `build/wporg/section-editor-kit/` (or `build/<channel>/section-editor-kit/`).
- **Evidence:** psl-3-1 removed the legacy path; note `[psl-3-1 → psl-3-review]` (`session-023.md:146`).
- **Rationale:** a reader copying the example sweeps a path that does not exist, and with `2>/dev/null` reads a false clean.

**Recommendation 2** (priority: medium)
- **Template:** `.context/praxis/templates/generator/product-docs-content.md` § the content-keyed gates bullet (line 33).
- **Change:** name `npm run release:free` (or `package:free -- --channel=wporg` then `check:package -- --channel=wporg`) instead of the bare `package:free` and `check:package`.
- **Evidence:** both bare commands now exit 1 and 2 (psl-3-1); note `[psl-3-1 → psl-3-review]` (`session-023.md:148`).
- **Rationale:** a docs task following the template line fails at its first gate.

**Recommendation 3** (priority: high)
- **Template:** `.context/praxis/templates/documentation/standard.md` § Step 3f: Runbook Chapter Corrections.
- **Change:** add item 5. "After applying the corrections, run the tests that read the edited files (in this project `npx vitest run scripts/check-prefix-sweep.test.ts`, whose allowlist examples point into `operations/`; when unsure, the full `npm run test -- --run`). A red result is fixed in this step, never handed back."
- **Evidence:** H1. psl-3-6's documentation step applied seven corrections, ran no test, and `c2cec3c5` left HEAD red.
- **Rationale:** Step 3f moved the edit boundary to follow the record (go-live phase-6-review) but left the validation behind. The step is the last writer before the commit.

**Recommendation 4** (priority: high)
- **Template:** `.frameworks/praxis/routes/create-next-tasks/SKILL.md` § Step 4 — Determine Validations Array.
- **Change:** add a bullet. "A spec-level completeness gate (one an acceptance criterion quantifies, e.g. this spec's `check-prefix`) joins the validations of every task that edits text in its domain (plugin readme, docs, any shipped prose), until the spec closes."
- **Evidence:** H2. psl-3-5 wrote old identifiers into the readme on purpose, and no later Phase 3 task ran `check:prefix`.
- **Rationale:** a zero-hit gate that only phase reviews run lets a correct, intended edit turn an acceptance criterion red unnoticed.

**Recommendation 5** (priority: medium)
- **Template:** `.context/praxis/templates/base/irreversible-operation-pipeline.yaml` § rule (f) (the `execute` decision: "each block written to a scratch file").
- **Change:** "each block written to a file in a repo-local gitignored directory (this project: `build/release-run/`), never the session scratchpad under `/tmp`: the gate can span sessions (rule (e)), and a restart clears `/tmp`."
- **Evidence:** psl-3-6 lost its Block A to D fences and logs overnight, and Block E's first attempt failed on a missing file (`execute-result-1.md:118`). Note `[psl-3-6 → psl-3-review]` (`session-023.md:114`).
- **Rationale:** the template already says the gate can span sessions; the scratch location contradicts it.

**Recommendation 6** (priority: low)
- **Template:** `.context/praxis/templates/base/irreversible-operation-pipeline.yaml` § the rehearsal rule (the clone-and-compare items around lines 28-91).
- **Change:** add a repeat-release note:
  - on an existing target, the rehearsal clones the public state and asserts its start tree equals the previous release's recorded tree;
  - expect a non-zero `removed` and `mirror files = files + removed`;
  - record which of the target-setup branches ran (empty remote, clone, existing working copy).
- **Evidence:** psl-3-6's rehearsal compared `clone_start_tree` = 1.0.0's `db6e9119…` and read 33 removed (449 = 416 + 33). The chapter needed two corrections (Block H third branch, Block I Pass) because only the first-release shape had been written.
- **Rationale:** the second run of an irreversible chapter is where first-run assumptions show.

**Recommendation 7** (priority: medium)
- **Template:** `.context/praxis/templates/evaluator/prompt.md` § Live served-bytes comparison (line 214); add a `#### Live install of a released plugin` sub-section.
- **Change:** the verifier's pattern for an installed-copy check:
  - install from the stable URL in a disposable WordPress, port-probed;
  - read updates in process (`delete_site_transient` then `wp_update_plugins()`, then the `update_plugins` transient's `response`/`no_update` entry for the basename);
  - call `plugins_api('plugin_information', …)` server side;
  - for a browser check, create a throwaway admin with a run-time password whose `wp user create` output goes to `/dev/null`, and open Thickbox details through the iframe URL (`plugin-install.php?tab=plugin-information&plugin=<slug>&section=<s>&TB_iframe=true`), since `snapshot -i` cannot target the iframe;
  - match a column-aligned header with `Update URI:\s+`.
- **Evidence:** psl-3-6 verify Lows 1 and 3, process-reflection-verify. This review repeated the in-process read in about 30 seconds. Note `[psl-3-6 → psl-3-review]` (`session-023.md:120`).
- **Rationale:** the pattern worked and its three snags are now known; the next release's verify should not rediscover them.

**Recommendation 8** (priority: medium)
- **Template:** `.context/praxis/templates/generator/node-build-script.md` § Paired Release-Gate Checker Shape.
- **Change:** add channel-aware gates:
  - one exported, frozen `channelRules(channel)` read by the packager, the checker and any later gate (no channel-name branch anywhere);
  - a gate requirement for a file a later task creates is a data entry (`requiredPaths`) left empty by the gate's author and turned on by the creator's successor, so every task ends green;
  - an unknown or missing channel fails closed with a named message.
  - Add the psl-3-1 note: `rg -F 'exec('` also matches `RegExp#exec`; use `String#match` so the subprocess sweep stays clean.
- **Evidence:** psl-3-1, psl-3-2 and psl-3-4 built on the shape without drift. My probes found no channel-name comparison and the `requiredPaths` control fired (P3).
- **Rationale:** a future `freemius` channel (spec D8) reuses it.

**Recommendation 9** (priority: medium)
- **Template:** `.frameworks/praxis/routes/create-next-tasks/SKILL.md` § Step R1 — Spawn Review Subagent, item 13.
- **Change:** state outright that item 13 covers every severity: "a Low's fix text gets its PROPOSED row too; an unprobed Low fix is the commonest source of a regression in the next round."
- **Evidence:** Phase 3 rounds 3 and 4 existed only because R2-L6 and R2-L7's fix texts were unprobed (R3-H1, R3-M1, R3-M2).
- **Rationale:** it would have saved two full review rounds across eight task folders.

---

## Phase 3-Specific Analyses

### Appendix A: Phase 3 closure under the AC Domain Rule

**(a) The Phase 3 goal, clause by clause**

| Clause | Verdict | Enumeration (command → members) |
|---|---|---|
| One tree produces a `github` build with `Update URI` and the updater | MET | `diff -rq build/wporg/section-editor-kit build/github/section-editor-kit` → 4 entries (O1). `rg -n 'Update URI' github main file` → 1 header line (`:14`). github files 413, wporg 412. |
| …and a `wporg` build with neither | MET | `rg -uu -g '*.php'` with the 11 patterns over `build/wporg/section-editor-kit` → 0 hits in 274 PHP files (github: 275) (positive control: `GitHubUpdater` in 3 github files). `find … -path '*Updater*'` → 0. classmap `updater` → 0. |
| The updater is tested | MET | `make test` free 939 (GitHubUpdaterTest 67 tests, 27 fixture cases). Sandbox re-run today: `no_update 1.0.1`, `plugins_api` OK, foreign passthrough by identity. |
| Release tooling writes `update.json` | MET | `package.json:14` five-step chain. Two `build:update-json` runs → one sha `5628f9bf…`. |
| Go-live W-4's two gates exist | MET | `vendor-tree` (RULE_NAMES) and `inclusion` (CLI_RULE_NAMES). 18 probes, 18 MATCH. |
| Free 1.0.1 is published on the mirror | MET | API `releases/latest` → `1.0.1`, `immutable: true`, 2 assets. |

**(b) Spec § Requirements → "Channel builds and the updater"**

| Bullet | Verdict | Evidence |
|---|---|---|
| 1. Both channels from one tree; the gate asserts per channel | MET | Probes P3 (github without updater → `updater`), P5 (wporg `Update URI` → `main-file`), U4b (wporg pattern in vendor → `updater`). Domain: 2 channels × {header, directory, patterns}. |
| 2. `update_plugins_github.com`, passthrough, cache 6-12 h / about 1 h, short timeout, `false` on failure, validation | MET-PROVISIONALLY | Basename, TTL (43200/3600), timeout 5 and `false` read in source and re-proved in the sandbox. The path check holds as a string prefix but is bypassable by dot-segments in the URL core fetches (M1). |
| 3. `plugins_api` for the slug, `wp_kses_post` on sections | MET | `GitHubUpdater.php:156-187`. Sandbox: `sections=description,changelog`, `has_script=0`, foreign slug passthrough by identity. |
| 4. Published with both assets; installed copy shows no update and "View details" | MET | API assets (2, digests equal). Verifier screenshots `verify-01..03`. My sandbox `no_update 1.0.1`, `update none`, `plugins_api` 1.0.1. |
| 5. Plugin Check on `wporg` green apart from `inlined_react_dom` | MET | A_repo 0 ERROR; no `inlined_react_dom` item in any pass (`jq` over `.passes[][]`, 0 members). |

**(c) Spec acceptance criteria 3 and 4**

- **AC3: UNMET at HEAD.**
  - The sweep clause fails: `npm run check:prefix` exits 1 with 4 hits in 1 file (1034 files scanned) (H2). It returns to MET when H2's rule lands.
  - The Plugin Check clause is MET: A and A_repo report 0 items, so no prefix finding and no ERROR. V and V_repo carry only the accepted "sekeditor/theme" WARNING.
  - The docs-site clause remains psl-5-1's: `--include-docs` 79 hits in 18 files today, 73/16 after H2.
- **AC4: MET.** Domain: the published release, the installed copy and the wporg build.
  - `update.json` attached: API asset list, 2 members.
  - The installed copy reports no update: the verifier's run plus my re-run.
  - "View details": the verifier's browser screenshots plus my server-side `plugins_api`.
  - The wporg build has no updater code (0 of 11 patterns plus the file pattern, 0 `Updater` entries in 475 ZIP entries per the verifier) and no foreign `Update URI` (0 header lines; the one `Update URI` text hit at `:31` is a prose comment that Plugin Check did not flag).

**(d) Spec Testing Strategy items for Phase 3**

| Item | Verdict | Proving handoffs |
|---|---|---|
| PHPUnit updater tests (guard, cache, force-check, fail-soft, validation, `plugins_api` shape) | MET | psl-3-3 `generator-result-1.md` (66 tests, 10 mutants), `evaluator-result-1.md` (A to H). psl-3-4 retry `cases.json` 27th case. Today: 939 free. |
| "Channel packaging rules" (listed under PHPUnit) | MET, as script tests | Implemented in Vitest (`package-free.test.ts`, `check-package.test.ts`), not PHPUnit: psl-3-1 and psl-3-2 generator and evaluator results. |
| The packager and check gate per channel | MET | psl-3-1 evaluator (11 rows), psl-3-2 evaluator (15 rows), psl-3-4 evaluator-result-1 (requiredPaths control). This review's 18 probes. |
| Plugin Check on the `wporg` build | MET | psl-3-1 to psl-3-6 runs (counts equal the baseline). psl-3-1 evaluator and this review's planted controls. |
| Live checks for the 1.0.1 release, reading served bytes | MET | psl-3-6 `execute-result-1.md` Block P, `verify-result-1.md` Phases 2 to 5, Appendix B below. |

### Appendix B: The published release, read from served bytes (2026-11-27)

| Fact | Probe today | Result |
|---|---|---|
| Release `latest` | `curl https://api.github.com/repos/worldofth/section-editor-kit/releases/latest` | 200. `tag_name 1.0.1`, name "Section Editor Kit 1.0.1", `draft false`, `prerelease false`, `immutable true`, `published_at 2026-11-27T09:36:50Z`, `target_commitish main` |
| Releases | `…/releases?per_page=10` | 2. `1.0.1` (zip + update.json), `1.0.0` (zip), both `immutable true` |
| Asset `section-editor-kit.zip` | API digest; stable URL `curl -sSIL`; download sha256 | 2018226 bytes, `sha256:5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842`. Chain `302 302 200`. Downloaded sha equal. |
| Asset `update.json` | same | 4005 bytes, `sha256:5628f9bfa84dd0b401349cafcd1afa1b1ab93ac25381db2aafbb6fae1509f950`. Chain `302 302 200`. Downloaded sha equal. |
| `update.json` fields | `jq` over the served file vs the served ZIP's header and readme | `version 1.0.1` (= `Version:` and `Stable tag`); `package …/releases/download/1.0.1/section-editor-kit.zip`; `url …/releases/tag/1.0.1`; `tested 7.1`, `requires 6.7`, `requires_php 8.2` (= readme and header); `last_updated 2026-11-26T14:21:52Z` (= committer date of `7f715d14`); `sha256` = the ZIP's; sections `changelog,description` |
| `package` URL | `curl -sSIL` + download | `302 200`; sha256 `5c5346f7…` (serves the asset's bytes) |
| Tags | `git ls-remote` | `1.0.1` tag object `c6562c56…` → `3261f0af…`; `1.0.0` `f0264bc4…` → `7ce46ec9…`; `HEAD` and `main` → `3261f0af…`. Nothing else. |
| Mirror commits | anonymous clone; API `commits` | 2 commits (`3261f0af` "Release 1.0.1", `7ce46ec9` "Release 1.0.0"). All author and committer emails `5920087+worldofth@users.noreply.github.com`. API `verified=true reason=valid` for both. Tag 1.0.1 annotated, tagger noreply. |
| Mirror tree | `git rev-parse HEAD^{tree}`; `ls-files` | `9f24ec4c5ce02432878389ba5fb0c89b5209e09d`; 416 tracked; `.github/` = CONTRIBUTING, README, SECURITY |
| Mirror vs asset | `diff -rq -x .git -x .github <clone> <unzipped asset>` | exit 0, 0 lines |
| Release is the build | `git log f3e071fb..HEAD -- <Block F inputs> scripts/build-update-json.mjs` → empty; `npm run release:free` | github ZIP `5c5346f7…` = asset; `update.json` `5628f9bf…` = asset; wporg ZIP `5d432c84…` = `wporg_sha256`. `diff -rq build/github/section-editor-kit <unzipped asset>` exit 0. |
| Monorepo release commit | `execute-result-1.md:10` | `f3e071fb24fbc8ebe215319ce42110788fc941ae` |
| Installed copy | `scripts/pro-sandbox.sh up`; `wp plugin install <stable zip URL> --activate`; `wp_update_plugins()`; `plugins_api`; `down` | 1.0.1 active; `no_update 1.0.1 slug=section-editor-kit id=https://github.com/worldofth/section-editor-kit`; cache `ok=true`; `plugins_api` "Section Editor Kit 1.0.1 external=true sections=description,changelog". Teardown: `down` exit 0, curl exit 7 on 8089, `ss` 0 lines, 0 containers. |

---

## Recommendation: REQUEST_CHANGES (review-fix: 11 items, ~small-medium; H1 and H2 restore green gates)

The release is right and reproducible, the updater behaves under core, and the channel gates catch what they claim. But two gates are red at HEAD, and the template names a red gate as REQUEST_CHANGES material. The fixes are small:

- **H1:** one pointer.
- **H2:** one allowlist rule. Neither touches a shipped byte.
- **M1:** a validator tightening in PHP, JS and the shared fixture. It ships in the next release and does not disturb psl-4-2's `dist/` comparison.
- **M2:** a test-harness anchor change.
- **L1 to L7:** comment, title, path, prose and render items. L6 belongs to the main thread.

None of the BLOCK conditions is present:

- no updater pattern, `Update URI` or `includes/Updater/` in the wporg build;
- the published bytes equal the recorded build;
- `update.json`'s package serves the asset;
- the installed 1.0.1 offers no update and its details answer;
- Pro is active and its artefact moved only for Pro-side inputs;
- every psl-3-6 chapter correction is applied;
- A4 and A7 are terminal with supporting evidence.

### Coordination-note disposition (sweep `rg -n 'COORDINATION-NOTE \((open|closed)' progress spec.md`)

The newest register is `session-023.md`: 28 open notes before this review. Older `(open)` copies in sessions 006 to 022 are superseded duplicates of these and are dispositioned with them. No note addressed to a Phase 3 implementation task is open anywhere (`rg -n '^COORDINATION-NOTE \(open\): \[[^]]*→ psl-3-(1|2|3|4|4a|5|6)\]' progress spec.md` → 0). `[psl-2-review → psl-3 task creation]` was closed by psl-3-4a (session-021).

| Note (session-023 line) | Disposition |
|---|---|
| `[psl-3-1 → psl-3-review]` evaluator/prompt.md:102 (:146) | Section 3 Rec 1; the documentation step closes it at sign-off |
| `[psl-3-1 → psl-3-review]` product-docs-content.md:33 (:148) | Section 3 Rec 2; closed at sign-off |
| `[psl-3-1 → psl-3-review]` allowlist anchoring (:150) | (b) M2; review-fix flips it |
| `[psl-3-1 → psl-3-review]` go-live-topology render (:152) | (b) L6 |
| `[psl-3-2 → psl-3-review]` release-pipeline render (:142) | (b) L6 |
| `[psl-3-4 → psl-3-review]` stale `specs/go-live/` paths (:132) | (b) L3 |
| `[psl-3-4 → psl-3-review]` stale header comments (:134) | (b) L1 |
| `[psl-3-4 → psl-3-review]` cases.json baseline (:136) | (a) **flipped by this review** to `(closed: phase-3-review)`: my counts match |
| `[psl-3-4a → psl-3-review]` Yoast handle and banner (:130) | banner (b) L7; handle is sign-off point 3; review-fix or documentation closes it after the decision |
| `[psl-3-6 → psl-3-review]` `/tmp` scratch (:114) | Section 3 Rec 5; closed at sign-off |
| `[psl-3-6 → psl-3-review]` Block M order (:116) | (b) L5 |
| `[psl-3-6 → psl-3-review]` Tier A 89 UI keys (:118) | (a) **flipped by this review**: Block D re-lists them at every release by design |
| `[psl-3-6 → psl-3-review]` verify template Lows (:120) | Section 3 Rec 7; closed at sign-off |
| `[psl-3-6 → psl-3-review]` `unrun_blocks` D, F, N (:122) | (a) **flipped by this review**: verified against the README rule |
| `[psl-3-6 → psl-4-2]`, `[psl-3-4 → psl-4-2]`, `[psl-3-1 → psl-4-2]`, `[psl-1-6 → psl-4-2]` (:112, :138, :144, :156) | (c) re-carry to psl-4-2. The two older digest notes are superseded by `:112`'s 1.0.1 reference, which today's rebuild confirms. |
| `[psl-1-6 → psl-4-1]` (:158) | (c) re-carry |
| `[psl-3-3 → psl-5-1]`, `[psl-1-review → psl-5-1]`, `[psl-2-3 → psl-5-1]`, `[psl-2-5 → psl-5-1]`, `[psl-2-7 → psl-5-1]` (:140, :160-166) | (c) re-carry. After H2, `--include-docs` should be back at 73/16; psl-5-1 must allowlist, not rename, `changelog.mdx:23`. |
| `[psl-3-6 → psl-6-4 (follow-up.md)]` ×2, `[psl-3-5 → psl-6-4 (follow-up.md)]`, `[psl-2-review → psl-6-4 (follow-up.md)]` (:110, :124, :128, :154) | post-spec owner tokens, confirmed; not re-carried by phase reviews |

### Sign-off points for the human-decision gate

1. **A4's wording.** `Refined; closed-with-deferral (behaviour at update-check frequency over time → follow-up.md)` is supported: one fetch on one day, rate limits unpublished. I recommend keeping it. `follow-up.md` (via psl-6-4, token `:110`) should watch:
   - `update.json` fetch failures on GitHub-channel installs (the updater caches a failure for 1 hour and fails soft, so a failure shows only as missing update offers);
   - a reopen trigger: any report that a 1.0.1+ GitHub copy did not see a newer release within a day of publishing.
2. **`Tested up to`.** Today's offer is still `7.1.5`, with 7.2 due 2026-12-08. Confirm the hand-off to psl-6-4 and the successor spec. A 1.0.2 just to move the line is optional and task-creating; it would also carry M1's validator fix to installed copies.
3. **The Yoast plugin handle `'WPComponentEditor'`** (out of D5's scope; it is the key under `YoastSEO.app.pluggable.plugins`). I recommend keeping it in this spec: a rename changes the bundle and breaks psl-4-2's `dist/` comparison against 1.0.1 until the next release. Route the rename to the next free release via `follow-up.md`.
4. **M1 timing and M2 scheme.**
   - M1: fix the validators in source now (default; ships at the next release), or route to `follow-up.md`.
   - M2: content anchors (default), or keep line numbers and rely on Section 3 Rec 3.
5. **Readiness for Phase 4.** No hold is needed and no fractional phase 3.5. psl-4-1 can start once review-fix has made the Vitest run and `check:prefix` green (H1, H2). Nothing in M1, M2 or the Lows changes the 1.0.1 reference psl-4-2 compares against (`dist/` of `5c5346f7…`).
