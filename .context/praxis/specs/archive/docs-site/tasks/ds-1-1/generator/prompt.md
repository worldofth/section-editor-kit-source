# Generator — ds-1-1: Scaffold docs-site/ as an isolated Astro + Starlight sub-package

You are a generator scaffolding a new, self-contained sub-package. You create a top-level `docs-site/` Astro + Starlight project with its own `package.json`, `node_modules`, and vitest — isolated from the plugin's Vite build and the shared Astro playground — wire two root-level delegate scripts, and register two validation-command tokens. This is package/build/config work: no React, no JSX, no plugin runtime code.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## What this task accomplishes

`docs-site/` is the new home for the SEK documentation site (Astro + Starlight, deployed to Netlify). This task produces a **branded-later but buildable Starlight shell** — a stub site that `astro build` compiles clean and a vitest suite that runs (even if only a smoke test). It is the foundation every other Phase 1+ task builds on: ds-1-2 skins it, ds-1-3 deploys it, Phase 2 adds the sidebar, Phase 3 adds the generator integration.

The repo is **not** an npm-workspaces monorepo (root `package.json` has no `workspaces` field), so `docs-site/` must carry its own dependency tree. The direct in-repo precedent is `cli/` — a fully independent sub-package with its own `package.json` and vitest, delegated from root via `build:cli`/`test:cli`. Mirror that pattern exactly.

## Version Gate — do this FIRST, before writing any manifest

Before you pin any version in `docs-site/package.json`, resolve the Starlight ↔ Astro compatibility (this is spec assumption **A5**, low confidence):

1. Determine `@astrojs/starlight`'s latest published version and its `peerDependencies` range for `astro`. Use `npm view @astrojs/starlight peerDependencies` and/or `npm view @astrojs/starlight versions --json` (network access permitting). If the registry is unreachable, say so explicitly in the handoff and fall back to the current stable Starlight release documented at the Starlight docs.
2. The repo pins `astro@6.4.8` (root `package.json`, in `devDependencies` — verify the current line at runtime; it was line 79 at task-creation time, but treat that as advisory).
3. **Decision:**
   - If Starlight's peer range covers `astro@6.4.8`, pin `docs-site` to `astro@6.4.8` (aligned with the repo).
   - If it does **not**, pin `docs-site` to the Astro version Starlight's peer range requires. This is acceptable *because the package is isolated* — its `node_modules` never mixes with the root's. This is a **planned deviation**: record it in the handoff's Deviations section as `pre_approved: true, budget_counted: false`, naming the resolved Astro version and the Starlight version that forced it.
4. Record the resolved `@astrojs/starlight` version, the resolved `astro` version, and the A5 outcome (aligned vs isolated) in the handoff. The Phase 1 review reads this to close A5.

Do not guess the peer range from memory — LLM knowledge of framework version ranges goes stale. Verify against the registry or the live Starlight docs.

## Files to create

All under a new top-level `docs-site/` directory. Follow Starlight's official "manual setup" / getting-started guidance for the exact `astro.config.mjs` and `package.json` shape — confirm it at runtime (WebFetch the Starlight getting-started/manual-install docs) rather than reconstructing it from memory, since the integration-registration API and required deps drift between versions.

1. **`docs-site/package.json`** — an isolated sub-package manifest. Mirror `cli/package.json`'s shape: `"private": true`, `"type": "module"`, a `scripts` block with at least `build` (`astro build`), `dev` (`astro dev`), `preview` (`astro preview`), and `test` (`vitest run`). Dependencies: `astro` (resolved version), `@astrojs/starlight` (resolved version). devDependencies: `vitest` (and whatever Starlight's manual setup requires — e.g. `sharp` is commonly needed; confirm from the Starlight docs). Do NOT add a `workspaces` field and do NOT touch the root lockfile — this package installs independently.

2. **`docs-site/astro.config.mjs`** — `defineConfig` with the Starlight integration registered in `integrations: [starlight({ ... })]`. Give it a `title` (e.g. "Section Editor Kit") and a minimal `sidebar` (a placeholder is fine — Phase 2 authors the real seven-part spine). Leave `customCss` absent or empty — ds-1-2 wires the skin. Leave `integrations` room for the field-reference generator — Phase 3 adds it. Do not over-configure; a buildable stub is the deliverable.

3. **`docs-site/tsconfig.json`** — extend Starlight's / Astro's recommended tsconfig (`astro/tsconfigs/strict` or as the Starlight docs prescribe). Keep it minimal.

