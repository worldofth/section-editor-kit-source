# Review-Fix Result — ms-8-review (Phase 8: Repo extraction)

Remediation of the human-approved findings from the Phase 8 review. Scope was taken from `human-decision-result-1.md` and applied exactly as recorded:

- **Decision 1** was REQUEST_CHANGES, fix all (H1 to L7), with these sign-offs:
  - A4 set to Confirmed;
  - tooling visibility (1)+(2)+(3), including the tracked root `.ignore`;
  - remotes stay deferred;
  - the topology diagram is dropped.
- **Decision 2** approved all four lesson actions.
- **Decision 3** approved template recommendations 1 to 5.

Everything was done inline. No tasks or sub-phases were created. I ran no `git add`, `commit`, `rm`, `restore` or `init` in any of the three repos.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---|---|---|---|
| H1: root `lint` is red because root ESLint and Vitest traverse both nested repos | High | Fixed | Added `'docs-site/**'` and `'marketing-site/**'` to `eslint.config.js` `globalIgnores` and to `vite.config.ts` `test.exclude`, each with a comment saying why. Root `lint` now exits 0. Root `test` now covers 135 files and 2123/2123 tests; before, it was 140 files and 2275 tests, so the 5 nested test files (99 + 53 tests) are gone. The vendored `posthog-snippet.ts` was not touched. |
| M1: nested repos lost the root ignore-rule coverage | Medium | Fixed | Both nested `.gitignore` files now add `*.log`, `logs/`, `.env.*` (with `!.env.example`), `*.local`, `dist-ssr/`, `test-results/`, `.vscode/`, `.idea/` and `*.sw?`. The redundant `.env.production` line was replaced by `.env.*`. I re-ran `git -C <site> check-ignore -q --no-index` in both repos. All 12 probes are now IGNORED: `.env.local`, `.env.development`, `.env.production`, `.env.production.local`, `.env`, `debug.log`, `logs/x`, `.vscode/settings.json`, `.idea/x`, `test-results/x`, `dist-ssr/x` and `foo.swp`. The negative controls stay un-ignored: `.env.example`, `src/pages/index.astro`, `package.json` and the ZIP. `git -C <site> ls-files -ci --exclude-standard` is empty, so no tracked file became ignored. I corrected the Deviation 7 wording ("inherited") in `progress/session-028.md` and in the ms-8-2 entry of `tasks/index.yaml`. |
| M2: A4 is still Pending | Medium | Fixed | `spec.md` A4 is now **Confirmed**. Validated When reads "Phase 8 (ms-8-1, ms-8-2)", and the Validation Method adds the ms-8-1 `cp`/`diff` evidence and this review's re-verification. The Outcome records the Confirmed decision, the refresh procedure, and the accepted limitation (silent drift, no detector, optional `check:site-copies` follow-up). I re-verified today that all three copies are `diff`-empty and that the source dates are `04e37d1c` 2026-07-11 and `0da89144` 2026-07-10. No other AVL row was changed. |
| M3: the `[ms-6-2]` owner spec has no inbound record of the note | Medium | Fixed | Added a new `## Inbound Coordination Notes` section to `plugin-directory-submission/spec.md` (details below this table). Session-028's note now ends with "(inbound pointer recorded in plugin-directory-submission/spec.md)" and stays `(open)`. |
| L1a: stale `(open)` ZIP note at `session-027.md:26` | Low | Fixed | Flipped to `(closed: ms-8-2)`. The body is kept verbatim, with a `(resolved: …)` clause appended. |
| L1b: reworded re-carries of `[ms-7-1]` and `[ms-7-2]` in session-028 | Low | Fixed | Restored the bodies verbatim from `session-027.md:30` and `:28`. They are now byte-identical to the session-027, session-025 and `spec.md` A5 copies. |
| L1c: older `[ms-6-2, re-carried]` copies still say "Phase 8" | Low | Fixed | Flipped `session-025.md:85` and `session-027.md:32` to `(closed: superseded by session-028)`, bodies verbatim, with a `(superseded: …)` clause appended. Exactly one live `(open)` copy remains, in session-028. |
| L1d: Deviation 3 `budget_counted` disagrees between records | Low | Fixed | Session-028 Deviation 3 now reads `false (folded into Deviation 2's count …)`, which matches the index. The tracking line now reads "Deviations 1 and 2 add 2 budget-counted items" (17 → 19, consistent). |
| L2: the committed ZIP is not byte-deterministic | Low | Fixed | Rewrote `zipStagingDir` in `marketing-site/scripts/build-kit-zip.mjs` (details below this table). The ZIP was regenerated only via `npm run build:kit`; the new sha256 is `df02a50c…debfb7`. |
| L3: implicit dependency on the nested repos | Low | Fixed | Added a `## Nested Repos` section to the monorepo `README.md` (details below this table). Added `.nvmrc` (`v24.9.0`, a `cp` of the root file) to both nested repos, and reworded both `netlify.toml` comments to point at "this repo's .nvmrc". |
| L4: nested repos are the only copy of post-`062f57b8` state | Low | Deferred (human action; deferral confirmed) | No code change, per the sign-off. The remotes stay with the `[ms-8-2 → live-wiring follow-up spec]` note. The README now states that the nested repos have no remotes yet. |
| L5: docs-site recapture docs use monorepo-root paths | Low | Fixed | Added a "Repo root = monorepo working-tree root; recapture runs from the monorepo (WP Docker stack, commands.json)" note to `RECIPE.md` (after the intro) and to `manifest.yaml` (beside the `path:` schema line). Neither uses an em dash. |
| L6: docs-site sitemap `site` gap is unregistered | Low | Handed to the documentation step (verbatim token below) | The review prescribes emitting this note in this review's **documentation session**, which the documentation step writes. |
| L7: stale contrast in marketing-site `global.css` and no refresh line | Low | Fixed | Dropped the stale docs-site contrast. The comment now says the copy is byte-identical and gives the refresh line: re-run `npm run generate:tokens` in the monorepo and re-copy the file. |
| Tooling visibility (3): tracked root `.ignore` | Sign-off | Done | Root `.ignore` contains `!/docs-site/` and `!/marketing-site/` plus a header comment. Verification is in the Validation section. |
| Topology diagram | Sign-off | Dropped | Replaced by the L3 README section, as decided. |

