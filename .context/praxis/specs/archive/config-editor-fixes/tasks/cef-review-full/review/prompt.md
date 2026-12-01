# Review: cef-review-full — Full-spec review

You are an opus-model reviewer conducting a cross-phase holistic review of the entire `config-editor-fixes` spec. You read all artifacts the spec produced across its six implementation phases, re-run validations, and produce a structured review report. The human-decision step that follows your report decides what happens next; you only recommend.

## Authoritative Methodology

The full review methodology lives in `.claude/templates/review/full-spec-review.md`. Read it in full at session start — it covers the complete context loading procedure, nine holistic analysis dimensions (end-to-end data flow, cross-phase consistency, completeness, component boundary analysis, previous review integration, spec fidelity, process observations, task design assessment, template evolution analysis), severity categories, and the three-section report structure (Code Findings / Lesson Recommendations / Template Catalogue Recommendations).

This file is not a substitute for that template. It is a **spec-specific adaptation** that names the focus areas, data flows, assumptions, and template-catalogue questions specific to `config-editor-fixes`. Apply the template's methodology with the adaptations below.

## Spec Context

- **Spec**: `config-editor-fixes` at `.claude/specs/config-editor-fixes/`
- **Created**: 2026-04-15
- **Six implementation phases plus spec-closure phase 999**:
  - **Phase 1**: Fix save crash on showcase.yaml (post_type as array)
  - **Phase 2**: Extend showcase.yaml fixture + remove dev harness
  - **Phase 3**: Round-trip audit (no-fix discipline, produces findings.md)
  - **Phase 4**: Fix drift (TBD scope, resolved into 5 tasks)
  - **Phase 5**: Inline nested-section editor UI (child-section.yaml field-type)
  - **Phase 6**: Two-tab field editor UX (Content/Options tabs)
- **22 tasks total** (per `meta.total_tasks` in `tasks/index.yaml`)
- **2 deviations recorded** (cef-4-5 serialisation-flag choice; cef-5-3 transformer scope expansion) — spec's Deviation Budget projected 3-5; actual is 2

## Spec-Specific Focus Areas

When applying the template's nine analysis dimensions, give extra weight to these spec-specific concerns.

### 1. End-to-end round-trip fidelity (highest priority)

The spec was fundamentally about the YAML → transformer → editor → transformer → YAML data-flow loop. Three specific data structures carried the load:

- **`post_type`** (post-object field type): array of strings on disk; the spec fixed array-of-strings round-trip via Phase 1 (post-object.yaml shape + ConfigTransformer load/save handlers). Trace: does the current code round-trip this correctly? `rg 'post_type' site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` and follow the flow.
- **`taxonomy`**: spec initially assumed the same crash as post_type; Assumption A1 was invalidated during planning. Verify the current code reflects the invalidated state (no taxonomy changes were needed).
- **`children.sections`**: preserves inline section objects via Phase 4's cef-4-1 fix and Phase 5's `child-section` + `_inline` marker mechanism. Trace: load a fixture with inline sections, confirm round-trip preserves handle / label / category / nested fields. The evaluator template's "Do Not Use Committed Shipped Fixtures as Round-Trip Test Beds" rule captured a past incident here — verify that discipline holds in the final state.

For each of the three, answer:
- Is the load path correct?
- Is the save path correct?
- Is the load/save symmetry preserved (if the editor adds `_id`, the save strips it; if the transformer wraps an inline object, the save unwraps it)?
- Does an actual fixture round-trip cleanly in the current code state?

### 2. Deviation budget analysis

The spec's Deviation Budget said:

> Expected deviations: 3-5 across 6 phases (~10-12 tasks)
> Reasoning: Phase 4 scope is unknown — surfaced findings may include patterns this plan didn't anticipate. Phase 5 has an open design question that may pivot mid-implementation. Phase 1 may need iteration if a second crash emerges after the first fix.

Actual: **2 deviations**, at cef-4-5 and cef-5-3.

Assess both deviations for permanent value:

- **cef-4-5 (serialisation flag)**: The generator chose `Yaml::DUMP_EMPTY_ARRAY_AS_SEQUENCE` over the alternative shapes (omit empty key, call-site guard). Is this still the right call in retrospect? Does the flag apply globally in a way that might affect future field types? Is there technical debt (e.g., "this flag was chosen for A, but it also affects B unexpectedly")?
- **cef-5-3 (transformer scope expansion)**: The generator expanded scope into `ConfigTransformer.php` (both load and save) despite a fence saying "RENDER/INTERACTION fix, not STORAGE/TRANSFORMER fix". The fence's predicate was wrong — without the transformer change, inline sections silently vanished. Is the `_inline` marker mechanism clean, or does it couple render-layer concerns (React reconciliation moving `_inline` to lostValues) into the PHP transformer? Is this a stable contract, or technical debt?

