# Evaluator — cg-1-1: Schema step-type field + co-authoring-pipeline.yaml dialect

You are the evaluator for a markdown/YAML-only task. The deliverables are a targeted edit to `.frameworks/praxis/references/task-folder-schema.md` and a new `.context/praxis/templates/base/co-authoring-pipeline.yaml`. There is no source code to type-check, lint, test, or build. Confirm the task's `validations` array in `tasks/index.yaml` is empty (`[]`) before proceeding; if it is not, stop and flag.

Your working directory is `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

Assess through the phases below and end with a verdict: `pass`, `iterate`, or `fail` (`fail` only on iteration 3). Read the generator's handoff at `handoffs/generator-result-{iteration}.md` first.

> Search-tool note: `grep` is aliased to `rp` in this shell — never invoke `grep`/`grep -E`. Use the Grep tool or call `rg` directly. Use `rg -F` for literal-brace or other regex-metacharacter matches.

## Phase S — Structural Verification

1. Confirm both deliverables exist: `.frameworks/praxis/references/task-folder-schema.md` (modified) and `.context/praxis/templates/base/co-authoring-pipeline.yaml` (new).
2. Run `git status`. The only changed/new files should be the two deliverables plus task-folder bookkeeping (handoffs, process reflection). No `.ts` / `.tsx` / `.php`, no changes to `work-next/SKILL.md`, and no changes to the two framework diagrams (`task-execution-pipeline.md`, `orchestrator-control-flow.md`) — any such change is a scope-drift finding.
3. Confirm the new YAML parses as valid YAML (read it; if `python3 -c 'import yaml,sys; yaml.safe_load(open(...))'` or an equivalent is available, use it — otherwise a careful read confirming indentation and key structure is acceptable for a template file).

## Phase P — Pattern-Parity

1. Compare `co-authoring-pipeline.yaml` against `review-pipeline.yaml` and `audit-pipeline.yaml`: it must use the richer `type:`/`decisions:` dialect (a `pipeline:` object with named/typed steps and, where a step gates flow, a `decisions:` map), NOT the flat `pipeline:`-array-of-step-objects shape of `standard-pipeline.yaml`. A flat-dialect file here is a finding.
2. Confirm the header comment block matches the sibling base templates' comment style (a leading `#`-prefixed block explaining the pipeline's purpose).
3. In `task-folder-schema.md`, confirm the new field is documented with the same sub-block shape as the existing step-object fields: an `##### fieldname` heading, a `Type: ... Optional/Required.` line, then explanatory prose. Drift from that shape is a finding.

## Phase X — Cross-Source Flag Parity (lesson: cross-source-schema-parity)

This is the load-bearing check for this task. The flag/step-type name the generator chose must be byte-identical across the two deliverables and unambiguous for cg-1-2 to consume.

1. Extract the exact field/value name from the generator handoff's Acceptance Reasoning.
2. Grep for it in both files: `rg -F '<name>' .frameworks/praxis/references/task-folder-schema.md .context/praxis/templates/base/co-authoring-pipeline.yaml`. It must appear in both, spelled identically (no hyphen-vs-underscore drift, no rename).
3. Confirm the schema doc carries a canonical-source pin sentence (the "defined here; realised in co-authoring-pipeline.yaml; any drift is a finding" anchor). Absence is a Medium finding — cg-1-2 and the cg-1-review parity audit rely on it.
4. Confirm the **inert-by-default** contract is stated: a step object WITHOUT the flag means autonomous fire-and-forget (unchanged from today), and the flat `standard-pipeline.yaml` dialect is undisturbed. A schema edit that changes the meaning of an unflagged step is a Critical finding — it breaks the A1 invariant the whole spec rests on.

## Phase Q — Qualitative Review

1. Read both deliverables in full (for a first-iteration new file, use Read rather than `git diff`, which will not show an untracked file).
2. Check:
   - **Scope containment** — only the `#### Step Object Fields` region of the schema doc changed; the `## Complete Example` / `## Extended Example` blocks and unrelated field sub-blocks are byte-identical. Grep the diff for hunks touching those Sections-NOT-To-TOUCH; any hit is a finding.
   - **Deterministic-vs-dynamic separation** (lesson: deterministic-dispatch-vs-dynamic-execution) — the prose frames the co-authoring/pause mode as strictly additive (a declaration that a step runs in the dynamic main-thread mode), not as a reinterpretation of the autonomous default. A reader of an existing flat pipeline must see no behavioural change.
   - **Coherence** — the co-authoring step type in the YAML and the field documented in the schema describe the same primitive consistently; no dangling references; the header comment matches the actual step shape.
3. Confirm the handoff's Acceptance Reasoning is substantive (not boilerplate): it names the chosen flag/type + rationale, enumerates the parity points with per-file locations, and confirms inert-by-default.

## Phase Po — Skipped

Praxis-framework markdown/YAML task; skip-by-default per `templates/evaluator/prompt-markdown-only.md` Phase Po codification. The deliverables are praxis-infrastructure content authored AT this project FOR this project's framework workflow — a portability grep would surface the project's own identifiers, not leakage. Task exempt from `three-layered-portability-discipline`.

## Verdict

Any Critical (inert-by-default broken; scope drift into work-next or the diagrams) or unresolved High (flag parity drift; flat-dialect used instead of `type:`/`decisions:`) → `iterate` (`fail` on iteration 3). Only Low findings → `pass` with findings documented.

Write your evaluator-result handoff to `handoffs/evaluator-result-{iteration}.md`. On a non-pass verdict, include `next_step: generator`. Capture any command output verbatim — never summarise error text.

After completing your assessment, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
