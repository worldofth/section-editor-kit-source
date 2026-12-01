# Task Creation Result — mwpr-review-full

## Task overview

`mwpr-review-full` is the spec's **full-spec review** task — the holistic cross-phase review that runs after all five implementation phases have passed and before the closing `mwpr-final` task. It depends on every phase-level review (`mwpr-1-review` through `mwpr-5-review`) and is the last gate before the spec moves from `active.yaml` to `completed.yaml`.

The task accomplishes three things the phase-level reviews structurally cannot:

1. **End-to-end coherence assessment** of the demolition arc — does the five-phase sequence leave parallel mode undetectable across every surface the spec named (in-repo source/markdown + lessons corpus + user memory tree), or did pattern drift between phases compound into a half-completed demolition?
2. **Cross-phase template evolution analysis** — surface customisations that recurred across 3+ tasks (catalogue candidates), template selections that consistently misfit, and prompt-design patterns whose evolution across phases informs catalogue-level changes.
3. **Deviation-budget retrospective closure** — Phase 2's 5-deviation overrun is already acknowledged in `project-plan.md`; the full-spec review's job is to assess whether that learning is captured anywhere ACTIONABLE (a lesson, a template note, a future-spec checklist) or whether the acknowledgment risks staying buried in the audit trail.

The task is a review-pipeline task: `review` → `human-decision` → optional `review-fix` → `documentation`. Its successor is `mwpr-final`, which closes the spec.

## Template catalogue patterns referenced

### review/prompt.md adapts templates/review/full-spec-review.md

The review prompt adapts `.context/praxis/templates/review/full-spec-review.md` — the holistic cross-phase review template — preserving the three-section spine (Section 1: Code Findings, Section 2: Lesson Recommendations, Section 3: Template Catalogue Recommendations) verbatim per the template's non-negotiable contract. Phase 999-specific verifications are layered as a Phase 999-Specific Analyses appendix AFTER Section 3 and BEFORE the Recommendation, mirroring the canonical Phase 4/Phase 5 appendix pattern that established the layering convention earlier in this spec.

Four appendix surfaces:

1. **Cross-Grep Residue Verification** — independent re-run of `rg -i 'parallel.worktree|parallel mode'` across `.frameworks/`, `.context/praxis/lessons/`, and the user memory tree, scoped to exclude this spec's own `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/` (audit-trail by design). A secondary check re-runs the Phase 4 cross-grep over `work-next/SKILL.md` and `orchestrator-control-flow.md` to verify the Phase 4 review-fix did not regress. The two documented Phase 4 caveats (NOT-to-touch shell-command literals; changelog-narrative substring matches in retained lesson detail files) are explicitly accepted.

2. **Acceptance-Criteria Closure Table** — 13-row table mapping each spec criterion to verifying evidence (commit hash, file path, or grep result) and a status — MET / STRUCTURALLY-MET-RUNTIME-PENDING / NOT-MET. The runtime-pending distinction reflects the spec's Testing Strategy section, which explicitly defers smoke testing to post-merge. The Assumption Validation Log's A2/A3/A6 rows are still Pending; the criteria they cover stay STRUCTURALLY-MET / RUNTIME-PENDING until manual smoke testing closes them. The appendix's job is to enumerate this state, not to fail the spec on it.

3. **Deviation-Budget Retrospective** — the project-plan.md already records the 5-vs-2 overrun retrospectively with root-cause attribution (docker-layout drift since the scripts were originally authored — per-site `.env` paths, narrower mount scope, missing nginx activation directive). The full-spec review's job is to close the loop on whether that learning is captured in an actionable form (a lesson capturing the discipline; a template note in a refactor-flavoured catalogue entry) or just acknowledged in audit trail. If no actionable carry-forward exists, the appendix proposes a Section 2 lesson recommendation (`docker-layout-drift-retrospective`, category `process`, weight 2). The review-fix prompt embeds a worked example for authoring this lesson.

4. **Not-Git-Tracked Audit Trail Continuity** — Phase 5's audit-trail discipline (in-repo / in-memory-tree split in progress sessions; not-git-tracked language in commit-message bodies) is the canonical record for git-invisible work. The appendix verifies the discipline carried through to mwpr-5-review's documentation and surfaces any gap. This appendix is a Medium-severity findings source — gaps are worth recording but not blocking the spec's closure.

