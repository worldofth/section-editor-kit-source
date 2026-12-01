# Task Creation Result — far-2-review

## Task overview

far-2-review ("Phase 2 review — routes migration") is the Phase 2 review task and the second review task of the frameworks-and-routes spec overall. It runs after far-2-1 completes (dependency registered in `tasks/index.yaml`) and closes Phase 2 via the review pipeline: an Opus review pass against the migrated 13 routes, a human-decision gate with three decisions (code findings, lessons, template catalogue), a conditional review-fix step, and a haiku documentation step that owns task-status writes and progress-index updates.

The task's job is to reality-check whether Phase 2's path-rewrite sweep was complete and whether the sweep-table discipline held. Phase 2 is the single heaviest path-rewrite phase of the spec (13 routes, ~100+ path references), and a missed rewrite here compounds into a silent Phase 8 failure when the routing chain is exercised end-to-end. The spec lists Phase 2 as a Review Trigger explicitly: *"After Phase 2 (routes migration) to reality-test whether the path-rewrite sweep caught everything before subsequent phases depend on it. A failed sweep here saves compound rewrites later."*

Beyond the primary correctness question, the review validates the carry-forward of three Phase 1 review lessons — M1 (per-file enumeration authoritative), M2 (sweep-table Notes must cite actual evidence), M3 (stale-reference disposition discipline) — and looks for second-confirmation signals on Phase 1 review's Template Catalogue Recommendations (particularly Recommendation 1: promote migration-flavoured evaluator to `evaluator/migration.md`, now used in two consecutive phases).

## Template catalogue patterns referenced

The task uses `base/review-pipeline.yaml` as its foundation, with four step templates drawn directly from the catalogue's review/ family:

- `review/phase-review.md` — the single-phase review methodology. Adapted to inject Phase 2-specific focus areas (path-rewrite completeness across 13 routes, preserved-reference integrity for work-next's 4 parallel-worktrees sites, self-reference rewrites in mermaid-diagram/generate-diagram, slash-syntax prose appendix completeness, and Phase 1 review M1/M2/M3 carryover checks). The adaptation preserves the three-section report structure (Code Findings, Lesson Recommendations, Template Catalogue Recommendations) and the severity-numbered finding convention.
- `review/human-decision.md` — near-verbatim; the three-decision-gate structure applies unchanged. Enhanced with specific named lesson-candidates and template-candidates from Phase 1 review so the human has concrete items to rule on without re-reading the Phase 1 report.
- `review/review-fix.md` — near-verbatim; the two-path (inline fix vs task creation) structure and the composition-diagram-sync requirement apply unchanged. Slight adaptation acknowledging the human-decision step owns scoping (the template pre-dates the separate human-decision step as a first-class pipeline stage, so the semantic-drift note carries forward from Phase 1).
- `documentation/review.md` — the review-task documentation variant. This is the correct choice (not `standard.md` or `deviation.md`) because review tasks have a different pipeline shape (review → human-decision → review-fix → documentation) and the documentation step's context contract includes `review_handoff`, `human_decision_handoff`, `review_fix_handoff`, and `task_status_intent` that the standard variant does not handle.

All four adaptations are minimal — review tasks are highly standardised and the catalogue templates fit their shape closely. The heaviest adaptation is on `phase-review.md` where Phase 2-specific focus areas were layered into the Analysis Dimensions section. The other three prompts are adapted only with this spec's concrete paths and Phase 2-specific context.

## Validations rationale

The `validations` array is empty. Review tasks don't run mechanical checks on the spec's source code — their output is a review report, not code changes. The review step's own methodology includes an independent grep-sweep (same command as far-2-1's evaluator), which is the primary correctness check.

If the review-fix step applies template catalogue updates that touch `.claude/templates/` source files, the inline execution path explicitly calls for running `type-check`, `lint`, `test` per `.claude/config/commands.json` on those changes — that's handled dynamically at review-fix time, not declared in the review task's validations array.

## Prompt design choices

The review prompt is optimised for a path-rewrite-heavy phase where correctness has a specific empirical signal (the grep sweep). The prompt requires the reviewer to run the sweep independently rather than trusting the evaluator's output — Phase 1 review did the same and caught the Mermaid-node-label and stale-comment observations that the evaluator had accepted. The independence check is load-bearing.

