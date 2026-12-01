# Code Review: plugin-directory-submission - Phase 3: Release pipeline

## Summary

Phase 3 (pds-3-1 `542fbcab`, pds-3-2 `fc0f1906`) adds a deterministic packager (`scripts/package-free.mjs`, `npm run package:free`) and a release gate (`scripts/check-package.mjs`, `npm run check:package`, plus a 94-case Vitest file). The artifact itself is clean. I re-ran everything independently:

- `package:free` ran twice with exit 0, and both runs gave the same `sha256` (`ef78eb31…fcf7b0`). That is also the hash the pds-3-1 generator recorded, so the ZIP is reproducible across sessions.
- The extracted tree holds exactly the 101 expected tracked files, each byte-identical to the working tree.
- The tree has no map, no `sourceMappingURL`, no symlink, no strip-list file and no hidden file.
- `vendor/` contains 7 production packages, `dev:false` and 0 dev overlap. `sek-core/src` is a real directory, `diff -r`-identical to `packages/sek-core/src`.
- 31 of 31 declared classes resolve to their declaring file in the classmap. Every runtime read is present, including all 34 manifest-named files.
- `check:package` exits 1 with only `placeholder-urls` failing. With `--allow-placeholder-urls` it exits 0 and prints the banner.
- `git status --porcelain` was identical before and after the whole review, including 21 mutation runs.

All four maker decisions are implemented as decided.

My own mutation pass found two gaps in what the gate covers, though every rule fires within its own scope:

- **H1.** The gate does not check the artifact's non-`dist/`, non-third-party content against current source. An artifact with `includes/AdminPages.php`, `starter/` and `languages/` deleted, or with PHP and `sek-core` drifted after packaging, gets `OK` (exit 0 under the flag). The phase goal says the check "proves it is … built from current source". Today that holds only for `dist/`.
- **M1.** `placeholder-urls` scans only `.php`, `readme.txt` and `dist/`. That leaves 54 shipped text files unscanned, among them `starter/*.yml`/`*.yaml` (copied into themes), `demo-content/*.json` (imported as posts) and `configs/*.yaml`. Spec D1 says a placeholder URL "can never ship". Widening the scope adds no new hits today.

There are also five Lows, three of them packager or doc polish:

- L1: re-added stripped `dist/` files pass the gate.
- L2: a Docker-down run shows a raw stack trace.
- L3: the diagram shows the wrong step order.
- L4: register work (one note to flip, one to emit).
- L5: the status snapshot does not cover the bundle's inputs.

Regression gates are green: type-check, lint (with `build/` present), 2217 Vitest tests, `build:free`, `build:premium`, and `make test` (798 free + 317 premium).

Recommendation: **REQUEST_CHANGES**. H1 is a release-gate coverage gap, which the prompt lists as REQUEST_CHANGES material ("a rule that does not fire"), and fixing it is a contained addition.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `scripts/package-free.mjs` (pds-3-1) | +722 new | PASS. Deterministic, fails closed on unclassified entries, args-array subprocesses, staging in `finally`. L2, L5 |
| `scripts/check-package.mjs` (pds-3-2) | +705 new | WARN. The seven `inspectPackage` rules and freshness fire correctly within their scope. Content coverage gaps: H1, M1, L1 |
| `scripts/check-package.test.ts` (pds-3-2) | +639 new | PASS. 94 cases, each rule has fire and no-over-fire cases, tokens built at runtime, self-sweep clean. `:587` pins L1's behaviour |
| `package.json` | +2 | PASS. `package:free`, `check:package` |
| `.gitignore` | +3 | PASS. Anchored `/build/`; `git status --ignored -- build` → `!! build/` |
| `eslint.config.js` | +3 | PASS. `'build'` ignore; `isPathIgnored('build/section-editor-kit/dist/assets/main.js')` → `true`, `scripts/package-free.mjs` → `false` |
| `.context/praxis/config/commands.json` | +6/-2 | PASS. `package-free`, `check-package` tokens; both notes accurate (expected exit 1 until pds-6-1) |
| `.context/praxis/diagrams/architecture/release-pipeline.md` | +93 new | PASS with L3 (step order). Node names match the code; Phases 5/6 dashed as planned |
| `progress/session-016.md`, `session-017.md`, `index.yaml`; note flips in `session-001/002/005/007/015.md`; `tasks/index.yaml`; task handoffs | records | PASS. Eight Phase-3 note copies flipped correctly. One Phase-3-addressed note left open (L4) |
| `3a615bc9` `[ce]` (out-of-pipeline sweep) | task folders only | PASS. Pipeline task-creation commit (23 files under `tasks/`), no source |

Out-of-pipeline sweep: `git log --oneline 3a615bc9~1..HEAD -- scripts package.json .gitignore eslint.config.js .context/praxis/config site/web/app/plugins/section-editor-kit packages docker Makefile vite.config.ts .context/praxis/specs/plugin-directory-submission .context/praxis/diagrams | rg -v '\[pds-'` printed only `3a615bc9 [ce]`, which is the phase's own task-creation commit. Nested repos: the last docs-site commit is `eb80aae` (13:51, before the phase's first commit at 16:14), and the last marketing-site commit is `1c50813` (2026-10-02). No unreviewed material.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Free stack | PASS | `make ps SITE=free`: `sek_free_php_cli`, `_php_fpm`, `_mysql`, `_nginx` all Up |
| `npm run package:free` ×2 (determinism) | PASS | exit 0 / exit 0. `sha256` run 1 = run 2 = `ef78eb316f0fe02be3113a866b957fc1f8871aa149f9c921ece5286400fcf7b0` (equal to the pds-3-1 handoff hash). Container path: `docker compose run` both times. Autoloader `ComposerAutoloaderInit0cbed791426a40d362b8e2c8cb7e0f16` |
| `npm run check:package` | PASS (expected 1) | exit 1. Only `FAIL placeholder-urls` (`section-editor-kit.php:31` `SEK_DOCS_BASE_URL`); the other 7 rules PASS; 7 allowlisted lines printed |
| `npm run check:package -- --allow-placeholder-urls` | PASS | exit 0. `BYPASSED placeholder-urls`, the hit still printed, the `====` banner, `OK (placeholder-urls BYPASSED, not releasable)` |
| Type-check | PASS | `npm run type-check` exit 0 |
| Lint | PASS | `npm run lint` exit 0, run with `build/section-editor-kit` present |
| Tests | PASS | `npm run test` exit 0: 136 files, 2217/2217 (94 in `check-package.test.ts`) |
| Build | PASS | `npm run build:free` exit 0; `npm run build:premium` exit 0 |
| PHP tests | PASS | `make up SITE=free && make up SITE=premium && make isAccessible` → `OK … HTTP 200`; `make test` exit 0. Free `Tests: 798, Assertions: 4523, Skipped: 1` (the pre-existing skip); premium `OK (317 tests, 1659 assertions)`. Only the baseline core `wp_is_block_theme` install notices |
| Side effects | PASS | `git status --porcelain` before = after = empty (0 lines), across every command above plus 21 mutation runs and a forced-Docker-failure run. `diff -r build/section-editor-kit <pre-mutation copy>` exit 0. No leftover `/tmp/sek-package-free-*` dirs and no leftover `run` containers |
| Plugin Check on the artifact | OUT OF SCOPE | Phase 5 (pds-5-1, pds-5-2), per the review prompt; Pass S not run against `build/` |

## What's Good

- **Byte determinism that survives sessions.** The ZIP hash I got matches the one pds-3-1 recorded hours earlier. Several things combine to make that possible:
  - metadata is normalised on the tree being zipped (`writeZip`);
  - the entry list is byte-sorted and explicit;
  - `zip -X` and `TZ=UTC` are pinned;
  - the autoloader suffix is derived from the lock's `content-hash`, a finding recorded in the header (`package-free.mjs:77-80`).
