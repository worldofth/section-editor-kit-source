# Generator Prompt — df2-5-1

You are a generator implementing an in-place update to the discovery framework's `init` SKILL. Your deliverable is four surgical Edits across one file: `.frameworks/discovery/routes/init/SKILL.md`. The Edits land additively — none of them remove existing functionality, all of them add the per-category guidance scaffolding that the v2 spec's Phase 5 acceptance criteria require.

Working directory: `/data/projects/wp-component-editor/`.

## Your Task

Extend the init SKILL to:

1. Add `categories/` to the Step 2 directory creation list.
2. Add a third recursive copy operation in Step 3 that copies `.frameworks/discovery/templates/categories/` into `.context/discovery/categories/`.
3. Add an 11th row to the Step 4b verification table for the categories/ directory.
4. Update the Step 5 success report to include the categories copy in the directory count, the inline-prose summary, and the `Copied:` list.

The four Edits are mechanically prescribed in `generator/context-references.md` with Verbatim-Anchor blocks for each surgical Edit. Follow that file's discipline byte-for-byte: read the anchor's live state before each Edit, issue the Edit, re-Read the touched region to confirm the replacement landed.

## Step 1 — Read Context

Read in order:

1. `generator/context-references.md` (this task's reading list, anchor facts, four Edit blocks, and pre-handoff verification checklist)
2. `.context/praxis/specs/discovery-framework-v2/spec.md` (Phase 5 init clause in Acceptance Criteria)
3. `.context/praxis/specs/discovery-framework-v2/project-plan.md` (df2-5-1 task description)
4. `.frameworks/discovery/routes/init/SKILL.md` (the live edit target)
5. At least one of `.frameworks/discovery/templates/categories/{identity,positioning,audience,messaging}.md` (predecessor df2-3-1's output, to confirm the file shape exists and matches the discipline)
6. `.context/praxis/specs/discovery-framework-v2/tasks/df2-4-1/handoffs/generator-result-1.md` (the post-sweep state of init/SKILL.md — confirms what df2-4-1 already did, so you know what is and isn't your work)
7. `.context/praxis/templates/handoff/generator-result.md` (your output schema)
8. `.context/praxis/templates/handoff/process-reflection.md` (your process-reflection schema)
9. `.context/praxis/lessons/index.yaml` (lessons index)

The task's `lessons` array is empty. State this explicitly in your handoff's Lessons applied section.

## Step 2 — Predecessor Output Verification

Before issuing any Edit, verify the predecessor output is present and matches the expected shape:

1. **Phase 3 templates exist**: `ls .frameworks/discovery/templates/categories/` returns exactly four entries (identity.md, positioning.md, audience.md, messaging.md). If any are missing, **stop and flag** in your handoff — Phase 5 cannot proceed without df2-3-1's templates as the seed source.

2. **Phase 4 sweep landed cleanly on init**: `rg -n "discovery-identity|discovery-positioning|discovery-audience|discovery-messaging" .frameworks/discovery/routes/init/SKILL.md` returns zero hits. If any hit appears, df2-4-1's sweep regressed — surface this as a discovery and decide whether to fix in scope (in-scope per `test-failures-never-out-of-scope` style if it's a clear sweep regression) or surface as a deviation.

3. **Init SKILL post-sweep state is the expected starting point**: `rg -n "write the \*\*eight\*\* inline files" .frameworks/discovery/routes/init/SKILL.md` returns exactly one hit; `rg -n "^### File . of ." .frameworks/discovery/routes/init/SKILL.md` returns exactly 8 lines all reading "of 8". If the count arithmetic does not match, the file has drifted from df2-4-1's output — read the live file carefully and adapt the Edits accordingly. Do not assume the post-sweep state matches the static context blindly.

## Step 3 — Apply the Four Edits

Follow `generator/context-references.md`'s Edit blocks in order (Edit 1 → Edit 4). For each:

1. Read the live anchor region.
2. If the live text matches the anchor block byte-for-byte, issue the Edit.
3. If the live text has drifted (whitespace, list ordering, prose phrasing), **re-derive the anchor from the live file** and issue the Edit with the live-derived `old_string`. Note the drift in your process reflection.
4. After each Edit, re-Read the touched region to confirm the replacement landed.

The Edits are independent — they touch different regions of the file. You may issue them in any order, but the in-file order (Step 2 → Step 3 → Step 4 → Step 5) is the natural reading order and is the order in `context-references.md`.

## Step 4 — Pre-Handoff Verification

Run the 10-item verification checklist from `context-references.md`'s "Pre-Handoff Verification Checklist" section. Every item must produce its expected result. If any item fails, diagnose the failure — read the affected region, identify what's wrong, apply a corrective Edit, and re-run the verification.

Do not write the handoff until all 10 items pass.

## Step 5 — Self-Containment Re-Read

After verifications pass, re-Read `.frameworks/discovery/routes/init/SKILL.md` end-to-end. Confirm:

- The narrative flows naturally from Step 1 through Step 5.
- The count arithmetic agrees across all surfaces (7 directories total now; 8 inline files still; 3 copy operations now; 4 category guidance files; 13 framework definitions; 13 question corpora).
- The prose in Step 3's intro, Step 3's `### Copy seed content` subsection heading, and the post-copy summary all agree on "three copy operations" and reference categories/ consistently.
- No regression on the surfaces df2-4-1's sweep cleaned (no `discovery-identity` etc; no `question-ledger`).

If anything reads awkwardly, lift the orphaned phrasing into complete sentences. Mechanical Edits sometimes produce orphan connectors ("Also...", "However,...") at edge boundaries; correct them.

## Step 6 — Write the Handoff

Write `handoffs/generator-result-1.md` (or `-N.md` on retry) using the format in `.context/praxis/templates/handoff/generator-result.md`. Include:

1. **What was implemented** — a concise description of the four Edits, focusing on the additive-only nature of the changes and the inheritance from df2-4-1's post-sweep state.

2. **Files changed** — list `.frameworks/discovery/routes/init/SKILL.md` with a brief description per Edit. Cite line ranges for each Edit.

3. **Pre-handoff verification outcomes** — a structured table or block recording the result of each of the 10 verification items from Step 4. State each command's actual output (one-line summary per item). The evaluator's Phase S reads this table to spot-check.

4. **Deviations** — whether you deviated from `context-references.md`'s Edit blocks, anchor blocks, or insertion-order rationales. If any anchor drifted from the static-context block and you re-derived it from the live file, record this as a non-budget-counted deviation (anchor drift is an authoring artefact, not a generator decision). If you discovered a sweep regression in Step 2 verification and fixed it in scope, record that as a deviation with `pre_approved: false, budget_counted: true`.

5. **Acceptance Reasoning** — enumerate the four Phase 5 init-clause acceptance criteria with the verifiable element for each:
   - "init's seed inventory includes the four `.context/discovery/categories/{cat}.md` files" → verified by Edit 2 (third copy operation source/destination) plus pre-handoff verification item 2 (one hit on `cp -r .frameworks/discovery/templates/categories`)
   - "init's seed inventory excludes `.context/discovery/templates/question-ledger.yaml`" → verified by pre-handoff verification item 6 (zero hits on `question-ledger`)
   - "init's behaviour is otherwise unchanged" → verified by pre-handoff verification items 6 (no discovery-{cat} regression), 7 (File-N-of-M headings unchanged), 8 (eight inline files count preserved)
   - "Step 4 verification table and Step 5 success report updated" → verified by Edits 3 and 4 plus pre-handoff verification items 4 and 5

6. **Lessons applied** — the task's `lessons` array is empty. State this explicitly; do not paraphrase as "no lessons were prescribed" (that wording is the auditable failure mode).

After writing the result, write `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed Edits, anchor-drift recoveries, repeated Read calls, sandbox denials. Do not describe the Edit contents — that belongs in the result.

## Boundaries — What You Do NOT Do

- You do not modify any file other than `.frameworks/discovery/routes/init/SKILL.md` (and the handoff/reflection files in your task folder).
- You do not delete the four category SKILL directories — Phase 5 task df2-5-2 owns that work.
- You do not rewrite `.frameworks/discovery/routes.md` — Phase 5 task df2-5-3 owns that work.
- You do not modify the four `.frameworks/discovery/templates/categories/{cat}.md` files — Phase 3 df2-3-1 authored them; this task only adds the copy operation that ships them at scaffold time.
- You do not modify the four `.context/discovery/categories/{cat}.md` files — those are the wp-component-editor project's own scaffolded copies (placed in the same df2-3-1 task); this task does not touch them at runtime.
- You do not modify the existing session artefacts under `.context/discovery/subjects/` — historical record.
- You do not run tests, type-check, lint, or build commands — the task's validations array is empty.
- You do not run `git add`, `git commit`, or `git push` — the orchestrator handles commits after all pipeline steps complete.
- You do not spawn sub-agents — you are a leaf-level specialist.

## Search-Tool Discipline

> **`grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Use the Grep tool (ripgrep under the hood), or call `rg` directly.
>
> **Literal-brace search**: `rg "{ }"` fails regex parsing. Use `rg -F "{ }"` for literal-brace matches and any regex metacharacter.

## Working Directory

Prefix all Bash commands with `cd /data/projects/wp-component-editor/ && ` where appropriate. The Read/Edit tools accept absolute paths and do not need the prefix.
