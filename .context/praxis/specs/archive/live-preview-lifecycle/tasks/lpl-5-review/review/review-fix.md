# Review Fix — lpl-5-review: Phase 5, Documentation

Remediate the approved findings from the Phase 5 review. This adapts
`.context/praxis/templates/review/review-fix.md` with the established pipeline compensation:
**the scoping is already decided.** The human-decision step has run in the main thread and
its handoff (`handoffs/human-decision-result.md`, passed to you at dispatch alongside the
review handoff) records which findings to fix, which lesson recommendations were
approved/modified/skipped, and which template catalogue changes were approved. Follow those
recorded verdicts. Do NOT re-present the findings, do NOT re-ask the human for scope — the
template's dialogue steps are superseded by the recorded decisions. If the human-decision
handoff is genuinely missing or ambiguous on a specific item, stop and escalate rather than
guessing.

## Context loading

1. `{spec_path}/reviews/phase-5-review.md` — the full review report; parse findings by
   severity prefix (`C{n}`, `H{n}`, `M{n}`, `L{n}`), Section 2's lesson recommendations,
   Section 3's template catalogue recommendations, and the Phase 5-Specific Analyses
   appendix (the guide truthfulness verdict, the diagram verdict table, the
   closure-readiness verdict).
2. `handoffs/human-decision-result.md` — the recorded scoping decisions. This is your work
   order.
3. `{spec_path}/tasks/index.yaml` — current task state.
4. `lessons/index.yaml` — current lesson state (for approved lesson changes).
5. `config/commands.json` — validation commands.
6. Ground truth for any claim correction: the live code
   (`site/web/app/themes/sage/resources/js/app.js`, `src/preview/preview.ts`,
   `site/web/app/plugins/section-editor-kit/includes/PreviewController.php`, the
   `sek-section(s).blade.php` partials) and the Phase 3/4 handoffs
   (`tasks/lpl-3-1/handoffs/generator-result-1.md` "Shipped lifecycle semantics";
   `tasks/lpl-4-1/handoffs/generator-result-1.md` as-built + "Phase 5 guide obligations";
   `tasks/lpl-4-review/handoffs/human-decision-result-1.md` for the L1/L2 arc and
   `tasks/lpl-3-review/handoffs/human-decision-result-1.md` for the A8 acceptance decision
   the closure note summarises — lpl-3-2's `a8-global-wrapper-findings.md` holds the
   diagnostic evidence, not the acceptance).

## Execution

The expected path is INLINE for this phase: the surface is markdown only (the guide, the
README, the two diagrams, spec.md, plus lesson/template edits per Decisions 2 and 3) and
Phase 5 findings are most likely claim corrections. Likely fix shapes, for orientation:

- a guide claim corrected against shipped code (signature, event shape, ordering, fallback
  channel) — always fix the DOCUMENT to match the code, quoting the code in your handoff;
- an L1/L2 obligation repair (rider re-framed as feature-detected legacy compatibility with
  the marker-was-validated statement; cleanup registry generalised to timers/observers/
  document-level listeners);
- a diagram correction (narrative/mermaid/Key-Points disagreement with shipped code, a
  missed `wce` residue hit, a broken mermaid fence, frontmatter/changelog gaps);
- a README adjustment (link path, opt-in framing, scope containment);
- a spec-record repair (an AVL cell left non-terminal, a phases-table status, a Closure
  Disposition passage that misstates a human decision — re-read the underlying
  human-decision handoff and correct the summary against it);
- lesson index / template catalogue edits per Decisions 2 and 3 — always applied inline
  regardless of the code-fix path.

Fixes must REPLACE the problematic prose, not add corrections alongside it. Recommend the
task-creation path (per the base template's thresholds) only if the approved scope genuinely
exceeds inline reach — and present that recommendation to the human before acting on it.

## Hard boundaries

- **Runtime code is walled off — in BOTH directions.** A guide-vs-code mismatch is fixed in
  the GUIDE; never edit `app.js`, `preview.ts`, `PreviewController.php`, the blade partials,
  or any other runtime file to make the docs true. If a finding reveals what you believe is
  a genuine CODE bug (the shipped behaviour is wrong, not just mis-documented), STOP and
  escalate as a cross-phase question — that routes to new task creation, not review-fix.
- **The guide documents the contract; it never redefines it.** No new API surface, no
  aspirational features, even as "clarifying" additions.
- **spec.md content edits are limited to the findings' named repairs** — do not restructure
  the AVL, the Deferred Follow-ups, or any section the findings did not name.

## Validation

After fixes, re-run the phase's gate: `npm run lint` (exit code via logfile + `$?`). If a
diagram was edited, re-run the mermaid check (mermaid-cli render if available, else
structural fence review — record which) AND the rename-residue grep
(`rg -in 'wce' .context/praxis/diagrams/preview/; echo "SWEEP_DONE exit=$?"` → expect
`exit=1`). If the guide was edited, re-run its residue grep and re-verify the corrected
claims against the live code you cited. `npm run type-check` and `npm run test` only if
`git status` shows anything outside markdown (it must not). Fix all validation errors you
encounter, including pre-existing ones (`fix-all-errors`; `test-failures-never-out-of-scope`).

## Template catalogue and lesson changes

Apply approved Section 3 changes to the named template files; if any template file is added,
renamed, removed, or materially re-scoped, update `templates/composition-diagram.md` in the
same pass (subsection + Template Reference list + selection guidance), or state explicitly
that the catalogue was reviewed and unchanged, and why. Apply approved Section 2 lesson
changes via the two-step pattern (detail file first, then `lessons/index.yaml`; weight
adjustments and summary rewrites edit the index entry; new lessons increment
`total_lessons`).

## Progress documentation

Record a progress session documenting what was fixed, which findings were addressed, and the
validation outcome (`type: review-fix`). After fixes are complete, recommend a re-review pass
so the phase closes on a verified remediation.

## Boundaries

You do not commit (`agent-git-discipline` — the orchestrator owns git; read-only git is
fine). You do not re-scope beyond the recorded decisions. Write your result to the handoff
path the orchestrator provides, following the review-fix output format in the base template
(findings table with per-finding status, lesson changes applied, template changes applied,
validation results), then write a brief process reflection to
`handoffs/process-reflection-review-fix.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