- **The packager fails closed.** `classifyTrackedPaths` is exported and pure. I fed it `reviewer-probe/`, `node_modules_x/` and a root `.distignore`, and each threw a named error. The importing `node -e` did not trigger a run, because of the `process.argv[1] &&` guard.
- **The Composer decision is implemented belt and braces.** Both staged files are rewritten (`stageComposerFiles`, `:285-308`) and `COMPOSER_MIRROR_PATH_REPOS=1` is set. The shipped `installed.json` confirms the result: `transport-options.symlink:false` and `dist.url` set to the container path. `assertVendor` then proves there is no symlink, that `src` is real, `dev:false`, and that every locked production package is installed.
- **The preflight fails loudly on a mount error.** `ls -la /package` must list `composer.json`, and a missing mount raises a mount-naming error rather than falling back. The fallback triggers only when the compose `run` itself fails.
- **A pure rule-per-result gate.** `inspectPackage` / `compareDist` / `exitCodeFor` / `formatReport` are pure. Exit 2 wins over exit 1 in one place, and an unparsable input becomes an `error` result rather than an exception. The positional artifact-dir argument made 21 scratch-copy mutations trivial.
- **An honest allowlist.** Tier B matches the full trimmed line with a `count`. A copied guard line in another file (`AssetLoader.php`) and a new excused-token line in `admin-chrome.css` both fail. The placeholder allowlist is count-checked too.
- **The hidden-file rule copies Plugin Check's regex verbatim** (`check-package.mjs:227` = `File_Type_Check.php:221`). It is applied to files only, so `dist/.vite` passes and a `.DS_Store` fails.
- **The detector discipline held.** The seven-token self-sweep of the test file gives `exit=1`, and the tokens are built at runtime or imported.
- **Wiring and records.** `commands.json` notes state the expected exit 1, the `rg -uu` caveat and the never-in-parallel rule. Eight Phase-3 note copies were flipped with resolution clauses.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

**H1. `check:package` does not verify the artifact's non-`dist/`, non-third-party content against current source, so a gutted or stale artifact passes the release gate.** (`scripts/check-package.mjs:530-547` and `:678-682`. Freshness compares only `join(artifactDir, 'dist')` with `FREE/dist`. No rule compares `includes/`, `starter/`, `languages/`, `configs/`, `schemas/`, `demo-content/`, `assets/`, the main file, `readme.txt` or `vendor/section-editor-kit/sek-core/src` with their sources.)

- **Evidence (reviewer mutations on scratch copies, `--allow-placeholder-urls`):**
  - deleting `includes/AdminPages.php`, all of `starter/` and all of `languages/` gives exit **0** (`OK (placeholder-urls BYPASSED, not releasable)`);
  - appending a line to `includes/AdminPages.php` and to a `sek-core/src/*.php` file gives exit **0**.

  `AdminPages` is in the authoritative classmap, so the first artifact would fatal on the admin pages, and the bundled starter would be gone.
- **Why it matters:**
  - The phase goal (`project-plan.md` Phase 3) is that the check "proves it is premium-clean, dev-clean, and built from current source". The spec Review Trigger makes `check:package` "the recurring … gate on every future release".
  - `package:free` asserts only 7 required paths (`assertFinalTree`, `:559-567`), and only at build time. A `build/` that later goes stale, or is hand-pruned, is exactly what a release gate exists to catch, and Phase 6 will copy `build/` into SVN.
  - The plan's freshness bullet named only the `dist/` rebuild. That covers the regenerated part, not every component the packager copies.
- **Fix (replace, do not work around):**
  - Add a CLI-side `source-parity` rule. Enumerate the kept tracked set by importing `classifyTrackedPaths` from `package-free.mjs`, so the keep and strip lists are not duplicated, over `git ls-files -- site/web/app/plugins/section-editor-kit`, called through `execFileAsync` with an args array.
  - Require the artifact's non-`dist/`, non-`vendor/` file set and bytes to equal that set.
  - Require `vendor/section-editor-kit/sek-core/src` to be byte-equal to `packages/sek-core/src`.
  - Put the comparison in a pure exported function (for example `compareSource(artifactDir, pluginDir, keptRelPaths)`) with Vitest cases: missing file, extra file, changed byte, and a `sek-core` drift.
  - Update the header's "exactly one" subprocess claim, the `commands.json` note and `release-pipeline.md`.
  - Document the new co-firing: a real PHP mutation now also fails `source-parity`.

### Medium (M)

**M1. `placeholder-urls` leaves 54 shipped text files unscanned, including user-facing content.** (`scripts/check-package.mjs:482`: `inScope = e.rel.endsWith('.php') || e.rel === 'readme.txt' || e.rel.startsWith('dist/')`.)

- **Evidence:**
  - I enumerated the artifact's files outside `vendor/` and `dist/` that are neither `.php` nor `readme.txt`. The text files among them are:
    - `configs/*.yaml` (38);
    - `starter/*.yaml` and `starter/sek.yml` (4), which `StarterInstaller` copies into the user's theme;
    - `demo-content/fixtures/*.json` and `*.yaml` (3), which are imported as posts;
    - `schemas/*.json` (3);
    - `languages/*.pot` (1);
    - `assets/*.css` and `*.txt` (5).
  - A reviewer mutation put `https://docs.example.invalid/start` in `starter/sek.yml` and `http://localhost:8080/x` in a `configs/*.yaml`. The run still failed, but only on `section-editor-kit.php:31`: neither new URL was reported.
