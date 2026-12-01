# Documentation — skt-8-2: free-site standing deployment

You are the documentation step for skt-8-2. Follow `.context/praxis/templates/documentation/deviation.md`
in full; this file records only the task-specific choices. You do NOT modify source/infra, run tests, or run
any git command.

Context specific to this task:

- **Session**: write the next `session-NNN.md` in flowing prose. Record the provisioning runbook actually
  executed (new DB `wordpress_free_showcase`, `.env` repoint, container recreate, `wp core install`, plugin +
  `starterkit-classic` activation, permalinks, importer run + its returned counts, the live twelve-section
  render). Ground it in the generator + evaluator handoffs and the screenshots. Note explicitly that the
  deployment was LEFT RUNNING (inverting fixture-isolation) and that the `.env` repoint is a local, gitignored
  deployment change not carried in the commit.

- **Deviations**: record what the generator reported. The fixture-isolation inversion (leaving the site
  running, no teardown) is a settled design choice — record it `pre_approved: true, budget_counted: false`.
  Any provisioning gotcha absorbed in scope (a `wp core install` flag detour, a container-name resolution) is
  descriptive audit trail (`budget_counted: false` with a `notes` rationale) unless it was a genuine
  runtime-discovered plugin/theme bug fix (then `budget_counted: true`). Populate BOTH the task-level array
  and the meta counter per the template's mechanical-verification step.

- **Files Changed split (Step 3c awareness)**: the only file touched is `docker/free-site/.env`, which is
  gitignored and NOT part of the commit — the git-tracked changes are just the task-folder handoffs + the spec
  indexes + the session. State the local/gitignored `.env` change in the session prose so a future `git log`
  reader understands the deployment's full scope even though the diff shows no `.env`.

- **Assumption Validation Log**: run the preflight (`rg -n 'Assumption Validation Log' {spec_path}/spec.md`).
  The AVL is present. No NEW row closes (A1-A9 already Confirmed), but this is the first STANDING live render
  of the classic kit. Record the explicit disposition: rows reviewed, none change status, and note that A3
  (parity) / A4 (static-map no-key) / A5 (build-optional classic assets) are now corroborated by a standing
  deployment rather than an ephemeral activation — as grounded partial reinforcement, NOT a status flip
  (they are already Confirmed).

- **Diagrams**: `[]` — a deployment changes no diagram. Skip.

- **Index fields**: advance `current_phase` to `8` (if not already); set `next_task` to `skt-8-3` (its deps
  skt-8-1 + skt-8-2 will both be passed). Set skt-8-2 `status: passed`, clear `last_failure_reason`.

- **Commit message**: `[skt-8-2]: chore - Provision free site showcase (starterkit-classic), seed + verify live`
  (`chore` — this is a deployment/ops task, no production code). Body: name the new DB, the local gitignored
  `.env` repoint, the importer seed, and the live twelve-section verification; leave Co-Authored-By as the
  literal `{orchestrator will substitute}` placeholder.

Write your process reflection to `handoffs/process-reflection-documentation.md` and return the
documentation-result handoff (`.context/praxis/templates/handoff/documentation-result.md`).
