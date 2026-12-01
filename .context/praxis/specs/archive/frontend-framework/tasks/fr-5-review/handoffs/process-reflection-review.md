agent_step: review
predecessor_reads:
  - task_id: "fr-5-1"
    handoff: "handoffs/generator-result-1.md, handoffs/evaluator-result-1.md, generator/validation-evidence.md, progress/session-012.md"
    notes: "Read the full fr-5-1 handoff set + the deliverable SKILL + both parity templates + spec.md AVL/Data Models as the review's Context Loading corpus. Re-ran every appendix command independently rather than trusting the evaluator's recorded greps."
tool_friction:
  - pattern: "task-creation-result.md at a non-standard path"
    detail: "The task prompt's Context Loading list named `tasks/fr-5-1/task-creation-result.md`, but the file actually lives at `tasks/fr-5-1/handoffs/task-creation-result.md`. The first Read failed with 'File does not exist'; an `ls` of the task folder resolved it (the handoff sits under handoffs/, not the task root). Cost one extra directory-listing round-trip. Same shape likely recurs for any reviewer following the base-template Context Loading Procedure verbatim (which names `tasks/{task-id}/handoffs/task-creation-result.md` — correct) vs the review prompt's shorthand."
    count: 1
  - pattern: "lessons/index.yaml not at the spec-local path"
    detail: "The base template's Context Loading step 7 says read `lessons/index.yaml`; there is no spec-local lessons dir under `.context/praxis/specs/frontend-framework/`. The canonical index is the praxis-global `.context/praxis/lessons/index.yaml`. A `find`/`fd` for '*lessons*index.yaml' resolved it. Not a blocker, but the template's relative path is ambiguous for specs that use the shared global lessons corpus."
    count: 1
  - pattern: "initial git-status snapshot stale vs live state"
    detail: "The session-start gitStatus snapshot showed fr-5-1 files as untracked (`?? tasks/fr-5-1/`), but `git status` at review time was clean — the fr-5-1 work had been committed (76034168) between snapshot capture and review dispatch. Confirmed via `git log --oneline` + `git ls-files`. Worth a quick live `git status`/`git log` before trusting the pre-baked snapshot for the Changes Overview."
    count: 1
clean_runs:
  - "All appendix greps (gate count, three portability sweeps, fixture-cleanup ls) ran first-try with the -i/-F/-in conventions; no grep-vs-rp alias friction (used rg directly throughout)."
  - "Eight verbatim quote-source rg -Fc checks against the four live sibling sources (voice.yaml, both marketing sessions, foundation.md) all returned >=1 first-try, reproducing the evaluator's and generator's recorded results independently."
  - "The two-template schema-parity comparison (priority-guide.md + page-scaffold.md read in one parallel batch vs Element 4 already in context) resolved cleanly into an 11-row parity table with zero drift."
  - "git diff of spec.md against the phase-start commit confirmed exactly the A1/A2 rows changed, making the audit-and-confirm AVL disposition a direct read rather than a re-derivation."
suggestions:
  - "The review prompt's Context Loading shorthand should name the handoffs/ subpath for task-creation-result.md (or the base template's already-correct `tasks/{task-id}/handoffs/task-creation-result.md` form should be quoted verbatim in adapting prompts) to avoid the one-extra-ls round-trip."
  - "For specs using the praxis-global lessons corpus, the base template's `lessons/index.yaml` reference could note the fallback to `.context/praxis/lessons/index.yaml` when no spec-local lessons/ dir exists."
