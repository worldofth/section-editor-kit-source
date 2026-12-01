# Session 14: qfb-5-1 — Author fresh-context adversarial pre-read + gate wiring

**Task**: qfb-5-1  
**Phase**: 5 (Adversarial pre-read at the gate)  
**Status**: passed  
**Timestamp**: 2026-08-09T00:00:00Z

## Summary

Authored a fresh-context adversarial pre-read reviewer prompt (`.frameworks/frontend/routes/design/adversarial-pre-read.md`) and wired its dispatch into the `design` route's Phase 3 gate, gated by the Impeccable finish-reviewer archetype but adapted to this route's three-input shape (direction-contract declaration, floor findings, motion manifest). The SKILL wiring comprises a new Phase 3 dispatch paragraph and three coordinated boundary-reconciliation edits (Philosophy/Lifecycle Role, Boundaries, What This Route Does NOT Do) that carve out exactly one sanctioned first-level `Task` dispatch while preserving the existing "no sibling delegation, no parallel work" contract. Validated the dispatch via two real first-level `Task` calls from the main thread (recorded in `generator/validation-evidence.md`), exercising both normal (floor violation + motion on-ladder) and degraded (empty animation capture) scenarios.

## Deviations from Plan

None from the task's prescribed approach. Two judgement calls within the task's explicit latitude, both recorded in the generator handoff:

1. **Live-generated floor findings and motion manifests** (vs. hand-typed JSON): Ran the real `loadDesignSystem()`/`detectHtml()` path against committed fixtures (`bad-hero.html`/`clean-hero.html`) and the real `buildManifest()`/`resolveMotionLadder()` path against committed `bad-animated.json`, producing genuinely real findings/manifest JSON rather than hand-authored approximation. Both judgement calls are pre-approved in the task prompt (permit reusing fixtures "without mandating how they be produced") and `budget_counted: false` (exercising a real code path is not a scope expansion).

2. **Scenario 2's disclosed-but-uncaptured animation** (authorial fact, not inference): To make the "empty capture degrades gracefully" scenario meaningful, the prompt disclosed that the variant's markup authors a 220ms load-triggered fade below the ladder floor (250ms) — mirroring how a real `design` session would hand the reviewer the variant's actual HTML alongside the manifest. The manifest is not the reviewer's only source of truth. This is pre-approved in the task's "may reuse... plus a synthetic direction-contract... so the inputs are real without a full playground road-test" latitude, `budget_counted: false`.

Both carry `pre_approved: true, budget_counted: false`.

## Disposition Shifts

**Reinforced**: `conversational-skill-validation-discipline` (weight 4) — demonstrated via main-thread first-level `Task` dispatch with recorded verbatim reviewer returns, not simulated. The validation evidence walks the literal SKILL wiring sentence and confirms it against the live file; the evaluator independently confirmed two dispatcher phases (floor findings, motion manifest) via re-derivation, showing the grounding is genuine.

**Reinforced**: `conversational-vs-autonomous` — both scenario dispatches are direct Agent tool calls from this thread with zero further dispatch (`tool_uses: 0` on each), keeping agent depth at one level. The SKILL prose itself names this first-level, no-intermediary-orchestrator contract explicitly in three sites (Philosophy/Lifecycle Role, Boundaries, What This Route Does NOT Do), making the one-level-depth constraint load-bearing.

**New pattern**: Fresh-context reviewer archetype adapted to a route's own shape rather than copied verbatim. The `adversarial-pre-read.md` borrows the Impeccable finish-reviewer's role/no-browser/derived-not-felt structure but rebuilds the domain machinery for this route's three-input shape and introduces the `limitations` caveat to honor the "empty capture ≠ no motion" framing.

## Assumption Validation Log

The generator's `validation-evidence.md` proposes grounded partial evidence for **A6** (delight budgeting beyond motion + compositional boldness) by citing Scenario 1's `delight: maxed` grounding paragraph, which demonstrates the budget-adherence judgement in practice. Per the third disposition (partial evidence, status remains Pending pending full fan-out authoring + human/model grading), I am adding the cited evidence to A6's `Validated When` and `Outcome` cells while leaving the status at `Pending`.

