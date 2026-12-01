---
title: db-config-mode-source-flag
spec: database-config-mode
created: 2026-11-24
source: create-spec Phase 2 research agent (codebase, read-only)
---

> How an instance-level source flag survives each editor and save layer, every handle-only lookup, the missing-section block, alert UI reuse, and where the rebind belongs. Maker rulings supersede: rebinding is symmetric and reversible (D5).

# DB config mode: how an instance-level `source` flag would survive the editor and save paths, and where the rebind belongs

**Headline:** an unknown instance key does not survive load today. The pre-mount reconcile rebuilds every section instance from a fixed list of keys, at `src/lib/sectionsDataLayer.ts:232-237`. A `source: 'database'` key is therefore dropped before React mounts. Because config matching ignores the source, every flagged instance would also be silently bound to whichever config shares its handle, with no alert. Almost every later layer (data-layer CRUD, history, HiddenInput, PHP save, sanitizer, the Pro storage and walkers) does keep unknown keys. The exceptions are the two reconcile rebuilds, new-section creation, clipboard copy/paste, and the preview payload.

Background: `.context/praxis/research/db-config-mode-current-state.md` (written today) already maps config loading, render and preview for DB mode. It is not repeated here.

---

## 1. How section configs reach the editor today

**PHP**
- **Post editor:** `MetaBox::render` (`includes/MetaBox.php:57-119`) emits only `data-config` (line 73), which is `ConfigLoader::getConfigForPostType()`.
  - It emits **no `data-field-types`**, so the post editor's `sectionLists` is `{}` plus `__globalWrapper` (`src/main.tsx:165-176, 191-194`).
  - The stored `_sek_data` goes straight into the hidden input (line 116).
- **Config resolution:** `getConfigForPostType` (`ConfigLoader.php:~152-165`) → `assemblePostType` (214-239) → `resolveField` / `resolveHandles` / `resolveSectionFields` / `resolveFieldWithVisited` (253-349).
  - `rawSection($handle)` (105-108) reads `$this->sections[$handle]`, which is a **single namespace keyed by handle**.
  - There is no way to hold a DB and a theme config with the same handle. A duplicate handle today means "last file wins" (459-467).
- **Config editor:** `AdminPages.php:506/564` (`data-config`) and `:568` (`data-field-types {fieldTypes, sections}`).
- **Pro global-section edit page:** `section-editor-kit-pro/includes/AdminPages.php:330-449` builds a synthetic `section_content` sections field from `global.yaml`'s allowed sections. It also emits `data-field-types`.
  - It constructs `new \SEK\ConfigLoader(get_template_directory())` itself (line 353). The same happens at `Bootstrap.php:80` and `RestController.php:1568`, so none of these would see DB configs.

**TypeScript**
- `main.tsx` parses `data-config` and `data-field-types`, runs `reconcileValues` → `migrateAfterReconcile` → `migrateFieldsLevel` (204-242), then mounts.
- `App.tsx:176-212`: `FieldTypesProvider(enrichedSectionLists)` → `ConfigProvider` → `EditorStateProvider` → `HistoryProvider` → `ValidationProvider`.
- `src/lib/sectionLists.ts` `resolveSections` (64-89): a string means a named list or a lookup by handle across every list (`findByHandle`, first match wins). Arrays are inline objects or handle strings.

**Every handle-only lookup in TS.** Each would need a (source, handle) match:

| Site | Lookup |
|---|---|
| `sectionsDataLayer.ts:89` | `reconcileSections`, primary |
| `sectionsDataLayer.ts:96-104` | flat fallback across all `sectionLists` |
| `sectionsDataLayer.ts:312` | `children` items (not sections; leave as is) |
| `sectionsDataLayer.ts:639, 672, 677` | `findSectionConfigByPath` (add path) |
| `ConfigContext.tsx:39-48` | `getSectionConfig(handle)`: tree breadth-first, then flat over `sectionLists` |
| `ComponentCard.tsx:95` | **the instance→config binding the UI uses** (calls `getSectionConfig`) |
| `ComponentList.tsx:197` | calls `getSectionConfig` |
| `ChildrenField.tsx:96` | calls `getSectionConfig` |
| `ClipboardCard.tsx:36`, `ClipboardTab.tsx:74` | call `getSectionConfig` |
| `migrations/migrateSections.ts:80` | migration walker |
| `ValidationContext.tsx:164` | validation walk |
| `useGlobalSectionOrphanReconciliation.ts:129, 139` | orphan walk |
| `AddComponentButton.tsx:45, 56-57` | passes **only `config.handle`** to `addSection`, so the picked config's source is lost |
| `ComponentSelectorModal.tsx:263, 276` | React `key={section.handle}`; collides if both variants are listed |

