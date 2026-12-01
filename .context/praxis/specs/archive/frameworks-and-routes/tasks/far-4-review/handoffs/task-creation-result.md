# Task Creation Result — far-4-review

## Task overview

far-4-review ("Phase 4 review — init route") is the closing task of Phase 4 and the fourth review task of the `frameworks-and-routes` spec (following far-1-review, far-2-review, far-3-review). It runs the standard four-step review pipeline (review → human-decision → review-fix conditional on REQUEST_CHANGES → documentation) over the two Phase 4 deliverables: `frameworks/praxis/routes/init/SKILL.md` (far-4-1's output) and the updated `frameworks/praxis/routes.md` (far-4-2's output).

The task exists to gate Phase 5 entry. Phase 5 (`far-5-1`) executes init for real against an empty `context/praxis/` and validates the produced scaffold against the documented seed set. If init has bugs that survive Phase 4 review, Phase 5 catches them — but at higher cost (the bugs surface as scaffold gaps rather than as inline content audit findings, and remediation requires re-running init rather than re-reading SKILL.md). The Phase 4 review is the cheaper gate. Sole dependencies are far-4-1 and far-4-2; both must be passed before this review runs.

The user's "polish, no corner-cutting" directive for init means this review carries higher subjective-quality stakes than the prior phase reviews. The review prompt makes the polish dimensions explicit (refusal-message clarity, inline `#` comments, `_comment` markers, enumerated verification step, lifecycle preamble) so the reviewer audits each rather than treating polish as a single overall vibe.

## Template catalogue patterns referenced

Base pipeline: `templates/base/review-pipeline.yaml` — the canonical four-step review pipeline (review → human-decision → review-fix conditional → documentation) introduced in the recent praxis update where documentation became the single writer of task status for review tasks.

The four step prompts adapt their respective templates:

- **review/prompt.md** adapts `templates/review/phase-review.md`. The base template carries the full review methodology — context loading procedure, analysis dimensions, task design assessment, process observations, template evolution analysis, severity categories, re-review verification, lesson alignment verification, validation, recommendation decision, and the three-section output format. The adaptation injects Phase 4-specific focus areas as a dedicated section (F1 Init Route Quality, F2 Embed-vs-Copy Decision Audit, F3 Seed-Set Completeness, F4 Routes.md Update Fidelity, F5 Two-Pass Acceptance-Criteria Audit, F6 Phase 5 Readiness) without modifying the base methodology. The reviewer follows both the base methodology and the focus-area additions.
- **review/human-decision.md** adapts `templates/review/human-decision.md`. Wording is near-verbatim with minor specialisations: the rationale text under each option references Phase 4-specific concerns (e.g., "Phase 5 specifically — init bugs caught here are cheaper than init bugs caught at Phase 5"), and the BLOCK option mentions the project-agnostic discipline as a specific architectural concern that could trigger blocking. The three-gate decision structure is preserved verbatim.
- **review/review-fix.md** adapts `templates/review/review-fix.md`. The base template assumes the review-fix step does its own scoping with the human (Steps 1 and 2 of the standard methodology). Per the recent praxis update, the human-decision step now runs separately and records scoping decisions in its own handoff — review-fix reads that handoff and skips Steps 1 and 2. The adaptation makes this explicit ("Do not re-ask the human for scope. The decisions are already recorded.") and adds Phase 4-specific guardrails: project-agnostic re-audit after fix, stale-path re-audit after fix, manifest-as-contract reminder, expected inline-fix path. Most Phase 4 findings should fit the inline-fix path because the deliverables are markdown-only and small.
- **documentation/prompt.md** adapts `templates/documentation/review.md`. Near-verbatim with this spec's paths and the Phase 4 specifics (next_task should be `far-5-1` after this review passes; phase 4 is what gets advanced into `current_phase`).

The pipeline shape includes the documentation step (per the recent praxis update making it the single writer of task status for review tasks). Older review tasks pre-dating this update bundled bookkeeping into review-fix or did it manually; this task follows the new shape.

## Validations rationale

The `validations` array is empty. Review tasks generally do not need named validation commands because:

- The review step itself runs validation commands as part of its analysis (the Validation Results table in the report) — these are read-only mechanical checks, not gates the orchestrator runs separately.
- The review-fix step (if it runs) validates its own changes inline as part of its execution.
- The documentation step does not need validation.

If review-fix produces TypeScript or PHP changes (highly unlikely for this phase — Phase 4 is markdown-only), the standard validation commands from `.claude/config/commands.json` would run as part of review-fix's inline validation, not as orchestrator-level gates.

## Prompt design choices

The review prompt is the load-bearing artefact of this task. It optimises for reviewer effectiveness across the F1–F6 focus areas:

The F1 Init Route Quality focus codifies the four polish-discipline dimensions as audit points (refusal-message, project-agnostic, self-containment, polish elements). Without explicit dimension naming, a reviewer might skim "looks polished" or "looks unpolished" without separating the assessment into actionable findings. F1 forces per-dimension findings.

