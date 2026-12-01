# Task Creation Result — ds-4-review

## Task overview

ds-4-review is the Phase 4 review — the single-phase code review covering ds-4-1 (the screenshot manifest
schema + reproducible recipe) and ds-4-2 (the first capture pass against both showcase stacks). It uses
the review pipeline (review → human-decision → optional review-fix → documentation) and depends on both
Phase 4 implementation tasks. Its job is to reality-test the phase's drift-resistance machinery: that the
manifest is a complete two-way index, that every capture is reproducible from its recorded recipe, and
that the acceptance criterion "the screenshot manifest is complete and every capture is reproducible from
its recorded recipe" holds. On a clean review it advances the spec to Phase 5.

## Template catalogue patterns referenced

`review/prompt.md` adapts `templates/review/phase-review.md`, preserving the three-section spine verbatim
(Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations)
and layering the Phase-4 focus areas as Section 1 findings/subsections, with one phase-specific appendix
(Capture-Reproducibility Verification) placed after Section 3. `review/human-decision.md` and
`review/review-fix.md` adapt their canonical templates with minimal change — the three-gate structure is
intact, the human-decision step owns scoping, and review-fix honours the recorded decisions. The
documentation step uses `templates/documentation/review.md` (the review-pipeline documentation variant),
which is the single writer of the review task's status and progress session.

## Validations rationale

Review tasks carry no `validations` array of their own — the review re-verifies the phase's gates from the
implementation tasks' evidence. Those gates are reshaped in the report's Validation Results: a `browser`
evidence-verification row for ds-4-2 (the generator-recorded agent-browser capture road-test), and a note
that ds-4-1 carries no mechanical gate (a markdown/YAML deliverable). The base template's Type-check / Lint
/ Tests / Build rows are marked N/A, and `docs-build` / `docs-test` are N/A for this phase because no built
page imports the manifest or the PNGs yet. The appendix re-verifies the manifest ↔ on-disk-image
reconciliation independently at review time, VERIFY-not-re-run (docker + agent-browser are not assumed
available at review time).

## Prompt design choices

The review prompt is optimised to reality-test the phase's completeness contract without re-running
captures. Its load-bearing focus area is the two-way manifest reconciliation — every manifest entry → a
present, non-empty PNG at its recorded recipe (or an explicitly deferred-and-logged entry), and every PNG
→ a manifest entry — run inventory-independently against the on-disk files rather than trusting the
generator's count, because this is the spec's acceptance criterion. Deferred-shot handling is explicit: a
shot not captured this pass must survive as a `COORDINATION-NOTE (open)` carry-forward for ds-9-1's top-up,
and the review dispositions each open note rather than letting it evaporate. The prompt embeds the phase's
disciplines as findings: capture-discipline evidence (reduced-motion first, absolute paths),
agent-browser-not-Playwright (no Playwright spec authored), fixture isolation (no committed showcase
fixture edited to stage a shot), and product-tier-label-only prose for premium surfaces. The AVL section
directs the reviewer to confirm no Phase-4 row closes and to catch an A4 overclaim (A4 is ds-5-1's, not
this phase's). Section 3 assesses the first-use adaptation of
`evaluator/prompt-markdown-with-browser-roadtest.md` to a PNG-asset capture deliverable as
catalogue-evolution signal. The documentation step sets `next_task = ds-5-1` after a clean review (its
dependency ds-2-1 is passed; by phase order it precedes the also-eligible ds-6-1 and ds-7-1).

## Concerns and risks

The main risk is a **false-complete manifest** — the review trusting the generator's "all captured" claim
rather than reconciling the manifest against the on-disk PNGs both ways; the appendix's inventory-
independent two-way reconciliation guards it. The second is a **silently-dropped capture family** masked as
"deferred" without a logged reason; the deferred-shot disposition check (evidence + coordination-note
sweep) guards it. The third is **re-capture mechanics at review-fix time** — a capture finding is fixed by
re-capturing via agent-browser, which is a main-thread job a dispatched sub-agent cannot drive (auto-deny);
the review-fix prompt names this constraint and directs escalation rather than a fabricated PNG. The fourth
is **fixture corruption via the capture path**, caught by the Phase S/focus-area-7 fixture-edit check. The
fifth is **spine erosion** — folding phase-specific capture checks in as spine peers rather than Section 1
findings/appendix; the prompt states the spine is non-negotiable and routes every focus area into the
spine or the single appendix.
