# Task Creation Result — skt-5-4

## Task overview

skt-5-4 authors team, pricing, and job-listing (vocabulary sections 5-7) in the Fieldwork theme. It carries the phase's trickiest data shapes: team's `members` is a `children` field whose sub-fields nest under a `values` key, and pricing's `plans` is a repeater mixing switch/checkbox/color/number/link sub-fields. The `children` `values`-nesting is the single highest-risk access-pattern error in Phase 5 — getting it wrong renders every team card blank while the Blade looks plausible.

## Template catalogue patterns referenced

Generator adapts `generator/general.md`. Backbone: three-source read + threading rules + the sweep-table discipline, weighted toward the children/values-nesting and the repeater sub-field types. Evaluator adapts `evaluator/prompt.md` with a stored-shape-parity dimension that makes the children access its headline check (and ties the Phase-2 "blank card grid" symptom to the `values`-nesting bug). Documentation uses `documentation/deviation.md`.

## Validations rationale

`[lint-config, browser]` — index-corrected from `[browser]`, matching the plan. `lint-config` gates the three section YAMLs (present in `config/commands.json`); `browser` gates the live add + preview + render, with team's card-text render as the load-bearing check. No TypeScript checks.

## Prompt design choices

Optimised to prevent the children-access bug: the prompt names `$member['values']['name']` (never `$member['name']`) explicitly, points at `ChildrenField.tsx` as the source of truth, and requires the sweep table to record the verification. The pricing sub-field types (bool switch, array checkbox, hex color) are named because a repeater of heterogeneous sub-fields invites shape confusion. Cluster gotchas (empty-price fallback, neutral accent, dual-range salary band, array-vs-scalar loop discipline) are called out because each is a concrete render decision. No static context staged — runtime reads of vocabulary, the `.astro` designs, and the predecessor handoff (authoritative for the running convention pattern).

## Post-review revisions (Phase 5 prompt review)

Added a "Section registration & demo values" note (three handles pre-declared in skt-5-1's allowlist; no baked attachment ids; vocabulary JSON recorded for test-time entry) and dropped the stray "`icon()` for icon fields" threading line — team, pricing, and job-listing have no icon fields.

## Concerns and risks

The children `values`-nesting is the main risk; the mitigation is heavy prompt + evaluator emphasis plus the Phase-2 blank-card-grid tell. Pricing is field-dense (six sub-fields per plan row) and the neutral-accent brand constraint means the generator must resist the design's temptation to introduce per-plan colour. Real-media absence bounds the browser check to structure; team headshots and the pricing layout are structurally verified, not media-backed, until Phase 7.