The Phase-specific focus areas in the review prompt are sharp rather than generic: slash-syntax prose appendix completeness, per-row sweep-table verification (M2 pattern from Phase 1), parallel-worktrees preserved-count check (exactly 4 in work-next, zero elsewhere), and self-reference rewrite verification in mermaid-diagram. Each is a specific, disk-verifiable claim the reviewer can audit in one or two commands.

The human-decision prompt pre-populates the three decision gates with concrete candidate items from Phase 1 review (lesson candidates `manifest-scope-as-authoritative` and `preserve-byte-identical-or-document-change`; template candidates `evaluator/migration.md`, sweep-table handoff variant, static-context convention, `--pcre2` fix, Read-before-Edit note). This avoids the common failure mode of a human-decision prompt that lists findings from the current report but ignores unresolved recommendations from prior reviews — the Phase 1 recommendations are now at the second-confirmation threshold and the Phase 2 review is the natural place to rule on them.

The review-fix prompt's semantic-drift note (acknowledging that the human-decision step now owns scoping) is carried forward from Phase 1 — the catalogue template was authored before human-decision existed as a distinct pipeline stage, and until it's updated the task-folder prompts compensate by honouring the human-decision handoff's scope rather than re-asking.

The documentation prompt is specialised only with this spec's paths and a reference to the specific `next_task` transition the phase closure produces (Phase 2 → Phase 3, so `next_task` becomes `far-3-1`).

Context files (review task): no static context files. The review prompt's Context Loading Procedure reads everything at runtime — task-index, progress sessions, task-creation handoffs, previous review reports, Phase 1 review specifically, git history, git diff, lessons index, commands config, generator/evaluator/documentation handoffs from far-2-1. Static context files would pre-freeze snapshots that may drift by review time; runtime reads ground the review in actual execution state.

## Concerns and risks

The review task depends on far-2-1's handoffs being complete and well-structured. If far-2-1's sweep table has coverage gaps or ambiguous Notes entries, the reviewer will flag those as findings — which is the intended behaviour but shifts remediation from Phase 2 execution into Phase 2 review-fix. The cost is about one extra iteration; the alternative (passing a gap through to Phase 8) is much worse.

The independent grep sweep in the review prompt uses `rg --pcre2`. If a future `rg` upgrade makes `--pcre2` the default, the flag becomes redundant but harmless. If a future `rg` removes or renames PCRE2 support, the flag breaks the sweep. This is a low-probability long-range concern; captured here for audit-trail completeness.

Phase 1 review's Template Catalogue Recommendations (particularly `evaluator/migration.md`) are now at second-confirmation threshold. If Phase 2 review accepts them, the review-fix step writes real catalogue content — that's a scope extension from "path rewrite review" into "template catalogue evolution". The review-fix prompt's composition-diagram-sync requirement handles this cleanly (new template file → new subsection in `composition-diagram.md` in the same pass), but the reviewer should flag any template catalogue extension explicitly in the review report so the human-decision step can rule on it consciously rather than automatically.

The review-pipeline base template has a known drift from the review-fix prompt: the review-fix prompt predates the human-decision step as a separate pipeline stage and still contains Step 1 (present findings) and Step 2 (get human scoping decisions) as first-class inline dialogue. The task-folder prompt carries a semantic-drift note directing the subagent to honour the human-decision handoff over re-asking, but the catalogue template itself still has the legacy text. This is a catalogue-evolution item (the review-fix template should be updated to reflect the current pipeline shape); Phase 2 review is a reasonable place to flag this as a template-catalogue recommendation for future cleanup.

Re-review loop: if the human says REQUEST_CHANGES, the review-fix step runs; then re-running the review step as a re-review is recommended (the review template handles re-review scoping via `phase-2-re-review.md` output path and remediation-commit-scoped diff). The orchestrator should trigger this manually if the human wants verification; it is not automatic in the pipeline. This matches Phase 1's pattern.

The review's dependency on far-2-1 means the review cannot start until far-2-1 passes its evaluator. If far-2-1 fails out at iteration 3 (rare), the review task is skipped or redirected toward a failure-mode review. The orchestrator handles that routing; the review task folder as authored is for the common path where far-2-1 passes.
