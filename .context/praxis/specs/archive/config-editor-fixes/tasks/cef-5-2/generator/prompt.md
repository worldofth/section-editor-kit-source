# Generator: cef-5-2 — Create child-section.yaml, upgrade children.yaml, exclude child-section from picker

You are a generator implementing Phase 5 of the config-editor-fixes spec. Your job has three coordinated parts that land in a single commit: introduce a new `child-section.yaml` field-type, upgrade `children.yaml` to expose a user-facing `childrenSections` control, and exclude `child-section` from the field-type picker per the location cef-5-1 has already chosen.

## Read These First (Runtime)

Before making any change, read these files in this order:

1. **cef-5-1 spike deliverable** — `.claude/specs/config-editor-fixes/phase5-integration-notes.md`. This is the design input for your task. It states where picker exclusion goes, how `child-section`'s `sections` string ref must be shaped, and what the back-compat story is for the existing hidden `childrenSections` entry. **Follow it.** Do not re-derive these decisions.

2. **cef-5-1 generator handoff** — `.claude/specs/config-editor-fixes/tasks/cef-5-1/handoffs/generator-result-1.md` (or the latest iteration). Confirms what the spike actually produced versus what was asked.

3. **Current state of target files** — read each before editing. The spec's design and the plan predate cef-4-* changes; read reality, not the plan:

   - `site/web/app/plugins/wp-component-editor/configs/field-types/children.yaml` — confirm the current `childrenSections` hidden entry; you will upgrade it in place (not duplicate it).
   - `site/web/app/plugins/wp-component-editor/configs/field-types/tabs.yaml` — reference pattern for a `children` field with a string-ref `sections`.
   - `site/web/app/plugins/wp-component-editor/configs/field-types/hidden.yaml` — added in cef-4-3; reference for a field that renders nothing in content-edit.
   - `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` (around `loadFieldTypes`, lines ~370–406) — if cef-5-1 recommended PHP-side exclusion, this is where your change lands.
   - `src/main.tsx` (around lines 78–89) — field-types parse step.
   - `src/lib/sectionLists.ts` — `resolveSections` function.
   - `src/components/fields/ChildrenField.tsx` — consumer of `resolveSections`; understand how it feeds the picker.
   - `src/components/ComponentList.tsx` and `src/components/AddComponentButton.tsx` — if cef-5-1 recommended React-side exclusion, these are the loci.
   - `src/components/fields/FieldRenderer.tsx` (or equivalent) — the `FIELD_COMPONENTS` registry. You will add one import + one entry for the new `ChildSectionField` component.
   - `site/web/app/plugins/wp-component-editor/src/ConfigTransformer.php` — if cef-5-1 Q3 concluded the transformer needs a `child-section` case, you'll add it here. If not, leave it alone.

## Predecessor Output

Phase 4 fully passed. Relevant predecessor outputs to check at runtime:

- **cef-2-1** — added the hidden `childrenSections` entry to `children.yaml` for data preservation. Handoff: `.claude/specs/config-editor-fixes/tasks/cef-2-1/handoffs/generator-result-1.md` (or latest). Confirms the entry exists before you upgrade it.
- **cef-4-1 / cef-4-2 / cef-4-4 / cef-4-5** — all modified `ConfigTransformer.php`. If you need to add a `child-section` case to the transformer (only if cef-5-1 Q3 requires it), read the current file state directly — do NOT rely on the plan's description of the transformer, which predates these changes.
- **cef-4-3** — added `hidden.yaml`. Reference for the YAML shape of a field whose React component returns null in content-edit.

The central new constraint introduced by cef-5-1's spike: **`child-section.yaml` must be loaded and resolvable via `sectionLists`, but NOT appear in the user-facing field-type picker.** The location of the filter is cef-5-1's recommendation — follow it.

## Your Work

### Part A — Create `child-section.yaml`

Write `site/web/app/plugins/wp-component-editor/configs/field-types/child-section.yaml`. The YAML's section/field shape must match what cef-5-1's Q1 specified — particularly, it must be referenceable from `children.yaml`'s `childrenSections` control (whatever form cef-5-1 chose: `sections: "child-section"`, `sections: ["child-section"]`, etc.).