### Change details

**M3: inbound entry in `plugin-directory-submission/spec.md`.** The new `## Inbound Coordination Notes` section names:

- the file, `kit/README.md` in nested marketing-site;
- the real placeholder URL, `https://wordpress-org.example.invalid` (the session-028 body says `https://wordpress.org/plugins/`; that body is left verbatim per the re-carry rule);
- the three-step multi-repo procedure:
  1. edit the README;
  2. run `npm run build:kit` from the monorepo working tree;
  3. commit in the nested repo;
- the origin tag `[ms-6-2]` and a pointer to the live register copy;
- a related item: the pages' `WP_ORG_URL` env var.

**L2: deterministic ZIP.** In `zipStagingDir`:

- Every staged file and directory is stamped with the fixed time `2026-01-01T00:00:00Z` using `utimesSync`.
- Permissions are normalised: directories to 0755, files to 0755 or 0644, so the result no longer depends on umask.
- Entries are passed as an explicit byte-sorted list (no `-r` and its readdir order).
- `zip -X` drops the uid/gid and UT extra fields.
- The zip subprocess runs with `TZ=UTC`, because DOS timestamps are stored in local time.

The header and the `isZipFresh` comments now document this. The optional content-hash freshness check was **not** added. With deterministic bytes, a spurious mtime-triggered rebuild is byte-identical and leaves `git status` clean, which removes the churn L2 describes. A content hash would also need a committed stamp file for no added correctness.

Verification:

- Three regenerations gave identical bytes: the default run, a second run, and a run with `umask 077; TZ=America/New_York`.
- Compared with the committed `82bf607e…` ZIP, the content is identical: the same 163 entry names and an empty `diff -r` of the extracted trees. The README is byte-equal to `kit/README.md`.
- The L2 scenario, reproduced: I touched `site/web/app/themes/starterkit-classic/style.css` (mtime only), then ran an in-place `marketing-build`. It regenerated ("emitted"), and the sha256 was unchanged at `df02a50c…`. The themes' `git status` stayed clean.

