# Research findings — inactive-fields-and-migrations

Five codebase analyses conducted during Phase 2 of the spec dialogue. Findings are summarised here as a single artefact so they can be referenced from the spec or future plan/task authoring without re-running the agents.

---

## 1. Top-level lostValues persistence gap

**Persisted shape (fields-based config):** flat `Record<string, Field>` JSON object in the hidden input (`_wce_data` post meta).

**Lost-values present?** No — gap confirmed.

**Call chain:**
- [src/main.tsx:118](../../../../src/main.tsx#L118) — `reconcileValues()` is called pre-mount; only `.values` is destructured. `lostValues` is discarded.
- [src/lib/sectionsDataLayer.ts:158-165](../../../../src/lib/sectionsDataLayer.ts#L158-L165) — `reconcileValues()` returns `{ values, lostValues }` (a wrapper around `reconcileFields()` that treats the flat record as a virtual section).
- [src/components/HiddenInput.tsx:155](../../../../src/components/HiddenInput.tsx#L155) — serialises only `values`; lostValues never reach the hidden input.
- [site/web/app/plugins/wp-component-editor/includes/PostMeta.php:47](../../../../site/web/app/plugins/wp-component-editor/includes/PostMeta.php#L47) — PHP persistence is the raw JSON string; no PHP-side reconstruction.

**Gap:** top-level lostValues are computed correctly but never reach persistence. Closing this gap is a prerequisite for any top-level inactive-fields UI surface.

**Existing test coverage:** [src/lib/sectionsDataLayer.test.ts:3120-3153](../../../../src/lib/sectionsDataLayer.test.ts#L3120-L3153) already validates that orphans are detected at the reconciler — the bug is purely in persistence/recovery, not in detection.

**Contrast with sections-based model:** persists correctly. `Section.lostValues` is defined at [src/types/index.ts:1335](../../../../src/types/index.ts#L1335) and serialised recursively by `HiddenInput` at [src/components/HiddenInput.tsx:111-117](../../../../src/components/HiddenInput.tsx#L111-L117).

---

## 2. Section usage indexer (premium) — API surface

**Location:** `site/web/app/plugins/wp-component-editor-pro/includes/`.

**Core files:**
- `UsageIndexer.php` — main indexing logic; hooks `save_post` priority 11.
- `SectionWalker.php` — pure PHP tree-walker; extracts usage tuples from decoded `_wce_data`.
- `UsageTable.php` — DB schema (`wp_wce_section_usage`).
- `UsageTableContract.php` — registry descriptor.
- `GlobalSectionsRepository.php` — affected-pages queries.
- `RestController.php` — REST endpoints.
- `AdminPages.php` — admin UI registration.

**Key API for mass migration:**

```php
$repo = new GlobalSectionsRepository();
$pages = $repo->findAffectedPagesByHandle('hero');
// Returns: [{id: int, title: string, edit_url: string}, ...]
```

**REST equivalent:** `GET /wce/v1/sections/{handle}/usage`.

**Content-type query gap:** the indexer does NOT track post types. For content-type mass migration, fall back to:
```php
get_posts(['post_type' => $type, 'post_status' => 'publish', 'posts_per_page' => -1]);
```

**Rebuild endpoint:** `POST /wce/v1/usage/rebuild` (manage_options-gated; batched via offset/batch_size params; full table scan; no incremental).

**Staleness model:** auto-updates on `save_post` priority 11; trash/unpublish deletes rows; invalid JSON skips. No "last indexed" timestamp exposed by current REST endpoints, but per-row `updated_at` column exists — small extension for the mass migration admin page.

**UI precedent:** Section Usage admin page at `admin.php?page=wce-pro-section-usage` already implements the rebuild button + React island pattern that the mass migration admin page should mirror.

**Test coverage:** `UsageIndexerTest.php`, `SectionWalkerTest.php`, `RestControllerTest.php` all in the premium plugin's `tests/` directory.

---

## 3. PreviewController fragment mode — popup feasibility

**Endpoint:** `POST /wce-preview/{postId}/fragments`.

**In-band data: YES.** The endpoint accepts a POST body with `{ sections: [{id, templatePath, handle, values}] }` and renders each section with the caller-provided values. Post meta is NOT consulted in fragment mode — exactly the contract the per-change preview popup needs.

**Schema:**
```typescript
interface PreviewSectionData {
  id: string                          // required (UUID)
  templatePath: string                // required (e.g., "blocks.hero")
  handle: string                      // optional in endpoint
  values: Record<string, unknown>     // field values to render with
}
```

**Response:** `{ fragments: { "section-id-1": "<div>...</div>", ... } }`.

**Degradation:** disallowed template paths and template render errors return styled red error divs inside the fragments object; HTTP 200 always. Per-section failure does not abort the response.

**Security:** WP REST nonce in `X-WP-Nonce` header; `current_user_can('edit_post', $postId)`.

**Test coverage:** [PreviewControllerTest.php](../../../../site/web/app/plugins/wp-component-editor/tests/PreviewControllerTest.php) pins auth, payload validation, single/multi-section rendering, disallowed paths, render errors, mixed valid/invalid.

**Verdict: fully feasible** — popup can call the existing endpoint with no plugin changes.

---

## 4. Config-editor v2 extension surface

**Editor layout:** the editor is structured in `src/`. Section accordion at [src/components/ComponentCard.tsx](../../../../src/components/ComponentCard.tsx); field layout with Content/Options tab split at [src/components/ComponentBody.tsx:103-158](../../../../src/components/ComponentBody.tsx#L103-L158). Tabs are added dynamically when needed.

**Round-trip mechanism:** Symfony YAML via [ConfigLoader.php:23](../../../../site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php#L23) and [ConfigFileManager.php:36, :211](../../../../site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php#L36). Round-trip dump uses `Yaml::dump($data, PHP_INT_MAX, 2, Yaml::DUMP_COMPACT_NESTED_MAPPING | Yaml::DUMP_EMPTY_ARRAY_AS_SEQUENCE)` for full block-style fidelity.

**Bidirectional transformation:** [ConfigTransformer.php](../../../../site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php) — `editorToConfig()` and `configToEditor()`. Arrays of objects (validation rules, repeater sub-fields) use `_id` UUID wrapping in the editor, stripped on save. Migrations array follows the identical pattern.

**Repeater UI precedent:** [src/components/fields/RepeaterField.tsx](../../../../src/components/fields/RepeaterField.tsx) — exact precedent for the migrations list UI (`_id` stamping, drag/reorder via dnd-kit, EntryCard with confirm-delete).

**Path picker:** no existing picker. Nearest analogues: `SectionPickerField` (modal-based section picking via `ComponentSelectorModal`), and `ChildrenField` (inline modal-based section creation). For v1 use a dropdown of dotted-path strings derived from walking the current section/content-type config; defer searchable tree picker to a later iteration.

**Config awareness:** sections/content types receive their config via `ConfigContext` (`useConfig()` hook) at [src/contexts/ConfigContext.tsx](../../../../src/contexts/ConfigContext.tsx). `getSectionConfig(handle)` provides the full `SectionConfig` for the section's own field tree — the path picker walks this.

**Schema extension points:**
- [component.schema.json:488+](../../../../site/web/app/plugins/wp-component-editor/schemas/component.schema.json#L488) — add `migrations` to `SectionConfig` definition.
- [post-type.schema.json:417+](../../../../site/web/app/plugins/wp-component-editor/schemas/post-type.schema.json#L417) — add `migrations` to `PostTypeConfig` definition.
- Schemas are generated from TypeScript types via `npm run generate:schema` — TS types in `src/types/index.ts` are the source of truth; do not hand-edit JSON schemas.

**PHP validation flow:** `ConfigLoader` does not validate against a schema; it reads known top-level keys (`fields`, `sections`, `preview`, `previewDebounce`) and silently ignores others — so adding `migrations:` is safe from a backwards-compatibility perspective. `ConfigTransformer` requires `transformMigrationsToConfig()` and `transformMigrationsToEditor()` helpers added (mirror the existing validation transformers).

**Test extensions needed:** `ConfigTransformerTest.php` for round-trip cases; Playwright spot-checks for save-and-reload of edited migrations.

---

## 5. Dotted-path collision check

**Existing dotted-key sites:** [src/lib/sectionsDataLayer.ts:319, :341, :354](../../../../src/lib/sectionsDataLayer.ts#L319) — used exclusively in the tabs branch of `reconcileFields` for lostValues prefixing.

**Format:** `${fieldHandle}.${tabHandle}.${innerKey}` (three levels, `.` delimiter).

**Test pins:** `my_tabs.seo.meta_title`, `my_tabs.content.old_subtitle` ([sectionsDataLayer.test.ts:1847, :1886](../../../../src/lib/sectionsDataLayer.test.ts#L1847)).

**Handle character constraint:** [component.schema.json:507](../../../../site/web/app/plugins/wp-component-editor/schemas/component.schema.json#L507) — `handle` is `type: string` with NO pattern constraint. `.` is technically allowed today.

**Resolution adopted:** add `pattern: ^[a-zA-Z_][a-zA-Z0-9_-]*$` to the `handle` field in both JSON schemas. Reserves `.` as the path delimiter. Existing configs to be lint-checked in Phase 1 for compliance.

**`Path` ↔ dotted-string converter:** does NOT exist. Migration feature must add `pathToDotted` / `dottedToPath` utilities on both TS and PHP sides as part of the shared parity surface.

---

## Cross-cutting implications

1. **Phase 1 is foundational** — the persistence gap fix, handle pattern constraint, and path utility are all required before any UI or runner work begins. None of these is large, but all are prerequisites.
2. **The architecture is largely already in place.** The mass migration premium plumbing reuses the existing indexer, the existing PreviewController, and the existing admin-page pattern. New work is in: the path picker (modest UX), the migrations editor surface (mechanical), the TS + PHP runners (focused), the mass migration admin page (substantial but pattern-following).
3. **Schema parity discipline** between TS and PHP migration runners is narrower than first feared — three contracts pinned by one shared fixture file, not "two implementations of the reconciler."
