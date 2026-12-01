# Task Creation Result — fr-final

## Task overview

fr-final is the spec-completion admin task for the frontend-framework spec — the last task of the last
phase (999), dependent on fr-review-full's APPROVE. It performs the mechanical bookkeeping that closes
the spec: append a completion entry to `completed.yaml` (in-place path, five-key shape), remove the
frontend-framework entry from `active.yaml` (leaving `specs: []`, since frontend is the only active
spec), and append a `## Closure Disposition` section to `spec.md` transcribed from the full-spec
review's Appendix E. Its passing sets `next_task: null` and marks the frontend-framework spec
complete.

## Template catalogue patterns referenced

Base pipeline: `standard-pipeline.yaml` (generator → evaluator → documentation). The structural
precedent is the marketing sibling's `mf-final` (the most recent from-scratch-sibling spec-completion
task), which itself widened `bcf-final`'s scope to write a `## Closure Disposition` because its AVL did
not fully close — frontend has the same shape (five AVL rows deferred by design), so the mf-final
pattern maps directly.

- `generator/prompt.md` **adapts** `templates/generator/general.md` as a tightly-scoped mechanical
  admin task with no design latitude — three ordered edits with inline instructions for each, the
  in-place-path convention, the `specs: []` result on active.yaml, and the Closure Disposition sourced
  from Appendix E. Model `sonnet`.
- `evaluator/prompt.md` **adapts** `templates/evaluator/prompt-markdown-only.md` (validations: [] —
  YAML/markdown index edits only): Phases S / P / Q, Phase Po skipped with the praxis-spec-tracking
  rationale, conditional phases skipped. Model `sonnet`.
- `documentation/prompt.md` **adapts** `templates/documentation/standard.md`: mark passed,
  current_phase stays 999, next_task → null, Step 3a records no AVL row moved, commit type `chore`,
  diagram evaluation skipped (the diagram flip was fr-review-full's action). Model `haiku`.

## Validations rationale

`validations: []`. The deliverable is three edits to markdown/YAML index files (`completed.yaml`,
`active.yaml`, `spec.md`) — there is no runtime code, no type-check / lint / test / build surface, and
no browser gate. The verification burden shifts entirely to the markdown-only evaluator's Structural /
Pattern-Parity / Qualitative phases: Phase S confirms the three edits landed and nothing outside scope
was touched (the AVL table untouched via `git diff`, the framework/playground/diagram trees
untouched); Phase P confirms the completion entry mirrors the recent full-shape sibling `completed.yaml`
entry (marketing-framework — the most recent from-scratch sibling-framework closure, carrying the
in-place path convention); Phase Q confirms the summary is grounded and the Closure Disposition
records the A1/A2/A4/A6/A7 deferral honestly.

## Prompt design choices

The generator prompt is optimised for a zero-latitude mechanical task: it names each edit, its exact
target, its verification grep, and — critically — grounds both the `completed.yaml` summary and the
`## Closure Disposition` in the full-spec review's Appendix E rather than letting the generator invent
the closure narrative. The load-bearing instruction is the honest AVL disposition: A3/A5 Confirmed,
A1/A2/A4/A6/A7 Pending by design, with the specific reason each cannot close without a real dogfood
descent and A6's port half explicitly deferred to the downstream theme-build praxis spec. Two frontend
specifics distinguish it from the mf-final precedent. First, active.yaml is left `specs: []` because
frontend-framework is the only active spec (marketing had the same situation, but the instruction is
made explicit here). Second, the prompt explicitly bars the generator from touching the architecture
diagram — the `prescriptive → implemented` flip is fr-review-full's closure action (already performed
by its documentation step), and a duplicate flip here would be an error. No static context files were
staged: `completed.yaml`, `active.yaml`, and `spec.md` are canonical project files read live at
runtime (per the general template's "static context declined for canonical project files" default),
which avoids stale snapshots if fr-review-full's review-fix touched spec.md just before this task runs.

## Concerns and risks

The chief risk is an **over-claimed or omitted AVL disposition** in the Closure Disposition — a
generator that transcribes Appendix E carelessly could flip A1/A2/A4/A6/A7 to Confirmed or drop the
deferral; guarded by the generator prompt's explicit disposition prose, the evaluator's Phase Q check
(a silent Confirmed claim or omitted deferral is a High finding), and the internal-coherence
cross-check between the two AVL narratives. The second risk is an **accidental AVL-table edit** — the
Closure Disposition must reference the rows, not edit them; guarded by the Phase S `git diff -- spec.md`
check that expects only appended lines. The third is a **wrong-shape `completed.yaml` entry** — the
generator must copy the five-key in-place shape of the marketing-framework reference (not one of the
older `archive/`-path entries); guarded by the explicit in-place-path instruction and the Phase S
in-place-path check plus the Phase P diff against the marketing-framework reference.
The task depends entirely on fr-review-full's APPROVE and its recorded Appendix E; if fr-review-full
returned REQUEST_CHANGES/BLOCK, fr-final does not run — the dependency in the task index enforces this.
