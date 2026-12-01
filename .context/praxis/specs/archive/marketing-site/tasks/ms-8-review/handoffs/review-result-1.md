# Code Review: marketing-site - Phase 8: Repo extraction

## Summary

Phase 8 made both Astro sites standalone and then extracted them from the monorepo.

- **ms-8-1** (monorepo commit `062f57b8`) internalized docs-site's two out-of-tree reads. `skin.css` now imports a byte-identical local `tokens.generated.css`. `generate.mjs` resolves `SCHEMA_PATH` to a byte-identical local `section.schema.json`, `repoRoot` is removed, and `SCHEMA_LABEL` is unchanged, so none of the 43 `_generated/` fragments changed.
- **ms-8-2** prepared the extraction:
  - committed the starter-kit ZIP in marketing-site and stopped ignoring `public/downloads/`;
  - moved docs-site's Netlify config to `docs-site/netlify.toml`, with no `base` and `NODE_VERSION = "24.9.0"`;
  - rehearsed the extraction twice in scratch repos with a guarded script.

  At the human gate, the orchestrator then ran the runbook:
  - `git rm -r --cached` of both sites, plus an anchored root `.gitignore` block and deletion of the root `netlify.toml` (monorepo commit `778af3c3`);
  - one initial commit in each nested repo: docs-site `7b7a3880` (128 files) and marketing-site `d8a614a4` (74 files), both recording `062f57b8`.

I independently re-ran the acceptance proof:

- fresh `git clone` of each nested repo into a `mktemp -d` outside the monorepo, a registry `npm ci`, and every gate;
- the seven in-place `commands.json` site tokens, plus root `docs:build` and `docs:test`;
- both copy-fidelity `diff`s;
- the lost-file comparison of the pre-untrack tree against each initial commit, with a per-blob content comparison;
- forbidden-path and secret sweeps;
- self-containment sweeps from inside each site, with positive controls;
- the root-search visibility measurement;
- the root `type-check`, `lint`, `test` and `build` gates.

**The extraction itself is clean.** Every fresh-clone gate is green. The ZIP that ships from a clone is byte-identical to the committed one, and its contents match the current themes and kit README file by file. Both copies are byte-identical to their sources. Nothing was lost; the only differences are the two intended new files and four intended comment or config edits. No secret or build output is tracked. The monorepo tracks nothing under either site. Both appendix acceptance criteria are **MET**.

The review still surfaces one High and three Mediums outside the extraction's own proof surface:

- **H1:** the monorepo root `npm run lint` is **red**. Root ESLint (and root Vitest) still traverse both nested repos, and ESLint fails on marketing-site's vendored PostHog snippet. The Isolated Sub-Package profile's claim that "the root suites do not traverse into the isolated package" is false for this repo, which is why the failure slipped through Phase 7 and Phase 8.
- **M1:** neither nested repo inherits the parent's ignore rules. `.env.local` and `.env.*` are no longer ignored in a repo whose build reads `PUBLIC_POSTHOG_KEY`.
- **M2:** AVL A4 is still `Pending` at its validating phase.
- **M3:** the `[ms-6-2]` kit-README note names an owner spec that holds no inbound record of it.

Recommendation: **REQUEST_CHANGES**.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `docs-site/src/styles/tokens.generated.css` (ms-8-1, monorepo `062f57b8`) | +89 (new copy) | PASS: `diff` against `src/styles/tokens.generated.css` is empty (re-verified today) |
| `docs-site/src/lib/field-reference/section.schema.json` (ms-8-1) | +4766 (new copy) | PASS: `diff` against `site/web/app/plugins/section-editor-kit/schemas/section.schema.json` is empty |
| `docs-site/src/styles/skin.css` (ms-8-1) | +6/-2 | PASS: `@import "./tokens.generated.css"`; refresh procedure and "never hand-edit" comment beside the import |
| `docs-site/src/lib/field-reference/generate.mjs` (ms-8-1) | +11/-10 | PASS: `SCHEMA_PATH` is local, `repoRoot` is removed, `SCHEMA_LABEL` string is byte-unchanged (only its comment changed), refresh procedure is documented |
| `docs-site/netlify.toml` (ms-8-2, nested `7b7a3880`) | +22 (new) | PASS: repo root, no `base`, `publish = "dist"`, `NODE_VERSION = "24.9.0"`, no IDs, secrets or adapter |
| `marketing-site/netlify.toml` (ms-8-2, nested `d8a614a4`) | +5 | PASS: `[build.environment] NODE_VERSION = "24.9.0"` appended; still no `base`, IDs or adapter |
| `marketing-site/.gitignore` (ms-8-2) | +9/-6 | WARN: `public/downloads/` un-ignored with a correct committed-model and maintenance comment, but the file was not widened to cover the root rules the nested repo no longer inherits (M1) |
| `marketing-site/scripts/build-kit-zip.mjs` (ms-8-2) | +6/-2 (comment only) | PASS: header describes the committed model and regeneration procedure; guard logic untouched |
| `marketing-site/astro.config.mjs` (ms-8-2) | +4/-1 (comment only) | PASS |
| `marketing-site/public/downloads/starterkit-kit.zip` (ms-8-2) | new binary, 247,303 B | PASS: sha256 `82bf607e…8acc`; 163 entries; contents match current `git ls-files` of both themes plus `kit/README.md` byte-for-byte (re-verified today); see L2 for byte determinism |
| `.gitignore` (monorepo `778af3c3`) | +7/-1 | PASS: anchored `/docs-site/` and `/marketing-site/` plus the missing-newline fix; nothing else touched |
| `netlify.toml` (monorepo `778af3c3`) | -25 (deleted) | PASS: absent from the working tree; no tracked root file references it |
| `docs-site/**` and `marketing-site/**` (monorepo `778af3c3`) | 127 + 73 `D` (untracked) | PASS: `git ls-files docs-site marketing-site` is empty |
| `eslint.config.js` and `vite.config.ts` (monorepo, not changed this phase) | 0 | FAIL: still traverse both nested repos; root `lint` is red (H1) |
| `.context/…/progress/session-027.md`, `session-028.md`, `session-021.md`, `spec.md`, `tasks/index.yaml` | bookkeeping | WARN: one stale `(open)` token, re-carry drift, an A4 row still `Pending` and a deviation-count inconsistency (M2, L1) |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check (root `npm run type-check`) | PASS | exit 0 |
| Lint (root `npm run lint`) | **FAIL** | exit 1: 6 errors, all in `marketing-site/src/lib/analytics/posthog-snippet.ts` (`ban-ts-comment` ×1, `no-var` ×4, `prefer-rest-params` ×1). Root `eslint .` traverses the nested repo (H1) |
| Tests (root `npm run test --`) | PASS | 140 files, 2275/2275. This includes 5 test files from inside the nested repos (`docs-site/…/no-emdash.test.ts`, `generate.test.ts`, `smoke.test.ts`; `marketing-site/…/no-emdash.test.ts`, `smoke.test.ts`), which shows root Vitest traverses them too |
| Build (root `npm run build`) | PASS | exit 0 |
| Root `check:tokens` / `check:schema` | PASS | exit 0. The copies' upstream sources are fresh |
| `docs-type-check` / `docs-build` / `docs-test` / `docs-check-field-reference` (in place) | PASS | 0 errors (14 files); 32 pages; 99/99; 43 fragments up to date. The pre-existing sitemap `site` WARN remains (L6) |
| `marketing-type-check` / `marketing-build` / `marketing-test` (in place) | PASS | 0 errors (48 files); 7 pages with `ZIP is fresh … skipping regeneration`; 53/53 |
| Root `docs:build` / `docs:test` | PASS | exit 0 / exit 0 (working tree) |
| Nested repos after all in-place builds | PASS | `git -C docs-site status --porcelain` and `git -C marketing-site status --porcelain` are both empty; HEADs `7b7a388` / `d8a614a` |
| Fresh-clone docs-site (registry `npm ci`) | PASS | type-check 0, build 0 (32 pages), test 0 (99/99), check:field-reference 0 (43); clone status clean after |
| Fresh-clone marketing-site (registry `npm ci`) | PASS | type-check 0, build 0 (7 pages, `theme source not reachable … skipping regeneration (standalone-extraction guard)` logged), test 0 (53/53); `dist/downloads/starterkit-kit.zip` sha256 = committed = `82bf607e…8acc`; clone status clean after |

