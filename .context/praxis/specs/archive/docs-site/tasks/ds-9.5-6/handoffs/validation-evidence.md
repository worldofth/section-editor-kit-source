# Validation Evidence — ds-9.5-6: Screenshot wiring (dev track + reference + premium)

## Docs build (Step 5)

```
cd docs-site && npm run build
```

Ran with `node_modules` already present (no `npm install` needed). Second run redirected
to a log file specifically to assert the exit code (per `test-failures-never-out-of-
scope`, rather than trusting the tail of streamed output):

```
$ npm run build > /tmp/.../ds-9.5-6-build2.log 2>&1; echo "EXIT CODE: $?"
EXIT CODE: 0
```

33 pages built. The `generating optimized images` step logged 23/23 PNG → WebP
conversions (10 reused cache entries from ds-9.5-5's embeds, 13 new/updated entries for
this task's embeds — the 12 in-scope shots across their 15 embed sites, several shared
`.webp` outputs reused across the two pages a shot appears on). The one pre-existing
`[WARN] [content] Entry docs → 404 was not found.` warning is unrelated to this task
(present before any change in this session, carried in every prior phase's build log) and
does not affect the build's exit status.

## Render road-test (Step 6)

Server: `cd docs-site && npm run preview -- --port 4322` (backgrounded). Probed with
`curl -sI http://localhost:4322/` → `HTTP/1.1 200 OK` before driving `agent-browser`.

`agent-browser set media reduced-motion` was run first, before any navigation.

For each page, `agent-browser navigate` opened the page, then an `agent-browser eval`
script scrolled every `<img>` into view (Astro's markdown-image output is lazily loaded,
so `naturalWidth` reads `0` until the image enters the viewport) and re-read
`naturalWidth`/`complete` on every image on the page. A screenshot was then captured to an
absolute path under `handoffs/screenshots/`.

### `/reference/field-types-catalogue/` (6 embeds — all shots shared with `defining-sections/field-types`, plus the three field-ux shots)

```
[
  {"src":".../field-ux-select.CJLlVmyC_1eXu71.webp","naturalWidth":1920,"complete":true},
  {"src":".../editor-nesting-tabs.0-iBSRRH_ZiEIud.webp","naturalWidth":1920,"complete":true},
  {"src":".../editor-nesting-repeater.XvnyqQpD_Z1nwbpl.webp","naturalWidth":1920,"complete":true},
  {"src":".../editor-nesting-children.CYicVc7__G3l1X.webp","naturalWidth":1920,"complete":true},
  {"src":".../field-ux-post-object.BGlcII7q_FLzqL.webp","naturalWidth":1920,"complete":true},
  {"src":".../field-ux-wysiwyg.DrZOv0KH_1B2fOw.webp","naturalWidth":1920,"complete":true}
]
```

All 6 loaded (naturalWidth 1920, complete true — no 404 placeholder). Screenshot:
`/data/projects/wp-component-editor/.context/praxis/specs/docs-site/tasks/ds-9.5-6/handoffs/screenshots/field-types-catalogue-1.png`

### `/defining-sections/config-editor/` (3 embeds)

```
[
  {"src":".../config-editor-section-list.J1NAacj3_99bCw.webp","naturalWidth":1920,"complete":true},
  {"src":".../config-editor-field-tabs-content-options.CJapStXC_Z1gmtcO.webp","naturalWidth":1920,"complete":true},
  {"src":".../premium-section-usage-list.tCYKqQO9_tUiSp.webp","naturalWidth":1920,"complete":true}
]
```

All 3 loaded. Screenshot:
`/data/projects/wp-component-editor/.context/praxis/specs/docs-site/tasks/ds-9.5-6/handoffs/screenshots/config-editor-1.png`

### `/schema-evolution/mass-migration/` (1 embed)

```
[{"src":".../premium-mass-migration-admin.Co7icEsy_1mthA7.webp","naturalWidth":1920,"complete":true}]
```

Loaded. Screenshot:
`/data/projects/wp-component-editor/.context/praxis/specs/docs-site/tasks/ds-9.5-6/handoffs/screenshots/mass-migration-1.png`

### `/defining-sections/global-sections-authoring/` (1 embed)

```
[{"src":".../premium-global-sections-list.CGKTzRg3_Z1lDLsv.webp","naturalWidth":1920,"complete":true}]
```

Loaded. Screenshot:
`/data/projects/wp-component-editor/.context/praxis/specs/docs-site/tasks/ds-9.5-6/handoffs/screenshots/global-sections-authoring-1.png`

### `/defining-sections/render-pipeline/` (1 embed)

```
[{"src":".../frontend-render-premium-cta.ApE8IDZ4_Z1AfLqj.webp","naturalWidth":1920,"complete":true}]
```

Loaded. Screenshot:
`/data/projects/wp-component-editor/.context/praxis/specs/docs-site/tasks/ds-9.5-6/handoffs/screenshots/render-pipeline-1.png`

### `/defining-sections/field-types/` (3 embeds)

```
[
  {"src":".../editor-nesting-children.CYicVc7__G3l1X.webp","naturalWidth":1920,"complete":true},
  {"src":".../editor-nesting-tabs.0-iBSRRH_ZiEIud.webp","naturalWidth":1920,"complete":true},
  {"src":".../editor-nesting-repeater.XvnyqQpD_Z1nwbpl.webp","naturalWidth":1920,"complete":true}
]
```

All 3 loaded. Screenshot:
`/data/projects/wp-component-editor/.context/praxis/specs/docs-site/tasks/ds-9.5-6/handoffs/screenshots/field-types-1.png`

**Total: all 6 in-track pages checked, 15/15 embedded `<img>` elements confirmed loaded
(naturalWidth 1920, complete true, no 404 placeholder) — matching the 15 (shot, page)
pairs from the independent enumeration in `generator-result.md`.**

## Determinism check (Step 6.3)

Captured `/defining-sections/render-pipeline/` twice in a row (same viewport, same
reduced-motion setting, images pre-scrolled into view before each capture):

```
$ md5sum render-pipeline-determinism-a.png render-pipeline-determinism-b.png
ae6fe1bc26c88371c76550e94b186ba5  render-pipeline-determinism-a.png
ae6fe1bc26c88371c76550e94b186ba5  render-pipeline-determinism-b.png
```

Identical md5sum — the capture is deterministic under reduced-motion.

Screenshots (absolute paths):
`/data/projects/wp-component-editor/.context/praxis/specs/docs-site/tasks/ds-9.5-6/handoffs/screenshots/render-pipeline-determinism-a.png`
`/data/projects/wp-component-editor/.context/praxis/specs/docs-site/tasks/ds-9.5-6/handoffs/screenshots/render-pipeline-determinism-b.png`

## Cleanup

`agent-browser close` was run before stopping the preview server. The preview server was
stopped with `pkill -f "astro preview"`; stop confirmed by probing the port afterward
(`curl -sI http://localhost:4322/` timed out / connection refused), not by `pgrep`
matching the probe command's own line.

`git status --porcelain` after the road-test shows only the 6 source `.mdx`/manifest
edits (declared deliverable) plus the new, untracked `handoffs/screenshots/` directory —
no PNG asset, fixture, or unrelated file was touched.
