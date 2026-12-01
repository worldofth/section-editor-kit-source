# Predecessor Output — ifm-7.5-3

Authoring-time snapshot of what the immediate predecessor produced. The line numbers and file shapes named below reflect 2026-05-20 HEAD; re-read each file at runtime before editing per the `handoff-runtime-read` discipline (lesson weight 5).

## What ifm-7.5-3 actually shipped (PASS, iteration 2)

Files produced or modified:

- `src/admin/mass-migration/SectionHandleSelect.tsx` — new React component. Sources non-global sections from `GET /wce/v1/usage/sections-ranked`, renders a Radix Select with one item per section. Hidden behind a `scopeType === 'section'` branch in `MassMigrationPage.tsx`. The content-type scope branch still uses a free-text input. THIS IS THE ASYMMETRY THIS TASK CLOSES.
- `src/admin/mass-migration/MassMigrationPage.tsx` — section filter integration. Reads sections-ranked once on mount, filters to `is_global === 0`, threads `loading` / `error` / `sections` into `SectionHandleSelect`. The content-type branch renders a free-text `<input id="wce-mass-migration-handle">` element at approximately lines 452–459.
- `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — `sections-ranked` endpoint extended with `is_global: 0 | 1` and `updated_at: string` fields in the SQL response. No other surface changed.
- `tests/e2e/premium/mass-migration-admin.spec.ts` — added a `selectSectionHandle(page, handle)` helper that polls for terminal state before proceeding (combobox-non-disabled OR empty-state OR error-state). Reused by tests that need to drive the section dropdown.
- `tests/e2e/fixtures/post-types/post.yaml` — new e2e fixture; the `post` post-type registration was previously absent and broke the e2e selector tests.

Deviations (verbatim from `tasks/ifm-7.5-3/handoffs/generator-result-2.md`, do not paraphrase):

> **None outside pre-approved decisions.** The approach decision (Approach A: config-tree-driven descent, single fetch vs Option B: inline fetch-per-handler) was explicitly pre-approved in the lesson and does not count toward the deviation budget. The three iteration-2 expansions (RestController.php `is_global` fix, `post.yaml` fixture, Test 9 assertion relaxation) are all legitimate and directly required by the integration test suite; they are described under Root Causes 2, 5, and 6 above.

Evaluator verdict: PASS (iteration 2). 10/10 Playwright tests green; mechanical gates green. Qualitative findings: filter `is_global === 0` applied correctly at call site (around MassMigrationPage.tsx line 419 at ifm-7.5-3 commit). Terminal-state polling in the Playwright helper handles all three states correctly.

## SectionHandleSelect — current public API surface (2026-05-20 HEAD)

The component file `src/admin/mass-migration/SectionHandleSelect.tsx` exports `SectionHandleSelect` and `SectionHandleSelectProps` plus the `RankedSection` type. Current prop shape:

```typescript
export interface SectionHandleSelectProps {
  value: string                       // Current selected handle.
  onChange: (handle: string) => void  // Called with new handle.
  sections: RankedSection[]           // Caller filters to is_global === 0.
  loading: boolean
  error: boolean
  disabled?: boolean                  // Defaults to false.
}

export interface RankedSection {
  identifier?: string
  handle?: string
  is_global?: number                  // 0 = regular section, 1 = global.
  label: string
  usage_count: number
  updated_at: string
}
```

Behaviour:

- `loading: true` → disabled trigger with "Loading sections…" placeholder
- `error: true` → free-text input fallback with red "Could not load section list" notice
- `sections.length === 0` → "No section handles available — rebuild the usage index first." span
- Populated → Radix Select with one item per section, label as text, handle as value

The component is consumed only by `MassMigrationPage.tsx`. Re-read the consumer at runtime to find the exact JSX site — the line numbers below were taken at task-creation time and may have shifted.

## MassMigrationPage.tsx — scope-tab routing (2026-05-20 HEAD)

`src/admin/mass-migration/MassMigrationPage.tsx` contains the scope tab UI. Key load-bearing identifiers:

- `type ScopeType = 'section' | 'content-type'` — scope tab state
- `setScopeType('section')` and `setScopeType('content-type')` — tab click handlers
- The two scope branches render different controls. At task-creation time:
  - Section branch (around line 455) renders `<SectionHandleSelect ... />`
  - Content-type branch (around line 452 onward, immediately after a comment like "content-type scope → free-text input (no catalogue endpoint exists)") renders a bare `<input id="wce-mass-migration-handle" type="text" className="regular-text" value={submittedHandle} onChange={...} placeholder="..." aria-label="..." />`

The `id="wce-mass-migration-handle"` attribute is currently re-used in BOTH SectionHandleSelect (populated branch, on the Radix `SelectTrigger`) and the content-type free-text input. The new `ScopeHandleSelect` must preserve this id semantics (single id per page) so existing Playwright selectors continue resolving.

The submission flow (Preview / Apply All buttons) reads `submittedHandle` and builds a scope string `section:${handle}` or `content-type:${handle}` (around lines 291 / 324 / 343). The new component must not change this contract.

## sections-ranked endpoint — REST response shape

`GET /wce/v1/usage/sections-ranked` returns:

```json
[
  {
    "kind": "<sql column>",
    "handle": "header-5",
    "label": "Header 5",
    "usage_count": 4,
    "is_global": 0,
    "updated_at": "2026-05-19T12:34:56Z"
  },
  ...
]
```

The endpoint enumerates ALL sections (global + non-global) plus their usage counts; consumers filter by `is_global` as needed. There is NO equivalent endpoint for content-types at HEAD. The architectural question this task answers: where does the content-type handle catalogue come from?

## Live-surface verification before editing

Before threading any new prop or refactoring the scope-routing JSX, re-read these files in this order:

1. `src/admin/mass-migration/SectionHandleSelect.tsx` — current shape
2. `src/admin/mass-migration/MassMigrationPage.tsx` — confirm the actual JSX site of both scope branches; check whether `scopeType === 'content-type'` renders the free-text input the way described above or has since been edited
3. `tests/e2e/premium/mass-migration-admin.spec.ts` — find the `selectSectionHandle` helper and any tests that consume it; the new generalised component will need analogous content-type coverage
4. `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` — search for the route registration of `sections-ranked` to understand what data is already available server-side (rg `sections-ranked` against the file)

Use structural markers (function names, prop names, `case '<scopeType>'` branches) not line numbers when re-locating edit sites. Predecessor edits have shifted line numbers many times across Phase 7.5 / 7.6.
