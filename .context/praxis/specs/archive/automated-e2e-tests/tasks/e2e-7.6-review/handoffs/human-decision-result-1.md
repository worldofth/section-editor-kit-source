# Human-Decision Handoff — e2e-7.6-review (iteration 1)

## Decision 1 — Verdict on review report

**Verdict**: REQUEST_CHANGES

### Reasoning

A10 remains `Invalidated` after three consecutive MISSED verdicts. The C5 finding (PHP `ConfigLoader::resolveHandles` pre-resolves section-handle strings to inline `SectionConfig` objects, so the TypeScript `else` branch in `reconcileFields` is architecturally unreachable from browser tests) is a code-reading argument, not an empirical reproduction — nobody manually verified the bug actually reproduces in the browser. Two possible worlds remain: (a) C5 is correct and the `else` branch is dead code, or (b) C5 is wrong and Chain 4.4 is asserting on the wrong path.

Per human direction: **set the C5/A10 question aside as carry-forward to Phase 8 lessons capture** (not as a Phase 7.7 architectural review blocker, not as a Phase 8 architectural review task scaffold). The kitchen-sink suite is in place; future regressions will surface against actually-observable bugs, and the suite can grow against those. Three Phase 7.6 implementation tasks all converged in single iterations — that is the cleanest delivery in the spec's history and the gate to proceed to Phase 8.

### Approved findings for inline remediation

The review-fix executor should apply the following inline fixes directly during this step:

- **H1** — Add explicit "see § Findings — Critical C5 above for mechanism" cross-reference at the start of `tests/e2e/shared/regression-test-evidence-rerun-2.md`'s Recommendations section. Documentation precision; the deliverable is the load-bearing closure artefact downstream consumers will quote.

- **L1** — Edit `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.6-2/generator/c3-context-and-chain-4.4-spec.md` to use `handle` (not `_handle`) in the briefing's pseudo-code/assertion spec. Documentation-precision typo fix.

### Skipped findings (defer)

- **C1 (A10 / C5 architectural finding)** — **Defer to Phase 8 lessons capture.** Do NOT scaffold a separate Phase 8 architectural review task. The deliverable's Phase 8 recommendation language (in `regression-test-evidence-rerun-2.md`) stands as carry-forward documentation. Phase 8 (e2e-8-1) lessons capture can include a "verify or retire pa-8.5-2 as a regression candidate" line item if useful, but no autonomous task scaffolding here. Rationale per human: three failed reproduction attempts is enough; the suite's value is now its existence and evolution against future actually-observable bugs, not validation against a candidate we cannot empirically reproduce.

- **M3 (A2 + A8 carry-forward audit not yet actioned)** — Defer to Phase 8 (e2e-8-1) per the existing recommendation. Recurring across reviews; no new Phase 7.6-specific action.

- **L2 (Chain 4.4 `templatePath` shape-parity comment)** — Defer. The comment in the e2e-7.6-2 generator handoff is sufficient; in-spec inline comment would be premature given Phase 8 may decide the chain's fate.

- **L3 (consolidate audit-history table across three deliverables)** — Defer to Phase 8 documentation. Each deliverable's self-contained discipline is correct for audit artifacts.

