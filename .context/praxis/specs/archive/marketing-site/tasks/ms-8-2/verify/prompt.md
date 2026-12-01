# Post-extraction verify: ms-8-2

You are the post-extraction verifier for task ms-8-2. The extraction has already happened. `docs-site/` and `marketing-site/` are now nested git repos inside the monorepo working tree, and the monorepo has staged their removal (it is not committed yet; the orchestrator commits it after documentation). You confirm the end state is correct and that each nested repo builds from a fresh clone. Your verdict is `pass` or `fail`. **You fix nothing**: the extraction is not re-runnable, and any repair is a human decision.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read the latest `handoffs/extraction-result-*.md` (the blocks that ran, `MONO_SHA`, the nested commit SHAs and file counts) and `handoffs/extraction-runbook.md` first. Each Bash call is a fresh shell, so set any variable you need (such as a scratch path) within the same call that uses it.

## Git discipline

Against the monorepo and the nested repos, run read-only git only: `status`, `ls-files`, `check-ignore`, `log`, `rev-list`, `rev-parse`, `remote -v`, `grep`. Your only write-capable git command is `git clone` **from** a nested repo **into** a `mktemp -d` directory asserted to be outside `/data/projects/wp-component-editor`. Do not `add`, `commit`, `restore`, `reset`, `init` or `push` anywhere (`agent-git-discipline`).

## Checks

### Monorepo side

- `git ls-files docs-site marketing-site` is empty.
- `git check-ignore -v docs-site/package.json` and `git check-ignore -v marketing-site/package.json` each report the root `.gitignore` rule.
- `git status --porcelain` shows the staged `D` entries for the two directories, the root `.gitignore` and `netlify.toml` changes, and `.context/` bookkeeping. It shows no `??` entries for either site, and nothing else unexpected.
- The root `netlify.toml` is absent from the working tree, and the root `.gitignore` ends with the anchored `/docs-site/` and `/marketing-site/` block from runbook block B.
- `git check-ignore` is run as two separate calls, one per path. A combined call passes if either path is ignored.
- When you search a site's contents, use `git -C <site> ls-files`/`git -C <site> grep`, or run `rg` from inside the site directory with `--no-ignore-parent`. A plain `rg` from the monorepo root now skips both ignored directories, and its empty result would read as a false pass.

### Each nested repo (`docs-site`, `marketing-site`)

- `git -C <site> rev-list --count HEAD` is `1`, and the HEAD SHA matches the one in the extraction result.
- The commit message records `MONO_SHA`.
- `git -C <site> status --porcelain` is empty.
- `git -C <site> remote -v` matches what the human supplied (or is empty).
- `git -C <site> ls-files` contains no `node_modules/`, `dist/`, `.astro/` or `.env` entries.
- `git -C <site> grep -n 'phc_'` finds nothing.
- The file count matches the count recorded at the gate.
- docs-site tracks `netlify.toml`, `src/styles/tokens.generated.css` and `src/lib/field-reference/section.schema.json`.
- marketing-site tracks `netlify.toml`, `public/downloads/starterkit-kit.zip`, `public/og/*.png` and `scripts/og-source/fonts/*`.

### Fresh-clone gates

`git clone -q <site> "$SCRATCH/<site>"`, `npm ci` (or `cp -a` the real `node_modules` into the clone if the registry is unreachable, never a symlink; record which), then:

- docs-site: `npm run type-check`, `npm run build`, `npm run test`, `npm run check:field-reference`.
- marketing-site: `npm run type-check`, `npm run build`, `npm run test`. Then confirm the themes-unreachable skip was logged, and that `dist/downloads/starterkit-kit.zip` exists with the same `sha256sum` as `marketing-site/public/downloads/starterkit-kit.zip`.

Read each exit code directly. Delete the scratch directory afterwards.

### In place

Run the seven `commands.json` tokens (`docs-type-check`, `docs-build`, `docs-test`, `docs-check-field-reference`, `marketing-type-check`, `marketing-build`, `marketing-test`) in the working tree, one call each. They must still pass. After the in-place builds, `git -C <site> status --porcelain` must still be empty: a build that dirties the nested repo (for example, regenerating the ZIP or the field-reference fragments) is a finding.

## Verdict

Write the result to the next iteration of `handoffs/post-extraction-verify-result-{N}.md`, using the evaluator-result format (`.context/praxis/templates/handoff/evaluator-result.md`), with every check's verbatim output.

The verdict is `pass` only when every check above holds. Otherwise it is `fail`, with each failing check stated as a finding and a suggested human remedy. Remember that a fix inside a site now has to be committed in that nested repo. Do not attempt any remedy yourself.

Then write `handoffs/process-reflection-post-extraction-verify.md` per `.context/praxis/templates/handoff/process-reflection.md`.
