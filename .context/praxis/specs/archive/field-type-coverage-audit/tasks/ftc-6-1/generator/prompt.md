# ftc-6-1 — Author global-section.yaml in pro plugin

You are a generator authoring a single new YAML file: the config-editor field-type definition for `global-section`, which has never existed in either plugin's `configs/field-types/` directory. This closes the originating bug of the `field-type-coverage-audit` spec (the shortcode field had the same gap and was patched in wpi-6; global-section is the second known instance).

The deliverable is one file: `site/web/app/plugins/wp-component-editor-pro/configs/field-types/global-section.yaml`. No TypeScript edits, no PHP edits, no schema regeneration, no test edits. The working directory for all file operations is `/data/projects/wp-component-editor/`.

## Predecessor Output

This task depends on `ftc-5-1` (premium-YAML migration) directly, and transitively on `ftc-2-1` (prevention diagram), `ftc-3-1` (field-type JSON schema), `ftc-4-1` (loader error surfacing). The relevant predecessor state:

- **`ftc-3-1`** introduced the `FieldTypeConfig` TypeScript interface (`src/types/index.ts` ~lines 1278–1291) and the corresponding generated schema at `site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json`. The schema has six properties, all of which are `required` in the schema's `required` array: `label`, `handle`, `icon`, `description`, `category`, `fields`. **`description` is required by the schema — not optional.** A schema-extracted summary:
  - `handle` — `string`, pattern `^[a-zA-Z_][a-zA-Z0-9_-]*$` — must equal `global-section` (kebab-case, matching the `FieldType` union literal at `src/types/index.ts:63`)
  - `label` — `string` — user-facing picker name
  - `icon` — `string` — dashicon identifier
  - `description` — `string` — one-sentence picker tooltip
  - `category` — `string` — picker grouping (must be one of the canonical values; see below)
  - `fields` — `SectionConfigField[]` — the configuration form authors fill out when adding this field type to a section
- **`ftc-4-1`** added `AdminPages::renderFieldTypeLoadErrors()` which surfaces parse-failure and schema-validation errors as WordPress admin notices on the config-editor admin page. If this new YAML is malformed or schema-invalid at runtime, you will see an admin notice naming `global-section.yaml` when you load the config-editor page in agent-browser. That notice is the malformed-YAML feedback signal.
- **`ftc-5-1`** migrated 11 premium field-type YAMLs from the free plugin's directory to the pro plugin's directory. The post-migration topology is:
  - Free directory (`site/web/app/plugins/wp-component-editor/configs/field-types/`) — 26 free-tier YAMLs only.
  - Pro directory (`site/web/app/plugins/wp-component-editor-pro/configs/field-types/`) — 12 premium YAMLs (address, block-padding, icon, link, location, map, menu, oembed, post-object, shortcode, taxonomy, user). After your edit it will be 13.
  - The PHP loader sweeps both directories conditional on `isPremiumPluginActive()`. The new `global-section.yaml` lands in the pro directory and surfaces in the picker on premium; on the free build the pro directory is not swept so the field stays hidden. **You do NOT need to dual-site test the absence: directory placement structurally enforces it.**
- **`ftc-2-1`** authored `.context/praxis/diagrams/architecture/field-type-addition-surface.md`. Step 5 of the diagram codifies the free-vs-pro YAML location rule and the canonical-category list. Read it as a reference if needed; the load-bearing content is inlined below for convenience.

**Read the current state of these files before authoring**:

1. `site/web/app/plugins/wp-component-editor-pro/configs/field-types/shortcode.yaml` — the pattern reference. Shortcode is the only existing premium YAML authored in the pro directory from the start (not migrated). Its shape and ordering are the closest live precedent for what you are authoring.
2. `site/web/app/plugins/wp-component-editor-pro/configs/field-types/post-object.yaml` — secondary pattern reference. Post-object is a relational field; its common-fields block and type-specific-options pattern are useful precedents if you treat global-section as relational.
3. `src/components/fields/GlobalSectionField.tsx` — the React component that consumes the field's runtime value. Use this to confirm what configuration options (if any) the component reads. **As of the current code, GlobalSectionField reads no options beyond `BaseFieldConfig` (label, description). The TypeScript variant in `src/types/index.ts` line 1079 is `BaseFieldConfig & { type: 'global-section' }` — no extra fields. Do NOT add a type-specific options block to the YAML (no `post_type`-style repeater) — it would be dead config.**
4. `site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json` — extract the `FieldTypeConfig` definition with `jq '.definitions.FieldTypeConfig' site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json` if you want to confirm the required-properties contract at runtime (per the general.md "Extracting from large reference files" guidance).

