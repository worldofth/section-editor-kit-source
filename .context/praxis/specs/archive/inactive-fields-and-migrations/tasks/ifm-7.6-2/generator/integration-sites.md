# Integration sites — ifm-7.6-2

## Files this task touches

**Playwright spec** — choose ONE of:

- **New spec file (preferred)**: `tests/e2e/free/migrations-section-top-of-page.spec.ts` — isolated, easy to reason about, no coupling with existing spec patterns
- **Extension of existing spec**: append a new `test.describe(...)` block to `tests/e2e/free/migrations-per-page.spec.ts` — that file is 301 lines and focused on top-level field migrations; adding section-level coverage there is a topic-shift that may make the file's purpose ambiguous

Recommendation: new file. The two specs cover distinct descent shapes (top-level field vs section-level field) and benefit from clear separation. Document the choice in the handoff.

**Section yaml** — choose ONE of (A or B):

- **Option A — extend `tests/e2e/fixtures/sections/kitchen-sink-free.yaml`** with `migrations: [...]`. Read `tests/e2e/free/kitchen-sink.spec.ts` at runtime to confirm no test deeply seeds orphan values that would collide with the new migration rule. Smaller diff; more coupling.
- **Option B — create new `tests/e2e/fixtures/sections/migrations-top-of-page-test.yaml`** with minimal fields + one migration rule. If you go this route, the section also needs to be added to `tests/e2e/fixtures/post-types/wce_e2e_test.yaml`'s `content.sections` array (additive-only) OR registered against a brand-new post-type yaml. Larger diff; less coupling.

Either is acceptable; document choice + rationale.

**Post-type yaml** — `tests/e2e/fixtures/post-types/wce_e2e_test.yaml`. The fixture has:

```yaml
fields:
  - label: Section Content
    handle: content
    type: sections
    sections:
      - kitchen-sink-free
      - kitchen-sink-premium
  - label: Migrated Field
    handle: newHandle
    type: text
```

If Option B is chosen and the new section needs to be reachable via this post type, add the new section handle to the `sections:` array (additive). Or register a new post type in the mu-plugin (more isolated; cleaner for the spec).

**mu-plugin** — `tests/e2e/mu-plugin/wce-e2e-fixtures.php`. The `wce_e2e_test` post type is already registered. If you create a new post type for ifm-7.6-2 (similar to `wce_descent_test` from ifm-7.5-e2e-1), add the registration here. The canonical shape (with `exclude_from_search: false` so `get_posts` discovers it):

```php
register_post_type('wce_section_top_of_page_test', [
    'label'                => 'WCE Section Top-of-Page Test',
    'public'               => false,
    'exclude_from_search'  => false,
    'show_ui'              => true,
    'show_in_menu'         => false,
    'show_in_rest'         => true,
    'supports'             => ['title', 'editor', 'custom-fields'],
]);
```

## Files NOT to touch

- `src/lib/migrations/migrateSections.ts` — the descent walker is frozen; the top-of-page shape is already handled
- `src/lib/migrations/runner.ts` — frozen
- `src/main.tsx` — frozen
- `src/hooks/useMigrationFailureDrain.ts` — frozen
- `tests/e2e/premium/migrations-recursive-descent.spec.ts` — adjacent reference; reuse `parseHiddenInputWrapper` (inline-copy) but do not modify
- `tests/e2e/free/migrations-per-page.spec.ts` — preserve as-is; the new spec lives in a separate file (preferred) or this file is extended additively

## Helpers to reuse (canonical sources)

- `parseHiddenInputWrapper(raw)` — inline-copy verbatim from `tests/e2e/premium/migrations-recursive-descent.spec.ts:55-75`
- Seed-and-cleanup pattern — see `tests/e2e/free/migrations-per-page.spec.ts` `seedTestPost()` / `afterEach`
- Layer 1 + Layer 2 assertion pattern — see `tests/e2e/premium/migrations-recursive-descent.spec.ts` Test A (just strip the tabs path from the JSON readback)

## Bundle rebuild precondition

If the spec adds anything to runtime code (`src/**`), `npm run build:free` MUST run before Playwright dispatch. The evaluator's Phase 2 bundle-freshness check is the auditable gate. If no `src/**` touches, no rebuild required — record the fact in the handoff.

## Cross-task hand-off note

ifm-7.6-3 (next task) will cover the **content-type field inside a tab** — a different cell that may surface an architectural finding. That task uses different fixtures (it needs a post-type-level tabs branch with field-level migrations declared at the tab level, NOT section-level). ifm-7.6-2's deliverable is independent.
