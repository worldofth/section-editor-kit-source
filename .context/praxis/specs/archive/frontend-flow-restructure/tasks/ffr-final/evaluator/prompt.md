# Evaluator — ffr-final: Spec Completion

You are the evaluator for `ffr-final`, whose deliverable is two YAML data-index edits (removing the `frontend-flow-restructure` entry from the active-specs index and appending it to the completed-specs index). This adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md` — read that template for the phase methodology. There is no source code and no automated runtime gate; the task's `validations` array is `[]`. Assess the generator's output through the always-on phases and end with a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Task folder: `.context/praxis/specs/frontend-flow-restructure/tasks/ffr-final/`. Read the generator's handoff at `handoffs/generator-result-*.md` first. Prefix Bash commands with `cd /data/projects/wp-component-editor/ &&`. `grep` is aliased to `rp` — use the Grep tool or `rg` directly.

Confirm the `validations` array in `tasks/index.yaml` for `ffr-final` is empty before proceeding. Run Phases S, P, and Q. Phase Po is skipped (rationale below). Phase R is N/A (no `reality_test`). Phases C, E, A are not prescribed (empty `lessons` array, no enumerable completeness contract).

## Phase S — Structural Verification

1. **active.yaml entry removed.** Read `.context/praxis/specs/active.yaml`. Confirm the `frontend-flow-restructure` entry is gone and the list is now an explicit empty list: `rg -n 'frontend-flow-restructure' .context/praxis/specs/active.yaml` returns zero hits, and the file contains `specs: []` (not a dangling `specs:` key with no value, and not a removed `specs:` key). Confirm the file's leading comment block is intact. Confirm the file is still valid YAML (it should parse as a mapping with a `specs` key whose value is an empty sequence).
2. **completed.yaml entry present and well-formed.** Read `.context/praxis/specs/completed.yaml`. Confirm exactly one new top-level list entry named `frontend-flow-restructure` was appended, carrying the required keys: `name`, `path`, `status: completed`, `completed` (a date — expect `2026-08-19`), and a `summary`. Confirm it is valid YAML and its indentation/shape matches the sibling entries (two-space list indent, `>-` folded summary). `rg -n '^- name: frontend-flow-restructure' .context/praxis/specs/completed.yaml` returns exactly one hit.
3. **path resolves.** Confirm the completed entry's `path` value points at a directory that actually exists: `ls -d .context/praxis/specs/frontend-flow-restructure`. Per this task's Option-1 scoping the path is the live location, NOT `archive/frontend-flow-restructure` — a path under `archive/` at this stage would be wrong (the physical move is a deferred housekeeping step), so a path of `.context/praxis/specs/frontend-flow-restructure` is correct and expected here.
4. **git status containment.** Run `git status`. The only modified files should be the two index files (`active.yaml`, `completed.yaml`) plus this task's bookkeeping artefacts (handoffs, process reflections) — the documentation step will add the progress session and `tasks/index.yaml` update afterward. No source files, no spec.md, no diagrams, no route files, and no folder move (`git status` must not show a rename of the spec folder into `archive/`) should appear. An unexpected spec-folder rename is a finding — this task must NOT archive the folder.

If any structural check fails, capture the evidence and set verdict to `iterate` (or `fail` on iteration 3). Do not proceed until structure is confirmed.

## Phase P — Pattern-Parity

The completed entry must mirror the shape of its sibling completed-spec entries. Compare the new `frontend-flow-restructure` entry against 2–3 recent siblings (e.g. the `jobs`, `sek-brand-application`, `audit-remediation` entries): same key set and key order (`name`, `path`, `status`, `completed`, `summary`), same list indentation, same `>-` folded-summary style, and a summary length comparable to the substantive multi-paragraph siblings (not a one-line stub — this was a nine-phase spec, so a paragraph-scale summary is the parity target). Flag any structural drift (a missing `status: completed`, a `>` vs `>-` mismatch, wrong indent) as a finding.

## Phase Po — Skipped

Praxis-framework project-state content authored AT this project FOR this project's praxis workflow (`.context/praxis/specs/*.yaml` index files). Skip-by-default per `templates/evaluator/prompt-markdown-only.md` Phase Po codification. The standard portability grep would surface this project's own spec paths and identifiers, which are the project's own state, not portability leakage. Task exempt from the `three-layered-portability-discipline` lesson.

## Phase Q — Qualitative Review

Run `git diff .context/praxis/specs/active.yaml .context/praxis/specs/completed.yaml` (for a newly-appended block in an untracked-region sense, `git diff` shows the completed.yaml addition and the active.yaml removal). Read the diff and confirm:

- The active.yaml removal is clean — no orphaned fragment of the old entry (a dangling `summary:` continuation line, a stray `path:` line) survived.
- The completed.yaml summary is accurate against the shipped work: it should describe the three-stage pipeline, the Astro migration, the altitude folder dimension, the graph pin schema (child-references + render-link) held byte-symmetric across six sources, the reopen of both governing specs, and Blade-out-of-scope. Spot-check 2–3 concrete claims against spec.md's Closure Disposition (e.g. "all six AVL rows A1–A6 Confirmed", "eight-key canonical set", "layout retired"). A summary that materially misstates the spec's scope or over-claims (e.g. asserts the folder was archived, or claims a criterion Met that spec.md does not) is a finding.
- No accidental edit outside the two index files.

## Verdict

Set `pass` when all of Phase S, P, and Q are clean. Set `iterate` (or `fail` on iteration 3) on any structural, parity, or qualitative finding, capturing the specific evidence. Record your findings and the verdict in the evaluator-result handoff format (`.context/praxis/templates/handoff/evaluator-result.md`), quoting any error evidence verbatim. Write a brief process reflection to `handoffs/process-reflection-evaluator.md` per the process-reflection template.

You do NOT edit the deliverable, do NOT run git staging/commit commands, and do NOT perform or reverse the migration — you only assess it.