- **Why Medium:**
  - The URL-shaped matching and the two shape allowlists are maker decision 4 and are implemented correctly.
  - The scope list comes from the plan line ("any PHP, readme or dist file"). Spec D1 states the purpose more broadly: "a `localhost`/`example.invalid` URL can never ship".
  - Today the risk is latent. A sweep of every non-vendor file with the rule's own regex (`rg -uu -P … -g '!vendor/**'`) returns exactly the same 3 lines, so widening the scope costs nothing.
- **Fix:**
  - Scan every text file outside third-party `vendor/`, the same scope Tier B uses (`inThirdPartyVendor`).
  - Add Vitest cases for a `starter/*.yml` and a `demo-content/*.json` hit.
  - Update the scope sentence in the diagram and the `commands.json` note.

### Low (L)

**L1. A stripped `dist/` file that reappears in the artifact passes every rule.** (`check-package.mjs:555-557`: `isIgnoredDistFile` drops `vite.svg` and `sprites/test-icons.svg` from both sides of `compareDist`. `check-package.test.ts:587` pins this.)

- Evidence: with `dist/vite.svg` and `dist/sprites/test-icons.svg` planted in a scratch copy, the run exits 0.
- The files are harmless SVGs, but the gate's contract is "what the packager strips must be absent".
- Fix: ignore them on the fresh-build side only. On the artifact side, report them as `extra in the artifact (stripped by package:free)`. Split the `:587` test into build-side-difference-passes and artifact-side-presence-fails.

**L2. A Docker-down `package:free` run ends in a raw stack trace from `docker image ls`, with no guidance.** (`package-free.mjs:354-358`.)

- Evidence: I ran `DOCKER_HOST=unix:///tmp/nonexistent-docker.sock node scripts/package-free.mjs` and got exit 1. The output:
  - the readable compose warning;
  - then `[package-free] FAILED: Error: Command failed: docker image ls --filter reference=sek-free-php-cli …`;
  - then a 10-line Node stack and an error-object dump.
- The staging dir was cleaned up and `build/` was left untouched (hash unchanged), which is good. The named "no image exists (build it with `make up SITE=free`)" message only fires when `docker image ls` succeeds.
- Fix: wrap the `docker image ls` call and throw a named error, for example `Docker is not reachable (compose run and docker image ls both failed): <stderr>. Start Docker, then make up SITE=free.` Have the entry point print `err.message` for these named errors rather than the whole object.

**L3. `release-pipeline.md` shows `npm run build:free` before `classifyTrackedPaths()`, and the status snapshot only at the end.** (`release-pipeline.md:35` `BUILD --> FDIST --> CLASSIFY …--> SELF`.)

- The code does the opposite. It takes the start snapshot first (`package-free.mjs:574`), then enumerates and classifies (`:582-583`), so an unclassified entry fails before the 8-second build, and only then builds (`:586`).
- Fix: reorder the chain to snapshot (start), then `CLASSIFY`, `BUILD`/`FDIST`, `STAGE`, and so on, ending with snapshot (end). Add a changelog line. If the review-fix lands H1 or M1, also update the rules node and the "Placeholder URLs" and "Freshness" key points.

**L4. Register work: one Phase-3-addressed note is still open, and pds-5-2's validation token needs a note.**

- **Flip.** `COORDINATION-NOTE (open): [pds-3-1 → pds-3-2]` (`session-016.md:70`) was addressed to pds-3-2. pds-3-2's documentation step left it open (its prompt listed only the pds-1-2 notes; session-017 says so). Its two conditions are met:
  - `check:package` inspects the tree and never the ZIP, so it makes no assumption about entry order (`rg -n -i 'zip|unzip' scripts/check-package.mjs scripts/check-package.test.ts` → exit 1);
  - freshness normalises maps and mapping comments (my `fsmu` mutation: `no-source-maps` FAIL, freshness PASS).

  Flip it to `(closed: phase-3-review)`, keeping the body verbatim, with a `(resolved: …)` clause.
- **Emit.** pds-5-2's `validations` include `check-package` (`tasks/index.yaml:534`). That token runs `npm run check:package` without the flag, which exits 1 by design until pds-6-1. The only open note about the flag is addressed to pds-6-1. Emit `COORDINATION-NOTE (open): [pds-3-review → pds-5-2]` in this review's session. It should say:
  - the `check-package` token exits 1 until pds-6-1;
  - pds-5-2 runs `npm run check:package -- --allow-placeholder-urls`;
  - pds-5-2 asserts that the BYPASSED hit list is exactly `section-editor-kit.php:31`, so a new placeholder cannot hide under the flag (sign-off point 2).

**L5. The packager's uncommitted-source warning and end check cover only the plugin and `packages/`, not the bundle's inputs.** (`package-free.mjs:250-252`: `git status --porcelain -- PLUGIN_REL packages`.)

- `dist/` is built from `src/`, `public/`, `build-profiles/`, `vite.config.ts` and `package-lock.json`. An uncommitted `src/` edit produces a `dist/` that matches no commit, and no warning is printed. Freshness cannot catch it either, because it rebuilds from the same dirty tree.
- Fix: add `src`, `public`, `build-profiles`, `vite.config.ts`, `package.json` and `package-lock.json` to the snapshot paths.

### Observations (no action)

- **Mutation coverage.** All 20 reviewer mutations (Appendix A.3) behaved as documented outside H1, M1 and L1. Only the documented co-fire (a Tier A name in a new `dist/` chunk: `premium-denylist` + `freshness`) appeared, and nothing legitimate tripped: `you@example.com` (`DemoShortcodes.php:81`), `dist/.vite/`, the global-section names in `main-D5rPvyjM.js`, `vendor/bin/yaml-lint`, 7 vendor `composer.json` files and `vendor/opis/string/.editorconfig` all stayed quiet on the clean base.
- **Tier B is out of scope in third-party `vendor/` by design.** `// section-editor-kit-pro` appended to `vendor/symfony/yaml/Yaml.php` gives exit 0, while the same kind of token in `sek-core` fails.
- **The packager's hard-exclude belt does not cover generic hidden files.** `classifyTrackedPaths(['includes/.DS_Store', …])` keeps the file. `check:package`'s `no-dev-cruft` hidden-file rule catches it, so the pair covers it as long as the check is sequenced after packaging (sign-off point 3).
- **The shipped `vendor/composer/installed.json` carries the container path** (`dist.url: /var/www/packages/sek-core`). This is inert Composer metadata, not URL-shaped, and Plugin Check does not test it.
- **The placeholder allowlist excuses the whole line that contains a shape.** Tier B is stricter: it matches the full trimmed line. The first-party bundle lines are short (unminified), so the extra latitude is a few characters.
- **A7 observation (spec Distribution, guideline #4).** The first-party chunks are human-readable: `LinkField-DsWsaXt0.js` has 204 lines, a 239-character maximum line length, named identifiers and intact structure. `main-D5rPvyjM.js` carries two lines over 2000 characters (`:2424`, `:2503`) with short identifiers (`te`, `Yt`). They come from the `sonner` toast library's pre-minified npm dist, which belongs to the human gate for A7 and is not a Phase 3 matter.
- **Coverage owned by Phase 5.** `no-dev-cruft` mirrors only Plugin Check's `hidden_files`, not its VCS-directory, compressed-file or application-file checks. Plugin Check against the artifact (pds-5-2) owns those, as does the open `[pds-3-1 → pds-5-2]` vendor note.
- **The `.mjs` scripts are matched by no ESLint config block** (`eslint.config.js:24` is `**/*.{ts,tsx}`). `calculateConfigForFile('scripts/package-free.mjs')` returns 0 rules. That is the project-wide convention for `scripts/*.mjs`, and type-check reaches `check-package.mjs` only through the test's import.
- **Spec Implementation Phases table** still reads `pending` for Phase 3. That matches the convention earlier reviews recorded; `tasks/index.yaml` carries the live phase state.

### Process Observations

**Coordination-note sweep** (`rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/plugin-directory-submission/progress .context/praxis/specs/plugin-directory-submission/spec.md`). Each note's disposition as found:

| Note (source) | Disposition |
|---|---|
| `[pds-1-1 → pds-3-1]` B004/B005/B044 strip rows (`session-001.md:102` + copies `005:89`, `007:78`, `015:119`) | Found **closed** (`closed: pds-3-1`) in all 4 copies. Verified in the artifact: the depth-1 `find` for `.phpunit.result.cache`, `phpunit.xml.dist`, `.gitignore` → none |
| `[pds-1-2 → pds-3-1]` maps (`session-002.md:82` + `005:91`, `007:80`, `015:121`) | Found **closed** (`closed: pds-3-1`) in all 4 copies. Verified: `find -name '*.map'` 0; `rg -uu -l -F sourceMappingURL` exit 1 with a positive control (`linkUrlPlaceholder` in 2 files) |
| `[pds-1-2 → pds-3-2]` denylist (`session-002.md:84` + `005:92`, `007:81`, `015:122`) | Found **closed** (`closed: pds-3-2`). Verified: the pds-1-2 bullet list (64 distinct names) equals `TIER_A_IDENTIFIERS` (`diff` exit 0); 0 hits in the free `dist/`, hits in 7 pro chunks (positive control) |
| `[pds-1-2 → pds-3-2]` placeholder allowlist (`session-002.md:86` + `005:93`, `007:82`, `015:123`) | Found **closed** (`closed: pds-3-2`). Verified: both shapes allowlisted with `count: 1`, at `main-D5rPvyjM.js:7316` and `:19685` |
| `[pds-3-1 → pds-3-2]` ZIP entry order / freshness normalisation (`session-016.md:70`) | Found **open**. (a) resolved in phase on the evidence, but the token flip is routed as **L4** (review-fix) |
| `[pds-3-1 → pds-5-2]` vendor markdown/LICENSE files (`session-016.md:69`) | (c) re-carried. Plugin Check on the artifact is pds-5-2 (not yet run) |
| `[pds-3-2 → pds-6-1]` placeholder rule must exit 0 after the domain swap (`session-017.md:108`) | (c) re-carried to pds-6-1 (blocked on D1). If H1/M1 land, the rule set it names grows but the note stays true |
| `[pds-2.5-1 → pds-4-3]` (`session-014.md:71`, `015:115`), `[pds-2-2 → pds-6-4]` (`009:78`, `015:116`), `[pds-2-2 → pds-6-2]` (`009:80`, `015:117`), `[pds-2-5 → pds-6-3]` (`012:73`, `015:118`), `[pds-1-1 → pds-4-2]` (`001:104`, `015:120`), `[pds-1-4 → pds-5-2 / A6]` (`004:108`, `015:124`), `[ms-6-2]` (`spec.md:171`, `015:125`), `[pds-1-review → pds-6-2]` (`007:85`, `015:126`) | (c) re-carried untouched. All 8 owners are later phases. The `session-005`/`007` numbered-list lines are re-carry copies, not separate notes |

`session-011.md:74` and `session-015.md:20` are prose that mentions the token, not notes. After this review the register holds 11 open notes: the 8 later-phase notes, `[pds-3-1 → pds-5-2]`, `[pds-3-2 → pds-6-1]`, and the new `[pds-3-review → pds-5-2]` from L4. `[pds-3-1 → pds-3-2]` closes under L4.

**AVL terminal-state checkpoint.** No A1–A7 row names Phase 3 as its `Validated When` target. A5 is `Pending (pre-submission checklist)`: the placeholder rule guards it but does not validate it, as session-017 correctly says. A7 is `Pending (human review gate)`. `spec.md` is untouched in the phase (`git diff 3a615bc9..HEAD -- spec.md` is empty). No flip is due.

#### Common Friction Points

1. **The colourised `ls` alias corrupted mechanical steps.** It happened in three places:
   - the pds-3-1 evaluator (an ANSI path broke a `php -l` loop; 2 occurrences);
   - the pds-3-2 generator (`ls <glob> | head -1` returned a coloured path, so the `cp` failed and the **first mutation run silently passed**);
   - this review (a vendor listing).

   `templates/generator/general.md` has no `command ls` guidance (0 hits). `evaluator/prompt.md` and `review/phase-review.md` each have one.
2. **Exit codes captured through pipes.** The pds-3-2 evaluator saw `$?` come from `cut` instead of `rg`. In the pds-3-2 documentation step, `${PIPESTATUS[0]}` was empty under zsh (it is `pipestatus`). `documentation/deviation.md` has no guidance (0 hits).
3. **`tsc -b` inside `build:free` type-checks `scripts/*.test.ts`.** The pds-3-2 generator's first `check:package` run exited 2 with an opaque "Command failed", caused by a type error in its own new test file. The tail-of-output message it then added fixes the diagnosis, and the generator template could say so up front.
4. **A note addressed to the current task was missed by its documentation step.** The pds-3-2 documentation reflection names it; it is L4 here.
5. **Smaller items:**
   - `general.md` (~108 KB) overflowed a plain read (pds-3-1 generator);
   - `docker ps | rg php_cli` matched both the free and premium containers (pds-3-1 evaluator);
   - backticked numbered re-carries cannot take a resolution clause (pds-3-1 documentation).

#### Effective Patterns

- **A scratch mutation harness** (`run.sh`: copy the base, mutate, run the checker on the copy, filter FAIL lines). The pds-3-2 evaluator introduced it, and I reused it for 21 runs at about 8 s each with zero side effects. It depends on the positional artifact-dir argument.
- **A dry-run inventory with emptied allowlists before finalising them.** pds-3-2 recorded every real hit before writing the five Tier B entries, so the allowlist is derived from evidence.
- **Exported pure classifiers** (`classifyTrackedPaths`). They made the fail-closed proof a one-line `node -e` with no fixture in the plugin.
- **`SWEEP_DONE exit=` markers paired with a positive control.** This caught my own false-empty Tier B sweep in this review: a positive `-g` glob turned the glob list into a whitelist, and the 5 expected lines were missing.
- **Scripted every-copy note flips with a re-sweep** (pds-3-1 and pds-3-2 documentation). All eight copies were flipped and verified mechanically.

#### Prompt Improvement Recommendations

1. `templates/generator/general.md`: add a shell-hazard bullet. Use `command ls` or `find`, never aliased `ls`, in any pipeline that feeds a path or a comparison. Evidence: the pds-3-2 generator's silent mutation pass and the pds-3-1 evaluator's broken loop.
2. `templates/generator/node-build-script.md` § `## Acceptance Reasoning`: note that `build:free`/`build` runs `tsc -b`, which type-checks `scripts/*.test.ts`. Run `npm run type-check` before the first CLI run of a script that rebuilds the bundle. Evidence: pds-3-2 generator.
3. `templates/documentation/deviation.md` § `### Step 3b`: add an inbound sweep, `rg -n -F '→ <this-task-id>]' {spec_path}/progress`, and disposition every hit, whatever its origin. Evidence: L4, pds-3-2 documentation reflection. This is Section 3 Recommendation 3.
4. `templates/documentation/deviation.md` § `### Step 5`: a parse-check or exit-code line must not pipe the status (zsh has no `PIPESTATUS`). Evidence: pds-3-2 documentation.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

| Task | Prescribed (`tasks/index.yaml`) | Self-reported (`lessons_applied`) | Code evidence |
|---|---|---|---|
| pds-3-1 | `subprocess-injection-via-args-array`, `fixture-isolation-for-round-trip-tests`, `host-vs-container-path-discipline`, `handoff-runtime-read` | Same four | **Confirmed**, as detailed below |
| pds-3-2 | `schema-generation-invariant`, `detector-must-not-contain-its-own-token`, `subprocess-injection-via-args-array`, `fixture-isolation-for-round-trip-tests`, `handoff-runtime-read` | Same five | **Confirmed**, as detailed below |

Code evidence, pds-3-1:

- **Subprocess discipline.** Seven `execFileAsync` call sites with args arrays and `maxBuffer`. The five-pattern sweep hits only the header (`:112`, `:117`).
- **Fixture isolation.** Staging is a `mkdtempSync` dir removed in `finally` (`:594`, `:662`). The counts are taken before cleanup (`report` is built inside the `try`), and the status snapshot compare throws on a difference (`:669`).
- **Host-vs-container paths.** The staging dir is mounted at `/package`, every container argument is container-canonical, and the preflight `ls` is required.
- **Handoff runtime read.** The live-tree corrections are recorded (33 mapping comments, not 41).

Code evidence, pds-3-2:

- **Schema-generation invariant.** The checker never writes the artifact; its one write is the gitignored `FREE/dist`. My status snapshot and the `diff -r` of `build/` were unchanged.
- **Detector self-containment.** The self-sweep gives `exit=1`.
- **Subprocess discipline.** One call site (`:679`); the sweep hits only the header (`:16`, `:18`).
- **Fixture isolation.** `mkdtemp` trees are removed in `afterEach` (`test.ts:69-75`).
- **Handoff runtime read.** The 64-name list was re-derived from the pds-1-2 handoff, and the 60-vs-64 miscount was caught.

Effectiveness: `detector-must-not-contain-its-own-token` and `subprocess-injection-via-args-array` worked preventively (clean first sweeps). `fixture-isolation-for-round-trip-tests` was decisive for the Composer step: no `vendor/` ever appeared in the committed plugin tree. Universal lessons were also visibly applied:

- `test-failures-never-out-of-scope`: the generator's own `tsc` error was fixed in-task, and every gate is green here;
- `agent-git-discipline`.

No non-prescribed lesson was violated. H1 and M1 are scope-derivation gaps the prescribed lessons do not address, which motivates action 4 below.

### Suggested Actions

1. **New platform lesson (weight 2): `composer-path-repo-install-follows-the-lock`.**
   - **Summary:** "`composer install` with a lock installs path repositories from the lock's `dist.url` and `transport-options` (`symlink`, `relative`), not from `composer.json`. A packaging step that needs a mirrored (real-file) path repo must rewrite the staged lock as well as the staged `composer.json`, or set `COMPOSER_MIRROR_PATH_REPOS=1` (do both), and must never run `composer update`, because the locked versions are the contract. The 'lock file is not up to date' warning that follows a `repositories` rewrite is expected. Prove the outcome on the produced tree: `find -type l` is empty, `lstat` shows the package dir is real, and `installed.json` shows `symlink:false`."
   - **Evidence:** the pds-3-1 task-creation probe found `transport-options.symlink: true` in `FREE/composer.lock`, contradicting the plan's composer.json-only rewrite. The shipped `installed.json` shows the corrected state.
   - **Why a new lesson rather than a sharpening of `host-vs-container-path-discipline`:** the failure is about which input file the tool honours, not about path validity across the boundary. Cross-reference it from `host-vs-container-path-discipline`, whose container-canonical URL rewrite is the second half of the same step.
2. **Sharpen `schema-generation-invariant` with a gitignored-artefact facet, and raise its weight from 3 to 4.**
   - **Text:** "When the generated artefact is gitignored and regenerated (a release tree or ZIP), freshness is rebuild-and-compare by **content**, never by remembered filenames (hashed chunk names move). The check judges a positional copy, so mutations run on scratch copies rather than through `git checkout` restores. The comparison must cover every component the generator assembles, both the regenerated part and the copied source part. A `dist/`-only freshness rule certified an artifact with deleted PHP files (pds-3-review H1)."
   - **Evidence:** pds-3-2 `compareDist` and its renamed-chunk test, H1, and the fourth independent generator family (schema, tokens, pot, packaging).
3. **Sharpen `host-vs-container-path-discipline` with the bind-mount preflight facet.** Mount a throwaway staging dir at a container-canonical path. Before trusting the container step, run a preflight listing that must name a known file, and throw a mount-naming error that never falls back. Fall back to the alternate runner only when the runner itself fails. Evidence: `package-free.mjs:330-348`; it worked first time on both the compose and the rehearsed fallback paths.
4. **Sharpen `enumerate-then-reconcile-for-completeness-contracts` with a gate-scope facet.**
   - **Text:** "A release gate's scan domain is enumerated from the shipped artefact and the rule's stated purpose, not inherited from a plan's file-type list. Before finalising a rule, list the artefact's file classes the rule does not read, and justify each exclusion."
   - **Evidence:** M1 (54 unscanned text files under a "can never ship" purpose) and H1 (no rule reads the non-`dist/` content).
5. **No new lessons for the two remaining candidates; route both to templates.**
   - *ripgrep honours the root `.gitignore`, so the unanchored `dist` rule blinds sweeps over `build/`.* This is search-tool discipline, and that discipline lives in templates (Section 3 Recommendation 4). Lessons are read selectively, while the `Search-Tool Discipline` blocks are read by every evaluator and reviewer.
   - *Planning-time mechanism probes.* All four Phase 3 maker decisions repeat the Phase 2 pattern. The fix already exists: create-plan step 9 "Delegate-target contract read", landed by the pds-2-review review-fix (`79cdbe20`) after this plan was written (2026-10-02). Phase 3 is further evidence for that step. Section 3 Recommendation 5 extends it to external-tool input precedence.
6. **Weights.**
   - Keep `fixture-isolation-for-round-trip-tests` at 5 and `handoff-runtime-read` at 5.
   - Keep `detector-must-not-contain-its-own-token` at 3 (one more clean preventive application).
   - Raise `subprocess-injection-via-args-array` from 3 to 4: applied uniformly across 8 call sites in two scripts, including a Docker bind-mount spec and an in-container `find -exec` as array elements, with clean sweeps first time.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**pds-3-1 (package:free)**

- **Prompt effectiveness: high.** The four authoring-time probes landed exactly as intended. The generator implemented the lock rewrite, the ESLint ignore, the `.vite` keep and the determinism recipe with no iteration and no deviation, and recorded the two live-tree corrections. Its additions (classmap path equals the declaring file, `dev:false`, every locked production package installed, `vendor/autoload.php` present) tighten the stated scope.
- **Prompt issues:** few, and minor.
  - The `unzip -l | head` check could not show the main file, because byte-sorted `assets/` comes first. The generator self-corrected.
  - The evaluator had to discover the `php_cli` container-name ambiguity.
- **Template catalogue usage:** a good fit. `node-build-script.md` disciplines 1–4 applied, and dropping discipline 5 was correct.
- **Validations accuracy.** `[type-check, lint, package-free]` were right. Lint run after packaging proved the `build` ignore. The evaluator's unzip-and-assert was thorough (comm set check, dist re-derivation, vendor `diff -r`). It did not check whether the tracked set's bytes matched the tree; I did (101/101 identical).

**pds-3-2 (check:package)**

- **Prompt effectiveness: high for the rules that were named.** The two-tier denylist, the exact-line allowlist with `count`, the URL-shaped rule, the positional dir, the documented co-firing pairs and the exit-code contract all match the task-creation intent and survived 20 independent mutations. The three post-review revision rounds paid off: the allowlist line-count fix, the `sek-core`/`src` `lstat` split and the Tier-A-only scope-proof token are all visible in the code.
- **Prompt issues.** The prompt carried the plan's placeholder scope ("PHP, readme or dist") and the plan's `dist/`-only freshness without asking the generator to reconcile them with the purpose sentences. Neither the generator nor the evaluator could have raised H1 or M1 from the prompt as written. This is a task-design gap, not a generator miss.
- **Template catalogue usage.** Combining `node-build-script.md`, the `check-*-freshness` exit contract and the pure-compute export pattern worked. The generated-artefact overlay needed an ad-hoc "scratch copies, not `git diff` checksums" adaptation (Recommendation 2).
- **Validations accuracy.** The evaluator's "exit 1 with only `placeholder-urls`" pass condition was exactly right. Its mutation table was complete for the named rules. Its T3 freshness rows covered `dist/` only, mirroring the prompt.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| pds-3-1 | `templates/base/standard-pipeline.yaml` | 11: node-build-script disciplines 1–4 with the in-place `build:free` exception; maker decisions 1–2; classmap check; status-snapshot compare; evaluator four-phase packaging audit + T1; documentation model raised to sonnet; Mode B; 3 post-review rounds | None structural. The generator added stricter assertions; the documentation step emitted 2 notes |
| pds-3-2 | `templates/base/standard-pipeline.yaml` | 11: node-build-script + check-freshness exit contract + pure-compute export; maker decisions 3–4; positional dir; content-based freshness; evaluator full suite + T2/T3 on scratch copies; documentation with diagram authoring, model raised to sonnet; Mode B; 3 post-review rounds | None structural. The documentation step left the inbound `[pds-3-1 → pds-3-2]` note open (L4) |
| pds-3-review | `templates/base/review-pipeline.yaml` | 10: spine-preserving overlay, 4 decided-scope items, Plugin Check out of scope, 4 sign-off points, note list, documentation model raised to sonnet, 3 post-review rounds | This report follows the base scaffold with one appendix (A, with evidence subsections) |

### Pattern Observations

- **Customisation candidates.**
  - Both implementation tasks customised `node-build-script.md` in the same direction. Each needed:
    - a pure exported core (`classifyTrackedPaths`, `inspectPackage`/`compareDist`/`exitCodeFor`);
    - a status-snapshot compare in place of an empty-tree check (because `build:free` writes the gitignored `FREE/dist` in place);
    - a positional or scratch-copy evaluation mode.

    The paired-checker shape is now a recurring artefact (Recommendation 1).
  - Both tasks also adapted the generated-artefact overlay away from `git diff` checksums (Recommendation 2).
- **Context removal candidates:** none. Both tasks used Mode B (empty `context[]` with a runtime-read list), and every read was used.
- **Optional step candidates:** none. No step was skipped.
- **Handoff format candidates.** The documentation handoff's coordination-note block lists only the notes the prompt named. A note emitted by the predecessor's documentation step and addressed to this task is invisible unless the step sweeps inbound notes (L4, Recommendation 3).
- **Cross-task.** Every Phase 3 task needed 3 post-review revision rounds at task creation and at least one maker decision. That is the same planning-time cost as Phase 2, now addressed upstream by create-plan step 9 (Recommendation 5).

### Specific Recommendations

**Recommendation 1** (priority: high)
- **Template**: `.context/praxis/templates/generator/node-build-script.md`, a new `## Paired Release-Gate Checker Shape` section after `## The Five Load-Bearing Disciplines`.
- **Change**: Codify the checker half of a generator/check pair:
  - a pure `inspect*(dir, options)` returning `{name, status: pass|fail|error, hits, allowlisted}` per named rule, with pure `compare*` and `exitCodeFor` (0/1/2, 2 wins, every computed rule still printed) and an impure CLI limited to subprocesses;
  - a positional artifact-dir argument so evaluators mutate scratch copies;
  - documented co-firing pairs;
  - an exact full-line allowlist with `count` and a reason per entry;
  - a loud single-rule bypass flag that still prints its hits;
  - a dry-run inventory with emptied allowlists before finalising them.

  Add two scope rules:
  - (a) each rule's scan domain is the artefact's file classes that the rule's **purpose** names, enumerated from the built artefact, with every excluded class justified;
  - (b) freshness or parity covers every component the generator assembles, both regenerated and copied (for example `dist/` rebuild-and-diff **and** tracked-source plus first-party-vendor byte parity).
- **Evidence**: pds-3-2's shape survived 20 independent mutations with no unexplained co-firing. H1 (a gutted artifact passes) and M1 (54 unscanned text files) are the two scope rules' absence.
- **Rationale**: The next paired checker (for example a starter-kit ZIP gate for pds-6-4) inherits a proven shape and the two scope rules that this phase learned only at review.

**Recommendation 2** (priority: medium)
- **Template**: `.context/praxis/templates/evaluator/generative-artefact-pipeline-verification.md`, a new `## Gitignored-artefact variant` section after `## T0 — Perturbation sanction and restore discipline`.
- **Change**: When the artefact is gitignored and regenerated:
  - T1 is two generator runs with an artefact content hash compared (`sha256sum <zip>`), not `git diff | sha1sum`;
  - T2 and T3 run on `cp -a` scratch copies passed to the check's positional dir, so there is no restore step;
  - the side-effect proof is `git status --porcelain` before = after plus `diff -r <artefact> <pre-mutation copy>`;
  - choose at least one T3 drift outside the regenerated sub-tree (a copied source file).
- **Evidence**: The pds-3-1 and pds-3-2 evaluators and this review each re-derived this adaptation by hand. The last bullet would have surfaced H1 at evaluation time.
- **Rationale**: This removes a repeated adaptation and closes the T3 blind spot that let H1 through.

**Recommendation 3** (priority: medium)
- **Template**: `.context/praxis/templates/documentation/deviation.md` § `### Step 3b: Coordination-Note Carry-Forward Register (Conditional)`.
- **Change**: Add an inbound-sweep step before the closing checklist: run `rg -n -F '→ <this-task-id>]' {spec_path}/progress {spec_path}/spec.md` and disposition every hit (close with evidence, or re-carry with a reason), whatever its origin and whether or not the prompt listed it. Add a checklist line for it. In the same step, state how to flip a backticked numbered-list re-carry (token only, no clause), which pds-3-1's documentation reflection asked for.
- **Evidence**: `[pds-3-1 → pds-3-2]` stayed open after its owner passed (session-017 notes it; L4). This is the pds-3-2 documentation reflection's own suggestion.
- **Rationale**: The register's owner-addressing only works if owners sweep for what is addressed to them.

**Recommendation 4** (priority: low)
- **Template**: `.context/praxis/templates/evaluator/prompt.md` § `### Search-Tool Discipline` and `.context/praxis/templates/review/phase-review.md` § `### Search-Tool Discipline`.
- **Change**: Add two bullets:
  - (a) **Gitignored build output is invisible to `rg`.** The root `.gitignore`'s unanchored `dist` rule hides `build/*/dist`, so every sweep over a packaged tree uses `rg -uu` with a positive control that must hit.
  - (b) **A positive `-g` glob whitelists.** `-g '!vendor/**' -g 'vendor/x/**'` searches only `vendor/x/**`. Run a scoped include as a separate call.

  Mirror the existing `command ls` bullet into `.context/praxis/templates/generator/general.md`'s shell-hazards guidance.
- **Evidence**: (a) The task-creation reviews for pds-3-1 and pds-3-2 (H1 there) and both evaluators. (b) This review's first Tier B sweep returned a false empty, caught only by its expected 5-line control. The `ls` evidence is in Common Friction Points 1.
- **Rationale**: These are silent false-pass hazards on must-be-zero sweeps.

**Recommendation 5** (priority: low)
- **Template**: `.frameworks/praxis/routes/create-plan/SKILL.md` § `## Process`, step 9 "Delegate-target contract read".
- **Change**: Extend step 9 from codebase delegate targets to **external-tool input precedence**. When a plan line says "rewrite file X so tool T does Y", "T ignores Z" or "T flags W", confirm which inputs T actually honours (lock vs manifest, ignore files, a linter's file scope, an upstream checker's exact regex) and record the confirmation or correction.
- **Evidence**: Phase 3's four maker decisions were all of this kind:
  - Composer honours `composer.lock` over `composer.json`;
  - ESLint linted `build/`;
  - Plugin Check's `hidden_files` regex tests only the final path component;
  - the PHP email placeholder was outside the bundle-only inventory.
- **Rationale**: Step 9 landed after this plan was written. One sentence makes it cover the shape that dominated Phase 3.

---

## Phase 3-Specific Analyses

### Appendix A — Distribution Acceptance Closure

Spec Acceptance Criterion 4 reads: "`package:free` produces a runnable artifact whose main plugin file is at its root, with no `.map` files, no dev cruft, `--no-dev` `vendor/` with `sek-core` materialised as real files; `check:package` passes and flags any premium/dev-cruft leakage."

The domain is the extracted ZIP (`unzip -q build/section-editor-kit.zip -d <scratch>/x`; `diff -r` against `build/section-editor-kit` exit 0): 410 files and 473 entries, with the single top-level folder `section-editor-kit` (`unzip -Z1 | awk -F/ '{print $1}' | sort -u`).

| Clause | Verdict | Enumeration command → count |
|---|---|---|
| (a) runnable artifact, main file at root | **MET (shape, syntax, classmap)**. Activation in stock WordPress is **Phase 5's validation (pds-5-1/5-2), not certified here** | The main file is at `section-editor-kit/section-editor-kit.php`, the only top-level entry. `php -l` 31/31 non-vendor PHP files (packager, in container). Classmap: my independent node parse of `autoload_classmap.php` (249 keys) against every `class`/`interface`/`trait`/`enum` declaration under `includes/` and `sek-core/src` gives 31 declared, 31 mapped to the declaring file, 0 bad. Manifest: 33 entries, 34 named files, 0 missing. Runtime reads present: `dist/.vite/manifest.json`, `dist/feature-flags.json`, `assets/fonts/` (7), `starter/` (7), `demo-content/` (15), `schemas/` (3), `configs/` (38), `languages/` (1), `vendor/autoload.php` |
| (b) no `.map` files | **MET** | `find <x> -name '*.map'` → 0 of 410 files. `rg -uu -l -F sourceMappingURL <x>` → exit 1, with positive control `rg -uu -l -F linkUrlPlaceholder <x>/dist` → 2 files |
| (c) no dev cruft | **MET** | Depth-1 `find` for the 9 root strip names → 0 (controls: `vendor/bin/yaml-lint` present, 7 vendor `composer.json` present). Outside `vendor/`, `find` for `.git*`, `.claude`, `.context`, `.frameworks`, `CLAUDE.md`, `node_modules`, `.env`, `*.log` → 0. Hidden **files** outside `vendor/` (`-type f -name '.*'`) → 0; the only hidden dir is `dist/.vite`. Tracked set: expected 101 (`git ls-files` minus the strip list), actual 101 non-`dist/`, non-`vendor/` (`comm -23` and `-13` empty), and 101/101 `cmp`-identical to the working tree. Symlinks: `find -type l` → 0 in the extract and in `build/` |
| (d) `--no-dev` `vendor/`, `sek-core` real | **MET** | `installed.json`: `dev:false`, `dev-package-names: []`, 7 packages, 0 overlap with the lock's 29 `packages-dev`; `sek-core` `transport-options.symlink:false`. `stat -c %F` of `sek-core` and `sek-core/src` → `directory` ×2. `diff -r vendor/section-editor-kit/sek-core/src packages/sek-core/src` → exit 0 |
| (e) `check:package` passes, apart from the D1 placeholder rule | **MET** | `npm run check:package` → exit 1, `FAILED rules: placeholder-urls`, a single hit at `section-editor-kit.php:31`. `-- --allow-placeholder-urls` → exit 0 with the banner |
| (f) `check:package` flags premium and dev-cruft leakage | **MET for premium and dev-cruft** (A.3: every premium and dev-cruft mutation fired its rule). **Qualified:** the gate does not flag missing or drifted non-`dist/` content (H1) or placeholder URLs outside `.php`/`readme.txt`/`dist/` (M1). Both fall outside (f)'s literal wording but inside the phase goal and D1 | 20 reviewer mutations, A.3 |

**Success Criteria line** ("`package:free` produces a deterministic, runnable artifact with the main file at its root, no `.map`, no dev cruft, and a `--no-dev` `vendor/` with `sek-core` as real files; `check:package` passes and its mutation self-test proves each rule fires"):

- *deterministic:* MET (A.1);
- *runnable:* MET for shape, syntax and classmap only, with activation deferred to Phase 5 as above;
- *main file, no `.map`, no dev cruft, `--no-dev` vendor:* MET as clauses (a)–(d);
- *`check:package` passes:* MET apart from D1;
- *mutation self-test proves each rule fires:* MET. 94 Vitest cases are green, each named rule has fire and no-over-fire cases, and the reviewer mutations in A.3 independently fire every rule. The H1 rule gap means a `source-parity` rule and its self-test are still to come.

#### A.1 Determinism and side effects

| Step | Result |
|---|---|
| `git status --porcelain` (start) | empty (0 lines) |
| `npm run package:free` #1 | exit 0; `sha256 ef78eb316f0fe02be3113a866b957fc1f8871aa149f9c921ece5286400fcf7b0` |
| `npm run package:free` #2 | exit 0; `sha256 ef78eb316f0fe02be3113a866b957fc1f8871aa149f9c921ece5286400fcf7b0` (identical; also equal to pds-3-1's recorded hash) |
| `npm run check:package` | exit 1, `placeholder-urls` only |
| `npm run check:package -- --allow-placeholder-urls` | exit 0, banner |
| ZIP metadata | `unzip -Z`: 63 `drwxr-xr-x`, 408 `-rw-r--r--`, 2 `-rwxr-xr-x` (both `yaml-lint` proxies); every entry `26-Jan-01 00:00` |
| Docker unreachable (`DOCKER_HOST=unix:///tmp/nonexistent-docker.sock`) | exit 1 after the compose warning; the fallback reached `docker image ls`, which failed (L2). No staging left behind, ZIP hash unchanged |
| `git status --porcelain` (end, after all gates and mutations) | empty; `diff` against the start snapshot → exit 0 |

#### A.2 Container step

The path that ran was `docker compose run --rm --no-deps -T` on both runs (`[package-free] container path: docker compose run`). The preflight listing showed `composer.json` in `/package`.

- **Lock rewrite** (`stageComposerFiles`, `:285-308`):
  - in `composer.json`, the single path repo gets `url` `/var/www/packages/sek-core` and `options.symlink:false`;
  - in the lock, the `sek-core` entry gets `dist.url` set to the same path and `transport-options.symlink:false`;
  - it throws unless exactly one path repo and a `sek-core` dist block exist.
- **Install.** `COMPOSER_MIRROR_PATH_REPOS=1` is passed with `-e`, and no `composer update` runs.
- **Cleanup.** Both staged `composer.*` files are deleted after the install (`:638-639`); the root `find` → 0.
- **Error messages:** clear for a missing mount and for a missing image, raw for a Docker-down run (L2).

#### A.3 Reviewer mutations (scratch copies of `build/section-editor-kit`, one per run; different from the Vitest cases and pds-3-2's evaluator table)

| # | Mutation | Flag | Rules failing | Exit | Verdict |
|---|---|---|---|---|---|
| 1 | `Text Domain: section-editor-kit-free` | yes | main-file | 1 | fires |
| 2 | `// sourceMappingURL=…` appended to `includes/helpers.php` (non-dist) | yes | no-source-maps | 1 | fires, no freshness co-fire |
| 3 | `vendor/symfony/yaml/Yaml.php.map` (third-party vendor) | yes | no-source-maps | 1 | fires in vendor |
| 4 | `schemas/.github/workflows/ci.yml` (nested `.git*` dir) | yes | no-dev-cruft | 1 | fires |
| 5 | root `phpunit.xml.dist` | yes | no-dev-cruft | 1 | fires |
| 6 | symlink `vendor/symfony/yaml/lnk` | yes | no-symlinks | 1 | fires, no vendor-no-dev co-fire |
| 7 | Composer-1 array-shaped `installed.json` + `phpunit/phpunit` | yes | vendor-no-dev | 1 | fires (legacy branch) |
| 8 | `sek-core/src` replaced by a regular file | yes | vendor-no-dev | 1 | fires |
| 9 | `// globalSectionConfig` in a `sek-core/src` PHP file | yes | premium-denylist | 1 | fires (sek-core scanned) |
| 10 | `// section-editor-kit-pro` in third-party `vendor/symfony/yaml/Yaml.php` | yes | none | 0 | quiet **by design** |
| 11 | new line `/* see section-editor-kit-pro */` in allowlisted `assets/admin-chrome.css` | yes | premium-denylist | 1 | fires; excused-token new line not excused |
| 12 | exact MetaBox guard line copied into `includes/AssetLoader.php` | yes | premium-denylist | 1 | fires (path-bound allowlist) |
| 13 | new `dist/assets/extra-chunk.js` with Tier A `orphaned` | yes | premium-denylist, freshness | 1 | **documented co-fire** |
| 14 | `// https://api.example.com:8080/v1` in `includes/helpers.php` | no | placeholder-urls (2 hits) | 1 | fires |
| 15 | `https://docs.example.invalid/start` in `starter/sek.yml` + `http://localhost:8080/x` in a `configs/*.yaml` | no | placeholder-urls (1 hit: only `:31`) | 1 | **does not fire on the new URLs (M1)** |
| 16 | one byte in `dist/.vite/manifest.json` | yes | freshness | 1 | fires on a changed byte |
| 17 | `//# sourceMappingURL=x.js.map` appended to a `dist/` JS file | yes | no-source-maps | 1 | fires; freshness PASS (normalised) |
| 18 | `dist/vite.svg` + `dist/sprites/test-icons.svg` re-added | yes | none | 0 | **does not fire (L1)** |
| 19 | line appended to `includes/AdminPages.php` and to a `sek-core/src` file | yes | none | 0 | **does not fire (H1)** |
| 20 | `includes/AdminPages.php`, `starter/`, `languages/` deleted | yes | none | 0 | **does not fire (H1)** |
| — | clean copy (control) | yes | none | 0 | `you@example.com`, `dist/.vite/`, the global-section names in the bundle and the vendor dotfile are all quiet |

