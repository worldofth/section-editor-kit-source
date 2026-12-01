# Predecessor Briefing: e2e-5-2

This file summarises the upstream context you must align with. The **handoff-runtime-read discipline** is load-bearing for this task — the briefing's quotes are layer-2 of the cross-source-schema-parity defence (giving you canonical text to draft against), but the **live files always win** if they have drifted from the briefing.

You MUST runtime-read both:

1. `.context/praxis/specs/automated-e2e-tests/tasks/e2e-5-1/handoffs/generator-result-N.md` — the latest passing iteration of e2e-5-1's generator handoff.
2. `tests/e2e/shared/triage-summariser.ts` — the live module e2e-5-1 produced.
3. `.frameworks/praxis/routes/run-e2e/SKILL.md` — the live route prose you will edit.

If the briefing's quotes disagree with any of those, the live file wins and the briefing has drifted (note in your handoff so it can be refreshed).

---

## Upstream task: e2e-5-1 (expected exports)

e2e-5-1 was specified to ship:

- `tests/e2e/shared/triage-summariser.ts` exporting:
  - `interface TriageReport` (the seven-section JSON shape)
  - `async function summarise(tracePath: string): Promise<TriageReport>` (the wrapper)
- `tests/e2e/shared/triage-summariser.test.ts` (Vitest test against the committed fixture; not referenced in your prose but exists)
- `tests/e2e/shared/fixtures/sample-failure.zip` (the deterministic failing-trace fixture; referenced indirectly if your Process section names "feed a real-failing trace through the wrapper to confirm shape" as a verification step)

Confirm the actual names and module path against the live file BEFORE drafting any reference. e2e-5-1's generator may have made small adaptations to the contract (rare, but possible — the prompt explicitly allows the generator to adapt INSIDE `summarise()` to bridge pwtrace's actual JSON output to the contract's keys; the interface and function names are pinned by the prompt's contract section). If the names did drift, the live file wins.

---

## Upstream task: e2e-4-1 (canonical SKILL.md sections)

e2e-4-1 authored `.frameworks/praxis/routes/run-e2e/SKILL.md` with five main sections plus auxiliary sections. The current section list (as of e2e-4-1 close):

1. `## Dispatch Arguments` (lines 12–73) — suite/env arguments, interaction matrix, CLI examples, prerequisites
2. `## Triage Summariser Report Shape` (lines 76–98) — the seven-section contract
3. `## Scope-Change-vs-Regression Heuristic` (lines 102–131) — three branches; reading-the-heuristic-rubric block; no-escalation-file note
4. `## Cleanup Contract` (lines 135–190) — globalTeardown, post-run verification, crash-cleanup branch
5. `## Working Directory` (lines 194–196)
6. `## What This Route Does NOT Do` (lines 200–207)

The H2 list above is what you append to. Your edits:

- ADD a new `## Process` section between sections 2 and 3.
- EXTEND section 3 with three concrete worked examples (a new sub-section under the existing prose).
- REVISE one bullet in section 6 ("Does not implement `triage-summariser.ts`...") to reflect Phase 5's landed state.
- DO NOT touch sections 1, 2, 4, 5, or the rest of section 6.

---

## Heuristic branches (verbatim from current SKILL.md, lines 106–123)

> **Intentional scope change** — the failing assertion is testing behaviour the active spec/task explicitly changed. Example: the spec says "rename the `sections` key to `section-config` in YAML output", and the failing assertion is `expect(yaml).toContain('sections:')`. The assertion is testing the old name; the spec states it should now be the new name. The test needs to be updated, not the implementation. Outcome: flag as `scope-change`, do NOT treat as a hard failure. Surface the failing spec/task text and the assertion text side-by-side; ask the human to confirm before proceeding.

