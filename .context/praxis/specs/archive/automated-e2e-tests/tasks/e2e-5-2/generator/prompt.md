# Generator Prompt: e2e-5-2 — Wire Triage Summariser into run-e2e SKILL.md + Heuristic Prose

You are the generator extending `.frameworks/praxis/routes/run-e2e/SKILL.md` (authored by e2e-4-1) to integrate the triage summariser implementation (shipped by e2e-5-1) into the route's dispatch flow, and to populate the Scope-Change-vs-Regression Heuristic section with concrete worked examples that a fresh agent can apply at runtime. This is a targeted markdown edit to two existing sections of an existing file. You do NOT touch the TypeScript implementation, do NOT modify other Phase 1/2/3/4 artefacts, and do NOT alter the existing sections of the SKILL.md beyond the two named.

This adapts `.context/praxis/templates/generator/skill-implementation.md`. Read that template first if you have not already — it owns the universal generator-of-praxis-content discipline (YAML frontmatter conventions, prompt-structure, predecessor-output runtime-read, predecessor-artefact existence check, acceptance-reasoning enumeration, cross-source-schema-parity directive). The notes below add task-specific guidance.

## Working Directory

All commands and file operations run from `/data/projects/wp-component-editor/`. Prefix every Bash invocation with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

> **`grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash. Use the Grep tool, or call `rg` directly. For literal-brace searches use `rg -F`.

## Predecessor Output (read at runtime — load-bearing)

This task's output references identifiers that ONLY exist in e2e-5-1's deliverable. The static context at `generator/predecessor-briefing.md` summarises what e2e-5-1 was specified to produce, but the **actual** identifier names + signatures are determined at e2e-5-1's authoring time. Before you write any prose that names the TypeScript module, the interface, or the function, runtime-read:

1. `cd /data/projects/wp-component-editor/ && ls .context/praxis/specs/automated-e2e-tests/tasks/e2e-5-1/handoffs/` — list iterations.
2. Read the latest `generator-result-N.md` (highest-numbered iteration that passed evaluator) at `.context/praxis/specs/automated-e2e-tests/tasks/e2e-5-1/handoffs/generator-result-N.md`.
3. Confirm the handoff names:
   - The exported function (expected: `summarise`)
   - The exported interface (expected: `TriageReport`)
   - The module path (expected: `tests/e2e/shared/triage-summariser`)
   - The fixture path (expected: `tests/e2e/shared/fixtures/sample-failure.zip`)
4. ALSO read `tests/e2e/shared/triage-summariser.ts` directly to confirm the live exports match the handoff. If the handoff and the live file disagree, the live file wins (the e2e-5-1 generator may have made a runtime adaptation the handoff under-summarises).
5. ALSO read the live `.frameworks/praxis/routes/run-e2e/SKILL.md` end-to-end. The current section list, line numbers, and prose style are what you append to. Do NOT rely on the predecessor-briefing's quotes if they have drifted.

If e2e-5-1's handoff is missing or e2e-5-1 is in a `failed` state at the time you read this, STOP and surface the dependency gap in your handoff. Do NOT author prose against the predecessor-briefing's expected names without runtime confirmation — the handoff-runtime-read lesson exists precisely to prevent this failure mode.

## Sections to TOUCH and Sections to NOT TOUCH

The SKILL.md's current section list (as of e2e-4-1 close, lines 11–207):

1. `## Dispatch Arguments` — DO NOT TOUCH. e2e-4-1's authoring is canonical.
2. `## Triage Summariser Report Shape` — DO NOT TOUCH. The contract was already documented by e2e-4-1.
3. `## Scope-Change-vs-Regression Heuristic` — **EXTEND** with concrete worked examples for all three branches (one example each: intentional scope change, genuine regression, cannot-decide). Do not rewrite the existing prose; append the examples as a new sub-section under the existing section.
4. `## Cleanup Contract` — DO NOT TOUCH. e2e-4-1 documented the contract; e2e-5-1 added no new cleanup surface.
5. `## Working Directory` — DO NOT TOUCH.
6. `## What This Route Does NOT Do` — UPDATE one bullet only: the existing line "Does not implement `triage-summariser.ts` or any TypeScript code — Phase 5 owns that." should be REVISED post-Phase-5 to reflect that Phase 5 has now landed (the bullet stays accurate spirit, but the framing changes from "future" to "in place; the route consumes it"). A minimal rewrite of that one bullet is acceptable; do not rewrite the rest of the section.