**Where a (source, handle) lookup goes**
- One shared TS matcher, e.g. `matchSectionConfig(instance, candidates, sectionLists)`. There are 6+ callsites, so per the shared-helper lesson it should be factored once. It replaces the rows above.
- `getSectionConfig` should become `getSectionConfig(handle, source?)`.
- PHP needs a mirror helper used by `SectionDataSanitizer::findConfigByHandle` (286-294), `SectionRenderService` (~430-440, ~570-580), `DemoImporter::remapFields` (742-747) and Pro `SectionDescent::descendFields` (147-153).
- **Design gap the spec must close:** the editor only sees the candidates PHP puts in `field.sections`. For the rebind to work, the theme config has to be in the candidate list when the DB config is hidden or missing. Two options:
  - (A) PHP emits both variants. This needs picker disambiguation and fixes the `key` collision.
  - (B) PHP resolves each handle to one config: the visible DB config, otherwise the theme config. The editor then rebinds by handle.
- Under (B) the spec must also say what happens to an **unflagged (theme) instance whose theme config is shadowed by a DB config** with the same handle. The maker's model does not cover this.

---

## 2. Survival table: does an unknown instance key (`source`) survive?

| Layer | Survives today? | Evidence | Change needed |
|---|---|---|---|
| TS type `Section` | n/a | `types/index.ts:1395-1420` has `id, handle, templatePath?, order?, values?, lostValues?` | Add `source?: 'database'` to `Section` and to `SectionConfig` (1167-1191) |
| main.tsx parse (flat and `$sekWrapper`) | Yes | `main.tsx:102-146` | none |
| **`reconcileSection` (matched instance)** | **No, rebuilt from a fixed key list** | `sectionsDataLayer.ts:232-237`. **Also drops `order`**, an existing case of the same loss | Copy every stored key through (`...initialSectionValues`), then overwrite id/handle/templatePath/values, keep `lostValues` only if non-empty. Remove `source` only on rebind. |
| **`lostSectionStub` (no config anywhere)** | **No** | `sectionsDataLayer.ts:137-143` keeps only id/handle/order/templatePath/lostValues | Keep `source`. Otherwise a restored DB config can never rebind back. |
| `reconcileSections` matching | Source-blind | 89, 96-104 | Source-aware match plus the rebind (section 5) |
| Migrations, TS walker | Yes | `migrateSections.ts:206-209` spreads `...sectionInstance`; unchanged instances returned by reference | Matching at :80 must be source-aware |
| Migrations, TS runner | n/a (values level only) | `runner.ts:217-284` | none |
| Migrations, Pro PHP | Yes | `SectionDescent::setAtPath` writes only `values` / `lostValues` in place (`SectionDescent.php:280-281`); writes go through `writePostData` / `sanitizeDataToWrite` (`RestController.php:2655-2782`) | Matching is source-blind (147-153), so mass migration of a theme handle hits DB instances too. Needs a source-aware match. |
| `addSection` (new instance) | Not set | `createEmptySection` (543-556) and `createEmptyNestedSection` (562-574) copy only handle/templatePath; `findSectionConfigByPath` returns by handle only | Copy `config.source` onto the root instance in `createEmptySection`. `AddComponentButton` must pass the picked config (or its source) through. |
| `duplicateSection` | Yes | JSON deep clone; only `id` and `order` change (`sectionsDataLayer.ts:989-998`) | none |
| `moveSection` | Yes | splice; only `order` reassigned (1027-1033) | none |
| `updateField` | Yes | writes into `.values` (1047-1090) | none |
| `removeSectionLostValueWithPatches` | Yes | deletes one key in place (1252-1256) | none |
| Clipboard copy | **No** | `ComponentCard.tsx:133` posts only `section.handle` + `section.values`; REST args `section_handle` / `section_data` (`free RestController.php:69-102`); table columns `id, user_id, section_handle, section_data, created_at` (`ClipboardRepository.php:71, 183-188`); `ClipboardEntry` type (`types/clipboard.ts`) | Add `section_source`. Either a new column (no upgrade routine exists; the table is only created on activation) or a body param. |
| Clipboard paste | **No** | `ClipboardTab.tsx:73-76` uses `getSectionConfig(entry.section_handle)` → `onSelect` → `addSection(...)`, a fresh `createEmptySection`; the overlay copies only keys already in `values` (921-927) | Resolve the config by (source, handle); creation then copies the source. The allowed-gating at `ClipboardTab.tsx:38, 128` is by handle. |
| Undo/redo | Yes | Immer patches of whole objects (`EditorStateContext.tsx:171-291`, `applyPatches` ~300-305) | none (if the rebind is pre-mount it is never in history) |
| HiddenInput | Yes | `JSON.stringify(values)` (`HiddenInput.tsx:162-171`) | none |
| Preview fragment payload | No, but harmless | Sends only `{id, templatePath, handle, values}` (`usePreview.ts:194-199`); reconcile sets `templatePath` from the bound config, so a rebind updates it | none |
| PHP `PostMeta::save`, `unfiltered_html` raw path | Yes | Raw bytes stored (`PostMeta.php:85-88`) | none |
| PHP `SectionDataSanitizer::sanitize` | Yes, in-place; only `values` is rewritten | `SectionDataSanitizer.php:164-181`. It does **not** limit instance keys to `{id, handle, templatePath, values, order, lostValues}`; it never touches non-`values` keys, so `source`, `templatePath` and `lostValues` are stored **unsanitised** | Allowlist/normalise `source` to `'database'` or unset at this boundary. Matching at 170 must be source-aware. |
| `conservativeSanitize` | Yes | Recursive map, keys kept, strings `wp_kses_post` (260-278) | none |
| DemoImporter | Yes | in-place `remapFields` (707-760) | Matching is source-blind (742-747). DB-seeded demo fixtures must carry `source` or the importer must stamp it. |
| Pro global sections storage | Yes | raw `wp_json_encode(section_data)` (`GlobalSectionsRepository.php:225, 314-319`); edit page round-trips `section_content` via `global-sections-edit.js:86` | The edit page's TS reconcile is the same `main.tsx` path, so the same fix covers it. The PHP loader at `AdminPages.php:353` must become the shared loader. |
| Pro global sanitize | Yes | wraps in a synthetic `sections` field, in place (`RestController.php:2803-2849`) | source-aware match |
| Pro global render | Data only | `sek/render_global_section` deep-clones `section_data` (`Bootstrap.php:116-127`); `renderPageInstance` uses `$resolvedSection['templatePath']` (`SectionRenderService.php:~660-677`) | none |
| Pro UsageIndexer / SectionWalker | Read-only, keys ignored | `UsageIndexer.php:58-160` (duck-typed `isSectionArray`); `SectionWalker.php:51-80`; usage table keyed by `section_identifier VARCHAR(64)` (`UsageTable.php:42-52`) | DB and theme instances of the same handle are counted together. Usage counts would need a source column. |
| REST render-content and Yoast | Read-only | `free RestController.php:295-317` → `SectionRenderService::render` / `descendFields`; Yoast posts `window.sekCurrentValues` (`App.tsx:79-82`, `integrations/yoast/index.ts:121-126`) | source-aware match for parity |

