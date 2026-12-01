# Task Creation Result — ds-3-1

## Task overview

ds-3-1 is the first task of Phase 3 (field-types reference generator) and the engineering spine of
the whole spec. It builds a build-time generator that reads the committed `section.schema.json`
(`SectionConfigField.oneOf`, 43 arms) and emits one Markdown/MDX fragment per field type into a
segregated, non-routed `_generated` directory, guarded by a freshness check — so the field-types
reference is derived from source and can never drift from what SEK ships. It is a standard
generator/evaluator/documentation task with an unusually demanding evaluator (a Phase T
generative-artefact-pipeline verification on top of the isolated-sub-package mechanical profile).
Its deliverable is consumed by ds-3-2 (which proves the include mechanism against one fragment) and
by the content phases ds-6-1 and ds-8-1 (which document every type over the generated tables).

## Template catalogue patterns referenced

The generator adapts `generator/general.md` as an ESM codegen-module + Astro-integration +
freshness-check brief (no React/JSX) — the same general.md-as-config/build-backbone precedent the
Phase 1 tasks and ds-2-1 established. Four deliverables are specified: a pure `generate.mjs` (exported
functions + `import.meta.url` main-guard, mirroring the pure-module discipline of
`scripts/generate-tokens.mjs`), a thin `integration.mjs` wrapping it, a `check-field-reference.mjs`
freshness guard (mirroring the *structure* of `scripts/check-schema-freshness.js` — regenerate to
temp, key-sorted deep-compare, exit 1 on drift / exit 2 on generation failure), and a `generate.test.ts`.
The evaluator **composes** `evaluator/prompt.md` (its Isolated Sub-Package Phase Profile) with the
`generative-artefact-pipeline-verification.md` overlay (Phase T) — a genuine combining, because the
deliverable is exactly the overlay's target (a committed generated artefact under a freshness gate).
The documentation step uses `documentation/deviation.md`.

## Validations rationale

The validations array is `[docs-build, docs-test]`, both confirmed present in
`.context/praxis/config/commands.json` (registered by ds-1-1). `docs-test` gates the generator's unit
suite (the `select` / optionless / `children` cases); `docs-build` gates that the integration emits
the fragments and the site builds clean. The root `type-check`/`lint`/`test`/`php-test`/`build`/
`browser` tokens are marked not-applicable — the root suites do not traverse into the isolated
`docs-site/` package. Beyond the two mechanical tokens, the evaluator's Phase T is load-bearing: it
proves idempotence (T1), that the freshness tripwire fires and is side-effect-free (T3), and that the
emitted set is complete via an inventory-independent 43-arm reconciliation (T4). Phase T carries the
same verdict weight as the mechanical checks.

## Prompt design choices

The generator prompt is optimised for three things. First, a correct **input contract**: the union is
`oneOf` (not `anyOf`); arms are keyed by `type.const`; the base ("BaseFieldConfig") properties to
subtract are named by their **schema** property names (`handle,label,description,type,showWhen,
adornment,triggersPreviewRefresh,validation`) — with an explicit correction that the plan's cited
`COMMON_OPTION_HANDLES` list is editor-form-handle-shaped and must NOT be used for subtraction. Second,
a real **completeness contract**: per `enumerate-then-reconcile-for-completeness-contracts`, the prompt
requires an inventory-independent enumeration of the arms reconciled row-by-row to exactly one
disposition (options fragment / header-only fragment / documented exclusion), recorded in the handoff.
Third, the **schema-generation-invariant** discipline: never hand-edit a `_generated` fragment,
idempotence is the proof, and the freshness check is the enforcement teeth. A single static context
file (`generator/schema-input-notes.md`) carries the verified schema shape because the schema is ~4900
lines and exceeds the Read tool; the prompt directs `jq` extraction at runtime and treats the live
schema as authoritative over the snapshot. The Predecessor Output section reflects the live post-Phase
1/2 state: `astro.config.mjs` already carries `customCss` (ds-1-2) and the full sidebar (ds-2-1), so
the integration must be **added** to `integrations:`, not replace anything; the isolated versions are
`astro@7.3.2`/`@astrojs/starlight@0.42.0`, so the integration-hook API is verified against the
installed `node_modules/astro` source, not WebFetch prose or memory
(`verify-framework-specifics-against-installed-source`). The `_generated` tree is pinned to a
non-routed importable location (not under `src/content/docs/`), per the underscore-routing guardrail
generalised to content collections. The freshness check's scope is pinned: it guards the docs output
against the committed schema input and does NOT re-run upstream `generate:schema`.

