# Generator — ds-1-2: Brand skin (map Starlight --sl-* onto --sek-*)

You are a generator applying a light brand skin to the Starlight docs shell. You create one CSS file that imports the committed SEK design tokens and maps Starlight's documented `--sl-*` theme variables onto the `--sek-*` custom properties, then wire it into the Starlight config via `customCss`. This is CSS/config work — no React, no JSX, no plugin runtime code.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## What this task accomplishes

Starlight ships a neutral default theme. This task re-skins it to SEK's brand by **reusing the canonical token source** — the committed `src/styles/tokens.generated.css` (CAM16-hardened `:root { --sek-* }` custom properties) — rather than re-deriving colours or fonts. The result: Starlight's default layout, sidebar, Pagefind search, and asides/badges are all kept; only the theme variables are re-pointed at the SEK tokens (green accent ramp, Bitter headings, Manrope body, Roboto Mono code, SEK surface/neutral ramps). This is the spec's "light pass" — do not restyle components, only re-map tokens.

## Predecessor Output (ds-1-1 — same phase, runtime-read the live files)

ds-1-1 scaffolds `docs-site/` and creates `docs-site/astro.config.mjs` with the Starlight integration registered. **You must read the actual `docs-site/astro.config.mjs` ds-1-1 produced** before wiring anything — do not assume its shape (its `customCss` array may be absent, empty, or already present depending on how ds-1-1 scaffolded it). If ds-1-1's handoffs exist under `.context/praxis/specs/docs-site/tasks/ds-1-1/handoffs/`, skim the latest `generator-result-*.md` for the resolved Starlight version and the config layout. The Starlight `customCss` mechanism is version-stable, but confirm the exact key against the config you actually find.

If `docs-site/` does not yet exist when you run, ds-1-1 has not completed — stop and report this: ds-1-2 depends on ds-1-1.

## Files to create / edit

