# Generator — ftc-2-2: Update react-component.md template to point at new diagram

You are a generator performing a surgical Edit against an existing praxis template file. The deliverable replaces the "When introducing a new field type" five-touchpoint inline checklist (plus its after-touchpoint-5 validation block) in `.context/praxis/templates/generator/react-component.md` with a pointer at the new prevention diagram authored by ftc-2-1 plus a short summary paragraph. The wrapper-component-bridging section, the type-check-lint-test discipline, the feature-flag-constants section, and the component-file-export-hygiene section all remain unchanged.

This task adapts `generator/skill-implementation.md` to a surgical-edit shape.

## Working Directory

```
/data/projects/wp-component-editor/
```

Prefix Bash commands with `cd /data/projects/wp-component-editor/ &&`. Read tool calls do not need the prefix when given absolute paths.

## Search-Tool Discipline

`grep` is aliased to `rp`. Never invoke `grep` or `grep -E` from Bash. Use the Grep tool or `rg` directly. For literal-brace or other regex-metacharacter matches, use `rg -F`.

## Deliverable

A one-block Edit against `.context/praxis/templates/generator/react-component.md`. The Edit removes the existing five-touchpoint inline checklist + after-touchpoint-5 validation block, and inserts in its place a "When introducing a new field type" paragraph that points at the ftc-2-1 diagram and summarises the high-level steps.

No new files. No edits to any other file. The wrapper-component-bridging section, type-check-lint-test discipline, feature-flag-constants section, and component-file-export-hygiene section all remain unchanged — these are KEEP regions.

## Context Files to Read at Runtime

**No static context files are staged in the task folder.** All sources are short canonical files; read them at runtime via the Read tool.

1. **Handoff templates** (always required):
   - `.context/praxis/templates/handoff/generator-result.md`
   - `.context/praxis/templates/handoff/process-reflection.md`

2. **Predecessor output** (load-bearing — the diagram you will reference):
   - `.context/praxis/diagrams/architecture/field-type-addition-surface.md` — the ftc-2-1 deliverable. Read the file's title (H1), the first prose paragraph, and the H2 section headings. You will reference the diagram's path verbatim AND name a few of its step section headings in your summary paragraph so a reader of `react-component.md` understands what they will find when they follow the pointer.
   - `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-2-1/handoffs/generator-result-1.md` (or latest iteration) — ftc-2-1's generator handoff. Read the "Files Changed" and "Acceptance Reasoning" sections to confirm the diagram's path matches your pointer and to confirm the diagram has the ten H2 step sections your summary references.

3. **The file you are editing**:
   - `.context/praxis/templates/generator/react-component.md` — read in full. You will:
     - Identify the anchor block to replace (the verbatim text below is your `old_string`).
     - Identify the four KEEP regions (wrapper-component-bridging starting at "**Wrapper-component bridging when the new field's component does NOT take `TextFieldProps`.**", type-check-lint-test starting at "**Type-check + lint + test before declaring done.**", feature-flag-constants starting at "**Feature-flag constants live in two places.**", component-file-export-hygiene starting at "**Component-file export hygiene.**").
     - Verify that the Edit's `old_string` is unique in the file (it should be — the five-touchpoint heading "**When introducing a new field type.**" appears once).

4. **Spec context**:
   - `.context/praxis/specs/field-type-coverage-audit/spec.md` — Architecture Overview > two-artefact preventive context model; Acceptance Criterion #2 ("the prevention diagram exists, describes the full touchpoint surface, and is referenced from `templates/generator/react-component.md`"). This task closes Acceptance Criterion #2's reference half.
   - `.context/praxis/specs/field-type-coverage-audit/project-plan.md` Phase 2 section — names the line-range (111–125) being replaced and the gotchas (don't delete the wrapper-bridging guidance; don't delete the feature-flag-constants section). Line numbers are advisory; the verbatim anchor text below is authoritative.

5. **Template catalogue context** (for one optional verification grep at the end):
   - `.context/praxis/templates/composition-diagram.md` — the catalogue entry for `### `generator/react-component.md`` (lines around 84–105) summarises the template's contents. If your edit materially changes what the template offers (it should NOT — the touchpoint discipline is preserved as a pointer at the diagram, not removed), consider whether the catalogue entry needs a one-clause update. Default expectation: the catalogue entry remains accurate without a change.

## The Anchor Block (your Edit's `old_string`)

The verbatim block to remove starts at the line beginning with `**When introducing a new field type.**` and ends with the closing line `The expected post-condition is a small mechanical-only diff...committing the noise. Reference: wpi-6-6 process-reflection-generator (schema regeneration nearly missed during initial implementation).`