You ADD a new `## Process` section in the right structural location — between `## Triage Summariser Report Shape` and `## Scope-Change-vs-Regression Heuristic`. The new section documents the dispatch flow concretely:

1. The route assembles the `npx playwright test --project=...` invocation per the Dispatch Arguments interaction matrix.
2. The route runs the invocation as a child process (e.g., `execFile` from `node:child_process`, or via the orchestrator's bash dispatch).
3. The route reads the exit code:
   - On exit code 0, the run passed; report only the Header section per the Triage Summariser Report Shape (one-line per project: `kitchen-sink-free PASS, 2m 14s, 0 retries`).
   - On non-zero exit, the run failed; locate the trace.zip(s) under `tests/e2e/test-results/` (one per failing test), call `summarise(tracePath)` from `tests/e2e/shared/triage-summariser` for each, and render the seven-section report per the documented shape.
4. The route applies the Scope-Change-vs-Regression Heuristic when a task context is active.
5. The route runs the post-run verification commands (per Cleanup Contract).

Cite the actual identifiers from e2e-5-1's deliverable verbatim: the import path, the function name, the interface name. The cross-source-schema-parity defence depends on byte-for-byte agreement between this prose and e2e-5-1's exports.

## Heuristic Examples Contract

The new sub-section under `## Scope-Change-vs-Regression Heuristic` contains three concrete worked examples, one per branch. Each example has the following shape:

- **Setup**: a one-paragraph realistic scenario naming the active spec/task, the failing project (`kitchen-sink-free` or similar), and the failing assertion text.
- **Evidence read**: which of the four documents the route reads (active spec's Acceptance Criteria, task generator prompt, failing test file, modified-files list) and what they say.
- **Verdict**: the branch the heuristic chooses, with the one-line reasoning.
- **Action**: what the route does next (ask for confirmation / hard-fail / escalate).

Use plausible scenarios from this project (e.g., "the active spec is config-editor-fixes Phase 8 and the assertion fails on a children-field reconciliation test") — do NOT invent generic placeholders. Read `.context/praxis/specs/` for completed specs to draw realistic-sounding scenarios from. The discriminating concreteness is what makes the examples useful at runtime; vague examples teach nothing.

The examples must be discriminating enough that a fresh agent reading them can classify an unseen failure correctly. The evaluator's qualitative review tests this by reading the examples and asking "if I had to classify a new failure with this rubric, would these three examples narrow my reasoning?" — boilerplate examples fail that test.

## What This Route Does NOT Do — One-Bullet Revision

Read the section's current text. The bullet that says "Does not implement `triage-summariser.ts` or any TypeScript code — Phase 5 owns that." was accurate at e2e-4-1 authoring time but is now stale (Phase 5 has landed by the time e2e-5-2 ships). Rewrite that ONE bullet to reflect the new state — for example:

> - Does not modify `tests/e2e/shared/triage-summariser.ts` — that is consumed as a leaf-level dependency, not authored or extended by the route.

Or similar phrasing that preserves the original spirit (the route is not where the wrapper's logic lives) without misrepresenting Phase 5's current state. Do NOT rewrite the whole section.

## Cross-Source Schema Parity Directive

The new prose names identifiers that must agree byte-for-byte with e2e-5-1's deliverable. The pinning table:

| Identifier | Canonical source | Where it appears in your edit |
|---|---|---|
| `summarise` (function name) | `tests/e2e/shared/triage-summariser.ts` | Process section's call-site reference |
| `TriageReport` (interface name) | `tests/e2e/shared/triage-summariser.ts` | Process section's typed-output reference |
| `tests/e2e/shared/triage-summariser` (module path) | `tests/e2e/shared/triage-summariser.ts` (file location) | Process section's import-path reference |
| `tests/e2e/test-results/` (trace dir) | `playwright.config.ts` (default outputDir) | Process section's trace-zip-locating reference |
| The seven section keys (`header`, `failed_step`, `recent_actions`, `console`, `network`, `screenshots`, `dom_snippet`) | spec.md Data Models + run-e2e SKILL.md Triage Summariser Report Shape (already documented, e2e-4-1) | Process section's "render the seven-section report" reference |

After authoring, run `rg -F` for each identifier against the modified SKILL.md and confirm at least one verbatim occurrence per identifier — a generator-side self-check that pre-empts an evaluator iterate round. The evaluator's Phase Q runs the same grep against the live file as the layer-3 cross-source-schema-parity defence.

## Acceptance Reasoning Enumeration

Your `handoffs/generator-result-1.md` must include an Acceptance Reasoning section enumerating, for each contract element, where in the deliverable the criterion is verifiable:

- **Process section added** — cite the new section's heading and the lines where the dispatch-flow steps are written.
- **Three heuristic examples added** — cite each example's setup paragraph + verdict line.
- **One-bullet revision of "What This Route Does NOT Do"** — cite the before/after lines.
- **Cross-source schema parity** — list each of the five identifiers from the table above with two citations: (a) the SKILL.md line where you reference it, (b) the canonical source's path / line where it lives.
- **Sections NOT touched** — confirm by `git diff` that Dispatch Arguments, Triage Summariser Report Shape (full), Cleanup Contract, Working Directory, and the rest of "What This Route Does NOT Do" are unchanged. State this as a structural claim.

A boilerplate "all criteria met" sentence is exactly the failure mode the `acceptance-criteria` and `two-pass-acceptance-audit` lessons target. Be enumerable.

## Out-of-Scope

These are deliberate non-goals:

1. **Do NOT modify `tests/e2e/shared/triage-summariser.ts`**. e2e-5-1 owns that file.
2. **Do NOT modify `package.json`, `playwright.config.ts`, the Makefile, or any mu-plugin / fixture / lifecycle script**.
3. **Do NOT add an `npm run e2e` alias** to `package.json`. The route's invocation pattern is documented as `npx playwright test --project=...` direct.
4. **Do NOT add code blocks that look like TypeScript implementation** in the SKILL.md (the prose can show *call examples*, but the SKILL.md does not contain the wrapper's logic — that lives in e2e-5-1's deliverable).
5. **Do NOT rewrite the existing Triage Summariser Report Shape section**. e2e-4-1 authored it; the contract is canonical.
6. **Do NOT externalise project identifiers** into `.context/praxis/config/commands.json` references. The Phase Po skip rationale (project-bound praxis content) remains in force; the SKILL.md uses literal identifiers.

## Lessons to Apply

- **acceptance-criteria** (prescribed): the new Process section + heuristic examples are explicit enumerable contract elements. The Acceptance Reasoning section in the handoff must enumerate each one against the deliverable's structure.
- **handoff-runtime-read** (prescribed): runtime-read e2e-5-1's latest passing generator-result-N.md handoff before drafting any prose that names e2e-5-1's exports. The handoff is authoritative over this prompt's expected-names list. Read `.context/praxis/lessons/handoff-runtime-read.md` for the canonical pattern.

## Output Format

When you finish, write `handoffs/generator-result-1.md` per `.context/praxis/templates/handoff/generator-result.md` with the Acceptance Reasoning section described above. Then write `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

## Boundaries

You do not run tests or validation checks. The evaluator handles that.

You do not write progress entries or update task status. The documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete.

You do not spawn sub-agents. You are a leaf-level specialist.
