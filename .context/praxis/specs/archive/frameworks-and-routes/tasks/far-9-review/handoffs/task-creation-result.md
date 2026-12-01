# Task Creation Result — far-9-review

## Task overview

far-9-review is the Phase 9 review task for the frameworks-and-routes spec. It reviews the work of a single implementation task (far-9-1) which performed a markdown/YAML parity backport per a fixed divergence manifest. The review verifies that every manifest row landed correctly, path-rewrite discipline held, no scope violations occurred, and the Phase 8 review's R1–R4 recommendations remained deferred (the user's explicit direction at task-authoring time). This closes Phase 9 and unblocks `far-review-full` (the full-spec review) which depends on it.

The task uses the review pipeline (review → human-decision → review-fix → documentation) with standard ordering. The review step is opus-weighted for the quality-signal-dense judgement calls (classifying path-rewrite-only vs content-divergent on ambiguous rows, assessing R1–R4 leakage). The documentation step is haiku-weighted for the bookkeeping-shaped close-out.

## Template catalogue patterns referenced

The review prompt adapts `review/phase-review.md` with five Phase-9-specific focus areas injected: (1) Sweep Table auditability — completeness, classification accuracy, decision execution, reason-column substantiveness, discovered-row dual-recording; (2) path-rewrite discipline in ported content — the authoritative residual rg sweep, cross-referenced against far-9-1's Files Changed list; (3) scope-containment audit — verify every modification lands in permitted target paths only; (4) R1–R4 carve-out — explicitly audit the three target files named in the Phase 8 review's recommendations for out-of-scope authoring; (5) assumption validation log check — confirm Phase 9 did not claim credit for any assumption row (Phase 9 does no assumption-validation work).

The validation substitution is significant: Phase 9's `validations` array is empty, so the standard Running Validation section's type-check/lint/test/build commands do not apply. They are replaced with the two authoritative diffs (lessons and templates) walked against the decision rubric's acceptable-residual set. The verbatim diff output is captured in the review report's Validation Results section.

The human-decision and review-fix prompts adapt `review/human-decision.md` and `review/review-fix.md` with Phase-9 contextual preambles. The human-decision adds a reminder that R1–R4-shaped template catalogue recommendations, if they re-surface during the Phase 9 review, remain out-of-scope unless the human explicitly approves scope expansion. The review-fix adds Phase-9-specific remediation categories (missing actionable rows, path-rewrite misses, scope violations, R1–R4 leakage, Sweep Table reason-column weakness) and aligns with the divergence manifest + decision rubric for any discovered rows that warrant treatment as new backport entries.

The documentation prompt adapts `documentation/review.md` with one task-specific addition: the session narrative must explicitly acknowledge the R1–R4 carve-out decision (whether they remained deferred or any were approved as scope expansion). This protects the audit trail for a future reader trying to understand why the Phase 8 recommendations took so long to land.

## Validations rationale

The `validations` array is empty (`[]`). Review tasks do not run validation commands themselves — validation in a review task happens through the review-step's analysis and the two authoritative diffs in Phase 9. There is no type-check, lint, test, or build to run because the review subject (far-9-1) did not touch runtime code. The review prompt explicitly substitutes the two parity diffs for the standard Running Validation section.

## Prompt design choices

The review prompt is optimised for **parity verification under a fixed scope**. Unlike earlier phase reviews in this spec (which had to assess migration correctness across many files and dimensions), Phase 9's review has a narrow subject: did the backport sweep match the manifest? The prompt structures its focus areas around the three failure modes specific to a parity backport: missed actionable rows (row in manifest, no change on disk), silent scope expansion (change on disk, not in manifest), and R1–R4 leakage (authoring work the user declined folded into parity work).

The R1–R4 carve-out section is the most Phase-9-specific part of the review prompt. It names the three exact target files (`composition-diagram.md`, `evaluator/prompt.md`, `generator/general.md`) the Phase 8 review's recommendations would land in, and gives the reviewer concrete heuristics (expected section count per file; specific section titles that are in-scope vs out-of-scope). This level of specificity is unusual for a review prompt — it reflects the specificity of the scope boundary the user set when declining Phase 8 follow-ups.

No static context files are used. Unlike far-9-1 which needed the divergence manifest and decision rubric as static scope contracts, the review task reads those files via dynamic handoff context (they live in `far-9-1/generator/`) and needs no duplicate copies in its own folder.

## Concerns and risks

**Review subjectivity on C1/C2/C3 inspection**: the divergence manifest leaves three rows (context-tree scaffold diffs) to the generator's inspection rather than pre-classifying them. The review task inherits that ambiguity — if the generator classified one of the three as "no action, path-rewrite-only on inspection" but a fresh diff reveals substantive content that should have ported, the review must catch the misclassification. The review prompt instructs the reviewer to spot-check classification via fresh `diff` runs, but Medium-severity subjectivity may slip through. The compensating control is the human-decision step: if the reviewer flags the rows as Medium findings, the human can scope review-fix to re-port them.

**R1–R4 carve-out enforcement depends on the reviewer reading the Phase 8 review**: the review prompt names the R1–R4 recommendations by number and gives target-file heuristics, but a thorough check would compare against the Phase 8 review's own wording. If a future re-review happens and the reviewer has not read the Phase 8 review, the carve-out check may pass on surface signal while missing semantic leakage (e.g., a new section whose title doesn't match R2's exact wording but whose content is R2-shaped). This is low-probability — most leakage would reproduce the Phase 8 review's language — but worth noting.

**Review-fix scope creep via Decision 3 approval**: if the human, reading the Phase 9 review's template catalogue recommendations, approves an R1–R4-shaped recommendation that the reviewer surfaced, the review-fix step executes that work as scope expansion. The review-fix prompt and the documentation prompt both explicitly ask for scope expansions to be recorded, but there is no structural block against R1–R4 landing during review-fix if the human opts in. This is by design — the user's "no R1–R4 during Phase 9" direction was the baseline, not an absolute rule — but worth flagging as a reviewable decision point.

**Documentation session narrative can drift from actual review-fix outcomes**: the documentation step is haiku-weighted and reads the review-fix handoff to derive the session narrative. If the review-fix handoff is sparse or misreports what was applied, the session will inherit the error. The review-fix prompt requires a specific structure (Scope summary, Fixes applied table, Sweep Table for discovered rows, Validation results) that gives the documentation step structured data to work from, reducing drift risk.
