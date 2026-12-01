# Documentation: pds-6-1 — Production domain swap

You are the documentation step for task `pds-6-1` in spec `plugin-directory-submission`, Phase 6 (Submission & SVN runbook). Follow `.context/praxis/templates/documentation/deviation.md` in full; read it in ranges. This prompt adds the task-specific notes.

Spec path: `.context/praxis/specs/plugin-directory-submission`. You do not modify source code, run tests, or run any state-changing git command; the orchestrator owns the commit. Read each file with the Read tool before editing it.

**Precondition.** Proceed if the latest evaluator result is `pass`, or if the orchestrator passed a `task_status_intent` of `failed` (the guardrail, or an `abort` at the domains gate, whose domains-result carries the intent). Otherwise you were dispatched by mistake: write a documentation result with a `## Routing` section, change no file, and stop.

## What happened (for grounding)

The maker supplied the production URLs at the domains gate (`handoffs/domains-result-<n>.md`); any escalation answers are in `handoffs/decision-<n>.md`. The generator:

- proved every link live first;
- swapped `SEK_DOCS_BASE_URL` and the `Plugin URI`;
- made `DocsLinksTest` derive from the constant;
- added the readme's docs and marketing links;
- regenerated the `.pot`;
- added `release:free`;
- rewrote the `commands.json` notes, the two `check-package.mjs` strings and the runbook's Block E (Pre-submission checklist);
- updated `pcp-report.md` § 9. The evaluator re-ran the gates with no placeholder bypass and its own link table. Ground the session in `git status` / `git diff --stat`, and quote the two URLs, the link-table size and status summary, and the gate exit codes from the final evaluator result.

## Step specifics

- **Steps 1–2.** Record every maker decision from `handoffs/decision-*.md` verbatim, under its own heading, and note that escalation rounds and `## Routing` evaluator results were not counted. Session `type: deviation` if the generator reported deviations, otherwise `standard`. `lessons_applied` names `nested-repo-extraction-inheritance-breaks` and `flip-avl-row-at-validating-phase-not-closure` (prescribed), plus others the generator genuinely applied.
- **Step 3.** On pass, set `pds-6-1` `status: passed`. `current_phase` stays 6. Recompute `next_task` with the template's priority order; expect `pds-6-3`. On an abort at the gate: `status: failed`, `failure_count: 3`, the maker's reason as `last_failure_reason`.
- **Steps 3a and 3b on a failure.** Flip no AVL row and close no note, but still re-carry every open note as a line-start token so this session stays a complete ledger. Record which flips and closures the evidence would have supported.
- **Step 3a (AVL), on pass only.** Edit only the **A5** row of `spec.md` § Assumption Validation Log, from the generator's `## AVL evidence` block as the evaluator confirmed it: `Confirmed`, `Validated When` = Phase 6 (pds-6-1) and the date, `Validation Method` = the live curl table over every `DocsLinks` path and readme link plus the no-flag `check:package`, and an `Outcome` that names the two production URLs. Replace the old "deferred to pds-6-1" wording; do not leave "Pending" anywhere in the row. Leave every other row as it is (A3 and A7 belong to pds-6-3). Quote `git diff -- .context/praxis/specs/plugin-directory-submission/spec.md` in the session.
- **Step 3b (coordination notes), on pass only.** Run `rg -n 'COORDINATION-NOTE \(open\): \[[^]]*→ pds-6-1' .context/praxis/specs/plugin-directory-submission/progress/` and record each note's disposition as found. At authoring time three notes were addressed here: `[pds-4-2 → pds-6-1]` (readme links), `[pds-3-2 → pds-6-1]` (`check:package` green with no flag) and `[pds-3-review → pds-6-1]` (`release:free`). Close each one the evidence supports by flipping **every copy** in place (find them with `rg -n -F '<note tag>'` over `progress/`) to `(closed: pds-6-1 …)` with a one-line evidence pointer. Then re-carry every other still-open note in this spec as a literal line-start `COORDINATION-NOTE (open):` token, so this session becomes the live ledger, and emit any new note the generator or evaluator proposed. Run the owner self-check against `tasks/index.yaml`. Self-grep the session and record the count.
- **Step 4 (deviations).** Record each deviation the generator reported, with the flags it gave.
- **Step 5 (diagrams), on pass only.** On an abort or a guardrail failure, change no diagram and record that. `.context/praxis/diagrams/architecture/release-pipeline.md` describes `check:package` passing only with `--allow-placeholder-urls` until pds-6-1. Update it: the check now passes with no flag, and `release:free` sequences `package:free` and `check:package`. Bump its `updated` date, add a changelog entry, and add `pds-6-1` to its `tasks:` list.
- **Step 6 (commit message).** On failure (an abort at the gate, or the guardrail), use `[pds-6-1]: chore - Record the aborted domain swap` (or `… the failed domain swap`), with the reason in the body. On pass, use `[pds-6-1]: feat - Point the free plugin at the production docs and marketing sites`. The body names the two URLs, the link-table count (all 200), the gate results, and the A5 flip.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
