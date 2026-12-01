## Session 13 - 2026-05-08T20:30:00Z

### Task: e2e-5-2 - Integrate triage-summariser into run-e2e SKILL.md + scope-change-vs-regression heuristic prose
**Status**: passed
**Complexity**: 2hr

### What was done

Three targeted edits extended `.frameworks/praxis/routes/run-e2e/SKILL.md` to document the triage-summariser integration and the scope-change-vs-regression heuristic with concrete examples.

The new `## Process` section (lines 102–146) documents the five-step dispatch flow: assembling the invocation by reading dispatch arguments and the interaction matrix; dispatching Playwright as a child process with a working directory set to the project root; reading the exit code and handling both pass path (one-line header per project) and failure path (trace.zip location resolution, `summarise()` invocation from `tests/e2e/shared/triage-summariser`, seven-section report rendering); applying the scope-change-vs-regression heuristic when a task context is active; and running post-run verification per the Cleanup Contract section.

The new `### Worked Examples` sub-section (lines 179–248) appended three concrete, discriminating examples under the existing `## Scope-Change-vs-Regression Heuristic` section. Example A illustrates an intentional scope change from the `config-editor-fixes` Phase 4 task `cef-4-2` (the `childrenMultiple` → `multiple` storage key rename causing the `kitchen-sink-free` assertion to fail on the old key name). Example B illustrates a genuine regression from `config-editor-fixes` Phase 6 task `cef-6-1` (the `showWhen` round-trip assertion failing in a layout refactor where `showWhen` was not in scope and is handled by a file unchanged by the task). Example C illustrates a cannot-decide scenario from `premium-architecture-and-section-tools` Phase 9 task `pa-9-5` (the orphan-reconciliation hook mutating state in a way that plausibly affects section count, requiring escalation to a human with specific evidence and a diagnostic question).

One bullet in the `## What This Route Does NOT Do` section (line 318) was revised from the stale "Does not implement `triage-summariser.ts` or any TypeScript code — Phase 5 owns that." to "Does not modify `tests/e2e/shared/triage-summariser.ts` — that module is consumed as a leaf-level dependency by the Process section's failure path; it is not authored or extended by this route. Phase 5 (`e2e-5-1`) owns the implementation." This preserves the original intent (the route is not where the wrapper's logic lives) while reflecting Phase 5's landed state.

All five identifiers consumed from e2e-5-1's deliverable (`summarise` function, `TriageReport` interface, `tests/e2e/shared/triage-summariser` module path, `tests/e2e/test-results/` trace directory, and seven section keys) are cited verbatim in the new sections. Cross-source schema parity was verified against both e2e-5-1's latest generator handoff and the live `tests/e2e/shared/triage-summariser.ts` file — no drift detected.

### Deviations from Plan

No deviations from the planned scope occurred. The existing SKILL.md's "Cleanup Contract" section uses the canonical path `tests/e2e/test-results/` (which is documented but different from Playwright's actual default outputDir). The new Process section maintains parity with this existing section by using the same path, and the evaluator confirmed this consistency. The pre-existing drift between documented and actual paths is noted in the generator's coordination section but is out of scope for this task.

### Validations

- Type-check: not applicable (markdown-only task)
- Lint: not applicable
- Test: not applicable
- Build: not applicable
- Browser: not applicable

The evaluator performed structural verification (section list, diff scope, pattern parity, heading levels, code block consistency) and a two-pass acceptance audit (handoff substantiveness, independent verification of all five cross-source identifiers via `rg -F`). All checks passed. Qualitative review confirmed dispatch-flow clarity, heuristic-example discrimination with specific task IDs and assertion texts, and style adherence to praxis communication conventions.

### Lessons Applied

**acceptance-criteria** — The Process section, three heuristic examples, and one-bullet revision are enumerable contract elements. The generator's Acceptance Reasoning section enumerates each one against specific line numbers in the modified file. The three examples are grounded in actual spec and task identifiers from completed work (`config-editor-fixes` cef-4-2 / cef-6-1 and `premium-architecture-and-section-tools` pa-9-5) with specific assertion texts and reasoning chains — not generic boilerplate.

**handoff-runtime-read** — Before drafting any prose naming e2e-5-1's exports, the generator performed a disciplined runtime read: listing the e2e-5-1 handoffs directory, identifying the latest passing iteration, reading the acceptance reasoning for identifier locations, reading the live file to verify no drift. This prevented writing against stale predecessor-briefing expectations and confirmed cross-source parity before committing the new content.

### Next action

Both `e2e-5-1` and `e2e-5-2` are now `passed`, which means `e2e-5-review` (which depends on both) becomes unblocked and should be executed next.

---
