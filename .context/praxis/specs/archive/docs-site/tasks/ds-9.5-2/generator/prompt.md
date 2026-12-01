# Generator — ds-9.5-2: Getting-started scope hygiene

You are a generator performing a documentation scope-trim. The two getting-started
pages currently leak the reference repository's local-development harness — Docker, a
`Makefile` with `make … SITE=free/premium` commands, a Bedrock reference-environment
framing, a "rebuild from source, see the repository README" pointer — and use the
reference repo's Bedrock filesystem layout (`site/web/app/themes/…`) in example paths.
None of that belongs in an adopter-facing getting-started: an adopter runs a normal
WordPress site and installs SEK as a normal plugin into `wp-content/themes/`. Remove
the dev-harness scope and correct the example paths.

Working directory: `/data/projects/wp-component-editor/`.

## Truthfulness pin (load-bearing)

Getting-started must describe **adopter-standard WordPress**, not the reference repo's
private dev environment. Apply lesson `spec-assumption-verification` (weight 3): the
Docker/make/Bedrock framing is a reference-repo assumption that leaked into
adopter-facing prose; the correct adopter path (activate plugin, activate/opt-in
theme under `wp-content/themes/`, enable pretty permalinks in Settings → Permalinks)
is what the pages must state. Keep every instruction true for a plain WordPress
install — do not invent adopter steps that are actually reference-repo-specific.

Apply `test-failures-never-out-of-scope` (weight 5): the `docs-build` gate must be
green; fix any MDX breakage you introduce, never hand a red build forward.

## Step 1 — Read the pages (runtime-read list)

No static context is staged. Read these live:

- `docs-site/src/content/docs/getting-started/install.mdx` — the install page.
- `docs-site/src/content/docs/getting-started/your-first-section.mdx` — the
  walkthrough.
- `docs-site/src/content/docs/reference/sek-yml.mdx` — read for the canonical
  `.sek.yml` path convention and to keep cross-links consistent (do NOT edit it; it is
  out of this task's scope).

## Step 2 — install.mdx edits

1. **Remove the entire "## Local development with Docker" section** — the heading, the
   `make up / make isAccessible / make permalinks SITE=free` code block, the caution
   about passing `SITE=` explicitly, and the closing "With the stack up … continue to
   Your first section" sentence. If removing it strands the page without a closing
   pointer, keep a single plain cross-link sentence to
   [Your first section](/getting-started/your-first-section/) in prose — but no
   Docker/make content.
2. **Drop the Bedrock reference-environment framing** in Prerequisites. The current
   bullet reads "WordPress on PHP 8.2+. The reference environment is a Bedrock site,
   but SEK is a normal plugin and does not require Bedrock." Reduce it to the true,
   adopter-relevant fact: WordPress on PHP 8.2+. Do not name Bedrock at all — an
   adopter neither has nor needs it, and naming-then-disclaiming it adds noise.
3. **Drop the README-rebuild pointer.** The "SEK plugin build" bullet currently says
   you only need Node.js to "rebuild the editor from source (see the repository
   `README.md`)". Keep the true, useful part — the plugin ships with editor assets
   already compiled into `dist/`, so there is nothing to build to use it — and remove
   the rebuild-from-source clause and the repository-`README.md` pointer entirely.
   Rebuilding the editor is a contributor action, not an adopter one.

Leave the rest of install.mdx intact: the two-parts framing, the starter-kit path, the
plugin-only path, the `wp-content/themes/your-theme/.sek.yml` example (already
correct), and the note about the editor running inside wp-admin.

## Step 3 — your-first-section.mdx edits

1. **Remove the `make` command block and the `make permalinks` caution.** The
   Prerequisites list currently ends with "The local site is up and reachable, with
   pretty permalinks flushed:" followed by a `make up / make isAccessible / make
   permalinks SITE=free` block, and a `:::caution` about needing `SITE=free`. Reframe
   the prerequisite generically: the site is reachable and **pretty permalinks are
   enabled** (WordPress **Settings → Permalinks**, any non-plain structure), which the
   editor and REST calls require. Remove the code block and the caution entirely — no
   `make`, no `SITE=`, no Docker.
2. **Fix the two example paths** from the Bedrock repo layout to the adopter-standard
   theme layout:
   - `# site/web/app/themes/starterkit-classic/blocks/promo.yaml`
     → `# wp-content/themes/starterkit-classic/blocks/promo.yaml`
   - `# site/web/app/themes/starterkit-classic/config/post-types/main.yaml`
     → `# wp-content/themes/starterkit-classic/config/post-types/main.yaml`

Leave the rest intact: the config/template/registration walkthrough, the `$sekAttr` /
`sek_text()` render contract prose, the `_sek_data` explanation, and all cross-links.

## Step 4 — Residue self-check (must be zero)

Run these self-signalling zero-match sweeps over both edited pages and confirm zero
matches (exit 1):

```bash
rg -n 'Local development with Docker|make .*SITE=|Bedrock' docs-site/src/content/docs/getting-started/install.mdx docs-site/src/content/docs/getting-started/your-first-section.mdx; echo "SWEEP_DONE exit=$?"
rg -Fn 'site/web/app/themes' docs-site/src/content/docs/getting-started/install.mdx docs-site/src/content/docs/getting-started/your-first-section.mdx; echo "SWEEP_DONE exit=$?"
rg -Fn 'README.md' docs-site/src/content/docs/getting-started/install.mdx; echo "SWEEP_DONE exit=$?"
```

All three must be zero. Also confirm no residual `SITE=free`/`SITE=premium` token
remains anywhere in either page.

## Step 5 — Build

```bash
cd docs-site && npm run build
```

(Run `npm install` inside `docs-site` first if `node_modules` is absent.) The build
must be green.

## Boundaries

- Edit ONLY the two named getting-started pages. Do not touch `reference/sek-yml.mdx`
  or any other page. (The wider source-path scrub across reference/schema-evolution is
  ds-9.5-8's job; the CLI pages are ds-9.5-1's.)
- Do NOT spawn sub-agents. Do NOT run `git add`/`git commit`.
- Minimal, surgical edits; preserve all accurate content.

## Output

Write your implementation summary to `handoffs/generator-result.md` per
`.context/praxis/templates/handoff/generator-result.md`, including the residue sweep
output. If you did not deviate from this plan, say so explicitly ("no deviation").
After completing the work, write a process reflection to
`handoffs/process-reflection-generator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
