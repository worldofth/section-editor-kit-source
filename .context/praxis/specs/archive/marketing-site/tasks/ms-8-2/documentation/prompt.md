# Documentation: ms-8-2 — Extract docs-site + marketing-site into nested git repos

You are the documentation step for task ms-8-2. Follow `.context/praxis/templates/documentation/deviation.md` in full:

- write the progress session;
- update the progress index (write the `.md` first, then edit `index.yaml`);
- update the task status and the top-level index fields;
- record the deviations, and update `meta.deviation_tracking`;
- run the Step 3b coordination-note register;
- audit the Assumption Validation Log;
- evaluate diagrams;
- craft the commit message;
- write a process reflection;
- return the documentation-result handoff.

You do not modify source code, run tests, or run git commands. The orchestrator owns every commit.

This task's pipeline is longer than standard. Read every handoff stream, using the latest iteration of each:

- generator and evaluator results;
- `rehearse-extraction.sh` and `extraction-runbook.md`;
- `extraction-result-*.md` (the main-thread gate's record);
- `post-extraction-verify-result-*.md`, if that step ran.

Task-specific notes:

- **Spec path**: `.context/praxis/specs/marketing-site`. **Task id**: `ms-8-2`.
- **Status: honour the `task_status_intent` the orchestrator passes.** The extraction step builds it.
  - The extraction executed and the verifier passed: `{ status: passed, failure_count: 0 }`.
  - The extraction executed but the verifier failed: `{ status: failed, failure_count: 3, reason: ... }`.
  - The gate aborted: `{ status: failed, failure_count: 3, reason: ... }`.

  Write `status`, `failure_count` and `last_failure_reason` exactly as passed. `failure_count: 3` is deliberate: it blocks the task, so work-next cannot auto-retry the generator. In the session, state plainly which path happened.
  - On abort: no extraction ran, and abort block X reverted the prepared in-site edits.
  - On a verify failure: the extraction **has** happened and is not re-runnable. Recovery is a human action, and any fix inside a site must be committed in that nested repo.
- **Deviations**: record the following as `pre_approved: true` (human-approved at create-next-tasks) and `budget_counted: true`, plus any further generator-reported deviations with their own flags:
  - the committed starter-kit ZIP (Decision 2);
  - the netlify move to `docs-site/netlify.toml` and the root file's removal in runbook block B (Decision 3);
  - `NODE_VERSION` added to marketing-site;
  - remotes added only on request (Decision 4);
  - the extended pipeline, with the in-pipeline extraction gate and the scratch rehearsal (Decision 5);
  - root edits deferred to the runbook;
  - any nested `.gitignore` additions the parity check forced.
- **AVL, A4**: append the isolated-clone evidence (both nested repos build from a fresh clone, with the copied tokens and, for docs-site, the copied schema) to A4's method/outcome. Keep its status. The terminal state is decided at ms-8-review.
- **Coordination notes (Step 3b register).** First sweep `rg -n 'COORDINATION-NOTE \(open\)' .context/praxis/specs/marketing-site/progress/` and reconcile every hit. Do not work from the list below alone; the sweep is authoritative. Then:
  - **Close a resolved note by flipping its token in place, in its source session file.** Change only `(open)` to `(closed: ms-8-2)`, keep the origin tag and body verbatim, and append a short resolution clause. Do not write a narrative closure elsewhere. Close these only on the `execute` + verify-`pass` path:
    - `[ms-6-1 → ms-8-2]` (ZIP commit at extraction, in `session-021.md`). Resolution: the ZIP is committed in the nested marketing-site repo; maintenance is `npm run build:kit` in the monorepo working tree, then commit it in the marketing-site repo.
    - The `[ms-8-1 → ms-8-2]` root-netlify note (in ms-8-1's session). Resolution: moved to `docs-site/netlify.toml`, and the root file was removed.
  - **Re-carry every still-open note as a literal token line** in this session's `### Coordination Notes`, per Step 3b. Expect at least:
    - `[ms-7-1]` (A5 live key);
    - `[ms-7-2]` (netlify.toml and sitemap `site` deploy-ready with no live wiring);
    - `[ms-6-2, re-carried]` (the kit README wp.org URL). Its body says "deferred to Phase 8", but Phase 8 cannot swap a URL for a wp.org listing that does not exist yet. Re-carry it with the owner corrected to the `plugin-directory-submission` spec, and say why in a sentence next to it.
  - **Emit one new open token**: `[ms-8-2 → live-wiring follow-up spec]`. Any Netlify site deploying from the monorepo must be repointed to the nested repos, and remotes or hosting for both repos must be created, unless the human added remotes at the gate.
  - Run Step 3b's mandatory self-grep, and confirm the count equals the set you carried.
- **Diagrams**: none (`diagrams: []`). The plan's optional nested-repo topology diagram stays deferred; note that in the session for ms-8-review to consider.
- **Commit message** for the monorepo task commit: `[ms-8-2]: chore - Extract docs-site and marketing-site into standalone nested repos`. On the abort path, use `[ms-8-2]: chore - Record aborted extraction gate`. The execute-path body says that the commit untracks both directories (staged `git rm --cached` deletions), gitignores them, and removes the root `netlify.toml`, and it records `MONO_SHA` and both nested initial-commit SHAs. In the handoff, add a note for the orchestrator: the commit includes the already-staged deletions, both sites are ignored so `git add -A` cannot re-add them, and nobody may `git add -f` a site path. Leave `Co-Authored-By` as `{orchestrator will substitute}`.
- **Next task**: on `passed`, recompute `next_task` to `ms-8-review` (its dependencies ms-8-1 and ms-8-2 are both passed). On `failed` (blocked), set `next_task` to null, so work-next stops and shows the human why. Leave `current_phase` at 8.

Return the documentation-result handoff (`.context/praxis/templates/handoff/documentation-result.md`), and write `handoffs/process-reflection-documentation.md`.
