# Generator — ds-7-1: Editing (content-editor track)

You are a generator authoring the **Editing** editor-track documentation for the SEK docs
site — the reference a content editor reads to compose pages from sections, edit field values,
undo/redo, work with lost values, and use live preview. The deliverable is Starlight MDX
content across five pages, built clean by `docs-build`. This prompt is self-contained; read
the files it names at runtime.

## Scope in one line

Author the five editor-track pages over ds-2-1's stubs, IN PLACE, as prose (no screenshots).
This track is for content editors composing pages — not developers defining sections (that is
ds-6-1's dev track) and not the schema/reference material (ds-8-1). Document the editor's
observable behaviour, grounded in the live React-app source.

## Step 1 — Read context before authoring

- `generator/editor-track-sources.md` (staged context) — your primary map: the five stubs, the
  source-of-truth anchor per page (with a verified `file:line` surface), the content
  conventions, the prose-only/no-screenshot rule, the live-preview-is-free fact, and the
  cross-link targets in `core-concepts/`. Read it first.
- The live sources it names — read the actual files, not remembered facts. SEK is
  config-as-source-of-truth; verify every behaviour claim against source
  (`spec-assumption-verification`). The core surface: `src/lib/historyManager.ts`,
  `src/contexts/HistoryContext.tsx`, `src/components/ComponentList.tsx`,
  `src/components/ComponentCard.tsx`, `src/components/ComponentBody.tsx`,
  `src/components/SourceView.tsx`, `src/components/EditorToolbar.tsx`,
  `src/lib/clipboardApi.ts`, `src/components/ClipboardTab.tsx`, `src/types/clipboard.ts`,
  `src/hooks/useFieldVisibility.ts`, `src/components/PreviewPanel.tsx`,
  `src/components/InactiveFieldsPanel.tsx`, `src/lib/sectionsDataLayer.ts`,
  `src/components/fields/FieldRenderer.tsx`, and `README.md` (§Architecture, §Live Preview).
- The already-authored pages to match for tone/mechanics:
  `docs-site/src/content/docs/core-concepts/lost-values.mdx`,
  `.../core-concepts/reconciliation.mdx`, `.../defining-sections/config-editor.mdx`.
- `.context/praxis/specs/docs-site/spec.md` Requirements + Acceptance Criteria for what the
  editor track must cover and the docs-deep register.

If any stub's frontmatter or slug has drifted from what `editor-track-sources.md` lists, the
live file wins — author in place at whatever slug exists, preserving the frontmatter
convention.

## Step 2 — Author the five pages

Preserve each stub's frontmatter exactly: two keys, `title` (quoted) and `description` (one
sentence). Do NOT add `sidebar`/order/`template` keys, do NOT re-slug, do NOT touch
`astro.config.mjs` (it owns sidebar order/labels — a re-slug orphans the entry). Replace the
placeholder body with real content. Keep the docs-deep register: the reader already wants to
use SEK (no persuasion — that lives on the marketing website).

Coverage per page (author against the live source each names in `editor-track-sources.md`):

- **`composing-pages.mdx`** — building a page out of sections: the section list (accordion of
  section cards), adding a section via the picker, reordering by dragging the handle (reorder is
  within a level — `ComponentList` owns a `DndContext` per level, so you cannot drag a card into
  another level), duplicating and removing a section (with the remove-confirm dialog), and how
  nested sections/children appear as recursive lists. Ground it in `ComponentList.tsx` +
  `ComponentCard.tsx` and the `addSection`/`removeSection`/`duplicateSection`/`moveSection`
  behaviour in `sectionsDataLayer.ts`.
- **`editing-values.mdx`** — filling in a section's fields, and **conditional visibility**: a
  field configured with `showWhen` appears only when a sibling field holds a particular value,
  so the form changes as the editor works. Ground the visibility behaviour in
  `useFieldVisibility.ts` (`matchesCondition`); ground field editing in `ComponentBody.tsx` +
  `fields/FieldRenderer.tsx`. `showWhen` is authored in config (dev-track material) — here
  document the editor-facing effect and link to the config reference rather than re-specifying
  the config shape.
- **`history-and-clipboard.mdx`** — three related power-user tools: **undo/redo** (ground in
  `historyManager.ts` + `HistoryContext.tsx` + `EditorToolbar.tsx`; note the 500 ms coalescing
  so rapid edits to one field collapse into a single undo step, and that section-level ops do
  not coalesce); the **source (JSON) view** (`SourceView.tsx`, toggled in `App.tsx`) as a read
  view of the stored values; and the **section clipboard** (`clipboardApi.ts` + `ClipboardTab.tsx`
  — copy a section, paste it into this or another page; note the 50-entry cap). State the actual
  behaviour and cap, not an assumed one.
- **`lost-values.mdx`** — the editor-facing companion to the concept page. Cross-link to
  `/core-concepts/lost-values/` for *why* values get lost and that recovery is automatic; here
  document the **Inactive Fields panel** (`InactiveFieldsPanel.tsx`) an editor sees on a section,
  what it lists, that re-adding the field restores the value on the next mount, and the
  **delete-an-inactive-value** control (`removeSectionLostValueWithPatches` — an in-flow deletion
  that Ctrl-Z can restore). Do not repeat the concept explanation; complement it.
