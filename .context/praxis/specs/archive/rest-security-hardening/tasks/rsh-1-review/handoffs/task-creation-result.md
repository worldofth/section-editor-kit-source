# Task Creation Result — rsh-1-review

## Task overview

rsh-1-review is the Phase 1 review of the `rest-security-hardening` spec. It reviews the sole implementation task of the phase, rsh-1-1 (raising the three global-section write routes to `manage_options` and pinning the change with capability-divergence tests). It is a review task using the four-step review pipeline (review → human-decision → review-fix → documentation), and it is the phase boundary: its passing advances `current_phase` and unblocks Phase 2 (rsh-2-1 depends on rsh-1-1) and Phase 3. It carries `requires_human_review: true`, so the human-decision gate is a real pause.

## Template catalogue patterns referenced

The review step adapts `templates/review/phase-review.md` for a single-phase review. The three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) and the four pre-spine headers are preserved verbatim — the prompt explicitly defers the report shape to the base template rather than re-authoring it, and adds only Phase 1's focus areas (least-privilege correctness paired with the reads-untouched non-regression invariant, capability-seam quality, the `acceptance-criteria` both-halves test check, `premium-suite-default-test`, the migrations/apply decision, and A5). The human-decision step adapts `templates/review/human-decision.md` with the three sequential decision gates intact. The review-fix step adapts `templates/review/review-fix.md` with minimal change, plus the explicit instruction to honour the human-decision handoff's recorded scope rather than re-asking (compensating for the known template/pipeline scoping drift). The documentation step uses `templates/documentation/review.md`.

The one deliberate phase-specific extension is a single appendix — `## Phase 1-Specific Analyses → Authorization Surface Audit` — layered after Section 3 and before the Recommendation, per the base template's Phase-Specific Adaptation guidance (appendices extend the spine, they do not compete with it). The appendix is a per-route capability matrix over all seven `global-sections` routes (method / before / after / in-scope-to-raise / pinning test), which makes the phase's load-bearing acceptance claim ("exactly three raised, four untouched, every half tested") auditable at a glance. A Trust-Model appendix was considered and rejected — that appendix applies when a render-time security gate is removed or weakened; this phase raises a capability, so it does not apply.

## Validations rationale

`validations: []` — correct for a review task. The review's own validation run (type-check/lint/test/build per the base template's Running Validation step, of which only `make test` is meaningful here) is executed inside the review step, not declared as task validations; the review reads the actual gate outcomes from rsh-1-1's evaluator handoff and re-runs `make test` as the template prescribes. No mechanical validations belong on the review task entry itself.

## Prompt design choices

The review prompt is optimised to keep the reviewer's attention on the phase's single dominant risk — that a route which must stay at `edit_posts` was raised — by making "exactly three raised, four untouched" both a Section 1 correctness dimension (a raised read = Critical) and the subject of the mandatory Authorization Surface Audit appendix. It ties the test-completeness dimension directly to the `acceptance-criteria` lesson so the reviewer checks both halves plus the positive reads test rather than accepting a 403-only set. It names the AVL rows (A4, A5) the phase should have moved so a still-`Pending` row becomes a Medium finding. The prompt deliberately does not re-state the base template's report shape (severity scheme, section structure, recommendation values) — that competes with the template loaded via the "adapts" reference; it adds focus, not scaffolding.

## Concerns and risks

Low risk. The review task is standard in shape and the phase under review is small (one task, a three-callback change plus tests). The main thing to get right at authoring time was not subordinating the spine to the phase-specific concern, which the appendix pattern handles. The human-decision pause is a genuine gate (requires_human_review: true); the orchestrator must present findings and wait for APPROVE/REQUEST_CHANGES/BLOCK rather than pre-applying reviewer-suggested fixes. No predecessor context beyond rsh-1-1's own handoffs, which the review step loads via `dynamic.handoffs: all` and the template's Context Loading Procedure.
