# Documentation — skt-8-3: premium-site standing STYLED deployment

You are the documentation step for skt-8-3. Follow `.context/praxis/templates/documentation/deviation.md`
in full; this file records only the task-specific choices. You do NOT modify source/infra, run tests, or run
any git command.

Context specific to this task:

- **Session**: write the next `session-NNN.md` in flowing prose. Record the premium runbook actually
  executed (new DB `wordpress_premium_showcase`, `.env` repoint, container recreate, `wp core install`, the
  Sage BUILD against `themes/starterkit`, free + pro + `starterkit` activation, permalinks, importer run + its
  counts, the live STYLED twelve-section render). Ground it in the generator + evaluator handoffs and the
  screenshots. Note the deployment was LEFT RUNNING and that the `.env` repoint is a local gitignored change.

- **Deviations**: record what the generator reported. The fixture-isolation inversion is a settled design
  choice (`pre_approved: true, budget_counted: false`). The build-against-the-renamed-theme mechanism (the
  Makefile targets are pinned to `themes/sage`, so the build ran against `themes/starterkit` directly) is a
  likely deviation — record it with its rationale. Any deployment gotcha absorbed in scope is descriptive
  audit trail unless it was a genuine runtime plugin/theme bug fix (then `budget_counted: true`). Populate
  BOTH the task-level array and the meta counter per the template's mechanical-verification step.

- **Files Changed split (Step 3c awareness)**: BOTH `docker/premium-site/.env` AND the Sage `starterkit`
  theme's rebuilt `public/` assets are gitignored/local (the Sage theme's `.gitignore` blanket-excludes
  `/public/*` — A5's committed-assets decision covers only the CLASSIC theme, not this Sage theme), so
  neither is in the commit. The git-tracked changes are just the task-folder handoffs + spec indexes +
  session. State the local/gitignored `.env` AND `public/` build in the session prose so the deployment's
  full scope is legible from the audit trail even though `git log` shows neither.

- **Assumption Validation Log**: run the preflight (`rg -n 'Assumption Validation Log' {spec_path}/spec.md`).
  The AVL is present. No NEW row closes (A1-A9 already Confirmed). Record the explicit disposition: rows
  reviewed, none change; note that this is the first STANDING STYLED deployment of the flagship Sage kit and
  that A3 (parity) / A4 (static-map no-key) are corroborated live on the premium engine — as grounded
  reinforcement, NOT a status flip.

- **Diagrams**: `[]` — a deployment changes no diagram. Skip.

- **Index fields**: advance `current_phase` to `8` (if not already); set `next_task` to `skt-8-review` (its
  deps skt-8-1 + skt-8-2 + skt-8-3 will all be passed). Set skt-8-3 `status: passed`, clear
  `last_failure_reason`. Note that all three Phase 8 implementation tasks are now complete — the phase-review
  task is next.

- **Commit message**: `[skt-8-3]: chore - Provision premium site showcase (starterkit Sage, built), seed + verify live`
  (`chore` — deployment/ops; the git-tracked change is only the task-folder artefacts + indexes — the `.env`
  and the Sage `public/` build are both local/gitignored). Body:
  name the new DB, the local gitignored `.env` repoint, the Sage build against `themes/starterkit`, the
  importer seed, and the live STYLED twelve-section verification; leave Co-Authored-By as the literal
  `{orchestrator will substitute}` placeholder.

Write your process reflection to `handoffs/process-reflection-documentation.md` and return the
documentation-result handoff (`.context/praxis/templates/handoff/documentation-result.md`).
