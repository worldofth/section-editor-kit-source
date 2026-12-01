---
title: "Reconciliation Flow: Config vs Stored Data Alignment"
type: flowchart
status: outdated
created: 2026-02-06
updated: 2026-11-25
spec:
changelog:
  - date: 2026-02-06
    reason: Initial creation from codebase analysis
  - date: 2026-02-13
    reason: "Add tabs branch to reconcileFields and createEmptyValues handling for tabs/repeater"
  - date: 2026-03-12
    reason: "Add reconcileValues() entry point for fields-based config model; add sections-type branch to reconcileFields CHECK_TYPE; update IS_RECURSIVE_TYPE to include sections"
  - date: 2026-05-06
    reason: "Add Template-Side Reconciliation (PHP) section documenting the do_action_ref_array hook contract and orphan/premium-inactive silent-skip paths"
  - date: 2026-05-07
    reason: "Full-spec review (pa-review-full L4): verified currency post-Phase-9.5. The synchronous-reconciler invariant held across pa-9-5 (orphan detection runs as a post-mount async hook, not inside reconcileFields/reconcileSections) and pa-9.5-1 (extractSections adapter sits at the indexer layer, not the reconciler). Diagram is current; no node changes were required."
  - date: 2026-11-24
    reason: "psl-1-4: the entry call moved from main.tsx to initSectionEditors() in src/editor/bootstrap.tsx; the section lists feeding reconcile now come from getSectionLists(base) (editor registries) while the descent is unchanged. The children branch of reconcileFields now shares reconcileSections' all-lists fallback through one private helper findInstanceSectionConfig. With no list registered (the free build) an unmatched saved __global_wrapper__ section is a preserved lost-value stub, which is the existing 'Orphaned sections become stubs' path. Mermaid parse check: fence diff read by the documentation step, render not run (maker runs it)."
  - date: 2026-11-25
    reason: "Status changed to outdated (psl-2-review finding L6). The body names pre-brand `wce` files and hooks (e.g. `partials/wce-section.blade.php`, `wce-sections.blade.php`, `wpce/render_global_section`, `wp-component-editor-pro/includes/Bootstrap.php`); the current names are `sek-section.blade.php`, `sek-sections.blade.php`, `sekeditor/render_global_section` and `section-editor-kit-pro/includes/Bootstrap.php`. Front matter only, no fence change; the rewrite is deferred to the backlog through psl-6-4 (follow-up.md) (psl-2-review sign-off, 2026-11-25)."
---

# Reconciliation Flow: Config vs Stored Data Alignment

Reconciliation runs once before React mounts (`initSectionEditors()` in `src/editor/bootstrap.tsx`, called from `src/main.tsx`; the section lists it reconciles against come from `getSectionLists(base)`, which merges lists registered through the editor registries over the base lists) to align stored data with the current YAML-derived config. There are two entry points depending on the config model: `reconcileSections()` for the sections-based model (root data is `Section[]`), and `reconcileValues()` for the fields-based model (root data is a flat `Record<string, Field>`). Both ultimately delegate to `reconcileFields` for per-level reconciliation. It handles config changes that occurred between page loads: new fields get defaults, removed fields move to `lostValues`, and recovered fields are restored from `lostValues`. Children, tabs, and sections fields are reconciled recursively. The `createEmptyValues` helper also handles tabs (building a `TabsValue` with empty sub-values per tab) and repeater fields (empty string default).

## Top-Level Entry: reconcileValues()

This is the entry point for the fields-based config model. It treats a flat `Record<string, Field>` as a "virtual section" and delegates directly to `reconcileFields`.

```mermaid
flowchart TD
    START_RV(["reconcileValues(initialValues, fieldConfigs, preserveLostValues)"])

    START_RV --> DELEGATE_RF["reconcileFields(initialValues,<br/>undefined, fieldConfigs, preserveLostValues)"]
    DELEGATE_RF --> RETURN_RV(["Return { values, lostValues }"])

    classDef start fill:#e0f2fe,stroke:#0284c7,stroke-width:2px,color:#0c4a6e
    classDef process fill:#f0fdf4,stroke:#16a34a,stroke-width:1px,color:#14532d

    class START_RV,RETURN_RV start
    class DELEGATE_RF process
```