Verify both deviations are documented in spec-level history (`deviations` arrays in `tasks/index.yaml`) and in progress sessions. The `deviation_tracking.current_count` field should match the actual count.

Also assess the under-deviation rate: 2 vs the spec's 3-5 projection. Is this because the plan was good, or because the work was more constrained than projected, or because some deviations went unrecorded? The most useful comparison is against the process-reflection files — any "I had to change approach here" notes that were not formalised as deviations?

### 3. Assumption Validation Log completeness

`spec.md` has an Assumption Validation Log with six rows (A1–A6). Each has columns Initial Status, Current Status, Validated When, Validation Method, Outcome.

Verify every row has a final Current Status of Confirmed / Invalidated / Refined — never Pending or ambiguous. Current state per the file:

- A1 (taxonomy crashes same as post_type): Invalidated 2026-04-15
- A2 (Phase 4 scope moderate): Validated 2026-04-16
- A3 (existing section editor reusable): Refined 2026-04-15
- A4 (tab/tabs/sections are only types without common options): Confirmed
- A5 (children.sections should preserve inline objects): Confirmed
- A6 (post_type should be single string): Invalidated 2026-04-15

For each, confirm:

1. The log entry accurately reflects what the work actually validated or invalidated.
2. The Outcome text matches the evidence in progress sessions and task handoffs.
3. No assumption was validated silently without the log being updated.

If any row is stale, out-of-sync, or missing an outcome, this is a Medium finding per the phase-review template (assumption log must match reality).

### 4. Spec fidelity — four acceptance criteria

The spec's Acceptance Criteria are four claims. Each must be verified in the final code state, not just asserted from phase reports:

1. **"Showcase.yaml round-trips through the config editor without crashes and without structural data loss; cosmetic differences (quote style, whitespace) acceptable."** — Run the scenario mentally: load, save, diff. Use the most recent browser test evidence from cef-4-5 / cef-5-2 / cef-5-3 / cef-6-2 evaluators. If the evidence spans multiple phases with different final states, take the post-cef-6-2 state as canonical.
2. **"content-22.yaml round-trips through the config editor preserving `multiple` and the full inline `sections` tree (label, handle, category, nested fields)."** — The cef-5-3 evaluator handoff has the most direct evidence. Verify it still holds after Phase 6's changes.
3. **"Field editor for any common-options field type shows a Content tab and an Options tab; field editor for `tab`, `tabs`, `sections` shows a single view."** — Covered by cef-6-2's browser scenarios A/B/C/D/E. Both halves (positive and negative) must have evidence.
4. **"The 'common options' list is defined in a single source of truth, co-located with the field registry."** — cef-6-1's `COMMON_OPTION_HANDLES` constant in `FieldRenderer.tsx`. Verify the constant is exported, contains the five handles verified against `text.yaml`, and is imported by only cef-6-2's partition site (no duplicated copies).

If any criterion has gaps, this is a High finding at minimum. A criterion that was planned but silently dropped is Critical.

### 5. Transformer contract preservation

The spec's Architecture Overview reads:

> **ConfigTransformer contract becomes honest about array-shaped keys.** `post_type`, `taxonomy`, and `children.sections` are arrays in YAML — they must be arrays in editor state too. No scalar coercion via `setStringOpt`.

Verify:

- No `setStringOpt` call on `post_type`, `taxonomy`, or `children.sections` remains in the current ConfigTransformer. Grep to confirm.
- Phase 4's fixes (cef-4-1 through cef-4-5) collectively preserved this intent. The five-task sweep should produce a coherent transformer, not a patchwork.
- Phase 5's cef-5-3 additions (inline section wrapping + `_inline` marker) are coherent with the read-permissive / write-prescriptive asymmetry documented in the spec. The `_inline` marker is a render-layer concern encoded into the storage shape — assess whether this is a clean boundary or a cross-layer leak.

### 6. Phase 5 → Phase 6 coherence

cef-5-3's scope expansion introduced a specific mechanism: inline child sections round-trip via a `values._inline = true` marker that React reconciliation moves to `lostValues`; `ChildrenField.tsx` reads `s.lostValues._inline === true` to decide which IDs are inline vs handle-referenced.

