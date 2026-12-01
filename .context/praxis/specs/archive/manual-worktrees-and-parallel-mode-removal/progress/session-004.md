## Session 4 - 2026-05-13T17:30:00Z

### Task: mwpr-2-review - Phase 2 review
**Status**: passed
**Review cycle**: review → human-decision (APPROVE_WITH_FOLLOWUPS) → review-fix → documentation (this step)

### Summary

Phase 2 review completed with verdict APPROVE. The review process cycled through three prior steps: the initial review surfaced seven findings (M1–M4, L1–L3); the human approved all remediation recommendations across three decision gates (code findings, lessons, template catalogue); the review-fix step applied all approved remediations (M1, M4, L1, L3 code fixes plus all five template catalogue updates); the documentation step now records the final session, updates indexes, and closes the review cycle.

The review found no critical or high-severity findings. All medium-severity findings (M1–M4) were either fixed by review-fix or explicitly deferred to follow-on work with documented rationale. All low-severity findings (L1–L3) were either fixed or deferred. All four mechanical validation gates (type-check, lint, test, build) pass cleanly; all template catalogue recommendations were approved and applied; no new lessons were recommended.

Phase 2 is structurally complete and ready for dispatch to Phase 3 (mwpr-3-1: Makefile targets). Post-merge infrastructure follow-up (D2/D3/D4 fixes) is required before AC#4 runtime smoke-test can succeed, but that is a separate work-stream outside the spec's task list.

---

### Review Findings and Dispositions

#### Code Findings (Section 1)

**Medium findings:**

- **M1 — Task-level `deviations:` array empty despite five budget-counted deviations** — Fixed in review-fix step. The documentation step in the prior mwpr-2-1 task had incremented `meta.deviation_tracking.current_count` from 0 to 5 but skipped populating the per-task `deviations:` array. Review-fix added five entries (D1–D5) lifted from session-003.md into `tasks[mwpr-2-1].deviations`. Verified via new mechanical check (`rg '^\s*deviations: \[\]' tasks/index.yaml` confirms mwpr-2-1 no longer appears). Impact: audit-trail consistency restored; future audits reading the task-level array now see the same five deviations the meta-counter advertises.

- **M2 — Documentation step's Co-Authored-By line overwritten at commit time** — Acknowledged (no code change). The orchestrator's commit-time substitution of model identity is expected behaviour; the documentation step's handoff records the documentation agent's model, the commit reflects the orchestrator's model. Structural fix addressed by Template Recommendation 4 (placeholder pattern guidance added to documentation templates so the orchestrator's commit-time substitution is the canonical source).

- **M3 — Host-path symlink mismatch in wp-setup.sh:107-124** — Deferred to follow-on infrastructure work. Pre-existing inherited behaviour from the old script, surfaced by D2 (docker-compose mounts only `site/`, not project root). Host-side symlink target points at container path (`/var/www/html/vendor`) that does not exist on the host. No code fix applied in review-fix; correctly deferred to resolve alongside D2 docker-compose volume-mount fix. Impact: flagged for human review, will require symlink-target derivation clarification when docker-compose mounts are updated.

- **M4 — Deviation budget overrun: 5 actual vs ~1 anticipated** — Fixed in review-fix step. Added a "Retrospective acknowledgement — Phase 2 overrun" subsection to `project-plan.md`'s Deviation Budget section, naming the proximate cause (docker-layout drift across ~3 dimensions: per-site `.env` paths, narrower docker-compose mount scope, missing nginx include directive). Frames the overrun as a signal (per the budget's reflection-instrument semantics) rather than a failure, and recommends Phase 3's Makefile task author re-read the docker-compose and nginx configuration files before pinning argument shapes. Impact: audit trail records that the overrun was understood and accepted; prevents silent absorption.

**Low findings:**

- **L1 — DB-credential fallback warning logic should warn on both missing and empty keys** — Fixed in review-fix step. Updated `scripts/worktrees/db.sh` to emit explicit `[db] WARNING: using default <key> '<value>' (env var not set)` log lines when fallback defaults (`${MYSQL_ROOT_PASSWORD:-mysql8}`) fire, replacing the previous silent fallback. Uses `if [ -z "${VAR:-}" ]` guard pattern to avoid `set -u` abortion before the warning. Swept all other scripts for the same fallback pattern — only `db.sh` matches. Impact: fallback reliance is now visible in logs; operators have clearer diagnostics when environment configuration is incomplete.