## Validations rationale — model choice

The generator and evaluator steps are set to **opus** (a deliberate departure from the skill's generic
sonnet default for those steps), honouring the task's `default_model: opus`. The plan designates ds-3-1
the spec's riskiest machinery (4hr, full evaluation plus unit tests, and a phase-3 review trigger),
and the Phase T verification (perturbation/restore discipline, idempotence, completeness
reconciliation) is demanding enough to warrant opus on both the build and the assessment. Documentation
stays haiku per convention. Recorded in the manifest so the choice is auditable, not accidental.

## Concerns and risks

The sharpest risk is the **base-property subtraction correctness** — the plan's `COMMON_OPTION_HANDLES`
citation is a trap (editor-form handles vs schema property names); the static context and prompt
correct it, and the `children` unit test asserts base props are subtracted. The second risk is
**completeness under schema growth** — the 43 count is a floor, so the prompt and evaluator both key on
a runtime inventory-independent enumeration rather than the number. The third is the **Astro
integration hook**: an A1 mechanism decision resolved against the installed Astro 7 source; a green
`astro build` that emits fragments is the confirmation, and the doc step dispositions A1 honestly
(partial or full) without overclaiming. Idempotence/determinism is a real hazard for any generator
(timestamps, unstable ordering) — the prompt requires deterministic output and the evaluator's T1
proves it. `_generated` placement inside routed content space would silently create/shadow pages; the
prompt pins it outside `src/content/docs/` and the evaluator flags a routed tree.

## Post-review revisions (Phase 3 authoring review)

The Phase 3 authoring review surfaced one Medium finding touching ds-3-1, applied here:

1. **M1 — "type-level description" is not grounded in the schema.** The reviewer verified against the
   live schema that **0 of 43 arms** carry an arm-level `.description` or a
   `.properties.type.description`; the only descriptions the schema holds are per-option, plus a
   per-arm `description` *property* that is field help-text (part of the subtracted base set). Spec
   Data Models' phrasing ("its type-level description") is therefore ungrounded against today's
   schema, and the optionless unit-test case as originally written was unsatisfiable. Fixed in three
   places: `generator/schema-input-notes.md` gained a "Descriptions — where they actually live"
   section (verified counts, the help-text-vs-type-description distinction, per-option as the real
   source); the generator prompt's input contract gained a Descriptions caveat (fragment header =
   type name, plus an arm-level `.description` only if the committed schema provides one, read
   defensively — do not invent it, do not reach for the docs-build-inaccessible TS `FieldType`
   JSDoc; the "what this field is" prose is hand-authored on the page, matching the spec's page
   template); and the optionless unit-test case was reworded to assert type-name + zero option rows
   (no type-level-description assertion).

2. **L2 — evaluator `GENERATOR_CMD` under-specified for T1.** The Phase-T idempotence check needs one
   command held across both checksum runs; the evaluator prompt now instructs pinning ONE exact
   command for the whole of Phase T (prefer the module's standalone entry named in the handoff, else
   `npm run build`) and using the same command for both T1 runs.

The **L1** Co-Authored-By divergence (ds-3-1/ds-3-2 doc prompts use the `{orchestrator will
substitute}` placeholder; ds-3-review uses the actual model name) was assessed as **no change
needed**: it is prescribed by the two different documentation templates — `documentation/deviation.md`
and `standard.md` mandate the placeholder, `documentation/review.md` mandates the real name — and
matches the approved phase-2 precedent (ds-2-1 vs ds-2-review). Aligning them would contradict the
source templates.