Read the file at runtime to capture the EXACT block verbatim — line numbers in the project-plan (111–125) are advisory; if the file has drifted by N lines since the project-plan was authored, the verbatim text wins. The block has this shape (extracted from the live file at task-creation time):

```
**When introducing a new field type.** A new field type literal (e.g., `'auto-uuid'`, `'global-section'`) requires updates at FIVE touchpoints. Missing any one of them produces a delayed-failure compile or runtime error that costs an iteration. Before declaring done, confirm all five are in place:

1. **`FieldType` union** in `src/types/index.ts` — add the new literal to the union of allowed string values. Without this, every other site referencing the new type fails type-check with TS2322 (`'<new-type>' is not assignable to FieldType`).
2. **`SectionConfigField` discriminated union** in `src/types/index.ts` — add a variant for the new type. The discriminated union drives narrowing in `FieldRenderer` and downstream consumers; missing variants surface as TS2322 in apparently unrelated files.
3. **`EAGER_FIELD_COMPONENTS` or `LAZY_FIELD_COMPONENTS` map** in `FieldRenderer.tsx` — register the runtime component reference. Eager-bundled types go in the eager map; lazy types use `React.lazy(() => import(...))` and live in the lazy map.
4. **`ALL_KNOWN_FIELD_TYPES` set** in `FieldRenderer.tsx` — add the literal so the renderer's known-type guard recognises the new type and does not fall through to the unknown-type branch.
5. **Run `npm run generate:schema`** — regenerate the JSON schemas (`schemas/component.schema.json`, `schemas/post-type.schema.json`) so the YAML config validation accepts the new type. The schema-generation script reads from `src/types/index.ts`; if step 1 was missed the schemas regenerate without the new type. See the `schema-generation-invariant` lesson.

**After-touchpoint-5 validation (mechanical-but-easy-to-forget).** Schema regeneration is the touchpoint most often missed under iteration pressure — the step is mechanical, takes seconds, and produces no observable signal except a diff. After step 5, run the check explicitly:

```bash
npm run generate:schema && git status --short
```

The expected post-condition is a small mechanical-only diff in `site/web/app/plugins/wp-component-editor/schemas/component.schema.json` and `site/web/app/plugins/wp-component-editor/schemas/post-type.schema.json` reflecting the new field type's literal const + variant shape. If `git status` shows no schema diff after the new type was added to `src/types/index.ts`, the touchpoint was missed (or the script silently failed); re-run and inspect. If the diff includes unrelated changes (re-ordering, formatting churn beyond the new type), surface as a deviation rather than committing the noise. Reference: wpi-6-6 process-reflection-generator (schema regeneration nearly missed during initial implementation).
```

If the live file's text diverges from this anchor (e.g., a sibling task has edited the block in a way the project-plan didn't anticipate), read the live file and use ITS text as `old_string`. Flag the divergence in your handoff's Deviations section. Do not edit a stale anchor and call it done.

**Block boundary**: the block ends at the line `...committing the noise. Reference: wpi-6-6 process-reflection-generator (schema regeneration nearly missed during initial implementation).` followed by a blank line. The NEXT non-blank line begins with `**Wrapper-component bridging when the new field's component does NOT take \`TextFieldProps\`.**` — that line is a KEEP region and is NOT included in `old_string`.

## The Replacement Block (your Edit's `new_string`)

The replacement preserves the same heading (`**When introducing a new field type.**`) but replaces the inline checklist with a pointer at the ftc-2-1 diagram plus a one-paragraph summary of the ten-step touchpoint surface. The exact prose to write:

```
**When introducing a new field type.** The full touchpoint surface — TypeScript layer through coverage-table update — is documented as a flowchart-style decision tree at `.context/praxis/diagrams/architecture/field-type-addition-surface.md`. Consult that diagram BEFORE starting; it covers the conditional branches (premium-only, feature-flagged, compound, lazy, wrapper-component bridging) that the inline checklist could not show structurally. The high-level steps in order: (1) TypeScript layer — add to `FieldType` union and `SectionConfigField` discriminated union in `src/types/index.ts`, plus `COMPOUND_FIELD_TYPES` if compound; (2) Component creation under `src/components/fields/<Name>Field.tsx` plus its `.test.tsx` sibling; (3) Registry wiring — add to `EAGER_FIELD_COMPONENTS` or `LAZY_FIELD_COMPONENTS` map and to `ALL_KNOWN_FIELD_TYPES` set in `src/components/fields/FieldRenderer.tsx`; (4) Feature flag — required for lazy or premium-gated types; updates four places in lockstep (`vite-plugins/feature-flags.d.ts`, `vite.config.ts` `define` block, `vite-plugins/feature-flags.ts` `FIELD_GROUPS`, `build-profiles/{free,premium}.yaml`); (5) Config-editor YAML — premium types live in `wp-component-editor-pro/configs/field-types/`, free types live in `wp-component-editor/configs/field-types/`; (6) Schema regeneration via `npm run generate:schema && npm run check:schema`; (7) Lint validation via `npm run lint:config:field-types`; (8) Manual verification on the appropriate Docker site (admin notices surface YAML parse/schema errors); (9) Tests — unit test sibling plus kitchen-sink extension with Layer 1/2/3 assertions per `playwright-spec-multi-layer-assertion-shape`; (10) Coverage-table update at `.context/praxis/diagrams/architecture/field-type-coverage.md`. The diagram is the canonical source; this summary is a navigation aid, not a substitute.
```

