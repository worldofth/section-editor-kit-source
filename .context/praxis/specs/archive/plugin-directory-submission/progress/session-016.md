# Session 16 - 2026-10-05

## Task: pds-3-1 - Author scripts/package-free.mjs + npm run package:free (deterministic SVN-ready tree + ZIP; add package-free/check-package commands.json tokens)
**Status**: passed
**Type**: standard

## Summary

pds-3-1 opens Phase 3 (Release pipeline). It added `scripts/package-free.mjs` and the `npm run package:free` script. One command now turns the monorepo into `build/section-editor-kit/` (the SVN-ready tree) and `build/section-editor-kit.zip`, a byte-deterministic ZIP whose only top-level entry is `section-editor-kit/`. The script builds the free bundle, enumerates the plugin through `git ls-files` (148 tracked files) and classifies every tracked top-level entry against explicit `KEEP_TOP_LEVEL` and `STRIP_TOP_LEVEL` lists, and throws on any entry in neither list. It stages the 101 kept files plus a filtered `dist/` (37 files kept, 35 stripped: 33 `*.map`, `vite.svg`, `sprites/test-icons.svg`; 33 `sourceMappingURL` comment lines removed). It runs `composer install --no-dev --optimize-autoloader --classmap-authoritative` in the free php-cli container against the staged tree with `sek-core` copied as real files, checks the classmap, runs `php -l` over every staged non-vendor PHP file, and writes the tree and ZIP.

Wiring: `/build/` was added to the root `.gitignore`, `'build'` to ESLint's `globalIgnores`, the `package:free` script to `package.json`, and the `package-free` and `check-package` tokens plus `notes.package-free` to `.context/praxis/config/commands.json`. `scripts/check-package.mjs` was not created; it is pds-3-2.

