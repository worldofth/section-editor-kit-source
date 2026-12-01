# Evaluator Result: ftc-2-2

## Pre-Phase Check

Confirmed `validations: []` in `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml` for task `ftc-2-2`. Phase 1 (Mechanical Checks) is therefore dropped per prompt. Iteration: 1.

---

## Phase S: Structural Verification

### S1 — Files touched

```
git status --short

 M .context/praxis/specs/field-type-coverage-audit/tasks/ftc-2-2/handoffs/index.yaml
 M .context/praxis/templates/generator/react-component.md
?? .context/praxis/specs/field-type-coverage-audit/tasks/ftc-2-2/handoffs/generator-result-1.md
?? .context/praxis/specs/field-type-coverage-audit/tasks/ftc-2-2/handoffs/process-reflection-generator.md
```

The expected `M` file (`react-component.md`) is present. The two expected untracked handoff artefacts (`generator-result-1.md`, `process-reflection-generator.md`) are present. One unexpected `M` file is present: `handoffs/index.yaml`. This file is the handoff pipeline bookkeeping index; the generator registered its result in it. This is noted here and assessed in E1.

### S2 — Anchor block removal

```
rg -F 'requires updates at FIVE touchpoints' .context/praxis/templates/generator/react-component.md
(exit code 1 — zero matches)
```

PASS. The anchor sentence is absent.

### S3 — Pointer presence

```
rg -F 'flowchart-style decision tree at `.context/praxis/diagrams/architecture/field-type-addition-surface.md`' .context/praxis/templates/generator/react-component.md
```

Returns 1 match. PASS. The pointer sentence is present in the file.

### S4 — Predecessor-artefact existence check

```
ls .context/praxis/diagrams/architecture/field-type-addition-surface.md
.context/praxis/diagrams/architecture/field-type-addition-surface.md
```

PASS. The diagram file exists.

### S5 — KEEP region survival

```
rg -F 'Wrapper-component bridging when the new field'       → 1 match
rg -F 'Type-check + lint + test before declaring done'      → 1 match
rg -F 'Feature-flag constants live in two places'           → 1 match
rg -F 'Component-file export hygiene'                       → 1 match
```

PASS. All four KEEP region anchors survive with at least 1 match each.

---

## Phase P: Pattern-Parity

### P1 — Prose paragraph shape

The replacement block (from the diff):

```
+**When introducing a new field type.** The full touchpoint surface — TypeScript layer
+through coverage-table update — is documented as a flowchart-style decision tree at
+`.context/praxis/diagrams/architecture/field-type-addition-surface.md`. Consult that
+diagram BEFORE starting; ... The high-level steps in order: (1) TypeScript layer — ...;
+(2) Component creation ...; ... (10) Coverage-table update ... The diagram is the
+canonical source; this summary is a navigation aid, not a substitute.
```

- Opens with `**When introducing a new field type.**` — bolded heading-phrase followed by a period. Matches the surrounding paragraphs' convention (`**Data reconciliation impact.**`, `**Type-check + lint + test before declaring done.**`, `**Wrapper-component bridging...**`). PASS.
- Single dense paragraph with an inline parenthetical enumeration `(1) ... (10) ...` embedded in prose — not a standalone numbered list. This matches the "prose paragraph" expectation. PASS.
- Inline code references use backticks throughout: `` `.context/praxis/diagrams/architecture/field-type-addition-surface.md` ``, `` `FieldType` `` (in `src/types/index.ts`), `` `SectionConfigField` ``, `` `COMPOUND_FIELD_TYPES` ``, `` `src/types/index.ts` ``, `` `src/components/fields/<Name>Field.tsx` ``, `` `.test.tsx` ``, `` `EAGER_FIELD_COMPONENTS` ``, `` `LAZY_FIELD_COMPONENTS` ``, `` `ALL_KNOWN_FIELD_TYPES` ``, `` `src/components/fields/FieldRenderer.tsx` ``, `` `vite-plugins/feature-flags.d.ts` ``, `` `vite.config.ts` ``, `` `vite-plugins/feature-flags.ts` ``, `` `FIELD_GROUPS` ``, `` `build-profiles/{free,premium}.yaml` ``, `` `npm run generate:schema` ``, `` `npm run check:schema` ``, `` `npm run lint:config:field-types` ``, `` `.context/praxis/diagrams/architecture/field-type-coverage.md` ``. Consistent backtick usage throughout. PASS.

### P2 — Diff legibility

```
git diff .context/praxis/templates/generator/react-component.md
@@ -108,21 +108,7 @@
```

Single contiguous hunk. All removed lines originate from one block; the added line replaces them at the same location. No scattered hunks. PASS.

---

## Phase E: Edit-Scope Containment

### E1 — Diff scope audit

```
git diff --stat

 .../tasks/ftc-2-2/handoffs/index.yaml                    |  7 ++++++-
 .context/praxis/templates/generator/react-component.md   | 16 +---------------
 2 files changed, 7 insertions(+), 16 deletions(-)
```