The F2 Embed-vs-Copy Decision Audit is the load-bearing architectural audit. The plan and the far-4-1 prompt explicitly direct embed-inline; if the generator deviated, F2 catches it with a specific command (walk the SKILL.md's file-authoring instructions, classify each as embed-inline or copy-from-path). The two High-finding cases are named (copy from `frameworks/praxis/templates/<context-scaffold>` would fail at runtime; copy from `.claude/templates/<context-scaffold>` would violate portability).

The F3 Seed-Set Completeness audit anchors the structural review against the seed-set-manifest (the contract). It is conducted at a different level than far-4-1's evaluator's Phase B (the evaluator audits each iteration; the reviewer audits the final state). Both check against the same manifest; the duplication is intentional — defence in depth.

The F4 Routes.md Update Fidelity focus is the second-order check on far-4-2. F4.1 is scope-containment (no edits outside the two specified locations), F4.2 is entry quality (matches the other 13 entries), F4.3 is Bootstrap group preamble (the cosmetic-but-noted gap from far-3-1's evaluator).

The F5 Two-Pass Acceptance-Criteria Audit is the lesson-application check at review level. far-4-1's evaluator runs this audit per iteration; the reviewer re-runs it on the final state. Discrepancies between handoff Acceptance Reasoning and SKILL.md content are Medium findings — the failure mode the lesson exists to prevent.

The F6 Phase 5 Readiness focus surfaces the cross-phase concern: this review's job is partly to keep Phase 5 from being a costly bug-discovery step. Specific concerns are named (idempotence existence-AND-non-emptiness, mkdir -p discipline, no shell-specific behaviour). If the reviewer finds Phase 5-blocking concerns, REQUEST_CHANGES is the right verdict even if individual findings are Medium severity.

The human-decision prompt preserves the three-gate structure (code findings, lessons, template catalogue) verbatim. The wording adaptations are minor and serve the human's framing — connecting Phase 4 specifics to each option's rationale ("Phase 5 specifically", "in another project") helps the human make informed decisions without re-reading the entire methodology.

The review-fix prompt is the most adapted of the four. The semantic-drift note (review-fix template assumes it scopes; in the new pipeline, scoping is the human-decision step's job) is acknowledged explicitly and the prompt redirects to the recorded scope. Without this redirection, the review-fix subagent would re-ask the human for scope and either get duplicate scoping or block waiting for input.

The documentation prompt covers the three commit-message shapes (APPROVE clean, REQUEST_CHANGES with review-fix, BLOCK) explicitly because each has different conventions about what the documentation commit covers (just docs vs. docs plus uncommitted review report vs. docs plus failure recording).

No static context files. The review prompt directs runtime reads of the seed-set-manifest, the spec, the plan, the task-creation-result handoffs for far-4-1 and far-4-2, and the actual deliverables. Static context would duplicate what's already discoverable at runtime.

## Concerns and risks

The primary risk is the review missing a project-agnostic violation. If the generator subtly leaks WP-specific content into the scaffolded `commands.json` (e.g., placeholder text that mentions "WordPress" as an example), the F1 confirmatory grep catches the obvious cases but might miss the subtle ones. The reviewer must read the inline content, not just rely on the grep. The F1 framing names project-agnostic as a load-bearing dimension to encourage close reading.

A secondary risk is the review-fix step re-asking the human for scope despite the prompt's redirection. This would happen if the orchestrator does not pass the human-decision handoff to review-fix at dispatch time (a known gap in the current pipeline shape — review-fix's `dynamic.handoffs` is `from:review`, not `all`). The prompt's "If the human-decision handoff is missing or incomplete, fall back to the standard template's flow" provides a recovery path; the orchestrator-level fix is to extend `dynamic.handoffs` to `all` for review-fix or to pass the human-decision handoff explicitly. This is a known semantic drift, not a per-task bug.

A tertiary risk is the documentation step not advancing `current_phase` if it accidentally treats Phase 4 as already-current. The prompt directs comparing 4 against the existing value and updating only if higher — straightforward, but worth being explicit about because the pattern's correctness depends on it.

The Phase 4 review may surface a template catalogue recommendation around `generator/skill-implementation.md`. This is the second use of the template in this spec (Phase 3 was the first). If both uses required substantial adaptation in the same direction (e.g., both stripped the YAML-frontmatter section, both substituted a project-agnostic discipline section, both added an inline-content embedding pattern), that is a signal the catalogue should grow a `generator/route-implementation.md` or `generator/infrastructure-index.md` variant. The reviewer's Section 3 (Template Catalogue Recommendations) is where this surfaces, and Decision 3 is where the human approves or skips it.

The 1-hour complexity estimate matches the prior phase reviews. The review's audit surface is bounded (two files, six focus areas) and the methodology is well-trodden by this point.