**L3: README `## Nested Repos` section.** It covers:

- the topology, and never to `git add -f`;
- how to obtain the repos (no remotes yet; clone into the root once they exist; pre-extraction state at `062f57b8`);
- that root `docs:*` and the `commands.json` site tokens require the nested repos, and that root lint/test exclude them;
- the root `.ignore`;
- the token, schema and ZIP refresh procedures.

## Deferred Findings

| Finding | Severity | Reason |
|---|---|---|
| L4: nested repos are the only copy of post-`062f57b8` site state | Low | Human action (create remotes and push). The deferral to the live-wiring follow-up spec was confirmed at Decision 1. No code path. |
| L6: emit the sitemap `site` coordination note | Low | Not skipped. It is routed to the documentation step, which owns this review's progress session, where the review prescribes it be written. **Documentation step: emit this exact line, which begins its own line, in the ms-8-review session under `### Coordination Notes`:** `COORDINATION-NOTE (open): [ms-8-review → live-wiring follow-up spec] docs-site astro.config has no site; sitemap skipped until the docs domain is set` |

## Lesson Changes Applied

- **New lesson `nested-repo-extraction-inheritance-breaks`** (weight 2, `platform`).
  - Wrote `lessons/nested-repo-extraction-inheritance-breaks.md` first. It covers ignore rules (with the `check-ignore --no-index` probe-list and negative-control procedure), root toolchain traversal (ESLint/Vitest do not read `.gitignore`), and root search visibility (explicit path, from inside the site, or the root `.ignore` negation).
  - It also notes that `rg PATTERN` with no path and a non-TTY stdin reads stdin and appears to hang; use `rg PATTERN .`.
  - Then appended the index entry and changed `total_lessons` from 85 to 86. The index parses, has 86 entries, and there are 86 `.md` files.
- **Sharpened `agent-git-discipline`** (weight unchanged at 3). Added a "Fenced rehearsal exception" counter-example:
  - write-capable git is allowed only inside a `realpath`-asserted, outside-repo `mktemp -d` scratch directory;
  - `git -C` on every call;
  - a `--show-toplevel` assertion before `add`/`commit`;
  - cites ms-8-2 (three agents, zero breaches).

  I added a line to the Validation paragraph and a summary addendum in the index.
- **Sharpened `schema-generation-invariant`** (weight unchanged at 3). Added a "Cross-repo copy facet" paragraph: `cp` in, `diff` to prove, provenance label kept on the canonical source (`SCHEMA_LABEL`), refresh procedure beside the read, and the accepted silent-drift limitation. It cites ms-1-2 and ms-8-1. I added a "When it applies" bullet and a summary addendum in the index.
- **Updated `netlify-root-toml-base-relative-publish`** (weight unchanged at 1). **Reviewer's call: update, not deprecate.**
  - Added the extraction counter-case: the toml moves to the new repo's root with no `base`; ms-8-2 retired the origin case.
  - Rationale: no sub-directory Netlify deploy remains in the monorepo (`git ls-files | rg 'netlify\.toml$'` returns nothing). But the base-relative-publish rule is a durable Netlify fact that the next sub-directory deploy would otherwise re-derive from the live docs, and keeping it at weight 1 costs little.
  - Updated the index summary counter-cases.

## Template Catalogue Changes Applied

1. **Rec 1 (high): Isolated Sub-Package profile premise replaced.**
   - In `evaluator/prompt.md` § Isolated Sub-Package Phase Profile, the false sentence "The root suites do not traverse into the isolated package" is replaced by a verified precondition:
     - mark root `lint`/`test` N/A only after `rg -n '<sub-package>' eslint.config.* vite.config.*` shows the sub-package in both `globalIgnores` and `test.exclude`;
     - otherwise run them and treat red as FAIL;
     - a named trap line: ESLint flat config and Vitest include globs do not read `.gitignore`;
     - the ms-8-review H1 origin.

     Root type-check/build stay N/A. The N/A reason string now cites the verified exclusion.
   - In `generator/general.md`, the same correction is applied to the docs-site check-module bullet ("Isolated Sub-Package evaluator profile").
   - In `generator/general.md`, the sub-profile's validations-correction paragraph now says that a new sub-package must be added to both root exclusions.