## YAML Shape Contract

The file you author must satisfy this shape, validated by `npm run lint:config:field-types` against `field-type.schema.json`:

```yaml
label: <string>                  # required — picker display name
handle: global-section           # required — must be this exact value
icon: <dashicon identifier>      # required — dashicon name (e.g. "screenoptions", "admin-page")
description: <one sentence>      # required — picker tooltip; schema says required, not optional
category: <canonical value>      # required — see canonical list below
fields:                          # required — the configuration form for this field type
  - <SectionConfigField>
  - ...
```

No top-level keys beyond these six. The schema declares `additionalProperties: false`.

### Canonical Category List

The category value must be one of these 11 canonical values (per `composition-diagram.md` lines 142–156 and observed across the 38 existing field-type YAMLs):

- `Text`
- `Selection`
- `Range`
- `Color`
- `Date & Time`
- `Icon`
- `Layout`
- `Compound`
- `WordPress Media`
- `WordPress Relational`
- `WordPress Content`

**Recommended value: `WordPress Relational`.** The `project-plan.md` (line 291) recommends this category because global-section structurally references reusable section bundles by `unique_id`, conceptually adjacent to post-object (post reference), taxonomy (term reference), user (user reference), and menu (menu reference) — all of which use `WordPress Relational`. The alternative `WordPress Content` (used by shortcode.yaml because a shortcode embeds rendered content) is structurally less correct for global-section: global-section embeds a reference to a global-section row, not arbitrary content. Pick `WordPress Relational` unless you have a documented reason to deviate.

### Common-Fields Block Pattern

Every existing field-type YAML in either plugin directory uses the same opening sequence of common fields, in the same order, before any type-specific options. Mirror this exactly. Confirm the pattern by reading `site/web/app/plugins/wp-component-editor-pro/configs/field-types/shortcode.yaml` (which has zero type-specific options apart from `placeholder` — closest to your case) and `site/web/app/plugins/wp-component-editor-pro/configs/field-types/post-object.yaml` (richer common-fields, includes the relational `post_type` repeater you will NOT replicate).

The conventional ordering of common blocks (use comment headers verbatim as separators):

1. **Base properties** (Label, Handle, Description) — label and handle have a `required` validation rule
2. **Conditional visibility** (showWhenField, showWhenValue) — both `type: text`
3. **Validation rules** — a `repeater` with `type` (select dropdown of rule types — at minimum `required`; richer fields like post-object include `email`, `minLength`, `maxLength` with their `showWhen` extensions) and `message` (text). For global-section, the minimal `required`-only set is sufficient; relational fields don't typically need length validation.
4. **Adornment** — a `tabs` field with Pre / Post tabs, each containing `<name>Icon` and `<name>Text` text fields
5. **Misc** — `triggersPreviewRefresh` switch
6. **Type-specific options** — leave empty/omitted. GlobalSectionField reads no options beyond `BaseFieldConfig`.

### BaseFieldConfig-Only Contract

`GlobalSectionField` (at `src/components/fields/GlobalSectionField.tsx`) reads only `config.label` and `config.description`. The `SectionConfigField` discriminated-union variant at `src/types/index.ts:1079` is `BaseFieldConfig & { type: 'global-section' }` — no extra properties. **Do not add a `post_type`-style or any other type-specific options block.** The configuration form should expose only the common-fields block; the actual selection of which global-section row is referenced happens at section-edit time inside the rendered field, not at field-type configuration time.

## Free/Pro Directory Placement

The file MUST live at:

```
/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/configs/field-types/global-section.yaml
```

The file MUST NOT exist at:

```
/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor/configs/field-types/global-section.yaml
```

The free-plugin directory contains only free-tier YAMLs (26 files after ftc-5-1). `global-section` is premium-only — `build-profiles/premium.yaml` lines 37–38 enable the `global-sections` group on premium; `build-profiles/free.yaml` does not. Adding `global-section.yaml` to the free directory would replicate exactly the misplaced-premium-YAML bug that ftc-5-1 closed. Verify the file's final location with `ls` against both directories before declaring the work complete.

## Verification Steps

After authoring the YAML, run these in order:

