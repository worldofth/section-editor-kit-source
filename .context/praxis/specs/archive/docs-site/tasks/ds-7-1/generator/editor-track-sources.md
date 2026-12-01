# Editor-track sources — staged context for ds-7-1

This file is your map for authoring the **Editing** editor-track documentation. It names the
five stub pages, the live source-of-truth for each subject, the content conventions this docs
site already follows, and the one load-bearing predecessor fact (a deferred screenshot). Every
technical claim you make must be grounded in the live source named here — read the actual
files, not remembered facts. SEK is config-as-source-of-truth; the docs must be too.

All source paths are repo-relative to `/data/projects/wp-component-editor/`. They were
verified to exist at task-creation time, but read the current state before you rely on any
line number — the app evolves and line references drift.

## The five pages (author IN PLACE over ds-2-1's stubs)

The editor track is the Starlight sidebar group **"Editing · For content editors"**
(`docs-site/astro.config.mjs`, ~lines 47-56). Its five leaves are already stubbed by ds-2-1,
each with `title` + `description` frontmatter and a single placeholder body line. Edit these
exact files in place — do NOT rename, move, re-slug, or touch `astro.config.mjs` (it owns
sidebar order/labels; a re-slug orphans the entry).

| Page file | Subject |
|---|---|
| `docs-site/src/content/docs/editing/composing-pages.mdx` | Composing a page from sections: the section list, adding a section (picker), reordering by drag, duplicating and removing, nesting |
| `docs-site/src/content/docs/editing/editing-values.mdx` | Editing field values, and conditional visibility (`showWhen`) that shows/hides a field based on a sibling field's value |
| `docs-site/src/content/docs/editing/history-and-clipboard.mdx` | Undo/redo, the source (JSON) view of stored values, and the section clipboard (copy a section, paste it elsewhere) |
| `docs-site/src/content/docs/editing/lost-values.mdx` | Working with lost values in the editor: the Inactive Fields panel, recovery, and the delete-an-inactive-value control |
| `docs-site/src/content/docs/editing/live-preview.mdx` | Live preview (a FREE feature): the split-pane form/preview, how it updates, and what makes it faithful |

## Source-of-truth per subject (verified file:line surface — re-read before relying on a line)

Read the actual code; describe the behaviour a content editor sees, grounded in what the code
does. You are documenting the editor's *behaviour*, not its internals — but the behaviour
claims must match the source.

### composing-pages
- `src/components/ComponentList.tsx` — renders sections as an accordion list with dnd-kit
  drag-and-drop reorder. `interface ComponentListProps` (`sections`, `availableSections`,
  `path`, `showDragHandles?`, `showActions?`, `inlineSectionHandles?`); each list owns its own
  `DndContext` + `SortableContext` (no cross-layer dragging — you can reorder within a level,
  not drag a card into another level); nested `ChildrenField` lists recurse. `handleDragStart`
  (~:143), `handleDragEnd` (~:150).
- `src/components/ComponentCard.tsx` — a single section card: duplicate, remove, copy-to-clipboard
  (`handleCopyToClipboard` ~:121).
- The add-section picker and the remove-confirm dialog are editor UI surfaces reachable from the
  list; describe them from the section-list/card behaviour.
- Mutations route through `src/lib/sectionsDataLayer.ts`: `addSection` / `removeSection` /
  `duplicateSection` / `moveSection` (~:896-1046). You do not need to document the data layer;
  use it to confirm what each action does.

### editing-values
- `src/components/ComponentBody.tsx` + `src/components/fields/FieldRenderer.tsx` — how a
  section's fields render as a form.
- `src/hooks/useFieldVisibility.ts` (~:12, `useFieldVisibility(showWhen: { field; value })`;
  `matchesCondition` ~:69) — conditional visibility: a field with a `showWhen` config subscribes
  to a sibling field and shows/hides based on its value. This is what "conditional visibility"
  means for an editor: some fields appear only when another field has a particular value.
  (`showWhen` is authored in config — the developer track's config reference owns that; here you
  document the editor-facing *effect*.)
- Value mutations go through `updateField` in `src/lib/sectionsDataLayer.ts`.

### history-and-clipboard
- `src/lib/historyManager.ts` — the undo/redo engine. `createHistoryManager(config?)`; ring
  buffer (default `maxEntries: 100`); coalescing within `coalesceWindowMs: 500` (rapid edits to
  the same field collapse into one undo step; section-level ops never coalesce).
  `push/undo/redo/canUndo/canRedo/getEntries/getPointer/clear`.
- `src/contexts/HistoryContext.tsx` — the React wrapper exposing `undo`, `redo`, `canUndo`,
  `canRedo` to the toolbar.
- `src/components/EditorToolbar.tsx` — where the undo/redo controls live.
- Source (JSON) view: `src/components/SourceView.tsx` (~:9, `SourceView()` pretty-prints
  `useEditorState().values` as JSON); toggled in `src/App.tsx` (~:95-136, `isSourceView` /
  `toggleSourceView`). It is a read view of the stored values.
