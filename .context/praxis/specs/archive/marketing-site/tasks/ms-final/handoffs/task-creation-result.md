# Task Creation Result — ms-final

## Task overview

ms-final (Phase 999, depends on `ms-review-full`) is the clerical closure task that retires the `marketing-site` spec once the full-spec review has passed. Its deliverable is two YAML edits. It removes the `marketing-site` entry from `.context/praxis/specs/active.yaml`, leaving `plugin-directory-submission` as the sole active spec, and appends a completed entry to `.context/praxis/specs/completed.yaml`. That entry carries the in-place path, `status: completed`, the run date, and a faithful summary. The spec folder stays in place. It is the last task in the spec: on pass, `next_task` becomes `null` and the spec is closed.

## Template catalogue patterns referenced

The base is `templates/base/standard-pipeline.yaml` (generator sonnet, evaluator sonnet, documentation haiku). The generator adapts `templates/generator/general.md` as a YAML-edit brief. The evaluator adapts `templates/evaluator/prompt-markdown-only.md`, with Phase 1 dropped, S/P/Q first-class, and Po skipped with rationale. The documentation step adapts `templates/documentation/standard.md` for last-task closeout. All three are modelled on `rest-security-hardening`'s rsh-final, the most recent spec completion and the one whose create-next-tasks review settled the in-place convention (its H1). They differ where marketing-site's situation differs.

## Validations rationale

`validations: []`. The deliverable is edits to two YAML index files, and none of the `commands.json` commands exercise them, so no type-check, lint, test, build, or browser check applies. The evaluator's S/P/Q phases, its diff-shape assertions, and a Python YAML parse are the verification surface.

## Prompt design choices

The differences from rsh-final are deliberate. `active.yaml` is not emptied: it holds `plugin-directory-submission`, which is active and itself consumes a marketing-site deferral through its inbound coordination note. The evaluator therefore asserts the `active.yaml` diff is a pure deletion, which proves the surviving entry is byte-intact more cheaply and reliably than a field comparison. The completion date is read with `date +%F` at runtime rather than fixed at authoring, because ms-review-full's review-fix may push ms-final past today.

The summary is the durable historical record, and this spec's risk of misstatement is specific: it is deploy-ready, but its live dimensions are deliberately deferred. So the generator must frame live wiring, the wp.org dependency, and the launch article as deferrals. It must name `follow-up.md` only after checking that it exists, and report A5 exactly as `spec.md` reads after closure. The evaluator's Phase Q checks precisely those points, alongside the no-fabricated-figures spot-check. Both nested repos are fenced off explicitly, because a closure task working from the monorepo root has no reason to touch them and every reason not to.

The documentation step leaves the coordination-note register exactly as ms-review-full left it, with live copies in earlier sessions plus the A5 anchor and only new tokens in the closure session. It records only the verbatim sweep output. A second writer at closure would risk duplicating or flipping tokens that review owns. No static context files were added; every reference is a stable project file read live.

## Concerns and risks

The task is small and the risk is low. The main dependency is upstream: the summary's accuracy rests on ms-review-full having left `spec.md`, the register, and (if approved) `follow-up.md` in a settled state. The generator reads those at runtime rather than trusting this prompt's description of them, which covers the case where closure decided differently from what authoring anticipated.

## Revisions at the create-next-tasks review gate

The human chose "fix all". L1: a dirty nested repo is now escalated, not iterated, because the generator is forbidden to touch it and cannot fix it, and the completion-date check allows ±1 day against the generator's reported date. L2: the in-place convention claim is anchored to "the last six entries" and "from `frontend-flow-restructure` onward". "Every spec since 2026-08" was false, because `jobs` (2026-08-17) carries an `archive/` path. L3: both generator and evaluator now index the 1,700-line `completed.yaml` with `rg -n '^- name:'` and Read by offset, as rsh-final's evaluator reflection recommended. L7: the documentation step pastes the note sweep verbatim instead of an `rg -c` count, noting that prose mentions also match. L8: the evaluator's Phase Q checks the impressum launch-gating mention when closure registered it.

## Revisions at the second create-next-tasks review gate

The documentation prompt now describes the closure register model accurately (M3): live copies stay in earlier sessions plus the A5 anchor, and the closure session holds only new tokens. The evaluator's completed-entry check, garbled by the first revision's ±1-day insertion, is now a five-item list (L7). The manifest and this handoff's design-choices wording was corrected to match (L6).
