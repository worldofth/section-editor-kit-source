# Review Fix: Phase 2

## Decisions Honoured

- **Decision 1**: REQUEST_CHANGES (scope: fix M1, M4, L1, L3; acknowledge M2; defer M3 and L2)
- **Decision 2**: no lesson-index edits (reviewer's Section 2 recommended none; human approved)
- **Decision 3**: all five template catalogue recommendations approved and applied

## Code Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1 — Task-level `deviations:` array empty | Medium | Fixed | Appended D1–D5 entries to `tasks[mwpr-2-1].deviations` in `tasks/index.yaml`. Each entry includes `description` (lifted from session-003.md), `pre_approved: false`, `budget_counted: true`, plus `notes` for the four entries (D2/D3/D4/D5) that record out-of-Phase-2-scope rationale. Verified via the new mechanical check (`rg '^\s*deviations: \[\]' tasks/index.yaml` — mwpr-2-1 no longer appears). |
| M2 — Co-Authored-By overwrite | Medium | Acknowledged | Per human-decision: orchestrator commit-time substitution is expected behaviour; no code change. Surface addressed structurally via Template Recommendation 4 (placeholder pattern in documentation templates). |
| M3 — Host-path symlink mismatch | Medium | Deferred | Per human-decision: pre-existing inherited behaviour tied to D2 docker-compose volume-mount gap. Fix when D2 is addressed as a follow-on infrastructure work-stream, not in Phase 2 review-fix. |
| M4 — Deviation budget overrun (5 vs ~1) | Medium | Fixed | Added a "Retrospective acknowledgement — Phase 2 overrun" subsection to `project-plan.md`'s Deviation Budget section, naming the proximate cause (docker-layout drift across ~3 dimensions: per-site `.env` paths, narrower mount scope, missing nginx include directive) and recommending Phase 3 re-read the docker-compose and nginx default.conf files before pinning argument shapes. The acknowledgement frames the overrun as a signal (per `expected_per_10_tasks` reflection-instrument semantics), not a failure. |
| L1 — DB-credential fallback warning | Low | Fixed | `scripts/worktrees/db.sh`: replaced the silent `${MYSQL_USER:-root}` / `${MYSQL_ROOT_PASSWORD:-mysql8}` fallbacks with explicit `if [ -z "${VAR:-}" ]` guards that emit a `[db] WARNING: using default <KEY> '<value>' (env var not set)` log line when the fallback fires. The check uses the `:-` pattern inside the test so that an unset variable under `set -u` does not abort. Swept all other scripts under `scripts/worktrees/` for similar `${MYSQL_*:-default}` fallback shapes — only `db.sh` matches. |
| L2 — mysqldump pipeline safety | Low | Deferred | Per human-decision: non-blocking; defer to a follow-on housekeeping task or post-smoke-test. |
| L3 — Literal `<APP_URL>` token | Low | Fixed | The literal token lives in `scripts/worktrees/create-docker.sh:38` (human-decision named `wp-setup.sh` but the only matching occurrence in the codebase is in `create-docker.sh`; review report confirms). Added an `APP_URL` read from `docker/${FROM}-site/.env` and interpolated it into the success message. Falls back to a worktree-name-only message when `APP_URL` cannot be read, so the success log never carries a literal token. |

## Deferred Findings

| Finding | Severity | Reason |
|---------|----------|--------|
| M2 | Medium | Acknowledged — orchestrator commit-time substitution is expected (template catalogue recommendation 4 addresses the structural pattern) |
| M3 | Medium | Deferred to D2-tied infrastructure follow-on (docker-compose volume mounts, host vs container path roles) |
| L2 | Low | Deferred to a runtime-robustness follow-on (capture dump to temp file with size check before applying) |

## Lesson Changes Applied

None. Per Decision 2, no lesson-index edits were performed (reviewer recommended none, human approved). `refactors-replace` and `sweep-table-in-handoff` both performed as intended and warrant no weight adjustment.

## Template Catalogue Changes Applied

1. **`templates/generator/refactor.md`** — added a new "Docker-Layout / Volume-Mount Audit (Shell-Script Refactors Touching Container Interactions)" subsection inside the "Deletion List as Authorisation Contract" section, instructing generators to audit docker-compose `volumes:` blocks before pinning container-side paths. Worked example cites mwpr-2-1 D2.

2. **`templates/evaluator/prompt.md`** — added an "Iteration N>1 — untracked files in newly-created directories" paragraph to the "Viewing Generator Changes" section. Names the failure mode (`git diff HEAD` returns empty for untracked files), the diagnostic (`git status` first), and the resolution (direct Read against the iteration-N handoff's named files). Worked example cites mwpr-2-1 iteration-2.

3. **`templates/documentation/deviation.md`** — added a "Mechanical Verification — Task-Level Array Population" subsection to Step 4 (Record the Deviation). Names the mechanical check (`rg '^\s*deviations: \[\]' tasks/index.yaml` + task-not-in-output verification), the per-deviation table walk, and the worked example (mwpr-2-1 M1). This is the headline item per human-decision.

4. **`templates/documentation/deviation.md` and `templates/documentation/standard.md`** — replaced the Co-Authored-By guidance in Step 6 / Step 5 (respectively) so the documentation step writes a literal `{orchestrator will substitute}` placeholder rather than the documentation agent's own model identity. The rationale paragraph explicitly names the failure pattern (orchestrator substitution overwrites the populated value, creating audit-trail mismatch) and frames the placeholder as the canonical source.

5. **`templates/evaluator/prompt.md`** — added a new "Orphan-Reference Sweep (Deletion-Driven Refactor Tasks)" subsection in Phase 3 (Qualitative Code Review), placed immediately before the existing Subprocess-Injection Audit. Names the canonical invocation form (`rg --no-ignore --hidden -F '<name>' -l '${PROJECT_ROOT}'`), explains each flag's role, names the three categorisation buckets (audit-trail / explicitly-exempted / living caller), and cites mwpr-2-1 evaluator as the worked example.

**Composition diagram sync**: reviewed `templates/composition-diagram.md` — no changes needed. All four edited templates (`generator/refactor.md`, `evaluator/prompt.md`, `documentation/deviation.md`, `documentation/standard.md`) are already listed and described in the diagram (lines 114, 555, 735, 741 and the Template Reference list). The edits are pattern additions inside existing templates, not new files, renames, removals, or material purpose/applicability changes. The diagram's Suited For lists and selection guidance remain accurate.

## Validation

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` (tsc -b --noEmit), exit 0, no output |
| Lint | PASS | `npm run lint` (eslint .), exit 0, no output |
| Test | PASS | `npm run test --`, 112 files, 1777 tests, all passed, 19.80s wall-clock |
| Shell syntax (db.sh) | PASS | `bash -n scripts/worktrees/db.sh`, exit 0 |
| Shell syntax (create-docker.sh) | PASS | `bash -n scripts/worktrees/create-docker.sh`, exit 0 |
| YAML syntax (tasks/index.yaml) | PASS | Python `yaml.safe_load` round-trips cleanly |
| M1 mechanical check | PASS | `rg '^\s*deviations: \[\]' tasks/index.yaml` shows 12 empty arrays — `mwpr-2-1` is NOT among them (confirmed via `awk` mapping of empty entries back to task IDs) |

All gates remain green. No regressions introduced by the fixes.

## Code Remediation Summary

The remediation applied four code-surface fixes plus the project-plan retrospective acknowledgement, and updated four template files to harden the patterns that surfaced as findings.

**M1 fix** populated `tasks[mwpr-2-1].deviations` with five entries (D1–D5) lifted from `progress/session-003.md`'s "Deviations from plan" section, in the canonical shape (`description`, `pre_approved: false`, `budget_counted: true`, plus `notes` for the four entries that record out-of-Phase-2-scope rationale). The audit-trail integrity gap — `meta.deviation_tracking.current_count: 5` while the per-task array sat at `[]` — is closed. Future audits reading the per-task array now see the same five deviations the meta-counter advertises.

**M4 fix** added a "Retrospective acknowledgement — Phase 2 overrun (5 actual vs ~1 anticipated)" subsection to `project-plan.md`'s Deviation Budget section. The acknowledgement names each deviation, attributes the overrun to docker-layout drift across approximately three dimensions, and frames the magnitude as a signal rather than a failure per the `expected_per_10_tasks` reflection-instrument semantics. The recommendation for Phase 3 (re-read `docker/{premium,free}-site/docker-compose.yml` and `nginx/default.conf` before pinning Makefile-target argument shapes) is recorded so the same drift does not re-surface.

**L1 fix** to `scripts/worktrees/db.sh` replaced the silent `${MYSQL_USER:-root}` and `${MYSQL_ROOT_PASSWORD:-mysql8}` fallbacks with explicit `if [ -z "${VAR:-}" ]` guards that emit a `[db] WARNING: using default <key> '<value>' (env var not set)` line when the fallback fires. The `:-` inside the test ensures unset variables under `set -u` do not abort the script before the warning. Swept all other scripts under `scripts/worktrees/` for the same fallback shape — only `db.sh` uses it, so the sweep is bounded.

**L3 fix** to `scripts/worktrees/create-docker.sh` reads `APP_URL` from `docker/${FROM}-site/.env` (the same per-site env-file pattern wp-setup.sh and nginx.sh already use) and interpolates it into the final success message. Falls back to a worktree-name-only success message when `APP_URL` cannot be read, so the user-facing log never carries the literal `<APP_URL>` token. The human-decision named `wp-setup.sh`; the actual literal token lives only in `create-docker.sh:38` per the review report and a fresh `rg` sweep — the fix lands where the token exists.

**Template catalogue updates** addressed the five Section 3 recommendations as written:

- `generator/refactor.md` gained the docker-layout/volume-mount audit guidance, with the mwpr-2-1 D2 worked example. The pattern lives inside the "Deletion List as Authorisation Contract" section because both patterns are about pre-flight reality checks before authoring the refactor's load-bearing code.
- `evaluator/prompt.md` gained two new pattern notes: (a) the iteration-N>1 untracked-files gotcha in the "Viewing Generator Changes" section, and (b) the orphan-reference sweep canonical invocation form as a new Phase 3 subsection. Both name worked examples from mwpr-2-1.
- `documentation/deviation.md` gained the mechanical verification step for the task-level `deviations:` array population — the headline item per the human-decision. The check is a single `rg` invocation + per-deviation table walk; the worked example explicitly cites the M1 failure mode the fix prevents.
- Both `documentation/deviation.md` and `documentation/standard.md` had their Co-Authored-By guidance rewritten to use a literal `{orchestrator will substitute}` placeholder, with a rationale paragraph that names the failure pattern (orchestrator commit-time substitution overwriting the documentation step's populated value) and the cleaner alternative (keep the placeholder, let the orchestrator be the canonical source).

The composition diagram was reviewed and confirmed unchanged: all four edited templates were already catalogued; the edits are pattern additions inside existing templates, not new files or material purpose changes.

All validation gates remain green after the changes: type-check, lint, and the full test suite (1777 tests across 112 files) pass; both modified shell scripts pass `bash -n` syntax check; the updated `tasks/index.yaml` parses cleanly via `yaml.safe_load`; and the new mechanical check from the deviation template's hardened Step 4 confirms `mwpr-2-1` is no longer among the tasks whose `deviations:` array is empty.