> **Genuine regression** — the failing assertion tests behaviour unrelated to the active spec/task's stated scope. Example: the spec is "add live preview fragment update" and a kitchen-sink assertion fails on the section YAML save round-trip that the spec does not mention. Nothing in the task's description, acceptance criteria, or touched files explains why this assertion would now fail. Outcome: flag as `regression`, treat as a hard failure. Surface the triage report; do not proceed past this point without human instruction.

> **Cannot decide** — the heuristic finds evidence both ways: the task touched a shared utility that the failing assertion exercises, but the spec's acceptance criteria do not mention the assertion's subject. Neither branch is conclusive. Outcome: escalate. Print the failing assertion text, the relevant spec/task acceptance criteria, and the touched-files list. Ask the human: "This failure could be a scope change or a regression — I cannot tell from the available context. Here is the evidence. Please confirm which it is and whether to proceed."

The current text already gives ONE example per branch. Your task is to add a NEW sub-section of THREE concrete worked examples (one per branch), each more elaborated than the inline one — including the four-document evidence read, the verdict reasoning, and the action — using realistic scenarios drawn from this project's completed specs (read `.context/praxis/specs/` for completed specs to find plausible scope-change/regression/cannot-decide examples).

---

## Realistic scenario sources

For the worked examples, draw from completed specs visible in `.context/praxis/specs/`:

```
cd /data/projects/wp-component-editor/ && ls .context/praxis/specs/
```

Each completed spec's `spec.md` Acceptance Criteria gives realistic "active task" framing. Examples (illustrative — confirm by reading):

- **config-editor-fixes** specs: round-trip data-loss findings, children-field reconciliation, save-path corrections — rich source of scope-change vs regression scenarios.
- **premium-architecture-and-section-tools**: cross-plugin contract changes, capability stripping, hook-priority hierarchy — rich source for cannot-decide scenarios.
- **discovery-framework**: corpus-mirror authoring — rich source for cross-source-parity scenarios.

Pick one realistic scenario per branch. Cite the spec name + the active task framing in the worked example. Do NOT invent generic placeholder text — discriminating concreteness is the point.

---

## Project facts to embed in the Process section

When authoring the new `## Process` section, the following project facts are pinned:

- **Trace location**: `tests/e2e/test-results/` (default Playwright outputDir, gitignored per e2e-1-1)
- **Trace pattern**: each failing test gets its own subdirectory; the trace.zip lives at `tests/e2e/test-results/{project}-{spec}-{test-title}-{retry}/trace.zip` (or similar; confirm structure by inspecting `playwright.config.ts` and a sample run if needed).
- **Module import path**: `tests/e2e/shared/triage-summariser` (extension dropped because TS imports drop `.ts`; confirm against e2e-5-1's actual path).
- **CLI invocation**: always `npx playwright test --project=...`. NO `npm run e2e` alias exists.
- **Working directory**: the project root (`/data/projects/wp-component-editor/`); already documented in section 5.
- **Cleanup contract**: post-run verification commands already documented in section 4. Process section's flow points back at section 4 for cleanup, does NOT duplicate it.

---

## Cross-source parity table to embed in your handoff

Your Acceptance Reasoning section in `handoffs/generator-result-1.md` should include a table like:

| Identifier | Canonical source path / lines | Modified-SKILL.md line that references it |
|---|---|---|
| `summarise` | `tests/e2e/shared/triage-summariser.ts` (cite line) | Process section (cite line) |
| `TriageReport` | `tests/e2e/shared/triage-summariser.ts` (cite line) | Process section (cite line) |
| `tests/e2e/shared/triage-summariser` | (file location) | Process section (cite line) |
| `tests/e2e/test-results/` | `playwright.config.ts` (cite line) | Process section (cite line) |
| Seven section keys (collectively) | spec.md Data Models + SKILL.md lines 76–98 | Process section's "render the seven-section report" reference |

The evaluator's Phase Q runs `rg -F` for each identifier against the live SKILL.md as the layer-3 cross-source-schema-parity defence; the table makes the audit auditable.
