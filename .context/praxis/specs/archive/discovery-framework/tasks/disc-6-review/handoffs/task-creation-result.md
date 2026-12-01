# Task Creation Result: disc-6-review

## Task overview

disc-6-review is the Phase 6 review task. Phase 6 authored two evolution-loop skills — category-retrospective (disc-6-1) and review-questions (disc-6-2) — both of which mutate the shared question corpus under human-approval gates but differ substantively in scope (retrospective is per-subject-plus-shared-corpus and evidence-driven; review-questions is shared-corpus-only and user-driven). The review's primary risk dimensions are cross-source schema parity across two different canonical-source alignments and shared-vs-subject write-scope discipline.

The task is 1hr complexity, sonnet default model (but review step runs on opus per review-pipeline template), requires_human_review true. It uses the review-pipeline shape (review, human-decision, review-fix, documentation).

## Template catalogue patterns referenced

Review template: **adapting** `review/phase-review.md`. The parent template covers standard dimensions (security, type-safety, logic correctness, pattern consistency, performance, test coverage, Assumption Validation Log). Phase 6 adaptations add eight task-specific priorities:

1. **Cross-source schema parity** split into two sub-dimensions: disc-6-1 against discovery-identity Element 4 + init Files 2/3; disc-6-2 against init Files 6/7/8. Each skill pins against different canonical sources, so the parity verification is differently-shaped for each. Severity: HIGH per Phase 4 precedent.

2. **Human-approval gate placement** in both skills, with the per-operation gate count for review-questions (minimum 9, maximum 12) and the Phase 2 → Phase 3 gate placement for the retrospective. Severity: HIGH — autonomous mutation risk.

3. **Write-scope discipline** split into three-path enumeration for retrospective and two-path-plus-no-subject enumeration for review-questions. Severity: HIGH for review-questions (subject-isolation risk), MEDIUM for retrospective (missing session-artefact immutability).

4. **Tension-holding discipline** in retrospective's Element 3, with a positive grep for holding-oriented prose + anti-grep for resolution-oriented prose. Severity: MEDIUM-HIGH — spec-authority requirement.

5. **History-field mandate and provenance markers** — both skills document the mandate and carry distinct provenance markers (retrospective: "retrospective session for subject X, category Y"; review-questions: "deliberate corpus work by user via review-questions"). Severity: MEDIUM — audit chain break.

6. **Three-phase vs three-operation structural distinction** — anti-checks for session-skill contamination (retrospective as four-phase-four-element shape, review-questions as single-four-phase-flow shape). Severity: MEDIUM for retrospective contamination, HIGH for review-questions contamination (breaks one-operation-per-invocation).

7. **Lesson alignment verification** with explicit `cross-source-schema-parity` weight 3 → 4 promotion candidate if Phase 6 landed clean parity across both skills (generalising beyond sibling-replication).

