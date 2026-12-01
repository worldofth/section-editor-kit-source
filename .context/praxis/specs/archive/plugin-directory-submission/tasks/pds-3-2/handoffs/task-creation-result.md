# Task Creation Result — pds-3-2

## Task overview

pds-3-2 completes Phase 3 by authoring `scripts/check-package.mjs`, its Vitest test, and `npm run check:package`. It is the "check" half of the generator/check pair whose generator is pds-3-1's `package:free`. It judges the artifact against eight rules: main file and header, no source maps, no dev cruft (mirroring Plugin Check's hidden-file rule), no symlinks, no dev Composer packages, a two-tier premium denylist with an exact-line allowlist, a URL-shaped placeholder rule, and a rebuild-and-diff freshness rule. The spec names this as the recurring review trigger that keeps the free/pro boundary from eroding across releases. The task closes the two coordination notes pds-1-2 addressed to it and authors the phase's `architecture/release-pipeline.md` diagram.

## Template catalogue patterns referenced

The generator combines three patterns:

- the subprocess discipline and `pathToFileURL` entry point from `generator/node-build-script.md`, covering the one `build:free` rebuild;
- the exit-code contract from `scripts/check-tokens-freshness.js`;
- the "export a pure compute function the test imports" pattern from `generate-tokens.mjs`. Here that function is `inspectPackage`, with `compareDist` and `exitCodeFor` alongside it.

`generator/general.md` supplies the working discipline. The evaluator adapts `evaluator/prompt.md` (full suite and subprocess audit) and composes T2 and T3 from the generated-artefact overlay. T2 is the evaluator's own independently chosen mutations; T3 shows that freshness fires on drift without side effects. Both run on scratch copies of the artifact, which removes the overlay's restore hazard. Documentation uses `documentation/deviation.md`, extended with the diagram authoring step the plan assigns here.

## Validations rationale

The validations are `[type-check, lint, test, package-free, check-package]`, unchanged from the plan. `test` carries the mutation-tested Vitest file, and `tsconfig.node.json` includes `scripts/*.test.ts` with `allowJs`, so type-check covers the test's imports from the `.mjs`. `package-free` and `check-package` are the tokens pds-3-1 adds. The evaluator is told that the `check-package` pass condition is exit 1 with `placeholder-urls` as the only failing rule. That is the plan's D1 design: the placeholder rule stays red until pds-6-1 swaps the domains. Any other result is a failure.

## Prompt design choices

Two maker decisions taken at task creation reshape the plan's rules. In both, the coordination register and the live bundle contradicted the plan:

- **The denylist.** It has two tiers. Tier A is pds-1-2's Pro-only list (64 entries as written; the handoff's "60" is a miscount), scoped to the bundle because they were computed from it and include generic words. Tier B is a short set of strong signals checked in every non-vendor text file. The plan's `GlobalSectionsTab` and `GlobalSectionField` are dropped: they sit in the free bundle as source comments, and the Phase 1 review ruled that family code-only. The five legitimate `section-editor-kit-pro` lines are excused only by exact path, token and line text. A dry-run inventory against the real artifact must record every hit, and a real leak is escalated rather than allowlisted.
- **The placeholder rule.** It is URL-shaped, so the `you@example.com` input placeholder in `DemoShortcodes.php`, which the pds-1-2 inventory never saw because it only swept the bundle, cannot trip it. The two known bundle hits are matched by their exact text shapes, because chunk names are hashed.

A positional artifact-dir argument lets evaluators and reviewers mutate a scratch copy instead of `build/`. Freshness compares content, not filenames, as the Phase 1 review asked after seeing the bundle hash move without a source diff. The test builds every banned token at runtime and is self-swept before it runs (lesson `detector-must-not-contain-its-own-token`). No static context files were written; every input is read live (Mode B).

## Concerns and risks

