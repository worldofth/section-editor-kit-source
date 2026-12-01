# Human Decision: Phase 3 Review

Decision timestamp: 2026-04-09T00:00:00Z
Decided by: human (user `tomh`)
Review report: `.claude/specs/config-editor/reviews/phase-3-review.md`

---

## IMPORTANT — Cross-cutting UX constraint (read this first)

Several Phase 3 review findings (M2, M4, M5) propose modelling config values
as **comma-separated text strings typed by the user**. The human has explicitly
rejected this pattern as a UX choice. Any review-fix that implements a
"comma-separated text field the user types `foo, bar, baz` into" is
**not acceptable**.

The underlying data model may still be a comma-separated string under the hood,
but the **input control must not require the user to hand-author the delimiter
syntax**. Acceptable alternatives:

- A multi-select-style widget (pick from a list of known values) that produces
  the comma-separated string (or array) internally.
- A repeater-of-strings (one value per entry) that the transformer can collapse
  into an array or delimited string.
- Any other structured control that captures the list without the user typing
  commas.

Apply this constraint to **every** finding below that proposes a list-valued
field, not just the ones explicitly called out. If review-fix encounters a
design choice where a comma-separated text input seems like the easy path,
choose one of the structured alternatives above instead.

---

## Section 1: Code Findings — REQUEST_CHANGES (scoped)

Fix the findings listed below. Findings not listed are out of scope for this
review-fix pass.

### High

- **H1 — Fix.** Add unit-test coverage for the Phase 3 infrastructure fix.
  At minimum:
  1. A `getFieldValue` test covering the repeater-entry branch — reading a
     nested field value at path `['repeaterHandle', 0, 'subField']` when the
     repeater value is an array of plain objects (not `Section`s).
  2. A `notifySubscribers` test that verifies callbacks registered at a given
     path fire with the given value, and that `notifySubscribers` does not
     mutate state / does not create a history entry.
  3. A `useNotifySubscribers` test (or an integration test in
     `useFieldVisibility.test.tsx` or a new repeater-showWhen test) that
     asserts a `showWhen` field inside a repeater entry becomes visible when
     the sibling `type` field in the same entry changes.

  These belong in `src/contexts/EditorStateContext.test.tsx` and
  `src/hooks/__tests__/useFieldVisibility.test.tsx` (or an adjacent new file),
  matching the conventions already used in those files.

