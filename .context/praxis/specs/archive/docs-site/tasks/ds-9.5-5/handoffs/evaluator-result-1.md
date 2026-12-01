# Evaluator Result: ds-9.5-5

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: passed
  browser: passed
  overall: passed

## Phase 1 — Mechanical gate

```
cd docs-site && npm run build
```

Exit code 0. 33 pages built (see full transcript below). All 13 embedded
screenshots were picked up by Astro's image pipeline (13/13 webp conversions,
all cache hits from the generator's own build). The one pre-existing
`[WARN] [content] Entry docs → 404 was not found.` warning is unrelated to
this task and does not affect exit status (root tokens not-applicable per
Isolated Sub-Package Profile).

```
09:47:57 [starlight:pagefind] Found 33 HTML files.
09:47:57 [starlight:pagefind] Finished building search index in 79ms.
09:47:57 [WARN] [@astrojs/sitemap] The Sitemap integration requires the `site` astro.config option. Skipping.
09:47:57 [build] 33 page(s) built in 1.38s
09:47:57 [build] Complete!
```

(Full build re-run independently by the evaluator, not just re-read from the
generator's handoff; matches the generator's reported 33-page/exit-0 result.)

## Phase 2 — Render road-test evidence verification (not re-run)

Read `handoffs/validation-evidence.md` in full. It demonstrates, per page, a
verbatim `agent-browser eval` image-load check
(`{complete: true, naturalWidth: 1920}` for every embedded `<img>`, after a
scroll-to-bottom + settle for lazy-loaded images) across all 10 wired pages —
one page per in-scope track is screenshotted
(`getting-started/your-first-section`, `editing/composing-pages`,
`core-concepts/sections-and-fields`), and the remaining 7 pages are
spot-checked via the same load-check without a separate screenshot, which
satisfies the prompt's "at least one page per track" bar. No broken-image
(`naturalWidth: 0`) or 404 result appears anywhere in the log except as an
explicitly-explained transient lazy-load state that was re-checked and passed.

Screenshots confirmed present on disk:

```
core-concepts-sections-and-fields.png        498k
editing-composing-pages-determinism-2.png    562k
editing-composing-pages.png                  562k
getting-started-your-first-section.png       813k
```

Determinism check independently re-verified by the evaluator (re-ran
`md5sum` on both files on disk, not just trusting the log):

```
0d6baa0508cca36fc7e21273df87c244  editing-composing-pages.png
0d6baa0508cca36fc7e21273df87c244  editing-composing-pages-determinism-2.png
```

Identical — determinism confirmed. Evidence is consistent, complete, and
shows no broken image. Phase 2 passes.

## Phase 3 — Completeness audit (enumerate-then-reconcile)

Independently enumerated every `screenshots/` reference embedded in
`editing/*`, `getting-started/*`, `core-concepts/*` via:

```
rg -n '!\[|astro:assets|screenshots/' docs-site/src/content/docs/editing docs-site/src/content/docs/getting-started docs-site/src/content/docs/core-concepts
```

Found 18 embed lines (not the 19 the generator's prose repeatedly claims —
see Feedback below; this is a documentation miscount, not a wiring gap, see
reconciliation table).

### Shot → page reconcile table (evaluator's independent audit)

| shot id | in-track `consumedBy` (manifest) | embedded? | prose before embed | alt text |
|---|---|---|---|---|
| `editor-empty-state` | getting-started/your-first-section | yes (line 171) | yes (Step 4 intro) | descriptive |
| `editor-section-list-populated` | editing/composing-pages, core-concepts/sections-and-fields | yes both (19, 35) | yes | descriptive |
| `editor-section-expanded-fields` | editing/composing-pages, editing/editing-values | yes both (23, 13) | yes | descriptive |
| `editor-drag-handle-reorder` | editing/composing-pages | yes (47) | yes | descriptive |
| `editor-duplicate-remove-confirm` | editing/composing-pages | yes (57) | yes | descriptive |
| `editor-add-section-picker` | editing/composing-pages, getting-started/your-first-section | yes both (35, 176) | yes | descriptive |
| `editor-inactive-fields-panel` | editing/lost-values, core-concepts/lost-values | yes both (23, 35) | yes | descriptive |
| `editor-source-json-view` | editing/history-and-clipboard | yes (46) | yes | descriptive |
| `editor-undo-redo-toolbar` | editing/history-and-clipboard | yes (34) | yes | descriptive |
| `editor-live-preview-split-pane` | editing/live-preview | yes (24) | yes | descriptive |
| `premium-global-sections-list` | core-concepts/global-sections (in-track); defining-sections/global-sections-authoring (out-of-track, ds-9.5-6) | yes, in-track only (52); confirmed absent from defining-sections | yes | descriptive |
| `frontend-render-free-hero` | core-concepts/sections-and-fields, core-concepts/handles-and-blade | yes both (41, 95) | yes | descriptive |
| `frontend-render-premium-cta` | core-concepts/handles-and-blade (in-track); defining-sections/render-pipeline (out-of-track, ds-9.5-6) | yes, in-track only (99); confirmed absent from defining-sections | yes | descriptive |

