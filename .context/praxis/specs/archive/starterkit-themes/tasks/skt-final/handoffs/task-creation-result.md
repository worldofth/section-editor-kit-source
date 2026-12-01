# Task Creation Result — skt-final

## Task overview

`skt-final` is the mechanical spec-completion task for `starterkit-themes` (phase 999, the second and final phase-999 task; depends on `skt-review-full`). It runs after the full-spec review APPROVES and performs the bookkeeping that closes the spec: append a completion entry to `.context/praxis/specs/completed.yaml`, remove the sole entry from `.context/praxis/specs/active.yaml` (leaving `specs: []`), and append a `## Closure Disposition` section to the spec's `spec.md`. It writes no code and moves no AVL row — the documentation step then marks the task passed, leaves `current_phase` at 999, and sets `next_task` to `null`, signalling the spec is complete.

## Template catalogue patterns referenced

The task uses the **standard pipeline** (`templates/base/standard-pipeline.yaml`): generator (sonnet) -> evaluator (sonnet) -> documentation (haiku). The generator prompt adapts `templates/generator/general.md` as a tightly-scoped mechanical admin task with no design latitude — three ordered, verifiable edits. The evaluator prompt adapts `templates/evaluator/prompt-markdown-only.md` because the deliverable is YAML/markdown only (`validations: []`): it runs the always-on Phases S / P / Q, skips Phase Po with a documented praxis-spec-tracking rationale, and skips the conditional phases. The documentation prompt adapts `templates/documentation/standard.md` with the closure bindings (current_phase stays 999, next_task -> null, no AVL-row edit, no diagram flip).

The direct procedural precedent is `qfb-final` (frontend-quality-floor-and-budgets closure) — the same three-edit shape, the same markdown-only evaluator, the same standard-pipeline documentation with closure mechanics.

## Validations rationale

`validations: []`. The deliverable is three edits to markdown/YAML index files (`completed.yaml`, `active.yaml`) and a prose section appended to `spec.md` — no runtime code, so no `type-check` / `lint` / `test` / `build` / `browser` gate applies. This drives the markdown-only evaluator variant, whose verification burden is Structural (the three edits landed, scope contained, AVL table untouched via `git diff`), Pattern-Parity (the completion entry mirrors the recent full-shape sibling entry), and Qualitative (the summary and disposition are grounded and honest). `config/commands.json` was consulted; no command is relevant to a spec-index edit.

## Prompt design choices

The generator prompt is optimised for a mechanical task where the two failure modes are (a) getting the completed.yaml shape/path convention wrong and (b) misstating the closure disposition. Both are addressed head-on: the prompt names the canonical reference entry (`frontend-flow-restructure`, the most recent full-shape in-place closure at the end of the file) with `frontend-quality-floor-and-budgets` as fallback; it flags the structural difference between `completed.yaml` (flat root-level list, no `specs:` key, in-place directory `path`) and `active.yaml` (has a `specs:` key, `path` points at `spec.md`) so the agent mirrors each file's observed shape rather than assuming they match; and it routes the Closure Disposition content to the review's Appendix F as the authoritative source ("transcribe, do not invent").

The content is deliberately INVERTED from the qfb-final precedent it structurally follows: starterkit-themes closes with all nine AVL rows A1-A9 Confirmed on live evidence (validated across Phases 2/3/5/6/8), so the Closure Disposition records a clean all-Confirmed close and the two standing live deployments — not a set of Pending-by-design rows. The prompt states this explicitly so the executing agent does not pattern-match qfb's "five rows Pending" disposition. A second encoded divergence: this spec authored NO prescriptive diagram, so the closure has no diagram-status flip at any step (qfb-final's diagram skip was because the flip belonged to qfb-review-full; here the skip is because no prescriptive diagram exists) — the generator, evaluator, and documentation prompts all state this.

No static context files were created — the generator reads the review report, the closing session, `spec.md`, and the two index files at runtime, and the prompt names every convention it needs inline. A context file would only restate the prompt.

## Concerns and risks

- **Dependency on a clean review.** This task assumes `skt-review-full` APPROVED and produced an Appendix F disposition. If the review instead REQUEST_CHANGES'd and the fixes shifted an AVL verdict, the generator must ground the Closure Disposition in the ACTUAL Appendix F it reads, not this prompt's stated expectation of all-Confirmed. The prompt's "transcribe the review's grounded verdicts, do not invent" instruction is the guard, but the executing agent should treat a divergence between this prompt's summary and the actual review report as the review being authoritative.
- **completed.yaml reference-entry drift.** If another spec closes between this authoring and `skt-final`'s execution, the "most recent full-shape entry" may change. The prompt handles this by naming `frontend-flow-restructure` as canonical with an explicit fallback and, more robustly, by instructing the agent to mirror the observed shape of the recent full-shape entries rather than a hardcoded template — so a newer sibling entry is a fine reference too.
- **Low residual risk overall.** This is the lowest-risk task in the spec — three mechanical edits with deterministic `rg` / `git diff` verification. The main value of care here is honesty of the closure record (the all-Confirmed disposition and the deviation count reported truthfully), which the Qualitative phase and the `spec-trajectory-decisions-in-spec-durable-records` discipline both guard.

## Post-review revisions (phase-review fix loop)

The phase-review subagent surfaced one Medium and two Low findings; the human chose "fix all." Applied to this task's prompts:

- **Medium — stale deviation-breadth count.** The `tasks_with_deviations` meta list in `tasks/index.yaml` is stale (names eight tasks; fifteen actually carry non-empty `deviations:` arrays). The generator's Quantitative-deliverables bullet (Step 1) and the evaluator's Phase Q now instruct grounding the deviation BREADTH in the review's RECONCILED count (the actual set of tasks with non-empty `deviations:` arrays), NOT the stale meta list of eight — the generator must not quote the eight into the durable `completed.yaml` summary, and the evaluator treats a summary that repeats the stale eight as a finding. The honest `current_count: 0` / every-deviation-`budget_counted: false` claim is unchanged.
- **Low (a) — Co-Authored-By divergence.** This task's documentation step leaves the `{orchestrator will substitute}` placeholder per `documentation/standard.md`; the sibling `skt-review-full` documentation step uses the actual model name per `documentation/review.md`. The divergence is template-correct, so no behavioural change — a clarifying parenthetical was added so it reads as intentional.
- **Low (b) — config path shorthand.** The `config/commands.json` mentions in the generator's frozen-file list and the evaluator's scope-containment list were made explicit as `.context/praxis/config/commands.json`.