### review/human-decision.md adapts templates/review/human-decision.md

Standard three-gate template; no spec-specific adaptations needed. Phase 999-Specific Analyses appendix findings sort into the appropriate Section 1 severity bucket alongside Section 1 findings so the human sees them in a single decision flow rather than as parallel orphan findings. The Section 2 prompt names the docker-layout-drift lesson recommendation explicitly so the human knows what to expect; Section 3 names possible template-level recommendations (generator note about re-reading current state, documentation template addition for not-git-tracked deliverables, phase-review template clarification on appendix layering).

### review/review-fix.md adapts templates/review/review-fix.md

Standard template. The semantic-drift note (review-fix template assumes it handles scoping; human-decision step handles scoping separately) is acknowledged — the human-decision handoff is passed to review-fix as additional dynamic context at dispatch time so the subagent honours recorded decisions. The prompt includes a worked example for authoring the `docker-layout-drift-retrospective` lesson, capturing the write-then-edit pattern (write the `.md` file first, then Edit `index.yaml` to append the entry and increment `total_lessons: 46 → 47`).

The review-fix prompt is otherwise generic — most full-spec review remediations are lesson additions or template-prose updates rather than code changes, so the inline-execution-path is the default. If a finding surfaces that warrants deferred execution (an interdependent cross-template change, for example), the task-creation path applies; a fractional phase number like `999.5` would be used.

### documentation/prompt.md adapts templates/documentation/review.md

Review tasks use `review.md` (NOT `standard.md` or `deviation.md`). The Phase 999-Specific Analyses verdict summary is named in the documentation result handoff so downstream readers — including `mwpr-final`'s generator — can see the load-bearing closure verifications at a glance without re-reading the full review report. The `next_task` recomputation guidance names `mwpr-final` concretely, since the spec's end-state is known.

The documentation prompt's optional Step 6 — "Update `meta.deviation_tracking` (if applicable)" — captures the soft case where review-fix authored a new docker-layout-drift lesson; the spec's deviation_tracking block may benefit from a `notes` extension naming the new lesson. The step is explicitly soft because `convention` (the iteration-scope-vs-plan-scope distinction) already does most of the audit work; adding the lesson reference is polish.

## Validations rationale

The task's `validations` array is `[]`. Review tasks do not run mechanical checks at the task level — the review prompt internally runs the validation commands (`npm run type-check`, `npm run lint`, `npm run test`, `npm run build`) and records results in the Validation Results table of the review report. This is the standard pattern for review tasks; the framework distinguishes between "the task's evaluator runs mechanical checks" (standard tasks) and "the review step runs mechanical checks as part of its review methodology" (review tasks).

The spec's source-code surface is config files (Phase 1) plus shell scripts and Makefile (Phase 2/3) plus markdown (Phase 4/5). All four validation commands should pass. Per `test-failures-never-out-of-scope`, any pre-existing failure surfaces as a Medium finding requiring remediation in review-fix.

## Prompt design choices

The review prompt is optimised for **closing the demolition arc cleanly**. Four observations drove the design:

1. **The three-section spine is non-negotiable.** The base template flags spine-violation as a structural failure. The full-spec review's phase-999 framing might tempt a flatter "executive summary + recommendation" structure, but the spine catches lesson and template-catalogue evolution signals that single-phase reviews cannot — capturing them in Sections 2 and 3 makes the audit trail consistent across the whole spec.

2. **Cross-phase verification is the load-bearing check.** The phase-level reviews each verified their own phase's surface. The full-spec review verifies the cross-phase composition — does the demolition arc hold when read end-to-end? Does the Phase 4 review-fix introduce regressions visible only when compared against Phase 1's bare-glob convention? The four appendix surfaces operationalise this composition check.

3. **Deviation-budget retrospective closure must be ACTIONABLE.** The project-plan.md already records the Phase 2 overrun retrospectively, but a retrospective in a project-plan is not the same as a lesson in the corpus or a checklist in a template. The appendix's job is to close the loop. The worked example for authoring the `docker-layout-drift-retrospective` lesson is embedded in the review-fix prompt so the human sees the concrete shape of the proposed lesson before approving Section 2.