13/13 in-track shots embedded, 18/18 in-track `(shot, page)` `consumedBy`
pairs satisfied (1+2+2+1+1+2+2+1+1+1+1+2+1 = 18, matching the manifest's
in-track `consumedBy` count exactly). No shot in scope is missing from a
page it's supposed to appear on.

### consumedBy reality check

`docs-site/src/assets/screenshots/manifest.yaml` shows zero diff
(`git status` on the manifest returns nothing) — no edit was made, consistent
with the generator's claim that all in-track `consumedBy` routes already
resolved to real, existing `.mdx` pages before this task and remain accurate.
Verified independently: every in-track `consumedBy` route above is a page
that exists in `docs-site/src/content/docs/` and is now the target of a real
embed.

### Scope boundary

```
rg -l 'screenshots/' docs-site/src/content/docs/defining-sections docs-site/src/content/docs/reference docs-site/src/content/docs/schema-evolution
```

returns nothing — zero images embedded in `defining-sections/*`,
`reference/*`, or `schema-evolution/*`. `frontend-render-premium-cta` is
confirmed embedded only in `core-concepts/handles-and-blade` (not
`defining-sections/render-pipeline`); `premium-global-sections-list` is
confirmed embedded only in `core-concepts/global-sections` (not
`defining-sections/global-sections-authoring`). Scope boundary respected.

`git status --short` on `docs-site/src/content/docs/` confirms exactly the
10 files the generator's handoff lists as touched — no other page was
modified:

```
 M docs-site/src/content/docs/core-concepts/global-sections.mdx
 M docs-site/src/content/docs/core-concepts/handles-and-blade.mdx
 M docs-site/src/content/docs/core-concepts/lost-values.mdx
 M docs-site/src/content/docs/core-concepts/sections-and-fields.mdx
 M docs-site/src/content/docs/editing/composing-pages.mdx
 M docs-site/src/content/docs/editing/editing-values.mdx
 M docs-site/src/content/docs/editing/history-and-clipboard.mdx
 M docs-site/src/content/docs/editing/live-preview.mdx
 M docs-site/src/content/docs/editing/lost-values.mdx
 M docs-site/src/content/docs/getting-started/your-first-section.mdx
```

### `<Tabs>` structure integrity (ds-9.5-3)

```
rg -n '<Tabs|</Tabs>|<TabItem' docs-site/src/content/docs/core-concepts/handles-and-blade.mdx docs-site/src/content/docs/getting-started/your-first-section.mdx
```

Both files retain a balanced `<Tabs syncKey="theme-lang">` ... `</Tabs>`
block with two `<TabItem>` children each; the new embeds in
`handles-and-blade.mdx` sit after the closing `</Tabs>` tag (line 88, embeds
at 95/99) and the embeds in `your-first-section.mdx` sit before/inside Step 4
content, outside the tabs block (tabs close at line 120, embeds are at
171/176, well after). Tab structure undisturbed.

# Browser Checkpoints

(Evidence verified per `capture-evidence-verified-not-re-run-for-asset-gates`
— not re-captured by the evaluator. See Phase 2 above.)

- description: "getting-started/your-first-section renders both embedded shots"
  status: passed
  screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/docs-site/tasks/ds-9.5-5/handoffs/screenshots/getting-started-your-first-section.png"
- description: "editing/composing-pages renders all 5 embedded shots (determinism pair)"
  status: passed
  screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/docs-site/tasks/ds-9.5-5/handoffs/screenshots/editing-composing-pages.png"
- description: "core-concepts/sections-and-fields renders both embedded shots"
  status: passed
  screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/docs-site/tasks/ds-9.5-5/handoffs/screenshots/core-concepts-sections-and-fields.png"

# Qualitative Feedback

- issue: "Generator's handoff and validation-evidence.md repeatedly state '19 (shot, page) pairs' / '19 embeds' for this task's tracks, but an independent count (both by direct enumeration and by summing the manifest's in-track `consumedBy` entries) totals 18."
  why: "Doesn't affect correctness — every in-track shot is embedded on every in-track consumedBy page, confirmed by direct rg sweep against the manifest — but a miscounted total in a completeness-contract artifact is exactly the kind of drift `enumerate-then-reconcile` exists to catch, and future readers may trust the stated '19' over doing their own recount."
  suggestion: "No file change needed for this task; note for the next handoff that wrote a total to double-check it against the enumerated table row sum before stating it."
  files:
    - ".context/praxis/specs/docs-site/tasks/ds-9.5-5/handoffs/generator-result-1.md"
    - ".context/praxis/specs/docs-site/tasks/ds-9.5-5/handoffs/validation-evidence.md"

# Verdict
verdict: pass
iteration: 1