The freshness rule rebuilds `FREE/dist`, so `check:package` is not purely read-only. It writes only gitignored build output, and the evaluator proves `git status` is unchanged. A build that changes without a source change (for example after a dependency bump in `node_modules`) will correctly fail freshness until `package:free` is re-run. The handoff should say so, because it reads like a false positive. The Tier A list is a snapshot of one Pro build. Future Pro features add names this list will not know, so the gate catches regressions of today's boundary, not every possible leak. The phase review should judge whether that is acceptable or whether a computed pro-minus-free list is worth adding later. If the dry run finds a real leak, this task cannot fix plugin source; it escalates through a coordination note to the phase review.

### Phase-level catalogue note

Both Phase 3 tasks required a maker decision at authoring time, because the live tree contradicted the plan: the Composer lock pinning the symlink, ESLint linting `build/`, the global-section names sitting in the free bundle, and the PHP email placeholder. This repeats the Phase 2 observation that plans which prescribe a mechanism (rewrite `composer.json`, deny token X) need a live-tree probe of that mechanism at planning time. A second recurring shape is "a generator/check pair over a gitignored, regenerated artifact" (as opposed to a committed one). The generated-artefact overlay assumes a committed artefact and `git diff` checksums; here, scratch copies and content hashes did that job. The phase review may want to note that variant in the overlay.

## Post-review revision (create-next-tasks phase review, REQUEST_CHANGES: fix all)

Every command-line sweep over `build/` uses `rg -uu` with a positive control (H1); the checker walks directories in Node and is unaffected. The test and evaluator now name the co-firing pairs: a real-bundle content change also fails `freshness`, and a `sek-core` symlink fails `vendor-no-dev` and `no-symlinks`. Any other co-failure is a scoping bug (H2). `no-dev-cruft` matches root-only names at depth 1 and tests hidden **files** with Plugin Check's exemptions, with does-not-over-fire cases for `vendor/bin/yaml-lint`, vendor `composer.json` files and `dist/.vite/` (H3, M8). Freshness case f4 now appends a mapping comment, and expects `no-source-maps` to fail and `freshness` to pass (M4). The Tier A count is corrected from 60 to the 64 entries actually listed, and the generator records the count it loads (M7). Exit codes are defined: a missing `installed.json` fails the rule, an unparsable one exits 2, and exit 2 wins over exit 1 while still printing every computed result (L16). Each run rebuilds `FREE/dist`, so runs must never be parallel (L15). The documentation step flips every open copy of a closed note (M6). Also: a Docker preflight before `package:free` in Step 0, the scratch convention (L18), the allowlist line count corrected to five, extra lessons added to the index array (L20), and the generator's validation-boundary override stated.

## Second post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

`vendor-no-dev` checks with `lstat` that neither `sek-core` nor `sek-core/src` is a symlink, so the co-firing pair holds. The Tier A scope-proof test uses a Tier-A-only name such as `scopeHandle`, because six names are in both tiers. The Tier B allowlist matches the full trimmed line with an expected `count` per file, so a copy-pasted excused line fails. (The two `AdminPages` guards are different lines, `$isPremiumActive = …` and `return …`, so all five legitimate lines are separate `count: 1` entries; a third-round review caught an earlier wrong `count: 2` example.) The placeholder allowlist matches its exact shapes with `count: 1`. Under `--allow-placeholder-urls`, the rule reports `BYPASSED placeholder-urls` and is left out of the failing-rules line. A could-not-run result state makes `exitCodeFor` return 2, which is unit-tested. The evaluator's run budget is restated as about 21–22 builds, and a count-mutation check is added. The documentation step parse-checks the new mermaid diagram. The scope checks allow this task's own `handoffs/` files.

## Third post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

The allowlist example was wrong: `AdminPages.php:551` (`$isPremiumActive = …`) and `:831` (`return …`) are different lines. The prompt now lists all five legitimate lines with their exact text as separate `count: 1` entries, with line numbers as locators only. The test case is now "a second copy of an excused line fails", and a synthetic `count: 2` entry passed through `options` unit-tests the count arithmetic.
