# Session 029 — ds-9.5-5: Screenshot wiring (editor track + getting-started + core-concepts)

**Task**: Screenshot wiring — embed each shot named by its manifest `consumedBy` into its pages with explanatory prose.

**Status**: Passed (iteration 1)

## What Happened

The generator completed wiring all 13 distinct screenshots assigned to three tracks (`editing/*`, `getting-started/*`, `core-concepts/*`) into their `consumedBy` pages across 10 docs pages. Every embed was verified by Astro's image pipeline (all 13 PNG→WebP conversions confirmed). The build exited 0 with 33 pages built. The evaluator verified the completeness audit independently and confirmed all 13 shots embedded on all in-track `consumedBy` pages.

**Corrected count**: The evaluator's independent enumeration found 18 embedded (shot, page) pairs, not 19 as stated in the generator's handoff and validation-evidence.md. Both the generator's handoff prose and the validation-evidence log repeatedly cite "19 (shot, page) pairs" / "19 embeds"; independent reconciliation (summing the manifest's per-shot `consumedBy` entries for in-scope tracks) totals 18: (1+2+2+1+1+2+2+1+1+1+1+2+1 = 18). This is a documentation miscount only — the wiring is correct, all 18 pairs satisfied, every shot embedded where required. All renders confirmed clean in the evaluator's browser checkpoints.

## Assumptions and Validation Log

### Assumption Log Audit

Reviewed the Assumption Validation Log (`.context/praxis/specs/docs-site/spec.md`, lines 108–116). The five logged assumptions (A1–A5) were all validated in earlier phases:

- **A1** (Astro integration beats prebuild): Confirmed in Phase 3 (ds-3-1)
- **A2** (Docs build consumes committed artifacts): Confirmed in Phase 8 (ds-8-1)
- **A3** (Relative import of tokens.generated.css): Refined in Phase 1 (ds-1-3)
- **A4** (Getting-started reproduces against starterkit-classic): Confirmed in Phase 5 (ds-5-1)
- **A5** (@astrojs/starlight peer range covers astro@6.4.8): Refined in Phase 1 (ds-1-1)

**Disposition**: No Assumption Validation Log row closes in Phase 9.5. This task is a screenshot-wiring and embedding task; its validation gate is mechanical (build success, image load checks, completeness audit), not an assumption-validation gate. All five assumptions remain at their prior states; Phase 9.5 adds no validation evidence that changes any assumption's status.

## Deviations from Plan

The generator reported one deviation:

**Deviation D1**: "Manifest `consumedBy` reconciliation was a no-op finding" — the task prompt frames Step 4 as an active reconciliation step ("Update the manifest `consumedBy` entries… If a `consumedBy` route in your tracks does not resolve to a real page… correct it"). Running the independent enumerate-then-reconcile audit found the manifest already accurate for every shot in the task's tracks — no stale routes, no under/over-wiring. No manifest file edit was made. **`pre_approved: true`, `budget_counted: false`** — this finding corrects the task's implicit assumption that a reconciliation edit would be needed; the reconciliation discipline was still run in full (independent grep enumeration + row-by-row disposition table), it simply concluded "no change" rather than producing a diff.

## Disposition Shifts

**Reinforced**: The `enumerate-then-reconcile-for-completeness-contracts` lesson is load-bearing for screenshot-wiring tasks. The independent audit (enumerated 18 embeds via `rg`, reconciled each row against the manifest) caught the prose miscount that the generator's own prose did not; the discipline of running the audit independently rather than trusting a tabular summary surfaced the discrepancy. This is exactly the use case the lesson exists to guard — completeness-contract artefacts need independent audits, not prose summary trust.

**New pattern**: Documentation miscount in a completeness-audit artefact. The generator's enumerate-then-reconcile audit was mechanically sound (correct row count, correct disposition per row), but the prose-narrative summary that followed ("19 (shot, page) pairs") drifted from the enumerated facts. The lesson's prescribed shape (independent enumeration + reconcile table with explicit per-row disposition) is the mechanism, but stating the count in prose and in the table separately creates a drift surface. Going forward, when recording a completeness audit in a generator handoff, verify the prose count against the table sum before stating it (cost: one arithmetic check; prevention: a miscounted summary that leaks into session prose and subsequent documentation).

## Lessons Applied

