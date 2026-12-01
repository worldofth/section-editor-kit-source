# Generator Result: ms-8-1 (iteration 1)

## What was implemented

docs-site no longer reads anything outside its own directory. Two cross-tree reads were internalized, mirroring the ms-1-2 `marketing-site` pattern (a byte-identical `cp` plus a same-directory reference):

1. Tokens: `cp src/styles/tokens.generated.css docs-site/src/styles/tokens.generated.css`. `skin.css` now has `@import "./tokens.generated.css";` with a comment saying it is a byte-identical copy and that a refresh means re-running `npm run generate:tokens` in the monorepo and re-copying. The header prose ("canonical generated SEK token file") was changed to "local copy of".
2. Field-reference schema: `cp site/web/app/plugins/section-editor-kit/schemas/section.schema.json docs-site/src/lib/field-reference/section.schema.json`. In `generate.mjs`, `SCHEMA_PATH` is now `resolve(import.meta.dirname, 'section.schema.json')` and `repoRoot` is removed (nothing else used it; confirmed by sweep). The file header comment now describes the local copy, and a comment beside `SCHEMA_PATH` states the refresh procedure (`npm run generate:schema` upstream, re-copy, `npm run generate:field-reference`). `SCHEMA_LABEL` is unchanged, so every `_generated/*.mdx` header is untouched. Only its explanatory comment changed, to say it names the upstream canonical source.

`integration.mjs`, `generate.test.ts` and `check-field-reference.mjs` were read and confirmed to compute no monorepo path of their own. They follow `SCHEMA_PATH`/`generateFromSchema` automatically, so they were not edited. Their comments say "committed schema" and "main repo's check-schema-freshness", neither of which states a monorepo read as fact.

Neither copy was opened in an editor (`cp` only, per schema-generation-invariant).

## Files changed

- `/data/projects/wp-component-editor/docs-site/src/styles/tokens.generated.css` (created): byte-identical copy.
- `/data/projects/wp-component-editor/docs-site/src/lib/field-reference/section.schema.json` (created): byte-identical copy.
- `/data/projects/wp-component-editor/docs-site/src/styles/skin.css` (changed): local `@import`, refresh comment, header wording.
- `/data/projects/wp-component-editor/docs-site/src/lib/field-reference/generate.mjs` (changed): `SCHEMA_PATH` repoint, `repoRoot` removed, header and label comments.

Final `git status --porcelain`: ` M generate.mjs`, ` M skin.css`, `?? section.schema.json`, `?? tokens.generated.css`. Nothing else is touched, and there are no git writes.

## Sweep Table (out-of-tree read sweep)

Command 1: `rg -n "\.\./\.\./\.\." docs-site --glob '!node_modules' --glob '!dist' --glob '!.astro'`. It returned 92 hits (38 assets, 47 lib, 7 components), all in `docs-site/src/content/docs/**/*.mdx` (two directories deep, so `../../../` resolves to `docs-site/src/`).

| Hits | Files | Classification |
|---|---|---|
| `![...](../../../assets/screenshots/*.png)`, 38 lines | editing/{editing-values,lost-values,history-and-clipboard,live-preview,composing-pages}.mdx; defining-sections/{field-types,render-pipeline,global-sections-authoring,config-editor}.mdx; schema-evolution/mass-migration.mdx; reference/field-types-catalogue.mdx; core-concepts/{lost-values,global-sections,sections-and-fields,handles-and-blade}.mdx; getting-started/your-first-section.mdx | Resolves inside docs-site: `docs-site/src/assets/screenshots/` exists. No action. |
| `import ... from '../../../lib/field-reference/_generated/*.mdx'`, 47 lines | reference/field-types-catalogue.mdx (43 imports), defining-sections/field-types.mdx (3), defining-sections/global-sections-authoring.mdx (1) | Resolves to `docs-site/src/lib/field-reference/_generated/`. Inside. No action. |
| `import Premium/PremiumAside from '../../../components/*.astro'`, 7 lines | defining-sections/{global-sections-authoring,config-editor}.mdx; schema-evolution/mass-migration.mdx; core-concepts/global-sections.mdx | Resolves to `docs-site/src/components/` (Premium.astro, PremiumAside.astro exist). Inside. No action. |

The 92 hits are the full output. The isolated-copy build (below) is the end-to-end proof that every one resolves inside the tree.

Command 2: `rg -n "repoRoot|resolve\(.*'\.\.'" docs-site/src docs-site/scripts`.

| Hit | Classification |
|---|---|
| `docs-site/src/lib/__checks__/no-emdash.test.ts:24: const SRC_DIR = resolve(import.meta.dirname, '..', '..');` | `src/lib/__checks__` up two levels is `docs-site/src`. Inside. No action. |
| `repoRoot` | Zero hits. It was removed from `generate.mjs`. |

Positive control: `rg -l 'tokens.generated.css' docs-site/src` returned `docs-site/src/styles/skin.css`, so the search is not silently masked by an ignore rule.