All scratch copies were deleted afterwards.

#### A.4 Allowlist honesty

I opened each cited line and judged its reason against the code:

| Entry | Line text (artifact = source) | Reason | Read |
|---|---|---|---|
| `includes/MetaBox.php:75` | `$isPremiumActive = is_plugin_active('section-editor-kit-pro/section-editor-kit-pro.php');` | detection-only guard | **True.** It gates `globalSectionsEnabled`; no Pro code ships |
| `includes/AdminPages.php:551` | same text | same | **True.** It is the config-editor `data-cms` guard |
| `includes/AdminPages.php:831` | `return is_plugin_active('section-editor-kit-pro/section-editor-kit-pro.php');` | detection-only guard | **True.** It is the body of `isPremiumPluginActive()` |
| `includes/AdminPages.php:873` | `return WP_PLUGIN_DIR . '/section-editor-kit-pro/configs/field-types/';` | Pro dir path, read only when Pro is installed | **True.** `:647-651` return the free results before `scanFieldTypesDirectory($premiumDir)` when `!$premiumActive`. Note that `:626` computes the path unconditionally, but it is not read |
| `assets/admin-chrome.css:11` | `* Paired file: section-editor-kit-pro/assets/admin-chrome.css. Kept` | developer comment, not user-facing | **True.** It sits inside the leading `/* … */` block. It ships publicly in a static stylesheet but is never rendered |
| placeholder `linkUrlPlaceholder: "https://example.com"` (`main-D5rPvyjM.js:7316`) | input placeholder | **True** (`src/strings/fields.ts`, LinkField URL input) |
| placeholder `new URL(url, "http://example.com")` (`main-D5rPvyjM.js:19685`) | `@wordpress/api-fetch` parse base | **True**: library code, never requested |