## Top-Level Entry: reconcileSections()

```mermaid
flowchart TD
    START(["reconcileSections(initialValue, sectionConfigs, preserveLostValues)"])

    START --> LOOP_SECTIONS["For each section in initialValue"]

    LOOP_SECTIONS --> FIND_CONFIG{"Config exists for<br/>section.handle?"}

    FIND_CONFIG -->|Yes| RECONCILE_ONE["reconcileSection()<br/>Align this section with its config"]
    FIND_CONFIG -->|No| CHECK_PRESERVE{"preserveLostValues<br/>is true?"}

    CHECK_PRESERVE -->|Yes| FLATTEN["flattenSectionToLostValues()<br/>Collapse all values + lostValues<br/>into single lostValues object"]
    CHECK_PRESERVE -->|No| DROP["Drop section entirely"]

    FLATTEN --> HAS_LOST{"lostValues<br/>non-empty?"}
    HAS_LOST -->|Yes| KEEP_STUB["Keep as stub section<br/>(id, handle, order, lostValues only)"]
    HAS_LOST -->|No| DROP

    RECONCILE_ONE --> PUSH_RESULT["Push to result[]"]
    KEEP_STUB --> PUSH_RESULT
    DROP --> NEXT_SECTION

    PUSH_RESULT --> NEXT_SECTION{"More sections?"}
    NEXT_SECTION -->|Yes| LOOP_SECTIONS
    NEXT_SECTION -->|No| RETURN(["Return result[]"])

    classDef start fill:#e0f2fe,stroke:#0284c7,stroke-width:2px,color:#0c4a6e
    classDef decision fill:#fff7ed,stroke:#ea580c,stroke-width:2px,color:#9a3412
    classDef process fill:#f0fdf4,stroke:#16a34a,stroke-width:1px,color:#14532d
    classDef discard fill:#fef2f2,stroke:#dc2626,stroke-width:1px,color:#991b1b

    class START,RETURN start
    class FIND_CONFIG,CHECK_PRESERVE,HAS_LOST,NEXT_SECTION decision
    class RECONCILE_ONE,FLATTEN,KEEP_STUB,PUSH_RESULT,LOOP_SECTIONS process
    class DROP discard
```

## Per-Section: reconcileFields()

This is the core logic that runs at each level of the hierarchy. It rebuilds the `values` object from the config's field list, handles recursive children, tabs, and sections fields, reapplies lost values, and tracks newly orphaned values.

