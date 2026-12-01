# Task Creation Result — pds-1-2

## Task overview

pds-1-2 removes the only review-blocking premium upsell from the free build. Today `ComponentSelectorModal` always renders a "Global Sections" tab that falls through to `GreyedOutTab` (a locked-feature card with an "Install Section Editor Kit Pro" CTA and an `example.com` link), all of which ship in the free `main-*.js`. The task gates both halves of the tab behind the existing `__FEATURE_FIELD_GLOBAL_SECTION__` flag and moves the upsell copy out of the shared strings object, so the free compiled JS carries no Pro mention while the premium build is unchanged.

## Template catalogue patterns referenced

The generator adapts `generator/react-component.md`, whose runtime-read-list shape, feature-flag two-touchpoint discipline and bundle-rebuild guidance are exactly this task's risks. The evaluator adapts `evaluator/prompt.md` (the TypeScript full suite plus both builds) and leans on its Build Invariant — Deletion-Completeness Check, scoped to compiled JS. The documentation step uses `documentation/standard.md`.

## Validations rationale

`[type-check, lint, test, build:free, build:premium]`, all present in `commands.json`. The edit is `.tsx`/`.ts`, so type-check, lint and the full Vitest suite apply. Both builds are required because the acceptance evidence is a free-bundle grep plus a premium regression guard. There is no browser validation, because the free tab's absence is fully proven by the compiled-output grep, and the premium UI is unchanged and covered by the existing component tests.

## Prompt design choices

Task-creation verification found that the plan's acceptance grep (four tokens across `FREE/dist/assets`, maps included) cannot pass with the planned change. The free `.map` files embed `sourcesContent`. Comments in unrelated modules (`failures.ts` and `useMigrationFailureDrain.ts` name the pro plugin path, and `editor.ts` names `GreyedOutTab`) and the gated JSX source of `ComponentSelectorModal.tsx` therefore stay in the maps regardless of tree-shaking. The compiled JS has comments stripped and can be genuinely clean. With the maker's approval, the hard gate is zero hits in the free `*.js`/`*.css`. Map hits become a recorded source-module inventory, carried as a coordination note to pds-3-1, which strips every map. The prompt names the reason the copy must leave `editorStrings` (object properties do not tree-shake), forbids a new flag constant (it already exists in both the `.d.ts` and the `define` block), and forbids mocking the compile-time constant in tests, since Vitest always runs with it true. No context files are staged; the runtime-read list names each identifier to locate.

## Concerns and risks

The moved strings module must be imported only inside the gated branch; a top-level reference would keep it in the free bundle. The evaluator greps a distinctive export name from it to catch that. The "Global Sections" tab label and the other Global Sections strings deliberately stay in `editorStrings` and therefore in the free JS. They are feature names, not Pro mentions, but the Phase 1 review's wider teaser sweep will see them and should classify them as code-only.

## Post-review revision (create-next-tasks phase review, REQUEST_CHANGES: fix all)

Three review findings landed here. First, the generator now starts by reading the baseline rows dispositioned `fix:pds-1-2` and resolving each in a handoff table, since otherwise nothing checks the baseline against the task that owns those rows. Second, pds-3-2's denylist needs "migration-engine identifiers found only in the pro dist", and no Phase 1 task produced that list. pds-1-2 already builds both bundles, so it now records a filtered pro-only identifier set. Third, the free bundle legitimately contains `example.com` as an input placeholder and as a URL-parse base, which pds-3-2's placeholder-URL rule would flag, so pds-1-2 also records a classified placeholder-host inventory. Both inventories travel to pds-3-2 as coordination notes, and a `link`-class hit is a defect for the evaluator and the phase review. `test-failures-never-out-of-scope` was added to the lessons array to match the plan's "all Phase 1 tasks" prescription.

## Second post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

The re-review checked the live free bundle and found that the first-pass premise, "the compiled JS has comments stripped", was wrong for comments inside object literals. This build is not minified, and `main-Bv2AQ_Va.js:2809` carries `// GreyedOutTab`, the `editorStrings` group comment above `learnMoreLabel`. Since `editorStrings` stays in the free bundle, the hard gate would have failed on iteration 1 with the prescribed change alone. `learnMoreLabel` (whose only consumer is `GreyedOutTab.tsx`) and its group comment now move into the upsell module too, and `GreyedOutTab.tsx`'s label import changes accordingly. The generator is told that any comment in a kept module ships verbatim, and that a residual hit is traced to source rather than the gate being weakened. The placeholder-host `rg` pattern was also defective: a fixed `.{40}` on both sides matched nothing, while the bounded `.{0,40}` finds the three real hits. Both the generator and the evaluator now carry the bounded form. pds-1-2's dependencies are now `[pds-1-1]`, because Step 0 reads the baseline.