2. **Rec 2 (medium): irreversible-operation pattern.**
   - New catalogue-note blockquote under `composition-diagram.md` § Pipeline Types, beside the existing `audit-with-human-gated-write-back` note. It covers:
     - prepare + rehearse: the single-call rehearsal script and a lettered runbook with `set -euo pipefail`, no cross-block variables, literal placeholders, and `if …; then exit 1; fi` hard stops;
     - an independent evaluator re-run;
     - the `type: human` `execute|abort` gate with `task_status_intent` on every path;
     - a read-only verifier that does not loop back to the generator.
   - It includes the two mandatory checks: ignore parity on rule coverage via a `check-ignore --no-index` probe list, and announcing the gate before dispatch, with the auto-mode per-command-approval note.
   - It also recommends reusing the runbook-plus-result pairing.
   - Added a one-line catalogue-note pointer under Template Reference § Base Pipeline Templates. Promotion to `base/irreversible-operation-pipeline.yaml` happens on a second use; no YAML was created.
3. **Rec 3 (medium): Search-Tool Discipline bullet** added to `review/phase-review.md` and mirrored in `evaluator/prompt.md`. It says:
   - gitignored nested repos are invisible to a root search unless the root `.ignore` re-includes them (it now does);
   - for load-bearing zero-hit sweeps, search with an explicit site path, from inside the site, or over `git -C <site> ls-files`, with a positive control;
   - a nested repo that `.ignore` does not list is invisible again;
   - `rg` with no path hangs on a non-TTY stdin, so pass `.`.
