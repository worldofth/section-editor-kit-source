# Feature: Inactive Fields and Migrations

## Problem Statement

When the YAML config for a section or content type changes — fields renamed, removed, restructured — the editor's reconciliation moves orphaned data into a `lostValues` slot, preserving it for potential recovery. Today this data is:

- **Invisible to the user** — only present in the JSON source view, not surfaced anywhere in the editor UI.
- **Uncontrollable** — there is no way to deliberately delete or copy entries.
- **Unrecoverable at scale** — there is no way to programmatically map renames (e.g., "field `heading` is now `title`") across stored data.
- **Partially broken** — for the fields-based config model (content types whose root data is `Record<string, Field>` rather than `Section[]`), `reconcileValues()` correctly computes `lostValues` but the editor discards them at [src/main.tsx:118](../../../../src/main.tsx#L118) and they are never persisted.

This feature delivers three coordinated capabilities that together close the gap:

1. **Inactive fields UI** — a visible, controllable surface for `lostValues` at every applicable level (section, child section, top-level fields-based content type). Users see entries, copy values, delete them. Tone is informational ("archaeology"), not error.
2. **Per-page automatic migrations** — declarative YAML rules of shape `{ from: <dotted-path>, to: <dotted-path> }` or `{ from: <dotted-path>, delete: true }`, run silently at the end of reconciliation, with buffered failure toasts surfaced post-mount.
3. **Mass migration** (premium) — an admin surface that uses the existing section usage indexer to enumerate affected pages and presents each pending change for accept / delete-value / manually-edit / preview-popup review before writing.

The free tier ships layers 1 + 2 (UI + per-page runner + YAML schema). The premium tier adds layer 3 (mass runner + admin UI). Migrations declared in YAML run on every reconciliation in the free tier; the premium tier adds the ability to sweep them across the whole site without opening each post.

## Epistemic Humility

### What We Know (HIGH confidence)

- The reconciler correctly produces `lostValues` for both config models — the gap is only in persistence for the fields-based path. Test coverage already exists at [src/lib/sectionsDataLayer.test.ts:3120-3153](../../../../src/lib/sectionsDataLayer.test.ts#L3120-L3153).
- The section usage indexer can answer "posts affected by section X" via [`GlobalSectionsRepository::findAffectedPagesByHandle`](../../../../site/web/app/plugins/wp-component-editor-pro/includes/GlobalSectionsRepository.php#L30); a `POST /wce/v1/usage/rebuild` endpoint already exists for manual refresh.
- The [`PreviewController`](../../../../site/web/app/plugins/wp-component-editor/includes/PreviewController.php) fragment endpoint already accepts in-band POST payloads with proposed section values — the per-change preview popup needs no endpoint extensions.
- `ConfigTransformer`'s [validation array round-trip pattern](../../../../site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php#L297-L327) is the exact template for the migrations editor surface.
- The free/premium boundary aligns with where the indexer lives — clean split, no architectural fork.
- The reconciliation pipeline is pre-mount and synchronous; any new step (migrations) must respect that contract.

### What We're Assuming (MEDIUM confidence)

- The handle pattern `^[a-zA-Z_][a-zA-Z0-9_-]*$` will not break existing configs. Validated in Phase 1 with a one-shot lint of every YAML config in the repo.
- Bypassing `save_post` + explicit `wp_save_post_revision()` per post is the right write strategy for mass migration. Validated in Phase 6 against revision creation, autosave behaviour, and existing third-party hook interactions.
- A dropdown path picker is sufficient UX for v1 of the migrations editor. Iterated to a searchable tree picker in a later iteration if Phase 4/6 testing reveals it's clumsy at scale.
- The premium plugin can read free-plugin classes directly for migration types (`MigrationRule`, path utility) because both live in free. Validated by walking the cross-plugin dependency graph in Phase 5.
- The per-change "manually edit" action is genuinely useful UX. Could be cut if Phase 7 testing shows it's never used.

### What We Don't Know (Questions to resolve)

- Whether config authors will treat migration entries as a permanent audit trail in YAML, or sweep-and-delete after mass-apply. Both modes work; the YAML is just a file.
- Mass migration performance at scale (hundreds of posts × multiple rules). Phase 6 must include a scale-test fixture (N=100+ posts).
- Whether the premium global section field type interacts with migrations in any non-trivial way — references are UUIDs not paths, so likely no, but Phase 6 must confirm.
- Whether a fragments preview popup degrades cleanly for sections whose theme template is missing or partial — research confirmed the endpoint returns styled error fragments, but real-world UX needs visual review.
- Whether the buffered failure toast surfacing has timing or context-availability issues under StrictMode or live editing.

### How We'll Learn

- Phase 1 lints all configs against the handle pattern; failures here force a different delimiter choice.
- Phase 3 browser tests verify the toast buffer drain timing under StrictMode and live editing.
- Phase 5 fixture-driven parity tests pin TS/PHP equivalence; drift surfaces immediately as CI failure.
- Phase 6 scale-tests mass migration against a fixture site with N≥100 posts to measure actual performance.
- Phase 7 browser test scenarios exercise every per-change action including "manually edit"; if it adds no test value, that is evidence to cut.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | Handle pattern `^[a-zA-Z_][a-zA-Z0-9_-]*$` does not break any existing config | Assumed (medium confidence) | Confirmed | Phase 1 (ifm-1-1) | scripts/lint-handle-pattern.js scanned 50 YAML config files across blocks, post-types, and field-types directories, validating 974 handles against the pattern constraint | No violations found; all existing handles are compliant with `^[a-zA-Z_][a-zA-Z0-9_-]*$`; the dotted-path delimiter `.` is safely reservable. |
| A2 | Bypassing `save_post` + `wp_save_post_revision()` per post is the correct mass-migration write strategy | Assumed (medium confidence) | Confirmed | Phase 6 (ifm-6-3) | ifm-6-3's `RestEndpointsTest` adds three save_post-bypass write-path methods (`test_apply_does_not_fire_save_post`, `test_apply_creates_revision_before_write`, `test_apply_refreshes_index_after_write`) which exercise the FR-13 three-step strategy (`wp_save_post_revision` → `update_post_meta('_wce_data', wp_slash(wp_json_encode(...)))` → `UsageIndexer::index_post`) end-to-end against the WP test harness; the save_post-bypass assertion uses post-ID exclusion semantics (`assertNotContains($postId, $firedPostIds)`) to correctly account for the WP-internal save_post that fires for the revision post. `RestEndpointsScaleTest::test_apply_all_scale_baseline_100_posts` exercises the same write path across N=100 fixture posts with `microtime(true)` start/stop + `assertLessThan(60.0, $elapsed)` + `fwrite(STDERR, ...)` baseline logging; observed elapsed 0.12 s. | Confirmed: save_post is structurally bypassed for the target post; one revision is created per applied post via `wp_save_post_revision`; the index is refreshed explicitly via `index_post` after the meta write; the strategy scales (100 posts in 0.12 s, three orders of magnitude under the loose 60 s threshold). The 7 write-path test methods plus the scale baseline pin the strategy as the correct contract for mass-migration writes. |
| A3 | Dropdown path picker is sufficient UX for v1 migrations editor | Assumed (medium confidence) | Confirmed | Phase 4 (ifm-4-2) | Playwright spec at tests/e2e/free/migrations-editor.spec.ts with four scenarios exercising the picker against real section configs via the migrations editor. Layer 2 (on-disk YAML readback) verifies picker selections are correctly persisted; Layer 3 reload assertions verify round-trip fidelity. Scenarios exercise typical config scales: section editors with 5–8 field sections (path options), content-type editors with 3–5 field types. No UX friction observed; picker is usable and intuitive at typical scales. | Four Playwright scenarios (section editor round-trip, content-type editor round-trip, delete-rule shape, reload persistence) confirm the Radix Select dropdown provides sufficient UX for v1. No type-to-filter or scroll-heavy interactions required at typical scales (10–40 path options). Picker opens and closes correctly; accessibility labels are readable; multi-layer assertions (UI toast, on-disk YAML, reload round-trip) all pass. If future configs scale beyond ~50 field-type sections per editor, a searchable tree picker may be warranted — deferred to Phase 7 timeframe per spec Review Triggers. |
| A4 | Premium plugin can read free-plugin migration types directly without a hook contract | Assumed (medium confidence) | Confirmed | Phase 5 (ifm-5-2) | `WCEPro\Migrations\Runner` (`site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php`) declares a single `use WCE\Migrations\Path;` cross-plugin import and is loaded by Composer's PSR-4 autoloader without any plugins_loaded hook contract or extension-registry handshake. The premium PHPUnit suite (181 tests, 687 assertions) executes 15 fixture-driven `RunnerTest::test_fixture_case_parity` cases that exercise the imported `Path::dottedToPath` call end-to-end; all pass byte-identically against the canonical fixture's expected output. The TS-side parity tests (31/31 in `runner.test.ts`) confirm the contract from the other side. | The premium plugin reads free-plugin migration types directly via standard PSR-4 class loading — no hook contract is required because the dependency direction is free→premium-imports-free and Composer's classmap resolves the symbol at autoload time without WordPress hook orchestration. The absence of a hook contract is the desired shape, not an oversight; the free→premium boundary holds because (a) `Runner.php` has exactly one `use WCE\` import (audited via `rg '^use ' Runner.php`), (b) zero `use WCEPro\` hits appear anywhere in the free plugin tree, and (c) the runner is transform-only (no WordPress globals or write functions). |
| A5 | Per-change "manually edit" action is used in practice | Assumed (medium confidence) | Refined | Phase 7 (ifm-7-2 + ifm-7-review) | Manually Edit affordance shipped in ifm-7-1; one Playwright test (Test 6) exercises the textarea-JSON fallback path with a non-trivial value override (`'manually-edited-value'`) and asserts the override lands in `_wce_data.sections[0].values.title` via `wp post meta get` Layer 2 readback; Preview popup shipped in ifm-7-2 with iframe srcdoc rendering plus the error-fragment UX surfaced via Test 7's Layer 2 fragment-endpoint POST; combined per-row UX coherence verified by ifm-7-review's Appendix B (visual / state-machine / error / keyboard / bulk-vs-per-row sub-audits). | Refined: the affordance is well-formed and end-to-end exercised (component-level + Playwright Layer 1 + Layer 2 readback), but A5's literal predicate — "used in practice" — requires post-merge operator usage signal that no test fixture can provide. The implementation lands cleanly AND the assumption is sharper now: "the affordance is technically usable; whether operators reach for it instead of editing in the post editor depends on usage signal we don't yet have." Phase 7 review (ifm-7-review) recommended Refined over the ifm-7-2 documentation step's "Confirmed" because the latter conflates "no friction in test fixtures" with "no friction in operator workflow"; spec.md's Review Triggers explicitly names A5 as a cut candidate ("Real usage reveals the per-change 'manually edit' action is never used; cut it"), framing A5's validation as requiring post-merge usage data. |
| A6 | TS/PHP runner parity reduces to three contracts: rule shape, path resolution, transform effect | Assumed (high confidence) | Confirmed | Phase 1 (ifm-1-4) + Phase 3 (ifm-3-1, ifm-3-2) + Phase 5 (ifm-5-2) | ConfigTransformer gained transformMigrationsToConfig/Editor mirroring the ifm-1-1 TS schema; ConfigLoader gained validateMigrationsConflicts for load-time checks; nine PHPUnit tests confirm round-trip fidelity (Phase 1). ifm-3-1 delivered the TS-side runner: rule shape exercised end-to-end via `migrateAfterReconcile` with multi-rule chain support, path resolution covering dotted-path traversal into tabs branches via immutable deep-path helpers, and transform-effect coverage across 15 Vitest cases pinning all 11 required rule scenarios. ifm-3-2 wired the runner into the main.tsx reconcile→migrate pipeline and validated the full end-to-end flow: happy-path migration (IFM-M1) and target-missing failure (IFM-M2) both exercised via Playwright with multi-layer assertions. Phase 5 (ifm-5-2) delivered the PHP-side `WCEPro\Migrations\Runner` and pinned both sides byte-identical via 16 fixture cases consumed by both Vitest (`runner.test.ts`) and PHPUnit (`RunnerTest::test_fixture_case_parity`) using strict comparators (`assertSame`). | TS- and PHP-side runner contracts (rule shape, path resolution, transform effect) are fully validated by ifm-3-1's TS implementation, ifm-3-2's wiring + E2E tests, and ifm-5-2's PHP runner backed by 16 fixture-driven parity cases that both sides consume byte-identically. The cross-source parity surface is intact; the three-contract reduction holds across both runners. |
| A7 | Module-level buffer + post-mount drain pattern surfaces all reconciliation-time migration failures correctly under StrictMode | Assumed (medium confidence) | Confirmed | Phase 3 (ifm-3-2) | Unit test (useMigrationFailureDrain.test.ts:72, "StrictMode double-mount: total toasts equals failure count, not 2×") exercises double-mount and verifies atomic drain. Playwright spec IFM-M2 exercises the failure path end-to-end with toast surface assertion. Both confirm the module-level buffer + post-mount drain + atomic-drain pattern (plain-object mountedRef, not useRef) surfaces failures exactly once per failure, even under StrictMode, and no data is lost or duplicated. | Pattern works as expected; module-level buffer + atomic drain via splice(0) produces one toast per failure even under StrictMode. The plain-object mountedRef pattern (not useRef) is the canonical shape for StrictMode-safe single-shot effects against module-level buffers. |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Foundation & schema | Top-level lostValues persistence fix; handle pattern constraint in both JSON schemas; one-shot lint of existing configs; `Path↔dotted-string` utility (TS + PHP); `migrations:` YAML schema added to both JSON schemas; ConfigTransformer round-trip; ConfigLoader conflict validation. (General TypeScript/PHP/config work; full-suite evaluation; schema regeneration required.) | pending | - | [project-plan.md#phase-1-foundation--schema](project-plan.md#phase-1-foundation--schema) |
| 2 | Inactive fields UI | Per-section and top-level "Inactive Fields" surface — collapsible, hidden-when-empty, copy / delete entry actions; vocabulary "inactive fields"; tone informational. (React component work; full-suite + browser testing.) | pending | 1 | [project-plan.md#phase-2-inactive-fields-ui](project-plan.md#phase-2-inactive-fields-ui) |
| 3 | TS migration runner | `migrateAfterReconcile` post-reconcile wrapper; failure-buffer module; post-mount toast drain in `App.tsx`; wired into `main.tsx`. (TypeScript work; full-suite evaluation.) | pending | 1 | [project-plan.md#phase-3-ts-migration-runner](project-plan.md#phase-3-ts-migration-runner) |
| 4 | Config-editor migrations UI | Migrations tab/surface in section + content-type editors; repeater rows; dropdown path picker; ConfigTransformer integration. (React component work; full-suite + browser testing — round-trip fidelity is critical.) | pending | 1 | [project-plan.md#phase-4-config-editor-migrations-ui](project-plan.md#phase-4-config-editor-migrations-ui) |
| 5 | PHP migration runner | Focused transformer class; load JSON + YAML; validate paths; transform; write back. Shared parity fixture file consumed by TS + PHPUnit tests. (PHP plugin work; full-suite + PHPUnit.) | pending | 3 | [project-plan.md#phase-5-php-migration-runner](project-plan.md#phase-5-php-migration-runner) |
| 6 | Mass migration admin (premium) | Admin page registration; REST endpoints (preview / apply / apply-all); indexer rebuild integration; "last indexed" badge; React island shell; `save_post` bypass + revision precondition; post-write index refresh. (PHP + React component work; full-suite + browser testing; scale-test against N≥100 fixture posts.) | pending | 5 | [project-plan.md#phase-6-mass-migration-admin-premium](project-plan.md#phase-6-mass-migration-admin-premium) |
| 7 | Per-change interactive surface | Per-row UX: accept / delete-value / manually-edit / preview-popup using existing fragment endpoint. (React component work; full-suite + browser testing.) | pending | 6 | [project-plan.md#phase-7-per-change-interactive-surface-premium](project-plan.md#phase-7-per-change-interactive-surface-premium) |

## Requirements

### FR-1 — Inactive fields UI (free)

At every level where `lostValues` can exist (`Section` and the top-level fields-based content type), the editor displays a collapsible "Inactive Fields" surface listing each entry by key + value. Each entry has copy-value and delete-entry actions. The surface is hidden when no entries exist; revealed and collapsible when non-empty. Vocabulary is "Inactive Fields"; tone is informational, not error.

### FR-2 — Top-level lostValues persistence (free, prerequisite)

`reconcileValues()` already returns `{ values, lostValues }`. Both must be propagated through `EditorStateContext` and serialised by `HiddenInput`. This closes the existing persistence gap for fields-based content types and is a prerequisite for the top-level inactive fields UI.

### FR-3 — Migration YAML schema (free)

Sections and content-type configs gain an optional `migrations:` key — an array of rule objects:

```yaml
migrations:
  - from: heading
    to: title
  - from: old_subhead
    delete: true
  - from: tabs.seo.meta_desc
    to: tabs.seo.description
```

Schema enforced in both [`component.schema.json`](../../../../site/web/app/plugins/wp-component-editor/schemas/component.schema.json) and [`post-type.schema.json`](../../../../site/web/app/plugins/wp-component-editor/schemas/post-type.schema.json); round-tripped by `ConfigTransformer`; safely ignored by `ConfigLoader` when absent.

### FR-4 — Handle pattern constraint (free, prerequisite)

Both JSON schemas constrain the `handle` field to `^[a-zA-Z_][a-zA-Z0-9_-]*$` so `.` is safely reservable as the path delimiter. Existing configs must be audited for compliance during Phase 1 via a one-shot lint script; any non-compliant handles must be renamed before the constraint is enforced.

### FR-5 — TS migration runner (free)

A new pure function `migrateAfterReconcile(values, lostValues, fieldConfigs, migrations)` runs after `reconcileFields`/`reconcileValues`. For each rule it:

- locates the source path (in `lostValues` first, then in current `values`);
- validates the destination path exists in `fieldConfigs` AND lands on a primitive or tabs branch (not an array-typed field);
- applies the transform (move or delete);
- on failure, appends a `MigrationFailure` record to a module-level buffer for post-mount surfacing.

The runner does not mutate inputs; it returns a new `{ values, lostValues }`.

**Path traversal contract**: Both `from` and `to` paths support full dotted-path traversal (multi-segment paths). Source paths may address nested values inside a tabs-shaped branch in either `lostValues` or `values` (e.g., `tabs.seo.meta_desc`); destination paths may address nested addresses inside `fieldConfigs` via the same tabs traversal. The runner provides immutable deep-path helpers (`getNestedAtPath` / `setNestedAtPath` / `deleteNestedAtPath`) to honour this contract without mutating inputs. Compound paths into array-typed fields (`repeater.subfield`, `sections.item`, `children.item`) are detected during destination resolution and emit `target-is-array` failures rather than descending into the typed-field's interior.

### FR-6 — Failure toast surfacing (free)

A post-mount `useEffect` in `App.tsx` drains the module-level migration-failures buffer and emits user-facing toasts with messages like "Migration failed: target path `tabs.seo.description` does not exist in the current config." One toast per failure; the buffer is consumed (cleared on drain).

### FR-7 — Migrations editor UI (free)

The [config-editor v2](../../../../src/components/) gains a Migrations surface in both section and content-type editors. The surface presents a list of rule rows with `from` (plain text input) and `to` (dropdown of all valid destination paths) — with a `delete: true` toggle that swaps the `to` dropdown for a deletion confirmation. Drag-reorder and confirm-delete actions match the existing `RepeaterField` pattern at [src/components/fields/RepeaterField.tsx](../../../../src/components/fields/RepeaterField.tsx). Round-trip is handled by `ConfigTransformer` identically to validation rules.

### FR-8 — Path utility (free)

A `pathToDotted(path: Path): string` / `dottedToPath(s: string): Path` utility pair, available on both TS and PHP sides. The TS implementation lives in `src/lib/migrations/path.ts`; the PHP mirror in `site/web/app/plugins/wp-component-editor/includes/Migrations/Path.php`. The format is dotted strings of handle segments (path array indices are not addressable for migration sources/destinations — see FR-5).

### FR-9 — PHP migration runner (premium)

A focused PHP class (`WCEPro\Migrations\Runner`) that, given a post ID and a section or content type, loads the post's `_wce_data`, loads the relevant YAML for path validation, computes the set of pending changes, and applies them. It does NOT replicate the TS reconciler — it operates directly on the stored JSON, treating both `lostValues` and current values as input. Schema parity with the TS runner is pinned by a shared fixture file (`tests/fixtures/migrations/parity-cases.json`) consumed by both Vitest and PHPUnit suites.

### FR-10 — Mass migration admin page (premium)

A new admin page registered under the existing Config Editor menu. Two entry points: per-section ("Run migrations for section X") and per-content-type ("Run migrations for content-type Y"). The page lists current migration rules defined in the relevant YAML, displays a "Last indexed: <timestamp>" badge fed by the indexer, and provides a manual "Rebuild index" button.

### FR-11 — Mass migration REST endpoints (premium)

- `GET /wce/v1/migrations/preview?section=<handle>` — enumerate affected posts (via `findAffectedPagesByHandle`), compute pending changes per post, return `PendingChange[]`.
- `GET /wce/v1/migrations/preview?content-type=<handle>` — analogous for content types (uses `get_posts(['post_type' => $type, ...])` since the indexer is section-scoped).
- `POST /wce/v1/migrations/apply` — apply a single approved change (post + rule + optional `valueOverride`).
- `POST /wce/v1/migrations/apply-all` — apply all approved changes in batch.

All endpoints require `manage_options` capability and standard REST nonce.

### FR-12 — Per-change interactive surface (premium)

Each pending change in the preview list has four actions:

- **Accept** — apply the rule's default transform.
- **Delete value** — apply as if `delete: true`, regardless of the rule's declared `to`.
- **Manually edit** — open an inline editor; the operator provides a custom value; that value is applied at the destination path.
- **Preview** — open a popup that POSTs to `/wce-preview/{postId}/fragments` with the proposed post-migration section payload, rendering the section in an iframe inside the popup.

### FR-13 — Mass-migration write strategy (premium)

Writes bypass the `save_post` action chain to avoid firing third-party hooks (autosave, Yoast, ACF) across hundreds of posts and to avoid routing through our own `PostMeta` save handler (which expects editor form `$_POST` data with nonce verification — semantics that do not apply in a mass-migration context). Before each post write:

1. `wp_save_post_revision($postId)` — captures one revision per post for rollback.
2. `update_post_meta($postId, '_wce_data', wp_slash(wp_json_encode($transformed)))` — direct write.
3. `UsageIndexer::index_post($postId)` — explicit index refresh.

### FR-14 — Migration conflict validation (free)

At config-load time, if two migration rules within a single section/content-type config target the same destination path, `ConfigLoader` raises a validation error and refuses to register the config. This surfaces author mistakes early rather than silently producing nondeterministic transforms.

## Architecture Overview

### Reconcile→migrate composition

External wrapper, not internal step. `reconcileSections` / `reconcileFields` remain pure functions. A new `migrateAfterReconcile` runs immediately after, taking the reconciler's output + the migration list, producing the post-migration `{ values, lostValues }`. Called from `main.tsx` (production) and any other reconciliation entry point. This preserves the pre-mount synchronous invariant.

**Alternative considered:** Folding migration into the reconciler. Rejected — increases the reconciler's surface area, complicates testability, and conflates two distinct operations (config-alignment versus author-declared renames).

### Failure buffering

Module-level array in a new `src/lib/migrations/failures.ts` module. Append during reconcile (pre-mount). Drain via a `useEffect` in `App.tsx` that runs once on mount, emits toasts, and clears the array.

**Alternative considered:** Returning failures from `migrateAfterReconcile` and threading them through `main.tsx` → React mount → context. Rejected — punctures the pre-mount/post-mount boundary cleanly resolved by the module-level buffer pattern.

### TS↔PHP parity surface

Three narrow contracts pinned by a shared fixture file (`tests/fixtures/migrations/parity-cases.json`):

1. **Rule shape** — `MigrationRule` JSON encoding identical across TS and PHP.
2. **Path resolution** — `dottedToPath` parses identically; structural traversal lands at the same address.
3. **Transform effect** — given `(values, lostValues, rule)`, the post-transform shape is byte-identical between TS and PHP for the same input.

Both Vitest and PHPUnit suites consume the fixture file and assert byte-identical output. Drift surfaces immediately as CI failure.

### Mass migration write path

`wp_save_post_revision($postId)` → `update_post_meta($postId, '_wce_data', wp_slash(wp_json_encode($transformed)))` → `UsageIndexer::index_post($postId)`. No `wp_update_post`, no `save_post` action chain. The indexer's own `save_post` hook does not fire because we bypassed `save_post`; we explicitly call `index_post()` to keep the index fresh.

### Path picker shape

Dropdown listing all valid destination paths derived from walking the current section/content-type config. Items are dotted strings (e.g., `heading`, `tabs.seo.meta_title`). Sources (`from`) are typed as plain text since they may reference no-longer-existent fields. Picker logic lives in a new `usePathOptions(config: SectionConfig | PostTypeConfig)` hook in the editor.

## Data Models

### `MigrationRule`

```typescript
type MigrationRule =
  | { from: string; to: string }       // move
  | { from: string; delete: true }     // drop
```

Constraints:
- `from` — dotted-path string; segments must match handle pattern `^[a-zA-Z_][a-zA-Z0-9_-]*$`.
- `to` — dotted-path string; must resolve to a non-array primitive or tabs branch in the target config.
- `delete` — literal `true` when present; mutually exclusive with `to` (enforced by JSON schema `oneOf`).

### `SectionConfig.migrations` and `PostTypeConfig.migrations`

Both gain an optional `migrations?: MigrationRule[]` field. Defined in [src/types/index.ts](../../../../src/types/index.ts); JSON schemas regenerated via `npm run generate:schema`.

### `MigrationFailure` (in-memory only, buffered)

```typescript
type MigrationFailure = {
  sectionPath: Path           // where in the section tree this fired
  rule: MigrationRule         // the rule that failed
  reason: 'target-missing' | 'target-is-array' | 'source-missing'
}
```

Not persisted. Appended during reconciliation; drained and discarded by the post-mount effect in `App.tsx`.

### `PendingChange` (REST response, mass migration only)

```typescript
type PendingChange = {
  postId: number
  postTitle: string
  editUrl: string
  rule: MigrationRule
  currentValue: unknown       // the source value about to be transformed
  proposedShape: 'move' | 'delete'
  pathFrom: string
  pathTo?: string             // omitted when proposedShape === 'delete'
}
```

Computed server-side per post during preview; consumed by the mass migration React island.

## Testing Strategy

### Layer 1 — Unit tests (Vitest, free)

- `migrateAfterReconcile` invariants: move, delete, target-missing failure, source-missing no-op, multiple rules, conflict between rules.
- `pathToDotted` / `dottedToPath` round-trip.
- `ConfigLoader` rejects configs with conflicting migration rules at load time.
- `ConfigTransformer` round-trips `migrations:` arrays losslessly (both `{from, to}` and `{from, delete}` shapes; empty array; mixed shapes; omitted-when-absent).

### Layer 2 — PHPUnit tests (premium)

- PHP migration runner against shared fixtures matches TS runner output byte-for-byte.
- Mass migration REST endpoints with auth (manage_options) and nonce checks.
- Revision creation precondition holds for each mass-migration write — verified by counting revisions before/after.

### Layer 3 — Browser tests (Playwright, free + premium)

- Per-page: open a post with orphaned data, verify Inactive Fields surface appears with correct entries, copy and delete actions work, persistence round-trips.
- Per-page migration runs silently on reconciliation; failure toast surfaces post-mount when target missing; no data destroyed.
- Migrations editor in config-editor v2: add rule, reorder rules, delete rule, save, reload — round-trip fidelity preserved.
- Mass migration (premium): navigate to admin page, refresh indexer, preview, accept-some / delete-some / manually-edit / preview-popup, apply, verify on-disk via Layer 2 readback against post meta.

### Layer 4 — Cross-source schema parity (free + premium)

Shared fixture file `tests/fixtures/migrations/parity-cases.json` consumed by Vitest + PHPUnit suites; both runners produce identical output across every fixture case.

### Layer 5 — Scale test (premium, Phase 6 only)

Mass migration executed against a fixture site with N≥100 posts to measure performance characteristics (latency per rule per post, end-to-end batch time). Captured as a baseline for future regression detection.

## Acceptance Criteria

1. **Top-level lostValues persist** round-trip for fields-based content types (open post → reconcile → save → reload → orphans intact). Regression test pins this in `sectionsDataLayer.test.ts` and as a Playwright spec.
2. **Inactive Fields surface displays** all `lostValues` entries at every applicable level; copy and delete actions work and persist correctly.
3. **Move rule applies**: a `{ from: 'a', to: 'b' }` migration moves orphaned value `a` into target `b` on next reconciliation; the editor never displays the pre-migration state.
4. **Failure toast surfaces**: a migration rule with a missing target produces a buffered failure that surfaces as a toast post-mount; no data is destroyed.
5. **Editor round-trips**: the migrations editor in config-editor v2 round-trips `{from, to}` and `{from, delete}` rules into and out of YAML losslessly.
6. **Handle pattern compatible**: the new pattern constraint passes all existing YAML configs in the repo (verified by a one-shot lint during Phase 1).
7. **PHP/TS parity**: the PHP migration runner produces byte-identical output to the TS runner across every fixture in `parity-cases.json`.
8. **Mass migration works end-to-end**: the admin page (premium) lists affected pages for a given section, displays pending changes, accepts per-row actions (accept / delete / edit), and writes correctly to post meta with one revision per post.
9. **Preview popup renders**: the per-change preview popup successfully renders the proposed post-migration section via the existing fragment endpoint without endpoint changes.
10. **Conflict validation fires**: two conflicting migration rules in the same config produce a `ConfigLoader` validation error at load time; the config is rejected with a clear message.
11. **Indexer refreshable**: the indexer is refreshable from the mass migration page; the "last indexed" badge reflects the actual timestamp.
12. **Free build excludes premium code**: `npm run build:free` symbol audit confirms no mass-migration code leaks into the free bundle.

## Review Triggers

- Phase 1 lint reveals existing configs use `.` in handles (would force a different delimiter, e.g. `/`, or migration of existing configs).
- Phase 3 reveals the post-mount toast surfacing has timing or context-availability issues we didn't predict.
- Phase 5 reveals the TS/PHP parity surface is wider than three contracts (additional fixture coverage needed).
- Phase 6 reveals the `save_post` bypass causes integrity problems with non-Yoast plugins we didn't model.
- Phase 6 reveals the dropdown path picker is unusable for large content types; iterate to a searchable tree picker.
- Real usage reveals the per-change "manually edit" action is never used; cut it.
- 3+ tasks deviate from plan in any phase.
- User request.
