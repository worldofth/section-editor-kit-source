# Predecessor output briefing — ifm-7.6-2

This briefing freezes the descent contract from ifm-7.5-1. Re-verify each named entity at runtime before authoring assertions (`handoff-runtime-read` lesson, weight 5).

## ifm-7.5-1 — TS edit-time recursive section descent

**Files**:

- `src/lib/migrations/migrateSections.ts` (new in ifm-7.5-1) — sibling recursive walker. Export: `function migrateFieldsLevel(values, lostValues, configFields, migrations): { values, lostValues }`. Mirrors `reconcileFields` discriminator-driven descent, invokes `migrateAfterReconcile` at each section-instance boundary where the section's yaml declares `migrations: [...]`.
- `src/lib/migrations/runner.ts` (modified in ifm-7.5-1) — `migrateAfterReconcile(values, lostValues, fieldConfigs, migrations, sectionPath?: Path): { values, lostValues, failures }`. `sectionPath: Path = []` optional with backward-compatible default; non-empty at section-instance boundaries.
- `src/main.tsx` (modified) — wired `migrateFieldsLevel` AFTER the existing top-level `migrateAfterReconcile` call against the same reconciled tree.
- `src/hooks/useMigrationFailureDrain.ts` (modified) — extended `formatFailure` to surface section context when `sectionPath` is non-empty. Format: `Migration failed in {handle}: {from}→{to}: {reason}`.

**Descent shape (re-verify by reading `migrateFieldsLevel`)**:

The walker traverses configFields recursively, descending by field type:

- `sections` field type: iterate the values array (each entry is a section instance with `{id, handle, values, lostValues}`); resolve the section config by handle; if the config has `migrations: [...]`, fire the runner against the instance; recurse into the instance's resolved fields
- `tabs` field type: iterate child tabs, recurse into each tab's fields
- `tab` field type: recurse into the tab's fields
- `children` field type: same descent as `sections`
- Leaf field types (text, textarea, etc.): no descent

**Top-of-page sections are handled by the same descent path.** A `sections` field at the top-level of a post-type yaml is just the first node `migrateFieldsLevel` encounters; nothing special-cases the tabs-vs-no-tabs distinction.

## ifm-3-1 / ifm-3-2 — Runner contract

`migrateAfterReconcile(values, lostValues, fieldConfigs, migrations, sectionPath?: Path)`:

- Pure function; no side effects on inputs
- Returns `{ values, lostValues, failures }`
- For each rule, locates source path (lostValues first, then values), validates destination, applies transform, on failure appends `MigrationFailure` to module-level buffer (NOT returned in `failures` — that's a deprecated shape; the canonical surface is the buffer drained by `useMigrationFailureDrain`)
- `MigrationFailure` shape: `{ reason: 'target-missing' | 'target-is-array' | 'source-missing'?, from: string, to?: string, sectionPath?: Path }`

The source-missing case (which the runner currently treats as silent skip) is ifm-7.6-4's coverage cell — out of scope for ifm-7.6-2.

## Existing top-of-page-vs-tabs distinction

`tests/e2e/fixtures/post-types/wce_e2e_test.yaml` has a top-of-page `sections`-typed field `content` (at the post-type root, no tabs wrapper). This is the canonical top-of-page shape; ifm-7.6-2 should seed a post against this fixture (or a sibling) and assert section-level migrations fire at this level of descent.

`tests/e2e/fixtures/post-types/wce_descent_test.yaml` has the tabs-wrapped shape (`page_tabs → content_tab → content`); the existing `tests/e2e/premium/migrations-recursive-descent.spec.ts` Test A covers this. ifm-7.6-2's deliverable must NOT use this fixture; it's the wrong shape for the top-of-page coverage cell.

## Wrapper-shape discriminator (Layer 2 helper)

```typescript
// from tests/e2e/premium/migrations-recursive-descent.spec.ts:55-75
function parseHiddenInputWrapper(raw: string): Record<string, unknown> {
  const parsed: unknown = JSON.parse(raw || '{}')
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {}
  }
  const parsedObj = parsed as Record<string, unknown>
  const topLevelKeys = Object.keys(parsedObj)
  const isWrapperShape =
    topLevelKeys.length === 2 &&
    topLevelKeys.includes('values') &&
    topLevelKeys.includes('lostValues') &&
    parsedObj.values !== null &&
    typeof parsedObj.values === 'object' &&
    !Array.isArray(parsedObj.values) &&
    parsedObj.lostValues !== null &&
    typeof parsedObj.lostValues === 'object' &&
    !Array.isArray(parsedObj.lostValues)
  return (isWrapperShape ? parsedObj.values : parsedObj) as Record<string, unknown>
}
```

Inline-copy this helper into the new spec rather than extracting to a shared module (per integration-sites.md decision (b) from ifm-7.5-e2e-1). Cross-spec refactor is out of scope for this task.

## Bundle / Docker gotchas

- **Bundle rebuild**: `npm run build:free` must run between any source edit (you should not need any) and Playwright dispatch
- **Docker preflight**: evaluator runs `make up && make isAccessible` unconditionally
- **Container name**: free site uses `wce_free_php_cli` for WP-CLI invocations