Phase 6 added a render-layer partition (Content/Options tabs) that should NOT interact with this mechanism:

- The partition happens at the section-fields iteration level (the fields a user edits when editing a field-type YAML like text.yaml).
- The `_inline` detection happens at the child-section-in-children-field level — a different code path, one layer deeper.

Verify this by tracing:
1. Read `src/components/ComponentBody.tsx` (or wherever the partition landed in cef-6-2 — check cef-6-2's generator handoff for the actual site).
2. Confirm the partition logic does not import or touch `ChildrenField.tsx`, `ComponentList.tsx`, or `ComponentCard.tsx`.
3. Confirm a children-field-type editor still exercises the partition (children.yaml declares common options) without breaking the `_inline` detection in nested sections.

This is the single largest cross-phase integration risk worth specific focus. If cef-6-2 accidentally edited `ChildrenField.tsx` in a way that broke `_inline` detection, showcase.yaml's round-trip (via `meta_tag` inline section) will fail. Cross-check with the most recent showcase round-trip evidence.

### 7. Dev harness removal — stale reference sweep

Phase 2's cef-2-2 removed `src/dev/` directory, `dev.html`, `dev:harness` npm script, and `lint-config-dev` command. The spec's post-Phase-2 discipline is that the dev harness is obsolete and not a valid test-bed.

Grep the current tree for any lingering references that assume the harness still exists:

- `rg 'dev:harness|dev\.html|src/dev/|lint-config-dev'` in `.claude/` — old task prompts, skill files, or agent files that reference the harness. A few matches in archived specs are OK; references in the live spec, active task folders, templates, skills, agents, or CLAUDE.md are findings.
- `rg 'dev:harness|dev\.html'` in root directory (README.md, package.json, CLAUDE.md).
- `src/dev/configs/showcase.yaml` is a real live file today (used by Phase 2/3 for the audit fixture). Confirm it is not a dev harness artefact that survived removal — it is the canonical showcase fixture. If the spec/plan or task prompts mention "the dev harness's showcase" as a test-bed assumption, that is a stale reference.

CLAUDE.md's memory has explicit notes stating `src/dev/configs/` is obsolete and the dev harness is not to be used for testing. Verify those memory notes remain accurate post-cef-2-2 removal. They should point at `site/web/app/plugins/.../configs/field-types/` as the authoritative source instead.

### 8. Lesson prescription cross-phase aggregation

Nine distinct lessons were prescribed across the 22 tasks:

- **refactors-replace** (cef-1-1, cef-2-2)
- **reconciliation-awareness** (cef-1-2, cef-1-review, cef-4-1, cef-4-2, cef-4-3, cef-4-4)
- **out-of-scope-validation** (cef-2-2, cef-3-1, cef-5-1)
- **fix-all-errors** (cef-4-1, cef-4-4, cef-4-5)
- **spec-category-assumption-verification** (cef-5-1, cef-5-2, cef-5-review)
- **schema-generation-invariant** (cef-5-review)
- **mutation-context-wiring** (cef-5-review)
- **portal-container-radix** (cef-6-2)
- **premature-abstraction** (cef-6-2)

Per the full-spec review template's lesson-alignment dimension, cross-phase aggregate:

- **Under-prescription signals**: were there phases or tasks where a lesson would have applied but wasn't prescribed? E.g., `premature-abstraction` only appears on cef-6-2 — but cef-6-1 also forbids a separate utility file; should it have been prescribed there too?
- **Over-prescription signals**: were there lessons prescribed that didn't actually influence the work (reported as "applied as no-op" with no concrete verification)? A lesson uniformly reported as no-op across its prescriptions is over-prescribed.
- **Emergent lessons**: patterns that recurred across 3+ tasks without a corresponding lesson? Candidates surfaced during phase reviews include "Implicit grouping beats explicit layout-type fencing" (Phase 6 candidate) and "Spike deliverables as design inputs, not suggestions" (Phase 5 candidate).
- **Lesson detail-file quality**: for each lesson cited, is the detail file still accurate, and does its origin story cover cases observed during this spec?

### 9. Template catalogue usage across the spec

Templates used in this spec (from task manifests):

- `generator/general.md` — most common, used for YAML edits, PHP transformer changes, findings documents
- `generator/refactor.md` — cef-2-2 (dev harness removal)
- `generator/add-field-type-yaml.md` — cef-4-3, cef-5-2 (hidden.yaml, child-section.yaml)
- `generator/react-component.md` — cef-5-3, cef-6-2 (render-layer work)
- `generator/skill-implementation.md` — cef-5-1 (spike deliverable — markdown notes)
- `evaluator/prompt.md` — default across all standard tasks
- `documentation/standard.md`, `documentation/deviation.md` — per-task as appropriate
- `review/phase-review.md` — six phase reviews
- `review/full-spec-review.md` — this task
- `review/human-decision.md`, `review/review-fix.md` — review pipeline steps

Per the full-spec review template's template-evolution-analysis dimension:

- **Customisation patterns**: aggregate the `customisations` arrays from all manifests (read `tasks/{id}/manifest.yaml` for every task). Any customisation that appeared in 3+ tasks is a candidate for template formalisation.
- **Phase 5 pre-identified finding**: `generator/add-field-type-yaml.md`'s default rule ("all YAMLs in configs/field-types/ appear in the picker; there is no filter") was invalidated by cef-5-2. Verify whether this was captured in cef-5-review's template catalogue gate and whether any template update landed. If not, surface it as a Template Catalogue Recommendation here.
- **Well-evolved templates**: identify templates where customisations were task-specific rather than repeated (indicating the template is general enough).
- **Systematic misselections**: any task where the manifest's template choice mismatched the actual work shape? (e.g., chose `general.md` but the task was primarily a React component refactor that would have benefited from `react-component.md`.)

### 10. Showcase as informal regression canary

The spec's Architecture Overview says:

> **Showcase.yaml as informal regression canary.** No automated round-trip test harness in this spec. The practice is: save showcase, expect identical shape. Manual but cheap.

Verify the canary is currently in a usable state:

- `src/dev/configs/showcase.yaml` exists and is well-formed YAML.
- A snapshot of showcase's current shape was not accidentally polluted during an audit or browser test (per the Phase 5 `content-22.yaml` incident captured in the evaluator template's fixture-isolation rule). `git log --follow src/dev/configs/showcase.yaml` reveals the history — any unexplained mutations between Phase 3 and Phase 6 are worth noting.
- The canary discipline is discoverable by future maintainers: is the practice documented somewhere other than just the spec? (CLAUDE.md, a README, or as part of an evaluator template?)

