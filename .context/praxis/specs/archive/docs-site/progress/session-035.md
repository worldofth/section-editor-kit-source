# Session 035: ds-10-2 Documentation — Make per-post-type opt-in explicit in the docs

**Task**: ds-10-2  
**Phase**: 10  
**Type**: documentation  
**Status**: passed  

## Summary

The generator and evaluator both completed successfully. The documentation step records the deviations reported in the generator's handoff, confirms AVL disposition, notes the absence of coordination notes, and updates task status.

## Deviations from Plan

Two deviations were reported, both pre-approved and budget-uncounted as finding-corrects-assumption items:

**Deviation 1: Second regex pass required to catch a line-wrapped target** (pre_approved: true, budget_counted: false)

The task's enumerate-then-reconcile sweep relied on two regex passes. The prompt's prescribed regex (`rg -n 'block editor|Gutenberg|replaces the (default |block )?editor|...'`) does not match `getting-started/install.mdx:49-51`'s "The SEK editor replaces the\n   default editor…" because the phrase spans a source line-wrap, and `rg` matches per physical line. The prompt explicitly named this line range as a target, so the gap was caught by the explicit-target list rather than silently missed — but the enumeration step itself needed a second regex pass (`native editor|classic editor|SEK editor|...`) to independently surface it. This is a task-creation-assumption correction: the completeness-contract sweep in a future MDX-content task should account for line-wrap-spanning phrases, not assume the prose regex captures logical sentences intact.

**Deviation 2: Cross-references added use in-page anchors, not new headings** (pre_approved: true, budget_counted: false)

The task's "additive and minimal" boundary ruled out adding new headings just to have an anchor target. All three edits link to the existing `## Post-type configs` heading in `defining-sections/sek-yml.mdx` (Starlight's auto-generated slug `#post-type-configs`, confirmed present and unchanged) rather than introducing new subsections. The anchor was verified to resolve via the green Starlight build (Starlight validates internal links, including anchors, at build time).

## Assumption Validation Log Audit

The spec.md Assumption Validation Log (section "### Assumption Validation Log") contains five assumptions (A1–A5) established and validated during phases 1–5:
- A1 (Astro integration): Confirmed (Phase 3, ds-3-1)
- A2 (Docs build consumption): Confirmed (Phase 8, ds-8-1)
- A3 (Relative import resolution): Refined (Phase 1, ds-1-3)
- A4 (Getting-started walkthrough prerequisites): Confirmed (Phase 5, ds-5-1)
- A5 (Starlight peer range): Refined (Phase 1, ds-1-1)

**Disposition**: No row closes this phase. This is a documentation-content refinement task (edits to three MDX pages' prose to clarify per-post-type takeover gate behaviour) that does not exercise the technical-infrastructure assumptions A1–A5. The assumptions govern Astro integration viability, build isolation, deploy topology, walkthrough reproducibility, and Starlight compatibility — none of which are touched by prose edits to clarify user-facing editor takeover scope. All five assumptions remain at their current status (Confirmed or Refined, as recorded during phases 1–5) and are not advanced by this task's evidence. The AVL stands unmodified.

## Coordination Notes

None. The generator confirmed no cross-task prerequisites surfaced and no deliverables from downstream Phase 10 tasks are touched. All three edited files (install.mdx, sek-yml.mdx, reference/sek-yml.mdx) lie within this task's scope, and cross-links point to an existing anchor (`#post-type-configs`) that was neither created nor modified by this task.

## Lessons Applied

- **enumerate-then-reconcile-for-completeness-contracts (weight 3, prescribed)** — The generator ran the prompt's exact regex, then a second independent regex sweep to catch the line-wrap gap (Deviation 1), then read every hit's surrounding prose and reconciled all of them into the enumerate-then-reconcile table (including `not-relevant` hits). No hit was silently dropped. Evidence: generator-result-1.md § "Enumerate-then-reconcile table" and the reconciliation's 146-row table accounting for all regex matches.

- **handoff-runtime-read (weight 5, implied by the prompt's mandatory-read framing)** — The generator read ds-10-1's generator-result-1.md and evaluator-result-1.md before drafting any prose, grounding every new sentence in specific claims from those handoffs rather than task-creation-time description. Evidence: generator-result-1.md § "Predecessor grounding — ds-10-1 (mandatory runtime read)" with cited facts from ds-10-1's results.

- **spec-assumption-verification (weight 3)** — The prompt's line-number pointers for the named reframe targets (install.mdx:49-51, install.mdx:30-32, sek-yml.mdx:25, reference/sek-yml.mdx:20) were checked against live file content before editing rather than trusted verbatim; they matched (no drift since task-creation). Evidence: generator-result-1.md § "Predecessor grounding" noting "the line numbers matched".

- **test-failures-never-out-of-scope (weight 5)** — The generator ran the full `docs-build` gate (cd docs-site && npm run build) and confirmed exit 0 before handing forward, rather than passing through with unexplained warnings. The build passed with "33 page(s) built in 1.43s" and Starlight's internal-link validation confirmed all three new cross-links resolved. Evidence: generator-result-1.md § "docs-build" recording exit 0 and Starlight validation success.

## Completeness and Quality Notes

The enumerate-then-reconcile sweep produced 146 rows in the generator-result-1.md reconciliation table, accounting for every regex hit from both the primary and secondary sweep. The evaluator independently re-ran both sweeps and confirmed every generator row mapped to a covered hit — no relevant hit was found outside the generator's table. The evaluator's Phase 3 (Truthfulness against ds-10-1) cross-checked every new claim in the edited prose against ds-10-1's handoffs and confirmed all facts grounded correctly.

The docs build passed cleanly with no new warnings introduced. The two pre-existing warnings (Entry 404 not found, missing `site:` config key) are unrelated to this task's content edits and were already present.

## Session Status

**Documentation step status**: passed  
**Ready for**: task status update to passed, commit, and orchestrator handoff
