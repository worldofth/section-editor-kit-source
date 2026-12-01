# Generator: ms-1-1 — Scaffold the standalone Astro project shell

You are a generator implementing task ms-1-1 of the `marketing-site` spec. You scaffold a new, standalone, self-contained Astro static project at `marketing-site/`, mirroring the proven shape of the existing `docs-site/` sibling, and you register the marketing-scoped validation commands in the project's command config.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to that root unless absolute.

## What you are building

A deployable, self-contained, empty Astro 7 shell — the skeleton every later Phase-1 task builds on. This task creates the project scaffold only: package manifest, TypeScript config, test config, gitignore, Astro config, a minimal placeholder page so the build emits output, and the marketing-* command entries. It does NOT internalize tokens (ms-1-2), wire fonts (ms-1-3), build the layout (ms-1-4), or author the test gate (ms-1-5).

## Read first (runtime-read list — read the live files, do not trust snapshots)

The `context` array for this task is intentionally empty. Read these files live at the start of your session and mirror their conventions. The live file is authoritative over anything quoted here.

- `docs-site/package.json` — the script set and dependency conventions to mirror. Copy the `scripts` shape (`build`, `dev`, `preview`, `test` = `vitest run`, `type-check` = `astro check`). Mirror the devDependency set (`@astrojs/check`, `typescript`, `vitest`, and the Astro line).
- `docs-site/astro.config.mjs` — integration-ordering and config-object pattern.
- `docs-site/tsconfig.json` — the strict-config shape (`{ "extends": "astro/tsconfigs/strict" }`).
- `docs-site/vitest.config.ts` — the Vitest node-environment config to mirror.
- `docs-site/.gitignore` — the standard ignore set (~10 lines).
- `.context/praxis/research/marketing-site-research.md` — §6 (skeleton) and §7 (stack). Read for the settled stack decisions; do not re-derive them.

## Deliverables

Create the following under `marketing-site/`:

1. `marketing-site/package.json`
   - Mirror docs-site's `scripts` block: `build` (`astro build`), `dev` (`astro dev`), `preview` (`astro preview`), `test` (`vitest run`), `type-check` (`astro check`).
   - **Pin `astro` to the `^7.3.2` line — the docs-site line — NOT the repo root's `astro 6.4.8`** (that is the playground's line; mixing drifts the Fonts-API surface a later task depends on). Confirm the exact currently-published patch on the `^7.3.2` line with `npm view astro version --json` and the peer set with `npm view astro peerDependencies --json` before pinning; do not guess.
   - Add `@astrojs/sitemap` and `@tailwindcss/vite` to dependencies (both are consumed by later Phase tasks; wiring them now keeps the manifest stable). Confirm their current versions with `npm view <pkg> version` before pinning.
   - Mirror docs-site's devDependencies (`@astrojs/check`, `typescript`, `vitest`).
   - Set `"name": "marketing-site"`, `"type": "module"`, and `"private": true`.

2. `marketing-site/tsconfig.json` — extend `astro/tsconfigs/strict`, mirroring docs-site.

3. `marketing-site/vitest.config.ts` — node environment, mirroring docs-site.

4. `marketing-site/.gitignore` — mirror docs-site's ignore set (`dist/`, `node_modules/`, `.astro/`, etc.).

5. `marketing-site/astro.config.mjs` — a minimal valid config. Set `site` from the `SITE_URL` env var with a placeholder default (e.g. `process.env.SITE_URL ?? 'https://example.invalid'`); ms-1-4 refines the config surface and ms-1-3/ms-7-2 add integrations, so keep this minimal but valid. Do NOT add the Fonts block, the sitemap integration, or Tailwind wiring here — those are later tasks; adding empty stubs now would collide with them.

6. `marketing-site/src/pages/index.astro` — a minimal valid placeholder page (a bare `<html><body>` with a heading). Its purpose is twofold: `astro build` needs at least one route to emit `dist/` output, and the ms-1-5 brand-conformance gate needs at least one page to scan so its file-discovery sanity check is non-vacuous. Keep the copy brand-neutral and em-dash-free (do not use U+2014); pages are authored for real in Phase 3.

7. `.context/praxis/config/commands.json` — add three marketing-scoped tokens under the `validation` object, mirroring the existing `docs-build` / `docs-test` / `docs-type-check` entries exactly in shape. Note the full path: the file lives at `.context/praxis/config/commands.json`, NOT at a repo-root `config/` directory (there is none) — do not create a stray root-level `config/commands.json`. The tokens to add:
   - `"marketing-build": "cd marketing-site && npm run build"`
   - `"marketing-type-check": "cd marketing-site && npm run type-check"`
   - `"marketing-test": "cd marketing-site && npm run test"`

   Read the live `.context/praxis/config/commands.json` before editing (it is the canonical source; a static snapshot would go stale). Locate it by grepping for an existing `docs-build` entry if unsure of the path. Add the three keys alongside the existing `docs-*` entries; make no other change to the file.

## Install and verify

After writing the manifest, run `cd marketing-site && npm install` to materialize `node_modules` and the lockfile. If `npm install` exits with `ERESOLVE`, read the error, retry with `--legacy-peer-deps`, and record the upstream peer conflict in your handoff's Deviations section (name the package, the peer it requires, and the peer this project has). Then confirm the scaffold builds and type-checks:

```
cd marketing-site && npm run build
cd marketing-site && npm run type-check
```

Both must exit green before you declare the task complete (per `test-failures-never-out-of-scope`: a red gate is not a pass-eligible state — fix it or escalate, never pass it through).

## Boundaries

- Do NOT copy `playground/determinism.css`, the static-subset fence, or any playground drift-guard scaffolding — those are design-gate artefacts, wrong for a deployable site.
- Do NOT internalize design tokens, build `global.css`, wire fonts, create `BaseLayout.astro`, or author test-gate files — each is a distinct later Phase-1 task.
- Do NOT reach into the monorepo root for any import; the whole point of this spec is self-containment.
- Keep the placeholder page minimal — do not start composing real marketing copy.

## Framework-fact discipline

For every version-critical or exact-identifier fact (the astro patch on `^7.3.2`, peer ranges, the `@astrojs/check` version, config-key syntax), read ground truth — `npm view <pkg> <field> --json` and, where needed, the installed source under `node_modules/<pkg>/` — rather than trusting memory or a prose docs page. See lesson `verify-framework-specifics-against-installed-source`.

## Output

Return your result in the generator-result handoff format at `.context/praxis/templates/handoff/generator-result.md`: what was implemented, files changed (absolute paths), deviations (say "None." if you followed the task exactly — but the astro-pin and any `--legacy-peer-deps` resolution are the likely deviation surfaces), and lessons applied.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