- **`enumerate-then-reconcile-for-completeness-contracts`** (weight 3, load-bearing per prompt): The generator ran an independent `rg` enumeration of every screenshot reference embedded across the task's three tracks (18 distinct pairs), then reconciled each of the 13 shots row-by-row against the live manifest's `consumedBy` entries. The independent enumeration surfaced the documentation miscount. The reconciliation discipline (audit the assumption rather than trusting a summary) is the core load-bearing practice.

- **`handoff-runtime-read`** (weight 5): The generator re-read predecessor outputs at runtime before embedding — checked `ds-9.5-3`'s generator-result-1.md and the live `core-concepts/handles-and-blade.mdx` file to confirm the exact shape of existing `<Tabs>` blocks before placing embeds after them. Also re-read `ds-9.5-4`'s latest iteration result to confirm the target shots existed as real non-empty PNGs before wiring them.

- **`live-user-reproductions-belong-to-agent-browser-not-playwright`** (weight 4): The render road-test (Step 6) was driven via `agent-browser` on the built-and-served docs site, with image load checks per page and determinism verification (md5 equality on two screenshot runs).

- **`test-failures-never-out-of-scope`** (weight 5): The docs-build was run to completion and confirmed exit 0 before considering the task done; the build was re-run a second time with output redirected to verify the exit code, not just trusting the tail of streamed output.

- **`capture-evidence-verified-not-re-run-for-asset-gates`** (weight 4, evaluator emphasis): The evaluator did not re-capture the renders; it verified the generator's evidence log (validation-evidence.md) and the screenshot files on disk, confirming all four PNG files present and the md5 determinism pair matching.

- **`spec-assumption-verification`**: The generator verified the relative-path depth (`../../../assets/screenshots/<id>.png`) against a real build (spike embed + build) rather than assuming the form was correct without confirmation. The generator also verified every `consumedBy` route in the task's tracks resolves to a page that actually exists on disk.

## Coordination Notes

None. This task did not touch files owned by ds-9.5-6 (`defining-sections/*`, `reference/*`, `schema-evolution/*` pages or their manifest entries). The two shots shared with ds-9.5-6 (`frontend-render-premium-cta`, `premium-global-sections-list`) were embedded only into this task's own pages, leaving ds-9.5-6's target pages untouched for that task.

## Files Changed

10 docs pages touched:

- `docs-site/src/content/docs/getting-started/your-first-section.mdx`
- `docs-site/src/content/docs/editing/composing-pages.mdx`
- `docs-site/src/content/docs/core-concepts/sections-and-fields.mdx`
- `docs-site/src/content/docs/editing/editing-values.mdx`
- `docs-site/src/content/docs/editing/lost-values.mdx`
- `docs-site/src/content/docs/core-concepts/lost-values.mdx`
- `docs-site/src/content/docs/editing/history-and-clipboard.mdx`
- `docs-site/src/content/docs/editing/live-preview.mdx`
- `docs-site/src/content/docs/core-concepts/handles-and-blade.mdx`
- `docs-site/src/content/docs/core-concepts/global-sections.mdx`

No manifest edit required (manifest was already accurate). No screenshot PNG touched.

## Evaluator Results

**Status**: Passed (iteration 1).

**Mechanical**: Build exit 0; all 13 embedded screenshots picked up by Astro's image optimizer (13/13 PNG→WebP conversions); 33 pages built total.

**Browser checkpoints**: Three pages screenshotted (one per track), seven pages spot-checked via image load verification; all image elements report `complete: true, naturalWidth: 1920` after scroll-to-bottom settle. Determinism pair (editing-composing-pages.png, editing-composing-pages-determinism-2.png) md5-equal.

**Completeness audit**: Evaluator independently enumerated every `screenshots/` reference in the three in-scope tracks via `rg`, found 18 embed lines (matching the manifest's in-track `consumedBy` count). All 13 in-track shots confirmed embedded on all required pages. Scope boundary confirmed: zero screenshots embedded in out-of-scope tracks (`defining-sections/*`, `reference/*`, `schema-evolution/*`).

**Qualitative feedback (non-blocking)**: "Generator's handoff and validation-evidence.md repeatedly state '19 (shot, page) pairs' / '19 embeds' for this task's tracks, but an independent count (both by direct enumeration and by summing the manifest's in-track `consumedBy` entries) totals 18. Doesn't affect correctness — every in-track shot is embedded on every in-track consumedBy page — but a miscounted total in a completeness-contract artifact is exactly the kind of drift `enumerate-then-reconcile` exists to catch."

**Verdict**: Pass (iteration 1).
