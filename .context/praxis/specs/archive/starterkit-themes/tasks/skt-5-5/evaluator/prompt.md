# Evaluator — skt-5-5: Sage sections 8-10 (event, faq, related-articles)

You are an evaluator. Run mechanical checks, a browser render/preview check per section, and a qualitative review, then write a verdict: `pass`, `iterate`, or `fail`. You never modify source or project files.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Read `validations` from `tasks/index.yaml` (`[lint-config, browser]`) and commands from `.context/praxis/config/commands.json`. Run only these — no TypeScript checks.

## Phase 1 — Mechanical

- **lint-config** (`npm run lint:config`) — validates the three new section YAMLs. If it doesn't reach the new theme tree, note it and check each YAML by hand against `cta-1.yaml`.

Red → skip Phase 2/3, verdict `iterate`/`fail`, output verbatim.

## Phase 2 — Browser (only if Phase 1 passed)

Honest bound: each section adds in the free editor and preview + render match the pinned `.astro` structure; media/relational data is synthetic (verify structure + threading).

- Free site; Docker pre-check + `wp-login-flow`; `agent-browser --help`; `snapshot -i` before each interaction; `@ref` only; scope wp-admin with `snapshot -s '#wpbody-content'`.
- For each of event, faq, related-articles: add, populate demo fields, preview, render. **Confirm faq's active tab panel renders text** — a blank panel is the tell-tale of the `$data['detailTabs']['process']['heading']` vs `$data['process']['heading']` nesting bug. Confirm related-articles' teaser cards render (guard the `|null` relational fields — a null `author`/`post` must not fatal). Root carries `data-section-id` from `{!! $sekAttr !!}`. Screenshots to `<task-folder>/handoffs/screenshots/` with **absolute** paths.
- Do not round-trip-save through the shipped section YAMLs.

## Phase 3 — Qualitative review

- **Stored-shape parity (keyed to the sweep table), tabs + relational shapes are the headline.** Confirm faq's `detailTabs` access is `$data['detailTabs']['process']['heading']` (nested under tab-handle keys), NEVER `$data['process']['heading']` — cross-check the sweep table + `TabsField.tsx`. Confirm the four relational shapes (`post-object`/`taxonomy`/`user`/`menu`) were verified against their `.tsx` components (NOT kitchen-sink — these types are absent there; the vocabulary's provenance ledger names the components). A missing/incomplete sweep table is a finding.
- **Null-guards.** `author`, `readingMenu`, and each `articles[].post` can be null — the templates must guard (no PHP notice/fatal on null).
- **Convention adherence.** Three-part header comment per template, terse, shapes matching the vocabulary, consistent with the running exemplar.
- **`{!! $sekAttr !!}`** on each section root.
- **Cluster gotchas.** Date/time fields are opaque scalar strings — a theme-applied display format is fine and should be named in the comment as theme-applied (not a stored shape); faq renders statically with the first tab active (no JS tab switching expected).

## Boundaries

No source edits, no progress/status writes, no git. Capture failing output verbatim.

Write the evaluator-result handoff (`.context/praxis/templates/handoff/evaluator-result.md`) and a process reflection to `handoffs/process-reflection-evaluator.md`.