---

## What's Good

- **The irreversible step was made boring, as designed.** There was a reviewed rehearsal script with a `realpath` scratch guard, `git -C` everywhere and `--show-toplevel` assertions. The runbook was built from lettered single-call blocks with no cross-block variables. It had hard stops for forbidden paths, a `phc_` key and the file count (128/74, matching the rehearsal), a block X abort path, and an EXECUTE gate. Rehearsal counts, parity, file counts and the ZIP hash all reproduced exactly at the generator, evaluator, verifier and reviewer layers.
- **Git discipline held completely.** Each nested reflog shows exactly one `commit (initial)`. The monorepo reflog shows only the two orchestrator task commits. No remote was added, nothing was pushed, and no scratch residue remains in `/tmp`, `/var/tmp` or the tree. `git status --ignored` inside each site shows only `.astro/`, `dist/` and `node_modules/`.
- **Copy fidelity is real, not asserted.** ms-8-1 replaced the copied files with `cp` alone. Both `diff`s are still empty today. `SCHEMA_LABEL` was deliberately left as the upstream provenance string, so the 43 committed fragments did not churn, and `check:field-reference` is green in a fresh clone. The evaluator's two non-vacuity probes, which re-planted the old token import and the old `SCHEMA_PATH` in scratch, showed that the isolated gate can go red.
- **The ZIP model is coherent end to end.** In a standalone clone, `isThemeSourceReachable()` is false, the skip is logged, and the committed bytes ship. In place, `isZipFresh()` short-circuits and the nested repo stays clean. The committed ZIP's contents match the current theme sources and README file by file.
- **Deploy configs are minimal and honest.** Both tomls sit at their repo roots with no `base`, `publish = "dist"` and `NODE_VERSION` pinned, and carry no IDs, secrets or adapters. Neither claims live wiring. The live repoint is an open note with a named owner.
- **The extended pipeline caught what a plain generator loop would not.** The rehearsal found that the root `.gitignore` lacked a trailing newline, and that `set -e` ignores `a && b` and a bare `! cmd`. Both were fixed in the runbook before the gate.

---

## Section 1: Code Findings

Issues found in the code changes. Findings are categorized by severity and numbered sequentially (C1, H1, M1, L1, etc.). All severities are equally actionable — do not skip low-severity items.

### Critical (C)

None.

### High (H)

**H1 — The monorepo root `lint` gate is red because root ESLint, and root Vitest too, still traverse both nested repos.**

- **Evidence:** `npm run lint` (`eslint .`) exits 1 with 6 errors, all in `marketing-site/src/lib/analytics/posthog-snippet.ts`:
  - `@typescript-eslint/ban-ts-comment` on the `// @ts-nocheck` at 1:1;
  - `no-var` at 31:5, 37:11, 55:9 and 63:11;
  - `prefer-rest-params` at 43:68.
- **Where it applies:** `eslint.config.js`'s `globalIgnores(['dist', '**/.astro/**', 'site', '.claude/parallel-worktrees/**'])` does not exclude `docs-site` or `marketing-site`, and ESLint flat config does not read `.gitignore`. Root Vitest (`vite.config.ts` `test.include: ['**/*.{test,spec}.{ts,tsx}']`) also ran 5 nested-repo test files under the root's jsdom config. They are green today, but they are another repository's tests running under the monorepo's toolchain.
- **Origin:** the file arrived in ms-7-1 (`952b1abd`). The phase-7 review and both Phase 8 evaluators marked the root tokens `not-applicable`, following the Isolated Sub-Package profile's statement that "the root suites do not traverse into the isolated package" (`templates/evaluator/prompt.md` § `### Isolated Sub-Package Phase Profile`; repeated in `templates/generator/general.md`). That statement is false for this repo, so the red gate has been latent since Phase 7.
- **Why it belongs to Phase 8:** Phase 8 makes the sites formally foreign to the monorepo, so the boundary belongs here. Per `test-failures-never-out-of-scope`, a red root gate is never pass-eligible.
- **Fix (monorepo commit):**
  1. Add `'docs-site/**'` and `'marketing-site/**'` to `eslint.config.js` `globalIgnores`.
  2. Add `'docs-site/**'` and `'marketing-site/**'` to `vite.config.ts` `test.exclude`. Each nested repo owns its own gates through the `docs-*`/`marketing-*` tokens.
  3. Re-run root `lint` and `test` to green.

  Do not "fix" the vendored snippet to satisfy the root config. It is third-party bootstrap code that is deliberately isolated with `@ts-nocheck`, and marketing-site has no lint gate of its own.

### Medium (M)

**M1 — The nested repos do not inherit the monorepo root's ignore rules, so `.env.local` and `.env.*`, logs and editor directories are no longer ignored.**