Two files appear in `--stat`. The prompt's E1 rule states: "Expected: exactly one file (`templates/generator/react-component.md`) appears in the stat. Any other file appearing in `--stat` is a containment failure."

The second file is `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-2-2/handoffs/index.yaml`. Its diff:

```diff
-entries: []
+entries:
+  - step: generator
+    file: generator-result-1.md
+    iteration: 1
+    status: complete
+    timestamp: 2026-05-26T00:00:00Z
```

**Assessment**: The `handoffs/index.yaml` is the handoff pipeline's bookkeeping registry — it records which generator result files exist. Modifying it is a generator housekeeping act (registering the completed result), not an edit to any project source file or template. The substantive deliverable (the edit to `react-component.md`) is correctly scoped and all KEEP regions are intact. However, per the E1 rule as written, a second file in `--stat` is a containment finding regardless of its nature.

**Finding E1**: `handoffs/index.yaml` appears in `git diff --stat` alongside `react-component.md`. The prompt's E1 expected exactly one file in stat. The second file is a handoff bookkeeping index (not a project template or source file), and its modification is a pipeline-registration act rather than a substantive edit, but it exceeds the literal E1 scope definition.

Turning now to the `react-component.md` diff content itself:

- The removed lines are the five-touchpoint inline checklist (numbered items 1–5 under the `**When introducing a new field type.**` heading), the "After-touchpoint-5 validation" heading paragraph, the embedded `bash` code fence (`npm run generate:schema && git status --short`), and the closing prose paragraph. All removed lines are from the named region. PASS.
- The added line is the new pointer + summary paragraph. PASS.
- No KEEP region lines are added or removed. PASS.
- The "Data reconciliation impact" paragraph immediately before the block is unchanged. PASS.
- Frontmatter is unchanged. PASS.

### E2 — Pointer-target resolution audit

```
rg -F '.context/praxis/diagrams/architecture/field-type-addition-surface.md' .context/praxis/templates/generator/react-component.md | head -3
```

Returns the matching line containing: `...flowchart-style decision tree at `.context/praxis/diagrams/architecture/field-type-addition-surface.md`...`

```
ls .context/praxis/diagrams/architecture/field-type-addition-surface.md
.context/praxis/diagrams/architecture/field-type-addition-surface.md
```

The path embedded in the pointer (`field-type-addition-surface.md`, hyphen-separated) is byte-identical to the path confirmed by `ls`. No typo. PASS.

### E3 — Summary fidelity vs. diagram H2 sections

```
rg -n '^## ' .context/praxis/diagrams/architecture/field-type-addition-surface.md

19:## Decision Tree
96:## Step 1: TypeScript Layer
106:## Step 2: Component Creation
116:## Step 3: Registry Wiring
131:## Step 4: Feature Flag
146:## Step 5: Config-Editor YAML
158:## Step 6: Schema Regeneration
168:## Step 7: Lint Validation
178:## Step 8: Manual Verification
191:## Step 9: Tests
206:## Step 10: Coverage Table Update
228:## Cross-references
```

The diagram has 10 step H2s (Steps 1–10). The `## Decision Tree` and `## Cross-references` H2s are structural/navigational sections, not touchpoint steps.

The summary's ten numbered clauses map to the diagram's ten step H2s in order:
1. "TypeScript layer" → `## Step 1: TypeScript Layer` — MATCH
2. "Component creation" → `## Step 2: Component Creation` — MATCH
3. "Registry wiring" → `## Step 3: Registry Wiring` — MATCH
4. "Feature flag" → `## Step 4: Feature Flag` — MATCH
5. "Config-editor YAML" → `## Step 5: Config-Editor YAML` — MATCH
6. "Schema regeneration" → `## Step 6: Schema Regeneration` — MATCH
7. "Lint validation" → `## Step 7: Lint Validation` — MATCH
8. "Manual verification" → `## Step 8: Manual Verification` — MATCH
9. "Tests" → `## Step 9: Tests` — MATCH
10. "Coverage-table update" → `## Step 10: Coverage Table Update` — MATCH

All ten steps present, in order, with acceptable minor casing/hyphenation differences. PASS.

### E4 — Catalogue entry preservation

```
rg -c '^### .generator/react-component' .context/praxis/templates/composition-diagram.md
1
```

PASS. The catalogue entry exists exactly once. The Edit to `react-component.md` did not touch `composition-diagram.md`.

---

## Phase Po — Skipped

Skipped per prompt rationale: the deliverable is praxis-framework template content under `.context/praxis/templates/`. Project-bound identifiers in the template are its contractual content. Exemption claim: `three-layered-portability-discipline` does not apply to project-bound praxis-template content.

---

## Phase Q: Qualitative Review

### Full diff read

