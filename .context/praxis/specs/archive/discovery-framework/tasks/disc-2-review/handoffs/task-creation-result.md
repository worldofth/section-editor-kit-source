# Task Creation Result: disc-2-review

## Task overview

disc-2-review is the Phase 2 review task for the discovery-framework spec. Phase 2 produced the seed question corpus for 12-13 frameworks across four categories (~60-127 question detail files) via four implementation tasks (disc-2-1 through disc-2-4). This review task audits the full Phase 2 corpus, consumes disc-2-4's Framework-Count Recommendation as first-class input, presents a four-gate human-decision (the standard three gates plus the framework-count gate specific to Phase 2), and remediates findings plus the framework-count decision via review-fix.

The task uses the review pipeline (`base/review-pipeline.yaml`): review → human-decision → review-fix (conditional) → documentation. The review step produces `reviews/phase-2-review.md`; the human-decision step runs in the main conversation thread; the review-fix step runs if REQUEST_CHANGES is chosen on Decision 1 OR if Decision 4 selects a framework-count option requiring file-level remediation (Option B merge or Option C retire).

## Template catalogue patterns referenced

**Review prompt** — adapted from `templates/review/phase-review.md`, same base shape as disc-1-review with Phase-2-specific focus areas:

- **Corpus-scale portability discipline**: the layer-3 grep runs against the whole `.frameworks/discovery/templates/` tree (~60-127 files), not a single file. Portability is Phase 2's load-bearing quality as Phase 3's init route copies the tree wholesale into downstream projects.
- **Schema parity across four categories**: cross-reference check against one index.yaml per category, plus per-category spot-checks of detail files and framework-definition files. Schema drift compounds into Phase 3's init and Phase 4's session loader.
- **Source-citation discipline sweep**: 2-3 spot-checks per category (8-12 total) verifying author + work + plausibility. The generic-attribution grep runs corpus-wide.
- **Empty-lens coverage audit**: every framework's every lens must have at least one question. Load-bearing for Phase 4's session-loop coverage-tracking.
- **Acceptance-criteria and two-pass-acceptance-audit adherence**: per-task assessment of whether the generator's Acceptance Reasoning was substantive or boilerplate, and whether the evaluator actually ran the two-pass audit.
- **Framework-Count Recommendation analysis**: read disc-2-4's handoff, assess evidence quality, produce a second-opinion assessment for the human-decision gate.
- **Assumption Validation Log A5 update recommendation**: Phase 2 exercises A5 ("web-researched seed questions usable with light adaptation"); the review proposes a status update (Confirmed / Challenged / Refined / Invalidated) with evidence.

**Human-decision prompt** — adapted from `templates/review/human-decision.md`. The standard three-gate structure is kept (code findings, lessons, template catalogue) AND extended with **a fourth dedicated gate for the 12-vs-13 framework count**. Gate 4 presents Option A (keep 13), Option B (merge into 12 with voice lenses), and Option C (retire three-word-brief-voice) — informed by disc-2-4's recommendation and the review's second-opinion. The four-part human response is structured so review-fix can scope each category of remediation independently.

**Review-fix prompt** — adapted from `templates/review/review-fix.md` with explicit remediation branches:

- **Category A** (code-finding remediation from Decision 1): standard per-finding remediation (portability edits, schema drift fixes, empty-lens authoring, question rewrites)
- **Category B** (framework-count remediation from Decision 4): three branches — Branch A updates spec.md to "13 frameworks"; Branch B executes five-step migration moving three-word-brief-voice questions into three-word-brief with voice-scoped lenses; Branch C deletes three-word-brief-voice directory and framework-definition without migration
- **Category C** (lesson updates from Decision 2): index.yaml weight changes, new lesson detail files, A5 assumption-log update
- **Category D** (template catalogue updates from Decision 3): extensions to `evaluator/prompt-markdown-only.md`, `generator/skill-implementation.md`, `templates/composition-diagram.md`

The Branch B five-step migration ordering matters — steps read state earlier steps create, so they execute sequentially within-step but can parallelise Writes within a single step.

**Documentation prompt** — adapted from `templates/documentation/review.md` with Phase-2-specific callouts: corpus summary, portability discipline signal (track record for `three-layered-portability-discipline` lesson across Phase 1 + Phase 2), source-citation discipline signal (potential weight signal for `spec-assumption-verification` to weight 4), framework-count decision record, Assumption Validation Log A5 update. Commit message format adapted to surface the framework-count decision in the body.

**Pipeline base** — `base/review-pipeline.yaml` (four-step).

## Validations rationale

`validations` is not an applicable concept for review tasks — the review pipeline has no mechanical-check step. The review itself IS the validation. Phase 2 has no runtime validation commands to consume.

## Prompt design choices

