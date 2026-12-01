# Task Creation Result — ifm-5-review

## Task overview

ifm-5-review is the Phase 5 review task for the inactive-fields-and-migrations spec. Phase 5's deliverable is the PHP-side migration runner with cross-source byte-identical parity to ifm-3-1's TypeScript runner, pinned by the shared `tests/fixtures/migrations/parity-cases.json` fixture file authored in ifm-5-1. This review's load-bearing job is to confirm that the cross-source-schema-parity discipline held end-to-end across both implementation tasks (ifm-5-1, ifm-5-2), that AC-7 ("PHP/TS parity byte-identical across every fixture case") is closed, and that the free→premium dependency direction (assumption A4) is validated.

Phase 5 has the most concentrated risk profile of any phase in this spec: silent drift between two language implementations is the kind of regression that ships green on both sides individually but breaks the parity contract that the entire spec rests on. The review applies the three-section spine (Code Findings / Lesson Recommendations / Template Catalogue Recommendations) plus three Phase-5-specific appendices to surface parity drift, premium-suite-default discipline violations, and free/premium boundary violations before the spec advances to Phase 6's REST and admin work.

## Template catalogue patterns referenced

The review prompt adapts `templates/review/phase-review.md` directly. The three-section spine is preserved verbatim — this is non-negotiable structural contract from the base template. Three Phase-5-specific appendices are layered after Section 3 and before the final Recommendation under a single `## Phase 5-Specific Analyses` heading, following the canonical extension pattern documented in the base template's "Phase-Specific Adaptation" section.

The three appendices were composed by direct analysis of Phase 5's risk profile:

- **Appendix A — Cross-Source Parity Audit** captures the load-bearing concern: per-case byte-identical verdict for all 15 fixture cases, canonical-source pin sentence at three locations, case-name enumeration order, sentinel reason strings closed-enum membership, ARRAY_FIELD_TYPES set membership, and the no-fixture-case-duplication discipline. The appendix is the AC-7 closure check.

- **Appendix B — Premium-Suite-Default Verification** captures the `premium-suite-default-test` discipline application. `make test` must run RunnerTest unconditionally, `--testdox` must enumerate 15 data-set invocations, no per-class env-var gating may exist, data-set names must be legible (the case names, not "#0"/"#1"), and the premium-suite test count delta must match the expected +15.

- **Appendix C — Free/Premium Boundary Audit** captures the `wp-cross-plugin-hook-contract` discipline application (the free→premium dependency direction, assumption A4). `Runner.php`'s `use WCE\Migrations\Path` is the only cross-plugin import; no premium imports appear in the free plugin tree; the runner does not invoke WordPress globals or write functions; A4's row in the spec's Assumption Validation Log must be updated to Confirmed.

The phase-review template's worked example of phase-specific appendices is the manual-worktrees-and-parallel-mode-removal Phase 5 four-appendix pattern; Phase 5 here uses a three-appendix variant because the risk surface is narrower (no auto-memory tree to audit; no audit-trail elements unique to a not-git-tracked deliverable). The three-appendix shape mirrors ifm-4-review's appendix discipline (which used five appendices for a touchpoints-heavy phase) — appendix count varies with phase risk surface; spine preservation does not.

The human-decision prompt adapts `templates/review/human-decision.md` as-is. The three-gate structure (code findings, lessons, template catalogue) is generic and the review-prompt's appendix outputs feed Decision 1 directly. The adaptation adds prompt-side guidance for the orchestrator: which appendix FAILs map to which severity-equivalent treatments (Appendix A FAIL → Critical-equivalent; Appendix B FAIL → High-equivalent; Appendix C FAIL → Critical-equivalent), and likely-candidate framings for Decisions 2 and 3 specific to Phase 5.

The review-fix prompt adapts `templates/review/review-fix.md` as-is — the template is generic and the documented semantic-drift note (template predates the human-decision step; orchestrator passes the human-decision handoff at dispatch time) applies here as elsewhere. Phase-5-specific likely fix shapes are enumerated in the prompt (canonical-source pin drift, fixture case order, PHP runner algorithm drift, reason string drift, `--testdox` data-set name drift, `__DIR__`/`realpath()` path resolution, A4 Assumption Validation Log row).

The documentation prompt adapts `templates/documentation/review.md`. The adaptation embeds Phase 5-specific framing into the progress session structure (the three-appendix outcomes section, the AC-7 closure narrative paragraph, the lesson-and-template index updates) but the template's underlying flow (read handoffs → write session → update progress index → update task index → evaluate diagrams → craft commit → process reflection) is preserved.

## Validations rationale

Validations array is `[]` (empty). Review tasks have no automated mechanical gates; their value comes from the review subagent's analysis (Opus, max effort) plus the human's decision. The review subagent independently runs `npm run type-check`, `npm run lint`, `npm run test --`, and `make test` as part of its "Running Validation" step (per the base template), but those runs are diagnostic input to the review's findings, not pass/fail gates owned by the review task itself.

## Prompt design choices

