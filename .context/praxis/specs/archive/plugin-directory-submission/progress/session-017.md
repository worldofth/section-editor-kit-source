# Session 17 - 2026-10-05

## Task: pds-3-2 - Author scripts/check-package.mjs + mutation-self-tested Vitest + npm run check:package (premium denylist, placeholder-URL rule, dev-cruft, freshness)
**Status**: passed
**Type**: standard

## Summary

pds-3-2 is the last implementation task of Phase 3 (Release pipeline). It added `scripts/check-package.mjs`, `scripts/check-package.test.ts` (94 Vitest cases over synthetic `mkdtemp` trees) and the `npm run check:package` script. The check judges `build/section-editor-kit/` against eight rules: `main-file`, `no-source-maps`, `no-dev-cruft` (which mirrors Plugin Check's hidden-file regex on file entries only), `no-symlinks`, `vendor-no-dev`, `premium-denylist`, `placeholder-urls` and `freshness`. Exit codes are 0, 1 and 2, with 2 winning over 1, and `--allow-placeholder-urls` bypasses only the placeholder rule, loudly, with a banner. The core is a pure `inspectPackage(dir, options)` beside the pure `compareDist`, `exitCodeFor` and `formatReport`. The only impure parts are the CLI's read of `packages-dev` from `FREE/composer.lock` and its single subprocess, `npm run build:free`, run through `execFileAsync` with an args array.

The premium denylist is two-tier, which was a maker decision at task creation that follows the coordination register rather than the plan's token list. Tier A is the 64 whole-identifier names (the pds-1-2 handoff text says 60; the list holds 64) over `dist/**/*.{js,css}`. Tier B is 9 substring tokens over every text file outside third-party `vendor/`, with `sek-core` scanned, and five exact-line allowlist entries (four `section-editor-kit-pro` integration guards and path lines in `MetaBox.php` and `AdminPages.php`, and one developer comment in `assets/admin-chrome.css`), each with a recorded reason and a `count: 1`. `GlobalSectionsTab` and `GlobalSectionField` are deliberately absent from the denylist (the Phase 1 review found the global-section strings family code-only and in free), and a test pins that decision. The placeholder rule is URL-shaped (`scheme://` plus `localhost`, `*.example.invalid` or `*.example.com`) with two allowlisted bundle shapes.

Grounding, from `git status` / `git diff --stat` at the start of this step: three modified tracked files (`.context/praxis/config/commands.json`, `package.json` and the task's `handoffs/index.yaml`; 14 insertions, 2 deletions) and two new source files, `scripts/check-package.mjs` and `scripts/check-package.test.ts`, plus the task's untracked handoffs. Nothing under `FREE/`, `src/`, `packages/` or `scripts/package-free.mjs` changed.

## Evaluator Evidence

Verdict pass, iteration 1. type-check, lint and the full test run (136 files, 2217 tests; 94 in `check-package.test.ts`) exit 0, and `npm run package:free` exits 0.

`npm run check:package` exits **1** with only `placeholder-urls` failing, as designed:

```
PASS main-file
PASS no-source-maps
PASS no-dev-cruft
PASS no-symlinks
PASS vendor-no-dev
PASS premium-denylist
FAIL placeholder-urls
  section-editor-kit.php:31: define('SEK_DOCS_BASE_URL', 'http://localhost:4321/');
PASS freshness
...
FAILED rules: placeholder-urls
```

`npm run check:package -- --allow-placeholder-urls` exits **0**: `BYPASSED placeholder-urls` (hit still printed), the `====` banner ("not releasable until pds-6-1 swaps the domains") and `OK (placeholder-urls BYPASSED, not releasable)`, with no `FAIL`. `git status --porcelain` was identical before and after.

Mutation table (scratch copies of `build/`, all with `--allow-placeholder-urls` unless noted):

| Mutation | Expected | Observed FAIL lines | Exit |
|---|---|---|---|
| `dist/assets/zzz.js.map` added | no-source-maps | no-source-maps | 1 |
| `/*# sourceMappingURL=x.css.map */` appended to the CSS | no-source-maps | no-source-maps (css:6537) | 1 |
| `includes/.DS_Store` | no-dev-cruft | no-dev-cruft (hidden file) | 1 |
| `docs/a.md` | no-dev-cruft | no-dev-cruft (docs at root) | 1 |
| symlink `starter/lnk` | no-symlinks | no-symlinks | 1 |
| `doctrine/instantiator` added to `installed.json` | vendor-no-dev | vendor-no-dev | 1 |
| `sek-core` replaced by a symlink | vendor-no-dev + no-symlinks | no-symlinks, vendor-no-dev | 1 |
| `var a=wcpMassMigration;` appended to `main-D5rPvyjM.js` (Tier A) | premium-denylist + freshness | premium-denylist, freshness | 1 |
| `// section-editor-kit-pro` new line in `AdminPages.php` (Tier B) | premium-denylist | premium-denylist (AdminPages.php:1566) | 1 |
| `Install Section Editor Kit Pro` in `readme.txt` | premium-denylist | premium-denylist (readme.txt:24) | 1 |
| `https://docs.example.invalid/x` in `readme.txt`, no flag | placeholder-urls x2 | placeholder-urls (readme.txt:24 and section-editor-kit.php:31) | 1 |
| delete the `Requires PHP:` line | main-file | main-file | 1 |

Exit paths: a missing artifact dir gives exit 2 with a "Run npm run package:free" hint; `installed.json` = `{not json` gives exit 2 with `ERROR vendor-no-dev` and every other computed rule still printed; a deleted `installed.json` gives exit 1 (`FAIL vendor-no-dev: missing`).

Freshness (four scratch copies): a leading space in `WysiwygField-BQgjD9PK.js` gives exit 1 `FAIL freshness` (content differs); deleting `UserField-BfHuZ9sU.js` gives `FAIL freshness` (missing); adding `dist/assets/extra.js` gives `FAIL freshness` (extra); a `//# sourceMappingURL=` last line gives `FAIL no-source-maps` only, with freshness passing because mapping comments are normalised. After all runs the work tree and `build/` were unchanged.

Allowlist audit: all five Tier B lines and both placeholder shapes were located at their recorded file and line, contain the token, and are true to their reason. An independent `rg -uu` sweep of the nine Tier B tokens returned exactly the five allowlisted lines; the URL-shape sweep returned the two allowlisted bundle shapes plus `section-editor-kit.php:31`; all 64 Tier A names had no hits in `dist/`; the loaded Tier A list equals the pds-1-2 list. Legitimate content on the clean base stayed quiet: `dist/.vite/manifest.json`, `vendor/bin/yaml-lint`, `vendor/opis/string/.editorconfig`, `you@example.com` in `includes/DemoShortcodes.php` and the global-section strings in the bundle. The detector self-sweep of the test file and the subprocess sweep (hits only in the header comment, lines 16 and 18) were both clean.

## Deviations from Plan

None. The generator reported none. The two-tier denylist, dropping `GlobalSectionsTab`/`GlobalSectionField`, the exact-line allowlist, the URL-shaped placeholder rule and the optional positional artifact dir are task-creation decisions in the manifest, so they are not deviations. In-scope fixes (not deviations): the generator's first test-file draft carried an unused `@ts-expect-error` and an unused constant, which `tsc -b` inside `build:free` rejected and which made the first CLI run exit 2; both were removed, and the CLI now prints the last eight lines of a failed build so such a failure is diagnosable. One runtime-read correction, not a deviation: the pds-1-2 handoff says 60 Tier A names but the list holds 64, and the checker loads all 64. The task's `deviations` array stays empty and the meta counters are unchanged.

### Disposition Shifts

Reinforced: an unclassified or unreadable input is an `error` result with its own exit code, not an exception or a silent pass, and the 2-over-1 precedence belongs in the pure `exitCodeFor`. Reinforced: an allowlist that matches the full trimmed line plus an expected count turns every legitimate edit of an excused line into a deliberate update, which is the intended friction. No pattern was challenged. New: a hidden-file rule should copy the upstream checker's regex verbatim and apply it to file entries only, so `dist/.vite` and `vendor/opis/string/.editorconfig` pass while `.DS_Store` fails.

## Lessons Applied

- `schema-generation-invariant`: `package:free` stays the only producer of `build/`, and the checker only reads and judges it. Its one write is rebuilding the gitignored `FREE/dist` through `build:free`; the evaluator confirmed the artifact and work tree were unchanged after every run.
- `detector-must-not-contain-its-own-token`: the test file builds tokens at runtime (`'scope' + 'Handle'`, `'Greyed' + 'OutTab'`) and imports the token lists from the module; the self-sweep returned `SWEEP_DONE exit=1` (no hits) and the evaluator re-ran it.
- `subprocess-injection-via-args-array`: the single subprocess is `execFileAsync('npm', ['run', 'build:free'], { cwd, maxBuffer })` at `check-package.mjs:679`, with no shell, no Sync variant and a 32 MB `maxBuffer`; the policy sits in the header comment and the five-pattern sweep hit only that comment.
- `fixture-isolation-for-round-trip-tests`: every test builds a synthetic tree in `mkdtempSync` and removes it in `afterEach`; no test touches `build/` or `FREE/`, and the evaluator's mutations ran on scratch copies.
- `handoff-runtime-read`: the generator read the pds-3-1 handoffs, the pds-1-2 sections in full (the 64-versus-60 count), the Phase 1 review and the live `installed.json`, `composer.lock` and Plugin Check regex before writing the rules.
- Universals visibly present: `test-failures-never-out-of-scope` (a `tsc -b` failure in the generator's own test file was fixed in the task, and type-check, lint and the full suite are green); `agent-git-discipline` (no commit, branch or reset; only read-only `git` calls); `out-of-scope-validation` (no edits under `FREE/`, `src/`, `packages/` or `scripts/package-free.mjs`).

## Task Status

`pds-3-2` set to `passed` (`failure_count` stays 0, `last_failure_reason` empty). `current_phase` stays 3. `next_task` is now `pds-3-review`. Phase 3 completion: both Phase 3 implementation tasks (pds-3-1 and pds-3-2) have `status: passed`; only the `pds-3-review` gate remains.

## Assumption Validation Log audit (plugin-directory-submission spec.md)

This audits the spec-under-review's own AVL (`plugin-directory-submission/spec.md`, section `### Assumption Validation Log`, rows A1-A7), confirmed present with `rg -n 'Assumption Validation Log' spec.md`. No AVL row validated by this task: Phase 3 packages and gates the artifact, and none of A1-A7 concerns the packager or the release gate. `spec.md` is unchanged.

| Row | Status after this session | Disposition |
|---|---|---|
| A1 | Confirmed (code-side); closed-with-deferral to pds-6-3 | Unchanged |
| A2 | Confirmed | Unchanged |
| A3 | Pending (pds-6-3) | Unchanged |
| A4 | Confirmed | Unchanged |
| A5 | Pending (pre-submission checklist) | Unchanged: the placeholder rule is A5's guard, not its validation. It keeps `SEK_DOCS_BASE_URL` from shipping a placeholder, but whether the production domains resolve is validated at pds-6-1 and the pre-submission checklist |
| A6 | Pending (pds-5-2) | Unchanged |
| A7 | Pending (human review gate) | Unchanged |

## Coordination Notes

Sweep at the start of this step: `rg -n -F '[pds-1-2 → pds-3-2]' progress/` found both notes open, in eight copies: `session-002.md:84,86` (source), `session-005.md:92,93` and `session-007.md:81,82` (numbered re-carries) and `session-015.md:122,123` (line-start re-carries). Both closing conditions are met, so every copy was flipped to `(closed: pds-3-2)` and the two source-level lines and the two line-start re-carries also gained a `(resolved: pds-3-2 — …)` clause:

- Denylist note (`check:package denylist`, from pds-1-2's "Pro-only identifiers"). Condition met: the denylist is built from that list (64 names loaded, equal to the pds-1-2 list per the evaluator's diff) and every exclusion is reasoned in the generator handoff (five Tier B allowlist entries with reasons, `GlobalSectionsTab`/`GlobalSectionField` excluded by the Phase 1 review decision). The evaluator's independent sweeps matched the allowlist exactly.
- Placeholder-URL note (`check:package placeholder-URL rule`). Condition met: the two bundle shapes (`linkUrlPlaceholder: "https://example.com"` at `main-D5rPvyjM.js:7316` and `new URL(url, "http://example.com")` at `:19685`) are allowlisted, and the evaluator saw both stay quiet in `check:package`.

Re-running `rg -n -F '[pds-1-2 → pds-3-2]' progress/` after the flip shows 9 hits: the 8 flipped copies, all reading `(closed: pds-3-2)`, plus a prose mention in `session-016.md:65` that records the notes as left untouched. `rg -n 'COORDINATION-NOTE \(open\): \[pds-1-2 → pds-3-2\]' progress/` returns no hits, so no `(open)` copy of either closed note remains.

No leak was classified by the generator's dry run: the only unallowlisted hit is the expected `SEK_DOCS_BASE_URL` placeholder, so no `[pds-3-2 → pds-3-review]` note is needed. `GlobalSectionsTab` and `GlobalSectionField` are absent from the denylist by the maker decision above, recorded here rather than as a note.

The placeholder-domain follow-up is a new note:

COORDINATION-NOTE (closed: merged into the session-033 closure token): [pds-3-2 → pds-6-1] check:package placeholder-urls must exit 0 after the domain swap (it currently fails only on SEK_DOCS_BASE_URL at section-editor-kit.php:31); drop --allow-placeholder-urls from pds-5-2's loop once green (deferred: the domains are bought and swapped by pds-6-1, per maker decision D1)

The standing `[pds-3-1 → pds-3-2]` note in `session-016.md:70` (zip entry order and the freshness normalisation) was left untouched, as were all other open notes. The evidence shows the checker already meets it (no slash-inclusive ordering assumption, and freshness normalises maps and mapping comments), so a review can disposition it; its owner, pds-3-2, has now passed.

Self-grep: `rg -n 'COORDINATION-NOTE \(open\)' progress/session-017.md` returns 1 line for the 1 freshly emitted note. The `(closed: pds-3-2)` token appears on 8 lines across sessions 002, 005, 007 and 015 (2 per session, 4 per note), matching the 8 flipped copies.

## Diagrams

Authored `.context/praxis/diagrams/architecture/release-pipeline.md` (new; `type: flowchart`, `status: implemented`, `tasks: [pds-3-1, pds-3-2]`). One flowchart shows `npm run package:free` (`build:free`, `FREE/dist`, `classifyTrackedPaths()` and staging, the container Composer step, the classmap check, the tree and deterministic ZIP, the before/after status self-check), then `npm run check:package` (`inspectPackage()` rules, the freshness rebuild and `compareDist()`, exit 0/1/2 and the bypass flag). `make plugin-check` (pds-5-1, run in pds-5-2) and the SVN ritual (pds-6-2) are dashed planned nodes. Parse check: the mermaid block was extracted to a scratch file and `npx --yes @mermaid-js/mermaid-cli -i release-pipeline.mmd -o release-pipeline.svg` exited 0 and wrote the SVG. The diagram is added to the `diagrams` array of pds-3-2 in `tasks/index.yaml`.

## Next Action

`pds-3-review` (Phase 3 review) is next. It should disposition the open `[pds-3-1 → pds-3-2]` zip-order note and sweep the open notes, including the new `[pds-3-2 → pds-6-1]` note. pds-5-2 should run `npm run check:package -- --allow-placeholder-urls` until pds-6-1 swaps the domains.
