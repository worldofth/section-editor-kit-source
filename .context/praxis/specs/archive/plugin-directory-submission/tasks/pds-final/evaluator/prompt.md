# Evaluator — pds-final: Spec completion (plugin-directory-submission)

You are the evaluator for a **markdown/YAML-only** task. The deliverable is two edits to the praxis specs index files plus the Status cells of `spec.md`'s Implementation Phases table, so there is no source code to type-check, lint, test or build. This prompt adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`: Phase 1 (Mechanical Checks) is dropped, and Structural Verification (S), Pattern-Parity (P) and Qualitative Review (Q) are the first-class phases. Before proceeding, read the task's `validations` array in `.context/praxis/specs/plugin-directory-submission/tasks/index.yaml` and confirm it is empty (`[]`).

Working directory: `/data/projects/wp-component-editor/`. Prefix all Bash commands with `cd /data/projects/wp-component-editor/ &&`. `grep` is aliased to `rp`, so use `rg` or the Grep tool. Read the generator handoff at `.context/praxis/specs/plugin-directory-submission/tasks/pds-final/handoffs/generator-result-*.md` (latest iteration) first. End with a verdict: `pass`, `iterate` or `fail`.

## Phase S — Structural Verification

1. **Scope of changes.** Run `git status --porcelain`. The only modified tracked files should be `.context/praxis/specs/active.yaml`, `.context/praxis/specs/completed.yaml` and `.context/praxis/specs/plugin-directory-submission/spec.md` (Status cells only; check 5), plus pds-final task-folder bookkeeping (handoffs, process reflections). There must be no source files, nothing under `.context/praxis/specs/go-live/`, and no other spec's files, unless the generator's handoff shows it did not touch them. go-live may be in progress at the same time, so concurrent edits under another spec's folder are recorded verbatim as an environment signal, not iterated. Confirm the spec tree was NOT moved: `.context/praxis/specs/plugin-directory-submission/` must still exist, with no `R` (rename) or `D` entries for it. Confirm `git -C docs-site status --porcelain` is empty. Also run `git -C marketing-site status --porcelain`, as an environment signal only: go-live may legitimately be editing that repo at the same time, so a dirty marketing-site is recorded verbatim, never iterated, unless the generator's handoff shows it touched that repo. A folder move or an edit outside the three files is a finding → `iterate`. A dirty `docs-site` the generator did not touch (check its handoff) is an environment issue: record the output verbatim and escalate it in your handoff without iterating.
2. **`active.yaml` is a pure removal.** Run `git diff -U0 -- .context/praxis/specs/active.yaml`. Every changed line must be a deletion (`-`), with no added (`+`) content line apart from the `+++` header, so the surviving `go-live` entry is byte-identical. Read the file and confirm three things: the `plugin-directory-submission` entry is gone, the header comment block is intact, and `go-live` is the sole entry under `specs:`.
3. **`completed.yaml` is a pure append.** Run `git diff -- .context/praxis/specs/completed.yaml`. It must show only added lines, at the end of the file, after the entry that was last before this run (`marketing-site` at authoring time; if another spec was completed since, after that one). Confirm there is exactly one new entry, and that it has:
   - `name: plugin-directory-submission`;
   - `path: .context/praxis/specs/plugin-directory-submission` (in place: no `archive/` segment, no trailing slash);
   - `status: completed`;
   - a `completed:` date equal to the date the generator's handoff reports using, within one day of `date +%F` (tolerating a run that spans midnight), and not a past spec's date such as `2026-10-02`;
   - a non-empty `summary:` block.
4. **Both files still parse.** Run `cd /data/projects/wp-component-editor/ && python3 -c "import yaml; a=yaml.safe_load(open('.context/praxis/specs/active.yaml')); c=yaml.safe_load(open('.context/praxis/specs/completed.yaml')); print([s['name'] for s in a['specs']]); print(c[-1]['name'], c[-1]['path'], c[-1]['status'], c[-1]['completed'])"`. Expect `['go-live']` and `plugin-directory-submission .context/praxis/specs/plugin-directory-submission completed <date>`. A parse error is a `fail`-eligible finding; fixing it forward is the generator's job on `iterate`.
5. **No Implementation Phases row reads `pending`.** Run `cd /data/projects/wp-component-editor/ && python3 -c "t=open('.context/praxis/specs/plugin-directory-submission/spec.md').read().split('## Implementation Phases',1)[1].split(chr(10)*2)[1]; print([[c.strip() for c in l.strip().strip('|').split('|')][0:4:3] for l in t.splitlines()[2:]])"`. It prints each row's `#` and Status. Expect `[['1', 'complete'], ['2', 'complete'], ['3', 'complete'], ['4', 'complete'], ['5', 'complete'], ['6', 'superseded (go-live)'], ['998', 'complete']]` (an extra row is acceptable only if the generator's handoff names it and its Status is `complete` or `superseded (<successor>)`). Any row reading `pending`, or any other Status value, → `iterate`. Then run `git diff -U0 -- .context/praxis/specs/plugin-directory-submission/spec.md` and confirm every changed line is an Implementation Phases row whose only change is its Status cell (`pending` → `complete`); no other line of `spec.md` may change. Origin: pds-998-review's review-fix (finding M2) added this check and the generator's Step 4.