```mermaid
flowchart TD
    START_RF(["reconcileFields(currentValues, currentLostValues, configFields, preserveLostValues)"])

    %% Step 1: Build values from config
    START_RF --> STEP1["Step 1: Build values from config"]
    STEP1 --> LOOP_FIELDS["For each field in configFields"]
    LOOP_FIELDS --> CHECK_TYPE{"Field type?"}

    CHECK_TYPE -->|"sections<br/>(with configs)"| SECTIONS_CAST["Cast currentValue to<br/>Section#91;#93; or empty #91;#93;"]
    CHECK_TYPE -->|"sections<br/>(no configs)"| SECTIONS_EMPTY["values#91;handle#93; = #91;#93;"]
    CHECK_TYPE -->|"children<br/>(with sections)"| NORMALIZE["Normalize currentValue<br/>Section[] / legacy Section / undefined"]
    CHECK_TYPE -->|"children<br/>(no sections)"| EMPTY_ARR["values#91;handle#93; = #91;#93;"]
    CHECK_TYPE -->|"tabs<br/>(with fields)"| CAST_TABS["Cast currentValue to<br/>TabsValue or undefined"]
    CHECK_TYPE -->|"primitive<br/>(text, email,<br/>compound, etc.)"| PRIMITIVE["values#91;handle#93; = currentValue ?? default"]

    %% Sections branch
    SECTIONS_CAST --> DELEGATE_RS["reconcileSections(currentArray,<br/>field.sections, preserveLostValues)<br/><em>Delegates to top-level reconciler</em>"]
    DELEGATE_RS --> SET_SECTIONS["values#91;handle#93; = reconciled Section#91;#93;"]

    NORMALIZE --> LOOP_CHILDREN["For each child in normalized array"]
    LOOP_CHILDREN --> MATCH_CHILD{"Matching config by child.handle?<br/><em>field's own sections first, else every<br/>named list via findInstanceSectionConfig</em>"}
    MATCH_CHILD -->|Yes| RECURSE["reconcileSection(child, matchingConfig)<br/><em>Recursive call</em>"]
    MATCH_CHILD -->|No| SKIP_CHILD["Skip this child"]
    RECURSE --> PUSH_CHILD["Push to reconciledArray"]
    SKIP_CHILD --> MORE_CHILDREN{"More children?"}
    PUSH_CHILD --> MORE_CHILDREN
    MORE_CHILDREN -->|Yes| LOOP_CHILDREN
    MORE_CHILDREN -->|No| SET_CHILDREN["values#91;handle#93; = reconciledArray"]

    %% Tabs branch
    CAST_TABS --> LOOP_TABS["For each tabConfig in field.fields"]
    LOOP_TABS --> RECURSE_TAB["reconcileFields(storedTabFields,<br/>undefined, tabConfig.fields, ...)<br/><em>Recursive call per tab</em>"]
    RECURSE_TAB --> STORE_TAB["tabsResult#91;tabHandle#93; =<br/>reconciledTabValues"]
    STORE_TAB --> TAB_LOST{"Tab has<br/>lostValues?"}
    TAB_LOST -->|Yes| PREFIX_LOST["Track with dotted prefix:<br/>lostValues#91;field.tab.key#93;"]
    TAB_LOST -->|No| MORE_TABS
    PREFIX_LOST --> MORE_TABS{"More tabs?"}
    MORE_TABS -->|Yes| LOOP_TABS
    MORE_TABS -->|No| CHECK_LOST_TABS{"Stored tabs not<br/>in config?"}
    CHECK_LOST_TABS -->|Yes| PRESERVE_TAB["Preserve all field values<br/>with dotted prefix"]
    CHECK_LOST_TABS -->|No| SET_TABS
    PRESERVE_TAB --> SET_TABS["values#91;handle#93; = tabsResult"]

    SECTIONS_EMPTY --> NEXT_FIELD
    SET_SECTIONS --> NEXT_FIELD
    EMPTY_ARR --> NEXT_FIELD
    PRIMITIVE --> NEXT_FIELD
    SET_CHILDREN --> NEXT_FIELD
    SET_TABS --> NEXT_FIELD{"More fields?"}
    NEXT_FIELD -->|Yes| LOOP_FIELDS
    NEXT_FIELD -->|No| STEP2

    %% Step 2: Reapply lost values
    STEP2["Step 2: Reapply lost values for empty primitives"]
    STEP2 --> CHECK_LOST{"preserveLostValues<br/>and lostValues exist?"}
    CHECK_LOST -->|No| STEP3
    CHECK_LOST -->|Yes| LOOP_LOST["For each lost key/value"]
    LOOP_LOST --> IN_CONFIG{"Key exists<br/>in config?"}
    IN_CONFIG -->|No| SKIP_LOST["Skip"]
    IN_CONFIG -->|Yes| IS_RECURSIVE_TYPE{"Field is sections,<br/>children, or tabs?"}
    IS_RECURSIVE_TYPE -->|Yes| SKIP_LOST
    IS_RECURSIVE_TYPE -->|No| IS_EMPTY{"Current value<br/>is empty?"}
    IS_EMPTY -->|Yes| REAPPLY["values#91;key#93; = lostValue<br/>Track in reappliedKeys"]
    IS_EMPTY -->|No| SKIP_LOST
    SKIP_LOST --> MORE_LOST{"More lost?"}
    REAPPLY --> MORE_LOST
    MORE_LOST -->|Yes| LOOP_LOST
    MORE_LOST -->|No| STEP3

    %% Step 3: Track orphaned values
    STEP3["Step 3: Track newly orphaned values"]
    STEP3 --> CHECK_PRESERVE_3{"preserveLostValues<br/>and currentValues exist?"}
    CHECK_PRESERVE_3 -->|No| DONE
    CHECK_PRESERVE_3 -->|Yes| ORPHAN_LOOP["For each key in currentValues"]
    ORPHAN_LOOP --> NOT_IN_CONFIG{"Key NOT in<br/>configFields?"}
    NOT_IN_CONFIG -->|Yes| ADD_LOST["lostValues#91;key#93; = value<br/>(arrays preserved as-is,<br/>legacy sections flattened)"]
    NOT_IN_CONFIG -->|No| SKIP_ORPHAN["Already in values, skip"]
    ADD_LOST --> MORE_ORPHAN{"More keys?"}
    SKIP_ORPHAN --> MORE_ORPHAN
    MORE_ORPHAN -->|Yes| ORPHAN_LOOP
    MORE_ORPHAN -->|No| PRESERVE_REMAINING["Carry forward un-reapplied<br/>lostValues from previous round"]
    PRESERVE_REMAINING --> DONE

    DONE(["Return { values, lostValues }"])

    classDef start fill:#e0f2fe,stroke:#0284c7,stroke-width:2px,color:#0c4a6e
    classDef decision fill:#fff7ed,stroke:#ea580c,stroke-width:2px,color:#9a3412
    classDef process fill:#f0fdf4,stroke:#16a34a,stroke-width:1px,color:#14532d
    classDef recover fill:#fdf2f8,stroke:#db2777,stroke-width:1px,color:#831843
    classDef orphan fill:#fefce8,stroke:#ca8a04,stroke-width:1px,color:#713f12
    classDef tabstyle fill:#f5f3ff,stroke:#7c3aed,stroke-width:1px,color:#4c1d95
    classDef sectionsstyle fill:#ecfeff,stroke:#0891b2,stroke-width:1px,color:#164e63

    class START_RF,DONE start
    class CHECK_TYPE,MATCH_CHILD,MORE_CHILDREN,NEXT_FIELD,CHECK_LOST,IN_CONFIG,IS_RECURSIVE_TYPE,IS_EMPTY,MORE_LOST,CHECK_PRESERVE_3,NOT_IN_CONFIG,MORE_ORPHAN,TAB_LOST,MORE_TABS,CHECK_LOST_TABS decision
    class STEP1,LOOP_FIELDS,NORMALIZE,LOOP_CHILDREN,RECURSE,PUSH_CHILD,SET_CHILDREN,EMPTY_ARR,PRIMITIVE process
    class STEP2,LOOP_LOST,REAPPLY,SKIP_LOST recover
    class STEP3,ORPHAN_LOOP,ADD_LOST,SKIP_ORPHAN,PRESERVE_REMAINING orphan
    class SKIP_CHILD process
    class CAST_TABS,LOOP_TABS,RECURSE_TAB,STORE_TAB,PREFIX_LOST,PRESERVE_TAB,SET_TABS tabstyle
    class SECTIONS_CAST,SECTIONS_EMPTY,DELEGATE_RS,SET_SECTIONS sectionsstyle
```