- **What changed:** git never reads a parent repo's `.gitignore`. Before extraction, the root rules covered both sites: `*.local`, `*.log`, `logs`, `dist-ssr`, `.vscode/*`, `.idea`, `*.sw?` and `test-results/`. Each nested `.gitignore` carries only `dist/`, `.astro/`, `node_modules/`, `*-debug.log*`, `.env`, `.env.production` and `.DS_Store`.
- **Verified with read-only `git -C <site> check-ignore -q --no-index`:** in both nested repos, `.env.local`, `.env.development`, `.env.production.local`, `debug.log`, `logs/x`, `.vscode/settings.json`, `.idea/x`, `test-results/x`, `dist-ssr/x` and `foo.swp` are all **NOT ignored**. For comparison, in the monorepo `playground/.env.local` is matched by `.gitignore:13:*.local`.
- **Why it matters:** marketing-site reads `PUBLIC_POSTHOG_KEY`, `SITE_URL`, `DOCS_URL`, `WP_ORG_URL` and `FREEMIUM_URL` from env. Astro's documented local override file is `.env.local`, so a developer setting a real key locally and later running `git -C marketing-site add -A` commits it. The D1/D2 hard stop that blocked a `phc_` key ran once, at the initial commit only.
- **Why the parity check missed it:** the ignore-parity check compared the currently-tracked file sets only, so it could not detect lost rule coverage for files that do not exist yet.
- **Inaccurate record:** session-028 Deviation 7 states that these files were "correctly ignored by the nested repos' inherited `.gitignore` files". Nested repos inherit nothing.
- **Fix (one commit in each nested repo, orchestrator-run):**
  1. Add to both nested `.gitignore`s: `.env.*` (with `!.env.example` if one is ever added), `*.local`, `*.log`, `logs/`, `.vscode/`, `.idea/`, `*.sw?` and `test-results/`.
  2. Re-run `check-ignore` against the probe list above.
  3. Correct the Deviation 7 wording in `progress/session-028.md` and `tasks/index.yaml`.

**M2 — AVL row A4 is still `Pending` at its validating phase.**

- `spec.md` A4 ("Copy-by-copy token internalization is right vs a sync step") names `Phase 8 (ms-8-2) — isolated clones` as its Validated When target, and that evidence has landed. Its Outcome cell still ends "Terminal decision on `Confirmed` deferred to ms-8…".
- The phase-8 scaffold deliberately routes the terminal state to this review's human gate, so this is not a process breach. Per the base template's AVL terminal-state checkpoint and `flip-avl-row-at-validating-phase-not-closure`, however, the row must not ship Pending into ms-review-full.
- **Fix:** in this review's review-fix or documentation, flip A4 to the terminal state the human chooses at Decision 1. The reviewer's proposal is under the sign-off points below.

**M3 — The `[ms-6-2, re-carried → plugin-directory-submission]` kit-README note names an owner that has no inbound record of it.**

- Owner correctness: session-028 correctly moved the owner from "Phase 8" to the `plugin-directory-submission` spec. That spec exists and is active, and its summary says it "serves the marketing-site's wp.org plugin prerequisite".
- Actionability: `rg -n -i 'kit README|starterkit-kit|marketing-site|wordpress.org/plugins' .context/praxis/specs/plugin-directory-submission/` returns no reference to the URL swap. The note lives only in marketing-site's progress register, and that register stops being swept once this spec closes after ms-review-full.
- After this phase, the swap is also a multi-repo procedure:
  1. edit `kit/README.md` in the nested marketing-site repo;
  2. run `npm run build:kit` from the monorepo working tree;
  3. commit the regenerated ZIP in the nested repo.

  None of this is visible from the owner spec.
- **Fix:** add an inbound coordination entry to `plugin-directory-submission/spec.md` (Dependencies, or a Coordination/Inbound-notes section). It should name the file, the placeholder URL, the three-step regeneration procedure and the origin tag `[ms-6-2]`. Then append "(inbound pointer recorded in plugin-directory-submission/spec.md)" to the session-028 note. The note itself stays `(open)`.

### Low (L)

**L1 — Coordination-register and deviation bookkeeping hygiene.**

- (a) `progress/session-027.md:26` still reads `COORDINATION-NOTE (open): [ms-6-1 → ms-8-2]` (the ZIP note). The same note is closed at its origin (`session-021.md:116`, `(closed: ms-8-2)`), and the resolution is real (the ZIP is tracked in `d8a614a4`). Any future `COORDINATION-NOTE \(open\)` sweep will re-surface an already-resolved note, which is the docs-site phase-10 L1 precedent the base template's flip-the-token rule cites. Flip line 26 to `(closed: ms-8-2)`, keeping the body.
- (b) Session-028 re-carried `[ms-7-1]` and `[ms-7-2]` with reworded bodies, against the verbatim re-carry rule. Examples: "domain purchase, DNS routing, and live Netlify account binding" versus the source "buy domain, set DNS, wire Netlify".
- (c) The older open copies of `[ms-6-2, re-carried]` (`session-025.md:85`, `session-027.md:32`) still say "deferred to Phase 8". Three open copies now name two different owners. Annotate the older copies as superseded by session-028's owner correction, or flip them to `(closed: superseded by session-028)`.
- (d) Session-028 Deviation 3 says `budget_counted: true`, while `tasks/index.yaml` says `false`. It also says "Deviations 1, 2, 3 add 3 budget-counted items" next to a 17 → 19 increment. Make the two records agree (index `false`, +2 is the consistent pair).

**L2 — The committed ZIP is not byte-deterministic, so an mtime-only touch of a theme file dirties the nested repo with a content-identical blob.**

- `unzip -l` shows 158 of 163 entries stamped `2026-10-02 10:36`, the staging-copy time rather than the source time. The `zip -rq` call in `zipStagingDir` therefore embeds build-time timestamps.
- `isZipFresh()` is mtime-based. When the monorepo checkout touches theme files without changing their content (a branch switch, `git stash` and `pop`, a rebase), the next in-place `marketing-build` regenerates a byte-different ZIP and `git -C marketing-site status` shows it modified.
- This held as "clean" today only because the theme mtimes are older than the ZIP. It was a harmless property of a gitignored artefact in ms-6-1, but now that the ZIP is committed it produces spurious binary churn.
- **Fix (nested marketing-site repo; the ZIP must then be regenerated in the monorepo working tree and committed in the nested repo):**
  1. Normalise the staging mtimes, for example by setting a fixed epoch with `utimesSync` on every staged file before zipping.
  2. Pass `-X` to drop extra attributes.
  3. Optionally switch the freshness check to a content hash.

**L3 — The monorepo now depends implicitly on two untracked nested repos, and nothing at the root says so.**

- Root `package.json` `docs:build`/`docs:test` and the seven `commands.json` `docs-*`/`marketing-*` tokens `cd` into directories that a fresh monorepo clone does not contain. There are no remotes yet, so they cannot be fetched.
- `README.md` and `ARCHITECTURE.md` do not mention the nested-repo topology.
- Both nested `netlify.toml`s say `NODE_VERSION` "matches the monorepo root `.nvmrc` … so the standalone build runs on the same Node as local development", but a standalone checkout has no `.nvmrc`.
- **Fix:**
  1. Add a short "Nested repos" paragraph to the monorepo `README.md` covering: both sites are independent repos in the working tree, how to obtain them, that root `docs:*` and `commands.json` site tokens require them, and the token/schema/ZIP refresh procedures.
  2. Add a `.nvmrc` (`v24.9.0`) to each nested repo, or reword the toml comment.

**L4 — The nested repos are now the only copy of the sites' post-`062f57b8` state.**

