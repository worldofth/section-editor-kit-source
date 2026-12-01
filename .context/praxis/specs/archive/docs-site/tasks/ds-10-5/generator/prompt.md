# Generator — ds-10-5: Recapture pass (crops, topbar artifact, clipboard shot, manifest reconcile)

You are a generator improving the docs screenshots. A human review found several shots are
too broad (full wp-admin frames where only an element matters), one shot carries a full-page
stitching artifact, and the section-clipboard page has no shot of the add-section modal's
clipboard/paste affordance. You re-capture the broad shots at tighter element crops, fix the
artifact, add the missing clipboard shot, and reconcile the manifest.

Working directory: `/data/projects/wp-component-editor/`.

Manifest: `docs-site/src/assets/screenshots/manifest.yaml` (24 records, each with `id`,
`description`, `source{url, viewport, selector, reducedMotion}`, `path`, `consumedBy`).
Recipe: `docs-site/src/assets/screenshots/RECIPE.md`. Capture discipline in `commands.json`
`browser-testing.screenshot`.

## Capture discipline (every shot)

`agent-browser set media reduced-motion` FIRST; `agent-browser screenshot --full <ABSOLUTE
path>` — the `--full`/`-f` flag BEFORE an ABSOLUTE path (`--full-page` and repo-relative paths
BOTH fail silently, exit 1 no file). For a tighter crop, scope the capture to the target
element (per-element screenshot / a `selector` other than `full`) rather than `--full` of the
whole admin page. `snapshot -i` before interacting; scope wysiwyg with `-s`. This is
agent-browser on the MAIN thread (`live-user-reproductions-belong-to-agent-browser-not-playwright`),
not Playwright. Capture the premium shots on the premium showcase, editor/free shots on the
free showcase (bring each up with `make up SITE=...`; domains + login in `commands.json`).

## The completeness contract (load-bearing)

Apply `enumerate-then-reconcile-for-completeness-contracts` (weight 3). Enumerate the
recapture surface inventory-independently and reconcile each shot to exactly one disposition
in a handoff table (`id | current selector | disposition | reason`):

```bash
rg -n 'selector: full' docs-site/src/assets/screenshots/manifest.yaml
```

Dispositions:
- **recrop** — re-capture scoped to the element that matters instead of the whole admin
  frame. Two are MANDATORY recrops the manifest itself flags as element-within-full-frame:
  `premium-section-usage-list` (crop to `#sek-section-usage-list`) and
  `premium-mass-migration-admin` (crop to `#sek-mass-migration-admin`). Beyond those, the
  following is the FIXED CANDIDATE SET — every id below MUST appear in the disposition table
  with an explicit `recrop` or `keep-full` verdict and a one-line reason, so completeness is
  auditable against a named list rather than left to open judgement:
  `editor-section-list-populated`, `editor-section-expanded-fields`,
  `editor-drag-handle-reorder`, `editor-duplicate-remove-confirm`, `editor-add-section-picker`,
  `editor-nesting-children`, `editor-nesting-tabs`, `editor-nesting-repeater`,
  `field-ux-post-object`, `field-ux-wysiwyg`, `field-ux-select`, `editor-source-json-view`,
  `editor-undo-redo-toolbar`, `editor-live-preview-split-pane`, `config-editor-section-list`,
  `config-editor-field-tabs-content-options`. The recrop-vs-keep-full CALL per candidate is
  yours (recrop where a tighter frame materially improves readability; keep-full where the
  full frame is genuinely the point) — but the candidate SET is fixed, not a matter of
  judgement: every id above gets a row. If the current live manifest lacks or renames any id
  above, note the discrepancy in the table rather than dropping it silently.
- **artifact-fix** — `editor-inactive-fields-panel` carries the "content above the WP topbar"
  full-page stitching artifact (the fixed wp-admin toolbar/sidebar repeats mid-image on tall
  stitched captures). Re-capture it as a focused viewport shot (NOT `--full`) so the artifact
  is gone, AND reconcile the manifest discrepancy: the prose comment already says
  focused-viewport but the `selector` field still reads `full` (~manifest.yaml:221) — set the
  field to match the real capture.
- **keep-full** — a shot whose full-page frame is genuinely correct; give it a row with the
  reason, do not recrop.
- **defer** — if the recapture volume is larger than one session can complete cleanly, LOG
  the deferred crops explicitly (id + why + top-up requirement) rather than silently omitting
  them (the plan's capture-volume risk). A deferral is a recorded coordination note, not a
  silent gap.

Every `selector: full` record and every human-review-named broad shot must appear in the
table with a disposition. Re-capture updates the PNG in place at its manifest `path` and, for
recrops/artifact-fixes, updates the record's `selector` (and `description` if the framing
changed).

## New shot — add-section-modal clipboard/paste

The section-clipboard page `docs-site/src/content/docs/editing/history-and-clipboard.mdx`
currently embeds only `editor-undo-redo-toolbar` and `editor-source-json-view`; it has NO
shot of the add-section modal showing the clipboard/paste affordance. Capture that shot (the
"Add a section" picker modal with the clipboard/paste option visible), add a NEW manifest
record for it (do not reuse `editor-add-section-picker`, whose `consumedBy` is
composing-pages / your-first-section), embed it into `history-and-clipboard.mdx` with prose
explaining what it shows, and set the new record's `consumedBy` to
`[editing/history-and-clipboard]`.

## Manifest two-way reconcile

After all edits, the manifest must be a clean two-way index: every record → a present
non-empty PNG at its `path`; every record's `consumedBy` page embeds it; every embedded shot
is in its record's `consumedBy`. No orphans, no under/over-wiring, no `selector: full` left on
a shot you recropped. Record the reconcile in the handoff.

## Fixture isolation

Per `fixture-isolation-for-round-trip-tests` (weight 5, browser-path clause): any seeding /
theme-config edit made to reach a crop state is throwaway — hand-revert via Read + Edit
(expect a `git checkout` denial), and confirm `git status --porcelain -- site/ docker/` is
empty at task end.

## docs-build

```bash
cd docs-site && npm run build
```

(Run `npm install` inside `docs-site` first if absent.) Must be green
(`test-failures-never-out-of-scope`) — the new clipboard embed path must resolve.

## Boundaries

- Edit only the screenshot PNGs, `manifest.yaml`, and `history-and-clipboard.mdx` (for the
  new embed). No other page prose, no plugin/source edits.
- Do NOT run `git add` / `git commit`. Do NOT spawn sub-agents.

## Output

Write your implementation summary to `handoffs/generator-result.md` per
`.context/praxis/templates/handoff/generator-result.md`: the full enumerate-then-reconcile
disposition table, per-shot capture evidence (exact agent-browser commands, absolute paths,
reduced-motion first), the new clipboard record + embed, the two-way manifest reconcile
result, any logged deferrals, the fixture-isolation `git status`, and the docs-build result.
Record the manifest `selector` discrepancy fix and any deferral as deviations
(`pre_approved: true`, `budget_counted: false`). Enumerate each prescribed lesson by id and
how it fired. Then write a process reflection to
`handoffs/process-reflection-generator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