### Key Points

- **Two top-level entry points** -- `reconcileSections()` is the entry point for the sections-based config model (root data is `Section[]`). `reconcileValues()` is the entry point for the fields-based config model (root data is a flat `Record<string, Field>`); it delegates directly to `reconcileFields`, treating the values as a "virtual section."

- **Runs before React mounts** -- Reconciliation happens in `initSectionEditors()` (`src/editor/bootstrap.tsx`; the old `main.tsx` body and the removed `DevApp.tsx` path are gone) before `createRoot().render()`, so the initial state is already clean. No wasted render cycle.

- **Three-step process per level** -- (1) Build values from config fields, (2) reapply lost values for empty primitives, (3) track newly orphaned values. Steps 2 and 3 only run when `preserveLostValues` is true.

- **Sections fields delegate to reconcileSections** -- When `reconcileFields` encounters a field with `type: 'sections'`, it delegates to `reconcileSections()` to reconcile the stored `Section[]` against the field's `sections: SectionConfig[]`. This creates mutual recursion: `reconcileFields` can call `reconcileSections`, which calls `reconcileSection`, which calls `reconcileFields`. Sections fields with no configs produce an empty array.

- **Children fields recurse independently** -- Each children field's `Section[]` is reconciled against the field's `sections: SectionConfig[]`, not the root configs. Recursion terminates naturally when sections have no children fields.