**Discrepancy with the maker's model.** "Rendering uses only saved data (no config at render)" is not true today. `SectionRenderService::renderPage` and `render` look up the config by handle, **skip instances whose handle is not in the config**, and let the **config's `templatePath` win** over the stored one (~570-583, ~430-450). Only Pro global sections render from saved data alone.

**Config editor leak.** If a DB `SectionConfig` carrying the programmatic `source` key is loaded into the config editor, `ConfigTransformer::preserveUntransformedKeys` (`ConfigTransformer.php:322-350`) passes it through to disk. Add `source` to `EDITOR_ONLY_KEYS` (line 43).

---

## 3. The existing missing-section block

- **Editor:** `ComponentCard.tsx:95-118`.
  - When `getSectionConfig(section.handle)` returns undefined, it renders a collapsed accordion header only: red `editorStrings.unknownSectionType(handle)` → "Unknown section type: {handle}" (`strings/editor.ts:51`).
  - Handle-reference items get a muted variant (102-107).
  - There is no body, no actions (no delete), and no InactiveFieldsPanel.
- **When it triggers:** reconcile has turned the instance into a `lostSectionStub` (`sectionsDataLayer.ts:110-115, 132-144`; `main.tsx:207` passes `preserveLostValues=true`).
- **Clipboard variant:** `ClipboardCard.tsx:39-40, 79-80, 97` shows `unknownSectionTypeShort` (`editor.ts:93`) and disables Paste.
- **Tests:** `ComponentCard.test.tsx:118-127`, `ChildrenField.test.tsx:612`, `ClipboardCard.test.tsx:98`.
- **Front end:** no missing-section block; orphans are skipped silently.

---

## 4. Per-section alert UI that can be reused

