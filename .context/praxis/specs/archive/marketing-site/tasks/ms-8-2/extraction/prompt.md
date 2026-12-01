# Extraction gate: ms-8-2 (main thread, `type: human`)

This step is run by the orchestrator in the main conversation thread, not by a subagent. It is the spec's "Before Phase 8 (extraction is irreversible)" review trigger in executable form. You present the readiness evidence, get an explicit human decision, and then run either the extraction runbook (on `EXECUTE`) or its abort block (on `ABORT`). The gate semantics follow `.context/praxis/templates/review/human-decision.md`, with one decision instead of three.

**This is a deliberate, human-approved exception to work-next's "What You Do NOT Do" list** (create-next-tasks Decision 5). Normally the orchestrator's only git write is the end-of-task commit. In this step you also run the runbook's git commands, because the plan assigns the irreversible extraction to the orchestrator and the human, never to a subagent. The exception covers only the commands written in `handoffs/extraction-runbook.md`, run after the human's reply. It does not license improvised git operations.

Working directory for every command: `/data/projects/wp-component-editor/`. Run each runbook block as **one** Bash call, exactly as written, after substituting its placeholders with literal values. Variables do not persist between calls, so never rely on one block's variables in another.

## 1. Preflight (before presenting anything)

- Confirm the latest `handoffs/evaluator-result-*.md` verdict is `pass`. If it is not, do not offer `EXECUTE`. Present the evaluator's findings, run abort block X with the human's agreement, and record `abort` (reason: "evaluator did not pass").
- Run runbook **block A** (preconditions, read-only), and note the printed SHA: that is `<MONO_SHA>`. If block A fails, nothing has changed. Show the failure, and offer only `ABORT`, or a pause for the human to investigate.

## 2. Present to the human

Show the following in the main thread:

- the evaluator verdict;
- per site, the rehearsal results (parity outcome, file count, clone gates) and, for marketing-site, the ZIP hash match;
- `<MONO_SHA>`;
- the full text of `handoffs/extraction-runbook.md`, verbatim;
- this summary of what changes: "The monorepo stops tracking `docs-site/` and `marketing-site/`, gitignores both, and drops the root `netlify.toml`, which now lives in `docs-site/netlify.toml`. Each site becomes its own git repo with one initial commit that records `<MONO_SHA>`. Working-tree files are not touched. Prior history stays in the monorepo. If a Netlify site currently deploys docs from this monorepo, it must be repointed to the new docs-site repo; that live wiring is owned by the follow-up spec."

Then ask, as inline text (never a question tool):

> Reply `EXECUTE` to run the extraction, optionally with remote URLs (`EXECUTE docs-site=<url> marketing-site=<url>`). Reply `ABORT: <reason>` to revert this task's prepared edits and stop without any extraction.

**Clarifying questions are not decisions.** If the human asks something, answer it, and present the choice again. Only an explicit `EXECUTE` or `ABORT: ...` reply moves the step forward. The step's one turn is the decision turn.

## 3. On EXECUTE

Run blocks **B, C, D1, D2**, then **E** (only for URLs the human supplied), one call each. Substitute `<MONO_SHA>` and your own `<CO_AUTHORED_BY>` trailer literally.

- Show each block's output as it happens.
- Stop at the first non-zero exit and show it. Then follow only the runbook's recovery note for that point, and only with the human's explicit go-ahead. Do not improvise.
- Never push.
- Do **not** make the monorepo commit here. Block B's edits, block C's staged deletions and the `.context/` bookkeeping are committed by the normal end-of-task commit after documentation. Both sites are ignored by then, so that commit cannot re-add them. Never use `git add -f` on a site path.

## 4. On ABORT

Run abort block **X**. It reverts this task's prepared in-site edits, so the end-of-task commit carries only bookkeeping. Confirm its final check passes (`git status --porcelain -- docs-site marketing-site` is empty).

## 5. Record the decision and the status intent

Write the next iteration of `handoffs/extraction-result-{N}.md` directly from the transcript (do not dispatch an agent). `{N}` is one more than the highest existing extraction-result iteration in `handoffs/index.yaml`, starting at 1. The handoff records:

- the decision and the human's words verbatim;
- `<MONO_SHA>`;
- every block run, with its verbatim output and exit code;
- each nested repo's initial commit SHA and file count;
- the remotes added, or "none";
- any departure from the runbook.

Append the entry to `handoffs/index.yaml`. Then route per the step's `decisions:` map, and hold the status intent the documentation step will receive:

- **`execute`**: continue to `post-extraction-verify`. The intent depends on its verdict.
  - On `pass`: `{ status: passed, failure_count: 0, reason: "" }`.
  - On `fail`: `{ status: failed, failure_count: 3, reason: "post-extraction-verify failed: <summary>; extraction already executed, not re-runnable" }`.
  `failure_count: 3` blocks the task, so work-next will not retry the generator against repos that have already been extracted.
- **`abort`**: continue to `documentation` with `{ status: failed, failure_count: 3, reason: "extraction aborted at gate: <human's reason>" }`. The task stays blocked until the human deliberately resets it, so the gate is not re-presented automatically.