- The monorepo has `origin` (GitHub; `main` is ahead 4 and unpushed). Before extraction, the site trees were backed up with it.
- The nested repos have no remote; deferring remotes was a pre-approved deviation. So the ms-8-2 in-site edits (committed ZIP, docs-site `netlify.toml`, the four comment and config edits) and every future site commit exist only on this disk. Content up to `062f57b8` is recoverable from monorepo history.
- **Fix:** create the two remotes and push soon. That is human action, already within the `[ms-8-2 → live-wiring follow-up spec]` note. Confirm the deferral explicitly at Decision 1 (live deploy and remotes sign-off).

**L5 — docs-site's screenshot recapture docs still describe monorepo-root-relative paths.**

- `src/assets/screenshots/manifest.yaml` documents `path` as "relative to the repo root", and all 29 records use `docs-site/src/assets/screenshots/…`.
- `RECIPE.md` tells the reader to join paths to `/data/projects/wp-component-editor/<path>` and points at `.context/praxis/config/commands.json`.
- In the standalone repo, "repo root" now means the docs-site root, where these paths do not resolve. No build, test or check reads these files (verified: no code consumer of `manifest.yaml`), so this is documentation drift, not an out-of-tree read.
- **Fix (nested docs-site repo):** a one-line note in both files: "repo root = the monorepo working-tree root; recapture runs from the monorepo, where the WP Docker stack lives."

**L6 — docs-site's missing `site` option (sitemap skipped) was flagged in four handoffs but never registered.**

- ms-8-1 generator, ms-8-1 evaluator, ms-8-2 evaluator and post-extraction-verify all record `[WARN] [@astrojs/sitemap] … requires the site astro.config option. Skipping.`
- With docs-site now a standalone, deploy-ready repo, its deploy will ship no sitemap. The domain is a live-wiring decision, but the item exists only as prose and no closure sweep will find it.
- **Fix:** emit a greppable `COORDINATION-NOTE (open): [ms-8-review → live-wiring follow-up spec] docs-site astro.config has no site; sitemap skipped until the docs domain is set` in this review's documentation session.

**L7 — marketing-site's token-copy comment is now stale and lacks the refresh procedure that docs-site's copies carry.**

- `marketing-site/src/styles/global.css:10-13` says the local import never reaches "up into the monorepo root the way docs-site/src/styles/skin.css does". ms-8-1 removed that docs-site cross-tree import, so the contrast is now false.
- The comment also says only "copied verbatim, never hand-edited". It does not give the refresh procedure (re-run `npm run generate:tokens` in the monorepo, then re-copy) that docs-site's `skin.css` now documents. A4 rests on that procedure.
- **Fix (nested marketing-site repo):** drop the stale contrast and add the refresh line.

### Process Observations

#### Common Friction Points

- **zsh `PIPESTATUS` and exit-code capture** came up in 3 of 7 reflections: ms-8-1 generator, ms-8-2 generator and ms-8-2 evaluator. The evaluator and review templates already carry the "redirect to a logfile, read `$?`" note; `generator/general.md` does not, and both generators hit it.
- **A bare `=====` separator in a zsh `;` chain** came up in 3 reflections: ms-8-2 generator ×2, evaluator and post-extraction-verify. zsh parses `=====` as a command, exits 1 and truncates the call.
- **Truncated `lessons/index.yaml` read** (521 lines, capped at 327) came up in 2 reflections: both generators. It was harmless this time because the prescribed lessons sat on the first page.
- **Scratch path across fresh shells:** post-extraction-verify had to persist the `mktemp` path to a file. The rehearsal script avoided this by being one call.
- **The in-pipeline human gate surprised the human, and the auto-mode classifier denied block B.** In the extraction result, the human was "not expecting an in-pipeline gate before the phase review" and needed a clarifying exchange. Block B's `rm netlify.toml` was refused as "Irreversible Local Destruction" until per-command approval was used.

#### Effective Patterns

- A rehearsal as a reviewed, single-call script with a realpath guard and `--show-toplevel` assertions. It reproduced identically across three independent runs.
- Counts, expected status and hashes carried as literal assertions from rehearsal into runbook. They made block D's hard stops meaningful.
- Non-vacuity probes (re-planting the old path in scratch) to prove an isolated gate can go red.
- A read-only verifier after the irreversible step, with the pipeline explicitly forbidding a loop back to the generator.

#### Prompt Improvement Recommendations

- Add the logfile-redirect exit-code note, and a "no bare `=====` separators; use `echo '--- x'`" note, to `templates/generator/general.md` (supported by the ms-8-1 and ms-8-2 generator reflections and the ms-8-2 evaluator and verify reflections).
- When a task pipeline contains a `type: human` gate, the create-next-tasks or work-next presentation should announce the gate to the human before dispatch, and say that blocks deleting files will need per-command approval in auto mode (supported by extraction-result-1).

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application, plus specific recommendations for lesson evolution.

### Prescribed vs Applied Analysis

| Task | Prescribed (`tasks/index.yaml`) | Self-reported (`lessons_applied`) | Code evidence | Verdict |
|---|---|---|---|---|
| ms-8-1 | `schema-generation-invariant` | `schema-generation-invariant`, `test-failures-never-out-of-scope`, `handoff-runtime-read`, `sweep-table-in-handoff` | The copies were brought in by `cp`; both `diff`s are empty today; `SCHEMA_LABEL` is byte-unchanged; the `062f57b8` diff touches no `_generated/` fragment; `check:field-reference` is green in a fresh clone. The sweep table (92 = 38 + 47 + 7) reproduces exactly from inside docs-site with `--no-ignore-parent` and a positive control. | **Confirmed, effective.** The prompt's `SCHEMA_LABEL` warning prevented a 43-file fragment rewrite. |
| ms-8-2 | `agent-git-discipline` | `agent-git-discipline`, `schema-generation-invariant`, `handoff-runtime-read`, `test-failures-never-out-of-scope` | Nested reflogs: one initial commit each. Monorepo reflog: only orchestrator task commits. No remotes, no residue. All write-capable git in agent steps was confined to guarded scratch. The ZIP was regenerated via `npm run build:kit` only. | **Confirmed, effective.** The fenced exception (write-capable git allowed only in an asserted-outside scratch directory) held across three agents. |
| ms-8-2 | (not prescribed) | `test-failures-never-out-of-scope`: "All … gates passed" | Root `lint` was red throughout (H1). It was not in `validations` because the profile marked it not-applicable. | **Discrepancy (template-caused).** The lesson was applied to the scoped gates only. The profile's false "root suites do not traverse" premise hid a red root gate. |

Neither task's prescribed lesson was contradicted. The one gap (H1) traces to template prose, not to an agent ignoring a lesson.

### Suggested Actions