- **H2 — Fix.** Replace the fragile
  `current = element?.values !== undefined ? element.values : element`
  discriminator in `src/contexts/EditorStateContext.tsx` (≈line 274-284) with
  something more robust. Acceptable approaches (pick one):
  1. Add a runtime invariant check (e.g. `'id' in element && 'handle' in element`
     for Section detection, or assert `values` is present when the config
     indicates we're walking a Section array).
  2. Thread a context flag through `getFieldValue` indicating whether the
     current segment is walking a repeater subpath, so the branch can be
     chosen explicitly rather than by structural coincidence.
  3. Use the config-time knowledge at the call site to decide the
     Section-vs-repeater-entry interpretation explicitly.

  Whichever approach is chosen, add an **explanatory comment block** above the
  discriminator explaining the Section vs repeater-entry distinction, why the
  previous heuristic was fragile, and what invariant the new check relies on.
  The goal is that a future maintainer reading the code understands the
  invariant without having to reconstruct it from the review report.

### Medium

- **M1 — Fix.** Move the `notifySubscribers` call in
  `src/components/fields/RepeaterField.tsx` `handleFieldChange` (≈lines
  181-202) **outside** the `setEntries((prev) => { ... })` updater so it
  matches the pattern in `EditorStateContext.tsx` `updateField` where
  subscribers fire **outside** the `setValuesInternal` updater. This removes
  the StrictMode double-fire risk and the pattern inconsistency.

  If the index needed by `notifySubscribers` is only known from `prev` inside
  the updater, capture it via a ref or compute it outside the updater (e.g.
  derive it from the current entries/props before calling `setEntries`), then
  call `notifySubscribers` after `setEntries` returns. Do **not** wrap the
  call in `setTimeout`/`queueMicrotask` unless strictly necessary.

- **M2 — Fix (constrained).** `configs/meta/section.yaml` currently models
  `children.sections` as a single `text` field (`childrenSections`, lines
  ≈763-768). The schema defines `children.sections` as `SectionConfig[]`.

  Replace the text input with a structured control. **Do not** use a
  comma-separated-text field that the user types handles into. Acceptable
  options:
  1. A multi-select-style field that lets the user pick from a list of
     known section handles (producing the collection structurally).
  2. A repeater-of-strings (each entry is one section handle).

  Either is fine. The comma-separated-text form the review report calls
  "an acceptable Phase 3 compromise" is **not** acceptable here. Use the
  cross-cutting constraint at the top of this document.

  If neither multi-select nor repeater-of-strings is feasible within the
  existing meta-config vocabulary (e.g. no multi-select field type exists
  today), flag the gap in the fix report rather than silently regressing to
  a text input.

- **M3 — Fix.** Add a description to the `selectSearchable` field in
  `configs/meta/section.yaml` (≈line 328-333):

  > `"Only meaningful for display=transfer or combobox."`

  No other behaviour change — the `showWhen` gating on `type=select` remains as
  it is (multi-condition `showWhen` is out of scope per the task-creation
  rationale).

- **M4 — SKIP. Explicitly rejected.** The review finding proposes modelling
  `postObjectPostType` as `string[]` (repeater or list) because the JSON
  schema declares it as `string | string[]`. The human has rejected this
  fix. **Rationale to preserve in any follow-up documentation**:

  > The config-editor uses one YAML file per post type, where the filename
  > denotes the post type. In that layout, a field's `post_type` is always
  > exactly one post type — the file it lives in. Modelling it as `string[]`
  > misunderstands the file-layout contract. The JSON schema type
  > `string | string[]` is broader than the editor's actual constraint;
  > within the editor, `post_type` collapses to a single string dictated by
  > the file it belongs to.

  **Action for review-fix**: do **not** change the field type. Instead, add
  a short comment in the YAML (or in the field description) noting that
  `post_type` is intentionally a single string because of the per-file post
  type layout, and that the JSON schema's `string[]` alternative is not
  supported by the editor. This preserves the decision so the finding is
  not re-raised.

- **M5 — Fix (constrained).** The `linkTypes` repeater currently wraps each
  entry in a `{typeValue: string}` object (`configs/meta/section.yaml`
  ≈lines 819-829). The schema defines `LinkFieldOptions.types` as `string[]`.

  Fix by producing a cleaner edge shape. **Same constraint as M2**: do
  **not** switch to a comma-separated text input. Acceptable alternatives:
  1. A multi-select-style field of known link types (producing the array
     structurally).
  2. A single-column repeater where each entry value is a bare string (if
     the meta-config vocabulary supports it) — still acceptable even though
     it's closer to the current shape, provided it eliminates the awkward
     `typeValue` wrapper.

  Whatever is chosen must produce a shape closer to the schema's `string[]`
  than the current `[{typeValue: "..."}, ...]` form, **without** asking the
  user to type comma-separated text.

- **M6 — Fix.** The adornment config is currently flattened into four
  top-level scalar fields (`adornmentPreIcon`, `adornmentPreText`,
  `adornmentPostIcon`, `adornmentPostText`) in
  `configs/meta/section.yaml` (≈lines 158-173). Group them visually so the
  pre/post structure is obvious in the form layout. Acceptable options:
  1. Use a `tabs` field with `pre` and `post` tabs, each containing `icon`
     and `text` inputs.
  2. Use a nested-object grouping (if the meta-config vocabulary supports
     one) that visually clusters the four fields under labelled `Pre` and
     `Post` headings.

  Pick whichever best matches existing meta-config conventions. The JSON
  shape at the edge (flat vs nested) is handled by Phase 5's transformer;
  the fix is about visual grouping in the editor UI.

### Low

- **L1 — Fix.** Remove the stray blank line added to
  `src/components/fields/FieldRenderer.test.tsx` (≈lines 7-8 of the diff).
  One-character cosmetic cleanup.

- **L4 — Fix (comment only).** Add a note to the `notifySubscribers` JSDoc
  in `src/contexts/EditorStateContext.tsx` (≈lines 254-268) documenting
  that subscribers must be **idempotent** under React StrictMode, because
  updaters can be double-invoked in development. Also note that the
  RepeaterField call site (once M1 moves it outside the updater) still
  benefits from idempotency as a defensive property. No code change — just
  the JSDoc update.

### Out of scope for review-fix (explicitly skipped)

- **L2** (documentation handoff cites "28 field types" / "32+ field types"
  instead of 38). **Skip.** The documentation handoffs are historical
  artefacts; the YAML itself is correct. Not worth touching.
- **L3** (`renderEditPage` vs `renderEditorPage` naming inconsistency in
  the review/task prompts). **Skip.** Naming-in-prompt cleanup is not worth
  churning over.

---

## Section 2: Lesson Recommendations — SKIP ALL

The human has chosen to **skip all lesson recommendations** from the Phase 3
review report. Do **not** modify the lessons index or write any new lesson
detail files as part of this review-fix pass. Specifically:

- **Do NOT** expand or rewrite the `config-enablement` lesson to cover build
  artefact staleness.
- **Do NOT** create a new `build-before-browser` lesson.
- **Do NOT** create a new `subscription-granularity-mismatch` lesson.

Leave `.claude/lessons/index.yaml` and all lesson detail files untouched by
this step.

Note: this does **not** preclude the Decision-3 template catalogue update for
the build-step mandate (Recommendation 1) — that is a template edit, not a
lesson edit, and it is separately approved below.

---

## Section 3: Template Catalogue Recommendations — APPROVE ALL

All four template catalogue recommendations from the Phase 3 review report
are approved as written. Apply them as part of this review-fix pass.

- **T1 — Approve.** Update `.claude/templates/generator/general.md` to add a
  mandatory "Build step before browser validation" instruction:

  > *If your task modifies files under `src/` and includes `browser` in its
  > validations array, run `npm run build` after the source changes and
  > before declaring the step complete. The WordPress plugin serves compiled
  > assets from `dist/assets/` — stale dist is indistinguishable from broken
  > source in browser tests. See `commands.json` for the build command.*

  Place it in whatever section of the template is most appropriate for
  pre-validation guardrails. The goal is that a generator reading the
  template cannot miss this step for src-modifying browser-validated tasks.

- **T2 — Approve.** Update `.claude/templates/evaluator/prompt.md` (or add a
  referenced `templates/evaluator/browser-patterns.md` if the prompt file is
  getting too dense) with:

  1. **React combobox interaction pattern**:

     > *React combobox/select widgets (Radix, shadcn, custom) do not respond
     > to `agent-browser select @ref value`. Use the pattern:
     > `click @comboboxRef` → `snapshot -i` → `click @optionRef`. This
     > applies to the Type select, display-mode selects, and any Radix-based
     > dropdown in the editor.*

  2. **Known WP admin slugs for this plugin**:

     > *Known WP admin slugs: `wce-config` (Sections),
     > `wce-config-content-types` (Content Types), `wce-config-edit`
     > (edit page). Prefer direct `admin.php?page=<slug>` navigation over
     > clicking menu items — submenu clicks are unreliable via agent-browser.*

- **T3 — Approve.** Update `.claude/templates/generator/general.md` (context-
  loading section) with a schema-extraction hint for schema-heavy tasks:

  > *For large reference files (`component.schema.json` is ~4100 lines), use
  > `jq` or a Bash+Python snippet to extract only the definitions you need.
  > The Read tool has a 10k-token limit that large schemas exceed.*

- **T4 — Approve.** Add an `iteration` field to handoff index entries
  (`tasks/*/handoffs/index.yaml` format, and the corresponding template /
  schema if any) so iteration pairing (generator-1 ↔ evaluator-1,
  generator-2 ↔ evaluator-2, ...) is explicit rather than inferred from
  filename ordering. Update `.claude/templates/base/standard-pipeline.yaml`
  and/or the handoff-index template so new task folders inherit the field.
  Existing historical handoff indexes do **not** need to be backfilled as
  part of this pass.

---

## Next step

Proceed to the `review-fix` step with this approval. The review-fix agent
must:

1. **Re-read the "IMPORTANT — Cross-cutting UX constraint" block at the top
   of this document before attempting any of the M2 / M5 fixes.** Any
   solution that results in a user typing comma-separated text is a
   failure of this instruction and must be reworked.
2. Apply the code fixes listed in Section 1 (H1, H2, M1, M2, M3, M5, M6,
   L1, L4). Do **not** touch M4 — add the single-post-type rationale
   comment per the M4 entry above and leave the field shape alone.
3. **Do not** modify the lessons index or create new lesson detail files
   (Section 2 is fully skipped).
4. Apply the four template catalogue updates (T1, T2, T3, T4) in Section 3.
5. Re-run validations per `.claude/config/commands.json`:
   - `npm run type-check`
   - `npm run lint` (or equivalent)
   - `npm run test --` for the affected test files
   - `npm run build` before any browser re-validation (per the new T1
     guidance — eat our own dogfood)
6. Write `review-fix-result-1.md` in
   `.claude/specs/config-editor/tasks/ce-3-review/handoffs/` documenting
   every file changed, which finding each change addresses, and the
   validation results. Include an explicit statement confirming that M4
   was intentionally skipped with the single-post-type rationale, and that
   no M2 / M5 fixes introduced a user-typed comma-separated input.
7. Commit the review report
   (`.claude/specs/config-editor/reviews/phase-3-review.md`) as part of
   the review-fix commit per the Post-Review Checklist in MEMORY.md.