- Section clipboard: `src/lib/clipboardApi.ts` (`copy` ~:5, `list` ~:21, `remove` ~:26); paste
  UI `src/components/ClipboardTab.tsx` (cap `MAX_CLIPBOARD_ENTRIES = 50`); types
  `src/types/clipboard.ts`. Copy a section to the clipboard, then paste it — into the same page
  or another. Confirm the cap and the copy/paste flow against the source.

### lost-values
- `src/components/InactiveFieldsPanel.tsx` (~:154, `InactiveFieldsPanel({ entries, onDelete })`)
  — the panel that lists a section's inactive/lost values with a delete control.
- `src/lib/sectionsDataLayer.ts` — `reconcileSections` (~:77) moves saved values whose field no
  longer exists in the current config into a `lostValues` store on that section instance;
  `flattenSectionToLostValues` (~:153); `removeSectionLostValueWithPatches` (~:1121) deletes an
  inactive/lost value (the panel's delete control — it is a `*WithPatches` in-flow mutation, so
  Ctrl-Z restores it).
- This page is the EDITOR-facing companion to the already-authored concept page
  `core-concepts/lost-values.mdx` (which explains *why* values get lost and that recovery is
  automatic). Do not repeat the concept explanation — cross-link to it and focus on the in-editor
  panel, the recovery-by-re-adding behaviour as the editor experiences it, and the delete control.

### live-preview
- `src/components/PreviewPanel.tsx` (~:32, `PreviewPanel`, `forwardRef`) — an iframe driven by
  `postMessage`; `buildPreviewUrl` (~:21-29) → `/sek-preview/{postId}/full`.
- `README.md` `### Live Preview` (~:250-264): live preview ships in the **FREE** build; it is
  **opt-in per post type** via config `preview: true`; fidelity comes from the `{!! $sekAttr !!}`
  marker, which emits a `data-section-id` attribute only inside the preview iframe so the live
  output stays byte-identical to the real front end. State plainly that live preview is free.

### README anchors
- `## Architecture` (~:110), `### Reconciliation` (~:138-141: "On mount, the editor reconciles
  stored data against current config. Missing fields get default values. Removed fields move to
  `lostValues` ... automatically recovered if the field is re-added."), `### Context Provider
  Hierarchy` (~:112-124, history coalescing 500ms), `### Live Preview` (~:250-264).

## Content conventions (match the existing authored pages exactly)

Representative already-authored pages to match for tone and mechanics:
`docs-site/src/content/docs/core-concepts/lost-values.mdx`,
`docs-site/src/content/docs/core-concepts/reconciliation.mdx`,
`docs-site/src/content/docs/defining-sections/config-editor.mdx`.

- Files are **`.mdx`**. Frontmatter is exactly two keys: `title` (double-quoted) and
  `description` (one sentence). Preserve ds-2-1's frontmatter; do NOT add `sidebar`/order/
  `template` keys.
- Headings are `##` / `###`. Register is **docs-deep**: assume the reader already wants to use
  SEK — no marketing/persuasion (that lives on the website).
- Internal links are absolute slug paths with a trailing slash, e.g.
  `[lost values](/core-concepts/lost-values/)`, `[reconciliation](/core-concepts/reconciliation/)`.
  Cross-link the editor track to the shared concept pages rather than re-explaining concepts.
- Starlight asides (`:::tip`, `:::note`, `:::caution`) are available and used elsewhere — use
  them where they help, matching existing usage.

## PROSE-ONLY — do NOT embed screenshots this phase

No authored content page in this docs site embeds a screenshot — the whole tree is prose-first
with cross-links (`core-concepts/lost-values.mdx` documents the Inactive Fields subject with no
image). Match that convention: author prose only, embed **no** PNGs / `![]()` images /
`astro:assets` imports.

Specifically do NOT reference `docs-site/src/assets/screenshots/editor-inactive-fields-panel.png`
— that shot was **deferred and never captured** by ds-4-2 (the seeded showcase had no orphaned
values to photograph; tracked as an open `COORDINATION-NOTE` routed to ds-9-1). Referencing a
missing image would fail `docs-build`. Editor-track screenshot wiring — including that deferred
shot — is consolidated into the ds-9-1 consistency/top-up sweep; the documentation step records
a coordination note to that effect. Your deliverable is the prose.

## Premium tier-label

The editor track is essentially all FREE (live preview included). You are unlikely to need a
Premium badge here. If any premium surface does come up, badge product tier ONLY, using the
existing `docs-site/src/components/Premium.astro` (from an `editing/*.mdx` page the import is
`../../../components/Premium.astro`). NEVER describe build flags, feature-flag groups, gating
mechanics, cross-plugin wiring, or the licensing layer — the badge answers only "free or premium
download."

## Field-type count discipline (only if you mention a count)

If you cite a count of field types anywhere, cite it as a verified snapshot ("43 at the time of
writing") or point at the generated catalogue — never README's stale "32".