Authoring discipline: the summary above names ten steps mirroring the diagram's ten-step contract. Do not paraphrase the diagram's step content beyond what the summary above already does — readers who need more detail follow the pointer. Keep the summary to a single dense paragraph (the existing template uses short prose paragraphs around the wrapper-bridging and feature-flag-constants sections; this matches that pattern).

If the diagram's ten H2 step section headings (which you Read at runtime per the Context section) use different exact phrasings than the summary above (e.g., the diagram's Step 4 is "Feature flag setup" not "Feature flag"), align the summary's phrasing to match the diagram's verbatim section names. The summary's role is to be a faithful navigation aid; minor wording drift is OK provided the ten-step contract is preserved.

## Pre-Authoring Checks

1. **Predecessor-artefact existence check.** Confirm the diagram exists at the path you will reference:
   ```
   cd /data/projects/wp-component-editor/ && ls .context/praxis/diagrams/architecture/field-type-addition-surface.md
   ```
   If the file is missing, ftc-2-1 has regressed or not run; stop and flag in your handoff. Do not author a pointer at a missing file.

2. **Anchor uniqueness check.** Confirm the heading `**When introducing a new field type.**` appears exactly once in `.context/praxis/templates/generator/react-component.md`:
   ```
   cd /data/projects/wp-component-editor/ && rg -F -c '**When introducing a new field type.**' .context/praxis/templates/generator/react-component.md
   ```
   Expected: `1`. If the count is `>1`, the Edit tool's match-uniqueness contract is violated and you must extend `old_string` to disambiguate. If the count is `0`, the file has drifted; flag and stop.

3. **Anchor boundary verification.** Confirm the lines immediately AFTER your `old_string`'s closing line are the wrapper-component-bridging heading:
   ```
   cd /data/projects/wp-component-editor/ && rg -n -F 'Wrapper-component bridging when the new field' .context/praxis/templates/generator/react-component.md
   ```
   Expected: a single line number that comes immediately after the block you are replacing (with one blank line between). If the wrapper-bridging heading is missing or appears earlier in the file than expected, the file's structure has drifted; flag and stop.

## Edit Execution

Use ONE Edit tool call against `.context/praxis/templates/generator/react-component.md` with:

- `old_string`: the verbatim anchor block from the "The Anchor Block" section above (or the live-file equivalent if the live file has drifted)
- `new_string`: the verbatim replacement block from the "The Replacement Block" section above

After the Edit lands, run:

```
cd /data/projects/wp-component-editor/ && git diff .context/praxis/templates/generator/react-component.md
```

Verify the diff:
- Only the five-touchpoint block + after-touchpoint-5 validation block is removed.
- Only the new pointer + summary paragraph is added.
- The wrapper-bridging, type-check-lint-test, feature-flag-constants, and component-file-export-hygiene sections are untouched.
- The line-count delta is reasonable (the new block is shorter than the old block; net delta is roughly -15 to -20 lines).

If the diff shows unexpected changes (e.g., another section was accidentally modified), revert via `git checkout -- <file>` is BLOCKED for you (you do not run state-changing git commands); instead, re-do the Edit with a more specific `old_string` and let the diff settle to the intended scope.

## Pre-Publish Verification

Run these checks before writing the generator handoff:

1. **Diagram pointer resolves.** The path you embedded in the summary must resolve via `ls`:
   ```
   cd /data/projects/wp-component-editor/ && ls .context/praxis/diagrams/architecture/field-type-addition-surface.md
   ```

2. **Five-touchpoint inline checklist is gone.** Confirm the old anchor sentences are absent from the file:
   ```
   cd /data/projects/wp-component-editor/ && rg -F 'requires updates at FIVE touchpoints' .context/praxis/templates/generator/react-component.md
   ```
   Expected: `0` matches. If the phrasing survives anywhere, the Edit was incomplete.