4. **Acceptance-criteria closure must distinguish structural from runtime.** The spec's Testing Strategy section explicitly defers manual smoke testing to post-merge. The full-spec review must reflect that — running structural verification on the in-repo state while flagging RUNTIME-PENDING for criteria covered by A2/A3/A6 in the Assumption Validation Log. Failing the spec on those pending criteria would re-invent the smoke-test boundary the spec deliberately drew; the appendix's job is to enumerate the state, not to gate on it.

The human-decision prompt is optimised for **single-flow scope clarity across the three decision points**. Phase 999-Specific Analyses appendix findings sort into the appropriate Section 1 severity bucket so the human sees them alongside Section 1 findings, not as parallel orphan findings.

The review-fix prompt is optimised for **honouring the human-decision handoff scope** and embedding the docker-layout-drift lesson worked example so the most likely Section 2 remediation has a concrete blueprint. The semantic-drift note acknowledges the template's historical assumption (review-fix scopes its own work) and instructs the subagent to honour the recorded human-decision scope instead.

The documentation prompt is optimised for **closing the audit trail and surfacing the load-bearing closure verifications**. The Phase 999-Specific Analyses verdict summary in the documentation result handoff lets `mwpr-final`'s generator see the closure state structurally without re-reading the full review report. The `next_task` guidance names `mwpr-final` concretely because the spec's end-state is known.

## Concerns and risks

Four concerns worth flagging:

**Cross-spec residue scope is broader than any phase-level review's scope.** The Cross-Grep Residue Verification appendix runs over `.frameworks/`, `.context/praxis/lessons/`, and the user memory tree. The audit-trail exclusion filter (`rg -v '\.context/praxis/specs/'`) protects this spec's own audit trail, but if another spec under `.context/praxis/specs/` references parallel-mode content (e.g., the archived `parallel-worktrees` spec at `.context/praxis/specs/archive/parallel-worktrees/`), those hits are inside the excluded path and would be silently dropped. The intended scope is "demolition surface" only; archive content is acceptable. The reviewer should call out any non-archive cross-spec hits explicitly. The risk is reviewer drift — accepting an archive-style filter for non-archive locations.

**Deviation-budget retrospective may stall on lesson-vs-template-note framing.** The docker-layout-drift signal could fit either a lesson (`process` category, weight 2) or a template-prose note in `generator/refactor.md`. The review prompt proposes the lesson framing in the worked example, but the human-decision step is authoritative. If the human chooses Modify or Skip on Section 2, the review-fix prompt's worked example is wasted context. The risk is over-anchoring the human on the lesson framing when the template-prose framing might be better. Mitigation: the review prompt's Suggested Actions section explicitly names both options ("a new lesson recommendation; a template-level note in a refactor-flavoured catalogue entry") so the human sees the choice.

**Validation regression across the full arc surface.** The spec touches eslint.config.js, tsconfig.app.json, tsconfig.node.json (Phase 1), Makefile (Phase 3), shell scripts (Phase 2), and markdown (Phase 4/5). None should break validations, but `test-failures-never-out-of-scope` discipline means any pre-existing failure is in-scope for the review-fix step. If a pre-existing failure surfaces that's outside the spec's surface (e.g., a flaky test in `src/`), the review-fix step is expected to fix it as part of remediation — which expands the review-fix's scope beyond the spec. The risk is scope creep at the spec's closing gate. Mitigation: the review prompt's Severity Categories explicitly call out validation failures as Medium findings; the human-decision step then authorises remediation scope.

**Phase 999-Specific Analyses appendix structural integrity.** The Phase 4 review surfaced vestigial-framing Mediums that the iteration-2 evaluator missed. The full-spec review's appendix surfaces are wider in scope (cross-grep over five trees; 13-row closure table; deviation-budget retrospective; audit-trail continuity check) and the risk is the reviewer paraphrasing one appendix's verdict into the prose narrative without surfacing it as a structured finding. Mitigation: the documentation prompt explicitly names "the four Phase 999-Specific Analyses appendix verdicts" as required output in the result handoff — gaps surface mechanically rather than relying on careful reading.

The task is in good shape for execution. The three-section spine is preserved, the four appendix surfaces operationalise the cross-phase closure verifications, the docker-layout-drift lesson worked example is embedded for the most likely Section 2 remediation, and the documentation step's Phase 999-Specific Analyses verdict summary closes the audit trail for `mwpr-final`'s generator.