- **`InactiveFieldsPanel`** (`InactiveFieldsPanel.tsx:146-200`): info-styled collapsed accordion rendered by `ComponentBody.tsx:139-141`. This is the closest "informational, non-error" styling.
- **`GlobalSectionField` orphan alert** (`fields/GlobalSectionField.tsx:102-118`): an inline bordered alert with `AlertTriangle` and a title plus hint. This is the best template for a "rebound to theme config" banner; use warning or info tone, not destructive.
- **Header badge pattern:** the "Inline" badge at `ComponentCard.tsx:197-204`.
  - It is needed because `ComponentBody` only mounts when the accordion is open (Radix `AccordionContent` has no `forceMount`; see the header of `tests/e2e/free/inactive-fields.spec.ts`).
  - A banner inside the body alone would be invisible on load.
- **Toast drain:** `useMigrationFailureDrain` (`hooks/useMigrationFailureDrain.ts:34-49`), fed by the buffer in `lib/migrations/failures.ts` (`appendFailure`, plus `drainFailures` using `splice(0)` for StrictMode safety). It is wired at `App.tsx:94`, and `<Toaster/>` is mounted first (`App.tsx:192-202`).
- **Post-mount rule** (lesson `post-mount-async-reconciliation`): the transformation stays pre-mount and synchronous; the UI surfacing drains in a post-mount `useEffect`. Toasts or state set before mount reach no subscriber.

**Recommendation**
- Add `src/lib/configRebinds.ts`, a module buffer mirroring `failures.ts`: `appendRebind({sectionId, handle})`, `drainRebinds()`.
- Fill it inside the pre-mount reconcile.
- Add `useConfigRebindDrain()` in `AppContent` next to `useMigrationFailureDrain`. It drains into a small context holding a `Set<sectionId>`, optionally plus one summary toast.
- `ComponentCard` shows a header badge and `ComponentBody` shows a dismissible banner.
- Do **not** put a transient marker key on the instance. It would reach HiddenInput and `_sek_data`, which is exactly the editor-only-key leak the lossless-transform lesson warns about.

---

## 5. Where the rebind should happen, and dirty/undo

- **Inside the pre-mount reconcile, not in a post-mount hook.** A hook runs after `reconcileValues`, which by then has either:
  - bound the flagged instance to the wrong config by handle and dropped the flag, or
  - turned it into a stub with all its values moved into lostValues.
- Concretely: in `reconcileSections` (`sectionsDataLayer.ts:87-117`), apply the source-aware match.
  - Flagged instance with no visible DB candidate but a theme candidate: reconcile against the theme config, delete `source`, and append a rebind record. Record the id after `reconcileSection` assigns it, because a missing id gets generated at 233.
  - Neither exists: keep the stub path, with `source` kept.
- Because `reconcileFields` recurses into `reconcileSections` for every `sections` field at any depth (276-280, tabs 334-390), one fix point covers tabs, sections nested inside a section, and the Pro global edit page. That matches the recursive-descent lesson.
- `migrateFieldsLevel` runs afterwards (`main.tsx:237`), so the theme config's migrations apply to rebound instances.
- **Non-undoable:** reconcile output is the `useState` initial value (`EditorStateContext.tsx:149`), and the history manager starts empty (`HistoryContext.tsx:29`). This is the same class as reconcile and migrations, a load-time normalisation (a "recovery surface" in data-layer-context-flow).
- **Dirty state:** SEK has no unsaved-changes tracking. `rg` finds no beforeunload outside `preview.ts:418`.
  - HiddenInput writes the rebound JSON on mount (`HiddenInput.tsx:166-171`). WordPress's classic-editor change detection does not watch that input, and `PostMeta` skips autosaves (`PostMeta.php:48`).
  - So the rebind persists only when the user saves. Until then it is re-derived and re-alerted on every load (idempotent).
  - Once saved, the instance is permanently theme-bound. If the DB config is later restored it will not rebind back. The spec should accept or reject that one-way behaviour.

---

## 6. Test plan

**Vitest**
- `src/lib/sectionsDataLayer.test.ts`
  - Extend `reconcileSections` (128+), "Lost Sections" (499+) and `reconcileValues` sections/tabs (2971+, 3571+).
  - Pin unknown-key and `source` pass-through, and add an `order` regression.
  - Cover the rebind (DB missing or hidden plus theme present → flag removed, values reconciled against the theme, record buffered).
  - Neither present → stub keeps `source`.
  - DB present → flag kept and bound to the DB config.
  - An unflagged instance never binds to a DB config.
  - Repeat at depth: tabs → sections, and sections inside a section.
