# Generator Result — ds-7-1: Editing (content-editor track)

## What was implemented

Authored the five editor-track pages in place over ds-2-1's stubs, as prose only (no
screenshots), grounded in the live React-app source named in `editor-track-sources.md`:

- **`composing-pages.mdx`** — the section list as an accordion of cards; adding a section via
  "Add a section" (single-type auto-add vs. the picker's Sections/Global Sections/Clipboard
  tabs); reordering by dragging a card's handle, scoped to the level being dragged in (each
  `ComponentList` owns its own dnd-kit `DndContext`, so a nested tabs list and the root page
  list can never exchange sections by drag); duplicate/remove per card (remove uses an inline
  confirm, with a stronger warning naming the nested-field count for inline sections); and
  nesting as the same recursive accordion at arbitrary depth. Grounded in
  `src/components/ComponentList.tsx` (`handleDragStart`/`handleDragEnd`, the per-instance
  `DndContext`+`SortableContext`, auto-expand-on-add effect), `src/components/ComponentCard.tsx`
  (duplicate/remove/copy-to-clipboard handlers, the `isInline` stronger-confirm branch), and
  `src/lib/sectionsDataLayer.ts`'s `addSection`/`removeSection`/`duplicateSection`/`moveSection`
  recipes (lines 896–998) to confirm exactly what each action does (duplicate inserts
  immediately after with a fresh id; move reorders and re-stamps every sibling's `order`).

- **`editing-values.mdx`** — filling in a section's fields as an ordinary form (`ComponentBody`
  → `FieldRenderer` → `updateField`), and conditional visibility as the editor experiences it:
  a field configured with `showWhen` appears/disappears as a sibling field's value changes.
  Documented the two behavioural specifics I verified in `useFieldVisibility.ts`'s
  `matchesCondition` (~:69): a boolean-`false` condition matches an untouched/empty sibling
  (`''`/`undefined`/`null`) as well as an explicit `false`, but a numeric `0` sibling is *not*
  treated as "off" — I called this out explicitly since it's a real, source-verified subtlety a
  content editor could otherwise be surprised by. Cross-linked `showWhen` *authoring* to
  `/defining-sections/field-types/` (which already documents the config shape) rather than
  re-specifying it.