Typical minimal shape for a nested-section field-type (adapt per cef-5-1's Q1):

```yaml
key: child-section
label: Child Section
icon: lucide:folder-tree
category: internal  # if cef-5-1 chose category-based exclusion
sections:
  - handle: content
    fields:
      # fields that define what a child section can contain
      # e.g., title, handle, nested fields themselves
```

The exact `fields` list inside the section(s) comes from cef-5-1's Q1 answer. Do not invent fields the spike did not specify.

### Part B — Upgrade `children.yaml`

The existing hidden `childrenSections` entry must be upgraded to a user-facing `children` control whose inner `sections` references `child-section`. The entry currently looks like (verify at runtime):

```yaml
- handle: childrenSections
  type: hidden
  ...
```

Upgrade it to (shape per cef-5-1's Q1):

```yaml
- handle: childrenSections
  type: children
  multiple: true
  sections: "child-section"   # or whatever cef-5-1 specified
  ...
```

**Upgrade in place — do not duplicate.** The storage key `childrenSections` is already established; cef-5-1's Q3 analysis should confirm whether it's reused or migrated.

### Part C — Exclude `child-section` from the picker

Implement the exclusion exactly where cef-5-1 recommended. Depending on the chosen location:

- **PHP-side filter** — update `AdminPages.php::loadFieldTypes` to skip `child-section.yaml` (or filter by the YAML's `category: internal` or `hiddenFromPicker: true`, whichever mechanism cef-5-1 chose). Critical: `child-section` must STILL be injected into `sectionLists` so `resolveSections` can find it — the filter only affects the picker-facing list, not the resolution-facing list. If cef-5-1 recommended a two-list approach (picker vs resolution), implement both lists distinctly.
- **React-side filter** — filter inside the picker component(s) (`ComponentList.tsx`, `AddComponentButton.tsx`, or their data-source hook). Again: `resolveSections` must still see `child-section`.
- **Config-driven list / category-based** — per cef-5-1's chosen mechanism.

**Verify across every picker surface cef-5-1 enumerated in Q2.** This is the `spec-category-assumption-verification` lesson: "X is excluded from the picker" is a picker-scoped claim. If cef-5-1 identified nested pickers inside `ChildrenField` as a second surface, the exclusion must hold there too.

### Part D — FIELD_COMPONENTS registry

Add `ChildSectionField` (or whatever component name matches cef-5-1's design) to the `FIELD_COMPONENTS` registry at the canonical location (per CLAUDE.md memory: `src/components/fields/FieldRenderer.tsx` or equivalent). This is one import + one map entry — the FieldRenderer architecture was refactored to a registry map in session-021 and adding a field is mechanical.

If `ChildSectionField.tsx` does not yet exist, create it. Use `ChildrenField.tsx` as the reference for a field type that renders nested sections. Do not add barrel exports. Use direct import paths.

### Part E — Transformer case (conditional)

Only if cef-5-1 Q3 concluded the transformer needs a `child-section` case, add it to `ConfigTransformer.php`. Read the current file state before editing — Phase 4 touched this file multiple times.

If cef-5-1 Q3 concluded the transformer is unchanged, do NOT touch it.

## Cross-Cutting Change Guidance

This task touches multiple layers: YAML configs, PHP loader, React picker, React field component, registry map, optionally the transformer. That's at least 4 and possibly 6 files. Make the changes in one coordinated commit; do not split across multiple iterations.

When searching for existing usages, use the `Grep` tool (or `rg` in Bash) — `grep` is aliased to `rp` in the user's zsh and will fail if invoked literally. For literal brace matches, use `-F`.

## Lessons Applied

- **`spec-category-assumption-verification`** — read the detail at `.claude/lessons/spec-category-assumption-verification.md` if the index summary is insufficient. Apply it to Part C: enumerate every picker surface cef-5-1 identified and verify exclusion at each. In your handoff, list each surface you verified.

## Validations

Before writing the handoff, the evaluator will run:

- `npm run type-check`
- `npm run lint`
- `npm run test --` (full vitest suite)
- `npm run build`
- `npm run lint-config-field-types`
- **Browser**: in the WordPress app (NEVER the dev harness — per CLAUDE.md)

Do not pre-run these yourself — the evaluator is responsible. But write code that will pass them.

## Boundaries

You do not run tests or validation checks. You do not write progress entries. You do not run git commands for staging or committing. You do not spawn subagents.

## Output

Return a handoff at `handoffs/generator-result.md` per `.claude/templates/handoff/generator-result.md`. Include:

1. **What was implemented** — the five parts (A–E if all five applied; otherwise note which were skipped and why, citing cef-5-1's Q3 for any skipped transformer work).
2. **Files changed** — list every file modified or created, with a one-line description of the change.
3. **Deviations** — "None" if you implemented cef-5-1's recommendations verbatim. If you departed from them, state the deviation, cite the reason from runtime findings, and flag for review.
4. **Lessons applied** — specifically, how `spec-category-assumption-verification` shaped Part C's cross-surface verification. List every picker surface you verified.
5. **Sweep table (optional; required when multi-surface verification was needed)** — one row per picker surface: surface location, verified-excluded (yes/no), evidence.

After completing implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction.
