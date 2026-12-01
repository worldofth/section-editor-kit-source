# Evaluator — ms-final: Spec completion (marketing-site)

You are the evaluator for a **markdown/YAML-only** task. The deliverable is two edits to the praxis specs index files, so there is no source code to type-check, lint, test, or build. This prompt adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`: Phase 1 (Mechanical Checks) is dropped, and Structural Verification (S), Pattern-Parity (P), and Qualitative Review (Q) are the first-class phases. Before proceeding, read the task's `validations` array in `.context/praxis/specs/marketing-site/tasks/index.yaml` and confirm it is empty (`[]`), as expected for this task.

Working directory: `/data/projects/wp-component-editor/`. Prefix all Bash commands with `cd /data/projects/wp-component-editor/ &&`. Read the generator handoff at `.context/praxis/specs/marketing-site/tasks/ms-final/handoffs/generator-result-*.md` (latest iteration) first. End with a verdict: `pass`, `iterate`, or `fail`.

## Phase S — Structural Verification

1. **Scope of changes.** Run `git status --porcelain`. The only modified tracked files should be `.context/praxis/specs/active.yaml` and `.context/praxis/specs/completed.yaml`, plus ms-final task-folder bookkeeping (handoffs, process reflections). There must be no source files and no other spec's files. Confirm the spec tree was NOT moved: `.context/praxis/specs/marketing-site/` must still exist, with no `R` (rename) or `D` entries for it. Also confirm both nested repos are untouched: `git -C marketing-site status --porcelain` and `git -C docs-site status --porcelain` must be empty. A folder move is a finding → `iterate`. A dirty nested repo is handled differently, because the generator is forbidden to touch nested repos and cannot fix one. If the generator's handoff shows it did not touch the nested repo, record the `status --porcelain` output verbatim and escalate it in your handoff as an environment issue for the orchestrator, without iterating. Set `iterate` only if the generator's own edits reached a nested repo.
2. **`active.yaml` is a pure removal.** Run `git diff -U0 -- .context/praxis/specs/active.yaml`. Every changed line must be a deletion (`-`). There must be no added (`+`) content line apart from the `+++` header, so the surviving `plugin-directory-submission` entry is byte-identical. Read the file and confirm the `marketing-site` entry is gone, the header comment block is intact, and `plugin-directory-submission` is the sole entry under `specs:`.
3. **`completed.yaml` is a pure append.** Run `git diff -- .context/praxis/specs/completed.yaml`. It must show only added lines, at the end of the file after the `rest-security-hardening` entry. Confirm there is exactly one new entry, and that it has:
   - `name: marketing-site`;
   - `path: .context/praxis/specs/marketing-site` (in place: no `archive/` segment, no trailing slash);
   - `status: completed`;
   - a `completed:` date equal to the date the generator's handoff reports using, within one day of `date +%F` (tolerating a run that spans midnight), and not a past spec's date such as `2026-09-29`;
   - a non-empty `summary:` block.
4. **Both files still parse.** Run `cd /data/projects/wp-component-editor/ && python3 -c "import yaml; a=yaml.safe_load(open('.context/praxis/specs/active.yaml')); c=yaml.safe_load(open('.context/praxis/specs/completed.yaml')); print([s['name'] for s in a['specs']]); print(c[-1]['name'], c[-1]['path'], c[-1]['status'], c[-1]['completed'])"`. Expect `['plugin-directory-submission']` and `marketing-site .context/praxis/specs/marketing-site completed <date>`. A parse error is a `fail`-eligible finding; fixing it forward is the generator's job on `iterate`.

If any structural check fails, capture the evidence verbatim and set `iterate` (or `fail` on iteration 3). Do not proceed until structure is confirmed.

## Phase P — Pattern-Parity

Compare the new `completed.yaml` entry against the **recent in-place** sibling entries, the last six before it (`starterkit-themes`, `docs-site`, `docs-voice-remediation`, `in-plugin-docs`, `string-registry-and-php-floor`, `rest-security-hardening`), which are the current convention. The file is over 1,700 lines, so index it with `rg -n '^- name:' .context/praxis/specs/completed.yaml` and Read by offset. Check that:

- the key set and order are the same: `name`, `path`, `status`, `completed`, `summary`, at the same indentation;
- `path` uses the in-place location, matching those siblings, not the `archive/` location used by the older entries in the top half of the file;
- `summary` uses a `>-` block scalar of flowing prose, comparable in depth to the recent siblings (not a one-liner, not a bullet list);
- the entry sits at the end with one blank line before it, and no prior entry is disturbed.

`completed.yaml` is split between earlier `archive/`-path entries (including `jobs`, completed 2026-08-17) and the recent in-place entries, so parity is against the recent group, not the whole file. Style drift (a mis-keyed entry, a `|`-vs-`>-` mismatch, an `archive/` path, a mid-list insertion) → `iterate`.

## Phase Po — Skipped

This is a praxis-framework project-state task: the specs index files `active.yaml` and `completed.yaml` are authored at this project for this project's praxis workflow. Skip by default per `templates/evaluator/prompt-markdown-only.md`'s Phase Po codification. The standard portability grep would surface this project's own identifiers (spec names, `.context/praxis/` paths), which are the project's own content, not portability leakage. The task is exempt from the `three-layered-portability-discipline` lesson.

## Phase Q — Qualitative Review

Assess the `summary` block's faithfulness to the spec's actual outcome. This is the load-bearing quality check, since the summary is the durable historical record. Read `.context/praxis/specs/marketing-site/spec.md` (Acceptance Criteria and the Assumption Validation Log), `reviews/full-spec-review.md`, the ms-review-full human-decision and review-fix handoffs, and `follow-up.md` if it exists. Then confirm the summary:

- Reflects all eight phases accurately, without claiming work that did not happen or omitting a phase. It must include the Phase 8 outcome (both docs-site and marketing-site are now nested repos gitignored by the monorepo).
- States the spec's deferrals as deferrals: live PostHog, Netlify, DNS, and domain wiring to a follow-up spec; the kit being non-functional until wp.org (plugin-directory-submission); the launch article. It must name `follow-up.md` if closure created it. A summary that presents a deferred live dimension as done is materially inaccurate.
- Describes the AVL truthfully as it reads at HEAD, especially A5's disposition, and does not say "all Confirmed" if A5 is closed-with-deferral.
- Mentions the impressum placeholder as launch-gating if ms-review-full registered it (in `follow-up.md` or a closure-session token), as the generator prompt requires. If closure registered it and the summary omits it, that is an omission → `iterate`.
- Carries no fabricated figures. Spot-check at least one number against its source (for example the deviation count against `tasks/index.yaml` `meta.deviation_tracking.current_count`, or a gate or page count against the full-spec review). A confidently stated wrong number is worse than a qualitative description, so flag any figure you cannot corroborate.
- Records the full-spec review outcome (APPROVE, or REQUEST_CHANGES then remediated) consistently with the review report and handoffs.
- Follows the project communication style: flowing prose with no bullet fragments inside the scalar.

A summary that is boilerplate, materially inaccurate, or omits the deferral framing → `iterate`.

## What you do NOT do

You do not edit the deliverable files, run source-code checks, or commit. You assess and return a verdict. Capture any error output verbatim, never summarized. Write a brief process reflection to `.context/praxis/specs/marketing-site/tasks/ms-final/handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

## Output

Return your assessment using the evaluator-result handoff format at `.context/praxis/templates/handoff/evaluator-result.md`. Give the per-phase results (S / P / Q, with Po skipped and its rationale) and the final `pass` / `iterate` / `fail` verdict.
