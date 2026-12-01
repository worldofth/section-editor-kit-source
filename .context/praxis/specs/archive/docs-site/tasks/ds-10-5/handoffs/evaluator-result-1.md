# Evaluator Result: ds-10-5

Template: `.context/praxis/templates/evaluator/prompt-markdown-with-browser-roadtest.md`,
"Adaptation: PNG / captured-asset deliverables" section, per `evaluator/prompt.md`'s binding
of the mechanical gate to `docs-build`.

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: passed
  browser: passed
  overall: passed

## Phase 1 — Mechanical gate (docs-build)

Ran `cd docs-site && npm run build` (node_modules already present, no install needed).
Exit 0. `33 page(s) built in 1.18s`; all 26 manifest images resolved through the optimizer
(19/26 was the newly-resolved `editor-add-section-clipboard`, remaining 25 reused cache
entries — expected, since their bytes were already on disk from the generator's run). Only
the two pre-existing, unrelated warnings noted in prior tasks' handoffs appear (`Entry docs →
404 was not found`, and the `@astrojs/sitemap` `site:` config warning) — neither references
any file this task touched. The new clipboard embed path (`editing/history-and-clipboard.mdx`
→ `editor-add-section-clipboard.png`) resolved cleanly. TypeScript tokens correctly
not-applicable (no `.ts`/`.tsx` in this deliverable).

## Phase Br — Recapture + manifest two-way reconciliation (VERIFY, not re-run)

**1. Recrops landed + fixed candidate set complete.** Read the manifest directly (not just
the handoff's disposition table) and confirmed every changed record's `selector` is a
non-`full` value with a `ds-10-5` comment recording the reason:
`editor-section-list-populated`, `editor-section-expanded-fields`,
`editor-drag-handle-reorder`, `editor-duplicate-remove-confirm`, `editor-add-section-picker`,
`editor-nesting-children`, `editor-nesting-tabs`, `editor-nesting-repeater`,
`field-ux-post-object`, `field-ux-wysiwyg`, `field-ux-select`, `editor-source-json-view`,
`editor-undo-redo-toolbar`, `editor-live-preview-split-pane`, `config-editor-section-list`,
`config-editor-field-tabs-content-options` — all 16 fixed-candidate ids from the generator
prompt appear in the manifest with a `recrop` disposition and a landed non-`full` selector.
Both MANDATORY recrops (`premium-section-usage-list` → `#sek-section-usage-list`,
`premium-mass-migration-admin` → `#sek-mass-migration-admin`) landed with the correct
selectors. Spot-checked 4 of the recropped PNGs directly (`editor-undo-redo-toolbar.png`,
`premium-section-usage-list.png`, `premium-mass-migration-admin.png`,
`editor-add-section-picker.png`) — each visually matches its manifest description exactly
(tight 3-icon crop with padding; populated usage table with no dead space below; Mass
Migration admin with the Section-handle dropdown open showing hero/cta/team; add-section
modal cropped to the dialog with a retained backdrop margin).

**2. Artifact fixed + discrepancy reconciled.** `editor-inactive-fields-panel`'s manifest
`selector` now reads `viewport` (not `full`), with a `ds-10-5 artifact-fix` comment recording
that the PNG itself was already artifact-free and only the field was stale. Read the PNG
directly: a single, non-repeated WP admin top bar/sidebar with the Hero section's expanded
Inactive Fields panel below (`legacySubheadingOrphan` entry) — no "content above the WP
topbar" doubling. `git status --porcelain` confirms the PNG bytes are untouched (not present
in the diff), consistent with a metadata-only fix.

**3. New clipboard shot.** `editor-add-section-clipboard` is a new manifest record (`id`
distinct from `editor-add-section-picker`), `consumedBy: [editing/history-and-clipboard]`
exactly, and is embedded in `docs-site/src/content/docs/editing/history-and-clipboard.mdx`
(line 64) between the "To paste..." paragraph and the 50-entry-cap paragraph, with descriptive
alt text. Read the PNG directly: the Clipboard tab open, showing Feature Highlights and Hero
entries with value previews and Paste/Remove(trash) actions — matches the manifest
description and the mdx prose.

**4. Non-zero size.** `stat -c '%s %n'` over every PNG in
`docs-site/src/assets/screenshots/`: smallest is `editor-undo-redo-toolbar.png` at 3,311
bytes (consistent with its extreme tight icon-only crop), all others range from ~12KB to
~1.1MB. None is 0/near-zero.

**5. Two-way index clean.** Ran an independent reconciliation (not the generator's script,
freshly written): (a) extracted all 26 `id:` values from the manifest; (b) extracted every
distinct `assets/screenshots/<id>.png` reference across all `.mdx` files under
`docs-site/src/content/docs/` — also 26, one-to-one, zero orphans and zero dangling embeds;
(c) parsed each record's `consumedBy` list and diffed it against the actual set of pages that
embed that id — **exact match for all 26 records**, zero under-wiring, zero over-wiring.
Re-ran `rg -n 'selector: full' docs-site/src/assets/screenshots/manifest.yaml`: exactly 6
hits remain (`editor-empty-state`, `premium-global-sections-list`,
`premium-global-section-edit-nested`, `editor-global-section-field`,
`frontend-render-free-hero`, `frontend-render-premium-cta`) — these are precisely the 6
records the disposition table dispositions `keep-full` with a reason each; no un-recropped
holdout.

**6. Determinism + fixture isolation + deferrals.** The handoff records `set media
reduced-motion` at session start and again after the one planned session `close`/re-login, per
the determinism convention. `git status --porcelain -- site/ docker/` independently re-run at
evaluation time: **empty** — confirms the seeded `wp_sek_section_usage` rows, the cleared/
restored post-object value, and the copied/removed clipboard entries were all reverted with no
residue in the tracked `site/`/`docker/` trees. No deferrals were logged in this pass (all 26
records captured/fixed/added; none deferred) — consistent with the manifest header comment's
"none deferred."

**Phase P / Behavioural-S: N/A** — this is a captured-PNG deliverable (plus one manifest.yaml
and one .mdx embed edit); there is no prose/SKILL surface to pattern-parity-check or
quote-source-audit against a conversational archetype.

## Findings

None. All Phase Br sub-checks (1–6) verified against the manifest, the mdx embed, and direct
PNG inspection — not merely trusted from the handoff's prose. Independent reconciliation
script and re-run greps corroborate the generator's own reconcile rather than merely
re-stating it.

# Verdict
verdict: pass
iteration: 1