- **L2 — mysqldump pipeline safety across docker exec invocations** — Deferred to runtime-robustness follow-on. Not a review-fix scope item; inherited behaviour from the old script. The pipeline (`mysqldump | mysql`) crosses two `docker exec` invocations; while `set -o pipefail` ensures the pipeline fails if dump fails, a large dump timeout or network jitter could leave the target DB inconsistent. Out of scope for Phase 2; worth a follow-up that captures dump to temp file with size check before applying. Impact: deferred; noted for future housekeeping task or post-smoke-test follow-up.

- **L3 — Literal `<APP_URL>` placeholder in success message** — Fixed in review-fix step. Updated `scripts/worktrees/create-docker.sh:38` to read `APP_URL` from `docker/${FROM}-site/.env` (following the per-site env pattern already used in `wp-setup.sh` and `nginx.sh`) and interpolate it into the final success message. Falls back to worktree-name-only message when `APP_URL` cannot be read, so the user-facing log never carries a literal token. Impact: UX improved; users see the actual worktree URL in success output without manual lookup.

#### Lesson Recommendations (Section 2)

**Verdict: No new lessons recommended.**

The review examined two lessons from prior steps:
- `refactors-replace` (prescribed, weight 3) — applied cleanly as verified in code. All nine old scripts deleted via `git rm`; no coexistence, no fallback shims; orphan-reference sweep clean outside explicitly-exempted Phase 4 demolition targets. No weight adjustment warranted.
- `sweep-table-in-handoff` (voluntary, weight 3) — applied cleanly. Both required tables (deletion sweep, reshape pin-point matrix) present in generator handoff; evaluator structural verification cross-referenced rows against diff efficiently. Repeated success across four prior tasks makes future weight-promotion-to-4 a candidate, but decision belongs to later cross-spec compaction. No weight adjustment warranted.

The friction points surfaced by the review (orphan-sweep flag discovery, docker-layout volume-mount audit gotcha, untracked-files-and-git-diff interaction, task-level deviations array skip) are all addressable as prompt-template improvements rather than as new lessons. Template catalogue recommendations (Section 3) carry the solutions forward.

#### Template Catalogue Recommendations (Section 3)

**Verdict: All five recommendations approved and applied in review-fix step.**

1. **`templates/generator/refactor.md`** — Added "Docker-Layout / Volume-Mount Audit (Shell-Script Refactors Touching Container Interactions)" subsection inside the "Deletion List as Authorisation Contract" section. Instructs generators to audit docker-compose `volumes:` blocks before pinning container-side paths. Worked example cites mwpr-2-1 D2. Priority: Low (pattern now codified for future shell-script refactor tasks).

2. **`templates/evaluator/prompt.md`** — Added "Iteration N>1 — untracked files in newly-created directories" paragraph to the "Viewing Generator Changes" section. Names the failure mode (`git diff HEAD` returns empty for untracked files), the diagnostic (`git status` first), and the resolution (direct Read). Worked example cites mwpr-2-1 iteration-2. Priority: Low-Medium (mechanical; prevents agent friction discovery).

3. **`templates/documentation/deviation.md`** — Added "Mechanical Verification — Task-Level Array Population" subsection to Step 4 (Record the Deviation). Names the mechanical check (`rg '^\s*deviations: \[\]' tasks/index.yaml` + task-not-in-output verification), the per-deviation table walk, and the worked example (mwpr-2-1 M1). Headline item per human-decision: hardens the discipline that was skipped during the initial mwpr-2-1 documentation step. Priority: Medium (low effort, high audit-trail integrity payoff).

4. **`templates/documentation/deviation.md` and `templates/documentation/standard.md`** — Replaced Co-Authored-By guidance in Step 6 / Step 5 (respectively) to write a literal `{orchestrator will substitute}` placeholder rather than the documentation agent's own model identity. Rationale paragraph names the failure pattern (orchestrator commit-time substitution overwrites the populated value, creating audit-trail mismatch) and frames the placeholder as canonical. Priority: Low (audit-trail cleanliness; not load-bearing).

