# Human Decision — full-spec review (sek-brand-application)

This step pauses the pipeline for human review of the full-spec review report. It runs in the main
conversation thread, not as a subagent. The orchestrator reads the review report
(`reviews/full-spec-review.md`), presents the findings inline across three sequential decision gates, and
writes the human-decision handoff from the human's responses. Complete all three gates before the
orchestrator routes to review-fix or documentation.

This adapts `.context/praxis/templates/review/human-decision.md`; the three-gate structure is intact, and
the base template's Closure-Phase Live-Regression Sidebar APPLIES to this spec (see below).

## Decision 1: Code Findings

Present the review report's code findings grouped by severity, then the human chooses one option for the
set.

- **Critical (C)** — [list, or "None"]
- **High (H)** — [list, or "None"]
- **Medium (M)** — [list, or "None"]
- **Low (L)** — [list, or "None"]

Also surface the Phase 999-Specific Analyses appendix verdicts inline so the human sees them alongside the
severity findings, since at closure these are the load-bearing checks: the Phase-5 aesthetic-rejection
disposition (is the maker's rejection + redo intent durably recorded; does the closure record state
plainly that the spec closes with the theme pending the planned redo), the brand write-back integrity
audit (every `.context/brand/` edit reconciled to a recorded maker decision; tokens.json provenance
untouched since sign-off; temperature claim still app-scoped/partial), the Dual-Write Retroactive Sweep
result (phases 1–8 canonical review docs; expected OK), the zero-grep + gate-set re-affirmation at HEAD
(post-amber-retone), the deviation-counter reconciliation (recorded 7 vs 6 counted entries), the AVL
closure disposition (A1–A8 terminal; A7 reads Refined), and the acceptance-criteria re-walk (each AC MET /
PARTIALLY MET / UNMET — the "editor renders the brand" criterion stated honestly against the rejection). A
failed appendix check — an unrecorded rejection disposition, an unapproved brand edit, a MISSING canonical
review doc, a wet sweep or red gate, an AVL row non-terminal, an UNMET criterion — should be reflected as
a corresponding Section 1 finding the human is voting on.

### Options

- **APPROVE** — no code issues need fixing; the pipeline skips review-fix and goes to documentation to
  record the clean pass. Use when there are no Critical/High findings, the rejection disposition and every
  brand write-back are honestly recorded, the AVL is terminal, the sweep is dry, and the gates are green
  at HEAD.
- **REQUEST_CHANGES** — issues need fixing; the pipeline goes to the review-fix step. Note: "fix all"
  means every severity including Low — do not skip lows unless the human explicitly scopes which
  severities to address. The human may scope (e.g., "REQUEST_CHANGES: correct the deviation counter and
  add the redo-intent note to spec.md").
- **BLOCK** — a fundamental problem undermines the spec's goals and the spec must not close (e.g., an
  unapproved brand-file edit, or a closure record that misrepresents the maker's Phase-5 decision). The
  most relevant task is marked `status: failed`.

Response: reply `APPROVE` (optionally with rationale), `REQUEST_CHANGES` (optionally specifying which
findings), or `BLOCK` (with what must be resolved).

## Decision 2: Lessons

Present the review report's Section 2 lesson recommendations, or "None". This spec authored or materially
sharpened several lessons across its phases (`enumerate-then-reconcile-for-completeness-contracts` at
Phase 1, later bumped to weight 3; `string-rename-breaks-value-asserting-e2e-specs` at Phase 7;
`negative-enqueue-assertion-discipline` at Phase 6; `playwright-concurrent-dispatch-shared-docker-race` at
Phase 8; weight bumps on `cross-category-schema-parity-via-predecessor-read` and
`schema-generation-invariant`), so Section 2 may assess whether those weights and summaries are justified
across the full-spec view, as well as recommend any new cross-phase lesson the closure read surfaced (for
example, a halt/resume disposition discipline, or a brand-write-back reconciliation pattern). For each
recommendation: **Approve** (apply as written), **Modify** (apply with specified changes), or **Skip**.
Response format: `L1: Approve` / `L2: Modify — …` / `L3: Skip`. If none: `No lesson recommendations —
proceeding.`

## Decision 3: Template Catalogue

Present the review report's Section 3 template catalogue recommendations, or "None". A full-spec review
aggregates task-design and template-usage patterns across all 28 tasks, and this spec already promoted
several patterns at its phase reviews (`generator/strings-extraction.md`, the
`evaluator/generative-artefact-pipeline-verification.md` overlay, the ledger-authorised-rename sub-variant
of `generator/refactor.md`, the `audit-with-human-gated-write-back` catalogue note). Plausible closure
candidates include promoting the catalogue-note-level `audit-with-human-gated-write-back` hybrid if the
review judges the second instance imminent (the marketing-framework spec), or a voice-rewrite template
promotion (currently a catalogue note pending a second instance). Present whatever the report actually
recommends. For each: **Approve**, **Modify**, or **Skip**. Response format: `T1: Approve` /
`T2: Modify — …` / `T3: Skip`. If none: `No template recommendations — proceeding.`

## Closure-Phase Sidebar: Live-Regression Closure Verification — APPLIES

This spec's visual phases were gated by agent-browser against the live docker sites (lesson
`live-user-reproductions-belong-to-agent-browser-not-playwright`), so the base template's closure sidebar
applies. The specific closure question: the last full live pass is sba-8-1's 18-screenshot brand review,
which PREDATES the sba-8-review amber retone of `FieldRenderer.tsx:382`. The review report records whether
the retoned banner was live-verified after the fix (check its "Live-regression closure — evidence status"
note). Before issuing the Decision 1 verdict, resolve it via one of:

- **(a) Run the targeted live verification now** — agent-browser against the free site's Kitchen Sink
  fixture: confirm the "field type not available" notice renders in the SEK muted idiom (border /
  `bg-muted/50` / `text-muted-foreground`), not Tailwind amber, and record the outcome inline in the
  Decision 1 rationale. (Rebuild the free bundle first if the tree changed since the last build — lesson
  `bundle-rebuild-precondition-for-typescript-regressions`.)
- **(b) Waive with rationale** — if the sba-8-review review-fix already carried live or screenshot
  evidence of the retoned banner, cite it and waive a fresh pass (e.g., "Decision 1 APPROVE — retone
  live-verified at sba-8-review review-fix, evidence cited in the report").
- **(c) BLOCK on live verification** — withhold APPROVE until the targeted check runs.

Do not silently approve a closure-phase review with this deferral unresolved — an unresolved deferral
becomes a permanent gap in the audit trail.

## After all three decisions

The orchestrator routes accordingly: Decision 1 REQUEST_CHANGES or BLOCK triggers the review-fix step for
code remediation; Decision 2 and Decision 3 Approve/Modify entries are applied (inline) by review-fix;
APPROVE with no other changes goes straight to documentation. "Fix all" in any decision means every item in
that category regardless of severity. Write the human-decision handoff recording each gate's verdict — and
the sidebar's resolution path with its rationale — so review-fix (if it runs) and documentation can consume
the recorded scope without re-asking.
