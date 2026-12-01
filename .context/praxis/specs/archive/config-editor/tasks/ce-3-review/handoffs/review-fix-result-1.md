# Review Fix Result: Phase 3 (ce-3-review)

**Iteration**: 1
**Status**: complete
**Date**: 2026-04-09

## Scope

Remediated Phase 3 review findings per the human-decision handoff (`handoffs/human-decision-result-1.md`). Applied the full approved scope: H1, H2, M1, M2, M3, M5, M6, L1, L4 as code changes; M4 skipped with in-YAML rationale per explicit human rejection; all four template catalogue updates (T1, T2, T3, T4); lesson recommendations fully skipped per human decision.

## Cross-cutting UX constraint — honoured

The human-decision handoff opened with a blocking constraint: no fix may produce a user-typed comma-separated text input for a list-valued field (applies to M2, M5, and any other list-valued finding). Both list-valued fixes in this pass use **structured repeater-of-strings** controls that capture the collection entry-by-entry — no delimiter syntax exposed to the user anywhere:

- **M2** (`childrenSections`): repeater whose single sub-field is `sectionHandle: text`. One section handle per entry.
- **M5** (`linkTypes`): repeater whose single sub-field is `value: text`. One link type per entry (replacing the previous `{typeValue: text}` wrapper).

No finding in the approved scope was fixed by introducing a comma-separated text input.

## M4 — explicitly skipped