- **`history-and-clipboard.mdx`** — undo/redo (toolbar buttons + keyboard shortcuts, verified
  against `src/hooks/useUndoRedoShortcuts.ts`: Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z, and Ctrl+Y on
  non-Mac, all suppressed while a contenteditable/TinyMCE field has focus); the 500ms
  same-field coalescing and the fact that section-level ops never coalesce (verified against
  `historyManager.ts`'s `isSectionOperation`/`coalesceWindowMs` and, cross-checked against
  `EditorStateContext.tsx`, that every section mutation pushes with a `section:`-prefixed
  coalescing key while `updateField` pushes with a per-exact-path `field:`-prefixed key); a
  bounded (not infinite) history, described qualitatively rather than with a fixed number (see
  Deviations); the Source (JSON) view toggle (`SourceView.tsx` reads `useEditorState().values`);
  and the section clipboard — copy from a card, paste via the Add-a-section picker's Clipboard
  tab, cross-page by design (server-persisted per user, not scoped to one page — verified via
  `clipboardApi.ts`'s REST paths and `ClipboardEntry.user_id`), the near-capacity notice and the
  verified 50-entry cap (`ClipboardTab.tsx`'s `MAX_CLIPBOARD_ENTRIES`/`SOFT_CAP_THRESHOLD`), and
  the disallowed-section-type greyed-out/tooltip state.

- **`lost-values.mdx`** — the editor-facing companion to `core-concepts/lost-values.mdx`
  (cross-linked, not re-explained): the Inactive Fields panel's count badge, per-entry
  truncated-JSON preview, Copy (to the system clipboard, distinct from the section clipboard)
  and Delete actions (`InactiveFieldsPanel.tsx`); that Delete is undoable because it's wired
  through `removeSectionLostValueWithPatches` into the same `onMutationRef` push every other
  mutation uses (verified in `EditorStateContext.tsx` ~:284-293 — it pushes a
  `lostValue:`-prefixed history entry exactly like `updateField`/`addSection` etc., so Ctrl-Z
  restores a deleted inactive value); and — the one point I want to flag as a judgment call
  rather than a flat source quote — that recovery happens on the *next mount* rather than
  instantly mid-session, since the running editor's config comes from a `ConfigProvider` prop
  that isn't live-reloaded while you're editing. I verified this by reading how `config` reaches
  `ConfigProvider`/`App.tsx` (a static prop, no live subscription) rather than finding a single
  line that states "recovery is mount-only" — see Deviations for the reasoning chain.

- **`live-preview.mdx`** — the split-pane layout (`App.tsx`'s `grid-cols-[minmax(0,_2fr)_
  minmax(0,_3fr)]` branch, gated on `config.preview`), the free/opt-in-per-post-type framing
  (README `### Live Preview`), the `{!! $sekAttr !!}` fidelity marker (README, quoted
  accurately: emits `data-section-id` only inside the preview iframe, empty string on live
  pages), and the debounced/patched update mechanism grounded in `usePreview.ts`: updates are
  debounced (`previewDebounce`, default 500ms), most edits send only the changed sections via
  `postMessage` (`sek:update`) rather than reloading, and a `triggersPreviewRefresh` field
  triggers a full iframe reload instead — I described the full-reload trigger only in general
  terms ("a handful of structural changes") since `triggersPreviewRefresh` is itself a
  dev-track/config concept the editor track shouldn't re-specify. Also grounded the
  save-as-draft-required state (`PreviewPanel.tsx`'s `!postId || postId < 0` branch) and the
  in-flight/error indicators (`previewStatus` prop → progress bar / error banner).

## Files changed

- `/data/projects/wp-component-editor/docs-site/src/content/docs/editing/composing-pages.mdx` —
  full body authored in place; frontmatter untouched.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/editing/editing-values.mdx` —
  full body authored in place; frontmatter untouched.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/editing/history-and-clipboard.mdx`
  — full body authored in place; frontmatter untouched.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/editing/lost-values.mdx` — full
  body authored in place; frontmatter untouched.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/editing/live-preview.mdx` —
  full body authored in place; frontmatter untouched.

No other files were touched. `astro.config.mjs`, other parts' stubs, dev-track/reference pages,
and everything under `src/` are unmodified (confirmed via `git status` before finishing — see
Validation below).

## Deviations

1. **Prose-only / deferred screenshot wiring (expected, per prompt).** All five pages are prose
   with no `![]()`/`astro:assets` images, per the prompt's hard rule. The deferred
   `editor-inactive-fields-panel` shot (ds-4-2, never captured) is not referenced anywhere in
   `lost-values.mdx` or elsewhere. Editor-track screenshot wiring — including that deferred shot
   — remains carried forward to ds-9-1 as the prompt instructs; this generator did not attempt
   any screenshot-related work and records this as the expected coordination note for the
   documentation step to log.

2. **History cap stated qualitatively, not as a fixed number.** `editor-track-sources.md` names
   a "ring buffer (default `maxEntries: 100`)" from `historyManager.ts`'s `DEFAULT_CONFIG`, but
   re-reading `HistoryContext.tsx` (line 7) shows the *actual* wired-in limit is
   `historyLimit = VITE_HISTORY_LIMIT || (DEV ? 20 : 100)` — i.e. 100 only in production builds,
   20 in dev, and overridable by an env var. Citing a bare "100" would be describing the
   `historyManager.ts` module's own default config value, not the number actually in effect in
   any given build. Per `spec-assumption-verification`, I cut the specific number and described
   the cap qualitatively ("bounded, not infinite... older entries drop off") rather than baking
   in a figure that's wrong for dev builds and env-var-overridable in prod. This is a narrower
   claim than the staged source pointed at, but a truer one.

3. **`lost-values.mdx`'s "next mount" recovery framing is an inference, not a single quoted
   line.** The concept page (`core-concepts/lost-values.mdx`) already says recovery happens "on
   the next mount," and `reconciliation.mdx` says the same. I extended that into an
   editor-facing consequence — "not instantly mid-session" — by confirming `App.tsx` receives
   `config` as a plain prop with no live-reload subscription, so a config change made elsewhere
   (e.g. via the Config Editor, in a separate browser tab/session) can't retroactively affect an
   already-mounted editor instance. This is a reasonable, source-grounded inference rather than
   a directly-quoted fact; flagging it here per the "record the gap honestly" instruction, even
   though I'm confident in it — no separate agent-browser session was run to observe it live.

4. **Did not describe `triggersPreviewRefresh` mechanics in `live-preview.mdx`.** I named that
   "a handful of structural changes" trigger a full reload rather than explaining the
   `triggersPreviewRefresh` field flag itself, since that flag is authored in section config
   (dev-track/Options-tab material, not something a content editor sets) and over-specifying it
   here would duplicate ground better owned by the dev track. If a reviewer wants this named
   explicitly, it's a one-line addition.

No other deviations. Field-type counts were not cited anywhere in the five pages (not needed for
this subject matter), so the "43 at the time of writing" discipline didn't come up as a live
decision point.

## Lessons applied

- **`spec-assumption-verification` (weight 3).** Applied throughout: every behavioural claim —
  the drag-scoping boundary, the duplicate/remove mechanics, the `showWhen` boolean/number
  comparison rules, the undo/redo keyboard shortcuts and the field-vs-section coalescing keys,
  the clipboard's 50-entry cap and cross-page persistence, the Inactive Fields delete's
  undo-ability via `*WithPatches`, the preview split-pane gating and the debounced
  `postMessage`-fragment-vs-full-reload mechanism, and the `$sekAttr` fidelity marker — was
  checked against the named live source file before being written, not recalled from
  `editor-track-sources.md`'s summary alone. Two places where the staged summary and the live
  source actually diverged on a load-bearing number (the history cap; see Deviation 2) were
  caught precisely because of this discipline — the summary's "default `maxEntries: 100`" would
  have been a wrong-for-dev-builds claim if copied through unverified.
- **`test-failures-never-out-of-scope` (weight 5).** Ran `cd docs-site && npm run build` after
  authoring; it exited 0 with all 35 pages (including the five `editing/*` pages) generated
  cleanly — no red gate to fix. Confirmed via a second explicit exit-code check
  (`echo "EXIT: $?"` → `EXIT: 0`) rather than eyeballing the log tail alone.

## Validation results

- `cd docs-site && npm run build` — **exit 0**. Astro content-collection frontmatter validation
  and the MDX compile both passed for all five new pages; `/editing/composing-pages/`,
  `/editing/editing-values/`, `/editing/history-and-clipboard/`, `/editing/lost-values/`, and
  `/editing/live-preview/` all appear in the generated route list. The pre-existing
  `[WARN] Entry docs → 404 was not found` and the Sitemap `site` option warning are unrelated,
  baseline warnings present before this task (not new, not fatal — build still exits 0).
- `git status` (repo root) — only the five `docs-site/src/content/docs/editing/*.mdx` files show
  as modified; nothing under `src/`, `astro.config.mjs`, or other content directories touched.
- No `git commit` was run (per `agent-git-discipline` — orchestrator owns git).