Reconciliation against pds-3-2's dry-run inventory:

- `rg -uu -n -F` with the 9 Tier B tokens over the artifact (`-g '!vendor/**'`) returns exactly the 5 allowlisted lines (positive control: 5 expected lines present). The same sweep over `vendor/` (including `sek-core`) gives exit 1.
- The URL-shaped regex (`rg -uu -P`) over **every** non-vendor file returns exactly the 2 allowlisted shapes (positive control) plus `section-editor-kit.php:31`. Third-party `vendor/` gives exit 1.
- Tier A: `rg -uu -w -F -f <64 names> dist -g '*.{js,css}'` gives exit 1. The same set hits 7 pro chunks (positive control).

Every hit appears in the generator's inventory table. No `leak` is allowlisted. The dropped pds-1-2 or plan names are `GlobalSectionsTab`/`GlobalSectionField`, recorded with a reason (decided scope 3). They appear in the bundle only as source comments (`main-D5rPvyjM.js:2705`, `:2756`, `:7297`).

#### A.5 Subprocess and isolation discipline

- **Five-pattern sweep** (`rg -n -F -e 'exec(' -e 'execSync(' -e 'execFileSync(' -e 'shell: true' -e 'shell:true'`): `package-free.mjs` hits only `:112`, `:117`, and `check-package.mjs` only `:16`, `:18`. All are header comments.
- **Call sites.** `execFileAsync` is used at `package-free.mjs:246`, `323`, `354`, `369`, `403`, `541`, `586` and `check-package.mjs:679`.
- **Detector self-sweep** (the seven tokens over `scripts/check-package.test.ts`): `SWEEP_DONE exit=1`.
- **Status self-check.** `package-free.mjs:574` and `:668-673` throw on a difference.
- **Staging.** It is removed in `finally` (`:661-663`), and every reported metric is computed inside the `try`.
- **The check's only write** is `FREE/dist` (gitignored). I confirmed this with the status snapshot plus the `diff -r` of `build/`.

