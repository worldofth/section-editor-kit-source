# Rename Ledger — Pro Plugin (`section-editor-kit-pro/includes/Strings.php`)

Every rename from a `Strings::oldMethod()` static method to a `Strings::get('newRoleKey')` array
entry, recorded per the naming-convention doc's rule 6. One row per migrated method. Complete at
28 rows in a single task — srf-5-1 — closing the pro plugin's `Strings` reshape (mirroring the
free plugin's three-slice reshape, srf-4-1/4-2/4-3, in one pass since Phase 5 is not split into
vertical slices).

Key uniqueness note: because `Strings::get()` is a flat lookup over the merged `entries()` map
(not group-qualified), every key in this ledger was confirmed unique across the full 28-key
`entries()` map before being finalized (`rg -oP "^\s*'\K[a-zA-Z0-9_]+(?='\s*=>)" Strings.php | sort
| uniq -d` returns empty; distinct-key count is 28). This uniqueness scope is `SEKPro\Strings`'s
own merged `entries()` map — a wholly separate class/namespace from the free plugin's `SEK\Strings`
(`use ArrayRegistry` is per-class, so `Strings::get()` calls never cross the plugin boundary), so
this ledger does not need cross-checking against `rename-ledger-free.md`'s 108 keys.

## srf-5-1 — All 28 pro methods, single task (no vertical-slice split)

### Group 1 — version-compat fallback guard (section-editor-kit-pro.php)

| Old method | New role key | Group | Why the name is role, not wording |
|---|---|---|---|
| `versionGuardNotice(string $required)` | `versionGuardNotice` (closure) | version guard | The one parameterized pro method; already role-named (the version-compat deactivation-guard notice, fired only when free is missing or too old). Parameterized — stored as a closure keeping `sprintf(__(...))` and its `%s` inline. No change needed. |

### Group 2 — Bootstrap global.yaml guard notice

| Old method | New role key | Group | Why the name is role, not wording |
|---|---|---|---|
| `sectionEditorKitProLabel()` | `sectionEditorKitProLabel` | global.yaml guard | Already role-named (the product-name label prefixed to the guard notice). No change needed. |
| `globalSectionsDisabledNotice()` | `globalSectionsDisabledNotice` | global.yaml guard | Already role-named (the disabled-feature notice shown when global.yaml is invalid); the trailing colon/space is preserved verbatim inside the literal — the caller appends a dynamic `$errorMessage`. No change needed. |

### Group 3 — AdminPages capability check

| Old method | New role key | Group | Why the name is role, not wording |
|---|---|---|---|
| `insufficientPermissions()` | `insufficientPermissions` | capability check | Already role-named (the shared denial message across all four `render*Page()` methods' capability guards). No change needed. |

### Group 4 — Section Usage page

| Old method | New role key | Group | Why the name is role, not wording |
|---|---|---|---|
| `sectionUsageLabel()` | `sectionUsageLabel` | Section Usage page | Already role-named (shared by the submenu page/menu titles and the page `<h1>`). No change needed. |
| `rebuildIndexDescription()` | `rebuildIndexDescription` | Section Usage page | Already role-named (the orienting paragraph above the rebuild button). No change needed. |
| `rebuildSectionUsageButton()` | `rebuildSectionUsageButton` | Section Usage page | Already role-named (the rebuild-index button label). No change needed. |

### Group 5 — Mass Migration page

| Old method | New role key | Group | Why the name is role, not wording |
|---|---|---|---|
| `massMigrationLabel()` | `massMigrationLabel` | Mass Migration page | Already role-named (shared by the submenu titles and the page `<h1>`). No change needed. |
| `massMigrationDescription()` | `massMigrationDescription` | Mass Migration page | Already role-named (the orienting paragraph under the page `<h1>`). No change needed. |

### Group 6 — Global Sections list page

| Old method | New role key | Group | Why the name is role, not wording |
|---|---|---|---|
| `globalSectionsLabel()` | `globalSectionsLabel` | Global Sections list | Already role-named (shared by the submenu titles and the list page `<h1>`). No change needed. |
| `addNewLabel()` | `addNewLabel` | Global Sections list | Already role-named (the page-title-action "Add New" link, same role shape as the free plugin's list-table `addNewLabel`, but scoped to this class's own `entries()` map so no collision applies). No change needed. |
| `globalSectionSaved()` | `globalSectionSaved` | Global Sections list | Already role-named (the post-save success notice on `?notice=saved`). No change needed. |
| `noGlobalSectionsDefinedYet()` | `noGlobalSectionsDefinedYet` | Global Sections list | Already role-named (the empty-state message when no rows exist). No change needed. |
| `nameColumnHeader()` | `nameColumnHeader` | Global Sections list | Already role-named (the Name column header). No change needed. |
| `categoryColumnHeader()` | `categoryColumnHeader` | Global Sections list | Already role-named (the Category column header). No change needed. |
| `updatedAtColumnHeader()` | `updatedAtColumnHeader` | Global Sections list | Already role-named (the Updated At column header). No change needed. |
| `actionsColumnHeader()` | `actionsColumnHeader` | Global Sections list | Already role-named (the Actions column header). No change needed. |
| `editLabel()` | `editLabel` | Global Sections list | Already role-named (the per-row Edit link label). No change needed. |

### Group 7 — Global Sections edit page

| Old method | New role key | Group | Why the name is role, not wording |
|---|---|---|---|
| `globalSectionNotFound()` | `globalSectionNotFound` | Global Sections edit | Already role-named (the `wp_die()` message when an edit-mode id doesn't resolve). No change needed. |
| `addNewGlobalSectionTitle()` | `addNewGlobalSectionTitle` | Global Sections edit | Already role-named (the create-mode page `<h1>`). No change needed. |
| `editGlobalSectionTitle()` | `editGlobalSectionTitle` | Global Sections edit | Already role-named (the edit-mode page `<h1>`, shared with the hidden submenu's page_title/menu_title — the docblock note on this being a shared-surface string is preserved on the array entry). No change needed. |
| `saveGlobalSectionButton()` | `saveGlobalSectionButton` | Global Sections edit | Already role-named (the form's submit-button value). No change needed. |

### Group 8 — DocsHelpTabs

| Old method | New role key | Group | Why the name is role, not wording |
|---|---|---|---|
| `docsHelpTabTitle()` | `docsHelpTabTitle` | DocsHelpTabs | Already role-named (the shared tab title across all four premium Help tabs). No change needed. |
| `docsFullGuideLabel()` | `docsFullGuideLabel` | DocsHelpTabs | Already role-named (the shared "Full guide →" link label). No change needed. |
| `docsSectionUsageTabContent()` | `docsSectionUsageTabContent` | DocsHelpTabs | Already role-named (the Section Usage screen's Help-tab paragraph). No change needed. |
| `docsMassMigrationTabContent()` | `docsMassMigrationTabContent` | DocsHelpTabs | Already role-named (the Mass Migration screen's Help-tab paragraph). No change needed. |
| `docsGlobalSectionsListTabContent()` | `docsGlobalSectionsListTabContent` | DocsHelpTabs | Already role-named (the Global Sections list screen's Help-tab paragraph). No change needed. |
| `docsGlobalSectionsEditTabContent()` | `docsGlobalSectionsEditTabContent` | DocsHelpTabs | Already role-named (the hidden Global Sections edit screen's Help-tab paragraph). No change needed. |

**Row count this task: 28. Ledger total: 28 rows — the pro reshape's rename ledger is complete in
a single task, mirroring the free plugin's ledger shape (`rename-ledger-free.md`) but with no
multi-slice split.**