1. **Schema lint**: `npm run lint:config:field-types` — validates all 38 field-type YAMLs (26 free + 12 pro + the new one = 39 after authoring) against `field-type.schema.json`. Per ftc-3-1's contract and ftc-5-1's dual-directory invocation, this command scans both directories. Expect exit 0; any non-zero is a schema-shape error in your YAML (the error output names the offending file and the validation path).
2. **Directory-placement sanity**: `ls site/web/app/plugins/wp-component-editor-pro/configs/field-types/global-section.yaml` returns the file; `ls site/web/app/plugins/wp-component-editor/configs/field-types/global-section.yaml` exits non-zero (no such file).

The browser-side check (agent-browser premium picker scan) is the evaluator's responsibility, not yours. Per the `live-user-reproductions-belong-to-agent-browser-not-playwright` lesson (weight 4), this browser-gate uses agent-browser, not Playwright — but the gate runs in the evaluator step, not here.

## Lessons to Apply

Read each prescribed lesson before authoring and internalise the guidance:

- **`live-user-reproductions-belong-to-agent-browser-not-playwright`** (weight 4) — the verification surface for "field appears in the picker on premium" is agent-browser against the live premium docker site, NOT a synthetic Playwright fixture. The kitchen-sink Playwright spec coverage extension is Phase 8's deliverable (ftc-8-2), not this task's. Do not author or modify any Playwright spec inside this task; the evaluator step handles the agent-browser verification. If you find yourself drafting Playwright assertions, you are off-task.

## What This Task Does NOT Do

- Does not edit any TypeScript source. `FieldType` union, `SectionConfigField` discriminated union, and `FieldTypeConfig` are all stable — Phase 3 already added the latter, Phases 1–5 did not touch the former two.
- Does not regenerate `field-type.schema.json`. The schema is already correct; the new YAML must conform to it.
- Does not edit any PHP source. The loader (Phase 4) already handles both directories.
- Does not edit any kitchen-sink fixture or Playwright spec. The kitchen-sink extension for `global-section` is Phase 8's deliverable (ftc-8-2).
- Does not update the coverage table (`.context/praxis/diagrams/architecture/field-type-coverage.md`). Phase 10 (ftc-10-1) closes the audit by re-walking the table; flipping global-section's row from `missing ❌` to `pro ✅` is part of that final pass, not this task.
- Does not update the prevention diagram. Phase 6 surfaces no new touchpoint that the diagram doesn't already cover (Step 5 already documents the premium-YAML-lives-in-pro rule).
- Does not add a feature-flag entry. The `global-sections` feature group already exists in `build-profiles/premium.yaml` and the corresponding ambient declaration / vite define / FIELD_GROUPS entry was added when the component was first introduced; nothing new is needed at this layer.

## Boundaries

You do not run tests or validation checks beyond the `lint:config:field-types` self-verification step named above. The evaluator runs the full validation matrix.

You do not write progress entries or update task status. The documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete.

You do not spawn sub-agents. You are a leaf-level specialist.

**In-scope override for primary-deliverable-blocking latent bugs**: per general.md and the `discovery-first-scope-expansion-vs-phase-boundary-deferral` lesson, if you discover a latent bug in the schema pipeline or loader that directly blocks the `lint:config:field-types` verification target, fix it in scope and record as a Deviation with `pre_approved: true, budget_counted: false`. Examples of bounded fixes that qualify: a missing schema-pipeline file edit surfaced as a one-line wire-up (cf. ftc-3-1's `post-process-schema.js` addition). Examples that do NOT qualify (escalate to the orchestrator): any change to the schema's required-properties set, any change to the `FieldTypeConfig` interface, any change to `AdminPages.php`'s loader behaviour. Phase 6 is intentionally a one-file deliverable; expansion beyond that is exceptional.

## Output Format

When you finish, return a summary following the generator result handoff format (`handoffs/generator-result.md`):

1. **What was implemented** — concise description: one YAML file authored, where it lives, what its `label` / `category` / common-fields block contain.
2. **Files changed** — single entry: `site/web/app/plugins/wp-component-editor-pro/configs/field-types/global-section.yaml` (new).
3. **Deviations** — if you departed from the recommended `WordPress Relational` category, named a non-conventional icon, or made any judgement call not pre-specified above, record it here with rationale. If you applied an In-Scope Override, record it here with `pre_approved: true, budget_counted: false`.
4. **Lessons applied** — for each prescribed lesson (`live-user-reproductions-belong-to-agent-browser-not-playwright`), describe how it influenced your decisions. Enumerate by id verbatim.

**Write a process reflection.** After completing the YAML, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (Read/Edit/Write patterns, any failed attempts, schema-extraction shortcuts used). Do not describe the YAML content — that belongs in the handoff result.