- **L4 (Chain 4.4 chain-list comment "else branch" wording)** — Defer. Updating now would prematurely close the C5 question; better to leave until Phase 8 architectural discussion lands (or doesn't, if absorbed as carry-forward).

## Decision 2 — Lesson catalogue changes

**Approve** all three new lesson candidates surfaced in the review's Section 2 — author them now during this review-fix step rather than deferring to Phase 8. Per human direction: "approve lesson and template changes."

- **`audit-procedure-as-template-deliverable`** (proposed weight 4) — Codify the eight-section audit deliverable structure (header / summary / step-by-step procedure / findings / recommendations / cleanup invariant / git status confirmation) as proven discipline across three audit cycles. Category: `process`.

- **`chain-as-codepath-pair-not-single-coverage`** (proposed weight 4) — Codify the chain-pair pattern: for regression-net chains targeting a conditional, author one chain per branch; a single chain that exercises only the if-branch leaves the else-branch as a structural gap. Category: `testing`. Note: the lesson's pair-design pattern is load-bearing even though Chain 4.4 turned out to target an architecturally unreachable branch — the pattern is what *would* have caught the regression if the branch were reachable.

- **`bundle-rebuild-precondition-for-typescript-regressions`** (proposed weight 5) — Codify that TypeScript-layer regressions REQUIRE a bundle rebuild between source Edit and dispatch; the kitchen-sink browser executes the compiled bundle, not the source. Category: `testing`. Weight 5 because the pattern bit the audit twice (Phase 7 and Phase 7.5) before being structurally closed in Phase 7.6.

**Other observations**:
- Maintain `acceptance-criteria` at weight 5 (no change).
- Maintain `cross-source-schema-parity` at weight 3 (defer the proposed bump to weight 4 — needs one more phase of evidence to confirm durability).

## Decision 3 — Template catalogue changes

**Approve Recommendations 1 and 3** — apply now during this review-fix step. **Defer Recommendation 2** (chain-authoring static-context briefing template addition; better captured as a Phase 8 lesson rather than a template edit, since briefings are per-task authored artefacts not catalogue templates). **Defer Recommendation 4** (the three new lessons are handled in Decision 2 above).

- **Recommendation 1 (Approve, priority high)** — Add a "Hypothesis 5 — PHP-layer config transformation" subsection to `.context/praxis/templates/generator/playwright-deliberate-regression-audit.md`'s investigation guidance. Hypothesis wording should generalise to any TypeScript-layer regression where the trigger involves data emitted from PHP transforms. Cite `ConfigLoader::resolveHandles()` as the load-bearing transform for sections-field reconciliation as a concrete example. Closes M2.

- **Recommendation 2 (Defer)** — The proposed change is to a per-task static-context briefing pattern, not to a catalogue template. Better captured as part of the new `chain-as-codepath-pair-not-single-coverage` lesson (Decision 2) which can name the pre-flight cross-layer validation as part of its "How to apply" guidance. No template edit needed.

- **Recommendation 3 (Approve, priority medium)** — Document the Bash `rg --output` collision pattern in `.context/praxis/templates/generator/general.md` (or a "Tool friction notes" appendix). Brief addition; the mitigation is "use the Grep tool, not Bash `rg`, for any pattern starting with `-`."

- **Recommendation 4 (Handled in Decision 2)** — The three new lessons are authored in Decision 2 above.

## Notes for the executing agent

1. **Do NOT scaffold a Phase 8 architectural review task.** The C1/A10 finding is carry-forward to Phase 8 lessons capture (e2e-8-1), not a separate task. Per project memory: "Conversational task delegation — tasks that 'run X through create-spec/create-plan/create-tasks' are conversational, they require human dialogue."

2. **Do NOT auto-extend Phase 7.6 with a Phase 7.7 carve-out.** The "third MISSED → don't auto-extend" rule from Phase 7.5 is honoured.

3. **Lesson detail file authoring**: use `.context/praxis/templates/lesson-detail.md` for the three new lesson `.md` files; append entries to `.context/praxis/lessons/index.yaml` and increment `total_lessons`. Categories per Decision 2.

4. **Sweep verification**: after applying H1's cross-reference fix, no sweep grep is needed (single-site fix, not a multi-site sweep).

5. **Phase 7.6-specific carry-forward to e2e-8-1 (Phase 8 lessons capture)**: in addition to the three new lessons authored here, Phase 8 should consider:
   - The "verify or retire pa-8.5-2 as a regression candidate" question (carry-forward of C1).
   - The A2 + A8 carry-forward audit (M3 — recurring across reviews).
   - The "review-driven phase carve-out" pattern observed in Phases 7.5 and 7.6 (M4) — could become a fourth lesson candidate at Phase 8 time if more carve-outs occur.

6. **No git operations**: the orchestrator commits after the documentation step.