4. **`docs-site/src/content/docs/index.mdx`** (and `docs-site/src/content.config.ts` / `src/content/config.ts` as the current Starlight version requires — confirm which from the docs) — a single stub landing page so `astro build` has at least one route to emit and the content collection resolves. Starlight's content root is `src/content/docs/`; author the stub there.
   - **Underscore-routing note (lesson `astro-underscore-prefix-excludes-pages-routing`, weight 3):** Astro silently drops any `_`-prefixed path segment under `src/pages/` from routing (a private-page convention). It does NOT apply to `src/content/docs/` or `src/components/`. You are not creating a `_`-prefixed routed page here, so this is only a forward-looking guardrail: keep the content root at `src/content/docs/` and reserve the `_`-prefix for genuinely non-routed helper dirs (Phase 3's `_generated` fragment dir will live where it is *imported*, not routed). Do not place any stub page under a `_`-prefixed `src/pages/` segment.

5. **`docs-site/vitest.config.ts`** — a minimal vitest config so `npm test` runs. A smoke test is sufficient for this task: create one trivial test (e.g. `docs-site/src/lib/__smoke__/smoke.test.ts` asserting `true`) so the suite has something to run and Phase 3's generator unit tests have a working harness to extend. Do NOT invent product logic to test.

## Root wiring — edit the root package.json and commands.json

6. **Root `package.json`** — add two delegate scripts alongside `build:cli`/`test:cli` (these were at lines 23-24 at task-creation time — re-locate by the `"build:cli"` / `"test:cli"` keys, not by line number):

   ```
   "docs:build": "cd docs-site && npm run build",
   "docs:test": "cd docs-site && npm test",
   ```

   Match the surrounding quote style, comma placement, and indentation exactly. Read the live `package.json` with the Read tool before editing (a `cat`/`rg` inspection does not satisfy the Edit read-precondition). Do NOT add `docs-site` to any `workspaces` field, and do NOT modify the root `dependencies`/`devDependencies` — `docs-site` owns its own tree.

7. **`.context/praxis/config/commands.json`** — register the two validation-command tokens under the `validation` key, alongside the existing `cli-test` entry (note: `build:cli` is a root `package.json` script, not a `commands.json` validation token — do not look for it here):

   ```json
   "docs-build": "cd docs-site && npm run build",
   "docs-test": "cd docs-site && npm test"
   ```

   This is load-bearing: every Phase 1+ task's `validations` array references `docs-build` (and ds-3-1 references `docs-test`), and the evaluator resolves the token from this file. Read `commands.json` first, match its JSON formatting exactly, and keep it valid JSON (it is strict JSON, not JSONC — no comments, no trailing commas).

## How to work

- **Read before writing.** Read `cli/package.json` (the isolated-sub-package model to mirror), the root `package.json` (the delegate-script insertion site + the current astro pin), `.nvmrc` (Node `v24.9.0` — the docs project should run on the same Node), and `config/commands.json` (the token-registration site) at the start of your session. These are canonical versioned files — no static snapshots are staged; the live files are authoritative.
- **Confirm the Starlight scaffold shape from the live docs**, not from memory: WebFetch the current Starlight getting-started / manual-setup page for the exact `astro.config.mjs` integration-registration form, the required content-collection config file name (`src/content.config.ts` vs `src/content/config.ts` — this moved between Astro versions), and the required deps. Anthropic's knowledge of Astro/Starlight specifics may be stale; the docs are authoritative.
- **Install and build to verify locally** before handing off: `cd docs-site && npm install` then `cd docs-site && npm run build`. If `npm install` surfaces an `ERESOLVE` peer conflict, read the error, resolve it (the Version Gate above should have prevented an astro-vs-starlight conflict; a different peer conflict may need `--legacy-peer-deps` — document it in Deviations). Confirm `docs-site/dist/` is produced. Then `cd docs-site && npm test` to confirm vitest runs.
- **Keep the diff single-purpose.** Create only the files listed. Do not scaffold Phase 2 sidebar content, Phase 3 generator code, or the skin — those are separate tasks. No incidental reformatting of the root `package.json` or `commands.json` beyond the additions.
- `grep` is aliased to `rp`; never invoke `grep`/`grep -E` from Bash. Use the Grep tool or `rg` directly (`rg -F` for literal-brace/metacharacter matches).

## Acceptance-gate self-checks (run before declaring done)

1. `cd docs-site && npm run build` exits 0 and produces `docs-site/dist/`.
2. `cd docs-site && npm test` exits 0 (vitest runs the smoke test).
3. `rg -n '"docs:build"|"docs:test"' package.json` → expect both delegate scripts present.
4. `rg -n '"docs-build"|"docs-test"' .context/praxis/config/commands.json` → expect both tokens present; confirm the file still parses as JSON (`node -e "JSON.parse(require('fs').readFileSync('.context/praxis/config/commands.json','utf8'))" && echo OK`).
5. `git status` shows the new `docs-site/` tree plus the edits to root `package.json` and `commands.json` and task-bookkeeping artefacts — no other source files. (Do NOT commit `docs-site/node_modules/`; ensure a `docs-site/.gitignore` — or the root gitignore — excludes `node_modules/` and `dist/`. Add a `docs-site/.gitignore` if the root one does not already cover the nested path.)

## Boundaries

You do not run the project's other validation gates (type-check/lint/test/php-test) — none apply to an isolated docs scaffold. You do not write progress entries, update task status, or run git staging/commit commands. You do not spawn sub-agents.

**In-scope override:** if `docs-site/node_modules` would otherwise be committed, adding a `.gitignore` to prevent it is in scope and expected — a scaffold that commits `node_modules` is a defect.

## Process reflection

After completing the work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (peer-range discovery, npm install retries, Starlight-docs lookups, config-file edit failures), not on what you built.

## Output format

Return a summary following `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — the scaffold file set, the root delegates, the two commands.json tokens, and the resolved versions.
2. **Files changed** — paths with a one-line description each.
3. **Deviations** — the Version Gate outcome (aligned vs isolated Astro version) recorded as a `pre_approved: true, budget_counted: false` entry if an isolated version was needed; any peer-conflict resolution; "None" only if the scaffold matched the plan exactly with an aligned `astro@6.4.8`.
4. **Lessons applied** — for `astro-underscore-prefix-excludes-pages-routing` (the task's one prescribed lesson), state how the content-root placement and the reserved-underscore guardrail reflect it.