**Rows reviewed**:

- **A1**: Remains Pending. Phase 5 pre-read does not exercise the flatten step directly; it consumes the already-flattened floor findings. No status change.
- **A2**: Remains Pending. The pre-read consumes floor findings and budget adherence but does not exercise axis orthogonality directly. No status change.
- **A3**: Remains Pending. Pre-read consumes budget declarations authored in Phase 3; no new producibility evidence. No status change.
- **A4**: Already Confirmed (Phase 2). No change.
- **A5**: Remains Pending. Pre-read surfaces the budget-adherence judgement (which grounds A5's framing in "floor violation wearing a budget-max costume") but is a Phase 5 observation, not new evidence on the out-of-box variant's fundamentals hold. No status change.
- **A6** (delight budgeting): **Remains Pending; adding grounded partial evidence**. Scenario 1's validated reviewer return (not simulated) performed the budget-adherence judgement per-axis and grounded the `delight: maxed` axis in "four real motion-manifest entries (5 animations, 1500ms ladder ceiling, 8000ms outlier flagged, on-easing, off-ladder staggers named)" per the generator handoff. This is the first exercise of A6's "budget-adherence judgement" arm; it demonstrates the pre-read can synthesise the motion-measurement half of delight into an actionable starting read. Remains Pending: full delight budgeting certification awaits Phase 6 and the full fan-out's human/model grading of compositional boldness and moment concentration dimensions.

## Lessons Applied

**`conversational-skill-validation-discipline`** (weight 4): The validation ran in this main conversation thread, not as a subagent dispatch of the generator. The generator acted as the `design` route's Phase 3 runtime for the recorded main-thread walk in `validation-evidence.md` (Scenario 1's "Main-thread walk" section), quoting the SKILL's own wiring sentence verbatim and confirming it against the live file. The two dispatches performed are the pre-read reviewer itself — the behaviour under test — via direct Agent tool calls, each recorded with the reviewer's return reproduced verbatim (not paraphrased) in the evidence file. Cross-scenario observations and AVL-proposed-transitions sections follow the three-layer-cross-check shape.

**`conversational-vs-autonomous`** (weight 4): Made load-bearing in two places. First, concretely: both scenario dispatches are direct Agent tool calls from the generator's thread — confirmed via returned agent IDs and `tool_uses: 0` — with no intermediary orchestrator agent between the thread and the reviewer, keeping total agent depth at one level. Second, in the SKILL prose itself: the Phase 3 wiring paragraph states the dispatch is "a first-level `Task` this main-thread route spawns directly, with no intermediary orchestrator agent standing between this route and the reviewer," and the three boundary-reconciliation sites name this first-level, no-intermediary-orchestrator contract explicitly rather than leaving it implicit — making the one-level-depth constraint load-bearing in the prose.

**`handoff-runtime-read`** (universal): The task instructions required reading `.context/praxis/templates/documentation/deviation.md` at runtime and following its steps verbatim. The three boundary-reconciliation sites in the SKILL were authored to stay inline with runtime reads of the live `adversarial-pre-read.md` (embedded in the Phase 3 dispatch paragraph: "Re-read `.frameworks/frontend/routes/design/adversarial-pre-read.md` live at the moment of dispatch").

**`test-failures-never-out-of-scope`** (universal): No test failures to address; the codebase's type-check/lint/test/build gates remained green throughout the task.

## Process Notes

- The generator's own handoff is thorough: it includes a Preflight section (path-reference verification via `git ls-files` + `ls`), a Portability grep (stratum-1 subject/project-identity leak check), and an Acceptance Reasoning section with grounded evidence for every major decision. The evaluator independently verified each quoted excerpt against its live source, byte-matching the floor findings and motion manifest via real derivation.
- The Low-severity observation from the evaluator (Scenario 1's dispatch handed an extra convenience input — the `design-contract.md` `budget-axes` frontmatter block — beyond the SKILL wiring's literal three-item contract) is noted but does not block the pass; it suggests a future validation record could omit the pre-supplied axis frontmatter to exercise the reviewer's own live-read-of-`design-contract.md` instruction.
- No coordination notes to carry forward; all referenced paths resolved and all deliverables are in scope.
