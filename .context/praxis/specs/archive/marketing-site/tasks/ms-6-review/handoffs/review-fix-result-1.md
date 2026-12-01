# Review Fix: Phase 6 (Starter-kit ZIP subsystem)

Spec: `marketing-site` · Task: `ms-6-review` · Iteration: 1 · Type: review-fix (inline)
Review report: `.context/praxis/specs/marketing-site/reviews/phase-6-review.md` (findings in `handoffs/review-result-1.md`)
Scope authority: `handoffs/human-decision-result-1.md` (Decision 1 = REQUEST_CHANGES, fix all; Decision 2 = APPROVE all lessons; Decision 3 = APPROVE all templates)

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| L1: ms-6-2 task title says "READMEs" (plural) but a single ZIP-root README is the correct deliverable per research §5 | Low | Fixed | `tasks/index.yaml` ms-6-2 `title` reworded `Author kit READMEs (...)` → `Author kit root README (...)`. Pure label reconciliation; no deliverable change (the generator already correctly authored one root `kit/README.md`). YAML re-parsed clean. |
| L2: string-fragile main-module/entrypoint detection in `scripts/build-kit-zip.mjs:351` | Low | Fixed | Replaced the hand-built `import.meta.url === \`file://${process.argv[1]}\`` comparison with the portable `node:url` form `import.meta.url === pathToFileURL(process.argv[1]).href`; added `pathToFileURL` to the existing `node:url` import and a 4-line explanatory comment. Standalone `npm run build:kit` re-run confirms the entry point still fires (ZIP emitted, 77/50 file contract, byte-clean). |

### Deferred Findings

None. Decision 1 = "fix all"; both Low findings fixed. No Critical/High/Medium existed.

## Lesson Changes Applied (Decision 2 — APPROVE all)

No new lessons, no weight changes, no deprecations/merges (Section 2 recommended none; `total_lessons` stays 85, all four touched weights unchanged: 3/3/5/3). Decision 2 directed capturing the new-surface facets as summary + detail notes; applied to `lessons/index.yaml` summaries AND the matching `lessons/{id}.md` detail files:

- **`enumerate-then-reconcile-for-completeness-contracts`** (w3, unchanged) — added the **non-gated-artefact facet** (first load-bearing use as a MANUAL sweep where the automated gate cannot reach): the kit `README.md` lives under `kit/` outside the `marketing-test` voice-gate scan roots, so the completeness contract (every banned-word stem + em-dash via an inventory-independent `rg -oi '<stem>[a-zA-Z_-]*' | sort -u` per-stem enumeration) is satisfied only by a recorded manual self-check with zero-hit output in the handoff; the handoff is the durable greppable artefact for a surface no CI scans. Ratified from ms-6-2's authoring-judgement addition.
- **`subprocess-injection-via-args-array`** (w3, unchanged) — added the **first standalone build/packaging-script application** (`scripts/build-kit-zip.mjs`): every prior application was a test helper or e2e docker-exec call site; ms-6-1 confirms the four-pattern discipline is build-tooling-general, applied uniformly to `git`/`npm`/`zip`/`git status` shell-outs with the `rg -F` sweep returning only header-comment hits. Refines the prior "build tooling … not load-bearing for safety" counter-example (the project applies it in full for uniformity/auditability regardless of trust tier).
- **`fixture-isolation-for-round-trip-tests`** (w5, unchanged) — added the **build-tooling throwaway-copy facet**: the committed-fixture-corruption failure mode also applies to a packaging script running a destructive Sage `composer`/`vite` build over committed theme sources; `build-kit-zip.mjs` builds in a `mkdtempSync` throwaway copy (symlinking the committed `node_modules`), reads back only `public/build/`, and self-checks with a post-build `git status --porcelain -- site/web/app/themes/` that throws if dirty — the designed-not-asserted form on a build surface. Validation line bumped to four applications.
- **`host-vs-container-path-discipline`** (w3, unchanged) — added the **docker-activation read-side manifestation**: ms-6-1's A1 unzipped the kit into the bind-mounted HOST themes dir then confirmed in-container visibility via `docker exec <container> ls` BEFORE `wp theme activate`, applying the host-vs-container distinction on the READ side of a ZIP round-trip. Validation line bumped to three applications across three phases.

## Template Catalogue Changes Applied (Decision 3 — APPROVE all)