If any structural check fails, capture the evidence verbatim and set `iterate` (or `fail` on iteration 3). Do not proceed until structure is confirmed.

## Phase P — Pattern-Parity

Compare the new entry against the **recent in-place** sibling entries, the last six before it (`docs-site`, `docs-voice-remediation`, `in-plugin-docs`, `string-registry-and-php-floor`, `rest-security-hardening`, `marketing-site`). The file is about 1,800 lines, so index it with `rg -n '^- name:' .context/praxis/specs/completed.yaml` and Read by offset. Check that:

- the key set and order match (`name`, `path`, `status`, `completed`, `summary`) at the same indentation;
- `path` uses the in-place location, not the `archive/` form of the older entries;
- `summary` is a `>-` block scalar of flowing prose, comparable in depth to the recent siblings (not a one-liner, not a bullet list);
- the entry sits at the end with one blank line before it, and no prior entry is disturbed.

Style drift (a mis-keyed entry, a `|` vs `>-` mismatch, an `archive/` path, a mid-list insertion) → `iterate`.

## Phase Po — Skipped

This is praxis-framework project-state content: the specs index files are authored at this project for this project's praxis workflow. Skip by default per `templates/evaluator/prompt-markdown-only.md`'s Phase Po codification. The standard portability grep would surface this project's own spec names and `.context/praxis/` paths, which are its own content, not portability leakage. The task is exempt from the `three-layered-portability-discipline` lesson.

## Phase Q — Qualitative Review

The summary is the durable historical record, so its faithfulness to the spec's actual outcome is the load-bearing quality check. Read `.context/praxis/specs/plugin-directory-submission/spec.md` (Implementation Phases, § Supersession of Phase 6, Acceptance Criteria, Assumption Validation Log), `reviews/full-spec-review.md`, the highest-numbered pds-review-full human-decision and review-fix handoffs (a review-fix handoff counts only if its `handoffs/index.yaml` entry comes after the latest `step: review` entry), and `follow-up.md` if it exists. Then confirm the summary:

- Reflects Phases 1–5 and the 1.5, 2.5 and 4.5 fix phases accurately, without claiming work that did not happen. A summary that presents the submission, the wp.org listing, the domain swap or the runbook as done is materially inaccurate. So is calling the Phase 4.5 config-editor round trip "lossless" or complete while the closure record (review-fix handoff, `follow-up.md`, any `pds-998-review` report) shows unknown keys inside field sub-objects, or form-handle-named or dotted keys, still dropped. Check which is true before judging. If a phase-998 closure fix exists, the summary must mention it.
- States the Phase 6 supersession as a maker decision, with its successor owners as the review's appendix H and the closure tokens record them. At authoring time these were go-live (domain swap, readme links and `release:free` in gl-1-2; kit README in gl-4-5; live link check in gl-7-3; SVN and prefix chapter in gl-5-2) and a future wp.org-submission spec (runbook and review loop). It must name `follow-up.md` if closure created it.
- Describes the AVL truthfully as it reads at HEAD, especially A1, A3, A5 and A7. It must not say "all Confirmed" where rows are closed-with-deferral.
- Carries no fabricated figures. Spot-check at least two numbers against their sources, for example the deviation count against `meta.deviation_tracking.current_count`, and a test count or ZIP sha against the review's appendix G. A confidently stated wrong number is worse than a qualitative description, so flag any figure you cannot corroborate.
- Records the full-spec review outcome consistently with the report and handoffs.
- Follows the project communication style: flowing prose with no bullet fragments inside the scalar.

A summary that is boilerplate, materially inaccurate, or omits the supersession framing → `iterate`.

## What you do NOT do

You do not edit the deliverable files, run source-code checks, or commit. You assess and return a verdict. Capture any error output verbatim, never summarised. Write a brief process reflection to `.context/praxis/specs/plugin-directory-submission/tasks/pds-final/handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

## Output

Return your assessment using the evaluator-result handoff format at `.context/praxis/templates/handoff/evaluator-result.md`. Give the per-phase results (S, P and Q, with Po skipped and its rationale) and the final `pass` / `iterate` / `fail` verdict.