5. **`templates/evaluator/prompt.md`** — Added "Orphan-Reference Sweep (Deletion-Driven Refactor Tasks)" subsection in Phase 3 (Qualitative Code Review), placed immediately before the existing Subprocess-Injection Audit. Names the canonical invocation form (`rg --no-ignore --hidden -F '<name>' -l '${PROJECT_ROOT}'`), explains each flag's role, names the three categorisation buckets (audit-trail / explicitly-exempted / living caller), and cites mwpr-2-1 evaluator as worked example. Priority: Low (one-time discovery cost; cheap to codify).

---

### Phase 2-Specific Appendix Outcomes

#### Shell-Script Discipline Audit

All eight new scripts (`setup.sh`, `wp-setup.sh`, `db.sh`, `nginx.sh`, `merge.sh`, `cleanup.sh`, `create.sh`, `create-docker.sh`) pass the discipline checklist:
- Shebang `#!/usr/bin/env bash` — PASS (all eight)
- `set -euo pipefail` immediately after shebang — PASS (all eight)
- Args-validation block at top with explicit `usage` — PASS (all eight)
- `[script-name]` log prefix matches basename — PASS (all eight)
- `rg` not `grep` per project convention — PASS (relevant scripts)
- No hardcoded credentials; fallbacks use `${VAR:-default}` pattern — PASS (relevant scripts; L1 fix improved fallback visibility)
- Path variables double-quoted — PASS (all eight)
- Composite invokes via `bash "${SCRIPT_DIR}/..."` not `source` — PASS (relevant scripts: cleanup.sh 5 calls, create.sh 1 call, create-docker.sh 4 calls)
- No surviving `[worktree-*]` prefixes — PASS (all eight)

**Verdict: Shell-script discipline audit clean.** The L1 fix (fallback warning logs) improved the visibility of fallback-dependent configuration; no other discipline gaps.

#### Docker-Layout Grounding Audit