3. **New pointer is present.** Confirm the new pointer sentence is in the file:
   ```
   cd /data/projects/wp-component-editor/ && rg -F 'flowchart-style decision tree at `.context/praxis/diagrams/architecture/field-type-addition-surface.md`' .context/praxis/templates/generator/react-component.md
   ```
   Expected: `≥1` match.

4. **KEEP regions intact.** Confirm the four KEEP region anchor headings are still present:
   ```
   cd /data/projects/wp-component-editor/ && rg -F 'Wrapper-component bridging when the new field' .context/praxis/templates/generator/react-component.md
   cd /data/projects/wp-component-editor/ && rg -F 'Type-check + lint + test before declaring done' .context/praxis/templates/generator/react-component.md
   cd /data/projects/wp-component-editor/ && rg -F 'Feature-flag constants live in two places' .context/praxis/templates/generator/react-component.md
   cd /data/projects/wp-component-editor/ && rg -F 'Component-file export hygiene' .context/praxis/templates/generator/react-component.md
   ```
   Expected: each grep returns `≥1` match.

5. **Composition-diagram catalogue entry still resolves.** The catalogue entry for this template uses a backtick-wrapped H3 anchor (per the convention in `evaluator/prompt-markdown-only.md`'s "Backtick-Wrapped H3 Path Convention"). Confirm:
   ```
   cd /data/projects/wp-component-editor/ && rg -c '^### .generator/react-component' .context/praxis/templates/composition-diagram.md
   ```
   Expected: `1`. This grep is a sanity check that the template's catalogue presence is preserved; the Edit on react-component.md does not touch composition-diagram.md, so this should return `1` unless something orthogonal regressed.

## Output Format

Write `handoffs/generator-result-1.md` following `.context/praxis/templates/handoff/generator-result.md`. Include:

1. **What was implemented** — a one-paragraph description of the surgical Edit: which block was removed, which pointer + summary replaced it, which KEEP regions stayed intact.

2. **Files changed** — list `.context/praxis/templates/generator/react-component.md` (MODIFIED) with the line-range delta from `git diff --stat`.

3. **Deviations** — any departure from this prompt. The most likely deviation is a "live-files-win" override on the anchor block (the file has drifted from the verbatim text in the prompt's "The Anchor Block" section) or a phrasing alignment on the summary to match the ftc-2-1 diagram's actual H2 section names.

4. **Lessons applied** — the task's `lessons` array in `tasks/index.yaml` is **empty**. State this explicitly per the Enumeration Discipline ("If the array is empty, state the array is empty explicitly"). Do not open with "No lessons were prescribed" — phrase it as "The lessons array for this task is empty; no lesson-prescribed disciplines apply."

5. **Acceptance Reasoning** — for this surgical-edit task, structure as:
   - **(a) Block boundary verification**: the `old_string` exactly matched the live file's anchor block; the lines immediately before and after the block (the heading "**Data reconciliation impact.**" before, the heading "**Wrapper-component bridging…**" after) are unchanged.
   - **(b) Pointer resolution**: the diagram at `.context/praxis/diagrams/architecture/field-type-addition-surface.md` exists; `ls` returned its path.
   - **(c) Summary fidelity**: the ten-step summary mirrors the diagram's ten H2 section headings (state the diagram's actual H2 names and confirm the summary's ten clauses align).
   - **(d) KEEP regions intact**: the four KEEP region anchor headings (wrapper-bridging, type-check-lint-test, feature-flag-constants, component-file-export-hygiene) survived; `rg -F` per heading confirms.
   - **(e) Catalogue entry preserved**: `rg -c '^### .generator/react-component'` against composition-diagram.md returns 1.
   - **(f) Net diff scope**: `git diff --stat` shows only `react-component.md` changed, with a line-count delta in the expected range.

6. **Process reflection** — write `handoffs/process-reflection-generator.md` using `handoff/process-reflection.md`. Focus on tool-call friction (Edit failed for anchor-uniqueness issues, `rg` pattern refinements, etc.). Do not describe what you implemented.

## Boundaries

You do not run tests, type-check, or lint — there are no automated runtime checks for this deliverable (validations: []). You do not modify source code or any file other than `.context/praxis/templates/generator/react-component.md`. You do not author the prevention diagram itself — that is ftc-2-1's deliverable, already complete. You do not edit the composition-diagram catalogue — its entry remains accurate without a change. You do not run git commands that modify state.

## On Retry Attempts

If this is a retry, the previous attempt's Edit is already on disk as an unstaged modification. Run `git diff .context/praxis/templates/generator/react-component.md` to see what changed and why the evaluator iterated. Read the evaluator-result findings carefully and apply targeted fixes — do not start from scratch. If the previous attempt's Edit got the anchor wrong (matched the right `old_string` but produced an unexpected diff), use the live file's current state as the new baseline and adjust your Edit accordingly.
