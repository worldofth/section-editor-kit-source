# Generator Result: dvr-3-5 (remediate editing, 5 pages)

## What was implemented

A construction-aware voice line-edit across all five `editing/` docs-site pages named in
scope: `composing-pages.mdx`, `live-preview.mdx`, `history-and-clipboard.mdx`,
`lost-values.mdx`, and `editing-values.mdx`. Every U+2014 em dash in body prose, headings,
image alt text, and list items was resolved by construction, never by a blind global
replace: appositive/parenthetical asides (including double-dash listing asides) converted
to parentheses; explanatory or summarizing constructions converted to a colon; "`— so`"
emphatic-joiner constructions converted to a comma before the coordinating conjunction
"so" (per the dvr-3-2/dvr-3-3 precedent); definition-list `**term** — description` pairs
converted to `**term**: description`; and one single-dash aside already nested inside an
existing parenthetical converted to a semicolon rather than nesting a second paren pair
(`editing-values.mdx`'s `showWhen` parenthetical). One emphatic contrastive clause
(`lost-values.mdx`'s "not instantly mid-session, because...") converted to a comma rather
than a colon, since it reads as a clarifying continuation, not an explanatory summary.

The task's flagged A5 borderline `component` site, `composing-pages.mdx:74` ("a nested
section list is the same component the root page uses"), was verified against `src/` and
reworded; see the dedicated disposition below.

No heading-policy changes were needed: every heading across all five pages was already
sentence-case (`## The section list`, `## Adding a section`, `## The split pane`,
`## Undo / redo`, `## The Inactive Fields panel`, `## Conditional visibility`, etc.), and
`## The Inactive Fields panel` correctly retains the genuine UI label `Inactive Fields`
capitalized while the rest of the heading is sentence-case, consistent with A4/H2. No
heading in any of the five pages carried an em dash. This is a punctuation/word-choice
line-edit under the truthfulness pin, not a rewrite: every path, config key, UI label,
keyboard shortcut, and behavior claim across all five pages is unchanged.

## Files changed

- `/data/projects/wp-component-editor/docs-site/src/content/docs/editing/composing-pages.mdx` — em-dash count 10 → 0; the `composing-pages.mdx:74` A5 `component` disposition: reworded to "renderer" (see Deviations); two double-dash listing/appositive asides converted to parentheses; one "see [link]" appositive converted to parentheses; three explanatory dashes converted to colons; no heading changes needed.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/editing/live-preview.mdx` — em-dash count 8 → 0; two double-dash appositive asides converted to parentheses; four explanatory dashes converted to colons; no terminology leaks found; no heading changes needed.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/editing/history-and-clipboard.mdx` — em-dash count 8 → 0; one double-dash appositive aside converted to parentheses; three explanatory dashes converted to colons; two "`— so`" constructions converted to comma-before-"so"; no heading changes needed.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/editing/lost-values.mdx` — em-dash count 7 → 0; two definition-list `**term** — description` pairs (`**Copy**`, `**Delete**`) converted to colons; one nested appositive-within-a-sentence converted to parentheses; three explanatory dashes converted to colons/comma (one recast as a comma-joined clarifying clause rather than a colon, see Deviations); no heading changes needed.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/editing/editing-values.mdx` — em-dash count 6 → 0; one already-nested single-dash aside converted to a semicolon (avoiding nested parens) inside an existing parenthetical; one double-dash emphatic aside converted to parentheses joined by the existing "so" clause; two explanatory dashes converted to a colon/comma-before-"so"; no heading changes needed.

All five files: `git diff --numstat` shows equal insertions/deletions per file (11/11,
8/8, 8/8, 7/7, 5/5) — every conversion is a same-line punctuation/word substitution; no
lines were added or removed by this edit. Confirmed via `git status --short`: only these
five files are modified in the working tree.

## Deviations

No deviation from the task's prescribed construction-aware approach. Two items are
worth recording explicitly: the task-flagged A5 judgment call, and one construction call
that departs slightly from the "explanatory → colon" default for a clarity reason.

1. **`composing-pages.mdx:74` — the A5 `component` disposition: reworded.** Original:
   `"There's no special-cased "child editor" — a nested section list is the same
   component the root page uses."` I verified this against the live `src/` tree before
   deciding: `src/components/fields/SectionsField.tsx` is the single React component
   dispatched by `FieldRenderer` (see `src/components/fields/FieldRenderer.tsx:255-259`)
   for both the root page's `type: 'sections'` field and any nested field of the same
   type (tabs, repeaters, etc.) — the exact fact the sentence asserts. The word
   "component" here is prose common-noun usage, not a backtick-wrapped React identifier,
   so the rulebook's code-identifier exemption does not automatically apply (same
   reasoning dvr-3-3 applied to `config-and-yaml.mdx:140`). Because this page targets
   content editors (not developers), introducing the raw identifier `SectionsField` into
   editor-facing prose would be a register mismatch the dev-facing `defining-sections/`
   pages don't have to worry about. A clean, equally precise synonym exists without that
   register shift: "renderer" (the same word dvr-3-3 used for an analogous case).
   Reworded to: `"There's no special-cased "child editor": a nested section list is the
   same renderer the root page uses."` The technical claim (the identical implementation
   is reused at every nesting depth) is unchanged; I chose reword over keep because a
   clean, register-appropriate, non-banned synonym was available and verified true
   against source, per A5's "reword when clean and non-precision-sacrificing" branch.
2. **`lost-values.mdx` — "the value reappears ... not instantly mid-session" recast as a
   comma, not a colon.** Original: `"...the value reappears in that field the next time
   the editor loads the page — not instantly mid-session, because the section-type
   config the running editor is using doesn't change underneath you while you're
   actively editing."` This dash introduces a clarifying contrast ("not X, because Y"),
   not a summarizing elaboration, so a colon would misrepresent the construction (a
   colon reads as "here's what that means," while the original reads as "to be precise,
   not X"). Recast with a comma: `"...the next time the editor loads the page, not
   instantly mid-session, because..."` No fact changed (reconciliation still runs on
   mount, not mid-session).

No restructure forced a genuine sentence split or dropped/altered any fact (no A1-style
trailing-colon-before-image/code-block hazard occurred in this batch; none of these five
pages has an em dash immediately preceding an image embed or code block).

## Coordination notes

None of the five pages in scope imports any `_generated/*.mdx` fragment (confirmed via
`rg -n '_generated'` across all five, zero hits), so no coordination note for Phase 2 is
required this batch.

## Acceptance Reasoning

**Per-page em-dash sweep (inventory-independent completeness check, per
`enumerate-then-reconcile-for-completeness-contracts`).** Ran `rg -c '\x{2014}' <page>`
per page, independent of the task-creation-time hypothesis, both before and after
editing:

```
composing-pages.mdx        U+2014 count: 0   (10 em dashes converted)
live-preview.mdx           U+2014 count: 0   (8 em dashes converted)
history-and-clipboard.mdx  U+2014 count: 0   (8 em dashes converted)
lost-values.mdx            U+2014 count: 0   (7 em dashes converted)
editing-values.mdx         U+2014 count: 0   (6 em dashes converted)
```

Total: 39 em dashes converted across the five pages, all construction-aware, zero
remaining. Double-hyphen sentence-break check (`rg -c ' -- '`) also ran per page: `0`
hits in all five pages, both before and after editing (none of the five pages used that
construction).

**Banned-term grep (zero-hit evidence, prose only).** Ran `rg -ni` per page against the
full 19-term bank (`solution|page builder|block|custom|content type|seamless|
frictionless|effortless|easy|simple|powerful|robust|disrupt|revolutionary|
game-changing|innovative|smart|clever`) plus a separate `component` sweep, post-edit:

- 19-term bank + `component`: `0` hits in all five pages (`composing-pages.mdx`,
  `live-preview.mdx`, `history-and-clipboard.mdx`, `lost-values.mdx`,
  `editing-values.mdx`). Pre-edit, `component` hit once (`composing-pages.mdx:74`,
  the A5 site, resolved per Deviation 1 above). No other banned-term hits existed
  pre-edit in any of the five pages (the audit's content-audit section confirmed the
  `editing/` pages were clean on persona/register/banned-terms except this one A5 site).

**Heading disposition.** Every heading in all five pages (`## The section list`,
`## Adding a section`, `## Reordering by dragging`, `## Duplicating and removing`,
`## Nesting`, `## The split pane`, `## What makes it faithful`, `## Keeping it
responsive`, `## Undo / redo`, `## Source (JSON) view`, `## Section clipboard`,
`## The Inactive Fields panel`, `## Recovery, from the editor's side`, `## Conditional
visibility`) was already sentence-case, with the genuine UI label `Inactive Fields`
retaining its capitalization inside an otherwise sentence-case heading (`## The
Inactive Fields panel`) and technical proper nouns (`JSON`) retaining exact casing per
H5. No heading in any of the five pages carried an em dash, so no heading-dash
conversion was needed this batch.

**Meaning-preservation basis for the two Deviations above:** each preserves the exact
technical claim of the original — the `component`→`renderer` reword names the same
verified-true architectural fact (one shared React component renders every section
list, root or nested); the comma recast in `lost-values.mdx` preserves the exact
contrastive relationship between "reappears on next load" and "not instantly
mid-session," only changing which punctuation joins the clauses.

**Truthfulness pin — facts preserved verbatim through every conversion.** Every UI
label, keyboard shortcut, path, and behavior claim across the five pages is
byte-identical to before editing except where the conversion touched punctuation or the
one `component`→`renderer` terminology recast. Concretely preserved verbatim: the
**Add a section** / **Sections** / **Global Sections** / **Clipboard** tab names and
picker behavior; the drag-handle reorder scoping rule (scoped to the level being
dragged in, independent drag context per list); the **Duplicate** / **Remove** actions
and the inline check/cancel confirmation pattern; the **Inline** section badge and its
stronger nested-field-loss warning; the free-tier, opt-in-per-post-type nature of live
preview; the 40/60 (documented as "two columns") split-pane layout and the
`data-section-id` attribute / preview-only Blade directive behavior; the debounced,
batched preview-update mechanism and the structural-change-triggers-full-reload
exception; the undo/redo keyboard shortcuts (`Ctrl`/`Cmd`+`Z`, `Ctrl`/`Cmd`+`Shift`+`Z`,
`Ctrl`+`Y`), the ~half-second same-field coalescing window, and the non-coalescing
section-level-operation rule; the **Source View** / **Visual Editor** toggle and its
read-only JSON contract; the section clipboard's per-user server storage, cross-page
paste capability, and 50-entry cap; the **Inactive Fields** panel's **Copy** / **Delete**
row actions and the reconciliation-on-mount recovery mechanism (not mid-session); the
`showWhen` conditional-visibility mechanism, including the switch-boolean "off" default
and the explicit-`0`-is-not-falsy rule; every code block, `<kbd>` tag, and image embed
path is untouched. The one word-choice edit (`component` → `renderer`) is verified true
against `src/components/fields/SectionsField.tsx` + `src/components/fields/
FieldRenderer.tsx:255-259`, not a fact change.

**`docs-build` result.** `cd docs-site && npm run build`: exit `0`. Build log:
`[sek-field-reference] emitted 43 field-type fragment(s) from the committed schema` →
`[build] 32 page(s) built in 1.30s` / `[build] Complete!`, matching the page count from
dvr-3-1 through dvr-3-4 (the docs tree's total page count is unaffected by this
content-only edit). The same pre-existing baseline warning recurred (`[WARN]
[@astrojs/sitemap] The Sitemap integration requires the \`site\` astro.config option.`),
confirmed unrelated to the five edited pages (a missing `site` key in
`astro.config.mjs`, present before this task and orthogonal to these five pages) and
does not block the build (exit 0), so per `test-failures-never-out-of-scope` it was
investigated and confirmed non-blocking rather than silently ignored.

## Lessons applied

- **`enumerate-then-reconcile-for-completeness-contracts`**: the inventory-independent
  live sweep (`rg -c '\x{2014}' <page>`) ran per page post-edit, landing at exactly `0`
  for all five pages; that zero-hit evidence is reproduced verbatim in the Acceptance
  Reasoning section above, not merely claimed in prose. The live per-page reads (not a
  line-number-anchored hypothesis) are also what surfaced the single `component`
  terminology site and its verification requirement against `src/` — a task-creation-time
  line-number reference alone would not have forced the full-sentence, full-file reads
  that confirmed both the em-dash completeness and the terminology disposition.
- **`test-failures-never-out-of-scope`**: ran `docs-build` after all edits and confirmed
  exit `0` with 32 pages built before considering the task done; the one pre-existing
  sitemap warning was investigated and confirmed unrelated/non-blocking (missing `site`
  key in `astro.config.mjs`, present before this task and orthogonal to these five
  pages) rather than waved through as "baseline, not our fault."
- **`handoff-runtime-read`**: read `dvr-3-3`'s `handoffs/generator-result-1.md` at
  runtime (per this task's prompt directive) to confirm the established Phase 3
  construction-aware conventions (double-dash → parentheses, explanatory → colon,
  "`— so`" → comma-before-conjunction, definition-list pairs → colon, nested-aside →
  comma/semicolon rather than nested parens) before drafting any edit, rather than
  re-deriving the conversion taxonomy from the base template alone.

## Process reflection

Written separately to `handoffs/process-reflection-generator.md`.
