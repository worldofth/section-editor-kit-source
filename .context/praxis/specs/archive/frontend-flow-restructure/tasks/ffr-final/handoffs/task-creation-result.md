# Task Creation Result — ffr-final

## Task overview

`ffr-final` (phase 999) is the terminal task of the `frontend-flow-restructure` spec: it migrates the spec's index entry from the active-specs index to the completed-specs index, closing the spec after the `ffr-review-full` full-spec review passes. It is a trivial two-file YAML edit — remove the `frontend-flow-restructure` entry from `.context/praxis/specs/active.yaml` (leaving `specs: []`) and append a completed entry to `.context/praxis/specs/completed.yaml`. The `active → completed` migration was deliberately deferred to this task by `ffr-9-2` (which wrote the Closure Disposition into spec.md but left the spec active).

It is a standard task using the standard pipeline: `generator → evaluator → documentation`.

## Template catalogue patterns referenced

- `generator/prompt.md` **adapts** `templates/generator/general.md`, following its "config-file / canonical-file edit" guidance: the prompt inlines the literal `old_string` / `new_string` shapes for both edits so the generator applies them surgically, and directs a live read of both index files first (general.md's "static context declined for canonical project files" pattern — a frozen snapshot would go stale). A drafted completed-entry (name/path/status/completed/summary in the sibling `>-` folded style) is supplied so the migration is deterministic, with narrow latitude to refine wording for accuracy.
- `evaluator/prompt.md` **adapts** `templates/evaluator/prompt-markdown-only.md` (the deliverable is YAML data-index edits, `validations: []`). Always-on Phases S/P/Q run; Phase S verifies the active entry is gone (`specs: []`) and the completed entry is present, well-formed, and points at a path that resolves; Phase P checks sibling-entry shape parity; Phase Q sanity-reads the summary against spec.md. Phase Po is skipped (praxis-framework project-state content) with the codified rationale. Phase R is N/A (no `reality_test`); Phases C/E/A are not prescribed.
- `documentation/prompt.md` **adapts** `templates/documentation/standard.md` (no deviation — mechanical migration). It sets `ffr-final` passed, leaves `current_phase` at 999, sets `next_task: null` (spec complete), and treats the Assumption Validation Log audit as an explicit no-op (all six rows already Confirmed; this task carries no assumption evidence, so spec.md is not edited).

## Validations rationale

`validations: []` — the deliverable is two YAML data-index edits with no automated runtime gate (no type-check/lint/test/build surface; these are praxis state files, not source). Confirmed against `.context/praxis/config/commands.json`: none of its commands apply to editing the specs index. The evaluator's Phase S/P/Q substance is the verification burden.

## Prompt design choices

The prompts are optimised for a deterministic, minimal, single-purpose migration. The generator prompt inlines both literal edit shapes and a ready-to-use completed-entry so there is no discovery or authoring latitude to drift on; the evaluator prompt turns the Option-1 scoping into an explicit check (the completed `path` must be the live location, NOT `archive/`, and `git status` must show no spec-folder rename); the documentation prompt makes the AVL audit an explicit no-op and pins `next_task: null` as the spec-completion signal. No static context files were staged — both index files are canonical short YAML files read live at runtime.

## The Option-1 scoping decision (human-confirmed at task creation)

Every entry in `completed.yaml` points at `.context/praxis/specs/archive/<name>`, i.e. the convention is that completed specs' folders are physically `git mv`'d into `archive/`. This task deliberately does NOT do that folder move. Reason: `ffr-final` runs a generator → evaluator → documentation pipeline, and the documentation step writes the terminal progress session and the `tasks/index.yaml` closure update AFTER the generator runs. If the generator moved the whole spec folder into `archive/` mid-pipeline, the evaluator and documentation steps would have to operate against the moved path — a fragile mid-pipeline path shift. To keep the pipeline clean, the human confirmed Option 1: `ffr-final` performs the entry migration only, with the completed-entry `path` pointing at the current live location; the physical `git mv` to `archive/` (and the matching `path` update in `completed.yaml`) is left as a separate trivial housekeeping step after the pipeline closes. A live (non-archive) `path` at closure is consistent with several recent sibling entries in `completed.yaml`; the physical move is deferred specifically to avoid a mid-pipeline path shift, surfaced here so the deferral is auditable rather than read as an oversight.

## Concerns and risks

- **Path-convention discrepancy is intentional but visible.** Until the follow-up `git mv` runs, `frontend-flow-restructure`'s `completed.yaml` `path` sits at its live location rather than under `archive/` — consistent with several recent siblings, but not with the older archived majority. Both the manifest and this handoff record why; a reader diffing completed.yaml against convention will find the rationale here.
- **Thin validation coverage.** The deliverable has no automated gate; correctness rests entirely on the evaluator's Phase S/P/Q reading. The risk is low (two mechanical edits) and the Phase S checks (YAML validity, entry presence/absence, path resolves, git-status containment) are deterministic.
- **AVL no-op must not be over-driven.** The documentation step must NOT edit spec.md — all six AVL rows are already terminal. The prompt states this explicitly to avoid a spurious "Confirmed at ffr-final" edit that would misattribute closure evidence to a bookkeeping task.