Grounding, from `git status` / `git diff --stat` at the start of this step: five modified tracked files (`commands.json`, `.gitignore`, `eslint.config.js`, `package.json`, and the task's `handoffs/index.yaml`; 23 insertions, 3 deletions) and one new source file, `scripts/package-free.mjs` (722 lines), plus the task's untracked handoffs. Nothing under `FREE/`, `packages/`, `docker/`, `vite.config.ts` or the `Makefile` changed.

## Evaluator Evidence

Verdict pass, iteration 1. type-check, lint and package-free all exit 0.

- **Determinism.** Two consecutive `npm run package:free` runs gave the same sha256, `ef78eb316f0fe02be3113a866b957fc1f8871aa149f9c921ece5286400fcf7b0` (A == B). The autoloader suffix was `ComposerAutoloaderInit0cbed791426a40d362b8e2c8cb7e0f16` both times (equal to the lock's `content-hash`, so no pin was needed). `zipinfo` shows 0644/0755 modes and a 2026-01-01 timestamp throughout.
- **Tracked-set `comm` check.** Expected 101 tracked files outside `dist/` and `vendor/`, actual 101. `comm -23` (missing) was empty and `comm -13` (extra) was empty. `diff -r` of the extracted ZIP against `build/section-editor-kit/` exited 0.
- **Strip list.** Root-level `find` for `tests`, `bin`, `cli`, `docs`, `phpunit.xml.dist`, `.phpunit.result.cache`, `.gitignore`, `composer.json` and `composer.lock` printed nothing. A hard-exclude sweep outside `vendor/` (`.git*`, `.claude`, `.context`, `.frameworks`, `CLAUDE.md`, `node_modules`, `.env`, `*.log`) printed nothing, and so did a hidden-file sweep. Plugin Check's `look_for_hidden_files` regex (`File_Type_Check.php:221`) tests the final path component only, so the kept `dist/.vite/manifest.json` is not flagged.
- **Maps.** `unzip -Z1 | rg '\.map$'` and `rg -uu -F -l sourceMappingURL` over the extract both exited 1 (no hits), with a positive control (`linkUrlPlaceholder` hits two dist files).
- **Vendor.** `find -type l` is empty; `vendor/section-editor-kit/sek-core/src` is a real directory and `diff -r` against `packages/sek-core/src` exited 0; `installed.json` lists the 7 production packages and none of the lock's 29 `packages-dev` names (overlap `[]`).
- **Classmap and lint.** 31 declared symbols resolved against a 249-entry classmap with 0 failures, independently re-enumerated by the evaluator. `php -l` reported 31/31 clean in the generator's run, and the evaluator re-checked the migrations files and the main file.
- **Fail closed.** `classifyTrackedPaths([... 'evalnew/x.php'])` threw the named "in neither the keep nor the strip list" error and created no files.
- **Isolation.** The before/after `git status --porcelain` diff was empty (plugin plus packages scope, and overall). `git status --porcelain --ignored -- build` shows `!! build/` and `git ls-files build` is empty.

## Deviations from Plan

None. The generator reported none. The `docker run` fallback was implemented but not needed, because `docker compose run` succeeded on both runs; it was rehearsed once by hand in scratch with the exact fallback argv and produced an identical `vendor/`. The following are task-creation decisions recorded in the manifest, so they are not deviations: rewriting the staged `composer.lock` and setting `COMPOSER_MIRROR_PATH_REPOS=1`, the ESLint ignore, the classmap smoke check and the before/after status comparison. The generator's three extra assertions (`installed.json` has `dev: false` and all locked production packages; `vendor/autoload.php` present in the final tree; classmap path equals the declaring file) tighten checks inside the stated scope and are in-scope hardening, not departures. The live tree corrected one prompt fact (33 mapping comments, not 41; the CSS carries none), which is a runtime-read finding rather than a deviation.

### Disposition Shifts

Reinforced: container work belongs in a throwaway staging copy bind-mounted at a container-canonical path, with a preflight that fails loudly if the mount is wrong. Reinforced: an enumerate-then-classify design (explicit keep and strip lists that throw on an unknown entry) is the right fail-closed shape for a release artifact. No pattern was challenged. New: the lock-derived autoloader suffix removes the need to pin `config.autoloader-suffix` for a byte-reproducible vendor tree.

## Lessons Applied

- `subprocess-injection-via-args-array`: all seven `execFileAsync` call sites (lines 246, 323, 354, 369, 403, 541, 586) use args arrays, no shell, no Sync variants and `maxBuffer: MAX_BUFFER`; the policy comment is at lines 111-124 and the five-pattern `rg -F` sweep only hit that comment (lines 112, 117).
- `fixture-isolation-for-round-trip-tests`: `composer install` runs in a `mkdtempSync` staging copy removed in `finally` (lines 594, 661); the committed `composer.*` are only read; the before/after status snapshot throws on any change and held on both runs.
- `host-vs-container-path-discipline`: the host staging path is mounted at `/package`, every in-container argument uses `/package/...` or `/var/www/packages/sek-core`, and a preflight `ls -la /package` must list `composer.json`.
- `handoff-runtime-read`: the generator read both coordination notes, the pcp-baseline rows, the live lock and `composer.json`, `vite.config.ts`, the Plugin Check regex and the predecessor handoffs at runtime, and corrected the 41 versus 33 mapping-comment count against the live tree.
- Universals visibly present: `test-failures-never-out-of-scope` (type-check and lint were run and are green, with lint run after `build/` existed so the ESLint ignore is exercised); `agent-git-discipline` (no commit, branch or reset; only `git status`, `git ls-files` and `git diff`); `out-of-scope-validation` (no edits under `FREE/`, `packages/`, `docker/`, `vite.config.ts` or the `Makefile`; `check-package.mjs` left to pds-3-2).

## Assumption Validation Log audit (plugin-directory-submission spec.md)

This audits the spec-under-review's own AVL (`plugin-directory-submission/spec.md`, section `### Assumption Validation Log`, rows A1-A7), confirmed present with `rg -n 'Assumption Validation Log' spec.md`. No AVL row validated by this task: Phase 3 packages the artifact and validates none of the assumptions (A1-A7 concern theme writes, the render invocation, the starter sections, domains, Plugin Check annotations and guideline #4). `spec.md` is unchanged.

| Row | Status after this session | Disposition |
|---|---|---|
| A1 | Confirmed (code-side); closed-with-deferral to pds-6-3 | Unchanged |
| A2 | Confirmed | Unchanged |
| A3 | Pending (pds-6-3) | Unchanged |
| A4 | Confirmed | Unchanged |
| A5 | Pending (pre-submission checklist) | Unchanged |
| A6 | Pending (pds-5-2) | Unchanged |
| A7 | Pending (human review gate) | Unchanged |

## Coordination Notes

Sweep at the start of this step: `rg -n 'COORDINATION-NOTE \(open\): \[pds-1-[12] → pds-3-1\]' progress/` found both notes open, with the copies below. The evaluator's Phase 3 evidence meets both conditions, so every copy was flipped to `(closed: pds-3-1)`:

- `[pds-1-1 → pds-3-1]` (B004, B005, B044): `session-001.md:102` (source), `session-005.md:89` and `session-007.md:78` (numbered re-carries), `session-015.md:119` (line-start re-carry). Condition met: the three files are absent from the artifact (evaluator Phase 3 step 3).
- `[pds-1-2 → pds-3-1]` (maps): `session-002.md:82` (source), `session-005.md:91` and `session-007.md:80` (numbered re-carries), `session-015.md:121` (line-start re-carry). Condition met: no `.map` entry in the ZIP and no `sourceMappingURL` in the extract.

Re-running `rg -n -F '[pds-1-1 → pds-3-1]' progress/` and `rg -n -F '[pds-1-2 → pds-3-1]' progress/` after the flip shows 4 and 4 hits (8 in total), every one reading `(closed: pds-3-1)`, with no `(open)` copy remaining. The two `[pds-1-2 → pds-3-2]` notes and every other open note were left untouched.

New notes from this task's deferrals:

COORDINATION-NOTE (closed: pds-5-2): [pds-3-1 → pds-5-2] build/section-editor-kit/vendor — the artifact ships upstream package files (opis 223 files, symfony 29) that may include markdown or LICENSE files; Plugin Check exempts `vendor/` from `hidden_files`, but the other file-type checks were not run against vendor (deferred: the Plugin Check run against the packaged artifact is pds-5-2's scope, not the packager's) (resolved: pds-5-2 Pass V and Pass K ran on the artifact, no File_Type_Check item on vendor files, P063 and P001 gone; pcp-report.md § 4)
COORDINATION-NOTE (closed: phase-3-review): [pds-3-1 → pds-3-2] scripts/package-free.mjs zip entry order — entries are byte-sorted on the path without its trailing slash (`Variables/` before `Variables.php`), so `sort -c` on raw `unzip -Z1` names flags it; check:package must not assume slash-inclusive ordering, and the freshness rule diffs artifact `dist/` against `FREE/dist` with maps and mapping comments normalised away (deferred: the checker is authored in pds-3-2) (resolved: phase-3-review — check:package inspects the extracted tree and never the ZIP, so it makes no entry-order assumption (`rg -n -i 'zip|unzip' scripts/check-package.mjs scripts/check-package.test.ts` → exit 1 at review); compareDist normalises maps and sourceMappingURL comment lines away (reviewer mutation #17: no-source-maps FAIL, freshness PASS))

Self-grep: `rg -n 'COORDINATION-NOTE \(open\)' progress/session-016.md` returns 2 lines for the 2 freshly emitted notes. The `(closed: pds-3-1)` token over sessions 001-015 appears on 8 lines (4 per note), matching the 8 flipped copies.

## Diagrams

None authored. `architecture/release-pipeline.md` is deferred to pds-3-2 per project-plan § Diagram Impact. This task's `diagrams` array is empty.

## Next Action

`pds-3-2` (author `scripts/check-package.mjs`, its mutation-self-tested Vitest and `npm run check:package`) is next; its dependency pds-3-1 is now passed. The artifact interface it needs is in the generator result: `build/section-editor-kit/` and `build/section-editor-kit.zip` with the single top-level folder, `dist/` keeping `.vite/manifest.json`, `feature-flags.json` and `icons/feature-icons.svg`, `vendor/bin/yaml-lint` present and legitimate, and `packageFree()` exported.