8. **routes.md Status paragraph alignment** — note that Phase 6 plan does NOT include a routes.md update (that is Phase 7's disc-7-2), so a stale Status is expected documentation-deferral, not a finding. Severity: LOW if premature claims appear.

Human-decision template: **adapting** `review/human-decision.md` with Phase 6 decision-gate wording. Decision 1 (code findings) severity guidance reflects the eight priorities. Decision 2 (lessons) explicitly flags the `cross-source-schema-parity` weight 4 promotion candidate. Decision 3 (template catalogue) discusses possible additions (`generator/retrospective-skill.md`, `generator/corpus-work-skill.md`) with the "single-instance-often-premature" caveat.

Review-fix template: **adapting** `review/review-fix.md` with Phase 6 remediation patterns per priority: schema-drift fixes realign to canonical sources (do not change discovery-identity/init); shared-vs-subject-scope fixes tighten review-questions' argument and Boundaries; gate-placement fixes move gate sentences to precede mutation phases; tension-holding fixes replace resolution prose with holding prose; structural-contamination fixes may require substantial rework (re-review recommendation threshold).

Documentation template: **adapting** `documentation/review.md`. This is the phase-boundary review task; on APPROVE, the documentation step advances `current_phase` to 7 and `next_task` to disc-7-1.

Template approach: **adapting** all four review-pipeline templates with Phase 6-specific priorities, remediation patterns, and lesson-promotion signal.

## Validations rationale

`validations: []` — the review produces a markdown report; no automated runtime check applies.

The review step's mechanical greps (parity, gate-count, write-scope, tension-holding positive + anti-grep, provenance, portability) provide the mechanical verification layer. Qualitative review covers tension-holding tone, generic-vs-specific facilitator notes, and structural-contamination detection that mechanical greps cannot fully automate.

## Prompt design choices

The review-pipeline is the right shape because Phase 6's risks are cross-file and qualitative. Mechanical greps catch the mechanical drift (schema-parity, gate-count, write-path presence); qualitative reading catches the subtler failures (tension-holding tone, structural contamination, generic prose). Opus leads the review because the cross-file reasoning (aligning retrospective against three canonical sources simultaneously + review-questions against three others) benefits from opus judgment; sonnet could miss subtler alignment issues.

- **Eight task-specific priorities ordered by severity risk.** Cross-source schema parity first (Phase 4 precedent; corrupts runtime directly); human-approval gate placement second (autonomous-mutation risk); write-scope discipline third (subject-isolation risk for review-questions); tension-holding fourth (spec-authority requirement); history-field mandate + provenance markers fifth (audit chain); structural contamination sixth (session-skill-template drift); lesson alignment seventh; routes.md alignment eighth (LOW because Phase 6 plan defers routes.md to Phase 7).

- **Severity precedent explicit in the decision gate.** The human-decision prompt names Phase 4 → Phase 5 cross-source-schema-parity precedent as the HIGH baseline; shared-vs-subject write-scope leaks are HIGH because subject-isolation is a spec-authority invariant; structural contamination in review-questions is HIGH because it breaks one-operation-per-invocation. The review-fix prompt mirrors the severity guidance in its remediation patterns.

- **`cross-source-schema-parity` weight promotion flagged explicitly.** The lesson is at weight 3 (promoted in Phase 5 based on three sibling-replication siblings). Phase 6 is the first non-sibling-replication application (two different canonical-source alignments in two different skills). Clean parity here is the evidence for weight 4 promotion. The human-decision prompt names this explicitly in Decision 2 so the user can accept the promotion recommendation cleanly.

- **Template catalogue single-instance-often-premature caveat.** Phase 6 authored two first-of-kind skills that depart from the session-skill template's shape. Both patterns may recur (cross-category retrospectives, foundation retrospectives, future corpus-work skills). The human-decision prompt notes that single-instance templates are often premature and recommends flagging as observations unless a second instance or concrete forward use case exists.

- **Review-fix remediation patterns concrete.** Each severity class has a documented remediation approach: schema-drift → realign to canonical source without changing the source; write-scope leaks → tighten with explicit exclusion; gate omissions → add canonical praxis gate sentence; tension-holding drift → replace prose rather than layer workarounds; structural contamination → restructure fully (re-review likely).

- **Documentation template advances phase on APPROVE.** The phase-boundary semantic (Phase 6 → Phase 7 transition) is load-bearing; the documentation prompt names `current_phase: 7` and `next_task: disc-7-1` explicitly. BLOCK outcomes leave the phase at 6.

- **Opus for review + review-fix.** Cross-file reasoning across up to seven canonical sources simultaneously (discovery-identity + three Phase 5 siblings + init File 2 + init File 3 for retrospective; init Files 6/7/8 for review-questions; plus any canonical-source pin misalignment to diagnose) benefits from opus judgment. Sonnet might catch individual mechanical findings but miss the cross-source alignment reasoning that distinguishes "this is a drift" from "this is a pin reference".

## Concerns and risks

The review's eight-priority scope is broad. A reviewer running through all eight priorities mechanically could produce a long findings list. The severity guidance in the decision gate is calibrated so that the human can triage quickly (HIGH findings require fixing before Phase 7; MEDIUM findings are fixable; LOW findings can wait). The risk is findings bloat if the reviewer flags every style preference as a finding — the `phase-review.md` parent template's "Do not flag style preferences or nitpicks" discipline applies.

The `cross-source-schema-parity` weight 4 promotion is a judgment call. Phase 6 is the first non-sibling-replication application of the lesson. If clean parity holds across both skills without re-derivation, the promotion is earned. If either skill required iteration to land parity (generator first pass had drift that the evaluator caught), the promotion may be held at 3 until a third non-sibling-replication application exists. The human-decision prompt surfaces this as a flagged recommendation rather than an auto-apply.

The template catalogue additions are the least-urgent decision. Two single instances of two new skill shapes do not necessarily warrant catalogue entries. The human-decision prompt errs on "observations-only" in most cases. If Phase 7 (synthesise-foundation) or Phase 8 (orchestrator) ends up adopting a pattern close to either Phase 6 skill, that second instance is the trigger for catalogue addition.

Human-decision scope is three decisions per review-pipeline convention. The review-fix template honours the human-decision scoping rather than re-asking — semantic drift risk (the known drift between review-fix template's Step 1-2 dialogue and the actual pipeline) is handled by the review-fix adaptation's explicit "honour the human-decision scoping over the review-fix template's Step 1-2 dialogue" language.

Review step model: `opus`. Review-fix step model: `opus`. Documentation step model: `haiku`. Human-decision step has no model (runs in the orchestrator's main thread with the human).

No blocking concerns. The review pattern is well-established from Phase 4 and Phase 5 review tasks; the Phase 6 adaptations are concrete priorities with calibrated severity guidance; the lesson-promotion signal is explicit; the remediation patterns are documented per severity class.
