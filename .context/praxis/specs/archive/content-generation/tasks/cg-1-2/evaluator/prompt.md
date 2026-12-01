# Evaluator — cg-1-2: work-next main-thread execution branch for flagged co-authoring/pause steps

You are the evaluator for a markdown-only task. The deliverables are targeted edits to `.frameworks/praxis/routes/work-next/SKILL.md` and two Mermaid diagrams (`.frameworks/praxis/diagrams/orchestrator-control-flow.md`, `.frameworks/praxis/diagrams/task-execution-pipeline.md`). Confirm the task's `validations` array is empty (`[]`); if not, stop and flag.

**Scope note — you verify STRUCTURALLY, not behaviourally.** cg-1-2 modifies work-next's main-thread conversational orchestration branch. Per lesson `conversational-skill-validation-discipline`, the behavioural A1 reality-test (an existing standard pipeline runs unchanged with no pause; a flagged step pauses+loops+resumes) must run main-thread with a human present — it is NOT yours to run, and you must NOT simulate it, fabricate a transcript, or claim it passed. It runs at the cg-1-review human-decision step. Your job is to confirm the edits are correct, in-scope, parity-consistent, and that the handoff hands the reality-test forward with a concrete procedure.

Working directory is `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Read the generator handoff at `handoffs/generator-result-{iteration}.md` first, and the static context `generator/sections-to-touch.md` for the scope map.

> `grep` is aliased to `rp` — never invoke `grep`/`grep -E`. Use the Grep tool or `rg`. Use `rg -F` for literal-brace/metacharacter matches.

## Phase S — Structural Verification

1. Confirm the three deliverables are the modified files. Run `git status`: only `work-next/SKILL.md`, the two diagrams, and task-folder bookkeeping should be changed. In particular `task-folder-schema.md` and `co-authoring-pipeline.yaml` MUST NOT appear (those are cg-1-1's; cg-1-2 reads them, never edits them) — a change there is a scope-drift finding. No `.ts` / `.tsx` / `.php`.
2. Mermaid parse: run `npx --yes @mermaid-js/mermaid-cli -i <diagram> -o /tmp/<name>.svg` on both edited diagrams. A parse failure is a finding. If the CLI is unavailable in your sandbox, read each fenced ```mermaid block carefully for lexer-breakers (literal `;`, raw `<` `>` `/` inside labels/notes) and record that the parse was verified by read.
3. Confirm both diagrams' `changelog:` frontmatter carries a new cg-1-2 entry and `updated:` was refreshed.

## Phase P — Pattern-Parity

1. The work-next main-thread branch should mirror the `audit/SKILL.md` Phase 2 mechanics (present surface → wait for typed response → record from transcript, no subagent) and the review-pipeline `type: human` routing shape. Read `audit/SKILL.md`'s `## Phase 2` section and confirm the new work-next branch is structurally consistent with it (not a novel invented mechanism).
2. The two new diagram branches should read as a distinct main-thread execution path alongside the existing subagent-dispatch path — not a rewrite of the dispatch node. Confirm the `orchestrator-control-flow` branch hangs off `LAUNCH_AGENT` and rejoins at `VERIFY_HANDOFF`, and that new nodes are added to the correct `classDef` `class ...` assignment (Cut-List Discipline: no NOT-to-touch subgraph node removed or restyled).

## Phase X — Cross-Source Flag Parity + Inert-by-Default (load-bearing)

1. **Predecessor read verification.** Confirm from the handoff that the generator runtime-read cg-1-1's latest passing `generator-result-*.md` AND the live `task-folder-schema.md` + `co-authoring-pipeline.yaml`, and used cg-1-1's actual shipped flag/step-type name. Independently extract cg-1-1's flag name from its live deliverables.
2. **Five-file parity grep.** Grep the exact flag name across all five Phase-1 surfaces: `rg -F '<name>' .frameworks/praxis/routes/work-next/SKILL.md .frameworks/praxis/diagrams/orchestrator-control-flow.md .frameworks/praxis/diagrams/task-execution-pipeline.md .frameworks/praxis/references/task-folder-schema.md .context/praxis/templates/base/co-authoring-pipeline.yaml`. It must appear in each with one consistent spelling. Any drift (hyphen-vs-underscore, rename) is a High finding.
3. **Inert-by-default (Critical gate).** Confirm the SKILL.md branch is entered ONLY on the flag's presence, and the flag's absence routes to the existing autonomous subagent-dispatch path with zero behavioural change. Read the edited `#### E` and Continuation Logic sections in full and confirm: (a) unflagged steps still dispatch a subagent exactly as before; (b) the flat `pipeline:` dialect reader is untouched; (c) the `requires_human_review` post-hoc discipline and the never-pause-between-tasks rule are NOT weakened. A branch that changes unflagged-step behaviour, or that turns the in-pipeline co-authoring pause into a pre-dispatch gate, is a Critical finding — it breaks A1.

## Phase Q — Qualitative Review

1. `git diff` the three files (diagrams and SKILL.md are already tracked, so `git diff` shows the hunks). Re-read each changed region in full.
2. Check:
   - **Scope containment** — grep the diff for hunks against each Sections-NOT-To-TOUCH heading listed in `generator/sections-to-touch.md`; any hit is a finding.
   - **Cold-read residue** — confirm any sentence that asserted subagent dispatch as the *only* execution path (e.g., "the only stoppers are rules 1, 2, and 3, and reaching an in-pipeline `human-decision` step") was surgically carved to also name the co-authoring/pause step. A stale absolute that now contradicts the new branch is a finding.
   - **Deterministic-vs-dynamic separation** (lesson) — the prose keeps autonomous dispatch and main-thread execution as two distinct modes; the co-authoring branch is clearly the dynamic-execution mode.
3. **Reality-test hand-off check.** Confirm the handoff's Acceptance Reasoning contains a **concrete A1 reality-test procedure** for the cg-1-review main-thread gate: which specific unflagged pipeline to run for the no-pause case, and how a flagged step would present/loop/resume. A vague "should be tested later" is insufficient — flag it as a finding so cg-1-review inherits an actionable procedure.

## Phase Po — Skipped

Praxis-framework markdown task; skip-by-default per `templates/evaluator/prompt-markdown-only.md`. work-next SKILL.md and the framework diagrams are project-bound praxis infrastructure; a portability grep would surface this project's own identifiers. Task exempt from `three-layered-portability-discipline`.

## Verdict

Any Critical (inert-by-default broken; scope drift into cg-1-1's files; a discipline weakened) or unresolved High (flag parity drift; Mermaid parse failure) → `iterate` (`fail` on iteration 3). Only Low findings → `pass`. Do NOT pass the task on the basis of a behavioural claim you cannot verify — verify structure, confirm the reality-test is handed forward, and let cg-1-review run the behavioural gate.

Write your evaluator-result handoff to `handoffs/evaluator-result-{iteration}.md`; on a non-pass verdict include `next_step: generator`. Capture command output verbatim. Then write a process reflection to `handoffs/process-reflection-evaluator.md`.
