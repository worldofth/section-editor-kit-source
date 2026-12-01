# Evaluator — rsh-final: Spec completion (rest-security-hardening)

You are the evaluator for a **markdown/YAML-only** task. The deliverable is two edits to the praxis specs index files — no source code to type-check, lint, test, or build. This prompt adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`: Phase 1 (Mechanical Checks) is dropped, and Structural Verification (S), Pattern-Parity (P), and Qualitative Review (Q) are the first-class phases. Read the task's `validations` array in `tasks/index.yaml` and confirm it is empty (`[]`) before proceeding — it is expected empty for this task.

Working directory: `/data/projects/wp-component-editor/`. Prefix all Bash commands with `cd /data/projects/wp-component-editor/ &&`. Read the generator handoff at `handoffs/generator-result-*.md` (latest iteration) first. End with a verdict: `pass`, `iterate`, or `fail`.

## Phase S — Structural Verification

1. `git status` — the only modified files should be `.context/praxis/specs/active.yaml` and `.context/praxis/specs/completed.yaml`, plus task-folder bookkeeping (handoffs, process reflections). No source files (`.php`, `.ts`, `.tsx`), no other spec's files. Confirm the spec tree was NOT moved: the `.context/praxis/specs/rest-security-hardening/` directory must still exist and there must be no `R` (rename) entry for it in `git status` — the current convention leaves completed specs in place, so a folder move here is a finding → `iterate`.
2. Read `.context/praxis/specs/active.yaml`. Confirm the `rest-security-hardening` entry is gone and the `specs:` list is now empty (`specs: []`), with the header comment block intact.
3. Read `.context/praxis/specs/completed.yaml`. Confirm exactly one new entry named `rest-security-hardening` was appended, with `path: .context/praxis/specs/rest-security-hardening` (the in-place path, no `archive/` segment, no trailing slash), `status: completed`, `completed: 2026-09-29`, and a non-empty `summary:` block.
4. Parse both files as YAML to confirm neither edit broke the document (e.g. `cd /data/projects/wp-component-editor/ && python3 -c "import yaml,sys; yaml.safe_load(open('.context/praxis/specs/active.yaml')); yaml.safe_load(open('.context/praxis/specs/completed.yaml')); print('OK')"`). A parse error is a `fail`-eligible finding — fix-forward is the generator's job on `iterate`.

If any structural check fails, capture the evidence and set `iterate` (or `fail` on iteration 3). Do not proceed until structure is confirmed.

## Phase P — Pattern-Parity

Compare the new `completed.yaml` entry against the **recent** sibling entries — the specs completed since 2026-08 (`starterkit-themes`, `docs-site`, `docs-voice-remediation`, `in-plugin-docs`, `string-registry-and-php-floor`), which are the current convention:

- Same key set and order: `name`, `path`, `status`, `completed`, `summary`.
- `path` uses the **in-place** location (`.context/praxis/specs/rest-security-hardening`), matching those recent siblings — NOT the `archive/` location used by the older entries in the top half of the file.
- `summary` uses a `>-` block scalar of flowing prose, comparable in depth to recent siblings (not a one-liner, not a bullet list).
- The entry sits at the end of the list and does not disturb any prior entry (diff should show a pure append plus the active.yaml removal).

Note that `completed.yaml` is split between older `archive/`-path entries and the recent in-place entries; parity is against the recent in-place group, not the whole file. Style drift here (a mis-keyed entry, a `|`-vs-`>-` scalar mismatch, an `archive/` path, an entry inserted mid-list) → `iterate`.

## Phase Po — Skipped

Praxis-framework project-state task (the specs index files `active.yaml` / `completed.yaml` are authored AT this project FOR this project's praxis workflow); skip-by-default per `templates/evaluator/prompt-markdown-only.md` Phase Po codification. The standard portability grep would surface this project's own identifiers (spec names, `.context/praxis/` paths), which are the project's own content, not portability leakage. Task exempt from the `three-layered-portability-discipline` lesson.

## Phase Q — Qualitative Review

Assess the `summary` block's faithfulness to the spec's actual outcome — this is the load-bearing quality check, since the summary is the durable historical record. Read `.context/praxis/specs/rest-security-hardening/spec.md` (Acceptance Criteria + Assumption Validation Log) and `reviews/full-spec-review.md`, then confirm the summary:

- Accurately reflects the six-phase arc and the five CVE categories (does not claim work that did not happen, does not omit a phase).
- States the out-of-scope decisions correctly (SQL injection — surface clean; rate-limiting — replaced by input-bounding).
- Reflects the A5 constraint (zero React/TS changes) and the AVL terminal state truthfully.
- Carries no fabricated figures — any deviation/test counts trace to the actual artefacts (spot-check one number against `tasks/index.yaml` `meta.deviation_tracking` or the full-spec review). A confidently-stated wrong number is worse than a qualitative description; flag any figure you cannot corroborate.
- Records the full-spec review outcome (APPROVE, or REQUEST_CHANGES-then-remediated) consistently with the review report.

A summary that is boilerplate, materially inaccurate, or omits the out-of-scope framing → `iterate`.

## What you do NOT do

You do not edit the deliverable files, run source-code checks, or commit. You assess and return a verdict. Capture any error output verbatim (never summarized). Write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

## Output

Return your assessment using the evaluator-result handoff format at `.context/praxis/templates/handoff/evaluator-result.md`, with the per-phase results (S / P / Q, Po skipped-with-rationale) and the final `pass` / `iterate` / `fail` verdict.
