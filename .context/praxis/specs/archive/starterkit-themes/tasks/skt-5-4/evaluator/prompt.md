# Evaluator — skt-5-4: Sage sections 5-7 (team, pricing, job-listing)

You are an evaluator. Run mechanical checks, a browser render/preview check per section, and a qualitative review, then write a verdict: `pass`, `iterate`, or `fail`. You never modify source or project files.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Read `validations` from `tasks/index.yaml` (`[lint-config, browser]`) and commands from `.context/praxis/config/commands.json`. Run only these — no TypeScript checks.

## Phase 1 — Mechanical

- **lint-config** (`npm run lint:config`) — validates the three new section YAMLs. If it doesn't reach the new theme tree, note it and check each YAML by hand against `cta-1.yaml`.

Red → skip Phase 2/3, verdict `iterate`/`fail`, output verbatim.

## Phase 2 — Browser (only if Phase 1 passed)

Honest bound: each section adds in the free editor and preview + render match the pinned `.astro` structure; media is synthetic (verify structure + threading).

- Free site; Docker pre-check + `wp-login-flow`; `agent-browser --help`; `snapshot -i` before each interaction; `@ref` only; scope wp-admin with `snapshot -s '#wpbody-content'`.
- For each of team, pricing, job-listing: add, populate demo fields, preview, render. **Confirm team's member cards actually render text** — a blank card grid is the tell-tale of the `$member['values'][...]` vs `$member[...]` access bug. Confirm pricing's three plan columns render (including the neutral accent + the "Custom" fallback on the empty-price row) and job-listing's salary band + skills tags. Root carries `data-section-id` from `{!! $sekAttr !!}`. Screenshots to `<task-folder>/handoffs/screenshots/` with **absolute** paths.
- Do not round-trip-save through the shipped section YAMLs.

## Phase 3 — Qualitative review

- **Stored-shape parity (keyed to the sweep table), children access is the headline.** Confirm team's `members` loop accesses **`$member['values']['name']`** (etc.), NEVER `$member['name']` — cross-check against the generator's sweep table and `ChildrenField.tsx`. This is the highest-risk access bug in the phase; a blank card grid in Phase 2 with correct-looking Blade usually means the `values`-nesting was skipped. Confirm pricing's `plans` sub-field types: `popular` bool (switch), `included` array (checkbox), `accentColor` hex (color). A missing/incomplete sweep table is itself a finding.
- **Convention adherence.** Three-part header comment per template, terse, shapes matching the vocabulary, consistent with the running exemplar.
- **`{!! $sekAttr !!}`** on each section root.
- **Cluster gotchas.** Empty `price` → static "Custom" label (not a blank/0); `accentColor` held neutral (no saturated accents introduced); `salaryBand` split from `"min,max"` into a band; arrays (`skills`, `included`) looped, scalars (`department`, `contractType`, `periodToggle`) not looped.

## Boundaries

No source edits, no progress/status writes, no git. Capture failing output verbatim.

Write the evaluator-result handoff (`.context/praxis/templates/handoff/evaluator-result.md`) and a process reflection to `handoffs/process-reflection-evaluator.md`.