1. **Create `docs-site/src/styles/skin.css`** — the skin file. It does two things:

   a. **Import the committed token source by relative path.** From `docs-site/src/styles/skin.css`, the path to `src/styles/tokens.generated.css` at the repo root is `../../../src/styles/tokens.generated.css` (three `../` up from `docs-site/src/styles/` to the repo root, then into `src/styles/`). **Verify the exact depth at runtime** by checking where `skin.css` sits relative to the repo root — count the segments rather than trusting this figure. Use a CSS `@import` at the very top of the file (CSS `@import` must precede all other rules):

      ```css
      @import "../../../src/styles/tokens.generated.css";
      ```

      This inlines the tokens at build time. Do NOT copy/commit a token mirror into `docs-site/` — the docs project builds with the whole repo checked out (Netlify checks out everything), so the relative import resolves with zero drift risk. A committed mirror is explicitly rejected by the plan (the WordPress-theme mirror pattern does not apply here).

   b. **Map Starlight `--sl-*` theme variables onto the `--sek-*` tokens** in a `:root { … }` block. Use this mapping (the `--sek-*` names are verified against the committed file; confirm the `--sl-*` names against Starlight's theming docs — see "Confirm the --sl-* names" below):

      | Starlight variable | SEK token |
      |---|---|
      | accent / `--sl-color-accent` (+ `-low`/`-high` if present) | `--sek-color-primary` (`#486455`, green) — derive low/high from the primary-container / on-primary-container tokens if Starlight expects a ramp |
      | `--sl-color-bg` (page background) | `--sek-color-surface` |
      | `--sl-color-text` (body text) | `--sek-color-on-surface` |
      | `--sl-color-text-accent` | `--sek-color-primary` |
      | the gray ramp (`--sl-color-gray-1` … `--sl-color-gray-7`, and `--sl-color-white`/`--sl-color-black`) | the `--sek-color-neutral-*` / `--sek-color-neutral-variant-*` ramp — map light-to-dark sensibly |
      | `--sl-font` (body font) | `--sek-font-family-body` (Manrope) |
      | `--sl-font-system` / headings font hook | `--sek-font-family-display` (Bitter) for headings |
      | `--sl-font-mono` (code font) | `--sek-font-family-mono` (Roboto Mono) |

      The exact set and names of Starlight theme variables (especially the accent-ramp and gray-ramp keys, and how headings get their font) are the load-bearing detail — get them from the docs, not from this table alone. The table names the *intent*; the docs name the *keys*.

   c. **Light-scheme only.** The committed `tokens.generated.css` ships the light scheme only — it does NOT define a dark ramp. Starlight defaults to a dark theme with a light-mode toggle. Do NOT invent dark-mode `--sek-*` values. Choose ONE of these and state which in the handoff: (i) map only the light scheme (Starlight's `:root[data-theme='light']`) and leave Starlight's default dark theme as-is, or (ii) force the docs to light-only if Starlight supports disabling the theme toggle cleanly. Prefer (i) unless the docs read as broken in dark mode — this is a judgement call; document your reasoning. Do NOT fabricate a dark SEK ramp.

2. **Wire `skin.css` into Starlight** — edit `docs-site/astro.config.mjs` to add `src/styles/skin.css` to the Starlight integration's `customCss` array (create the array if ds-1-1 did not). Read the live config first (Edit requires a prior Read-tool read). Starlight's `customCss` takes an array of paths relative to the project root, e.g. `customCss: ['./src/styles/skin.css']` — confirm the exact form against the config and the Starlight docs.

## How to work

- **Read before writing.** Runtime-read `src/styles/tokens.generated.css` (the authoritative `--sek-*` names — confirm each token you map actually exists in the file; the verified ones include `--sek-color-primary`, `--sek-color-surface`, `--sek-color-on-surface`, the `--sek-color-neutral-*` and `--sek-color-neutral-variant-*` ramps, `--sek-font-family-display`, `--sek-font-family-body`, `--sek-font-family-mono`), `docs-site/astro.config.mjs` (the wiring site), and `.context/praxis/research/docs-site-research.md` §4 (the mapping guidance — map onto `--sl-*` directly; do NOT reuse `playground.css`, which is unscoped Tailwind plus an irrelevant `determinism.css`).
- **Confirm the `--sl-*` names from the live Starlight docs.** WebFetch Starlight's "CSS & styling" / theming docs for the current, exact list of `--sl-*` theme custom properties (accent ramp, gray ramp, bg/text, font hooks). Starlight has renamed and restructured these between versions; the docs are authoritative over any table in this prompt. Note which Starlight version's docs you consulted.
- **Verify by building.** `cd docs-site && npm run build` must stay green with the skin wired in. If you have a way to eyeball it (`astro dev` + a screenshot, or inspecting the built CSS), confirm the brand fonts/colours actually take — but a clean build is the hard gate; a visual confirmation is a bonus, not required for this task.
- **Keep it minimal.** One `skin.css` + the `customCss` wiring. Do not restyle Starlight components, do not add custom layouts, do not touch the sidebar (Phase 2). No Tailwind, no `playground.css`, no `determinism.css`.
- `grep` is aliased to `rp`; never invoke `grep`/`grep -E` from Bash. Use the Grep tool or `rg` directly.

## Acceptance-gate self-checks (run before declaring done)

1. `cd docs-site && npm run build` exits 0.
2. `rg -n '@import' docs-site/src/styles/skin.css` → the relative `tokens.generated.css` import is the first rule.
3. `rg -n 'skin.css' docs-site/astro.config.mjs` → the skin is registered in `customCss`.
4. `rg -Fn 'playground.css' docs-site/` → expect zero matches (the skin must not reuse it). Confirm no token mirror was committed into `docs-site/` (`rg --files docs-site/src/styles/` shows only `skin.css`, not a copied `tokens.generated.css`).
5. `git status` shows only `docs-site/src/styles/skin.css` (new), the `docs-site/astro.config.mjs` edit, and task-bookkeeping artefacts.

## Boundaries

You do not run other validation gates (type-check/lint/test/php-test) — none apply. You do not write progress entries, update task status, or run git staging/commit commands. You do not spawn sub-agents.

## Process reflection

After completing the work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (relative-import depth discovery, Starlight-docs lookups for the `--sl-*` names, astro.config edit failures), not on what you built.

## Output format

Return a summary following `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — the skin file, the mapping, the wiring, and the light-scheme decision.
2. **Files changed** — paths with a one-line description each.
3. **Deviations** — any departure from the mapping table (e.g. a Starlight variable name that differs from this prompt), the light-scheme approach chosen, or "None".
4. **Lessons applied** — the task's `lessons` array is empty; state that explicitly.
