# Integration Sites — ifm-7.7-1

This file captures the file locations the generator will need to read and modify, the architectural decision about where the content-type handle catalogue comes from, and the cross-cutting concerns (portal threading, Playwright spec updates, bundle rebuild).

## Files to read first

These are the load-bearing files. Read them before writing any edits.

- `src/admin/mass-migration/SectionHandleSelect.tsx` — the component to generalise
- `src/admin/mass-migration/MassMigrationPage.tsx` — the consumer with two scope branches (section / content-type)
- `tests/e2e/premium/mass-migration-admin.spec.ts` — the Playwright suite consuming `selectSectionHandle`
- `tests/e2e/premium/mass-migration-content-type-fields.spec.ts` (if present at HEAD — verify) — any existing content-type-scope spec
- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — route registrations (search for `sections-ranked` and any content-type-related routes)
- `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php` — if a content-type discovery endpoint is added, this is where ConfigLoader exposes post-type configs

## The content-type catalogue source — three-outcome architectural question

There is no `/wce/v1/usage/content-types-ranked` endpoint at HEAD. The generator must decide where the content-type handle dropdown's options come from. Three legitimate outcomes, exactly one is correct after diagnosis:

### Outcome A — Reuse an existing endpoint

Cross-grep the existing premium REST surface and the free REST surface for endpoints that already enumerate content-types (e.g., the config-editor's list-content-types endpoint, or a settings endpoint that exposes registered post-types). If one exists, consume it. Document which endpoint, which response field carries the handle, which field carries the label.

Pre-flight grep: `rg -n 'register_rest_route.*content-type' site/web/app/plugins/` and `rg -n 'getConfigForPostType|getContentTypes|allContentTypes' site/web/app/plugins/`.

### Outcome B — Extend `sections-ranked` to a generalised `scope-ranked`

Generalise the existing `/wce/v1/usage/sections-ranked` endpoint to accept a `?kind=section|content-type` query param, returning the same response shape with handles drawn from whichever scope is requested. Note this is a non-trivial REST contract change and must be paired with a PHPUnit test and a Playwright dispatch.

### Outcome C — Add a new `/wce/v1/usage/content-types-ranked` endpoint

Mirror the existing sections-ranked shape exactly, returning `{handle, label, usage_count, is_global, updated_at}` for each registered content-type. `usage_count` is the number of posts of that post-type; `is_global` is always 0 for content-types (or omitted); `updated_at` is the most recent post-modified timestamp for that type.

### Decision discipline

The generator must:

1. Run the pre-flight grep before drafting the choice
2. Pick one outcome, name it explicitly in the generator handoff under a heading "Content-type catalogue decision"
3. Record the rejected outcomes and a one-sentence rationale per rejection
4. Document the chosen outcome in `deviations` as `pre_approved: true, budget_counted: false` — this is a task-creation-time pre-authorised decision point

Worked precedent: ifm-7.6-3's `architectural-question.md` framing (Outcome A / B / C, pre-approved at task-creation time) is the canonical reference. The pattern was promoted to the catalogue as T-rec-1 in ifm-7.6-review.

## The component shape — generalised ScopeHandleSelect

The new component `src/admin/mass-migration/ScopeHandleSelect.tsx` replaces `SectionHandleSelect.tsx`. Suggested prop shape (adapt as the design requires):

```typescript
export type ScopeKind = 'section' | 'content-type'

export interface ScopeHandleSelectProps {
  scopeKind: ScopeKind                    // Determines which catalogue to query.
  value: string
  onChange: (handle: string) => void
  // The component owns its own data fetching. Callers no longer pass sections/loading/error.
  disabled?: boolean
}
```

The component internally:

- Reads from the catalogue endpoint chosen by the outcome decision above
- Renders the same three states (loading / error / populated / empty) the original SectionHandleSelect did
- Preserves the `id="wce-mass-migration-handle"` attribute so existing Playwright selectors keep working
- Wraps the Radix Select trigger / content as before; portal-container threading via `<PortalContainerProvider>` is provided by the existing wrapper at the page level (no per-component re-wrapping needed)

Alternate shape (callers manage data fetching): keep the existing `sections`-style prop interface but make it generic over scope kind. This is more flexible but pushes the fetching responsibility back to the consumer. Pick the shape that produces the cleanest MassMigrationPage.tsx diff; document the choice in the generator handoff.

## Removal of SectionHandleSelect.tsx

Per the `refactors-replace` lesson (weight 3) and the cross-task contract-shift extension (Phase 6 review M1/M2), the old `SectionHandleSelect.tsx` file MUST be deleted as part of this task — not kept alongside as a thin re-export. The replacement is a full refactor; both call sites converge on the new component.

The deletion checklist is in `refactor-discipline.md`. Apply it before declaring done.

## Portal-Container threading audit (Radix Select)

The new `ScopeHandleSelect` mounts a Radix Select. The Radix Select primitive uses `Portal` for the dropdown content; the existing `<PortalContainerProvider>` wrap at the page level handles this. Verify:

- The page-level provider (search for `PortalContainerProvider` in MassMigrationPage.tsx or main.tsx) still wraps the consumer JSX
- No new explicit `container=` prop is passed to the SelectContent — the context picks it up
- No per-row or per-instance provider wrap is added (anti-pattern)

The audit is enforced at evaluator time too (Phase 3 Portal-Container Audit).

## Playwright spec updates

The existing `selectSectionHandle(page, handle)` helper in `tests/e2e/premium/mass-migration-admin.spec.ts` (and possibly mass-migration-content-type-fields.spec.ts if it exists) needs to either:

- Generalise to `selectScopeHandle(page, scopeKind, handle)` accepting both scope kinds, OR
- Stay section-scoped and pair with a new `selectContentTypeHandle(page, handle)` helper

Whichever shape the generator chooses, both scope tabs must have at least one e2e test that exercises the dropdown end-to-end. Add a new test for content-type scope if none exists, or extend an existing one.

Apply the `cross-spec-test-helper-duplication-silent-drift` lesson (weight 4) preemptively: if more than one spec needs the helper, extract to `tests/e2e/utils/` rather than inline-copying. The evaluator's Cross-Spec Helper Divergence Audit will catch divergent inline copies.

### Accordion / scope-tab pre-flight

The content-type dropdown is rendered in a different scope-tab pane than the section dropdown. Before asserting on its selectors, confirm the page is in the right tab state — click the `'content-type'` nav tab if needed.

## Bundle-rebuild precondition (lesson weight 5)

Before any Playwright dispatch, run:

```bash
cd /data/projects/wp-component-editor/ && npm run build:premium
```

The browser executes compiled `dist/assets/*.js`, not source. Any `.tsx` edit is invisible to Playwright until the bundle is rebuilt. Skipping the build wastes an iteration.

## Working directory

All commands run with `cd /data/projects/wp-component-editor/ &&` prefix. Use project-relative paths inside (e.g., `src/admin/mass-migration/ScopeHandleSelect.tsx`, not `/data/projects/wp-component-editor/src/admin/...`).

## Validations array (recap from index)

`[type-check, lint, test, browser, build]` — all five gates must pass. The browser gate is **Playwright** (existing premium spot-check suite); not agent-browser. The deliverable is component code + spec updates verifiable via the existing test harness.

## Lessons prescribed (from index)

The task's `lessons` array in `tasks/index.yaml` carries:

- `portal-container-radix` (weight 2) — Radix Select portal threading
- `playwright-spec-multi-layer-assertion-shape` (weight 4) — Playwright test design
- `bundle-rebuild-precondition-for-typescript-regressions` (weight 5) — pre-Playwright build step
- `refactors-replace` (weight 3) — delete the old component, do not keep a compat shim

Read each lesson detail file (`.context/praxis/lessons/<id>.md`) before drafting the implementation. They are load-bearing; the prompt embeds the discipline but the lesson files carry the worked examples.