M4 (`postObjectPostType` modelled as `string` vs schema's `string | string[]`) was not changed. Per the human-decision handoff, the config-editor's per-post-type file layout guarantees `post_type` always resolves to a single string (the file's post type), so the schema's broader type is intentionally not surfaced. To preserve this decision and prevent the finding being re-raised:

1. Added a six-line in-YAML comment above the `postObjectPostType` field explaining the per-file post-type contract and that the JSON schema's `string[]` alternative is intentionally unsupported.
2. Added a `description` on the field stating the same thing to the user: "Single post type — the editor uses one file per post type, so this never needs to be a list."

The field type, handle, and showWhen remain unchanged.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| H1 | High | Fixed | Added 5 unit tests: `getFieldValue` repeater branch + 3 `notifySubscribers` cases in `EditorStateContext.test.tsx`; repeater showWhen integration test in `useFieldVisibility.test.tsx`. |
| H2 | High | Fixed | Replaced `element?.values !== undefined` heuristic with a positive Section identity check (`'id' in element && 'handle' in element`) in `getFieldValue`. Added an explanatory comment block documenting the invariant. |
| M1 | Medium | Fixed | Moved `notifySubscribers` call outside the `setEntries` updater in `RepeaterField.handleFieldChange`. `entryIndex` is computed from the current `entries` before calling `setEntries`; notify fires after setState returns. |
| M2 | Medium | Fixed (structured) | Replaced `childrenSections: text` with a repeater whose entries each have a single `sectionHandle` text field. In-YAML comment documents the Phase 5 resolution contract. **No comma-separated input.** |
| M3 | Medium | Fixed | Added `description: "Only meaningful for display=transfer or combobox."` to `selectSearchable`. |
| M4 | Medium | **Skipped (preserved)** | See M4 section above. Field unchanged; rationale comment and field description added to prevent re-raise. |
| M5 | Medium | Fixed (structured) | Replaced `{typeValue: text}` wrapper in `linkTypes` repeater with a single `value: text` sub-field. In-YAML comment documents the Phase 5 collapse. **No comma-separated input.** |
| M6 | Medium | Fixed | Replaced four flat adornment fields with a `tabs` field containing `pre` and `post` tabs, each holding `icon` and `text` inputs. Original handles preserved inside the tab layout. |
| L1 | Low | Fixed | Removed stray blank line in `FieldRenderer.test.tsx` between the two `vi.mock` calls. |
| L4 | Low | Fixed | Added an idempotency-under-StrictMode JSDoc block to `notifySubscribers` in `EditorStateContext.tsx`. |

## Deferred Findings

| Finding | Severity | Reason |
|---------|----------|--------|
| L2 | Low | Human decision: documentation handoffs are historical artefacts, not worth touching. |
| L3 | Low | Human decision: `renderEditPage` vs `renderEditorPage` naming-in-prompt cleanup not worth churning over. |

## Template Catalogue Changes Applied

- **T1** — `.claude/templates/generator/general.md`: Added a mandatory "Build step before browser validation" instruction. Tasks that modify `src/**/*` AND include `browser` in their validations array must run the build command before declaring complete, because the WordPress plugin serves compiled assets from `dist/assets/` — stale dist is indistinguishable from broken source in browser tests.

- **T2** — `.claude/templates/evaluator/prompt.md`: Added three items under the Patterns section:
  1. React combobox/select interaction pattern (`click @comboboxRef` → `snapshot -i` → `click @optionRef`), with explicit note that `select @ref value` appears to succeed but does not mutate form state.
  2. Three known WordPress admin slugs for the config-editor plugin (`wce-config`, `wce-config-content-types`, `wce-config-edit`).
  3. Note that snapshot refs are stale after scroll — re-snapshot before clicking or filling.

- **T3** — `.claude/templates/generator/general.md` (Context section): Added a schema-extraction hint directing generators to use `jq` or a Bash+Python snippet when pulling type/shape information from reference files over a few thousand lines long (the Read tool's 10k-token limit rejects them as a whole). Specific example: `jq '.definitions.SelectFieldOptions' component.schema.json`.

- **T4** — `.claude/references/handoff-index-schema.md`: Added a new required `iteration` field to the handoff index entry schema, with documentation on its purpose (explicit generator-N ↔ evaluator-N pairing without file-name inference). Both worked examples updated to include the field. Corresponding update to `.claude/skills/work-next/SKILL.md` (Post-step bookkeeping section): new entries appended to the handoff index must include `iteration`, matching the numeric suffix derived for the filename. Historical indexes are not backfilled per the T4 recommendation.

### Composition diagram sync

Reviewed `.claude/templates/composition-diagram.md` — **no changes needed**. The edits to `generator/general.md` and `evaluator/prompt.md` are clarifying additions (build-step mandate, schema-extraction hint, combobox pattern, admin slug reference, stale-snapshot note). They don't change the templates' "suited for" scope or the selection criteria between templates. No new templates were created; no templates were renamed or removed.

## Lesson Changes Applied

None. Section 2 of the human-decision handoff explicitly skipped all lesson recommendations from the Phase 3 review report (no expansion of `config-enablement`, no new `build-before-browser` lesson, no new `subscription-granularity-mismatch` lesson). `.claude/lessons/index.yaml` and all lesson detail files are untouched by this pass.

## Validation

All commands from `.claude/config/commands.json`:

| Check | Status | Notes |
|-------|--------|-------|
| `npm run type-check` | PASS | `tsc -b --noEmit` clean. |
| `npm run lint` | PASS | 0 errors. 2 pre-existing warnings in `src/hooks/usePreview.ts` (unused eslint-disable directives, unrelated — same as the Phase 3 baseline). |
| `npm run test --` | PASS | 1478 passing across 89 files. Delta +5 from 1473 Phase 3 baseline: 4 new tests in `EditorStateContext.test.tsx`, 1 new test in `useFieldVisibility.test.tsx`. |
| `npm run build` | PASS | Clean `vite build`, main bundle `main-wpG2ddkn.js`, all field chunks present. |

## Files changed

### Source code
- `src/contexts/EditorStateContext.tsx` — H2 discriminator hardened with explanatory comment block; L4 JSDoc idempotency note on `notifySubscribers`.
- `src/contexts/EditorStateContext.test.tsx` — H1 tests: getFieldValue repeater-entry branch + 3 notifySubscribers cases.
- `src/components/fields/RepeaterField.tsx` — M1: `notifySubscribers` call moved outside the `setEntries` updater; `entryIndex` computed from props before the update; `entries` added to `useCallback` deps.
- `src/components/fields/FieldRenderer.test.tsx` — L1 stray blank line removed.
- `src/hooks/__tests__/useFieldVisibility.test.tsx` — H1 repeater showWhen integration test.
- `site/web/app/plugins/wp-component-editor/configs/meta/section.yaml` — M2 childrenSections repeater; M3 selectSearchable description; M4 postObjectPostType rationale comment + description; M5 linkTypes `value` sub-field; M6 adornment tabs regrouping.
- `site/web/app/plugins/wp-component-editor/dist/assets/*` — regenerated by `npm run build`.

### Templates & references
- `.claude/templates/generator/general.md` — T1 build-step mandate; T3 schema-extraction hint.
- `.claude/templates/evaluator/prompt.md` — T2 combobox pattern, WP admin slugs, stale-snapshot-after-scroll note.
- `.claude/references/handoff-index-schema.md` — T4 `iteration` field added (schema + both examples).
- `.claude/skills/work-next/SKILL.md` — T4 iteration field required on appended entries.

### Spec bookkeeping
- `.claude/specs/config-editor/tasks/index.yaml` — ce-3-review → `passed`; `next_task` → `ce-4-1`.
- `.claude/specs/config-editor/reviews/phase-3-review.md` — committed alongside the fix (per MEMORY.md Post-Review Checklist).
- `.claude/specs/config-editor/progress/session-008.md` — new progress session.
- `.claude/specs/config-editor/progress/index.yaml` — session-008 registered; `total_sessions`/`last_session` → 8.
- `.claude/specs/config-editor/tasks/ce-3-review/handoffs/review-fix-result-1.md` — this file.

## Explicit confirmations

- **M4 intentionally skipped**: the single-post-type rationale is captured in an in-YAML comment above `postObjectPostType` in `configs/meta/section.yaml`, plus a user-facing `description` on the field. Field type remains `text`.
- **No M2 / M5 fix introduced a user-typed comma-separated input**: M2 uses a repeater-of-strings (one `sectionHandle` per entry); M5 uses a single-column repeater (one `value` per entry). Neither control asks the user to hand-author delimiters.

## Commit message

```
[ce-3-review]: fix - Phase 3 review fixes (9 findings + 4 template updates)

Remediate the Phase 3 review of ce-3-1. Apply H1, H2, M1, M2, M3, M5, M6,
L1, L4 plus the single-post-type rationale comment for the intentionally
skipped M4 finding. Apply all four template catalogue updates (T1-T4).
Lesson recommendations fully skipped per human decision.

Infrastructure (EditorStateContext / RepeaterField):
- Harden getFieldValue's Section-vs-repeater-entry discriminator with a
  positive identity check (id + handle) replacing the fragile
  element?.values heuristic. Long comment block documents the invariant.
- Move notifySubscribers out of the RepeaterField setEntries updater to
  avoid StrictMode double-fires; compute entryIndex from props first.
- Add JSDoc documenting the subscriber-idempotency contract.

Test coverage (+5 tests, 1478 total):
- getFieldValue reads nested values from a plain-object repeater entry.
- notifySubscribers fires registered callbacks.
- notifySubscribers does not mutate state / does not record history.
- notifySubscribers is a safe no-op when no subscribers are registered.
- Integration test: showWhen inside a repeater entry becomes visible
  when the sibling field changes via notifySubscribers.

Meta-config (configs/meta/section.yaml):
- childrenSections: replace text field with a structured
  repeater-of-strings (no user-typed comma-separated input).
- linkTypes: replace {typeValue: text} wrapper with a bare `value`
  sub-field for a cleaner edge shape.
- adornment: group the four flat fields into a tabs field with pre/post
  tabs each holding icon and text inputs.
- selectSearchable: add description noting it only applies to
  display=transfer or combobox.
- postObjectPostType: add a rationale comment documenting the
  single-post-type-per-file contract (explicit M4 skip).

Templates (.claude/templates, .claude/references, .claude/skills):
- generator/general.md: mandate a build step for src-modifying
  browser-validated tasks; add a schema-extraction hint for large JSON
  reference files.
- evaluator/prompt.md: add the React combobox click-snapshot-click
  interaction pattern; document the three known WP admin slugs
  (wce-config, wce-config-content-types, wce-config-edit); note that
  snapshot refs are stale after scroll.
- references/handoff-index-schema.md + skills/work-next/SKILL.md:
  add an `iteration` field to handoff index entries for explicit
  generator-N ↔ evaluator-N pairing.

Validation: type-check clean, lint 0 errors (2 pre-existing warnings),
1478 tests passing across 89 files, build clean.

Co-Authored-By: Claude Opus 4.6 (1M context) <noreply@anthropic.com>
```

## Next step

Mark ce-3-review passed (done in `tasks/index.yaml`) and advance to ce-4-1 (Author content-type meta-config with dynamic section population).