- `addSection` (728+, 3829+): a new instance carries `config.source`.
- `duplicateSection` (1256+) and `moveSection` (1372+): the key survives.
- `WithPatches` (2760+): undo restores the flag.
- `migrateSections.test.ts`: source-aware match.
- `ConfigContext.test.tsx`: `getSectionConfig(handle, source)`.
- `ValidationContext.test.tsx`: source-aware validation.
- `useMigrationFailureDrain.test.ts` is the model for a new `useConfigRebindDrain` test, including the StrictMode test (total alerts equals rebinds).
- `ComponentCard.test.tsx`: badge and banner render; unknown-section path unchanged.
- `ClipboardTab.test.tsx` / `ClipboardCard.test.tsx` / `clipboardApi.test.ts`: source carried through copy and paste.
- `HiddenInput.test.tsx`: key serialised.
- Integration: `src/components/Reconciliation.integration.test.tsx` and `src/contexts/EditorStateContext.test.tsx` (full provider tree, per data-layer-context-flow).

**PHPUnit**
- `SectionDataSanitizerTest.php`: add instance-key pass-through and `source` normalisation. Revisit `test_orphan_instance_left_untouched` (387) if render stops being config-driven.
- `PostMetaTest.php`: both the `unfiltered_html` path and the sanitised path keep `source`.
- `ClipboardRepositoryTest` / `RestControllerTest`.
- `DemoImporterTest`, `SectionRenderServiceTest`.
- Pro: `Migrations/SectionDescentTest`, `RestEndpointsDescentTest`, `GlobalSectionsRepositoryTest`, `SanitizationWiringTest`, `SectionWalkerTest`.
- If walkers on both sides change, add a TS/PHP walker parity table (cross-source walker symmetry).

**E2E** (Layer 1 UI plus Layer 2 readback; per-test throwaway post per fixture-isolation; model: `tests/e2e/free/inactive-fields.spec.ts`, `migrations-section-top-of-page.spec.ts`, `utils/parseHiddenInputWrapper.ts`)
- Seed `_sek_data` with a `source:'database'` instance whose DB config is hidden, plus a theme config for the same handle. Fixtures go in `tests/e2e/fixtures/`; the mu-plugin filter is at `tests/e2e/mu-plugin/sek-e2e-fixtures.php:136`.
- Layer 1: the badge is visible on the collapsed card and the banner shows on expand.
- Layer 2: after save and reload, the stored JSON's instance has no `source`, its values are intact, and no alert appears.
- Also a "DB present" case (flag round-trips unchanged), a "neither" case (unknown-section block, and the stub keeps `source`), and a clipboard case extending `spot-check-clipboard-between-pages.spec.ts`.
- Rebuild the bundle before running (bundle-rebuild lesson).

---

## Risks

1. **Silent rebind today.** Without any change, handle-only matching plus the key list in `reconcileSection` already removes every flag on the first load and binds to whichever config matches the handle, with no alert. The reconcile fix is a precondition, not an add-on.
2. **XSS through orphan-skip.** The sanitizer leaves instances it cannot match completely unsanitised (`SectionDataSanitizer.php:172-176`), which is safe today only because render skips them too. If render becomes saved-data-only, or the server cannot see DB configs, values posted by users without `unfiltered_html` reach the front end unsanitised. Orphans would need `conservativeSanitize`. Also, any instance-level `source` string is stored raw today.
3. **Sanitising against the wrong config.** A server-side handle-only match could sanitise a DB instance against the theme config's field types (for example `text` vs `wysiwyg`). The PHP matcher must be source-aware.
4. **Pro builds its own theme-only loaders** (`Bootstrap.php:80`, `AdminPages.php:353`, `RestController.php:1568`). Global-section editing, mass migration and allowed-handle validation (`RestController.php:147-205`) would not see DB configs.
5. **Usage index and mass migration are keyed by handle only.** DB and theme variants are conflated, and theme migrations would apply to DB instances.
6. **Clipboard schema change.** No DB upgrade routine exists; the table is only created on activation.
7. **Adjacent bug.** `global-sections-edit.js:63-86` reads `parsedValues['section_content']` without unwrapping `$sekWrapper`. If top-level lostValues ever appear on that page, it saves `[]`.
8. **Picker duplicates and React key collisions** (`ComponentSelectorModal.tsx:263, 276`) if both variants are listed (option A).
9. **Config editor would write `source` to disk** unless it is added to `ConfigTransformer::EDITOR_ONLY_KEYS`.
10. **Children are out of scope.** `children` items are rebuilt by the same `reconcileSection` (`sectionsDataLayer.ts:315`), but under the maker's model they never carry the flag. The key pass-through change affects them harmlessly.

