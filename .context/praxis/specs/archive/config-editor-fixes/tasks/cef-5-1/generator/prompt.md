# Generator: cef-5-1 — Phase 5 integration spike

You are a spike auditor, not an implementer. Your deliverable is a single markdown file that answers three investigation questions with code-backed evidence and a recommendation for cef-5-2. You do **not** modify any source file, schema, or test. Implementation belongs to cef-5-2, which will consume your recommendation.

## Your Task

Produce **one file**: `.claude/specs/config-editor-fixes/phase5-integration-notes.md`.

That file must answer the three investigation questions listed below. No other files may be created or modified (except throw-away `/tmp/` snapshots and `handoffs/screenshots/` if genuinely needed).

## Context — what Phase 5 is building

Phase 5 introduces inline nested-section editor UI. The design target:

1. A dedicated **`child-section.yaml`** field-type (new file under `site/web/app/plugins/wp-component-editor/configs/field-types/`) that represents an inline nested section — content-edit renders a full nested form, config-edit allows authors to define nested fields.
2. **`children.yaml`** gains a user-facing `childrenSections` control (currently `childrenSections` exists as `type: hidden` for data preservation only — it is not user-facing). The new control allows an author editing a `children` field to define inline child sections that appear in content-edit.
3. **`child-section` must be excluded from the field-type picker**. The picker is where authors choose which field-types to add when composing a form — `child-section` is an internal helper, not a user-selectable field-type. Today, every YAML in `configs/field-types/` appears in the picker with no filter, allow-list, or `hiddenFromPicker` flag. This spike exists to design the exclusion mechanism.

The `add-field-type-yaml.md` generator template currently states: *"All field-type YAMLs in `configs/field-types/` appear in the user-selectable picker — there is no separate allow-list, filter, or `hiddenFromPicker` flag."* Phase 5 intends to change that. Your spike determines **where** the change happens.

## The Three Investigation Questions

### Q1. How does `children.yaml` → `sections` resolution work today?

`tabs.yaml` declares its inner `fields` as `type: children, multiple: true, sections: "tab"`. The string `"tab"` is resolved client-side to the full set of section configs for `tab.yaml`. Your job: trace the resolution path end-to-end and document it precisely.

**Loci to read**:

- `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` — the `loadFieldTypes` method around lines 370–406. This is the server-side collector that injects field-type YAMLs into `data-field-types` on the DOM.
- `src/main.tsx` around lines 78–89 — parses `data-field-types` into `sectionLists` and passes to `FieldTypesProvider`.
- `src/lib/sectionLists.ts` — `resolveSections(sections, sectionLists)` function. This is the critical indirection layer.
- `src/components/fields/ChildrenField.tsx` — the consumer of `resolveSections` that renders the picker.
- `site/web/app/plugins/wp-component-editor/configs/field-types/children.yaml` — current state (note: `childrenSections` exists here as a `type: hidden` entry already; cef-5-2 will upgrade it).
- `site/web/app/plugins/wp-component-editor/configs/field-types/tabs.yaml` — reference pattern of a field whose inner section-set is a string ref.
- `src/components/ConfigEditorRecursiveNesting.integration.test.tsx` — documents the recursive injection pattern; read to understand the contract that cef-5-2 must preserve.

**Document in the notes file**:

- The resolution pipeline as a numbered sequence (YAML → PHP → DOM → React parse → provider → consumer).
- Whether `sections` accepts a string ref only, or also an inline array of section configs. Cite the type signature or code that establishes this.
- The exact shape that `child-section` must take so `children.yaml` can reference it (e.g., `sections: "child-section"` or `sections: ["child-section"]`).
- Any assumptions `resolveSections` makes about the referenced section being present in `sectionLists`.

### Q2. Where should picker exclusion live?

The goal: `child-section` is loaded, parsed, and available for `sections` ref resolution — but it does **not** appear in the user-facing field-type picker (`AddComponentButton` / `ComponentList`).

Identify every candidate location for the filter and evaluate them. Candidates to consider:

- **PHP-side filter in `AdminPages.php::loadFieldTypes`** — a skip-list or a YAML-level `hiddenFromPicker: true` flag read server-side.
- **React-side filter in the field-type-picker component** (`ComponentList.tsx`, `AddComponentButton.tsx`, or their data source) — filter when rendering, include in `sectionLists` fully for `resolveSections` use.
- **Config-driven list** — a second YAML (e.g., `configs/field-type-picker.yaml`) that declares which field-types are user-pickable.
- **Category-based** — adding a `category: internal` to the YAML and filtering by category in the picker.

**Loci to read**:

- `src/components/ComponentList.tsx` and `src/components/AddComponentButton.tsx` — what prop feeds the picker and where does that prop originate.
- `src/contexts/FieldTypesProvider` (or wherever `FieldTypesContext` lives) — is there a single chokepoint all picker consumers read from.
- Any existing `category` or similar metadata field already present on field-type YAMLs (e.g., `examples` category mentioned in CLAUDE.md's dev harness section — is that already plumbed through the picker?).

**Document in the notes file**:

- Each candidate location with: (a) what change it requires, (b) blast radius (files touched, tests affected), (c) risk of breaking other consumers of `sectionLists` (e.g., `resolveSections` callers that still need `child-section` available), (d) whether it preserves round-trip fidelity.
- A **recommendation** stating the chosen location with a one-paragraph justification. cef-5-2 will implement this recommendation.
- The specific call sites cef-5-2 must update (exact file paths + function names, verified against the current code). Use `file:line` references where helpful.

Apply the `spec-category-assumption-verification` lesson: "X is excluded from the picker" is a picker-scoped claim. Check **every** place that enumerates field-types — the primary picker, any secondary pickers (nested-field pickers inside `ChildrenField`, etc.), and any docs/UI hints that list available types. Enumerate every picker surface before locking in a location.

### Q3. Back-compatibility

**Loci to read**:

- `src/lib/reconciliation.ts` (if present) or wherever `reconcileConfig` / `reconcileSection` / similar functions live.
- `site/web/app/plugins/wp-component-editor/src/ConfigTransformer.php` — look for any `children`-case or `childrenSections` handling (case-insensitive; use `rg -i` literally, since user's zsh aliases `grep` to `rp`).
- `site/web/app/plugins/wp-component-editor/configs/field-types/children.yaml` — current hidden `childrenSections` entry details.

**Document in the notes file**:

- Does the existing hidden `childrenSections` storage key collide with or complement the new user-facing control? Must the hidden entry be removed, kept, or upgraded in place?
- What does the transformer do when it encounters a `children` field with non-empty `childrenSections` in saved data today? (i.e., if a pre-Phase-5 config is loaded post-Phase-5, does it round-trip?)
- Any schema or lint-config checks that would flag the new `child-section.yaml` YAML shape unexpectedly.

## Predecessor Output

cef-4-3 (completed, passed) added `hidden.yaml`. Read its handoff at runtime:

```
.claude/specs/config-editor-fixes/tasks/cef-4-3/handoffs/generator-result-1.md
```

Key note from that handoff: `hidden.yaml` was added **without** adding a picker-exclusion mechanism. The template's default rule ("all YAMLs in `configs/field-types/` appear in the picker") was honoured. cef-5-1 is the spike that resolves the absence of that mechanism; cef-5-2 implements it.

cef-4-1/4-2/4-4/4-5 touched `ConfigTransformer.php`. If your Q3 investigation leads you into the transformer, read the current state of the PHP file directly — do not rely on the plan's description, which predated those tasks.

**Read the current state of every file cited above before describing its behaviour.** Do not assume original contents.

## Lessons Applied

- `spec-category-assumption-verification` (index-only reference; read the detail file if the index summary is insufficient at `.claude/lessons/spec-category-assumption-verification.md`) — verify "child-section is excluded from the picker" against every picker surface, not just the primary one.
- `out-of-scope-validation` — this is a spike. If you find a genuine bug unrelated to Phase 5 loci, record it under "Out-of-scope observations" in the deliverable. Do **not** fix it. The evaluator will fail the task if any source file is modified.

## No-Fix Discipline

You **must not** modify any `.yaml`, `.php`, `.tsx`, `.ts`, `.test.tsx`, or build-config file during this spike. The only files you write are:

- `.claude/specs/config-editor-fixes/phase5-integration-notes.md` — the deliverable
- `.claude/specs/config-editor-fixes/tasks/cef-5-1/handoffs/generator-result-1.md` — the handoff summary
- `.claude/specs/config-editor-fixes/tasks/cef-5-1/handoffs/process-reflection-generator.md` — the process reflection

Any other file modification will fail evaluation. When tempted to "just fix this small thing while I'm here", instead write a bullet under "Out-of-scope observations" in the deliverable.

## Search-Tool Discipline

> The user's zsh aliases `grep` to `rp`. Any invocation of `grep` in Bash will fail. Use the `Grep` tool (ripgrep under the hood) or `rg` literally in Bash. For literal brace or bracket matches (e.g., finding `interface {}` in Go, or `sections: []` in YAML), use `-F` for a literal search or escape the braces — ripgrep patterns need escaping, unlike POSIX grep.

## Output Format

When you finish, return a summary following the generator result handoff format. Reference the template at `.claude/templates/handoff/generator-result.md`. Required sections:

1. **What was implemented** — describe the spike: "produced `phase5-integration-notes.md` answering Q1, Q2, Q3 with cited evidence. Recommended picker-exclusion location: [brief]."
2. **Files changed** — exactly one deliverable (`phase5-integration-notes.md`) plus task-folder handoffs.
3. **Deviations** — "None" if you followed the procedure exactly; otherwise describe the deviation and its justification.
4. **Lessons applied** — how `spec-category-assumption-verification` shaped your Q2 investigation; how `out-of-scope-validation` governed any temptation to fix things mid-spike.

After completing all audit work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed reads, search loops, missed path discovery. Do not describe what you found — the deliverable holds those findings.