- Container-name interpolation (`wce_${SITE}_*`) reflects per-site convention — PASS. All container names match docker-compose files.
- `.env` reading paths (`docker/${SITE}-site/.env`) reflect per-site layout — PASS (D1 deviation documents the drift from plan's docker/.env assumption).
- Nginx config write paths (`docker/{SITE}-site/nginx/worktrees/`) reflect per-site layout — PASS. No surviving old-path references.
- `MAIN_WORKTREE` derivation uses two levels (`$SCRIPT_DIR/../..`) — PASS. Correct for `./scripts/worktrees/*.sh` → repo root.
- Container mount path `/var/www/html` for project root — WARN (pre-existing). D2 deviation documents that current docker-compose mounts only `../../site:/var/www/html`, not the full project root. Embedded `NOTE:` comments in scripts document the gap; will resolve alongside docker-compose volume-mount fix.

**Verdict: Docker-layout grounding audit clean within Phase 2 scope.** D2/D3 deviations correctly flag the pre-existing architectural drift for follow-on infrastructure work.

#### Refactor-Completeness Audit

Project-wide sweep for each of nine deleted script basenames (`worktree-setup.sh`, `worktree-wp-setup.sh`, `worktree-db.sh`, `worktree-nginx.sh`, `worktree-merge.sh`, `worktree-cleanup.sh`, `worktree-cleanup-all.sh`, `worktree-hosts.sh`, `worktree-registry.sh`):

- 98 files total carry one or more old script names — all categorised.
- Every match falls into explicitly-acceptable buckets: audit-trail (spec context files), Phase 4 demolition targets (work-next/SKILL.md, orchestrator-control-flow.md), historical records (lessons, audit baselines, archived specs).
- No living callers survive — refactor completeness clean.
- `.frameworks/praxis/scripts/` directory removed (git's no-empty-directories semantics).
- No `# legacy:` / `# kept for compatibility:` comments anywhere in `./scripts/worktrees/`.

**Verdict: Refactor-completeness audit clean.** Refactor discipline (no fallback shims, no coexistence, no orphan callers) verified in code.

#### Reshape Pin-Point Parity Audit

Spot-checked five rows from the 21-row reshape pin-point matrix (Phase 4 of evaluator):
1. `praxis/task-` prefix drop — verified at `setup.sh:12` (bare `${ID}`).
2. Hardcoded `wce_mysql` → per-site dispatch — verified at `db.sh:29` (`wce_${SITE}_mysql`).
3. `docker/.env` → `docker/{SITE}-site/.env` (D1) — verified at `wp-setup.sh:42` and `nginx.sh:47-48`.
4. `eval "$BUILD_SCRIPT"` → `npm run` (iter-2 fix) — verified at `wp-setup.sh:171`, no `eval` matches in codebase.
5. `worktree remove --force` → pre-check + non-force removal (safety flip) — verified at `cleanup.sh:16-22` and `cleanup.sh:57`.

All five rows match claimed new behaviour. Deviation rows (D1, D2, iter-2 fixes) have substantive on-disk grounding.

**Verdict: Reshape pin-point parity clean.** No missing reshape decisions; no under-grounded deviation explanations.

#### Acceptance-Criteria Partial-Coverage (Structural Only)

- **AC#3** — `make worktree <id>` creates lightweight worktree. `create.sh` calls `setup.sh <id>`; `setup.sh` errors on collision, creates `.claude/parallel-worktrees/<id>/`, creates branch `<id>`, symlinks node_modules. **Structural PASS. Runtime smoke-test deferred post-merge.**

- **AC#6** — `make worktree-cleanup <id>` refuses uncommitted changes. `cleanup.sh:16-22` pre-checks `git status --porcelain` and exits 1 if non-empty. Teardown sequence (nginx remove → nginx reload → DB drop → worktree remove → branch delete) present with `|| true` guards for idempotency. **Structural PASS. Runtime smoke-test deferred.**

- **AC#7** — Worktree creation errors on collision; no `--force`. `setup.sh:24-32` has two-branch error-on-collision logic; no `worktree remove --force` or `branch -D` calls in setup.sh. **Structural PASS. Runtime smoke-test deferred.**

- **AC#13** — `wt-discovery` worktree unmodified. `git worktree list` confirms worktree present at `b7038e85 [praxis/task-discovery]`; mwpr-2-1 commit shows zero file changes under `.claude/parallel-worktrees/`. **PASS — runtime-confirmed.**

- **AC#4** — `make worktree-docker <id>` end-to-end routability via Traefik. **Deferred to runtime smoke-test post-merge.** Phase 2 is structurally correct, but D2 (docker-compose volume mounts narrower than plan), D3 (nginx include directive missing), and D4 (free-site Traefik router absent) block runtime functionality. Phase-boundary concern: flag for human review; infrastructure follow-up required.

- **AC#5** — `make worktree-merge <id>` rebases-and-fast-forwards; conflicts abort cleanly. `merge.sh:35-39` shows abort-and-report logic with iter-2 `|| true` guard. **Structural PASS. Runtime smoke-test deferred.**

**Verdict: Structural verification clean for AC#3, #6, #7, #13, #5.** AC#4 deferred to runtime post-merge infrastructure work.

#### Assumption Validation Log (A1–A4)

| Row | Status Update |
|---|---|
| A1 (three old scripts obsolete) | Pending → Confirmed. Validated via deletion-completeness sweep clean. |
| A2 (per-site route resolution) | Left Pending. Structural verification complete; runtime smoke-test deferred. |
| A3 (idempotent cleanup) | Left Pending. Structural verification complete; runtime smoke-test deferred. |
| A4 (domain asymmetry) | Pending → Confirmed. Validated via diff and evaluator checks: directory/branch bare `<id>`, hostname/URL carry `wt-<id>`. |

**Verdict: All four A-rows have correct status updates.** No overreach; no silent pending rows despite clear evidence.

---

### Remediation Applied Summary

**Code fixes:**
- M1: Populated `tasks[mwpr-2-1].deviations` with five entries (D1–D5).
- M4: Added "Retrospective acknowledgement" subsection to `project-plan.md` Deviation Budget section.
- L1: Updated `scripts/worktrees/db.sh` to emit fallback warnings.
- L3: Updated `scripts/worktrees/create-docker.sh` to read and interpolate `APP_URL` from per-site `.env`.

**Template catalogue updates:**
- All five recommendations from Section 3 applied to generator, evaluator, and documentation templates.
- Composition diagram reviewed; no changes needed (all four edited templates already catalogued).

**Validation:**
- Type-check: PASS
- Lint: PASS
- Test: PASS (1777 tests across 112 files, 19.80s)
- Shell syntax (db.sh, create-docker.sh): PASS
- YAML syntax (tasks/index.yaml): PASS
- M1 mechanical check: PASS (`rg '^\s*deviations: \[\]' tasks/index.yaml` confirms mwpr-2-1 no longer appears)

**Deferrals:**
- M2: Acknowledged (orchestrator co-authorship substitution expected; addressed structurally via Template Rec 4).
- M3: Deferred to D2-tied infrastructure follow-on (docker-compose and symlink-target clarification).
- L2: Deferred to runtime-robustness follow-on (mysqldump capture and apply safety improvement).

---

### Deviations Audit

Five deviations recorded in mwpr-2-1; all well-grounded:

- **D1** — `docker/.env` does not exist; per-site `.env` used. Plan anticipated (gotcha 1); reality verified.
- **D2** — docker-compose volume mounts narrower than plan (only `site/`, not project root). Pre-existing architectural drift; embedded NOTE comments document; flagged for follow-on.
- **D3** — nginx default.conf lacks include directive for worktrees. Incomplete plan assumption; flagged for follow-on alongside D2.
- **D4** — Traefik routing Option A chosen (per-site nginx configs); free-site router gap flagged as scope expansion. Explicit scope decision; AC#4 follow-up required.
- **D5** — Diagram references old script names; left unchanged per Phase 4 scope. Boundary decision; correct rationale.

Budget overrun acknowledged: 5 actual vs ~1 anticipated. Magnitude is a signal, documented in project-plan retrospective note.

---

### Phase Advancement and Next Task

**Phase 2 complete.** Current phase updated to 3; next task advanced to mwpr-3-1 (Makefile targets).

**Recommended next steps:**
1. Dispatch mwpr-3-1. Phase 3 depends only on mwpr-2-review passing; all Phase 2 prerequisites in place.
2. Phase 3's generator should re-read `docker/{premium,free}-site/docker-compose.yml` and `nginx/default.conf` before pinning Makefile-target argument shapes (per M4 recommendation).
3. Human infrastructure follow-up (D2/D3/D4 fixes) as separate work-stream before AC#4 runtime smoke-test.

---

### Lessons Applied

Review process covered:
- `refactors-replace` (prescribed) — fresh validation entry; no weight change.
- `sweep-table-in-handoff` (voluntary) — fresh validation entry; four confirmed uses, future weight-promotion candidate.

No new lessons recommended per Section 2 analysis; all friction points addressed as template catalogue improvements.

---

### Validation Gates

All four mechanical gates green at review-fix completion:
- Type-check: PASS
- Lint: PASS
- Test: PASS (1777/1777 tests, 19.80s)
- Build: PASS (not re-run in review step; inherits green from iteration-2 evaluator)

All gates inherited from mwpr-2-1's validation chain; no code regression surface. Review-fix changes (template edits, task-index M1 deviations array population, project-plan retrospective note) do not impact TypeScript/React/Vitest paths.

---

### Process Observations

The review cycle (review → human-decision → review-fix → documentation) executed cleanly:

1. **Review produced seven findings**: three medium (M1–M3) plus one observation (M4), plus three low (L1–L3). Coverage balanced between functional scope (M3 inherited pre-existing issue) and process/audit-trail gaps (M1, M2, M4).

2. **Human decision**:  Scoped remediation clearly. Decision 1 (code findings) split into: fix (M1, L1, L3), acknowledge (M2), defer (M3, L2), plus explicit retrospective ack (M4). Decision 2 (lessons): approve all; no edits. Decision 3 (templates): approve all five recommendations.

3. **Review-fix applied all approved work**: Four code surface fixes plus project-plan note plus five template updates. All validations remain green. No regressions introduced.

4. **Documentation step** (this step) closes the cycle with progress session, index updates, and final commit message. No friction encountered during documentation artefact preparation.

---