---

## Recommendation: REQUEST_CHANGES (review-fix: 7 items, ~medium; H1 gates closure: one new CLI-side rule + pure compare function + Vitest cases; M1 one scope line + 2 tests; L1 compareDist artifact-side check + split test; L2 one wrapped error; L3 diagram reorder; L4 one token flip + one new note; L5 snapshot paths)

The phase is coherent and its artifact is correct:

- the ZIP is deterministic;
- the tree is complete and clean;
- `vendor/` is `--no-dev` with real `sek-core`;
- the classmap is complete;
- no committed tree was touched;
- every gate is green;
- all four maker decisions are implemented as decided.

The release gate is the phase's lasting deliverable, though, and H1 means it can certify a stale or gutted artifact today. That is the "rule that does not fire" class the prompt makes REQUEST_CHANGES material. The fix is a contained addition that reuses the packager's exported classifier. M1 costs one line and adds no new hits. The Lows are small. No map, symlink, dev package, strip-list file or missing runtime-read file is in the artifact. No allowlisted line is a leak. The ZIP is deterministic, and no committed tree was changed.

- **APPROVE**: Changes are sound, minor issues can be addressed later
- **REQUEST_CHANGES**: Issues need to be fixed before merging
- **BLOCK**: Critical issues must be resolved immediately

