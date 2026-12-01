# Nested-Repo Extraction Breaks Three Kinds of Inheritance

**What we learned**: Extracting a sub-directory into a nested git repo that the parent repo gitignores does not leave tooling behaviour unchanged. Three kinds of inheritance break at once, and each fails silently:

1. **Ignore rules.** Git never reads a parent repo's `.gitignore`, so the nested repo loses every root rule that used to cover it (`*.local`, `.env.*`, `*.log`, `logs/`, `.vscode/`, `.idea/`, `*.sw?`, `test-results/`, `dist-ssr/` …). A local `.env.local` holding a real key becomes committable with `git -C <site> add -A`.
2. **Root toolchain traversal.** Parent tools that do not read `.gitignore` keep linting and testing the nested repo. ESLint flat config (`eslint .`) and Vitest `test.include` globs both traverse it, so another repository's code runs under the monorepo's rules and jsdom config (and can turn the root gate red).
3. **Root search visibility.** The opposite direction: `rg` and the Grep tool honour `.gitignore`, so a root search with no path argument silently skips the whole nested repo. An empty result there is a false pass. `--no-ignore-parent` from the root does not help.

**Origin story**: marketing-site ms-8-review (Phase 8, repo extraction), findings H1 and M1 plus the review's tooling-visibility measurement.
- H1: root `npm run lint` was red with 6 errors in `marketing-site/src/lib/analytics/posthog-snippet.ts` (vendored PostHog bootstrap), because `eslint.config.js` `globalIgnores` did not exclude the nested repos. Root Vitest also ran 5 nested-repo test files. The red gate had been latent since ms-7-1 because the Isolated Sub-Package profile asserted "the root suites do not traverse into the isolated package".
- M1: `git -C <site> check-ignore -q --no-index` showed `.env.local`, `.env.development`, `debug.log`, `logs/x`, `.vscode/settings.json`, `.idea/x`, `test-results/x`, `dist-ssr/x` and `foo.swp` all NOT ignored in both nested repos. The extraction's ignore-parity check had compared only the currently-tracked file sets, which cannot detect lost rule coverage for files that do not exist yet.
- Visibility: from the monorepo root, `rg -l check-field-reference` and `rg -l isThemeSourceReachable` returned 0 files; an explicit `docs-site`/`marketing-site` path, or a search from inside the site, hit.

This falsified the ms-8-2 plan premise "AI tooling reads the working tree, so gitignoring hides nothing from tooling".

**Root-suite-coupling facet (go-live gl-3-1, gl-3-4, codified at phase-3-review)**: the dependency can also run the other way. A monorepo test or script that reads a nested repo's committed file makes the root gate depend on a checkout that a fresh clone of the monorepo does not have. Either guard it (skip with a logged reason when the nested checkout is absent, as `marketing-site/scripts/build-favicons.mjs` does for an unreachable icon source), or name it in the README's Nested Repos "Root commands that need them" list, so the root gates' stated independence stays true. Evidence: gl-3-1 applied it correctly (the favicon skip guard and `import.meta.dirname` paths); gl-3-4 bent it. `npm run generate:docs-links` and `npm run check:docs-links` exit 2 without `docs-site/`, and root `npm test` fails through `scripts/export-docs-links.test.ts`'s "renders the same bytes as the committed docs-site copy" assertion, while the README said root `npm test` excludes both nested directories and did not list those commands. phase-3-review L2 took the README route and named all three. Origin: go-live gl-3-4, phase-3-review L2 and Section 2 Suggested Action 6.

**When it applies**:
- Any monorepo test or script that reads a nested repo's committed file (a cross-repo freshness check, a copy-parity assertion): guard it with a logged skip, or name it in the README's "Root commands that need them" list.
- Any extraction of a sub-directory into its own git repo that stays inside the parent working tree (gitignored by the parent).
- Any vendored or sub-package directory the parent gitignores but whose files still sit under the parent's lint/test/search roots.
- Reviewing or evaluating a task that marks root gates `not-applicable` for an isolated sub-package.

**What to do**:
- **Ignore rules:** copy the relevant root rules into the nested `.gitignore` at extraction, and check parity on rule *coverage*, not only the tracked set: run `git -C <site> check-ignore -q --no-index` over a conventional probe list (`.env.local`, `.env.development`, `.env.production.local`, `debug.log`, `logs/x`, `.vscode/settings.json`, `.idea/x`, `test-results/x`, `dist-ssr/x`, `foo.swp`), plus a negative control that real source files (`package.json`, `src/…`) are still NOT ignored, and `git -C <site> ls-files -ci --exclude-standard` returning empty.
- **Root toolchain:** exclude the nested repo explicitly in every parent tool that does not read `.gitignore` (ESLint `globalIgnores`, Vitest `test.exclude`). Each nested repo then runs its own gates. Do not "fix" the nested repo's code to satisfy the parent's config.
- **Search:** search the nested repo with an explicit path (`rg PATTERN docs-site`), from inside it, or over `git -C <site> ls-files`, and pair every search with a positive control. Or add a tracked root `.ignore` with `!/<site>/` negations: rg and the Grep tool honour `.ignore` over `.gitignore`, git ignores `.ignore`, and the nested repo's own `node_modules/`/`dist/` stay excluded by its nested `.gitignore`.

**Counter-examples**:
- A sub-directory that is still tracked by the parent repo (not extracted): it inherits the parent `.gitignore`, and root rg sees it. Only the toolchain-traversal facet can still apply.
- A nested repo checked out *outside* the parent working tree: none of the three facets apply, because the parent tools never reach it.
- Note on `rg` with no path argument in a non-interactive shell: when stdin is not a TTY, `rg PATTERN` reads stdin and appears to hang. Use `rg PATTERN .` (or `</dev/null`) in scripts; it searches the same root.

**Validation**: One instance, three facets (marketing-site ms-8-review H1, M1, tooling measurement; remediated in ms-8-review review-fix: root `eslint.config.js`/`vite.config.ts` exclusions, widened nested `.gitignore` files verified by the probe list, tracked root `.ignore` verified by root `rg` hitting both sites with nested `node_modules`/`dist` still excluded). Weight 2: the root-search facet affects every future agent search in this repo. Raised 2 → 3 at go-live phase-3-review (Section 2 Suggested Action 6) with the root-suite-coupling facet: a second spec, applied correctly in gl-3-1 and bent in gl-3-4 (L2).
