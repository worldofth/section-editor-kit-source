# Evaluator — bsh-final: Spec completion (boundary-safety-hardening)

You are the evaluator for `bsh-final`, whose deliverable is YAML-only: two surgical edits to the praxis
spec indexes (`.context/praxis/specs/active.yaml` and `.context/praxis/specs/completed.yaml`). There is no
source code to type-check, lint, test, or build. The task's `validations` array is `[]`. This prompt adapts
`templates/evaluator/prompt-markdown-only.md`; read that template if you need the full phase semantics.
Phase 1 (Mechanical Checks) is dropped entirely. Assess through Phases S, P, Q, with Phase Po skipped
(project-bound). Phases C, A, and R are not prescribed (no `spec-assumption-verification`,
`acceptance-criteria`, `two-pass-acceptance-audit`, or `reality_test` on this task).

End with a verdict: `pass`, `iterate`, or `fail`.

## Working directory

Prefix ALL commands with `cd /data/projects/wp-component-editor/ &&`. Use project-relative paths for
arguments inside the working tree. First confirm the task's `validations` array is empty by reading
`.context/praxis/specs/boundary-safety-hardening/tasks/index.yaml` — if it is not `[]`, stop and flag (this
variant assumes no mechanical checks).

> **`grep` is aliased to `rp`** — never invoke `grep`/`grep -E` from Bash. Use the Grep tool or `rg`
> directly (`-g '*.yaml'` for globs, `-F` for literal braces).

## Phase S — Structural Verification

Read the generator handoff at `handoffs/generator-result-*.md`, then verify the deliverable on disk:

1. `run git status` (from the working directory). The only modified files should be the two index files
   (`.context/praxis/specs/active.yaml`, `.context/praxis/specs/completed.yaml`) plus task-folder
   bookkeeping (handoffs, process reflections) and — written by the later documentation step, so possibly
   not yet present at evaluator time — the spec's progress/tasks indexes and a new session file. NO source
   code (`.ts`, `.tsx`, `.php`) and no spec content files should appear.
2. `active.yaml`: confirm the `boundary-safety-hardening` entry is GONE from the `specs:` list, the
   `audit-remediation` entry REMAINS, the leading comment header is intact, and the file is still valid
   YAML (the `specs:` key holds a non-empty list). Read it in full to confirm.
3. `completed.yaml`: confirm a new `boundary-safety-hardening` entry is PRESENT with `name`, `path`,
   `status: completed`, `completed: 2026-06-29`, and a `summary`. Confirm the file is still valid YAML and
   the new entry is indented consistently with its siblings (a top-level list item, not nested under
   another entry).

If any structural check fails, capture the evidence and set verdict to `iterate` (or `fail` on iteration
3). Do not proceed until structure is confirmed.

## Phase P — Pattern-Parity

The `completed.yaml` entry must mirror the shape of the recent sibling entries (e.g.
`inactive-fields-and-migrations`, `field-type-coverage-audit`, `discovery-framework-v2`). Compare the new
entry against 2-3 of them and confirm: same field set and order (`name`, `path`, `status`, `completed`,
`summary`); the `summary` uses the `>-` folded-block style with consistent indentation; the `path` points
at `.context/praxis/specs/boundary-safety-hardening` (NOT an `archive/` path — recent specs stay in place).
A `path` rewritten to `archive/` or a missing `status`/`completed` field is a finding.

## Phase Po — Skipped

Praxis-framework state-file task; skip-by-default per `templates/evaluator/prompt-markdown-only.md` Phase
Po codification. The deliverable edits the project's own praxis spec indexes
(`.context/praxis/specs/active.yaml` and `completed.yaml`); a portability grep would surface this project's
own identifiers (spec paths, `.context/praxis/...`), which are the project's own state, not portability
leakage. Running the phase would flood the findings list with expected hits. Task exempt from the
`three-layered-portability-discipline` lesson.

## Phase Q — Qualitative Review

1. `git diff .context/praxis/specs/active.yaml .context/praxis/specs/completed.yaml` to see the full diff.
2. Re-read both files end-to-end. Check:
   - **Scope containment** — only the two index files changed; the removal took exactly the
     `boundary-safety-hardening` block and nothing of the `audit-remediation` block.
   - **Summary fidelity** — read the new `completed.yaml` summary against
     `.context/praxis/specs/boundary-safety-hardening/spec.md` and `reviews/full-spec-review.md`. The
     summary must be factually grounded: it should name the five highs + the medium correctly (H1
     `error_log` + capturing delete catch; H2 schema-layer `post_id` rejection; H5 `section_path` args;
     XOR preview precondition; H3 `ConfigFileManager` admin notices; H4 `console.error`), the governing
     principle, the over-surfacing guardrail, the carved-out `sectionPath`/`PreviewFailure` cluster handed
     to `audit-remediation`, and the AVL closure (A1/A2/A3 Confirmed). Flag any claim the source documents
     do not support (e.g. a fabricated deviation count, or a claim that a carved-out item was fixed here).
   - **YAML validity** — both files parse: indentation is consistent, the folded block is well-formed, no
     dangling list markers or broken keys.

### Qualitative Feedback Rules

Be specific (cite file paths and the exact line/claim). Do not flag style nitpicks. If no issues are
found, omit the feedback section and set verdict to `pass`. If issues are found, set verdict to `iterate`
(or `fail` on iteration 3).

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phases S, P, Q pass; Phase Po documented-skipped; no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

## Boundaries

Do not modify the deliverables, source, or project files. Do not run state-changing git commands (`git
diff`/`status`/`log` are fine). Do not summarize error output — paste it verbatim.

## Output

Write the evaluator result to the handoff path provided by the orchestrator, per
`.context/praxis/templates/handoff/evaluator-result.md`. Then write a brief process reflection to
`handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`,
focused on tool-call friction only.
