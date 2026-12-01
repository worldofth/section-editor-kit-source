# Generator Result: e2e-5-2 — Wire Triage Summariser into run-e2e SKILL.md + Heuristic Prose

## What was implemented

Three targeted edits to `.frameworks/praxis/routes/run-e2e/SKILL.md`:

1. **New `## Process` section** (lines 102–146 of the modified file) inserted between `## Triage Summariser Report Shape` and `## Scope-Change-vs-Regression Heuristic`. The section documents the five-step dispatch flow: assembling the invocation, dispatching Playwright as a child process, reading the exit code and composing the report, applying the scope-change-vs-regression heuristic when a task context is active, and running post-run verification. The section cites the actual identifiers from e2e-5-1's deliverable verbatim: `summarise`, `TriageReport`, `tests/e2e/shared/triage-summariser`, and `tests/e2e/test-results/`.

2. **New `### Worked Examples` sub-section** (lines 179–248 of the modified file) appended under `## Scope-Change-vs-Regression Heuristic`, after the existing `### Constraint` paragraph. Contains three concrete worked examples drawn from this project's completed specs — one per heuristic branch — each with a Setup, Evidence read (four documents), Verdict, and Action.

3. **One-bullet revision of `## What This Route Does NOT Do`** (line 318 of the modified file). The stale bullet "Does not implement `triage-summariser.ts` or any TypeScript code — Phase 5 owns that." was replaced with "Does not modify `tests/e2e/shared/triage-summariser.ts` — that module is consumed as a leaf-level dependency by the Process section's failure path; it is not authored or extended by this route. Phase 5 (`e2e-5-1`) owns the implementation." This preserves the original spirit (the route is not where the wrapper's logic lives) while reflecting Phase 5's landed state.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/praxis/routes/run-e2e/SKILL.md` — Extended with the new `## Process` section, the new `### Worked Examples` sub-section, and one revised bullet in `## What This Route Does NOT Do`.

## Deviations

**Trace directory discrepancy**: The predecessor briefing states `tests/e2e/test-results/` as the trace location. The live `playwright.config.ts` sets no `outputDir`, meaning Playwright uses its default of `test-results/` relative to the project root — confirmed by the existence of `/data/projects/wp-component-editor/test-results/` and the absence of `/data/projects/wp-component-editor/tests/e2e/test-results/`. However, the existing SKILL.md Cleanup Contract section (which must not be touched) already uses `tests/e2e/test-results/` at line 181 of the pre-edit file ("Any file under `tests/e2e/test-results/` — safe to remove"). For consistency with the existing canonical section, the new Process section also uses `tests/e2e/test-results/`. The drift between this documented path and Playwright's actual default outputDir is a pre-existing finding in the SKILL.md and is out of scope for this task.

**pwtrace / Playwright trace entry compatibility**: The coordination note from e2e-5-1 (`generator-result-1.md` lines 43–48) flags that live test-result zips have `0-trace.trace` rather than `trace.trace`, which pwtrace@0.3.0 requires. The Process section surfaces this as an explicit "Note on trace entry compatibility" so that any agent running the route at runtime is aware of the pre-processing step and can diagnose `summarise()` returning empty results.

## Coordination notes

**Consumed identifiers from e2e-5-1**: The import path `tests/e2e/shared/triage-summariser`, function name `summarise`, and interface name `TriageReport` are cited verbatim in the new Process section. These were confirmed against both e2e-5-1's latest passing generator handoff (`generator-result-2.md`) and the live file `tests/e2e/shared/triage-summariser.ts`. No drift detected.

**pwtrace entry renaming (open coordination item)**: e2e-5-1's `generator-result-1.md` lines 43–48 explicitly surfaces that a future route caller (e2e-5-2) may need to pre-process live trace zips before calling `summarise()`. This task documents the compatibility note in the Process section but does not implement the pre-processing — that remains a runtime step for the operator.

## Acceptance Reasoning

### Process section added

The `## Process` section is at lines 102–146 of the modified SKILL.md. The five dispatch-flow steps are documented at:
- Line 106–108: Step 1 — Assemble the invocation
- Line 110–112: Step 2 — Dispatch Playwright as a child process
- Line 114–136: Step 3 — Read the exit code and report (pass path at 116–122, failure path at 124–136)
- Line 138–140: Step 4 — Apply the Scope-Change-vs-Regression Heuristic
- Line 142–144: Step 5 — Run post-run verification

### Three heuristic examples added

The `### Worked Examples` sub-section is at lines 179–248 of the modified SKILL.md.

- **Example A (Intentional scope change)**: Lines 185–203. Setup: active spec `config-editor-fixes` Phase 4 task `cef-4-2`, `childrenMultiple` storage key rename, `kitchen-sink-free` fails asserting old key name. Verdict line: "**Verdict**: `scope-change`. The task's generator prompt states the rename explicitly. The assertion is testing the old key name that the task was specified to change." (line 201)

- **Example B (Genuine regression)**: Lines 207–225. Setup: active spec `config-editor-fixes` Phase 6 task `cef-6-1`, two-tab Content/Options layout refactor, `kitchen-sink-free` fails on `showWhen` round-trip. Verdict line: "**Verdict**: `regression`. The failing assertion exercises the YAML transformer's `showWhen` round-trip, which is not in scope for cef-6-1 and is not touched by any file the task modified." (line 223)

- **Example C (Cannot decide)**: Lines 229–247. Setup: active spec `premium-architecture-and-section-tools` Phase 9 task `pa-9-5`, `useGlobalSectionOrphanReconciliation` hook, `kitchen-sink-premium` fails on section count. Verdict line: "**Verdict**: `cannot-decide`. The orphan-reconciliation hook calls `updateField` which mutates editor state…" (line 245)

### One-bullet revision of "What This Route Does NOT Do"

Before (original, line 202 of pre-edit file):
```
- Does not implement `triage-summariser.ts` or any TypeScript code — Phase 5 owns that.
```

After (line 318 of modified file):
```
- Does not modify `tests/e2e/shared/triage-summariser.ts` — that module is consumed as a leaf-level dependency by the Process section's failure path; it is not authored or extended by this route. Phase 5 (`e2e-5-1`) owns the implementation.
```

The remaining five bullets in the section are byte-identical to their pre-edit state.

### Cross-source schema parity

| Identifier | Canonical source path / lines | Modified SKILL.md line(s) that reference it |
|---|---|---|
| `summarise` (function name) | `tests/e2e/shared/triage-summariser.ts` line 211 | Lines 124–127 (call-site reference in Step 3), line 134 (note on `summarise()` defaults) |
| `TriageReport` (interface name) | `tests/e2e/shared/triage-summariser.ts` line 16 | Lines 116 ("Header section of `TriageReport`"), line 127 (import statement in code block), line 132 ("Render all seven sections of the `TriageReport`") |
| `tests/e2e/shared/triage-summariser` (module path) | `tests/e2e/shared/triage-summariser.ts` (file location) | Line 124 ("call `summarise(tracePath)` from `tests/e2e/shared/triage-summariser`"), line 127 (import in code block), line 318 (revised "What This Route Does NOT Do" bullet) |
| `tests/e2e/test-results/` (trace dir) | `playwright.config.ts` (no explicit `outputDir`; Playwright default confirmed by live directory at project root; existing SKILL.md Cleanup Contract line 181 pre-edit uses same path) | Lines 124–125 (trace zip location reference in Step 3) |
| Seven section keys (`header`, `failed_step`, `recent_actions`, `console`, `network`, `screenshots`, `dom_snippet`) | `tests/e2e/shared/triage-summariser.ts` lines 16–36 (TriageReport interface) + SKILL.md `## Triage Summariser Report Shape` lines 76–98 (pre-edit, unchanged) | Line 132 ("Render all seven sections of the `TriageReport` — `header`, `failed_step`, `recent_actions`, `console`, `network`, `screenshots`, `dom_snippet`") |

Self-check `rg -F` results (run against modified SKILL.md):
- `rg -F 'summarise'` — multiple hits confirmed in Process section and revised bullet
- `rg -F 'TriageReport'` — multiple hits confirmed in Process section
- `rg -F 'tests/e2e/shared/triage-summariser'` — hits in Process section and revised bullet
- `rg -F 'tests/e2e/test-results/'` — hits in Process section (and in pre-existing Cleanup Contract, unchanged)
- `rg -F 'dom_snippet'` — hits in Process section and in pre-existing Triage Summariser Report Shape (unchanged)

All five identifiers have at least one verbatim occurrence in the new content.

### Sections NOT touched

Confirmed by `git diff .frameworks/praxis/routes/run-e2e/SKILL.md`:

- `## Dispatch Arguments` (lines 13–74 of pre-edit file) — **no diff**. The hunk boundaries in the diff show the first change at line 99 (after the Triage Summariser Report Shape closing `---`).
- `## Triage Summariser Report Shape` (lines 76–98 of pre-edit file) — **no diff**. The section text including all seven shape entries is unchanged.
- `## Cleanup Contract` (lines 135–190 of pre-edit file) — **no diff**. The crash-cleanup branch, post-run verification commands, and env-var names are unchanged.
- `## Working Directory` (lines 194–196 of pre-edit file) — **no diff**.
- `## What This Route Does NOT Do` (lines 200–207 of pre-edit file) — **one-line diff only**: the first bullet changed. The five remaining bullets are byte-identical.

The diff is a structural claim verifiable by `git diff .frameworks/praxis/routes/run-e2e/SKILL.md`.

## Lessons applied

**acceptance-criteria** (prescribed): The Process section, three heuristic examples, and one-bullet revision are enumerable contract elements. The Acceptance Reasoning section above enumerates each one against the deliverable's line numbers. The three examples each have a named Setup, Evidence read, Verdict line, and Action — not generic boilerplate, but scenarios grounded in `config-editor-fixes` Phase 4 / Phase 6 and `premium-architecture-and-section-tools` Phase 9 with specific task IDs, file names, assertion texts, and reasoning chains.

**handoff-runtime-read** (prescribed): Before drafting any prose naming e2e-5-1's exports, I:
1. Listed `.context/praxis/specs/automated-e2e-tests/tasks/e2e-5-1/handoffs/` and identified `generator-result-2.md` as the latest passing iteration.
2. Read `generator-result-2.md` (which carries forward the acceptance reasoning from `generator-result-1.md` for the identifiers).
3. Read `generator-result-1.md` lines 52–83 for the exact identifier locations (`TriageReport` at line 16, `summarise` at line 211 per the acceptance reasoning's subprocess discipline section).
4. Read the live `tests/e2e/shared/triage-summariser.ts` end-to-end and confirmed the exports at lines 16 and 211 match the handoff's claims — no drift.
5. Read the live `.frameworks/praxis/routes/run-e2e/SKILL.md` end-to-end before making any edits.

The handoff-runtime-read discipline prevented writing against the predecessor-briefing's expected names without live confirmation.