- **New lesson, `nested-repo-extraction-inheritance-breaks`** (weight 2, category `platform`). Extracting a subdirectory into a nested git repo gitignored by its parent breaks three kinds of inheritance:
  1. **Ignore rules.** The nested repo does not read the parent `.gitignore` (M1), so ignore parity must be checked on rule coverage with `git -C <site> check-ignore --no-index` over a probe list (`.env.local`, `.env.*`, `*.log`, `.vscode/`, …), not only on the currently-tracked set.
  2. **Root toolchain traversal.** Parent tools that do not read `.gitignore`, such as ESLint flat config and Vitest include globs, still lint and test the nested repo (H1). Exclude it explicitly.
  3. **Root search visibility.** Root `rg` and the Grep tool silently skip the nested repo (see the tooling-visibility measurement below). Search with an explicit path, from inside the site, or through a root `.ignore` negation.

  Origin: ms-8-review H1 and M1, plus the tooling measurement. It falsifies the plan's premise "AI tooling reads the working tree, so gitignoring hides nothing from tooling" (`project-plan.md`, ms-8-2).
- **Sharpen `agent-git-discipline`** (weight unchanged at 3). Add a "fenced rehearsal exception" counter-example: write-capable git (`init`/`add`/`commit`/`clone`) is permitted to a subagent only inside a `mktemp -d` directory asserted outside the repo with `realpath`, with `git -C` on every call and a `--show-toplevel` assertion before `add`/`commit`. Cite ms-8-2, where generator, evaluator and verifier used it with zero breaches.
- **Sharpen `schema-generation-invariant`** (summary addendum, weight unchanged). Add a cross-repo copy facet: when a generated artefact is internalized as a copy into another tree or repo, bring it in by `cp`, prove it with `diff`, keep any embedded provenance label pointing at the canonical source (`SCHEMA_LABEL`), and document the refresh procedure beside the read. Cite ms-1-2 and ms-8-1.
- **Update `netlify-root-toml-base-relative-publish`** (weight 1). Its origin case, docs-site with a root toml and `base = "docs-site"`, was retired at ms-8-2 when docs-site became a standalone repo with its toml at the repo root and no `base`. Add that as a counter-case ("once the sub-directory is extracted to its own repo, the toml moves to that repo's root with no `base`"). Alternatively, deprecate the lesson if no other sub-directory Netlify deploy remains in the monorepo.
- No lesson is proposed for the "prepare, rehearse, gate, execute, verify" shape. It is a pipeline shape and is routed to Section 3 instead.

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality and recommendations for template catalogue evolution. Informed by task-creation-result handoffs (task author intent) compared against actual execution outcomes.

### Task Design Assessment

**ms-8-1**

- **Prompt effectiveness:** high. The task-creation result says the prompt was built so the generator "cannot miss the second read", and it did not. The schema read was internalized, the `SCHEMA_LABEL` trap was avoided, and the 92-hit sweep was fully classified.
- **Prompt issues:** none load-bearing. The ms-8-1 evaluator asked for template paths at the top of the prompt, because it read them late.
- **Template catalogue usage:** `generator/general.md` › `self-contained-astro-subpackage` plus `evaluator/prompt.md` › Isolated Sub-Package was a good fit. Adding the isolated-copy gate and non-vacuity probes was the right augmentation.
- **Validations accuracy:** correct for the sub-package (four `docs-*` tokens). Root `lint` was not covered because of the profile's false traversal premise (H1). docs-site itself lints clean under the root config, so ms-8-1 alone would not have tripped it.

**ms-8-2**

- **Prompt effectiveness:** high. Every design goal in the task-creation result landed: the rehearsal script, self-contained blocks, root edits only on EXECUTE, hard stops before each nested commit, and a status intent at the gate.
- **Prompt issues:**
  - The prompt's suggested `test ! -e a && test ! -e b` and bare `! cmd` shapes are silently ignored by `set -e`. The generator caught and corrected this; the shapes should not be offered again.
  - The parity check was specified as a tracked-file-set comparison only, which is why M1 went unseen.
  - The verify prompt read "staged … `.gitignore` and `netlify.toml`" when those changes are unstaged after blocks B and C (raised in the verify reflection).
- **Template catalogue usage:** a custom pipeline with no catalogue precedent. The flat-dialect `type: human` step with a `decisions:` map worked mechanically in work-next. The friction was human-facing (the surprise gate) and the permission classifier, not pipeline parsing.
- **Validations accuracy:** the seven site tokens were correct, and the real proof (three fresh-clone runs) was strong. Missing: root `lint`/`test` (H1), and an ignore-rule-coverage probe (M1).

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ms-8-1 | `templates/base/standard-pipeline.yaml` | 7 | `self-contained-astro-subpackage` sub-profile; scope widened to the schema (Decision 1); `SCHEMA_LABEL` invariant; isolated-copy gate plus two non-vacuity probes; validations corrected to four `docs-*` tokens; `deviation.md` documentation |
| ms-8-2 | `templates/base/standard-pipeline.yaml` (extended) | 10 | Pipeline extended with `extraction` (`type: human`, `decisions: execute\|abort`) and `post-extraction-verify` (custom read-only); rehearsal script and lettered runbook; fenced scratch-git exception; ZIP commit; netlify move; optional remotes; seven site validations; `deviation.md` documentation |
| ms-8-review | `templates/base/review-pipeline.yaml` | 9 | Phase-8 overlay with one appendix; nested-repo `git -C` inspection; independent fresh-clone proof; tooling-visibility check; A4 as a human sign-off; three-repo commit model in review-fix |

### Pattern Observations

- **Customisation candidates:**
  - The Isolated Sub-Package profile and the `self-contained-astro-subpackage` sub-profile were applied in both Phase 8 tasks, as in every marketing-site phase. The sub-profile's promotion threshold ("if a third distinct sub-package adopts the shape") is **not reached**: only `docs-site` and `marketing-site` use it. Keep it in place in `general.md`.
  - The profile carries a factual error that has now cost a red root gate across two phases (H1). That is a high-priority correction rather than a promotion.
- **Context removal candidates:** none. Both tasks used empty `context[]` plus runtime-read lists, and every listed file was read.
- **Optional step candidates:** none. No step was skipped.
- **Handoff format candidates:**
  - The coordination-note register has no rule for **re-carried copies when a note closes**. Closing only the origin token leaves stale `(open)` copies in later sessions (L1a), and the base template's sweep over `{{spec_path}}/tasks` also surfaces frozen `(open)` copies inside historical handoffs (for example `ms-8-1/handoffs/documentation-result-1.md:82,92`).
  - The extraction pipeline's runbook-plus-result pairing (block outputs verbatim, departures listed) worked well and is worth reusing.

### Specific Recommendations