Extra widening sweep (non-MDX, excluding the schema JSON): `rg -n "\.\./\.\./|monorepo|main repo|site/web|import\.meta\.dirname|process\.cwd|__dirname"`. Hits:
- Comments in `generate.mjs`, `skin.css` and `check-field-reference.mjs`. Comment only.
- `SCHEMA_LABEL`, a provenance string, not a read.
- `docs-site/src/assets/screenshots/manifest.yaml:481`, a comment naming a Blade file. Comment only.
- `import.meta.dirname` uses that resolve to `section.schema.json` and `_generated`, and `scripts` to `../src/lib/field-reference/_generated`. All inside.
- The comment-only `../../components/Premium*.astro` usage examples in the two `.astro` files.

`astro.config.mjs` and `tsconfig.json` (`extends: astro/tsconfigs/strict`) contain no `../`. There are no real out-of-tree reads left.

## Diff results

- `diff src/styles/tokens.generated.css docs-site/src/styles/tokens.generated.css`: zero output, exit 0.
- `diff site/web/app/plugins/section-editor-kit/schemas/section.schema.json docs-site/src/lib/field-reference/section.schema.json`: zero output, exit 0.

## `_generated/` idempotence

`git status --porcelain -- docs-site/src/lib/field-reference/_generated` printed nothing after `type-check`, `build` (twice) and `check:field-reference` had each re-run the integration (43 fragments emitted each time). Fragments regenerate byte-identically.

## Gate results (repo root, run in place)

- `cd docs-site && npm run type-check`: `Result (14 files): 0 errors, 0 warnings, 0 hints`. EXIT 0.
- `cd docs-site && npm run build`: `[build] 32 page(s) built`, `Complete!`. EXIT 0. It logs `[WARN] [@astrojs/sitemap] The Sitemap integration requires the 'site' astro.config option. Skipping.` This is an existing warning from the config and is not an error. No `site` is set in docs-site, and the build does not fail on it. It is flagged here for ms-8-2 or the human.
- `cd docs-site && npm run test`: `Test Files 3 passed (3), Tests 99 passed (99)`. EXIT 0.
- `cd docs-site && npm run check:field-reference`: `Field-type reference fragments are up to date (43 fragment(s)).` EXIT 0.

Exit codes were read directly. Build and test were re-run without a pipe, redirecting to log files, after a first pass that piped through `tail` and printed an empty `PIPESTATUS` under zsh.

## Isolated-copy build

Scratch: `/var/tmp/ms81.c5lQvu`. It was created by `mktemp -d` outside the monorepo, the realpath guard passed, and the parent had only `docs-site/` (no `src/`, no `site/`). Copy: `rsync -a --exclude node_modules --exclude dist --exclude .astro docs-site/ "$SCRATCH/docs-site/"`.

`npm ci` path: the real registry install succeeded (EXIT 0). The `cp -a node_modules` fallback was NOT needed. Inside the copy:
- `npm run build`: EXIT 0, 32 pages built.
- `npm run test`: EXIT 0, 99/99 passed.
- `npm run check:field-reference`: EXIT 0, 43 fragments up to date.
- `npm run type-check` (extra): EXIT 0, 0 errors.

The scratch directory was deleted (confirmed gone). The npm audit advisory output from `npm ci` is informational and unrelated.

## Deviations

- Schema internalization (`section.schema.json` copy plus `SCHEMA_PATH` repoint): `pre_approved: true`. The plan named only the token import. A task-creation sweep found the schema read, and the human approved covering both at create-next-tasks.
- Otherwise none. `SCHEMA_LABEL` kept as-is, as instructed.

## Coordination notes

- For ms-8-2: the two copies are now committed inside `docs-site/`, and drift against the monorepo originals is an accepted risk (spec assumption A4). Refresh procedures are in the comments of `skin.css` and `generate.mjs`.
- The root `.gitignore`, `netlify.toml` and `package.json` `docs:*` scripts were untouched, as bounded.
- Nothing in `docs-site/` reads outside its tree anymore, so ms-8-2 can extract it without further path edits. The only monorepo-root reference left is the `SCHEMA_LABEL` provenance string, which is by design.

## Lessons applied

- `schema-generation-invariant`: both generated artefacts were brought in with `cp` only and never opened in an editor. Fidelity was proven with `diff` (zero output twice). The fragments regenerated only through the build integration and `check:field-reference`. A second run left `git status` clean for `_generated/`.
- `test-failures-never-out-of-scope`: all gates are green, including the isolated-copy run. The sitemap WARN is not a failure and is surfaced instead of ignored.
- `handoff-runtime-read`: edit sites were located by structural marker (the `@import` statement, the `repoRoot`/`SCHEMA_PATH` block), and live files were read before editing. The ms-1-2 pattern was confirmed from the live `marketing-site/src/styles/global.css`.
- `sweep-table-in-handoff`: every sweep hit is listed with its classification, and a positive control was run.