### Sign-off points for the human-decision gate

1. **Allowlist contents.** Seven lines ship with a Pro mention or a placeholder host, all excused by exact text:

   | Line | Shipped text | Reason |
   |---|---|---|
   | `MetaBox.php:75` | `$isPremiumActive = is_plugin_active('section-editor-kit-pro/section-editor-kit-pro.php');` | Integration guard; detects whether Pro is active; no Pro code ships |
   | `AdminPages.php:551` | same text | Same |
   | `AdminPages.php:831` | `return is_plugin_active('section-editor-kit-pro/section-editor-kit-pro.php');` | Same, inside `isPremiumPluginActive()` |
   | `AdminPages.php:873` | `return WP_PLUGIN_DIR . '/section-editor-kit-pro/configs/field-types/';` | Path to Pro's optional field-types directory, read only when Pro is active |
   | `admin-chrome.css:11` | the `Paired file: section-editor-kit-pro/assets/admin-chrome.css` comment | Developer comment, not rendered |
   | `main-D5rPvyjM.js:7316` | `linkUrlPlaceholder: "https://example.com"` | LinkField input placeholder text |
   | `main-D5rPvyjM.js:19685` | `new URL(url, "http://example.com")` | api-fetch parse base, never requested |

   **My read:**
   - The four PHP lines are the standard add-on-detection idiom wp.org accepts. They are slug strings, not upsell copy, and every one is verified detection-only. Keep them.
   - The CSS comment is the only non-functional mention. It is harmless, but rewording it to "Paired file: the Pro plugin's admin-chrome.css" would remove the slug from a shipped file. If you choose that, it is a review-fix item: edit `admin-chrome.css:11` and remove the allowlist entry.
   - Both placeholder shapes are legitimate. Spec AC 1's "no `example.com` link" holds, because neither is a link.