**Recommendation 1** (priority: high)
- **Template**: `templates/evaluator/prompt.md` § `### Isolated Sub-Package Phase Profile`, and `templates/generator/general.md` § `### Self-Contained Prompt with Runtime-Read List (empty \`context\` array)` (its "Isolated Sub-Package evaluator profile" bullet, in the docs-site check-module worked example, states the same premise).
- **Change**: Replace "The root suites do not traverse into the isolated package" with a verifiable condition: "Mark root `lint`/`test` `not-applicable` ONLY after confirming the root configs exclude the sub-package (`rg -n '<sub-package>' eslint.config.* vite.config.*`); otherwise run root `lint` and `test` too and treat red as a mechanical FAIL." Add one line naming the known trap: ESLint flat config and Vitest include globs do not read `.gitignore`.
- **Evidence**: ms-7-1 introduced `posthog-snippet.ts`. The phase-7 review, the ms-8-1 evaluator, the ms-8-2 evaluator and post-extraction-verify all marked root tokens N/A. Root `npm run lint` has been red since `952b1abd`, and root Vitest runs 5 nested-repo test files.
- **Rationale**: the profile's premise is an assumption that went unchecked, and it hid a red gate for two phases. Making the exclusion a checked precondition turns the N/A from asserted to verified.

**Recommendation 2** (priority: medium)
- **Template**: `templates/composition-diagram.md` § `### Base Pipeline Templates` (add a catalogue note) and, if it recurs, a new `templates/base/irreversible-operation-pipeline.yaml`.
- **Change**: Record ms-8-2's "prepare → rehearse → gate → execute → verify" shape as a named catalogue pattern. Its components:
  - a generator that writes a reviewed single-call rehearsal script and a lettered runbook (`set -euo pipefail`, no cross-block variables, literal placeholders, `if …; then exit 1; fi` rather than `&&` or `!` under `set -e`);
  - an evaluator that re-runs the rehearsal independently;
  - a `type: human` gate with `decisions: execute|abort` whose prompt defines `task_status_intent` for every path (failure paths at `failure_count: 3`);
  - a read-only verifier that may not loop back to the generator.

  Add two mandatory checks learned here:
  1. The rehearsal's ignore parity covers rule coverage (`check-ignore --no-index` over a conventional probe list), not only the tracked set (M1).
  2. The gate is announced to the human before dispatch, with a note that destructive blocks need per-command approval in auto mode.

  Promote it to a base pipeline YAML on a second use.
- **Evidence**: ms-8-2's task-creation result proposes this candidate. Three independent rehearsal runs reproduced identically. M1 is the gap the pattern's parity check left open. Extraction-result-1 records the surprise gate and the block B classifier denial.
- **Rationale**: the shape demonstrably made an irreversible operation safe. Naming it, with its two missing checks, saves the next irreversible task from re-deriving it.

**Recommendation 3** (priority: medium)
- **Template**: `templates/review/phase-review.md` § `### Search-Tool Discipline` (and the mirrored bullet list in `templates/evaluator/prompt.md` § `### Search-Tool Discipline`). Optionally, a repo config change: a tracked root `.ignore` file.
- **Change**: Add a bullet: "Gitignored nested repos (`docs-site/`, `marketing-site/`) are invisible to `rg` and the Grep tool run from the monorepo root with no path argument. An empty result there is a false pass. Search with an explicit site path (`rg PATTERN docs-site`), from inside the site, or over `git -C <site> ls-files`, and pair the search with a positive control." Optionally add a root `.ignore` containing `!/docs-site/` and `!/marketing-site/`. It re-includes both sites for rg and the Grep tool only (git is unaffected), and the nested `node_modules`/`dist` stay excluded through the nested and root ignore rules.
- **Evidence**: measured in this review. From the monorepo root, `rg -l 'check-field-reference'` and `rg -l 'isThemeSourceReachable'` with no path return **0** files, and `--no-ignore-parent` from the root also returns 0. With an explicit `docs-site` or `marketing-site` path, or from inside the site, both hit. The `.ignore` negation re-included a gitignored nested subtree while keeping its `node_modules` excluded in a scratch simulation (`rg --no-require-git`).
- **Rationale**: every future praxis agent searches from the root, and a silent miss on two whole sites is the exact false-pass shape the Search-Tool Discipline section exists to prevent.

**Recommendation 4** (priority: low)
- **Template**: `templates/generator/general.md` § `## How to Work` (add a short "Shell (zsh) hazards" subsection), mirroring `templates/evaluator/prompt.md` § `### Error Capture`.
- **Change**: Copy the existing evaluator note (redirect to a logfile and read `$?`; `PIPESTATUS` is empty in this shell) into the generator template. Add: no bare `=====` separators in `;` chains (use `echo '--- x'`); persist a `mktemp` path to a scratchpad file when it must span Bash calls, or keep the whole sequence in one call.
- **Evidence**: The ms-8-1 and ms-8-2 generators both hit `PIPESTATUS`. The ms-8-2 generator, evaluator and verify hit the `=====` hazard. The verify reflection records scratch-path persistence ceremony.
- **Rationale**: the note already exists in the evaluator and review templates. Generators, the agents without it, are the ones repeating the friction.

**Recommendation 5** (priority: low)
- **Template**: `templates/documentation/deviation.md` § `### Step 3b: Coordination-Note Carry-Forward Register (Conditional)`.
- **Change**: When a note is closed, flip **every** `(open)` copy of it across `progress/` (origin plus all re-carries), not only the origin. State that frozen handoff copies under `tasks/*/handoffs/` are historical and excluded from the authoritative register, and narrow the phase-review sweep to `progress/` plus `spec.md` accordingly.
- **Evidence**: L1a: the ZIP note was closed at `session-021.md:116` but is still `(open)` at `session-027.md:26`. The `ms-8-1` documentation handoff carries frozen `(open)` copies at lines 82 and 92.
- **Rationale**: this prevents the "already-resolved note re-surfaces" class (docs-site phase-10 L1 precedent) structurally rather than by reviewer catch.

---

## Phase 8-Specific Analyses

### Appendix A — Self-Containment & Extraction Audit

**A.1 Self-containment sweeps.** These were run from inside each site with `--no-ignore-parent`, excluding `node_modules`, `dist` and `.astro`, and each was paired with a positive control.

| Site | Sweep | Positive control | Hits and classification |
|---|---|---|---|
| docs-site | `\.\./\.\./\.\.` (non-mdx) | `tokens.generated.css` → `src/styles/skin.css` (hit) | 0 |
| docs-site | `\.\./\.\./\.\.` (mdx) | as above | 92 = 38 `assets` + 47 `lib` + 7 `components`, all in `src/content/docs/<dir>/<file>.mdx` (uniform depth, so `../../../` resolves to `docs-site/src/`). Inside the tree. |
| docs-site | `\.\./\.\./\.\./\.\.` | as above | 0 |
| docs-site | `repoRoot\|REPO_ROOT\|resolve(…'..')\|process.cwd\|__dirname\|/data/projects\|wp-component-editor\|site/web` | as above | `no-emdash.test.ts:24` (`src/lib/__checks__` up two levels is `src`, inside); `generate.mjs:35` `SCHEMA_LABEL` (provenance string, not a read); `RECIPE.md:84`, `manifest.yaml:481`, `no-emdash.test.ts:110` and `netlify.toml:5` (comments or docs only; see L5). **No out-of-tree read.** |
| marketing-site | `\.\./\.\.` | `tokens.generated.css` → `src/styles/global.css` (hit) | 6 component imports, all `src/components/*/` up two levels to `src/`. Inside the tree. |
| marketing-site | root-reference sweep (as above plus `\.context/`) | as above | `build-kit-zip.mjs:60` `REPO_ROOT` (and its uses at 61, 109–118, 323): **the expected exception, guarded.** `no-emdash.test.ts:29` (inside). The rest are comments. |