- **R2 (Node-build-script variant) — NEW file `templates/generator/node-build-script.md`.** Codifies the ms-6-1 `build-kit-zip.mjs` archetype as a named first-class generator variant with five load-bearing disciplines: (1) `git ls-files`-driven source enumeration + hard-exclude set + include/exclude assertion; (2) four-pattern args-array subprocess discipline applied uniformly with a pinned header comment; (3) throwaway-copy build isolation + post-build byte-clean `git status --porcelain` self-check (incl. the compute-metric-before-`finally`-cleanup ordering trap); (4) generated-artefact gitignore + idempotence; (5) build-hook ordering (`astro:build:start` before `public/`→`dist/` copy, both-dirs identical-md5 proof) + graceful standalone-extraction skip guard + freshness guard + portable `pathToFileURL` main-module check. Plus host-vs-container discipline for Docker-activation-verified artefacts and the companion four-phase packaging-audit evaluator. Registered in `templates/composition-diagram.md` (detailed `### ` section after `node-subprocess-wrapper.md` + summary bullet). Cross-reference selection guidance added in `generator/node-subprocess-wrapper.md` (§ When This Deviates From general.md) and `generator/general.md` (§ Selection Guidance). Companion packaging-audit note added to `templates/evaluator/prompt.md` (new sub-section under Subprocess-Injection Audit).
- **R1 (content-authoring variant; resolves ms-4-review's deferred R3) — `templates/generator/general.md`.** Added a named `content-authoring` sub-variant of the `self-contained-astro-subpackage` sub-profile (promoted in-place per that section's own promotion rule — still only 2 sub-packages, so not yet a standalone file; the content-authoring facet reached its 3-application threshold ms-4-1/ms-5-1/ms-6-2). It composes the parent's four legs with four content-authoring-specific legs: empty `context[]` + runtime-read list of source-of-truth facts; a per-item content checklist as the documented deliverable contract; a **manual enumerate-then-reconcile voice sweep for surfaces the automated gate cannot reach**; and truth-against-live-source (not invention). Explicitly distinguished from the pre-existing `generator/markdown-content-authoring.md` (schema-bound portable content vs truth-against-live-source astro-subpackage prose). Cited as resolving the ms-4-review Rec 3 deferral.
- **Composition-diagram sync**: the one NEW template file (`node-build-script.md`) is registered in both catalogue surfaces of `composition-diagram.md`. R1 is an in-place named sub-variant of an existing sub-profile inside `general.md` (no new file), so it needs no composition-diagram entry — consistent with how `self-contained-astro-subpackage` itself is catalogued in-place.

## Validation (marketing-scoped tokens from `config/commands.json`)

Working directory: `/data/projects/wp-component-editor/`. Commands run from `marketing-site/`.

| Check | Command | Status |
|-------|---------|--------|
| Type-check | `marketing-type-check` (`astro check`) | PASS — 42 files, 0 errors / 0 warnings / 0 hints |
| Test (voice gate) | `marketing-test` (`vitest run`) | PASS — 2 files, 52/52 (exit 0) |
| Build | `marketing-build` (`rm -rf dist public/downloads && npm run build`) | PASS — exit 0, 7 pages, kit hook regenerated the ZIP |
| build:kit (standalone) | `npm run build:kit` | PASS — ZIP emitted, Sage 70+7=77 / classic 50 file contract, "committed theme trees confirmed byte-clean" |

### Appendix A re-verification (edit touched the packaging script)

- **Subprocess sweep** — `rg -nF -e 'exec(' -e 'execSync(' -e 'execFileSync(' -e 'shell: true' -e 'shell:true' scripts/build-kit-zip.mjs` → 2 hits, both inside the file-header discipline comment (lines 17, 22). Zero executable forbidden calls. The `pathToFileURL` edit introduced no subprocess surface.
- **Fixture-isolation byte-clean** — `git status --porcelain -- site/web/app/themes/` empty after a clean build and after standalone `build:kit`. The committed theme trees are untouched.
- **ZIP in both output dirs + hook ordering** — `starterkit-kit.zip` present in BOTH `public/downloads/` and `dist/downloads/` (247 KB each), identical md5 `81f90273a33fe0bd33ddc080a1a7d1b9` — proves `astro:build:start` fired before Astro's static copy. (md5 differs from the review report's `6c58740a` only because `zip` embeds file mtimes across checkouts; the content contract and both-dir-identity hold.)
- **Entrypoint re-confirmation** — standalone `npm run build:kit` fired `buildKitZip({ force: true })`, confirming the portable `pathToFileURL` main-module check evaluates true under the `node scripts/build-kit-zip.mjs` invocation.

Docker two-theme activation (A1) was NOT re-run — the L2 edit is entrypoint-detection-only and does not touch enumeration, isolation, injection, or the exclude/include set; A1's terminal Confirmed state rests on ms-6-1's two independent docker render cycles (unchanged).

## Git

No `git add` / `git commit` / `git rm` performed — the orchestrator owns commits (`agent-git-discipline`). Working-tree changes: `marketing-site/scripts/build-kit-zip.mjs` (L2), `.context/praxis/specs/marketing-site/tasks/index.yaml` (L1 title), `.context/praxis/lessons/index.yaml` + 4 `lessons/*.md` detail files (Decision 2), `.context/praxis/templates/generator/node-build-script.md` (new), `templates/generator/general.md`, `templates/generator/node-subprocess-wrapper.md`, `templates/composition-diagram.md`, `templates/evaluator/prompt.md` (Decision 3). The regenerated `public/downloads/` + `dist/downloads/` ZIP are gitignored (not tracked).

## For the Documentation Step

- All Phase-6 remediation is complete and every marketing gate is green; the kit ZIP regenerates on `marketing-build` without hard-failing and the committed theme tree stays byte-clean.
- Both Low findings are closed; no findings deferred.
- Decision 2 added facet notes to four existing lessons (no new lessons, no weight changes — `total_lessons` stays 85).
- Decision 3 added one new generator variant file (`node-build-script.md`, registered in the composition diagram) and promoted the `content-authoring` sub-variant in-place in `general.md`, resolving ms-4-review's deferred R3.
- The three Appendix-B coordination notes are unchanged by this review-fix: the `[ms-6-1 → ms-8-2]` ZIP-commit note stays OPEN (owned by Phase 8); the ms-4-1 install-story note stays CLOSED; the A5 analytics note stays OPEN (owned by Phase 7). AVL row A1 remains terminal Confirmed.
- Recommend marking ms-6-review passed and advancing to Phase 7.