2. **`--allow-placeholder-urls` in pds-5-2's loop.**
   - **My read:** a loud bypass is better than running with the rule red. With the rule red, every run exits 1, and that would mask a new real failure in the other 7 rules, which also exit 1.
   - **The bypass's own risk:** under the flag, a **new** placeholder URL (for example in a readme link Phase 4 adds) is printed but not failed. pds-6-1 runs without the flag, so it is caught before submission.
   - **Recommendation:** pds-5-2 asserts that the BYPASSED hit list is exactly `section-editor-kit.php:31`, which L4's new note records. A stricter alternative would let the flag excuse only that one expected line. If you choose that, it is a review-fix item in `exitCodeFor`/`formatReport` plus tests.
3. **Release wiring.**
   - **My read:** keep `check:package` a separate step for now, and have Phase 6's runbook sequence `npm run package:free && npm run check:package` (no flag).
   - **The D1 consequence:** until pds-6-1, `check:package` exits 1. Wiring it into `package:free` now would make `package:free` exit non-zero, which breaks the `package-free` validation token and pds-5-2's packaging, unless the wiring passes `--allow-placeholder-urls`. A flag hard-coded into the release command is the kind that survives past pds-6-1.
   - **Option:** add a `release:free` script (package, then check, no flag) at pds-6-1, when it can be green. That would be a coordination-note addition to `[pds-3-2 → pds-6-1]`, not a code change now.
   - The packager's missing hidden-file belt (Observations) is another reason the check must always run after packaging.
4. **Tier A freshness.**
   - **My read:** the 64-name snapshot is enough as a regression guard for today's boundary, together with Tier B's strong signals, which do not depend on Pro's future names.
   - **Why not compute it at check time:** a check-time pro-minus-free computation is not mechanically sound. pds-1-2's raw diff was 392 tokens and needed hand-filtering of generic words, hashes and local names, so an automated list would either false-positive or need the same judgement.
   - **Recommendation:** add a Phase 6 runbook step that, at each release where Pro gained features, re-derives pro-minus-free by pds-1-2's method and reviews new names into `TIER_A_IDENTIFIERS`. That is a coordination-note addition to pds-6-2, not a task now.
