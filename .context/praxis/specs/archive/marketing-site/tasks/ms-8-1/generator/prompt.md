# Generator: ms-8-1 — Make docs-site self-contained

You are a generator implementing task ms-8-1 of the `marketing-site` spec (Phase 8, repo extraction). Your deliverable is a `docs-site/` that builds, type-checks, and tests with **no file read outside its own directory**, so that ms-8-2 can extract it into its own git repo and a standalone Netlify checkout builds. You do not extract anything — that is ms-8-2.

Working directory: `/data/projects/wp-component-editor/`. All paths are relative to that root unless absolute.

## Mode-B self-contained astro brief

Empty `context[]` by design (`generator/general.md` § `self-contained-astro-subpackage` sub-profile). Read the live files in the runtime-read list at session start; the live tree is authoritative over any excerpt quoted here. Re-locate each edit site by its structural marker (the `@import` statement, the `SCHEMA_PATH` export), not by line number — line numbers here are advisory (`handoff-runtime-read`).

## Why this task is wider than the plan says

The plan names one cross-tree read: the token `@import` in `skin.css`. A predecessor sweep at task-creation time found a second one that breaks a standalone build just as hard, and the human approved covering both here:

1. `docs-site/src/styles/skin.css` — `@import "../../../src/styles/tokens.generated.css";` reaches into the monorepo root.
2. `docs-site/src/lib/field-reference/generate.mjs` — `const repoRoot = resolve(import.meta.dirname, '../../../..')` and `SCHEMA_PATH = resolve(repoRoot, 'site/web/app/plugins/section-editor-kit/schemas/section.schema.json')`. This path is read on **every** `astro dev`/`astro build` (`integration.mjs` calls `generateFromSchema()` in its `astro:config:setup` hook and `addWatchFile(SCHEMA_PATH)`), by `generate.test.ts` (it imports `SCHEMA_PATH` and `readFileSync`s it), and by `scripts/check-field-reference.mjs` (it imports `generateFromSchema`). In a standalone checkout all three throw `ENOENT`.

## Predecessor Output (read live before authoring)

ms-1-2 established the internalization pattern for marketing-site, and you mirror it exactly. It created `marketing-site/src/styles/tokens.generated.css` as a byte-identical `cp` of the canonical `src/styles/tokens.generated.css` (verified by `diff`, zero output), and `marketing-site/src/styles/global.css` imports it with a same-directory relative `@import "./tokens.generated.css";`. Its recorded rule: "If the token source ever needs regenerating, that must be done by re-running `scripts/generate-tokens.mjs` against the canonical location and re-copying — never by hand-editing either copy." ms-1-2 recorded no deviations. Copy-by-copy (rather than a sync step) is the spec's accepted approach (assumption A4), drift risk included.

Read the current state of every file you edit before changing it — do not assume contents from this prompt.

## Read first (runtime-read list)

- `docs-site/src/styles/skin.css` — the token `@import` and its header comment.
- `docs-site/astro.config.mjs` — how `skin.css` is loaded (Starlight `customCss`) and how the field-reference integration is registered.
- `docs-site/src/lib/field-reference/generate.mjs` — `repoRoot`, `SCHEMA_PATH`, `SCHEMA_LABEL`, the file header comment, and `generateFromSchema`.
- `docs-site/src/lib/field-reference/integration.mjs`, `docs-site/src/lib/field-reference/generate.test.ts`, `docs-site/scripts/check-field-reference.mjs` — the three consumers of `SCHEMA_PATH`/`generateFromSchema`. Confirm none of them computes its own monorepo path.
- `marketing-site/src/styles/global.css` — the ms-1-2 local-import shape you are mirroring.
- `src/styles/tokens.generated.css` and `site/web/app/plugins/section-editor-kit/schemas/section.schema.json` — the two canonical sources you copy.
- `.context/praxis/research/marketing-site-research.md` — §6 (self-containment blocker + extraction).

## Deliverables

### 1. Internalize the tokens

Copy the canonical token file in with `cp`: `cp src/styles/tokens.generated.css docs-site/src/styles/tokens.generated.css`. Repoint the `skin.css` import to the same-directory copy (`@import "./tokens.generated.css";`). Add a short comment next to the import saying it is a byte-identical copy of the monorepo's generated file, and that a refresh means re-running `npm run generate:tokens` in the monorepo and re-copying — never hand-editing.

### 2. Internalize the field-reference schema

Copy the committed schema in with `cp`: `cp site/web/app/plugins/section-editor-kit/schemas/section.schema.json docs-site/src/lib/field-reference/section.schema.json`. Repoint `SCHEMA_PATH` in `generate.mjs` to that copy, resolved from `import.meta.dirname`. Then remove `repoRoot` if nothing else uses it.

