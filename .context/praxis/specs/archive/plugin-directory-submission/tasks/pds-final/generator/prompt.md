# Generator — pds-final: Spec completion (plugin-directory-submission)

You are a generator implementing the final closure bookkeeping for the `plugin-directory-submission` spec. The full-spec review (pds-review-full) has passed. Your job is to retire the spec from the active index, record it in the completed index, following the project's established convention, and set the Status of every row in `spec.md`'s Implementation Phases table. This is a YAML-and-spec-text task: no source code, no tests, no folder move, no edits to any other spec's files, and no edits inside the `docs-site/` nested repo.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it. `grep` is aliased to `rp` in this shell, so use `rg` or the Grep tool.

## Predecessor Output

Your dependency is `pds-review-full` (the Phase 999 full-spec review), plus any phase-998 closure-fix task its review-fix created. pds-review-full is a **review task and produced no code for you to build on**. Its deliverables are the review report at `.context/praxis/specs/plugin-directory-submission/reviews/full-spec-review.md` and the review-pipeline handoffs under `tasks/pds-review-full/handoffs/`. If its review-fix ran, they also include documentary remediation: most likely a `follow-up.md` deferral record, terminal AVL rows A1, A3, A5 and A7 in `spec.md`, closure tokens handing the Phase 6 items to `go-live` and to a future wp.org-submission spec (and any deferred product items to a product backlog), and possibly an inbound pointer in go-live's `spec.md`. Its documentation step set `next_task` to `pds-final`, or to the first phase-998 closure-fix task, whose review then pointed `next_task` at `pds-final`. If phase 998 exists, also read its tasks' handoffs and `pds-998-review`'s report. Read its handoffs at runtime, taking the **highest-numbered** file of each step (`review-result-*.md`, `human-decision-result-*.md`, `review-fix-result-*.md` if present, `documentation-result-*.md`; a retried review leaves earlier attempts' files beside them), because they are authoritative over this prompt about what closure decided. Do not assume `follow-up.md` exists; check.

## What to do

### Step 1 — Read the spec's actual outcome (author the summary from evidence, not memory)

Before editing anything, read enough to write an accurate summary:

- `.context/praxis/specs/plugin-directory-submission/spec.md`: the Problem Statement, the Implementation Phases table (take each phase's outcome from the reviews, not from the table's Status column, which was not maintained during the spec and which you set in Step 4), § "Supersession of Phase 6", § Planning Decisions (D1–D6 and the task-creation decisions), the Acceptance Criteria, and the **Assumption Validation Log**. Record the A1–A7 states exactly as they read at HEAD.
- `.context/praxis/specs/plugin-directory-submission/reviews/full-spec-review.md`: the verdict, the acceptance-criteria matrix (appendix A, including its "Superseded → owner" clauses), the closure re-proof results (appendix G) and supersession integrity (appendix H). Also read the highest-numbered pds-review-full human-decision and review-fix handoffs for what was actually remediated. A review-fix handoff counts only if its entry in `tasks/pds-review-full/handoffs/index.yaml` comes after the latest `step: review` entry; otherwise review-fix did not run in the final attempt.
- `.context/praxis/specs/plugin-directory-submission/follow-up.md`, if it exists: the deferred items and their owners.
- `.context/praxis/specs/plugin-directory-submission/tasks/index.yaml`: the phases, the task statuses (Phase 6 tasks are `superseded`), and `meta.deviation_tracking` (`current_count` for budget-counted deviations, `sanctioned_count` for pre-approved ones). Count from those fields. pds-5-2 D1's notes text contains the string "budget_counted: true" even though its field is `false`.
- Skim the Executive Summaries and Recommendations of the ten phase reports in `reviews/` (`phase-*.md`; the glob `phase-*-review.md` misses `phase-4.5-re-review-2.md`) for the per-phase outcomes.

### Step 2 — Remove the spec from the active index

Read `.context/praxis/specs/active.yaml` with the Read tool. At authoring time it held two entries, with `plugin-directory-submission` **first** (from the `  - name: plugin-directory-submission` line through the end of its folded `summary: >` block) and `go-live` second. Edit it to remove the entire `plugin-directory-submission` entry: its `- name:` line, every indented line beneath it, and the blank line separating it from `go-live`.

**The `go-live` entry must survive byte-for-byte unchanged**, and the list does not become empty (it is NOT `specs: []`). Keep the file's header comment block intact. After the edit, `specs:` is followed directly by the `go-live` entry. If the live file differs from this description (a third spec added, or different wrapping), remove exactly the one `plugin-directory-submission` list item by its structural markers and leave everything else untouched.

### Step 3 — Append the completed-index entry (match the recent in-place convention)

`.context/praxis/specs/completed.yaml` is long (about 1,800 lines) and exceeds a single Read. Index it first with `rg -n '^- name:' .context/praxis/specs/completed.yaml`, then Read by `offset`/`limit` around the entries you need. Study the **recent in-place** entries, the last six in the file: `docs-site`, `docs-voice-remediation`, `in-plugin-docs`, `string-registry-and-php-floor`, `rest-security-hardening` and `marketing-site` (the last entry). Read the file's final lines so your append lands after `marketing-site`. Get today's date with `date +%F` and use that value; do not hard-code or guess a date. Append a new entry at the end of the file, separated by one blank line:

```yaml
- name: plugin-directory-submission
  path: .context/praxis/specs/plugin-directory-submission
  status: completed
  completed: <output of date +%F>
  summary: >-
    <a faithful multi-paragraph prose summary authored from Step 1 evidence>
```

Requirements for the entry:

- `path` is the spec's **in-place** location (`.context/praxis/specs/plugin-directory-submission`, with no trailing slash and no `archive/` segment). The recent entries record an in-place path and leave the folder under `.context/praxis/specs/`. The `archive/` entries earlier in the file are the superseded pattern.
- Key order is `name`, `path`, `status`, `completed`, `summary`, with two-space indentation matching the siblings. The summary uses a `>-` block scalar.
- `summary` is substantive flowing prose with no bullet lists (project communication style), comparable in depth to `marketing-site`'s entry. It covers:
  - **The goal:** make the free plugin directory-submittable with a repeatable, pro-clean release path.
  - **What shipped per phase.**
    - P1: upsell tab and `GreyedOutTab` gated out of the free bundle, local fonts, no production `error_log`, forbidden-pattern sweep with justified annotations, authoritative header.
    - P1.5: bootstrap globals prefixed, with theme-facing `sek()`/`sek_text()` kept.
    - P2: bundled `starter/` mini-theme read by a second `ConfigLoader`, `classic` render-mode default with Sage opt-in, the confirmation-screen `WP_Filesystem` install with an additive page template, an optional guarded `page.php` edit, full reversal and degradation.
    - P2.5: docs-site corrections and new pages.
    - P3: deterministic `package:free` and the `check:package` release gate, including `source-parity`.
    - P4: `readme.txt`, WordPress bump and `Tested up to`, SVN assets.
    - P4.5: the config editor keeps unknown keys at top level, at field level, for form-less field types and for children handle references. At authoring time two classes were still dropped: unknown keys inside field sub-objects (`options`, `validation`, `showWhen`, `adornment`), and field keys named like an editor form handle or containing a dot. Closure dispositioned both. State them as still dropped **unless** the closure record shows they were fixed, by a review-fix inline fix or a phase-998 closure-fix task (check the review-fix handoff, `follow-up.md` and any `pds-998-review` report). Do not call the round trip "lossless" unless that record shows every class fixed.
    - P5: the disposable `make plugin-check` harness with zero `plugin_repo` errors on the packaged artifact.
    - P998 (only if it exists): what the closure-fix task(s) changed, from their handoffs.

    Take any figure (file counts, test counts, annotation counts, ZIP sha) from the review's appendix G or the phase reviews, never from memory.
  - **The Phase 6 supersession,** stated as a maker decision and not as a failure. Name the successor owners as the review's appendix H and the closure tokens record them. At authoring time: go-live (D1) absorbed the domain swap, readme docs links and flag-free `release:free` (gl-1-2), the kit README and ZIP (gl-4-5), the live link check (gl-7-3) and the salvaged SVN and prefix chapter (gl-5-2). The submission runbook and the human review loop moved to a future wp.org-submission spec. If closure reassigned an item, follow the closure record. The first public version became 1.0.0 (go-live D7). Name `follow-up.md` as the deferral record if it exists.
  - **The AVL terminal state** as it actually reads at HEAD, including how A1, A3, A5 and A7 resolved. Do not say "all Confirmed" if some rows are closed-with-deferral.
  - **The deviation figures** from `meta.deviation_tracking`.
  - **The full-spec review outcome** (APPROVE, or REQUEST_CHANGES then remediated) and the gate state at HEAD as the review recorded it.
  - **A closing sentence** noting that the spec folder is retained in place.
- Do NOT fabricate numbers. If a figure is not readily available, describe the outcome qualitatively instead of inventing a value.

### Step 4 — Set the Status of every row in `spec.md` § Implementation Phases

Read `.context/praxis/specs/plugin-directory-submission/spec.md` § Implementation Phases with the Read tool. Set the Status cell of **every** row to `complete` or `superseded (<successor>)`, so no row reads `pending` when the spec closes (`create-next-tasks` § Step 3a, "Spec completion task"):

- rows 1, 2, 3, 4 and 5: `complete`;
- row 6: `superseded (go-live)` (it already reads so; leave it unchanged);
- row 998 (`Closure fix`, added by pds-998-review's documentation step): `complete` (it should already read so; leave it unchanged if it does).

Change only the Status cell, nothing else in any row, and no other part of `spec.md`. If the table holds a row not listed here, set it from the closure record (its phase review's outcome) and name it in your handoff. Quote the `git diff -- .context/praxis/specs/plugin-directory-submission/spec.md` hunk in your handoff.

Origin: this step was added by pds-998-review's review-fix (finding M2), because this prompt was authored before the every-row rule existed and only read the table.

### Step 5 — Do NOT move the spec folder

The spec folder stays at `.context/praxis/specs/plugin-directory-submission/`. There is a mechanical reason as well as the convention: `pds-final` lives inside this tree, and the still-pending evaluator and documentation steps, plus the orchestrator, read `tasks/pds-final/`, `progress/` and `tasks/index.yaml` at this path.

## Boundaries

- Edit only `.context/praxis/specs/active.yaml`, `.context/praxis/specs/completed.yaml` and the Status cells of `spec.md` § Implementation Phases (Step 4). Touch no source code, no tests, nothing under `.context/praxis/specs/go-live/` or any other spec, and nothing inside the `docs-site/` or `marketing-site/` nested repos.
- Do not run `git commit`, `git add`, `git mv` or any other state-changing git command in any repository. The orchestrator owns the commit, and no folder move occurs.
- Do not alter this spec's `tasks/index.yaml` status fields; the documentation step owns those.
- The task's `lessons` array is empty. State that in your handoff's "Lessons applied" section.

## Output

Return your summary using the generator-result handoff format at `.context/praxis/templates/handoff/generator-result.md`. Include the three files edited, the `spec.md` Implementation Phases diff hunk, and the completed-index entry you appended, quoted in full with the in-place `path` and the date you used. Confirm that `plugin-directory-submission` is gone from `active.yaml`, that `go-live` survives unchanged, and that the spec folder was left in place. List any summary figure you described qualitatively because it could not be sourced.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