- **Tabs fields reconcile each tab independently** -- Each tab in a `TabsValue` (keyed by tab handle) is reconciled via a separate `reconcileFields` call against that tab's config fields. Lost values from within tabs and from removed tabs are tracked using dotted key prefixes (`field.tab.key`) so they can be distinguished and recovered if the tab is restored.

- **Lost value recovery is conservative** -- Only primitive fields with empty current values get recovered from lostValues. Sections, children, and tabs fields handle their own recovery through recursive reconciliation (Step 1).

- **Orphaned sections become stubs** -- If a stored section's handle no longer exists in the config, its entire value tree is flattened into a single `lostValues` object and preserved as a handle-only stub. If the config is later restored, reconciliation can rebuild the section.

- **createEmptyValues handles all field types** -- Beyond children and primitives, `createEmptyValues` builds `TabsValue` objects for tabs fields (recursively creating empty values for each tab's fields) and defaults repeater fields to an empty string (repeaters store JSON-stringified arrays).

## Template-Side Reconciliation (PHP)

The PHP rendering path handles global-section references at page-render time, independently of the React reconciliation described above. It is a cross-plugin data-layer bridge: the free plugin's blade template fires a WordPress action hook, and the premium plugin's listener resolves the reference against the database.

### Entry Point

`site/web/app/themes/sage/resources/views/partials/wce-section.blade.php` — the single-section walker. When it encounters a section whose `handle` is `__global_wrapper__`, it enters the global-section branch instead of the normal template-include branch.

### Mediation Hook

Inside the `__global_wrapper__` branch, the blade template fires:

```php
do_action_ref_array('wpce/render_global_section', [&$resolvedSections, $uniqueId]);
```

`$resolvedSections` is passed **by reference**. Any listener that attaches to this action may populate the array. If no listener is attached (premium plugin inactive), the array stays `[]` and the `@foreach` loop that follows is a no-op — no render output, no error.

### Listener (premium plugin)

`site/web/app/plugins/wp-component-editor-pro/includes/Bootstrap.php` registers an anonymous closure on `wpce/render_global_section` at priority 10 with 2 accepted args:

1. Calls `GlobalSectionsRepository::find($uniqueId)`.
2. If the row is found and `section_data` is a valid array, deep-clones it via `json_decode(wp_json_encode($row['section_data']), true)` and writes the result into `$resolvedSections`.
3. If the row is not found (`null` return) or `section_data` is not an array, returns immediately — `$resolvedSections` stays `[]`.

The hook is registered unconditionally (not gated on `global.yaml`). This ensures that published pages referencing a global section continue to render (or silently skip) even if `global.yaml` is later removed.

### Silent-Skip Paths

Two conditions lead to a silent skip — no render output and no error for the visitor:

- **Orphan path**: The global section row was deleted from `wp_wce_global_sections` after the page was published. `GlobalSectionsRepository::find()` returns `null`. The listener returns without populating `$resolvedSections`. The blade `@foreach ($resolvedSections as $resolvedSection)` iterates zero times.
- **Premium-inactive path**: The premium plugin is not active. No listener is registered on `wpce/render_global_section`. `do_action_ref_array` fires the action with an empty subscriber list. `$resolvedSections` stays `[]`. The `@foreach` loop is a no-op.

In both cases the page renders without a PHP error, without an error fragment in the HTML, and without any log noise.

### Flowchart

```mermaid
flowchart TD
    PAGE_RENDER(["Page render — wce-sections.blade.php iterates sections"])

    PAGE_RENDER --> CHECK_HANDLE{"section.handle ===\n'__global_wrapper__'?"}

    CHECK_HANDLE -->|No| NORMAL_BRANCH["Normal template-include branch\n(templatePath check → blade @include)"]
    CHECK_HANDLE -->|Yes| EXTRACT_UID["Extract unique_id from\nsection.values.reference.unique_id"]

    EXTRACT_UID --> UID_EMPTY{"unique_id empty\nor null?"}
    UID_EMPTY -->|Yes| SILENT_SKIP_UID(["Silent skip — @foreach [] is no-op"])
    UID_EMPTY -->|No| FIRE_ACTION["do_action_ref_array(\n  'wpce/render_global_section',\n  [&$resolvedSections, $uniqueId]\n)"]

    FIRE_ACTION --> LISTENER_CHECK{"Listener attached?\n(premium plugin active)"}
    LISTENER_CHECK -->|No — premium inactive| SKIP_INACTIVE(["Silent skip — $resolvedSections stays []\n@foreach [] is no-op"])
    LISTENER_CHECK -->|Yes| FIND_ROW["GlobalSectionsRepository::find($uniqueId)"]

    FIND_ROW --> ROW_FOUND{"Row found AND\nsection_data is array?"}
    ROW_FOUND -->|No — orphan| SKIP_ORPHAN(["Silent skip — $resolvedSections stays []\n@foreach [] is no-op"])
    ROW_FOUND -->|Yes| DEEP_CLONE["Deep-clone section_data via\njson_decode(wp_json_encode(...), true)\nWrite into &$resolvedSections"]

    DEEP_CLONE --> RENDER_SECTIONS["@foreach $resolvedSections\n  @include partials.wce-section\n  (recursive — handles leaf sections)"]
    RENDER_SECTIONS --> DONE(["Section output rendered"])

    classDef start fill:#e0f2fe,stroke:#0284c7,stroke-width:2px,color:#0c4a6e
    classDef decision fill:#fff7ed,stroke:#ea580c,stroke-width:2px,color:#9a3412
    classDef process fill:#f0fdf4,stroke:#16a34a,stroke-width:1px,color:#14532d
    classDef skip fill:#fef2f2,stroke:#dc2626,stroke-width:1px,color:#991b1b

    class PAGE_RENDER,DONE start
    class CHECK_HANDLE,UID_EMPTY,LISTENER_CHECK,ROW_FOUND decision
    class EXTRACT_UID,FIRE_ACTION,FIND_ROW,DEEP_CLONE,RENDER_SECTIONS,NORMAL_BRANCH process
    class SILENT_SKIP_UID,SKIP_INACTIVE,SKIP_ORPHAN skip
```

### Key Points

- **Action hook is the only cross-plugin contract** — the free plugin's blade template has no `use` or `require` for any premium class. The `do_action_ref_array` call is the sole coupling point between the free and premium rendering stacks.
- **By-reference population** — `$resolvedSections` is passed by reference, not returned. This is the standard WordPress pattern for type-safe ref-array actions and avoids introducing a filter return-value contract.
- **Recursive render** — the resolved `section_data` is an array of `Section` objects (the same shape the React editor stores). The blade template recurses into `partials.wce-section` for each resolved section, rendering leaf sections normally.
- **Not gated on global.yaml** — the listener is registered regardless of whether `global.yaml` is present, so published pages with global references continue to render even after the gate file is removed.
- **PHPUnit pins** — three tests in `BootstrapTest.php` cover the contract: `test_render_global_section_hook_resolves_existing_row` (happy path, added pa-8.5-7), `test_render_global_section_hook_silently_skips_orphaned_reference` (orphan path, added pa-8.5-7), and `test_render_global_section_action_with_no_listener_leaves_resolvedSections_empty` (premium-inactive path, added pa-9-4).
