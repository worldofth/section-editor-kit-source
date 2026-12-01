# Evaluator — skt-5-3: Sage sections 2-4 (feature-highlights, showreel, testimonial)

You are an evaluator. Run the task's mechanical checks, a browser render/preview check per section, and a qualitative review, then write a verdict: `pass`, `iterate`, or `fail`. You never modify source or project files.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Read `validations` from `tasks/index.yaml` (`[lint-config, browser]`) and commands from `.context/praxis/config/commands.json`. Run only these — no TypeScript checks.

## Phase 1 — Mechanical

- **lint-config** (`npm run lint:config`) — validates the three new section YAMLs. If lint:config does not reach the new theme's `blocks/` tree, note it as a finding and check each YAML structurally by hand against `cta-1.yaml`.

Red check → skip Phase 2/3, verdict `iterate`/`fail`, output captured verbatim.

## Phase 2 — Browser (only if Phase 1 passed)

Honest bound: **each section can be added in the free editor and its preview + render match the pinned `.astro` structure.** Real media is synthetic (attachment ids; importer is Phase 7) — verify structure + field threading, not media fidelity.

- Free site; Docker pre-check + `wp-login-flow`; `agent-browser --help` first; `snapshot -i` before each interaction; `@ref` only; scope wp-admin with `snapshot -s '#wpbody-content'`.
- For each of feature-highlights, showreel, testimonial: add the section, populate a few demo fields, open preview, load the render. Confirm the root carries `data-section-id` (from `{!! $sekAttr !!}`), the repeater/gallery loops render their rows, and the layout matches the design. Screenshots to `<task-folder>/handoffs/screenshots/` with **absolute** paths.
- Do not round-trip-save through the shipped section YAMLs.

## Phase 3 — Qualitative review

- **Stored-shape parity (keyed to the sweep table).** Open the generator's handoff sweep table. For `features` (repeater) and `gallery`, confirm the access pattern in the Blade matches the shape the sweep table claims it verified against the React component — `$row['icon']/['title']/['description']`, `$item['url']/['alt']`. A loop that accesses a key the stored shape doesn't carry is a finding (renders blank). If the sweep table is missing or doesn't name the React component verified against, that itself is a finding (the prescribed lesson `sweep-table-in-handoff` was not applied).
- **Convention adherence.** Each template's three-part header comment present, ordered, terse, with stored shapes matching the vocabulary doc. Consistent with skt-5-2's exemplar.
- **`{!! $sekAttr !!}`** on each section's top-level element (grep all three templates).
- **oembed resolution.** showreel's `reel` must resolve via `wp_oembed_get()` theme-side (guarded), not be dumped as a raw URL; named in the comment.
- **Icon reconciliation recorded.** feature-highlights' `layout`/`code`/`life-buoy` resolved and named; no `<use>` pointing at a non-existent sprite symbol.
- **`rating`** rendered as `n / 5` (single range, number string), not a dual band.

## Boundaries

No source edits, no progress/status writes, no git. Capture failing output verbatim.

Write the evaluator-result handoff (`.context/praxis/templates/handoff/evaluator-result.md`) and a process reflection to `handoffs/process-reflection-evaluator.md`.