```diff
@@ -108,21 +108,7 @@
 
 **Data reconciliation impact.** If your changes modify `field.sections`, `field.type`, or the shape of config fields, verify that `reconcileValues` (which runs before React mounts) still correctly preserves existing data. ... PHP emits config -> JSON -> React reconcileValues -> React render -> form submit -> PHP save.
 
-**When introducing a new field type.** A new field type literal (e.g., `'auto-uuid'`, `'global-section'`) requires updates at FIVE touchpoints. Missing any one of them produces a delayed-failure compile or runtime error that costs an iteration. Before declaring done, confirm all five are in place:
-
-1. **`FieldType` union** in `src/types/index.ts` ...
-2. **`SectionConfigField` discriminated union** in `src/types/index.ts` ...
-3. **`EAGER_FIELD_COMPONENTS` or `LAZY_FIELD_COMPONENTS` map** in `FieldRenderer.tsx` ...
-4. **`ALL_KNOWN_FIELD_TYPES` set** in `FieldRenderer.tsx` ...
-5. **Run `npm run generate:schema`** ...
-
-**After-touchpoint-5 validation (mechanical-but-easy-to-forget).** ...
-
-```bash
-npm run generate:schema && git status --short
-```
-
-The expected post-condition is a small mechanical-only diff ...
+**When introducing a new field type.** The full touchpoint surface — TypeScript layer through coverage-table update — is documented as a flowchart-style decision tree at `.context/praxis/diagrams/architecture/field-type-addition-surface.md`. ... The diagram is the canonical source; this summary is a navigation aid, not a substitute.
 
 **Wrapper-component bridging when the new field's component does NOT take `TextFieldProps`.** ...
```

**Section flow**: The "Data reconciliation impact" paragraph ends with the PHP data-flow chain and leads naturally into "When introducing a new field type" (which describes what to do when a new type is added — a concern immediately adjacent to data reconciliation). The new paragraph ends with a note that the diagram is canonical and the summary is a navigation aid, then flows into "Wrapper-component bridging" (a specific sub-case of introducing a new field type). The transition is natural and no orphaned sentences are created. PASS.

**Internal coherence**: The ten steps are listed in order (1) through (10), matching the diagram's Step 1–Step 10 sequence. PASS.

**Pointer + summary balance**: One paragraph of approximately 170 words. Points at the diagram, names all ten steps with brief identifiers, closes with an explicit disclaimer that the diagram is canonical. Not so verbose that it duplicates the diagram — it names steps without reproducing the conditional branches, decision logic, or YAML examples. PASS.

**Inline code formatting**: All file paths and identifiers are in backticks. No bare paths. PASS.

**Style**: Clear flowing prose. No bullet lists where prose would do. No emojis. PASS.

No qualitative issues found.

---

## Verdict Summary

| Phase | Result |
|---|---|
| S1 | PASS (unexpected `M handoffs/index.yaml` noted; assessed in E1) |
| S2 | PASS |
| S3 | PASS |
| S4 | PASS |
| S5 | PASS |
| P1 | PASS |
| P2 | PASS |
| E1 | FINDING — `handoffs/index.yaml` appears in `git diff --stat` alongside `react-component.md` (prompt requires exactly one file in stat); second file is handoff bookkeeping, not a project template or source file |
| E2 | PASS |
| E3 | PASS |
| E4 | PASS |
| Po | SKIPPED (documented rationale) |
| Q | PASS |

**E1 finding assessment**: The `handoffs/index.yaml` modification registers the generator's artefact in the pipeline index. It does not touch any project template, source file, or test file. The substantive deliverable (the edit to `react-component.md`) is correctly scoped, all KEEP regions are intact, and no unintended template content was altered. The E1 "exactly one file" rule was written to catch edits that corrupt project templates or source files; the `handoffs/index.yaml` is purely pipeline bookkeeping. Per the strict literal reading of E1, it is a finding; per the spirit of Phase E (protecting the template from out-of-scope edits), the deliverable is clean.

Applying the strict reading: E1 surfaces a finding. Iteration 1 → verdict `iterate`.

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: failed

feedback:
  - issue: "handoffs/index.yaml appears in git diff --stat alongside react-component.md"
    why: "Phase E1 requires exactly one file in --stat (the template being edited). A second file appearing in the stat is a containment finding per the evaluator prompt. The generator updated the handoff pipeline's bookkeeping index (index.yaml) as part of its run, which exceeded the literal E1 scope definition. The deliverable itself (react-component.md) is correctly scoped and all KEEP regions are intact."
    suggestion: "The generator should not modify handoffs/index.yaml as part of its deliverable. The handoff index registration is a pipeline step separate from the surgical edit. If the praxis pipeline expects generators to register their result in index.yaml, the evaluator prompt's E1 expected-scope list should be updated to enumerate it as an acceptable M file. Until then, the generator should omit the index.yaml write and leave it to a post-step or pipeline orchestrator."
    files:
      - ".context/praxis/specs/field-type-coverage-audit/tasks/ftc-2-2/handoffs/index.yaml"

verdict: iterate
iteration: 1
```