The review prompt is optimised for **load-bearing parity verification**: the three appendices are the canonical audit anchors, and the prompt instructs the reviewer to verify each appendix's PASS/FAIL criteria via direct command execution (the `rg -F`, `jq`, `docker exec ... --testdox` queries are all named explicitly with their expected outcomes). This makes the review's verdicts evidence-based rather than impressionistic.

The three-section spine framing at the top of the prompt is verbatim from the base template — the spine's non-negotiable nature is the contract that prevents Section 2 (Lesson Recommendations) and Section 3 (Template Catalogue Recommendations) from being subordinated to Section 1 (Code Findings). Phase 5's review surfaces lesson- and template-level recommendations explicitly: `cross-source-schema-parity` at weight 5 is a candidate for confirmation or strengthening; `premium-suite-default-test` and `host-vs-container-path-discipline` are candidates for weight adjustment based on Phase 5's clean application; the `cross-source-parity-table.md` static-context file is a candidate for promotion to a first-class generator-template catalogue entry; the `deviation.md` template is a candidate for a "Cross-language encoding edge cases" section.

The Output Format scaffold at the bottom of the prompt enforces the spine + appendices structure. Each section is a heading that must appear; empty sections (e.g., "No new lessons recommended") keep their headings. The phase-specific appendices are tables with PASS/FAIL columns — readable at a glance and grep-friendly for downstream re-reviews.

Context files considered but excluded:

- A separate `cross-source-parity-audit-checklist.md` static-context file — the appendix's audit checklist is inline in the review prompt itself (Step "Phase 5 Focus Areas" + Appendix A in Output Format). Separating it would dilute signal.
- A `phase-5-success-criteria.md` static-context file — the prompt's "Context Loading Procedure" instructs the reviewer to read `spec.md`'s FR-5 / FR-9 / AC-7 directly. A separate file would duplicate the spec.

## Concerns and risks

- **The `↔` (U+2194) character in the canonical-source pin sentence is rendering-environment-sensitive**: some terminals render it as `<->` or a placeholder glyph. The `rg -F` grep is byte-literal, so the character must be present byte-identically in all three locations. If the review subagent or any reader copies the sentence through a clipboard buffer that normalises Unicode, the byte-identity may be lost silently. The prompt explicitly names the U+2194 codepoint to give downstream tooling a reference; the discipline still requires byte-identical copy.

- **Phase 5's 15-case fixture has a known coverage gap for source-lookup-order parity**: if the PHP runner mistakenly checked `values` first instead of `lostValues` first, the current 15 cases would not surface the drift (no case has the same key in both stores). The review prompt's Focus Area 9 explicitly audits whether the task-creation-result or progress session for ifm-5-2 flagged this gap; if not flagged, it's a Medium finding. The fix is not in scope for Phase 5 (it requires modifying the fixture, which is a cross-phase change requiring careful coordination with ifm-5-1's authoring intent) — it should be deferred to a Phase 6 follow-on task or to a future fixture-evolution task.

- **The review subagent must run `--testdox` against the premium suite to verify the 15-data-set discovery**: this requires Docker containers to be up. The base review template does not include a Docker preflight (unlike the evaluator template), so the review subagent may hit `docker exec wce_premium_php_cli: no such container` if the stack is down. The prompt instructs the reviewer to run validation commands as diagnostic input but doesn't explicitly say to run a Docker preflight first. If the reviewer encounters a Docker-down state, the right behaviour is to capture the gap as a finding (the review can't independently verify Appendix B without it) and surface in the qualitative-feedback section rather than silently no-op. The prompt could be strengthened in a future iteration with an explicit Docker preflight note.

- **A4 assumption update may slip**: assumption A4 in spec.md is "Premium plugin can read free-plugin classes directly without a hook contract", and Phase 5's `WCEPro\Migrations\Runner` uses `use WCE\Migrations\Path` — clear validation. The documentation step for ifm-5-2 should update the A4 row to Confirmed. If it doesn't, the review surfaces a Medium finding in Appendix C. This is a known audit-trail risk that has surfaced in prior phases (ifm-2-review and ifm-4-review both caught analogous assumption-row update slips).

- **Phase 5 has only two implementation tasks**: small task counts make the "common friction points across multiple tasks" subsection of the Process Observations naturally thin. The review subagent may produce a sparse Process Observations section; that's acceptable — the section should not be padded with speculative observations.

- **Acceptance criterion AC-7 closure is binary**: either the 15-case parity tally is 15/15 or it's not. There's no PARTIAL grace zone — if any case fails parity, AC-7 is UNMET and the review's recommendation should be REQUEST_CHANGES (at minimum) or BLOCK (if multiple cases fail). The prompt explicitly defines AC-7 closure as a Pass/Fail status in Appendix A; the binary framing is the right one for the spec's load-bearing criterion.

No predecessor task is missing — the review reads ifm-5-1 and ifm-5-2's handoffs as primary input. The validation suite is moot for a review task. The review prompt is verbose (~10KB) because the three appendices are inline; if the review subagent's context window is at risk under spec growth, a future refactor could extract the appendices into separate static-context files referenced by the prompt.