- **Keep `SCHEMA_LABEL` exactly as it is.** It is the provenance string embedded in the header of every committed `_generated/*.mdx` fragment, and it names the upstream canonical source, which is still true. If you change it, all ~43 fragments change. The fragments must regenerate **byte-identically**; any diff under `_generated/` after a build means something went wrong.
- Update the `generate.mjs` header comment ("Reads the committed section.schema.json from the main repo") to describe the local copy and its refresh procedure: regenerate the schema upstream (`npm run generate:schema` in the monorepo), re-copy, then `npm run generate:field-reference`. Touch `integration.mjs`/`check-field-reference.mjs` comments only if they state the monorepo read as fact. Do not change their logic: they consume `SCHEMA_PATH`/`generateFromSchema` and follow the repoint automatically.

### 3. Prove nothing else reaches out

Run `rg -n "\.\./\.\./\.\." docs-site --glob '!node_modules' --glob '!dist' --glob '!.astro'` and `rg -n "repoRoot|resolve\(.*'\.\.'" docs-site/src docs-site/scripts`. As a positive control, run one search you know must hit (for example `rg -l 'tokens.generated.css' docs-site/src`) so that an empty sweep cannot pass silently through an ignore rule. Classify every hit: either it resolves inside `docs-site/` (MDX `../../../assets/...`, `../../../components/...` and `../../../lib/...` resolve under `docs-site/src/`), or it is a comment, or it is a real out-of-tree read you must fix. List every hit and its classification in the handoff. A silently skipped hit is the failure this task exists to prevent.

## Lesson: schema-generation-invariant (weight 3)

Both files you copy are generated artefacts. `tokens.generated.css` is emitted by `scripts/generate-tokens.mjs`, and `section.schema.json` by the monorepo's schema generator. Bring them in with `cp` only, then prove fidelity with `diff` (zero output for both). Never open either copy in an editor. That applies to "small" fixes too: if a copy looks wrong, the source is wrong, so stop and report it. The `_generated/*.mdx` fragments fall under the same rule: they come only from `npm run generate:field-reference` or the build integration. A second run must leave `git status` unchanged (idempotence is the proof).

## Boundaries

- Scope is `docs-site/` only. Do NOT touch the root `netlify.toml`, the root `.gitignore`, `marketing-site/`, the root `package.json` `docs:*` scripts, or the canonical source files. The netlify move and the gitignore are ms-8-2's.
- Do NOT edit any `_generated/*.mdx` fragment by hand.
- Do NOT run any git write command (`git add`, `commit`, `stash`, `rm`, `init`, `mv`). Read-only `git status`/`git diff`/`git ls-files` are fine. The orchestrator owns commits (`agent-git-discipline`). If you feel like checkpointing, write it in your handoff instead.

## Verify

Run each from the repo root and read each exit code directly (not through a `tail` pipe):

```
cd docs-site && npm run type-check
cd docs-site && npm run build
cd docs-site && npm run test
cd docs-site && npm run check:field-reference
diff src/styles/tokens.generated.css docs-site/src/styles/tokens.generated.css
diff site/web/app/plugins/section-editor-kit/schemas/section.schema.json docs-site/src/lib/field-reference/section.schema.json
git status --porcelain -- docs-site/src/lib/field-reference/_generated
```

Then do one isolated-copy build, as a single Bash call: each call is a fresh shell, so `SCRATCH` must be set in the same call that uses it. Guard it: it must be non-empty, and its `realpath` must be outside `/data/projects/wp-component-editor`. Copy `docs-site/` into a fresh `mktemp -d` directory **outside** the monorepo, without `node_modules`, `dist` or `.astro`: `rsync -a --exclude node_modules --exclude dist --exclude .astro docs-site/ "$SCRATCH/docs-site/"`. Inside the copy, run `npm ci`, `npm run build`, `npm run test` and `npm run check:field-reference`. The scratch directory's parent has no `src/` and no `site/`, so any remaining out-of-tree read fails loudly there. If `npm ci` cannot reach the registry, `cp -a` the real `docs-site/node_modules` into the copy (never symlink it) and record the fallback. Delete the scratch directory when done.

`test-failures-never-out-of-scope` (weight 5): every gate above must be green, including any failure you believe pre-dates this task. A non-zero `diff` or a changed fragment is not a done state.

## Output

Write the generator-result handoff (`.context/praxis/templates/handoff/generator-result.md`) with:

- an implementation summary;
- files created and changed, with absolute paths;
- the out-of-tree sweep table (every hit and its classification);
- both `diff` results;
- the `_generated/` idempotence result;
- the four gate results, verbatim and in place;
- the isolated-copy build result, including which `npm ci` path was used;
- deviations, recording the schema internalization as `pre_approved: true` (human-approved at create-next-tasks);
- lessons applied.

Then write `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`, listing the files you read under `predecessor_reads`.