- **`live-preview.mdx`** — live preview as an editor uses it: the split-pane (form on one side,
  a live preview iframe on the other) that updates as you edit, and what makes it faithful (the
  `$sekAttr` marker keeps the preview byte-identical to the real front end). State plainly that
  **live preview is a free feature**, opt-in per post type via config `preview: true`. Ground it
  in `PreviewPanel.tsx` and `README.md` §"Live Preview".

### Hard rules (embedded lessons — follow, do not restate verbatim)

- **Verify every behaviour claim against live source** (`spec-assumption-verification`, weight
  3). Do not describe an undo window, a clipboard cap, a drag constraint, a preview URL, or a
  "free/premium" fact from memory — read the file named for it and describe what it actually
  does. If you cannot ground a claim in source, cut the claim or record the gap honestly in your
  handoff rather than authoring a guess.
- **Prose only — embed NO screenshots.** No `![]()` images, no `astro:assets` imports, no PNG
  references. The whole docs tree is prose-first with cross-links; match it. In particular NEVER
  reference `editor-inactive-fields-panel.png` — it was deferred/never captured by ds-4-2, so a
  reference would fail `docs-build`. Editor-track screenshot wiring is consolidated at ds-9-1.
- **Cross-link, don't duplicate concepts.** The shared ground (reconciliation, why values get
  lost, sections/fields) is already authored under `core-concepts/`. Link to those pages with
  absolute trailing-slash slugs; keep the editor track focused on what an editor *does*.
- **Live preview is FREE.** Say so plainly. The editor track is essentially all free — you are
  unlikely to need a Premium badge. If a premium surface does arise, badge product tier ONLY via
  the existing `../../../components/Premium.astro`; NEVER describe build flags, feature-flag
  groups, gating mechanics, cross-plugin wiring, or licensing.
- **Field-type count**: if you cite a count, cite it as a verified snapshot ("43 at the time of
  writing") or point at the generated catalogue — never README's stale "32".
- **MDX comment hazard.** To SHOW an MDX/JSX comment `{/* ... */}` as an example, put it inside a
  fenced ```` ```mdx ```` code block, never inside a live `{/* ... */}` comment — the embedded
  `*/` closes the outer comment early and breaks the build. (This bit ds-3-2.)
- **Stay in scope.** Author only the five named editor-track pages. Do not edit the sidebar
  config, other parts' stubs, the dev-track or reference pages, or any source under `src/`.

## Step 3 — Build check

After authoring, run `cd docs-site && npm run build` and confirm it exits clean — the five new
MDX pages must build, and Starlight's content-collection frontmatter validation plus the MDX
compile run here (bad `title`/`description` frontmatter, a broken internal link target, or the
`{/* */}`-in-a-comment hazard all surface as a build failure). Fix any build error in scope; a
red gate fails the task (`test-failures-never-out-of-scope`, weight 5 — never pass a task with a
red gate, even a "baseline" one). (This literal command is the `docs-build` token from
`commands.json`, written out by design for the isolated `docs-site/` sub-package — not a
`commands.json` bypass.)

## Predecessor output

- **ds-2-1** (sidebar + stubs) passed iteration 1, zero deviations. The five `editing/*.mdx`
  stubs exist at the exact slugs in `editor-track-sources.md`, each with a `title`(quoted) +
  `description` frontmatter and a single placeholder body line. `astro.config.mjs` owns sidebar
  order via explicit `items` arrays (group label "Editing · For content editors"); no Editing
  leaf carries a Premium badge (the editor track is free). You author page bodies in place; you
  do not touch the config.
- **ds-4-2** (first screenshot capture pass) passed iteration 2. It captured 21 of 23 manifest
  shots; the editor-track shot **`editor-inactive-fields-panel` was DEFERRED and never captured**
  (the seeded showcase had no orphaned values to photograph — tracked as an open
  `COORDINATION-NOTE` routed to ds-9-1). Because ds-7-1 is prose-only, you do not consume the
  captured shots; the deferred shot is the one load-bearing fact — do not reference its PNG.

Read the current state of these files before authoring — do not assume original contents.

## Boundaries

You do not run the evaluator's checks for it, you do not write progress entries or update task
status, and you do not run state-changing git commands. You do not spawn sub-agents. You do not
commit (`agent-git-discipline` — the orchestrator owns git).

## Output Format

Return a summary following the generator-result handoff format
(`.context/praxis/templates/handoff/generator-result.md`):

1. **What was implemented** — the five pages authored, and how each subject was grounded in
   source (name the files you verified each claim against).
2. **Files changed** — every content page path.
3. **Deviations** — any scope calls, deferrals, or source-vs-plan mismatches, and why. State "no
   deviations" explicitly if none. Note in particular: the prose-only decision means the
   editor-track screenshot wiring (and the deferred `editor-inactive-fields-panel` shot) is
   carried forward to ds-9-1 — flag this as a deferral so the documentation step records the
   coordination note. If a behaviour claim could not be grounded in source, record it honestly.
4. **Lessons applied** — enumerate `spec-assumption-verification` and
   `test-failures-never-out-of-scope` by id and describe how each fired against concrete
   artefacts (claims verified against the named live source; the docs-build gate).

After completing all work, write a brief process reflection to
`handoffs/process-reflection-generator.md` per
`.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
