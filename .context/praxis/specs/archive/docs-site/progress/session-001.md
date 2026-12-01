## Session 1 - 2026-09-11T12:00:00Z DEVIATION SESSION

### Task: ds-1-1 - Scaffold docs-site/ as an isolated Astro + Starlight sub-package
**Status**: passed
**Complexity**: 2hr (on estimate)

### What was done

Scaffolded `docs-site/` as a new isolated Astro + Starlight sub-package at the repository top level, mirroring the `cli/` isolated-package pattern. The package carries its own `package.json` (with `astro@^7.3.2`, `@astrojs/starlight@^0.42.0`, `vitest@^4.0.18`), `node_modules`, and vitest configuration. Content root is `docs-site/src/content/docs/` with a single stub `index.mdx` page (frontmatter `title: Section Editor Kit`, `description`, one line of body text). The `astro.config.mjs` registers Starlight with a one-entry placeholder sidebar (`Start Here → Introduction`); no `customCss` or branding is present (deferred to ds-1-2). A minimal vitest config and one smoke test (`true` assertion) provide a test harness for future content. Both `docs:build` and `docs:test` root scripts delegate to the isolated package; both `docs-build` and `docs-test` validation tokens are registered in `.context/praxis/config/commands.json`. The scaffold builds clean (`npm run build` exit 0, producing `docs-site/dist/` with `index.html`, `404.html`, `_astro/`, `pagefind/`) and passes the smoke test (`npm test` exit 0, 1/1 passing). The `.gitignore` file at `docs-site/.gitignore` excludes `dist/`, `.astro/`, `node_modules/`, logs, `.env*`, and `.DS_Store` — the `.astro/` exclusion is necessary because it is not covered by the root `.gitignore` (verified via `git check-ignore`).

**Files created/modified:**
- `docs-site/package.json` (new)
- `docs-site/package-lock.json` (new)
- `docs-site/astro.config.mjs` (new)
- `docs-site/tsconfig.json` (new)
- `docs-site/src/content.config.ts` (new)
- `docs-site/src/content/docs/index.mdx` (new)
- `docs-site/vitest.config.ts` (new)
- `docs-site/src/lib/__smoke__/smoke.test.ts` (new)
- `docs-site/.gitignore` (new)
- `package.json` (modified: added `docs:build` and `docs:test` scripts)
- `.context/praxis/config/commands.json` (modified: added `docs-build` and `docs-test` tokens)

### Deviations from Plan

**Expected approach:**

Scaffold `docs-site/` pinned to the repository's `astro@6.4.8` (version-aligned per the root's Vite plugin and playground dependencies), as the baseline assumption in A5 of the spec's Assumption Validation Log.

**Reality required:**

