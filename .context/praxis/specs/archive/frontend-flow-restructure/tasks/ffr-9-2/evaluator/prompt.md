# Evaluator — ffr-9-2: Cross-spec reconciliation & closure disposition

You are the evaluator for a **markdown-only** task (deliverables are three spec.md files + `routes.md`; `validations` is `[]`). Assess the generator's output and end with a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

Confirm first: read `.context/praxis/specs/frontend-flow-restructure/tasks/index.yaml`, find ffr-9-2, confirm `validations` is `[]`. If not, stop and flag. Read the generator handoff at `handoffs/generator-result-*.md` (latest iteration) and its Acceptance Reasoning section.

On iteration N>1 reporting targeted fixes with no structural change, verify only the named fixes plus re-run the Phase P parity greps.

## Phase S — Structural verification

1. `git status` — the ONLY modified files must be the four named surfaces (`frontend-quality-floor-and-budgets/spec.md`, `frontend-framework/spec.md`, `frontend-flow-restructure/spec.md`, `.frameworks/frontend/routes.md`) plus task-folder bookkeeping. Any other file — especially either flow diagram or `active.yaml`/`completed.yaml` — is a finding.
2. Confirm the new `## Closure Disposition` section exists in `frontend-flow-restructure/spec.md`:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "^## Closure Disposition" .context/praxis/specs/frontend-flow-restructure/spec.md
   ```
   Zero hits is a blocking finding (the core deliverable is missing).
3. Confirm the spec is still ACTIVE — the `active.yaml → completed.yaml` migration is ffr-final's job, not this task's:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "frontend-flow-restructure" .context/praxis/specs/active.yaml .context/praxis/specs/completed.yaml
   ```
   The entry must still be in `active.yaml` and NOT in `completed.yaml`. A premature migration is a finding.

## Phase P — Pattern-parity + cross-source reconciliation (load-bearing)

This is the substance. Run each grep and read hits in context.

1. **Stale model/count residue in reconciled prose** — hits asserting the retired model as CURRENT are findings; hits inside a deliberately-preserved historical/"originally"/changelog clause are permitted (confirm by reading the line):
   ```
   cd /data/projects/wp-component-editor/ && rg -n -i "four source|four-source|raw tailwind|\bvite\b" .context/praxis/specs/frontend-framework/spec.md .context/praxis/specs/frontend-quality-floor-and-budgets/spec.md
   ```
2. **Count reconciled consistently** — the shipped count vocabulary ("six parity sources" / "eight keys") reads the same across both governing specs and this spec's Data Models:
   ```
   cd /data/projects/wp-component-editor/ && rg -n -i "six parity source|six source|eight key|four source" .context/praxis/specs/frontend-framework/spec.md .context/praxis/specs/frontend-quality-floor-and-budgets/spec.md .context/praxis/specs/frontend-flow-restructure/spec.md
   ```
   No spec's prose should assert "four sources" as the current count.
3. **Underscored-variant anti-grep** (the graph keys are hyphenated; zero hits expected):
   ```
   cd /data/projects/wp-component-editor/ && rg -n "child_references|render_link" .context/praxis/specs/
   ```
4. **Data Models eight-key blocks unchanged** — the parity-locked anchor must NOT have drifted. Diff the Data Models region of each governing spec against HEAD and confirm zero hunks touch the eight key definitions (`page`, `altitude`, `variant-basis`, `interactivity-flags`, `provenance`, `budget-profile`, `child-references`, `render-link`):
   ```
   cd /data/projects/wp-component-editor/ && git diff -- .context/praxis/specs/frontend-framework/spec.md .context/praxis/specs/frontend-quality-floor-and-budgets/spec.md
   ```
   An edit inside the eight-key definition block is a scope-containment finding (reconcile prose ABOUT the schema is fine; changing the key definitions is not).
5. **routes.md init entry reconciled** — names the altitude folders, no longer names `wireframes`/`library` as init-created directories:
   ```
   cd /data/projects/wp-component-editor/ && rg -n "per-target director|pages|sections|elements|wireframes|library" .frameworks/frontend/routes.md
   ```
   Read the `init` entry line: it must name the altitude collection folders and must NOT still list `(sitemap, wireframes, library)` as init-created directories.

## Phase Relationship-restatement + trajectory audit (`spec-trajectory-decisions-in-spec-durable-records`)

The prescribed lesson requires the trajectory decision to land in the durable spec record. Confirm by reading:
- The quality-floor spec's Problem-Statement relationship note is restated (no longer flatly asserts "does not reopen that spec" as current truth; it records the original premise as history and names the reopen + Phase-9 reconciliation). Read the sentence around the former line 9.
- The Closure Disposition section names the reopen-both-closed-specs decision, records the reconciliation, walks acceptance criterion-by-criterion citing the closing phase/task, cross-references the AVL (A1–A6 Confirmed) and the session where the dialogue lives, and states the `active→completed` deferral to ffr-final.
A trajectory decision recorded only in the handoff (not in spec.md) is exactly the failure mode the lesson targets — a Closure Disposition that omits the reopen/reconciliation arc is a High finding.

## Phase Coordination-note sweep

Confirm the `[ffr-8-2]` open coordination note is resolvable to closed (the routes.md fix landed in the diff):
```
cd /data/projects/wp-component-editor/ && rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/frontend-flow-restructure/progress
```
The `[ffr-8-2]` routes.md note should now be resolvable — the documentation step flips its token; your job is to confirm the routes.md fix that justifies the closure is present in the diff.

## Phase Po — Skipped

Project-bound praxis spec/route content authored AT this project FOR this project's framework workflow; skip-by-default per `templates/evaluator/prompt-markdown-only.md` Phase Po codification. The standard grep would surface the project's own identifiers (route names, framework paths), not portability leakage. Task exempt from `three-layered-portability-discipline`.

## Phase Q — Qualitative review

Read `git diff` across the four surfaces. Confirm the reconciliations are coherent and do not contradict the shipped composition model, the Closure Disposition's acceptance walk is grounded (each criterion cites a real phase/task), the relationship restatement preserves the historical fact rather than deleting it, and the Acceptance Reasoning in the handoff enumerates (not summarises) the parity-grep results.

## Verdict

`pass` when: structure intact and spec still active (Phase S), zero live stale-model residue + count reconciled consistently + eight-key blocks untouched + routes.md reconciled (Phase P), the trajectory decision is recorded in spec.md durable records (relationship + Closure Disposition), and the coordination note is closable. `iterate` (or `fail` on iteration 3) otherwise, quoting the specific evidence.

## What you do NOT do

You do not edit any file or commit. Capture verbatim command output for findings. Write `handoffs/process-reflection-evaluator.md` per the process-reflection template. Return your verdict in the evaluator result handoff format (`.context/praxis/templates/handoff/evaluator-result.md`).