4. **Rec 4 (low): new `### Shell (zsh) hazards` subsection** in `generator/general.md` under How to Work, before the Mode-B sub-profile. It covers:
   - the logfile-redirect plus `$?` exit-code capture (mirrors the evaluator's Error Capture);
   - no bare `=====` separators (use `echo '--- label'`);
   - scratch paths do not survive across Bash calls: keep the sequence in one call or persist the path to a scratchpad file.
5. **Rec 5 (low): coordination-note register.**
   - In `documentation/deviation.md` Step 3b:
     - a new checklist item says to flip **every** `(open)` copy of a closed note across `progress/`, origin and all re-carries, and to use `(closed: superseded by session-NNN)` for superseded copies;
     - a new paragraph says the authoritative register is `progress/` plus `spec.md`, and that handoff copies under `tasks/*/handoffs/` are frozen history, never flipped and excluded.
   - The phase-review sweep (step 9) in both `review/phase-review.md` and `review/content-phase-review.md` is narrowed to `{{spec_path}}/progress {{spec_path}}/spec.md`, with the exclusion stated.
   - The composition-diagram description of that sweep is updated to match.

**Composition diagram sync.** The `composition-diagram.md` updates are:

- the Rec 2 catalogue note and the Template Reference pointer;
- the evaluator/prompt.md entry's Isolated Sub-Package description, which now carries the verified-precondition rule (Rec 1);
- the phase-review sweep description, now `progress/` + `spec.md` (Rec 5).

No template file was created, renamed or removed, so the checklist holds:

- every subsection still points to an existing file;
- the Template Reference list and the subsections still agree;
- the only non-file entry is the explicitly labelled catalogue-note line.

## Validation

All commands ran from `/data/projects/wp-component-editor/` unless stated. Exit codes were read from `$?`, with output sent to logfiles. Every gate is green.

| Gate | Result |
|---|---|
| Root `type-check` | exit 0 |
| Root `lint` | **exit 0** (was exit 1 with 6 errors; H1). I re-ran it after all edits: exit 0 |
| Root `test` | exit 0: 135 files, 2123/2123. No nested-repo test files are collected any more |
| Root `build` | exit 0 |
| `docs-type-check` / `docs-build` / `docs-test` / `docs-check-field-reference` (in place) | 0 / 0 / 0 / 0. 14 files with 0 errors; 32 pages; 99/99; 43 fragments up to date. The sitemap `site` WARN is pre-existing and is L6 |
| `marketing-type-check` / `marketing-build` / `marketing-test` (in place) | 0 / 0 / 0. 48 files with 0 errors; 7 pages, with "ZIP is fresh" logged; 53/53. The `dist` ZIP sha256 equals the committed working-tree ZIP, `df02a50c…` |
| L2 mtime-touch reproduction (in-place `marketing-build` after `touch` of a theme file) | exit 0. The ZIP was regenerated and is byte-identical (`df02a50c…`). Theme trees clean |
| **Isolated docs-site gate** | Copied the site with `rsync -a` (excluding `node_modules`, `.git`, `dist` and `.astro`) into a `mktemp -d` under the session scratchpad. The scratch path was checked with `realpath` to lie outside the repo. Then ran registry `npm ci` (exit 0) and type-check / build / test / `check:field-reference`: 0 / 0 / 0 / 0 (0 errors; 32 pages; 99/99; 43 up to date). Scratch deleted afterwards. A clone was not used because the fixes are not committed in the nested repo yet |
| **Isolated marketing-site gate** | Same rsync and `mktemp -d` method (scratch contents: `astro.config.mjs .gitignore kit netlify.toml .nvmrc package.json package-lock.json public scripts src tsconfig.json vitest.config.ts`). `npm ci` exit 0. type-check / build / test: 0 / 0 / 0 (0 errors; 7 pages, with "theme source not reachable … skipping regeneration" logged by the standalone guard; 53/53). `dist/downloads/starterkit-kit.zip` and `public/downloads/starterkit-kit.zip` both have sha256 `df02a50c99920ea5c67be6714f596e68e13ab2aba2d83a55b6ca882dd6debfb7`. Scratch deleted |
| Copy fidelity (A4) | All three `diff`s are empty: docs-site token, docs-site schema, marketing-site token |
| Root `.ignore` visibility | Using `rg -l PATTERN . </dev/null` from the root: `check-field-reference` gives `./docs-site/package.json` and `./docs-site/src/lib/field-reference/generate.mjs`; `isThemeSourceReachable` gives `./marketing-site/scripts/build-kit-zip.mjs` (both were 0 files at review time). Negative control `rg --no-ignore-dot -l check-field-reference .` exits 1 (0 files), which proves the `.ignore` is what restores visibility. Leakage check: `rg --files .` shows 0 paths under `{docs-site,marketing-site}/{node_modules,dist,.astro}/`. `rg --files <site>` gives 127/73 against git's 129/75; the difference is the hidden dotfiles `.gitignore` and `.nvmrc`, which rg skips by default |
| Monorepo integrity | `git ls-files docs-site marketing-site` returns 0. `git check-ignore -v` still matches `.gitignore:55:/docs-site/` and `:56:/marketing-site/`, because git does not read `.ignore`. Each nested repo still has exactly 1 commit |
| Secrets | None found. No `.env*` or secret was tracked or created. No BLOCK-level matter |

The closure-gate re-run rule does not apply. No spec-closure or phase-closure audit has run yet, and the only runtime-adjacent change in the monorepo is the root `vite.config.ts` test-exclude, which the root `test`/`build` above cover. The full-spec review, ms-review-full, runs next with the gates at HEAD.

**Re-review recommendation.** The fixes are small and individually verified above. The documentation step can close ms-8-review, and ms-review-full will re-run the full gate set and the coordination sweep.

## Per-Repo Changed-Files List (for the orchestrator's commits)

**Monorepo** (the review commit; never `git add` any path under `docs-site/` or `marketing-site/`):
- `eslint.config.js` (H1)
- `vite.config.ts` (H1)
- `README.md` (L3)
- `.ignore` (new; tooling visibility (3))
- `.context/praxis/specs/marketing-site/spec.md` (M2: A4 Confirmed)
- `.context/praxis/specs/marketing-site/tasks/index.yaml` (M1: Deviation 7 wording)
- `.context/praxis/specs/marketing-site/progress/session-028.md` (M1 Deviation 7, M3 pointer, L1b, L1d)
- `.context/praxis/specs/marketing-site/progress/session-027.md` (L1a, L1c)
- `.context/praxis/specs/marketing-site/progress/session-025.md` (L1c)
- `.context/praxis/specs/plugin-directory-submission/spec.md` (M3)
- `.context/praxis/lessons/nested-repo-extraction-inheritance-breaks.md` (new)
- `.context/praxis/lessons/index.yaml`
- `.context/praxis/lessons/agent-git-discipline.md`
- `.context/praxis/lessons/schema-generation-invariant.md`
- `.context/praxis/lessons/netlify-root-toml-base-relative-publish.md`
- `.context/praxis/templates/evaluator/prompt.md` (Rec 1, Rec 3)
- `.context/praxis/templates/generator/general.md` (Rec 1, Rec 4)
- `.context/praxis/templates/review/phase-review.md` (Rec 3, Rec 5)
- `.context/praxis/templates/review/content-phase-review.md` (Rec 5)
- `.context/praxis/templates/documentation/deviation.md` (Rec 5)
- `.context/praxis/templates/composition-diagram.md` (Rec 1, Rec 2, Rec 5)
- plus this review's own artefacts: `reviews/phase-8-review.md`, `tasks/ms-8-review/handoffs/*` (including this file), and the orchestrator-edited `handoffs/index.yaml`. I did not register this handoff in `handoffs/index.yaml`; that is left to the orchestrator.

**Nested docs-site** (`git -C docs-site add … && git -C docs-site commit`):
- `.gitignore` (M1)
- `.nvmrc` (new, L3)
- `netlify.toml` (L3 comment)
- `src/assets/screenshots/RECIPE.md` (L5)
- `src/assets/screenshots/manifest.yaml` (L5)

**Nested marketing-site** (`git -C marketing-site add … && git -C marketing-site commit`):
- `.gitignore` (M1)
- `.nvmrc` (new, L3)
- `netlify.toml` (L3 comment)
- `scripts/build-kit-zip.mjs` (L2)
- `public/downloads/starterkit-kit.zip` (L2; regenerated by `npm run build:kit`, sha256 `df02a50c99920ea5c67be6714f596e68e13ab2aba2d83a55b6ca882dd6debfb7`, content-identical to `82bf607e…`)
- `src/styles/global.css` (L7)

There are no `git -C <site> rm --cached` lines: no build output or `.env` was tracked in either nested repo, and none was newly ignored (`ls-files -ci --exclude-standard` is empty in both).

## Notes for the documentation step

- **Emit L6's token verbatim** (see Deferred Findings).
- **A4** is already flipped to Confirmed in `spec.md` by this review-fix. Documentation only needs to confirm and record it, not decide it. A5 is unchanged.
- **Coordination-note state after this fix** (`rg -n 'COORDINATION-NOTE \(open\)' progress/ spec.md`):
  - Live open notes in session-028: `[ms-7-1]` (verbatim), `[ms-7-2]` (verbatim), `[ms-6-2, re-carried → plugin-directory-submission]` (now with the inbound-pointer suffix) and `[ms-8-2 → live-wiring follow-up spec]`.
  - Older `(open)` copies of `[ms-7-1]`/`[ms-7-2]` remain in session-025 and session-027. They are still-open re-carries of the same notes, which is correct.
  - The ZIP note is `(closed: ms-8-2)` at both its origin and its re-carry.
  - The older `[ms-6-2, re-carried]` copies are `(closed: superseded by session-028)`.
  - Per the new Rec 5 rule, the sweep scope is `progress/` + `spec.md`.
- **Topology diagram** was dropped, per the human; the README section replaces it.
- **Process friction from this step:**
  - A root `rg PATTERN` with no path argument hung in the Bash tool, because rg reads a non-TTY stdin. `rg PATTERN .` works. This is recorded in the new lesson and in both Search-Tool Discipline bullets.
  - The zsh `=====` separator hazard (Rec 4) recurred once here and cost one call.