The generator discovered that `@astrojs/starlight`'s published peer-dependency range specifies `astro: ^7.2.10` (confirmed via `npm view @astrojs/starlight peerDependencies` run against the npm registry). The repo's pinned `astro@6.4.8` does not satisfy `^7.2.10` (6.4.8 < 7.2.10). Consequently, `docs-site/` cannot use the same Astro version as the root. Instead, the generator pinned `docs-site/` to `astro@^7.3.2` (the Astro version Starlight's peer range requires; resolves to published 7.3.2 at task time) and `@astrojs/starlight@^0.42.0` (latest published).

**Why the deviation:**

- Starlight's published peer-dependency is hard constraint. Attempting to use astro@6.4.8 with Starlight would produce an `ERESOLVE` conflict (would require `--legacy-peer-deps` fallback, a configuration debt not worth carrying for a utility package).
- The task's own Version Gate step (section "How We'll Learn", point 1) anticipates exactly this outcome: **"A Starlight/Astro version-compat check is the first act of phase 1, before the scaffold commits to a version."** The task's instructions explicitly state this would be discovered and handled; the spec names it as an acceptable outcome ("acceptable given the package is isolated").
- Because `docs-site/` carries its own isolated `node_modules` (it does not participate in root-level npm-workspaces and never mixes with the root's `node_modules`), the isolation is clean: zero changes to root `dependencies` or `devDependencies` (verified via `git diff package.json` showing exactly two added lines: the `docs:build` and `docs:test` scripts).

**What assumption was wrong:**

Assumption A5 ("@astrojs/starlight peer range covers astro@6.4.8") was grounded in a low-confidence belief that Starlight would be flexible about Astro versions. The registry check revealed it is not — Starlight 0.42.0 has a hard peer requirement of Astro 7.2.10+. This is not a system failure but a discovery: the assumption was premature. The spec's "What We Don't Know" section correctly named this as a research question ("Whether `@astrojs/starlight`'s peer-dependency range covers the repo's pinned `astro@6.4.8`. If not, `docs-site/` runs an isolated Astro version (acceptable given the package is isolated)"). The deviation is the discovery of "if not" and the execution of the acceptable fallback.

**What this teaches us:**

- Peer-dependency ranges should be verified at integration time, not assumed by date/release pattern. Starlight's 0.42.0 (March 2024 range) and Astro's rapid release cycle (6.4.8 from 2023; 7.3.2 from 2024) meant the versions had drifted further than intuitive backcompat might suggest.
- Isolation (own `node_modules` per package) is the correct structural answer when sub-packages have different dependency graphs. The CLI package (`cli/`) and the docs-site package both pay this cost, and it is worth the clarity.

**Impact on remaining tasks:**

- Phases 2–9 tasks depend on the scaffold functioning correctly; none need to re-check versions. The deviation is a Phase 1–only discovery.
- The spec's Assumption Validation Log row A5 transitions from Assumed (low) to Refined, recording the isolated version as the validated outcome.
- No other tasks in the spec are reshaped by this discovery.

### Disposition Shifts

**Reinforced patterns:**

- Isolation as a structural pattern continues to be the right choice for sub-packages with distinct dependency graphs. The isolation also insulates docs-site from future root Astro version upgrades (if the root ever moves from 6.4.8 to a newer version, docs-site's build and test are unaffected).
- Peer-dependency discovery as a first-order research activity. The task's own instructions called this out as the "first act"; this session confirms the discipline is load-bearing.

**Challenged patterns:**

- Assumption A5's low-confidence framing was appropriate. The assumption turned out to be wrong, but the spec's "What We Don't Know" section correctly anticipated this as a research question, not a given. This validates the epistemic humility in the brief: low-confidence assumptions are exactly those that should be checked early.

**New patterns emerged:**

- When a peer-dependency range excludes the root's pinned version, isolation becomes not just an option but a structural necessity. There is no "align to root" fallback; the fallback is isolation.

### Validations

- **docs-build**: `cd docs-site && npm run build` → exit 0. Build output: 2 pages built in 911ms. `dist/` produced with `index.html`, `404.html`, `_astro/`, `pagefind/`. Pagefind search index built. Sitemap integration warned (site URL not yet set — expected, ds-1-3 scope). Pass.
- **docs-test**: `cd docs-site && npm test` → exit 0. Test suite: 1 passed (smoke test). Pass.

### Lessons Applied

**`astro-underscore-prefix-excludes-pages-routing`** — This task does not create any underscore-prefixed routed pages (the scaffold has no `src/pages/` directory at all; Starlight uses the `docs` content collection for routing, not `src/pages/`). The lesson was applied as a forward-looking guardrail: the content root (`docs-site/src/content/docs/`) is unaffected by the underscore-routing rule, and no stub page or scaffold file was placed under a `_`-prefixed segment. Phase 3 will author the `_generated` fragment directory, which lives as an include-source, not a routed page, so the lesson's actual constraint remains in scope for Phase 3's naming discipline but does not apply to this scaffold.

### Next action

- Documentation of this session complete. Pass verdict recorded in tasks/index.yaml.
- Next task: `ds-1-2` (Brand skin — import tokens.generated.css and map Starlight --sl-* onto --sek-*).
- The Assumption Validation Log row A5 has been updated to reflect the isolated-version outcome.
