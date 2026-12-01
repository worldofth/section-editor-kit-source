# Generator — ftc-2-1: Author field-type-addition-surface.md prevention diagram

You are a generator authoring a single new markdown file: a flowchart-style decision-tree diagram documenting the full touchpoint surface a developer must cover when adding a new field type to the WP Component Editor codebase. The deliverable is praxis-framework architecture content, consulted *when adding* a field type (the coverage table from ftc-1-1 is consulted *when auditing* — these are the two complementary preventive-context artefacts described in the spec's Architecture Overview).

This task adapts the `generator/skill-implementation.md` template. The template's general guidance on praxis-infrastructure markdown authoring applies in full; the task-specific instructions below override or extend it where needed.

## Working Directory

```
/data/projects/wp-component-editor/
```

Prefix Bash commands with `cd /data/projects/wp-component-editor/ &&` where applicable. Read tool calls do not need the prefix when given absolute paths.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — use the Grep tool or `rg` directly. For literal-brace or other regex-metacharacter matches, use `rg -F`. `rg` uses `-g '*.ext'` for glob filtering (not `--include=`).

## Deliverable

Create a single new file at:

```
.context/praxis/diagrams/architecture/field-type-addition-surface.md
```

The file is a hand-authored markdown document with YAML frontmatter, an H1 heading, an intro paragraph, a mermaid flowchart diagram describing the ten-step decision tree, prose sections walking each step in turn, and a closing "Cross-references" section. The diagram is consulted by a developer who is about to add a new field type — its shape must be navigable in linear reading order while still surfacing the conditional branches (premium-only, feature-flagged, compound, lazy) where a developer must make a decision.

## Context Files to Read at Runtime

**No static context files are staged in the task folder.** All sources are short canonical files; read them at runtime via the Read tool. The following reads are required before authoring:

1. **Handoff templates** (always required for a generator run):
   - `.context/praxis/templates/handoff/generator-result.md` — schema for your `handoffs/generator-result-1.md` output
   - `.context/praxis/templates/handoff/process-reflection.md` — schema for your `handoffs/process-reflection-generator.md` output

2. **Lesson detail** (load-bearing for this task):
   - `.context/praxis/lessons/cross-source-schema-parity.md` — read in full. This lesson's three-layer defence is the structural backbone of the cross-source-parity table below. The diagram is one of N≥3 sources describing the field-type touchpoint surface; the table is its byte-symmetric pin against the other two.

3. **Pattern-reference diagrams** (first ~20 lines each for the canonical YAML frontmatter shape; full body skim for the prose-around-mermaid convention):
   - `.context/praxis/diagrams/architecture/reconciliation-flow.md` — the canonical decision-tree-shape architecture diagram; mirror its frontmatter fields (`title`, `type: flowchart`, `status`, `created`, `updated`, `spec`, `changelog`) verbatim and adapt its prose-then-mermaid section interleaving.
   - `.context/praxis/diagrams/architecture/wordpress-integration-bridge.md` — the canonical boundary-mapping diagram; useful as a secondary shape reference and for confirming the `status` field's typical values.

4. **Predecessor output** (load-bearing for the cross-source-parity claims):
   - `.context/praxis/diagrams/architecture/field-type-coverage.md` — the ftc-1-1 deliverable. Read in full. You will reference the 11 column names verbatim in your diagram's touchpoint nodes, and reference its ❌-cell categories (11 misplaced premium YAMLs, 1 global-section gap) in the "Known phases that close current gaps" cross-reference.
   - `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-1-1/handoffs/generator-result-1.md` — ftc-1-1's generator handoff. Read the "Files Changed" and "Acceptance Reasoning" sections to confirm the column count (11) and the ❌-cell category counts (11 / 1 / 3 / 40) before referencing them. The handoff is authoritative over the spec's "Coverage table row shape" prose if the two disagree.

5. **The template you are about to make obsolete** (load-bearing for cross-source-parity Layer 2):
   - `.context/praxis/templates/generator/react-component.md` lines 111–148 — the current five-touchpoint inline checklist that ftc-2-2 will replace with a pointer at your diagram. Your diagram's touchpoint surface must be a superset of this checklist's five touchpoints (FieldType union, SectionConfigField, EAGER/LAZY map, ALL_KNOWN_FIELD_TYPES, npm run generate:schema) and must preserve them verbatim as identifiable nodes. The wrapper-component-bridging section (lines 127–141) is referenced by your diagram, not duplicated.

6. **Spec context**:
   - `.context/praxis/specs/field-type-coverage-audit/spec.md` — Architecture Overview (two-artefact model; free/pro YAML topology after Phase 5; loader-error envelope after Phase 4), Acceptance Criterion #2.
   - `.context/praxis/specs/field-type-coverage-audit/project-plan.md` Phase 2 section — the ten-step contents the diagram must cover.

7. **Validation commands**:
   - `.context/praxis/config/commands.json` — the canonical `npm run generate:schema`, `npm run check:schema`, `npm run lint:config:field-types` invocations. Reference them by exact command string in the relevant steps.

## The Ten-Step Decision Tree (Authoritative Content Contract)

The diagram must cover all ten steps below in order, each with the conditional branches indicated. This is the content contract; the rendering choices (one mermaid flowchart vs. one-flowchart-per-step, node labels, edge labels) are at the generator's discretion provided the contract holds.

| # | Step | Conditional branches |
|---|---|---|
| 1 | TypeScript layer — add literal to `FieldType` union; add variant to `SectionConfigField` discriminated union (`src/types/index.ts`) | If compound (a field type containing other fields, e.g. children/repeater/sections/tabs): also add to `COMPOUND_FIELD_TYPES`. |
| 2 | Component creation — author `src/components/fields/<Name>Field.tsx` plus its `.test.tsx` sibling | If the component does NOT take `TextFieldProps` (e.g. takes `options`, `ariaLabel`, `svgPath`, `icons`): use the wrapper-component-bridging pattern documented in `templates/generator/react-component.md` (the wrapper conforms to `TextFieldProps`, reads extra inputs from React context, memoises derived data, and forwards bridged props to the richer component). |
| 3 | Registry wiring — add to `EAGER_FIELD_COMPONENTS` OR `LAZY_FIELD_COMPONENTS` map and to the `ALL_KNOWN_FIELD_TYPES` set (`src/components/fields/FieldRenderer.tsx`) | Eager-vs-lazy is a bundling decision: small synchronous-render components are eager; large or premium-feature-gated components are lazy. The bundle output (`npm run build:free` produces ~3 JS files; `npm run build:premium` produces ~21) is the verification surface for the eager/lazy split. |
| 4 | Feature flag (conditional — required for lazy and/or premium-gated field types) | Update FOUR places in lockstep when adding a `__FEATURE_FIELD_<NAME>__` constant: (a) `vite-plugins/feature-flags.d.ts` ambient declaration; (b) `vite.config.ts` `define` block; (c) `vite-plugins/feature-flags.ts` `FIELD_GROUPS` mapping; (d) `build-profiles/free.yaml` or `build-profiles/premium.yaml` membership. Skip this step entirely for free-tier eager field types with no flag gating. |
| 5 | Config-editor YAML (conditional — free plugin vs pro plugin per tier rule) | **LOAD-BEARING RULE**: premium field types' YAMLs live in `site/web/app/plugins/wp-component-editor-pro/configs/field-types/`, NOT in `site/web/app/plugins/wp-component-editor/configs/field-types/`. Free field types live in the free plugin's directory. The free plugin's loader sweeps both directories conditional on `is_plugin_active('wp-component-editor-pro/wp-component-editor-pro.php')`, so a misplaced premium YAML in the free directory leaks the field into the free-build picker (the bug Phase 5 of this spec exists to close). Validate the YAML against `site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json` (the schema authored in Phase 3 of this spec). |
| 6 | Schema regeneration — `npm run generate:schema && npm run check:schema` | The schema-generation pipeline reads `src/types/index.ts` and emits `component.schema.json`, `post-type.schema.json`, and `field-type.schema.json` (the last added in Phase 3 of this spec). Per the `schema-generation-invariant` lesson, the JSON schemas are never hand-edited — always regenerate. The freshness check (`check:schema`) is the gate. |
| 7 | Lint validation — `npm run lint:config:field-types` | Validates every field-type YAML in both plugin directories against `field-type.schema.json`. Surfaces shape errors (extra keys, missing required keys) before runtime. Fails the build on malformed YAML once Phase 3 of this spec lands. |
| 8 | Manual verification | Two checks, both required: (a) the field appears in the config-editor's field-type picker on the appropriate Docker site (`make up SITE=free` for free-tier field types; `make up SITE=premium` for premium-tier field types); (b) the field-type YAML loader produced no admin-notice errors on the config-editor admin page. **The admin-notice surfacing** is the malformed-YAML feedback signal added in Phase 4 of this spec — if you see an error notice naming your YAML, the YAML's parse or schema-validation failed; fix the YAML and refresh. |
| 9 | Tests | Unit test sibling for the React component (`<Name>Field.test.tsx`); kitchen-sink extension at `tests/e2e/fixtures/sections/kitchen-sink-{free,premium}.yaml` plus the Chains-1/2/4 assertions in `tests/e2e/{free,premium}/kitchen-sink.spec.ts` (Layer 1 UI fill + Layer 2 on-disk YAML assertion + optional Layer 3 fragments-parse for compound fields, per the `playwright-spec-multi-layer-assertion-shape` lesson); optional spot-check Playwright spec for any field type whose UX is non-deterministic enough to need a regression net beyond the kitchen-sink. |
| 10 | Coverage table update | Add a row to `.context/praxis/diagrams/architecture/field-type-coverage.md` (the ftc-1-1 deliverable) and re-evaluate every cell against the touchpoint surface this diagram defines. The "How to update this table" section in that file is the canonical procedure. |

## Diagram Shape

The diagram is a mermaid `flowchart TD` (top-down) showing the linear progression from Step 1 through Step 10 with the conditional branches forking and rejoining at the right points. Recommended node-naming convention: `S1[Step 1: TypeScript layer]`, `S1_compound{Compound?}`, `S1_compound_yes[Add to COMPOUND_FIELD_TYPES]`, etc. Decision diamonds use `{...}`; action rectangles use `[...]`. Edges carry labels for the conditional yes/no branches.

The diagram should be a SINGLE flowchart, not ten separate flowcharts. The conditional branches make a single chart strictly more useful than a per-step decomposition (a reader can see the full surface in one view and follow the no-branch path through it as a "happy path" for free-tier eager field types with no feature flag).

After the flowchart, author one short prose section per step (H2 headings, one per step) that:

- Names the file paths the step touches (with `file:line` references where helpful — runtime-verify line numbers before publishing).
- Names the verification command the developer runs after the step (e.g., `npm run type-check`, `make up SITE=free && open https://...`).
- For steps with conditional branches, says explicitly when the branch is taken and when it is skipped.

End with a "Cross-references" section listing:

- The coverage table at `.context/praxis/diagrams/architecture/field-type-coverage.md` (this diagram's audit-time twin).
- The `templates/generator/react-component.md` template (ftc-2-2 will update it to point at this diagram).
- The relevant lessons (`schema-generation-invariant`, `playwright-spec-multi-layer-assertion-shape`, `cross-source-schema-parity`).
- The Phase 5 free→pro YAML migration commit (will reference Phase 5's task once it lands; for now reference the spec section).

## Cross-Source Schema Parity Directive (Layer 1)

The diagram carries identifiers that ALSO appear in three other canonical sources. The `cross-source-schema-parity` lesson (weight 5, prescribed for this task) requires byte-symmetric parity across all four sources via the three-layer defence. The identifier inventory and canonical sources are:

| Identifier (verbatim) | Canonical source | Where it appears in your diagram |
|---|---|---|
| `FieldType` (union name) | `src/types/index.ts:39-65` | Step 1 node label / Step 1 prose |
| `SectionConfigField` (discriminated union name) | `src/types/index.ts` | Step 1 node label / Step 1 prose |
| `COMPOUND_FIELD_TYPES` (set name) | `src/types/index.ts` | Step 1 conditional branch label |
| `EAGER_FIELD_COMPONENTS`, `LAZY_FIELD_COMPONENTS` (map names) | `src/components/fields/FieldRenderer.tsx` | Step 3 node label |
| `ALL_KNOWN_FIELD_TYPES` (set name) | `src/components/fields/FieldRenderer.tsx` | Step 3 node label |
| `__FEATURE_FIELD_<NAME>__` (ambient declaration shape) | `vite-plugins/feature-flags.d.ts` | Step 4 prose |
| `FIELD_GROUPS` (mapping name) | `vite-plugins/feature-flags.ts` | Step 4 prose |
| `is_plugin_active('wp-component-editor-pro/wp-component-editor-pro.php')` (PHP guard) | `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` `loadFieldTypes()` | Step 5 prose |
| `npm run generate:schema`, `npm run check:schema` | `.context/praxis/config/commands.json` `validation` block + project `package.json` | Step 6 node label / Step 6 prose |
| `npm run lint:config:field-types` | `.context/praxis/config/commands.json` `validation` block | Step 7 node label / Step 7 prose |
| `make up SITE=free`, `make up SITE=premium` | `.context/praxis/config/commands.json` `wordpress.docker-start-free`/`docker-start-premium` | Step 8 prose |
| Coverage-table column names (11 columns, verbatim from ftc-1-1's `field-type-coverage.md`) | `.context/praxis/diagrams/architecture/field-type-coverage.md` | Step-prose touchpoint references AND the Step 10 / "Cross-references" section |
| Five-touchpoint identifiers (FieldType union; SectionConfigField discriminated union; EAGER_FIELD_COMPONENTS or LAZY_FIELD_COMPONENTS map; ALL_KNOWN_FIELD_TYPES set; `npm run generate:schema`) | `.context/praxis/templates/generator/react-component.md:111-125` | Must be a recognisable subset of the diagram's Step-1/Step-3/Step-6 nodes — the diagram is a SUPERSET of the inline checklist that ftc-2-2 will replace with a pointer at the diagram. |

**Layer 1 directive**: Before authoring each identifier in your diagram, runtime-read the canonical source for that identifier and use the exact spelling/casing/punctuation. Do not paraphrase, abbreviate, or memory-quote.

**Layer 2 (live-files-win)**: If your runtime read of a canonical source disagrees with this table (e.g., the lesson was authored when `FIELD_GROUPS` was named differently and has since drifted), the live file is authoritative. Update your diagram to mirror the live source and flag the discrepancy in your handoff's Deviations section so the table here can be corrected.

**Layer 3 (Acceptance Reasoning enumeration)**: Your `handoffs/generator-result-1.md` Acceptance Reasoning section must enumerate, per identifier in the table above, the live source you read and the location in your diagram that carries the identifier verbatim. Boilerplate ("all identifiers match canonical sources") is exactly the failure mode the lesson exists to catch. Be enumerable, not suggestive.

The evaluator's Phase X (Cross-Source Schema Parity Audit) runs a confirmatory `rg -F` for each identifier above against your diagram and the canonical source; any divergence is a finding.

## The Two Load-Bearing Rules (Embed Verbatim)

These two rules are the spec's load-bearing reasons for authoring the diagram. Each must appear verbatim in the relevant step's prose (Step 5 and Step 8 respectively) so a developer who reads only one step sees the rule in context, and a `rg -F` against the diagram returns at least one hit per rule.

**Rule 1 (Step 5)**: `premium field types' YAMLs live in wp-component-editor-pro/configs/field-types/, NOT in the free plugin's directory.`

**Rule 2 (Step 8)**: `the malformed-YAML admin-notice surfacing on the config-editor admin page is the feedback signal — if you see an error notice naming your YAML, the YAML's parse or schema-validation failed.`

(The exact prose may wrap differently across markdown rendering; the `rg -F` check uses these phrasings as the anchor sentences. If your prose paraphrases or breaks them across line wraps, the grep will miss them and the evaluator will treat it as a finding. Author the sentences as a single line each.)

## Frontmatter

Mirror `reconciliation-flow.md`'s frontmatter shape verbatim (read the first ~20 lines at runtime to confirm). Values for this diagram:

```yaml
---
title: "Field-Type Addition: Touchpoint Surface"
type: flowchart
status: implemented
created: <today's date in YYYY-MM-DD>
updated: <today's date in YYYY-MM-DD>
spec: field-type-coverage-audit
changelog:
  - date: <today's date in YYYY-MM-DD>
    reason: "Initial creation in Phase 2 of field-type-coverage-audit (ftc-2-1)"
---
```

If `reconciliation-flow.md`'s frontmatter has additional or different fields by the time you read it (the architecture-diagrams convention may have evolved since this prompt was authored), mirror the live file's shape, not this prompt's draft. Live files win; record the discrepancy in your handoff.

## Pre-Authoring Checks

1. **Predecessor-artefact existence check.** Confirm the coverage table exists at the path you will reference: `ls .context/praxis/diagrams/architecture/field-type-coverage.md`. Confirm ftc-1-1's generator handoff exists: `ls .context/praxis/specs/field-type-coverage-audit/tasks/ftc-1-1/handoffs/generator-result-1.md`. Both should already exist (ftc-1-1 has `status: passed` in the tasks index); if either is missing, stop and flag.

2. **Mermaid syntax sanity.** After authoring the flowchart, scan the mermaid block visually for obvious syntax errors (unmatched brackets, missing arrows, decision diamonds with action-rectangle syntax). The evaluator's Phase S includes a structural sanity check; catching errors at generator time saves an iterate round.

3. **Line-number verification for any `file:line` references.** If your step prose names a `src/types/index.ts:39-65`-style reference, runtime-read the file and confirm the FieldType union actually spans those lines. Line numbers drift across edits; cite freshly-read numbers.

## Output Format

When you finish, write the handoff at `handoffs/generator-result-1.md` following `.context/praxis/templates/handoff/generator-result.md`. Include:

1. **What was implemented** — concise description of the diagram's shape (mermaid flowchart + N step-prose sections + cross-references), the conditional branches it covers, and the two load-bearing rules it embeds.

2. **Files changed** — list `.context/praxis/diagrams/architecture/field-type-addition-surface.md` (NEW) with a brief description.

3. **Deviations** — any departure from this prompt (e.g., live-files-win triggered, additional touchpoints surfaced during research that aren't in the ten-step contract above, a re-shape of the flowchart that diverges from the linear-with-branches recommendation).

4. **Lessons applied** — the prescribed lesson is `cross-source-schema-parity` (the task's `lessons` array contains exactly this one identifier). Enumerate explicitly how Layer 1 (the directive table above), Layer 2 (the canonical-source runtime reads), and Layer 3 (the Acceptance Reasoning enumeration below) were applied. Cite the identifiers you grepped for and the canonical sources you read. Do not open with "No lessons were prescribed" — the array is non-empty.

5. **Acceptance Reasoning** — the load-bearing section. Structure it as the enumerable contract the evaluator's Phase X will spot-check:

   **(a) Ten-step coverage** — confirm each of the ten steps appears in the diagram. State the H2 heading for each step's prose section.

   **(b) Conditional branches** — confirm each conditional branch (compound at Step 1, TextFieldProps wrapper at Step 2, eager/lazy at Step 3, feature-flag-gated at Step 4, free/pro at Step 5) is rendered as a fork in the mermaid flowchart, not just mentioned in prose. Cite the decision-diamond node IDs.

   **(c) Cross-source-parity per identifier** — for each row of the Cross-Source Schema Parity Directive table above, state: the canonical source you read (file:line where applicable), the exact identifier spelling you used in the diagram, and the location in the diagram (node label or H2 prose) that carries it. Run `rg -F '<identifier>' .context/praxis/diagrams/architecture/field-type-addition-surface.md` to confirm at least one hit per identifier; cite the count.

   **(d) Load-bearing rules verbatim** — confirm Rule 1 and Rule 2 (the two verbatim sentences in the "Two Load-Bearing Rules" section above) appear in the diagram. Run `rg -F '<rule 1 phrasing>'` and `rg -F '<rule 2 phrasing>'`; cite the count per rule.

   **(e) Frontmatter shape parity** — confirm the diagram's frontmatter mirrors `reconciliation-flow.md`'s field set. State the fields present.

   **(f) Cross-references** — confirm the closing section names the coverage table, the react-component.md template, the relevant lessons, and the Phase 5 spec section.

6. **Process reflection** — write `handoffs/process-reflection-generator.md` using `handoff/process-reflection.md` format. Focus on tool-call friction (failed Reads, retries on the canonical-source greps, mermaid syntax iterations). Do not describe what you implemented — that belongs in the handoff result.

## Boundaries

You do not run tests, type-check, or lint — there are no automated runtime checks for this deliverable. You do not modify source code or other files outside the new diagram. You do not run git commands that modify state. You do not spawn sub-agents.

## On Retry Attempts

If this is a retry, the previous attempt's diagram is already on disk as an unstaged modification or untracked file. Run `git diff` and `git status` to see what was already changed. Read the previous evaluator-result's findings carefully and make targeted fixes — do not start from scratch. Fix all evaluator findings, even pre-existing ones not caused by your initial pass.
