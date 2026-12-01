# Review — ffr-9-review: Phase 9 (Diagrams, Cross-Spec Reconciliation & Closure)

You are conducting the single-phase review of Phase 9 of the `frontend-flow-restructure` spec. This prompt adapts `.context/praxis/templates/review/phase-review.md` — read that template in full and follow its methodology, its Context Loading Procedure, its severity scheme, and especially its **three-section spine** and output-format scaffold. This prompt adds only the Phase-9-specific focus areas and two appendices; it does not restate the base methodology.

Spec path: `.context/praxis/specs/frontend-flow-restructure/`. Phase number: 9. Working directory: `/data/projects/wp-component-editor/`.

## The two tasks under review

- **ffr-9-1** (standard): rewrote the two Mermaid flow diagrams (`architecture/frontend-framework-flow.md`, `architecture/frontend-quality-floor-flow.md`) to the shipped three-stage / altitude / Astro shape.
- **ffr-9-2** (standard): reconciled the two governing specs (`frontend-framework/spec.md`, `frontend-quality-floor-and-budgets/spec.md`), authored the `frontend-flow-restructure/spec.md` Closure Disposition, and repointed the `routes.md` init entry.

Phase 9 is a documentation/reconciliation phase: the deliverables are Markdown (diagrams and spec prose), `validations` is `[]` for both tasks, and there is no source-code diff or automated test suite to run. The Validation Results table in the output should reflect that (no type-check/lint/test/build apply to Phase-9 markdown; note the mermaid-cli parse as the diagram gate).

## Output format — the three-section spine is non-negotiable

Produce the report per phase-review.md's Output Format: the four pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`), then `## Section 1: Code Findings` (severity-categorised C/H/M/L with the Process Observations subsection), `## Section 2: Lesson Recommendations` (with `### Prescribed vs Applied Analysis` and `### Suggested Actions`), `## Section 3: Template Catalogue Recommendations` (with `### Task Design Assessment`, `### Manifest Summary`, `### Pattern Observations`, `### Specific Recommendations`), then the Phase-9-specific appendices, then `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK`. Do not collapse or reorder the spine; the appendices come AFTER Section 3 and BEFORE the Recommendation.

## Phase-9-specific focus areas (layer onto the spine, do not replace it)

Bring these to the standard dimensions when you assess the diff:

- **Lesson alignment** — ffr-9-2 carries `spec-trajectory-decisions-in-spec-durable-records` (weight 3) and `cross-source-schema-parity` (weight 5). Verify both are genuinely applied in the code, not just claimed (phase-review.md's Lesson Alignment Verification). ffr-9-1 has no prescribed lessons.
- **Assumption Validation Log** — all six AVL rows (A1–A6) were already Confirmed before Phase 9. Neither task closes a new row. Confirm the Closure Disposition CITES them as confirmed and that no row was over-claimed or silently changed. This is not a "Pending row left un-updated" case — it is a "cited at closure" case.
- **Open coordination-note sweep** (phase-review.md Context Loading step 9) is load-bearing this phase: `rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/frontend-flow-restructure/progress .context/praxis/specs/frontend-flow-restructure/tasks`. The `[ffr-8-2]` routes.md note should now be flipped `(closed: ffr-9-2)`. Disposition every open note: confirm the ffr-8-2 closure landed in the routes.md diff; re-carry any note that is legitimately still deferred to ffr-final / the full-spec review, stating why. An un-dispositioned open note is a process gap you must flag.

## Appendix A — Diagram Correctness Re-Audit

Independently — do NOT trust the ffr-9-1 evaluator's recorded pass — verify both diagrams:

1. **Parse.** Re-run the Mermaid CLI on each diagram and record the exit status:
   ```
   cd /data/projects/wp-component-editor/ && npx --yes @mermaid-js/mermaid-cli -i .context/praxis/diagrams/architecture/frontend-framework-flow.md -o /tmp/ffr9rev-framework.svg > /tmp/ffr9rev-fw.log 2>&1; echo "exit=$?"
   cd /data/projects/wp-component-editor/ && npx --yes @mermaid-js/mermaid-cli -i .context/praxis/diagrams/architecture/frontend-quality-floor-flow.md -o /tmp/ffr9rev-floor.svg > /tmp/ffr9rev-floor.log 2>&1; echo "exit=$?"
   ```
   A non-zero exit or a parse error is a High finding (the diagram will not render).
2. **Residue.** Confirm zero LIVE stale-model tokens survive (hits inside prior changelog/history lines are permitted): `rg -n -i "vite|raw.tailwind|tailwind.html|library/\{|four-file|index\.html"` across both diagrams — read each hit in context.
3. **New shape present.** Read both rewritten flows and confirm: the three-stage `content-hierarchy → wireframe → design` pipeline with non-enforced bidirectional movement; wireframe drawn as a rendered stage with the floor/motion/budget/adversarial apparatus NOT attributed to it; the Astro built-output render surface; the graph two-tree pin (`child-references` + `render-link`, three durable files + rendered `.astro`) and the altitude-keyed library. Confirm the two diagrams tell a consistent story (the quality-floor flow's design-stage gate is the same `design` stage the framework flow shows).
4. **Frontmatter integrity.** Prior changelog entries unchanged (append-only); the new `2026-08-19` entry present; the `status` field handled per the recorded decision (kept `implemented` by default, or a departure recorded in the ffr-9-1 handoff's Deviations).

Record each check PASS/FAIL with the command shown so the audit is replayable.

## Appendix B — Cross-Spec Reconciliation & Closure Closure

Independently verify ffr-9-2's four surfaces:

1. **Relationship restated.** The quality-floor spec's Problem-Statement note no longer flatly asserts "does not reopen that spec" as current truth — it records the original premise as superseded history and names the reopen + Phase-9 reconciliation. (spec-trajectory lesson: the trajectory change lands in the durable spec record.)
2. **Framework-spec prose reconciled.** No surviving stale "four sources" / raw-Tailwind / Vite prose asserting the retired model as current (a historical/"originally" clause is permitted): `rg -n -i "four source|four-source|raw tailwind|\bvite\b"` across both governing specs — read hits in context.
3. **Count parity (cross-source-schema-parity).** The shipped "six parity sources" / "eight keys" count reads byte-consistently across both governing specs and this spec's Data Models; the underscored-variant anti-grep (`rg -n "child_references|render_link" .context/praxis/specs/`) returns zero hits; the Data Models eight-key anchor blocks are byte-unchanged (`git diff` shows no hunk inside the key definitions).
4. **Closure Disposition present and substantive.** `rg -n "^## Closure Disposition"` returns a hit in `frontend-flow-restructure/spec.md`; the section records the reopen-both-closed-specs trajectory decision, the reconciliation, a criterion-by-criterion acceptance walk citing the closing phase/task per criterion, the AVL cross-reference, and the session cross-reference. A summary-only disposition that omits the reopen/reconciliation arc is a High finding (the exact failure mode the spec-trajectory lesson targets).
5. **Spec still active.** The `frontend-flow-restructure` entry is still in `active.yaml` and NOT in `completed.yaml` — the `active→completed` migration is ffr-final's job after the full-spec review. A premature migration is a finding.
6. **routes.md init entry.** Names the altitude collection folders (`pages`/`sections`/`elements`), no longer names `wireframes`/`library` as init-created directories; the `[ffr-8-2]` coordination note is flipped closed.

Record each check PASS/FAIL with the command shown.

## Recommendation

Close with `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and rationale. Save the report to `.context/praxis/specs/frontend-flow-restructure/reviews/phase-9-review.md`.