**Four-gate human-decision pattern** — the central structural design choice. Phase 2 is the first (and likely only) phase that carries a structural-decision gate beyond the standard three-gate review disposition. Rather than inventing a separate "framework-count decision" task, the fourth gate rides alongside the three standard gates in the same human-decision step. Benefits:

- The human makes all four related decisions in one pass, with the review report's context fresh
- review-fix scopes remediation across all four categories (Code findings, Framework-count, Lessons, Templates) from a single handoff
- The pattern is documented for future reviews that might need additional phase-specific gates

**Separation of Framework-Count evidence from remediation** — disc-2-4's generator produces the recommendation and the three Category 4 frameworks as if distinct; disc-2-4's evaluator audits the recommendation's substantiveness; disc-2-review's review assesses the recommendation with a second opinion; disc-2-review's human-decision gate locks the decision; disc-2-review's review-fix executes the chosen branch. Each step has a clearly scoped role. A generator that preemptively collapsed three-word-brief-voice would bypass this chain; the Phase 2 evaluator's scope-containment check and the review's own analysis are the backstops.

**Corpus-scale verification in the review prompt** — the portability grep, schema parity check, source-citation spot-check, and empty-lens audit all run at corpus scale rather than per-task-retrospective scale. This is appropriate: Phase 2's load-bearing qualities manifest at scale (init's copy step copies the whole tree; session loop reads across categories), so auditing at scale surfaces integration risks per-task evaluation cannot.

**Second-opinion assessment of disc-2-4's recommendation** — the review prompt explicitly asks the reviewer to agree or disagree with the recommendation's reasoning and explain why. This is not deciding the fourth gate (the human does that), but providing an informed second perspective. The human-decision prompt surfaces this second opinion alongside disc-2-4's recommendation when presenting Gate 4.

**Branch B migration step ordering** — the five-step migration (read → migrate → update index → update framework-definition → delete) is prescriptive because the steps have dependencies on earlier state. The prompt names the ordering explicitly and notes that Writes within a step can parallelise but not across steps. This pre-empts a review-fix agent trying to batch the deletions with the migration (which would delete files before the detail-file moves complete).

## Concerns and risks

**Four-gate cognitive load on the human**. The human-decision step asks for four decisions at once. If the review report's findings are numerous, the human may want time to consider them before seeing Gate 4. The prompt structures the presentation so all four gates are shown together, but the human can respond at their own pace — the step is explicit that ambiguous responses should be re-prompted on the specific gate rather than proceeding with assumptions.

**Branch B migration complexity**. The five-step migration is the most structurally-complex remediation across Phase 1 and Phase 2 reviews. Risk: a review-fix agent that misreads the ordering could delete three-word-brief-voice files before migrating them, losing the question detail files. The prompt orders the steps explicitly and requires `git mv` where possible. The orchestrator should commit before review-fix runs so that if the migration fails, state can be restored via `git reset --hard`.

**Spec.md edits under Option A**. Branch A updates spec.md from "12 frameworks" to "13 frameworks" in multiple sections. The review-fix agent must find all references consistently; missed references produce spec inconsistency. The prompt names the sections to check (Problem Statement, Epistemic Humility, Requirements, Architecture Overview, Implementation Phases), but broader rg searches for "12 frameworks" and "twelve frameworks" are the backstop.

**Framework-Count decision reversibility**. Once Phase 3 authors the init route with the decided framework count embedded, changing the count requires re-authoring init. This makes Gate 4 materially higher-stakes than Gates 1-3. The human-decision prompt notes this; Gate 4's "use when" conditions explicitly reference that the decision locks downstream work.

**Review-fix skip logic**. If the human chooses APPROVE on Decision 1 AND OPTION_A on Decision 4 AND REJECT on Decisions 2-3, review-fix has no work to do and the pipeline should skip to documentation. The review-pipeline's conditional-skip logic handles this via the `optional: true` flag on the review-fix step, but the orchestrator must check the human-decision handoff's values before dispatching review-fix. This is the same pattern disc-1-review uses successfully; the risk is narrow.

**Phase 2 review is expensive**. The review step reads four task-creation handoffs, four generator-result handoffs, four evaluator-result handoffs, twelve process-reflection files, the full Phase 2 deliverable tree, plus the lesson detail files. Context budget for this review agent should be opus with max effort. The task's pipeline step sets `model: opus`; the orchestrator must honour this (not downgrade to sonnet).

**Documentation step's single-writer responsibility**. Documentation is the single writer of the review task's `status` to `tasks/index.yaml` and `progress/index.yaml`. If review-fix is skipped (APPROVE + OPTION_A path), documentation still runs and still updates status. If review-fix runs and applies substantial remediation, documentation records the remediation but doesn't itself apply file changes. The template's `documentation/review.md` handles this cleanly; no Phase-2-specific adaptation needed beyond the callouts in the prompt.