**Guard verification.** In `buildKitZip()`, `isThemeSourceReachable()` (`existsSync` on both theme directories) is the first statement. When it is false, the function logs and returns before any `REPO_ROOT` read (`gitLsFiles`, the `git status` self-check). The fresh-clone build took exactly this path (`theme source not reachable … skipping regeneration (standalone-extraction guard)`), and `dist/downloads/starterkit-kit.zip` is byte-identical to the committed ZIP. The standalone build's only out-of-tree code path is therefore guarded, and the committed ZIP is what ships. **No unguarded out-of-tree read in any build, test or check path.**

**A.2 Fresh-clone gates.** The clones went into `mktemp -d` under the session scratchpad, outside the repo (realpath-checked, with `--show-toplevel` asserted in each clone), and were deleted afterwards. **`npm ci` came from the registry for both** (no `cp -a` fallback).

| Repo | type-check | build | test | site-specific | clone dirty after? |
|---|---|---|---|---|---|
| docs-site @ `7b7a3880` | 0 (14 files, 0 errors) | 0 (32 pages) | 0 (3 files, 99/99) | `check:field-reference` 0 (43 up to date) | no |
| marketing-site @ `d8a614a4` | 0 (48 files, 0 errors) | 0 (7 pages; themes-unreachable skip logged) | 0 (2 files, 53/53) | `dist/downloads/starterkit-kit.zip` present; sha256 `82bf607e1d6a4baa0d250796d08a4fc053156eb36dbcdd59e06de914800b8acc` matches the committed and working-tree ZIP | no |

**A.3 In-place gates.** All seven `commands.json` site tokens are green (see Validation Results). `git -C docs-site status --porcelain` and `git -C marketing-site status --porcelain` are both empty afterwards; marketing-build took the `ZIP is fresh` path. Root `docs:build` and `docs:test` are also green.

**A.4 Monorepo state.**
- `git ls-files docs-site marketing-site | wc -l` → `0`.
- `git check-ignore -v` → `.gitignore:55:/docs-site/` and `.gitignore:56:/marketing-site/`, both anchored, matching both the directories and `*/package.json`.
- `git status --porcelain` → empty. The only changes since are this review's own `.context/` artefacts.
- `778af3c3` contains exactly: 127 + 73 site deletions, the `.gitignore` +7/-1, the `netlify.toml` deletion and `.context/` bookkeeping.
- No root config, script or test references the removed root `netlify.toml`. The remaining `docs-site` mentions in tracked root files are PHP comments, plus `package.json` `docs:*` (L3). Root `lint` is red for an unrelated traversal reason (H1).

**A.5 Nested repo state.**

| Check | docs-site | marketing-site |
|---|---|---|
| Commits (`rev-list --count --all`) | 1 | 1 |
| Message records monorepo SHA | `… from the wp-component-editor monorepo at 062f57b8` | same |
| Reflog | one `commit (initial)` | one `commit (initial)` |
| Remotes, branches, stash | none, `main`, none | none, `main`, none |
| Tracked `node_modules/`, `dist/`, `.astro/`, `.netlify/`, `.env*` or `*.log` | none | none |
| `git grep` for `phc_[A-Za-z0-9]` / `api_key=` / `secret=` / `password=` / private keys | none | none |
| `status --ignored` | `.astro/`, `dist/`, `node_modules/` only | same |
| og-source fonts, OG PNGs, ZIP | n/a | `scripts/og-source/fonts/{Bitter-Variable.ttf,Manrope-Variable.ttf,OFL.txt}`, `public/og/{compare,default,home,how-it-works,starter-kit}.png` and `public/downloads/starterkit-kit.zip` all tracked |

**Lost-file comparison** (`git ls-tree -r --name-only 062f57b8 -- <site>` compared with `git -C <site> ls-files`):