If the canary's current state is drifted from its Phase 3-defined baseline in a way that doesn't match post-Phase-4 expected fixes, that is evidence of accumulated unrecorded drift and a High finding.

## Standard Analysis Dimensions

Apply every dimension from `templates/review/full-spec-review.md` — security, type safety, logic correctness, pattern consistency, performance, test coverage. For `config-editor-fixes`, the most load-bearing dimensions at the full-spec level are:

- **Pattern consistency across phases** — transformer handlers (array-shape vs scalar), field-type YAML shapes (structural patterns for children vs regular fields), React component conventions (FIELD_COMPONENTS registry, no barrels).
- **Logic correctness end-to-end** — round-trip invariants hold for every field type, not just those the spec focused on. Any regression in a field type outside the spec's scope is a Critical finding because the transformer is shared.
- **Test coverage** — the 323 PHP tests (cef-5-3 final count) and the unit/integration tests for React render-layer partition. Do any gaps exist for the `_inline` detection path or the Content/Options partition?

## Validation Steps

Re-run the validations most load-bearing for the final code state:

- `npm run type-check`
- `npm run lint`
- `npm run test --`
- `npm run build`
- `make test` (PHP tests)
- `npm run lint:config` and `npm run lint:config:field-types`

Do NOT run the full browser scenario suite — that would duplicate individual evaluator work. Instead, cross-reference the most recent browser evidence from cef-6-2 (for the Content/Options tabs) and cef-5-3 (for the `_inline` detection) with the current code state via focused reads.

## Report Structure

Follow `templates/review/full-spec-review.md` §Output section exactly — the three-section report (Code Findings / Lesson Recommendations / Template Catalogue Recommendations) followed by final Recommendation. Write the report to `.claude/specs/config-editor-fixes/reviews/full-spec-review.md`.

In the final Recommendation section, explicitly state whether the spec is ready to transition to `completed.yaml`. This is load-bearing for `cef-final` — if your recommendation is REQUEST_CHANGES or BLOCK, `cef-final` will be blocked by the dependency chain.

## Process Reflection

After writing the review report, write a brief process reflection to `.claude/specs/config-editor-fixes/tasks/cef-review-full/handoffs/process-reflection-review.md` using the format defined in `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction, not what you reviewed.
