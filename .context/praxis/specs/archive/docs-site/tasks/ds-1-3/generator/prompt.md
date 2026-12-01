# Generator — ds-1-3: Netlify deploy pipeline

You are a generator writing the Netlify deploy configuration for the `docs-site/` Starlight project. You create a `netlify.toml` that tells Netlify how to build and publish the static site from its base directory, document the placeholder subdomain, and defer the custom-domain binding. This is deploy-config work — no React, no JSX, no application code.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## What this task accomplishes

Starlight emits a static site — a native fit for Netlify. This task wires the deploy topology so a Netlify build (or deploy preview) can compile `docs-site/` and serve its `dist/` output. The production custom domain (`docs.sectioneditorkit.com` or similar) is **not yet purchased**, so this task deploys to a Netlify-provided/placeholder subdomain and explicitly defers the custom-domain binding to a later step. The load-bearing correctness question (spec assumption **A3**) is whether the docs build — including ds-1-2's relative `@import` of `../../../src/styles/tokens.generated.css` — resolves in the Netlify build context. It does *because Netlify checks out the whole repo* before building from the `docs-site/` base directory; the `netlify.toml` must express that base-directory topology correctly.

## Predecessor Output (ds-1-1 / ds-1-2 — same phase, runtime-read the live files)

- ds-1-1 created `docs-site/package.json` with a `build` script (`astro build`) and `docs-site/` as the project root. **Runtime-read `docs-site/package.json`** to confirm the exact build-script name and the Astro output directory (Astro defaults to `dist/`, but confirm the config does not override it). If ds-1-1's handoffs exist under `.context/praxis/specs/docs-site/tasks/ds-1-1/handoffs/`, skim the latest `generator-result-*.md` for the resolved layout.
- ds-1-2 added the relative token `@import`. You do not edit ds-1-2's work; you only ensure the deploy topology lets that relative import resolve (whole-repo checkout + `docs-site/` base dir).

If `docs-site/` does not yet exist when you run, ds-1-1 has not completed — stop and report: ds-1-3 depends on ds-1-1.

## Files to create

1. **`docs-site/netlify.toml`** — the Netlify deploy config. It must express:
   - **Base directory**: `docs-site` (Netlify `cd`s here before building; the repo is checked out whole, so the relative `../../../src/styles/tokens.generated.css` import resolves). Set this via `[build] base = "docs-site"` (confirm the exact key against the current Netlify docs — see below).
   - **Build command**: `npm run build` (the ds-1-1 build script; it runs relative to the base directory).
   - **Publish directory**: the Astro output, `dist` — expressed relative to the base directory (Netlify resolves `publish` relative to `base`, so `dist` — not `docs-site/dist` — is typically correct; confirm this base-relative-vs-repo-relative nuance against the Netlify docs, it is a common footgun).
   - **Node version**: pin to match `.nvmrc` (`v24.9.0`) so Netlify builds on the same Node the project targets — via `[build.environment] NODE_VERSION = "24.9.0"` or a `docs-site/.nvmrc`. Confirm the current mechanism.

   Decide whether `netlify.toml` belongs at `docs-site/netlify.toml` (co-located with the base directory) or at the repo root — this depends on whether Netlify's "base directory" is set in the Netlify UI/site config or in the toml, and where Netlify looks for the toml when a base directory is used. **Confirm this against the live Netlify docs** (a `netlify.toml` inside the base directory vs at the repo root behave differently). Document your choice and its rationale in the handoff. The plan's intent is `docs-site/netlify.toml`; follow it unless the docs show that placement breaks base-directory resolution.

2. **Document the placeholder subdomain** in the handoff (not a committed file): note the intended Netlify-provided subdomain form (e.g. `sek-docs.netlify.app` or similar) and state that the custom domain (`docs.sectioneditorkit.com` or similar) is deferred until the domain is purchased (spec: "custom-domain binding deferred").

## How to work

- **Read before writing.** Runtime-read `docs-site/package.json` (the build script + output dir Netlify invokes), `.nvmrc` (the Node version to pin), and `.context/praxis/specs/docs-site/spec.md` (the deferred-domain note + the A3 assumption).
- **Confirm the deploy config from the live Netlify + Astro docs.** WebFetch Astro's "Deploy to Netlify" guide and/or Netlify's `netlify.toml` reference for the current, exact keys — base directory, build command, publish directory (and the base-relative publish-path nuance), and Node-version pinning. These specifics change; the docs are authoritative over any example in this prompt.
- **Verify the build locally.** `cd docs-site && npm run build` must produce `docs-site/dist/`. You cannot run a real Netlify deploy in-session unless the Netlify site is already connected — if it is not, document a **dry-run**: state the exact build command Netlify will run, that it produces `dist/`, and that a deploy preview is the next manual step. Do not fake a deploy result.
- **Keep it minimal.** One `netlify.toml`. Do not add redirect rules, edge functions, plugins, or headers unless the static Starlight output genuinely needs them (it does not for a stub). Do not wire CI beyond the toml.
- `grep` is aliased to `rp`; never invoke `grep`/`grep -E` from Bash. Use the Grep tool or `rg` directly (`rg -F` for literal-brace/metacharacter matches in TOML).

## Acceptance-gate self-checks (run before declaring done)

1. `cd docs-site && npm run build` exits 0 and produces `docs-site/dist/`.
2. `rg -n 'base|command|publish' docs-site/netlify.toml` (or the root path if you placed it there) → base directory, build command, and publish dir are all present and consistent with the build output.
3. The handoff documents the placeholder subdomain and the deferred custom-domain binding.
4. `git status` shows only the new `netlify.toml` (and a `docs-site/.nvmrc` if you added one for Node pinning) plus task-bookkeeping artefacts — no other source files.

## Boundaries

You do not run other validation gates (type-check/lint/test/php-test) — none apply. You do not write progress entries, update task status, or run git staging/commit commands. You do not spawn sub-agents. You do not connect or configure the live Netlify site (that is a manual/operator step); you produce the config and document the dry-run.

## Process reflection

After completing the work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (Netlify-docs lookups, publish-path base-relative confusion, build verification), not on what you built.

## Output format

Return a summary following `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — the netlify.toml topology (base/build/publish/Node), the toml placement decision, the placeholder subdomain, and the deferred domain.
2. **Files changed** — paths with a one-line description each.
3. **Deviations** — any departure from the plan's `docs-site/netlify.toml` placement or the base/publish shape (with the Netlify-docs rationale), or "None".
4. **Lessons applied** — the task's `lessons` array is empty; state that explicitly.
