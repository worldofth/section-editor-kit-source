# Refactor Discipline — ifm-7.7-1

This is a refactor that REPLACES `SectionHandleSelect.tsx` with `ScopeHandleSelect.tsx`. The old component must be deleted, not kept alongside. Apply the `refactors-replace` lesson (weight 3) and its cross-task contract-shift extension (Phase 6 review M1/M2).

## Identifiers to remove

Sweep the entire repository for each of these identifiers and remove every reference before declaring done:

1. `SectionHandleSelect` — the React component name
2. `SectionHandleSelectProps` — the props interface
3. `from './SectionHandleSelect'` — the import path (and `from './SectionHandleSelect.tsx'` variant)
4. Re-exports of `RankedSection` from `SectionHandleSelect.tsx` — if any other file imports `RankedSection` from there, redirect to wherever the type now lives (a shared types file, the new `ScopeHandleSelect.tsx`, or keep it in the new file under a renamed type if scope kind matters)

Acceptable retention: NONE. There is no rationale to keep `SectionHandleSelect` as a thin compat shim — both call sites converge on the generalised component, and a compat shim becomes permanent dead code per the lesson.

## Sweep checklist

Run all four sweeps and ensure each returns zero hits before declaring done. Run from the working directory `/data/projects/wp-component-editor/`.

```bash
# 1. Source-level sweep — should be zero hits at HEAD when the refactor is complete
rg -n 'SectionHandleSelect' src/

# 2. Test-level sweep
rg -n 'SectionHandleSelect' src/ tests/ __tests__/

# 3. Dist-level sweep (after running build:premium) — confirms tree-shaking eliminated it
rg -n 'SectionHandleSelect' site/web/app/plugins/wp-component-editor-pro/dist/assets/

# 4. Import-path sweep — catch any "from './SectionHandleSelect'" left over
rg -F "from './SectionHandleSelect'" src/
rg -F 'from "./SectionHandleSelect"' src/
```

A non-zero hit on sweep 1 means the deletion is incomplete in source.
A non-zero hit on sweep 3 (after build) indicates one of:
- A dynamic import / lazy require keeps the symbol reachable
- Build cache is stale — re-run `npm run build:premium` and re-sweep
- An export survives that the call sites no longer use; remove it explicitly

Embed the sweep results in the generator handoff under a heading "SectionHandleSelect removal sweep". One row per sweep with the command, the expected outcome (0 hits), and the actual outcome.

## File operations

The mechanical operations are:

1. Write `src/admin/mass-migration/ScopeHandleSelect.tsx` (the new generalised component) — use `Write` tool for the new file
2. Update `src/admin/mass-migration/MassMigrationPage.tsx` — both scope branches consume the new component
3. Delete `src/admin/mass-migration/SectionHandleSelect.tsx` — use `rm` via Bash, then verify with `ls`
4. Update any test files that imported `SectionHandleSelect` to import `ScopeHandleSelect` instead

The deletion is intentionally permanent (no compat shim). The git history preserves the old shape for retrospective; the source tree does not.

## Why this matters — load-bearing rationale

Two precedents in this spec demonstrate why the cross-task scaffolding cleanup is non-optional:

- **ifm-6-review M1/M2**: ifm-6-2 introduced a `preview_only: true` UI branch as scaffolding while ifm-6-3's apply contract was incomplete. The contract shifted to `applied: true` in ifm-6-3 but the React branches survived; the review-fix had to clean them up in a single pass. The lesson: when the contract shifts cross-task, the cleanup belongs to the successor task's deliverable, not a follow-up review-fix.
- **ifm-7.5-3** introduced `SectionHandleSelect`; ifm-7.7-1 generalises it. The old component IS the predecessor's scaffolding from the section-scope-only perspective. Keeping it as a thin re-export creates permanent dead code with passing-but-misleading tests.

## Cross-Task Contract-Shift Cleanup Audit (evaluator perspective)

The evaluator will run a sweep audit against the four identifiers above as a first-class qualitative check. If any sweep returns a non-zero hit categorised as "Living scaffold" (not an audit-trail comment, not an explicitly retained reference with documented rationale), the finding is iterate-eligible.

Pre-empt this by running the sweep before writing the handoff, and embedding the results in the generator handoff's "Refactor sweep" section verbatim. The double-verification IS the discipline.
