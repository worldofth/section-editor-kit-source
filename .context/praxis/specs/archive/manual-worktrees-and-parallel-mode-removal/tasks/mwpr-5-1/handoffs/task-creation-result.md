# Task Creation Result — mwpr-5-1

## Task overview

`mwpr-5-1` is the single implementation task of Phase 5 in the `manual-worktrees-and-parallel-mode-removal` spec. It removes the "Parallel Worktree Execution Notes" section from `/home/tom/.claude/projects/-data-projects-wp-component-editor/memory/MEMORY.md` and audits the six detail files in the same memory directory, classifying each as parallel-worktree-exclusive (delete), unrelated (leave), or mixed (surgically edit).

This is the final excision step in the parallel-mode demolition arc: Phases 1–3 dealt with lint/scripts/Makefile, Phase 4 excised the parallel-mode content from praxis itself (`work-next/SKILL.md`, `orchestrator-control-flow.md`, two lesson files, and `lessons-compliance.md:31`), and Phase 5 finishes the job by removing the parallel-mode guidance from the user's auto-memory so future conversations no longer have that framing pre-loaded into context. The task closes acceptance criterion #12 ("MEMORY.md 'Parallel Worktree Execution Notes' section is removed").

The task has no dependencies on other Phase 5 tasks (Phase 5's only other task is `mwpr-5-review`, which depends on this one). It is plan-declared independent of Phases 1–4 — no prior task touches the user's auto-memory tree.

From the filename inspection at task-creation time, none of the six existing detail files (`feedback_*.md`) appear to be parallel-worktree-execution-specific. But filenames are not authoritative; the task's discovery-then-classify discipline requires the generator to Read each file and classify by content, not filename.

## Template catalogue patterns referenced

The generator prompt adapts `.context/praxis/templates/generator/general.md`. The plan prescribed `coding/general.md` because the deliverable is markdown editing outside `.frameworks/praxis/` (not skill-implementation), not a replacement-of-one-approach-with-another (not refactor), and not a route file (not praxis-route-update). The template's "Default to action / read before writing / surgical edits" discipline applies cleanly to a small-surface markdown deletion.

The adaptation extends `general.md` along three dimensions:

1. **NO_GIT_ROLLBACK safety notice.** The user's auto-memory tree is OUTSIDE the project repo. Changes are not git-tracked, so a wrong delete is unrecoverable. The prompt instructs the generator to Re-Read MEMORY.md at runtime before applying the section-deletion Edit (catching drift from the static-context snapshot), to never delete a detail file without Reading its content first, and to use surgical Edits for mixed-content files rather than wholesale deletion. This is the Phase 5 gotcha from project-plan.md operationalised as prompt discipline.

2. **Discovery-then-classify flow.** The task has two unknowns at task-creation time: which detail files exist in the memory directory (the user can add/remove memories between task creation and task execution) and whether any of them mix parallel-worktree content with unrelated content. The prompt operationalises this as a Step-A enumerate / Step-B read / Step-C classify / Step-D borderline-handling procedure, with explicit decision-tree guidance for the three classification buckets and a worked example for the borderline case (`feedback_sequential_only.md` — classified as unrelated because the "never enter Parallel Execution Mode" sentence is forward-meaningful as user preference even after parallel mode is gone).

3. **Working-directory-vs-edit-path asymmetry.** Bash commands prefix with `cd /data/projects/wp-component-editor/ &&` (project root remains the working-directory anchor) but Edit/Write/Read operations on memory-tree files use absolute home-dir paths. This asymmetry is explicit in the prompt because the literal-substitution discipline from the evaluator-template rules would otherwise produce conflicting guidance.

Two static context files carry the load-bearing details:

- **`generator/discovery-checklist.md`** — the ls / Read / classify procedure, the three classification buckets with indicators and actions, the borderline-case decision rule ("once parallel mode is fully removed, does this content still carry forward-meaningful guidance?"), and the Memory Files Audit table schema for handoff reporting.

- **`generator/memory-section-anchors.md`** — the verbatim "Parallel Worktree Execution Notes" section as it existed at task-creation time (heading + 7 bullets, plus the leading blank line that's part of the `old_string`), the surrounding-context reference (the section appears at H2 position 6 of 7), and two post-edit verification grep commands the generator must cite in its Acceptance Reasoning. The file's CRITICAL section at the top tells the generator how to handle drift between the snapshot and the live file.

The evaluator prompt adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`. The task's `validations` array is `[]`. Phase 1 (Mechanical Checks) is dropped. Phase Po is skipped per the project-bound rationale (the memory tree is per-project infrastructure named directly after this project's path). Phases S, P, Q are always-on. No conditional phases (C, A, R) apply.

The evaluator's Phase S has five sub-checks: section heading absence (S1), distinctive bullet content absence (S2 — catches partial edits), other H2 sections still present (S3 — catches collateral damage), per-detail-file classification action verification (S4), and independent re-classification (S5 — the evaluator runs the three-bucket framework independently and flags any disagreement with the generator's classifications). The independent-re-classification design is explicit: the evaluator does not blindly trust the generator's classification calls. The borderline case (sequential-only feedback memory classified as unrelated) is flagged as a Critical finding if the generator over-deleted such a file, because the deletion would have destroyed forward-meaningful user-preference guidance.

Phase P (Pattern-Parity) is lightly adapted because the deliverable is a deletion from an existing file (not new-file authoring). The pattern source is MEMORY.md itself before the edit. Three checks: H2-separator convention preserved, index entries point to existing files (orphan references are a Medium finding), no half-edited bullets.

Phase Q (Qualitative Review) runs the cross-grep sanity gate (`rg -i 'parallel.worktree|parallel mode'` over the memory tree must return zero matches) and verifies the generator's Acceptance Reasoning section explicitly cites the S1 grep result, the cross-grep result, and the Memory Files Audit table — boilerplate Acceptance Reasoning without concrete grep citations is a Medium process-observation finding.

The documentation prompt adapts `.context/praxis/templates/documentation/standard.md`. The narrow surface (one section deletion + likely zero detail-file actions) justifies the standard variant; deviation is unlikely. If a detail file required surgical editing rather than the expected leave-alone outcome, the standard template's Deviations section captures the deviation without forking the template.

The documentation step is explicitly warned about the not-git-tracked nature of the deliverable. The progress session must split Files Changed into two groups (in-repo / not-git-tracked) and explicitly state the memory-tree changes are git-invisible so future readers of the progress session are not confused that `git log` shows no MEMORY.md change. The commit message body says exactly "Memory-tree changes are not git-tracked; this commit covers only the task-folder handoff artefacts and the spec index updates" so the audit trail is faithful.

## Validations rationale

The task's `validations` array is `[]`. The deliverable is markdown editing outside the project repo. No automated runtime check applies — `type-check`, `lint`, `test`, `build`, `php-test`, `browser` are all inapplicable. The acceptance evidence is grep-driven (the section-absence grep and the cross-grep sanity gate) and structural (file existence after deletions, file content after surgical edits).

The cross-grep sanity gate (`rg -i 'parallel.worktree|parallel mode' /home/tom/.claude/projects/-data-projects-wp-component-editor/memory/`) is the canonical broad check. Hits classify as Live (failure) since the memory tree has no archive/audit-trail content by design — it exists purely for live future-conversation context. The expectation is zero matches after the task lands.

## Prompt design choices

The generator prompt is optimised for **safety against unrecoverable deletions in a not-git-tracked tree**. Three observations drove the design:

1. **Read-before-classify is non-negotiable.** Filenames are not authoritative for classification. The prompt forbids deletion of any file whose content has not been Read. The discovery-checklist's three-bucket framework requires the generator to capture a Read-result summary in the Memory Files Audit before classifying — this surfaces the reasoning trail for the evaluator's independent re-classification.

2. **Borderline-case discipline.** `feedback_sequential_only.md` is the canonical borderline case: it contains "never enter Parallel Execution Mode" but the surrounding semantics frame this as user preference (sequential is the choice; parallel was the rejected alternative). After parallel mode is gone, the preference is still meaningful — it remains a historical guard against re-introducing parallel mode. The prompt makes the decision rule explicit: "once parallel mode is fully removed, does this content still carry forward-meaningful guidance? If yes, classify as unrelated (leave)." This catches the failure mode where a literal pattern-match against the word "parallel" would have triggered an over-deletion.

3. **Anchor-drift handling.** The static-context snapshot of the MEMORY.md section is byte-identical to the live file at task-creation time, but the user can edit MEMORY.md in the interim (memories are added/refined over time). The prompt instructs the generator to Re-Read the live file first, compare against the snapshot, and capture any drift as a Deviation before re-deriving the correct `old_string` and applying the Edit. The drift-handling path is the contract: silent drift is a failure; documented drift with a corrected anchor is acceptable.

The evaluator prompt is optimised for **independent verification of classification calls and unrecoverability sensitivity**. The Phase S5 independent-re-classification is the load-bearing check: the evaluator runs the three-bucket framework independently and compares against the generator's classifications. The Critical-finding flag on over-deletions reflects the unrecoverability of the underlying action — once a not-git-tracked file is deleted, recovering it requires the user to manually re-author the content (or pull from a backup, if one exists). The asymmetric severity (Critical for over-deletion, High for missed deletion, Medium for misclassification of a mixed file) reflects the asymmetric blast radius.

The documentation prompt is optimised for **transparent audit-trail of git-invisible work**. The progress session's Files Changed section splits into two groups so the human reader can immediately see which changes are recoverable via git and which are not. The Memory Files Audit table is copied verbatim into the session so the classification decisions are preserved in the progress narrative, not just in the generator handoff (the generator handoff is preserved as audit artefact, but the session is the canonical narrative). The commit message body explicitly states the memory-tree-not-git-tracked split.

## Concerns and risks

Three concerns worth flagging:

**Anchor drift between task creation and task execution.** The static-context snapshot of the "Parallel Worktree Execution Notes" section may have drifted if the user has edited MEMORY.md in the interim (e.g., to refine a bullet, add a new bullet, or fix a typo). The mitigation: the prompt instructs the generator to Re-Read the live file before applying the Edit and capture any drift as a Deviation. The drift is recoverable — re-derive the correct `old_string` from the live file content and apply the Edit. The risk is silent drift handling (the generator applies an Edit that succeeds against a partial match and leaves content behind); the S2 grep check (distinctive bullet content absence) catches this.

**Borderline classification of `feedback_sequential_only.md` (or similar).** The file references parallel mode but frames it as the rejected alternative; under the prompt's borderline-decision rule, it classifies as unrelated. If the generator misclassifies it as parallel-worktree-exclusive (over-application of literal pattern-matching against the word "parallel"), the over-deletion would destroy user-preference guidance unrecoverable. The evaluator's S5 independent re-classification is the backstop; the prompt's worked-example treatment of this file is the primary defence.

**Unexpected detail files added since task creation.** The user could add a new memory file between task creation and task execution. The generator must classify any file present at runtime, not just the six listed in the discovery-checklist's task-creation-time inventory. The `ls` in Step A of the discovery checklist is the runtime source of truth; the inventory is informational only.

The task is in good shape for execution. The surface is narrow (one section deletion plus a per-detail-file classification audit), the discovery-then-classify discipline is concrete and operationalised, the anchor-drift handling has explicit corrective path, the borderline-case decision rule is documented with a worked example, and the not-git-tracked unrecoverability concern is surfaced at both the generator and documentation steps.