| Site | Pre-untrack (monorepo) | Nested | Monorepo-only (`<`) | Nested-only (`>`) | Explanation |
|---|---|---|---|---|---|
| docs-site | 127 | 128 | none | `netlify.toml` | Created by ms-8-2 (the root toml's replacement). |
| marketing-site | 73 | 74 | none | `public/downloads/starterkit-kit.zip` | Un-ignored and committed by ms-8-2 (Decision 2). |

**Per-blob content comparison** of the common files: docs-site has **0** differing blobs. marketing-site has **4**: `.gitignore`, `astro.config.mjs`, `netlify.toml` and `scripts/build-kit-zip.mjs`. These are exactly ms-8-2's four edits. Diffed against `062f57b8`, they are comment-only apart from the `.gitignore` rule removal and the `NODE_VERSION` block. **Nothing lost; every difference is explained.**

**A.6 Copy fidelity.**
- `diff src/styles/tokens.generated.css docs-site/src/styles/tokens.generated.css` → empty.
- `diff site/web/app/plugins/section-editor-kit/schemas/section.schema.json docs-site/src/lib/field-reference/section.schema.json` → empty.
- `diff src/styles/tokens.generated.css marketing-site/src/styles/tokens.generated.css` → empty (ms-1-2's copy, still in sync).
- `SCHEMA_LABEL` is byte-unchanged in `062f57b8`.
- `062f57b8` touches no `_generated/` fragment.
- `check:field-reference` is green in place and in a fresh clone. The fragments are unchanged.
- Refresh procedures are documented beside both docs-site reads. marketing-site's is missing (L7).

**A.7 Deploy configs.** Both tomls are correct. Each sits at its repo root with no `base`, `publish = "dist"` and `NODE_VERSION = "24.9.0"`, and has no IDs, secrets or adapter. The root `netlify.toml` is absent. Nothing claims live Netlify wiring. The live repoint is recorded as `COORDINATION-NOTE (open): [ms-8-2 → live-wiring follow-up spec]` (session-028:91).

**A.8 Coordination-note dispositions** (`rg -n 'COORDINATION-NOTE' progress/` plus `spec.md`):

| Note | Current token | Assessment |
|---|---|---|
| `[ms-6-1 → ms-8-2]` ZIP | `(closed: ms-8-2)` at origin `session-021:116` | **Correct.** The ZIP is tracked in `d8a614a4` and ships from a fresh clone. The re-carried copy at `session-027:26` is still `(open)` (L1a). |
| `[ms-8-1 → ms-8-2]` root netlify | `(closed: ms-8-2)` at origin `session-027:34` | **Correct.** `docs-site/netlify.toml` is tracked; root toml deleted in `778af3c3`. |
| `[ms-8-2 → live-wiring follow-up spec]` | `(open)` `session-028:91` | **Correct re-carry (c).** No remotes exist and the live repoint is unrun. The owner spec does not exist yet; ms-review-full must carry it into the spec-closure deferral record. It overlaps `[ms-7-2]`, so consider merging them at closure. |
| `[ms-7-1]` A5 live key | `(open)` `session-028:83` and the `spec.md` A5 cell | **Correct re-carry (c)**, but the body is reworded (L1b). |
| `[ms-7-2]` live Netlify and domain | `(open)` `session-028:85` | **Correct re-carry (c)**, but the body is reworded (L1b). |
| `[ms-6-2, re-carried → plugin-directory-submission]` kit README URL | `(open)` `session-028:87` | **The owner correction is right.** The `plugin-directory-submission` spec exists and serves this prerequisite. The owner holds no inbound record (M3). Older copies still say "Phase 8" (L1c). |
| (new) docs-site sitemap `site` | none | Unregistered (L6). |

**A.9 AVL.** A4 is Phase-8-targeted and still `Pending` (M2). A1, A2, A3 and A6 are terminal. A5 is `Pending (follow-up spec)`, legitimately, because its live evidence is out of scope.

**A.10 Tooling visibility (measured).**

| Invocation (from the monorepo root unless stated) | docs-site token `check-field-reference` | marketing-site token `isThemeSourceReachable` |
|---|---|---|
| `rg -l TOKEN` (no path) | **0 files** | **0 files** |
| `rg -l --no-ignore-parent TOKEN` (no path) | not run | **0 files** |
| `rg -l TOKEN docs-site` / `rg -l TOKEN marketing-site` (explicit path) | 2 files | 1 file |
| `cd <site> && rg -l TOKEN` | not run | 1 file |
| `rg -l -u TOKEN` (no ignore) | not run | 1 file (plus the risk of `node_modules` noise) |

Conclusion: a root search with no path argument silently misses both sites; an explicit path or a search from inside the site finds them. The mitigation is routed to Section 2 (new lesson) and Section 3 (Recommendation 3, plus the optional root `.ignore`). Editor search was not measured, because no editor ran in this session.

**Verdicts.**

- **"`docs-site` and `marketing-site` are self-contained nested git repos gitignored by the monorepo, each building in isolation": MET.**
  - Both are independent repos with one commit each.
  - The monorepo tracks neither, and both are ignored by an anchored rule.
  - Both fresh clones pass every gate with registry `npm ci`.
  - Nothing was lost, and no secret or build output is tracked.

  M1 (lost ignore-rule inheritance) is a forward hygiene gap, not a failure of this criterion as written. Nothing untracked-but-sensitive exists or was committed.
- **"marketing-site builds standalone with no reference outside its own tree": MET.** The only out-of-tree code path (`REPO_ROOT` in `build-kit-zip.mjs`) is guarded and skipped in a standalone build, and the committed ZIP ships byte-identical.

---

## Recommendation: REQUEST_CHANGES

The extraction is sound and both appendix criteria are **MET**. The three-layer proof (generator, evaluator and verifier rehearsals, plus this review's independent fresh clones) agrees exactly. No Critical finding stands, and no appendix item is UNMET.

REQUEST_CHANGES is driven by:

- **H1:** the monorepo root `lint` gate is red. This is never pass-eligible under `test-failures-never-out-of-scope`, and it is a two-line root-config fix that also stops root Vitest from running another repository's tests.
- **M1:** both nested repos stopped ignoring `.env.local`, `.env.*` and logs in a site that reads a PostHog key from env.
- **M2:** A4 must reach a terminal state before ms-review-full.
- **M3:** the kit-README note needs an inbound pointer in the spec that owns it.

The Lows are all small documentation, bookkeeping or determinism items.

**Where fixes land.**

| Repo | Findings | Who commits |
|---|---|---|
| Monorepo | H1 (`eslint.config.js`, `vite.config.ts`); M2 (`spec.md`); M3 (`plugin-directory-submission/spec.md` and session-028); L1, L3 (`README.md`) and L6 (`.context/`) | The review commit |
| Nested marketing-site | M1 (`.gitignore`); L2 (`build-kit-zip.mjs` plus a regenerated ZIP, built in the monorepo working tree); L3 (`.nvmrc` or comment); L7 (`global.css`) | Orchestrator, `git -C marketing-site commit` |
| Nested docs-site | M1 (`.gitignore`); L3 (`.nvmrc` or comment); L5 (`RECIPE.md`, `manifest.yaml`) | Orchestrator, `git -C docs-site commit` |
| None (human action) | L4 (remotes) | Human |

Never `git add -f` a site path in the monorepo.

### Sign-off points for the human-decision gate

- **A4 terminal state. Proposed: Confirmed, with drift accepted as a known limitation.** Evidence:
  - All three copies are byte-identical to their sources today (the two docs-site copies and marketing-site's token copy).
  - Both nested repos build from fresh clones with nothing outside them.
  - The sources churn little: tokens last changed `04e37d1c` on 2026-07-11 and the schema `0da89144` on 2026-07-10, nearly three months without change.
  - The refresh procedure is documented beside each docs-site read; marketing-site's gets one via L7.

  The accepted limitation: there is no automatic drift detector, so a copy goes stale silently until someone re-copies it after `generate:tokens` or `generate:schema`. An optional follow-up, not required for Confirmed, is a monorepo-side `check:site-copies` script that `diff`s the three copies when the nested repos are present.
- **Tooling visibility. Outcome: real gap.** A root `rg` or Grep with no path returns 0 hits for both sites, and `--no-ignore-parent` does not help; an explicit path or a search from inside the site works. The plan's premise ("gitignoring hides nothing from tooling") does not hold. Proposed mitigations:
  1. a Search-Tool Discipline bullet in the review and evaluator templates (Section 3 Recommendation 3);
  2. the new lesson `nested-repo-extraction-inheritance-breaks` (Section 2);
  3. optionally, a tracked root `.ignore` with `!/docs-site/` and `!/marketing-site/`, which restores root rg and Grep visibility without affecting git.

  Choose (1)+(2), (1)+(2)+(3), or accept the reduced visibility.
- **Topology diagram. Proposed: drop it.** The topology is simple (two nested repos, each with its own Netlify config, gitignored by the parent), and it is already stated in both tomls' headers and the root `.gitignore` comment. The L3 README paragraph gives it one discoverable home, which serves agents and humans better than a separate prescriptive diagram.
- **Live deploy and remotes (for confirmation).** The `[ms-8-2 → live-wiring follow-up spec]` deferral is correct, but note L4: until remotes exist, the nested repos are the only copy of the sites' post-`062f57b8` state.
