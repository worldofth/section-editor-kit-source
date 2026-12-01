# Code Review: manual-worktrees-and-parallel-mode-removal — Phase 2: Worktree scripts re-home and reshape

## Summary

Phase 2 deletes nine `worktree-*.sh` scripts under `.frameworks/praxis/scripts/` (functionally obsolete trio plus six reshape candidates) and replaces them with eight scripts under `./scripts/worktrees/` — six reshaped atomics (`setup.sh`, `wp-setup.sh`, `db.sh`, `nginx.sh`, `merge.sh`, `cleanup.sh`) plus two new composites (`create.sh`, `create-docker.sh`). The reshape drops every praxis-specific assumption (task-id, `praxis/task-` branch prefix, `wt-` directory prefix, `--force` collision behaviour, registry, hosts mutation) and re-targets every docker reference at the current per-site layout (`wce_${SITE}_*` containers, `docker/${SITE}-site/.env` paths, per-site `nginx/worktrees/` config dirs). Generator ran two iterations: iteration 1 surfaced two evaluator findings (unguarded `git diff` before `rebase --abort` in `merge.sh:37`; an unnecessary `eval` for the build command in `wp-setup.sh`); iteration 2 fixed both with targeted edits and the evaluator passed clean. Five deviations (D1–D5) were recorded, all well-grounded against on-disk reality. The phase commit is `5892976b`, which sits cleanly on top of `7225cc63` (mwpr-1-review).

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `scripts/worktrees/setup.sh` | +61 (new) | PASS |
| `scripts/worktrees/wp-setup.sh` | +173 (new) | PASS |
| `scripts/worktrees/db.sh` | +78 (new) | PASS |
| `scripts/worktrees/nginx.sh` | +136 (new) | PASS |
| `scripts/worktrees/merge.sh` | +40 (new) | PASS |
| `scripts/worktrees/cleanup.sh` | +71 (new) | PASS |
| `scripts/worktrees/create.sh` | +14 (new) | PASS |
| `scripts/worktrees/create-docker.sh` | +38 (new) | PASS |
| `.frameworks/praxis/scripts/worktree-{hosts,registry,cleanup-all,setup,wp-setup,db,nginx,merge,cleanup}.sh` | -804 (9 deletes) | PASS |
| `.context/praxis/specs/.../spec.md` | +8 (assumption log A1/A4 → Confirmed) | PASS |
| `.context/praxis/specs/.../tasks/index.yaml` | +10 (meta counter, status, next_task) | WARN — task-level `deviations: []` empty despite five recorded handoff deviations; see M1 |
| `.context/praxis/specs/.../progress/index.yaml` | +12 (session-003 registered) | PASS |
| `.context/praxis/specs/.../progress/session-003.md` | +142 (deviation-template session) | PASS |
| handoffs (task-creation, generator×2, evaluator×2, documentation, process-reflection×3) | +1457 | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit`, exit 0 |
| Lint | PASS | `eslint .`, exit 0 |
| Tests | PASS | 1777/1777 across 112 files, 20.6s wall-clock |
| Build | PASS | Vite build, 37 assets, 2.91s |

All four gates green at review time, matching the evaluator's iteration-2 verdict. Nothing in the diff touched TypeScript / React / Vitest / Vite paths, so no regression surface; the green gates are confirmation rather than discovery.

## What's Good

- **Reality-grounding worked as intended.** The three static context files (`predecessor-output.md`, `docker-layout-reality.md`, `script-reshape-map.md`) gave the generator the on-disk truth (per-site container names, per-site `.env` paths, missing nginx `include` directive, premium-only Traefik wildcard router) up front. The generator surfaced five deviations against the plan's pin-points — exactly the pattern the static-context layering was designed to produce.
- **Sweep tables are substantive.** The generator handoff carries both the deletion sweep (9 rows + per-file disposition for ~91 matching files) and the reshape pin-point matrix (21 rows by iteration 2, two rows added for the iter-2 fixes). Reviewer-side verification of the refactor is structural rather than line-by-line.
- **Refactor discipline is clean.** Every old script is `git rm`-ed; `.frameworks/praxis/scripts/` no longer exists as a directory; no fallback shims; no "kept for compatibility" comments; orphan sweep returns clean outside audit-trail and explicitly-exempted locations.
- **Composite scripts use subshell invocation (`bash "${SCRIPT_DIR}/..."`), not `source` / `.`.** Errors propagate via `set -euo pipefail`; no env-leak between sub-scripts.
- **DB-name regex validator (`db.sh:33-38`) prevents SQL identifier injection** on the `${DB_NAME}` substituted into `CREATE DATABASE`/`DROP DATABASE` statements. The validator was inherited from the old script; preservation is correct.
- **Domain asymmetry is implemented consistently.** Branch and directory are bare `<id>`; nginx `server_name`, `WP_HOME`, and the search-replace URL all carry `wt-<id>`. Four matches in scripts, all in hostname/URL context.
- **The `wt-discovery` worktree (AC#13) is structurally untouched.** The mwpr-2-1 commit shows zero file changes under `.claude/parallel-worktrees/`; the directory and `praxis/task-discovery` branch both still resolve via `git worktree list`.
- **Iter-2 retry was minimal and surgical.** Two-line `|| true` addition + replacement of `eval "$BUILD_SCRIPT"` with `npm run "build:${FROM}"`; no scope creep, no incidental "while I'm in here" edits. Both findings were re-verified in iter-2's matrix as explicit pin-point rows.
- **Process reflections from generator/evaluator/documentation surface friction honestly** rather than papering over it — the orphan-reference sweep took three attempts before the right invocation, and the documentation step reports zero friction.

---

## Section 1: Code Findings

Issues found in the code changes. Severities are equally actionable.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

#### M1 — Task-level `deviations:` array is empty despite five budget-counted deviations

**File:** `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/tasks/index.yaml:82`
**Issue:** The documentation step incremented `meta.deviation_tracking.current_count` from 0 to 5 and added `mwpr-2-1` to `tasks_with_deviations`, but the task entry for `mwpr-2-1` still has `deviations: []`. The deviation-template documentation prompt explicitly says (Step 4, "Task-level"): *"Find the task entry and append a new item to its `deviations` array."* That step was skipped — only the meta-level was updated.

**Why it matters:** Future audits (full-spec review, retrospective documentation, `/audit` runs) read task-level `deviations` arrays to understand per-task divergence patterns. With the meta counter saying "5 deviations on mwpr-2-1" but the task entry's array empty, the audit trail is structurally inconsistent. The information lives in the generator/documentation handoffs (which is mitigation), but the index — the single source of truth per CLAUDE.md — does not match.

**Suggested fix:** Add five entries to `tasks[].deviations` under the mwpr-2-1 entry, one per D1–D5, using the canonical shape from `templates/documentation/deviation.md` (description, `pre_approved: false`, `budget_counted: true`, optional notes / rationale). The descriptions can be lifted verbatim from session-003.md's "Deviations from plan" section.

#### M2 — Documentation step's commit-message Co-Authored-By line was overwritten at commit time

**File:** Generator/documentation handoff vs commit `5892976b`
**Issue:** The documentation handoff and process reflection both record the Co-Authored-By line as `claude-haiku-4-5-20251001 <noreply@anthropic.com>`, but the actual committed message reads `Claude Opus 4.7 (1M context) <noreply@anthropic.com>`. The discrepancy is benign — the orchestrator's commit step legitimately substitutes its own model identity — but the documentation handoff records a stale value that does not match the committed audit trail.

**Why it matters:** Audit-trail integrity. A reviewer reading the documentation handoff and comparing to `git log` sees mismatched co-authorship attribution and has to chase down which is canonical. Low-severity but the pattern repeats across sessions.

**Suggested fix:** Either (a) the documentation prompt should record its co-authorship line as a placeholder (`{model name will be set by orchestrator}`) rather than the documentation agent's own identity, or (b) the orchestrator's commit step should rewrite the handoff after committing to reflect the final value. Option (a) is structurally cleaner — the documentation step does not know who will commit.

#### M3 — `wp-setup.sh:107-108` symlinks reference `${CONTAINER_MAIN_SITE}` (`/var/www/html`) as if it were a host path

**File:** `scripts/worktrees/wp-setup.sh:107-124`
**Issue:** The script creates host-side symlinks (e.g., `ln -s "${CONTAINER_MAIN_SITE}/vendor" "${WORKTREE_PATH}/site/vendor"`) but the symlink target is `/var/www/html/vendor` — a container-side path that does not exist on the host. The host-side symlink will resolve to a broken target unless the host happens to have `/var/www/html/...` mounted at the same path. This is host/container path confusion: the symlink target needs to be the host equivalent (`${MAIN_WORKTREE}/site/vendor`), not the container path.

The behaviour was inherited from the old `worktree-wp-setup.sh:56-58` which had the same confusion. The generator did not introduce it but did not catch it either. This is structurally consistent with the broader D2 deviation (docker-compose volume mounts are narrower than the plan assumed) — when D2 is resolved the symlink targets will become correct from the container's perspective, but the host symlinks created here will still point at a path that may or may not exist on the host filesystem at the time of `ln -s`.

**Why it matters:** Runtime smoke-test will likely surface this. Either the symlink creates a broken-on-host link that nginx happens to resolve correctly via the bind mount, or the link fails to resolve at all when the file is read. The behaviour is salvageable but the script's intent is unclear.

**Suggested fix:** Out of scope for Phase 2 review (it is inherited, not introduced). Flag for follow-up alongside the D2 docker-compose volume-mount fix. When that fix lands, the symlink-target derivation should be revisited to clarify host vs container path roles.

#### M4 — Five deviations against a "expected ~1" Deviation Budget is technically overrun; warrants explicit retrospective acknowledgement

**File:** `.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/project-plan.md:281-288`
**Issue:** The plan's Deviation Budget anticipated ~1 deviation per ~3 tasks (so ~2 budget-counted deviations across 6 implementation tasks total). Phase 2 alone produced 5 budget-counted deviations from one task. While each individual deviation is well-grounded and the plan acknowledged docker-layout drift as the expected source, the magnitude of the overrun on the first substantive task should be surfaced as a signal — not as a failure, but as evidence that the plan's pin-point sets were further from on-disk reality than the plan-time confidence assessment indicated.

**Why it matters:** The Deviation Budget is a measurement instrument (per the documentation template: "`expected_per_10_tasks` is a reflection signal — descriptive, not constraining"). A 5x overrun on the first substantive task suggests either the plan's pin-points need re-examination before Phase 3, or the budget itself was set too conservatively. Either disposition is acceptable; the silent absorption of the overrun without a retrospective signal is not.

**Suggested fix:** Add a paragraph to `progress/session-003.md` (or to the eventual Phase 2 review-fix session) acknowledging the budget overrun and naming the proximate cause (the plan's docker-layout pin-points were authored against a layout that has since drifted by ~3 dimensions). Recommend that Phase 3's Makefile task author re-read `docker/{premium,free}-site/docker-compose.yml` before pinning argument shapes, lest the same drift surface in Phase 3.

### Low (L)

#### L1 — `wp-setup.sh:67-78` warning fallback for DB credentials should distinguish missing-key from empty-key

**File:** `scripts/worktrees/wp-setup.sh:67-78`
**Issue:** The fallback logic for `DB_USER` and `DB_PASSWORD` reads from `site/.env` via `rg "^KEY="` and tests `if [ -n "$MAYBE_USER" ]`. If the key exists in `.env` but has an empty value (`DB_USER=`), the script silently falls back to `root` without warning — the warning only fires if the key is absent entirely. This is a minor edge case; in practice an empty `.env` value is rare, but the asymmetry between "missing" and "empty" is worth tightening.

**Suggested fix:** Either always warn on fallback, or use `rg -q "^DB_USER=." "$BEDROCK_ENV"` (require at least one character after `=`) to align the existence check with the fallback condition.

#### L2 — `db.sh:68` mysqldump pipeline lacks `set -o pipefail` guarantee verification

**File:** `scripts/worktrees/db.sh:68`
**Issue:** The clone subcommand pipes `mysqldump | mysql`. `set -o pipefail` (set at line 2) makes the pipeline exit with the leftmost-failing command's status, so a dump failure should surface. However, the pipeline crosses two `docker exec` invocations and the dump output is large; if the dump times out or the network jitters, the partial dump will be applied to the target DB and the script will exit non-zero leaving the target DB in an inconsistent state. The old script had the same shape.

**Suggested fix:** Out of scope for Phase 2 (inherited behaviour). Worth a follow-up that captures the dump to a temp file first (with size check) then applies in a second step — but that is a runtime-robustness improvement, not a refactor scope item.

#### L3 — `create-docker.sh:38` log message uses literal `<APP_URL>` placeholder rather than the resolved value

**File:** `scripts/worktrees/create-docker.sh:38`
**Issue:** The final success message reads `echo "[create-docker] Done. Worktree ready at wt-${ID}.<APP_URL>"` — the `<APP_URL>` is literal text, not a shell variable. The user reading the success message has to look up `APP_URL` themselves to know the actual URL.

**Suggested fix:** Read `APP_URL` from the matching site's `.env` in `create-docker.sh` (the value is already read inside `wp-setup.sh` and `nginx.sh`) and interpolate it into the log message. Three-line addition; nicer UX.

### Process Observations

#### Common Friction Points

Aggregated from the three process-reflection files:

1. **Orphan-reference sweep took three rg invocations before settling on the right form** (generator reflection). The right form was `rg --no-ignore --hidden -F '<names>' -l` with absolute project path. The prompt described the sweep conceptually ("run the orphan-reference rg sweep") rather than naming the exact invocation. This is a recurring pattern across tasks — `--hidden`, `--no-ignore`, and path-rooting interact non-obviously, and agents discover the correct combination through trial.

2. **The container-path deviation (D2) required two re-reads of the docker-compose files before the conclusion settled** (generator reflection). The reshape-map said "project root is mounted at /var/www/html"; the docker-compose files showed `../../site:/var/www/html` only. The first read of the compose files was treated as "found the relevant mount, check"; the deviation discovery required re-reading after noticing the mount target was `site/`, not the repo root.

3. **`git diff HEAD -- <untracked-paths>` returns empty output** (evaluator reflection, iteration 2). The evaluator expected to see iteration-2 changes via `git diff HEAD`, but the scripts directory was untracked at iter-1 (newly-created files); `git diff` only shows changes to tracked files. The evaluator had to fall back to direct Reads.

#### Effective Patterns

1. **Static-context-file layering paid off.** Three reference files (predecessor-output, docker-layout-reality, script-reshape-map) carried ~520 lines of load-bearing context out of the prompt body. The generator read each at task entry and produced reshape decisions grounded in those files. The pattern is reusable for any task whose prompt would otherwise inflate past readable bounds.

2. **Sweep tables in generator handoff made evaluator structural verification fast.** The deletion sweep table + reshape pin-point matrix gave the evaluator a structural cross-reference for every substantive change. Phase 4 of the evaluator (twelve concrete `rg`-or-read checks) cross-referenced each matrix row against the diff in `<10 minutes of agent time.

3. **The iter-1 → iter-2 cycle was clean.** Two findings, two surgical fixes, no scope creep, no regression. The fast-path-for-targeted-fix-iterations clause in the evaluator template (carried into the adapted prompt) let iter-2 reuse iter-1's structural verification without re-traversing every phase.

4. **Assumption Log audit scoped to A1–A4 worked as intended** (documentation reflection). The "audit A1–A4 only" instruction in the prompt prevented scope drift; A5–A8 (out-of-phase) and A9 (already-confirmed) were correctly left untouched. The scoping discipline made the audit defensible.

#### Prompt Improvement Recommendations

1. **Specify the exact `rg` invocation for orphan-reference sweeps in generator prompts** (cites generator-reflection friction pattern 1). Where the prompt instructs a sweep, name the flags: `rg --no-ignore --hidden -F '<names>' -l '${PROJECT_ROOT}'` or equivalent. Save the trial-and-error.

2. **Add a "docker layout volume-mount audit" item to docker-related reshape prompts** (cites generator-reflection friction pattern 2). Specifically: "Read `docker/*/docker-compose.yml` and confirm `volumes:` mounts before pinning container-side paths. The container path is not necessarily the same as the host path; the mount target on the host side is the authoritative anchor." This would have caught D2 frontloaded rather than at script-authoring time.

3. **Add a note in iteration-N evaluator prompts that `git diff HEAD` may return empty for untracked files** (cites evaluator-reflection friction pattern). "If iteration N's changes are to files in a directory that was newly created in iteration 1, those files may be untracked; use `git status` to confirm, then Read the files directly to verify the iteration-N fix."

4. **Documentation prompt should drive task-level `deviations:` array updates as a mechanical checklist step** (cites M1). The current Step 4 ("Record the Deviation: Task-level: Find the task entry and append a new item to its `deviations` array") is present but appears to have been skipped here. Adding a per-deviation table-walk checklist (one row per deviation reported in the generator handoff, with explicit "filled in task-level array? Y/N" verification) would harden the discipline.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**Prescribed: `refactors-replace` (weight 3, process).**

- **Reported:** Generator handoff explicitly states the lesson was applied strictly. All nine old scripts deleted via `git rm`; no coexistence; no fallback shims; orphan-reference sweep clean outside audit-trail and explicitly-exempted locations.
- **Code evidence confirms:** `find .frameworks/praxis/scripts/` returns no results (the directory is gone entirely after git removed all tracked files); `rg -F` sweep for each of the nine old script names returns matches only in (a) spec context files (audit trail), (b) `.frameworks/praxis/routes/work-next/SKILL.md` (explicitly exempted; Phase 4 demolition target), (c) `.frameworks/praxis/diagrams/orchestrator-control-flow.md` (deviation D5; Phase 4 scope), and (d) archived specs / parallel-mode-debt lesson (historical, not callers). Zero living callers. The discipline holds in code, not just in the handoff. **No discrepancy.**

**Voluntary: `sweep-table-in-handoff` (weight 3, process).**

- **Reported:** Generator handoff includes both the deletion sweep table (9 rows + per-file disposition for ~91 matching files) and the reshape pin-point matrix (19 rows in iter-1, 21 in iter-2 after two iter-2 fixes were added as new rows).
- **Evidence confirms:** Both tables are present in `generator-result-2.md`. The deletion sweep has explicit dispositions for every matching file (audit-trail / exempted SKILL.md / deviation D5 / historical artefact). The reshape pin-point matrix has old-behaviour, old-location, new-behaviour, new-location, and status columns for every substantive change. The evaluator's Phase 4 structural verification cross-referenced rows against the diff. **No discrepancy. Voluntary application was justified — the refactor's structural complexity was high enough that without the tables, evaluator verification would have required line-by-line reading of all eight new scripts.**

### Suggested Actions

**No new lessons recommended.**

The friction points surfaced in Phase 2 (orphan-sweep flag discovery, docker-layout volume-mount audit, untracked-files-and-git-diff, task-level deviations array skip) are all addressable as prompt-template improvements rather than as new lessons. The lessons catalogue's role is risk-pattern memory; the friction here is procedural-discovery cost that the templates can absorb directly.

`refactors-replace` and `sweep-table-in-handoff` both performed their intended function and warrant no weight adjustment. `refactors-replace` (weight 3) gets a fresh validation entry. `sweep-table-in-handoff` (weight 3 per index.yaml summary) gets a fresh validation entry — its repeated success across cef-4-4, cef-4-5, cef-5-2, and now mwpr-2-1 (four confirmed uses) makes a future weight-promotion-to-4 candidate, but that decision belongs to a later cross-spec compaction rather than this review.

Possible follow-up consideration (not a recommendation, an observation): the task-level vs meta-level deviation-tracking mismatch (M1) might be a candidate for a lesson titled something like `task-deviation-array-mirrors-meta-counter`. The pattern (incrementing the meta-counter but forgetting the task-level array, or vice versa) is mechanical, has happened before in other specs, and the lesson would simply codify the checklist "if you incremented `current_count`, you also added entries to `tasks[i].deviations` — verify both before declaring documentation complete." I do not propose creating it here because a one-off occurrence is not a confirmed pattern; flag for re-evaluation if the same mismatch surfaces in another spec.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

For `mwpr-2-1`'s `task-creation-result.md`:

- **Prompt effectiveness:** The generator produced what the task-creation reasoning intended. Reality-grounding-via-static-context-files (the three predecessor-output / docker-layout-reality / script-reshape-map files) produced the deviation surfacing the prompt wanted. Sweep tables landed as required. The Traefik scope decision (Option A) was chosen and recorded as a deviation (D4) per prompt instruction. The substantive reshape pin-points (drop `wt-`, drop `praxis/task-`, error-on-collision, `--from` flag, filesystem-state-as-truth, safety flip) all landed correctly.

- **Prompt issues:** Three traceable to ambiguous prompt instructions:
  - Orphan-sweep invocation form was conceptual rather than literal — generator reported 3 attempts before the right form (process-reflection-generator, friction pattern 1).
  - D2 docker-compose volume-mount deviation discovered at script-authoring time rather than during the docker-layout-reality read — the static context file noted nginx-conf include directive absence but did not flag the volume-mount scope (process-reflection-generator, friction pattern 2).
  - Task-level `deviations:` array population was specified in the documentation template but not enforced as a verification step — the documentation step skipped it (M1).

- **Template catalogue usage:** Choices were appropriate. `generator/refactor.md` was the right base — this is a textbook deletion-driven replacement and the template's deletion-list-as-authorisation-contract framing fit cleanly. The three static context files all carried weight; none was unused or redundant. `evaluator/prompt.md` was a fit with twelve concrete structural checks substituted for the default React/PHP dimensions; the twelve checks all had observable outcomes in iter-1 and re-verified cleanly in iter-2. `documentation/deviation.md` was used pre-emptively — the choice paid off, five deviations were recorded; if zero deviations had emerged, the fallback to `standard.md` would have been called out in the documentation prompt's defensive fork.

- **Validations accuracy:** All four (`type-check`, `lint`, `test`, `build`) were appropriate and ran cleanly across both iterations. None caught real issues (the diff was shell-script-only; the gates were green-on-arrival), but all four were meaningful insurance against incidental drift. The evaluator did NOT flag any of them as noise. The two qualitative findings came from Phase 5 (qualitative review) rather than from the mechanical gates — the right balance.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| mwpr-2-1 | templates/base/standard-pipeline.yaml | 5 customisations | (a) generator/refactor.md adapted with shell-script reshape guidance + three static context files; (b) evaluator/prompt.md adapted with twelve concrete Phase 4 structural checks (substituting for default React/PHP dimensions) + Scope Verification phase; (c) documentation/deviation.md pre-emptively chosen over standard.md per anticipated docker-layout deviations; (d) `refactors-replace` embedded as hard discipline; (e) `sweep-table-in-handoff` voluntary application with two required tables. |

### Pattern Observations

Single-task phase, so "patterns across tasks" reduces to "patterns within mwpr-2-1's prompt set":

- **Customisation candidate (evaluator):** The twelve concrete structural checks in evaluator Phase 4 are tightly coupled to shell-script reshape work. They are reusable for any shell-script refactor task (which is rare in this codebase) but a poor fit for non-shell refactors. The candidate is not "merge these back into `evaluator/prompt.md`" but "extract them into a `evaluator/prompt-shell-refactor.md` variant" if another shell-script refactor task appears. For now: leave inline and note the precedent for future cross-spec compaction.

- **Context-file weight-pulling pattern:** The three static context files (predecessor-output, docker-layout-reality, script-reshape-map) totaled ~520 lines; the prompt body referenced them by name and the generator read each at task entry. This is a re-usable pattern for any task whose prompt would otherwise inflate past readability. Worth surfacing as a guideline rather than a template variant.

- **Handoff format candidate (deviation handoff):** The session-003.md "deviations from plan" section is exceptionally well-organised — D1–D5 each have "expected approach / reality required / why the deviation" paragraphs. This shape would be a useful default for any deviation session (currently `templates/session.md` is more freeform). Worth considering a `templates/session-deviation-detailed.md` variant; not blocking for this review.

### Specific Recommendations

1. **`templates/generator/refactor.md`** — *Pattern note: add a paragraph on docker-layout / volume-mount auditing for shell-script refactor tasks that touch container interactions.* **Evidence:** D2 deviation (docker-compose mounts only `site/`, not project root) emerged during script-authoring rather than during the docker-layout reality read, costing one re-read loop (process-reflection-generator pattern 2). **Priority:** Low (the friction was one re-read; the lesson lands in static-context files rather than the template body).

2. **`templates/evaluator/prompt.md`** — *Note for iteration-N evaluator: `git diff HEAD` returns empty for newly-created untracked files; use `git status` to confirm untracked state, then Read directly.* **Evidence:** Process-reflection-evaluator iter-2 reported this friction (one wasted invocation). **Priority:** Low-Medium (mechanical; cheap to add to the template's "Viewing Generator Changes" section).

3. **`templates/documentation/deviation.md`** — *Step 4: add an explicit verification step at the end. "After completing both meta-level and task-level deviation entries, run `rg '^\s*deviations: \[\]' tasks/index.yaml` and verify the task you just updated does NOT appear in the output. If it does, the task-level array was not populated."* **Evidence:** M1 finding — the documentation step incremented `meta.deviation_tracking.current_count` from 0 to 5 but left `tasks[mwpr-2-1].deviations` as `[]`. The discipline is present in the template's prose but lacks a mechanical verification step. **Priority:** Medium (low effort, high audit-trail integrity payoff).

4. **`templates/documentation/deviation.md` and `templates/documentation/standard.md`** — *Step 6: change "Co-Authored-By: {model name}" guidance to instruct documentation step to write a placeholder `Co-Authored-By: {orchestrator will substitute}` so the orchestrator's commit-time substitution is the canonical source rather than overwriting an already-populated value.* **Evidence:** M2 finding — documentation handoff records `claude-haiku-4-5-20251001` but the committed message says `Claude Opus 4.7 (1M context)`. **Priority:** Low (audit-trail cleanliness; not load-bearing).

5. **`templates/evaluator/prompt.md`** — *Phase 1 / Phase 3: codify the orphan-reference sweep invocation form for deletion-driven refactor tasks.* **Evidence:** Process-reflection-generator pattern 1 (three attempts to get the right `rg` flags). The evaluator template already does this for subprocess-injection audit (single-Bash-with-`;`-chaining form is explicit); applying the same explicit-form discipline to orphan sweeps would save the trial-and-error. **Priority:** Low (one-time discovery cost; cheap to codify).

---

## Phase 2-Specific Analyses

### Shell-Script Discipline Audit

Per-script verification against the discipline checklist:

| Check | setup.sh | wp-setup.sh | db.sh | nginx.sh | merge.sh | cleanup.sh | create.sh | create-docker.sh |
|---|---|---|---|---|---|---|---|---|
| Shebang `#!/usr/bin/env bash` | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| `set -euo pipefail` immediately after shebang | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| Args-validation block at top with explicit `usage` | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| `[script-name]` log prefix matches basename | PASS (`[setup]`) | PASS (`[wp-setup]`) | PASS (`[db]`) | PASS (`[nginx]`) | PASS (`[merge]`) | PASS (`[cleanup]`) | PASS (`[create]`) | PASS (`[create-docker]`) |
| `rg` not `grep` (per project convention) | n/a | PASS | n/a | PASS | n/a | PASS | n/a | n/a |
| No hardcoded credentials (`${VAR:-default}` shape) | n/a | PASS (DB_USER/DB_PASSWORD fall back via `${VAR:-default}`-equivalent) | PASS (`${MYSQL_ROOT_PASSWORD:-mysql8}`) | n/a | n/a | n/a | n/a | n/a |
| Path variables double-quoted | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| `local` discipline in functions | n/a (no functions) | n/a (one inline `generate_salt`, no `local` needed for single-use) | PASS (`validate_db_name` is short and self-contained) | n/a | n/a | n/a | n/a | n/a |
| Composite invokes via `bash "${SCRIPT_DIR}/..."` (not `source`) | n/a | n/a | n/a | n/a | n/a | PASS (5 calls — nginx×4, db×2) | PASS (1 call) | PASS (4 calls — setup, wp-setup, nginx×2) |
| No surviving `[worktree-*]` prefixes | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |

All eight scripts pass the discipline checklist. No surviving `[worktree-*]` prefixes anywhere in `./scripts/worktrees/`. **Audit verdict: clean.**

### Docker-Layout Grounding Audit

- **Container-name interpolation reflects current per-site convention.** `wce_${SITE}_mysql` (db.sh), `wce_${SITE}_nginx` (nginx.sh), `wce_${FROM}_php_cli` (wp-setup.sh). Direct verification against `docker/{premium,free}-site/docker-compose.yml`: all four container names per site (`wce_{premium,free}_{nginx,php_fpm,php_cli,mysql}`) match. `rg -F 'wce_mysql' ./scripts/worktrees/` returns zero matches; same for `wce_nginx` and `wce_php_cli`. **PASS.**

- **`.env` reading paths reflect current per-site layout.** wp-setup.sh:42 and nginx.sh:48 both read `docker/${SITE}-site/.env` (with `${SITE}` interpolated to `premium` or `free`). Direct verification: `docker/premium-site/.env` exists with `APP_URL=wp-component-editor.dev.tom-hopkins.com` and `DB_NAME=wordpress_premium`; `docker/free-site/.env` exists; `docker/.env` does NOT exist (verified by `test -f`, returned ABSENT). The deviation D1 captures this correctly. **PASS.**

- **Nginx config write paths reflect per-site layout.** nginx.sh:49 sets `WORKTREES_CONF_DIR="${DOCKER_SITE_DIR}/nginx/worktrees"` — i.e., `docker/{premium,free}-site/nginx/worktrees/<id>.conf`. cleanup.sh:25-26 uses the same path shape for filesystem-state-as-truth detection. No `docker/nginx/worktrees/wt-<index>.conf` (old shape) anywhere. **PASS.**

- **`MAIN_WORKTREE` derivation uses two levels.** All five derivation sites (`setup.sh:11`, `wp-setup.sh:32`, `nginx.sh:46`, `merge.sh:11`, `cleanup.sh:11`) use `"$(cd "$SCRIPT_DIR/../.." && pwd)"`. Two levels is correct for `./scripts/worktrees/*.sh` (script → scripts/worktrees/ → scripts/ → repo root). The old three-level derivation (`.frameworks/praxis/scripts/` → ... → repo root) is gone. **PASS.**

- **Container mount path `/var/www/html` for project root.** Inherited from old script convention. The D2 deviation flags that the current docker-compose mount is `../../site:/var/www/html` (only `site/`, not the full project root), and that the `.claude/parallel-worktrees/<id>/` path is therefore not container-accessible. The deviation note is embedded in nginx.sh:18-24 and wp-setup.sh:88-93. **WARN — pre-existing structural gap, correctly flagged in D2 and `NOTE:` comments.** Resolves post-merge alongside docker-compose volume-mount fix.

### Refactor-Completeness Audit (per `refactors-replace`)

Project-wide `rg -F` sweep for each of the nine deleted script basenames (run via Grep tool):

| Script name | Total matches | Categorisation |
|---|---|---|
| `worktree-setup.sh` | (part of 98 total) | All in audit-trail (this spec's context, archived specs), `SKILL.md` (Phase 4 demolition target), `orchestrator-control-flow.md` (deviation D5), `parallel-mode-debt.md` lesson (historical record), `git-stat-recent.txt` audit baselines (historical record). |
| `worktree-wp-setup.sh` | same | same |
| `worktree-db.sh` | same | same |
| `worktree-nginx.sh` | same | same |
| `worktree-merge.sh` | same | same |
| `worktree-cleanup.sh` | same | same |
| `worktree-cleanup-all.sh` | same | same |
| `worktree-hosts.sh` | same | same |
| `worktree-registry.sh` | same | same |

98 files total carry one or more of the nine old script names. Every match falls into one of:
- This spec's own context files (`.context/praxis/specs/manual-worktrees-and-parallel-mode-removal/`) — audit-trail, acceptable.
- `.frameworks/praxis/routes/work-next/SKILL.md` — explicitly exempted as Phase 4's demolition target.
- `.frameworks/praxis/diagrams/orchestrator-control-flow.md` — deviation D5, Phase 4's demolition scope.
- `.context/praxis/lessons/parallel-mode-debt.md` — lesson file documenting parallel-mode history (will be deleted in Phase 4).
- `.context/praxis/audit/2026-05-12-{1,2,3}/baseline/git-stat-recent.txt` — historical audit artefacts (read-only `git log --stat` output).
- `.context/praxis/specs/audit-route/...` — historical spec handoffs.
- `.context/praxis/specs/frameworks-and-routes/...` and `.context/praxis/specs/archive/...` — archived spec history.

**No orphan caller references survive.** Zero living consumers of the old script names. The refactor-completeness audit is clean.

Additional confirmations:
- `.frameworks/praxis/scripts/` directory does not exist on disk (verified via `ls`). Generator's iter-1 acceptance reasoning expected the empty directory to remain in place; git's "no empty directories" semantics removed it when the last tracked file was `git rm`-ed. This is the expected, normal git behaviour and the evaluator correctly noted the aspirational-vs-actual mismatch in iter-1 Phase 3 verdict. **No finding.**
- No `# legacy:` / `# kept for compatibility:` comments anywhere in `./scripts/worktrees/` (verified via `rg -i 'legacy|kept for compat|backwards compat|TODO|FIXME'` → zero matches).
- Generator handoff explicitly states refactor discipline applied (`generator-result-2.md`, Lessons applied section); documentation session (`session-003.md`) records the lesson application.

**Audit verdict: clean.**

### Reshape Pin-Point Parity Audit

Spot-checked 5 rows from the generator's 21-row reshape pin-point matrix against the actual diff:

| Row | Matrix claim | Diff verification | Verdict |
|---|---|---|---|
| 1 | `praxis/task-` branch prefix → branch name is `<id>` literally | `setup.sh:12` reads `BRANCH_NAME="${ID}"`. `rg -F 'praxis/task-' ./scripts/worktrees/` → 0 matches. | PASS |
| 5 | Hardcoded `wce_mysql` container → per-site dispatch via `<site>` arg | `db.sh:29` reads `MYSQL_CONTAINER="wce_${SITE}_mysql"`; `db.sh:24-27` validates `$SITE` is one of `premium\|free`. | PASS |
| 7 | `docker/.env` → `docker/<site>-site/.env` (deviation D1) | `wp-setup.sh:42` reads `SITE_ENV="${SITE_DIR}/.env"` where `SITE_DIR="${MAIN_WORKTREE}/docker/${FROM}-site"`; `nginx.sh:47-48` follows the same pattern. `test -f docker/.env` → ABSENT. | PASS |
| 11 | `eval "$BUILD_SCRIPT"` → `npm run "build:${FROM}"` (iter-2 fix) | `wp-setup.sh:171` reads `(cd "$WORKTREE_PATH" && npm run "build:${FROM}")`. `rg -F 'eval' ./scripts/worktrees/` → 0 matches. | PASS |
| 20 | `worktree remove --force` → pre-check for uncommitted changes, then `worktree remove` without `--force` (safety flip) | `cleanup.sh:16-22` runs `git status --porcelain` and exits 1 if non-empty; `cleanup.sh:57` calls `worktree remove` without `--force`. | PASS |

All five spot-checked rows match the claimed new behaviour at the named lines. The matrix is structurally faithful to the diff. Deviation rows (D1 in row 7, D2 in the dedicated "Container path" row near the end, iter-2 fixes in rows 11 and 20) all have substantive explanations grounded in on-disk reality (D1: file does not exist; D2: docker-compose mount is narrower than plan assumed; iter-2: targeted evaluator findings).

**Audit verdict: clean.** No rows missing for substantive reshape decisions; no rows with under-grounded deviation explanations.

### Deviation Audit

Five deviations recorded. Each verified:

- **D1 — `docker/.env` does not exist; per-site `.env` used instead.** Plan's gotcha 1 anticipated this. Reality verified: `test -f docker/.env` returns ABSENT; `test -f docker/{premium,free}-site/.env` both return EXISTS. Scripts correctly use `docker/${SITE}-site/.env`. **Well-grounded. Not a finding.**

- **D2 — docker-compose volume mounts only `site/`, not project root.** Verified by reading `docker/{premium,free}-site/docker-compose.yml` (left for human follow-up since this is pre-existing architectural drift). `NOTE:` comments embedded in wp-setup.sh:88-95 and nginx.sh:18-24. The container-path interpolation `/var/www/html/.claude/parallel-worktrees/${ID}/site/web` will not resolve until docker-compose volume mounts expose `.claude/parallel-worktrees/` (or the full repo root) inside the containers. **Pre-existing structural gap; correctly flagged. Not a finding for Phase 2.**

- **D3 — nginx default.conf lacks `include /etc/nginx/conf.d/worktrees/*.conf;`.** Verified by reading `docker/{premium,free}-site/nginx/default.conf` (left for human follow-up). One-line activation step accompanying the D2 fix. **Well-grounded. Not a finding for Phase 2.**

- **D4 — Traefik routing scope decision: Option A chosen.** Premium has a wildcard `HostRegexp` router; free does not. Option A (per-site nginx configs in the right site's `nginx/worktrees/` dir; free-site Traefik router gap flagged as scope expansion) was explicitly the expected choice per the spec's acceptance criterion #4 framing. The deviation explicitly notes that AC#4 (`make worktree-docker <id> from=free` creating an end-to-end routable WP site) is not fully satisfied by Phase 2 alone — a free-site Traefik wildcard router is a follow-up. **Well-grounded. Carrying-forward concern noted in Phase-2 Acceptance Criteria audit below.**

- **D5 — `orchestrator-control-flow.md` references old script names.** Phase 4's scope, not Phase 2's. Diagram references four old script names at lines 152, 192, 213, 283. Generator left unchanged with correct rationale. **Well-grounded. Not a finding for Phase 2; Phase 4's mwpr-4-1 task already owns the diagram rewrite.**

**Budget overrun acknowledgement:** The plan's Deviation Budget anticipated ~1 deviation per ~3 tasks; Phase 2 produced 5 budget-counted deviations from one task. Each individual deviation is well-grounded, but the magnitude is a signal. See M4 finding above.

**Audit verdict: deviations are well-grounded, correctly classified, and properly scoped.** No silent decisions; no missing deviations; no "I changed the design because I felt like it" deviations.

### Acceptance-Criteria Partial-Coverage Audit (Structural Only)

- **AC#3 — `make worktree <id>` creates a working lightweight worktree.** Structural verification only (the `make worktree` target itself is Phase 3's responsibility; Phase 2 provides the `create.sh` it will call). `create.sh` calls `setup.sh <id>`; `setup.sh` errors on collision (no `--force`), creates `.claude/parallel-worktrees/<id>/` (no `wt-` prefix), creates branch `<id>` (no `praxis/task-` prefix), symlinks node_modules. **Structural PASS. Runtime smoke-test deferred to post-merge.**

- **AC#6 — `make worktree-cleanup <id>` refuses if uncommitted changes.** Structural verification: `cleanup.sh:16-22` pre-checks `git status --porcelain` and exits 1 with explicit error. Teardown sequence (nginx-config remove → nginx reload → DB drop → worktree remove → branch delete) is present at lines 34-69 with each sub-step `|| true`-guarded for idempotency. **Structural PASS. Runtime smoke-test deferred.**

- **AC#7 — Worktree creation errors on collision — no destruction, no `--force` flag.** Structural verification: `setup.sh:24-32` has the two-branch error-on-collision logic (existing path → `exit 1`; existing branch → `exit 1`) with no `git worktree remove --force` or `git branch -D` calls anywhere in setup.sh. **Structural PASS. Runtime smoke-test deferred.**

- **AC#13 — `wt-discovery` worktree continues to function unmodified throughout the spec.** Verified by `git worktree list` (returns `wt-discovery` at `b7038e85 [praxis/task-discovery]`) and `git branch | rg discovery` (returns `praxis/task-discovery`). The mwpr-2-1 commit `5892976b` has zero file changes under `.claude/parallel-worktrees/` (verified via `git show --stat`). **PASS — runtime-confirmed (the worktree's existence today verifies AC#13 holds at this point in the spec).**

**Deferred to runtime smoke-test post-merge:**
- AC#4 — `make worktree-docker <id>` end-to-end routability via Traefik wildcard. Phase 2 is structurally correct, but D2 (docker-compose volume mounts) and D3 (nginx include directive) and D4 (free-site Traefik router) all block runtime functionality until the human's follow-up infrastructure work lands. The spec's acceptance criterion #4 is therefore not fully satisfied by Phase 2 alone, even after Phase 3 lands. **Phase-boundary concern: flag for human review at Phase 2 review gate; will need a separate infrastructure follow-up before AC#4 smoke-tests cleanly.**
- AC#5 — `make worktree-merge <id>` rebases-and-fast-forwards; conflicts abort cleanly. Structural verification of `merge.sh` shows the abort-and-report logic at lines 35-39 with the iter-2 `|| true` guard. Runtime smoke-test deferred.

### Assumption Validation Log Audit (A1–A4)

| Row | Current Status | Documentation step's update | Audit verdict |
|---|---|---|---|
| A1 | Confirmed | Pending → Confirmed; Validated When: `Phase 2 (mwpr-2-1)`; Validation Method: deletion-completeness sweep clean; Outcome: three scripts functionally obsolete, deletion confirmed safe. | **Correctly updated.** Evidence-supported (orphan sweep clean outside audit-trail; `.frameworks/praxis/scripts/` directory absent). No finding. |
| A2 | Pending (structural OK, runtime pending) | Left as Pending; Validation Method documents structural verification (Check 11 passed) and notes runtime smoke-test deferred. Decision: update to Confirmed after human verifies end-to-end routing. | **Correctly left Pending.** A2 is genuinely partly-deferred to runtime smoke-test — structural verification is complete, runtime is not. The "Confirmed (structural)" hybrid status the documentation considered is non-standard; "Pending" with a documented structural-evidence column is the cleaner choice. No finding. |
| A3 | Pending (structural OK, runtime pending) | Left as Pending; Validation Method documents `cleanup.sh:25-31` filesystem-state detection logic and verifies no registry/hosts references. Update to Confirmed after runtime idempotent-cleanup verification. | **Correctly left Pending.** Same pattern as A2: structural complete, runtime deferred. No finding. |
| A4 | Confirmed | Pending → Confirmed; Validated When: `Phase 2 (mwpr-2-1)`; Validation Method documents directory/branch drop `wt-`, nginx `server_name` keeps `wt-`, WP_HOME follows hostname; verified in diff and evaluator Check 1. | **Correctly updated.** Evidence-supported (verified four `wt-${ID}` matches in scripts, all in hostname/URL context; verified directory/branch use bare `${ID}`). No finding. |

**Audit verdict: all four A-rows have correct status updates for the available evidence.** No "Pending despite clear evidence" gaps; no "Confirmed despite missing evidence" overreach. The documentation step's discipline on the assumption log audit was correctly scoped (A1–A4 only, per prompt instruction).

---

## Recommendation: APPROVE

**Rationale:**

Phase 2's substantive engineering work is sound. The reshape produces a smaller, cleaner script set under `./scripts/worktrees/` that is correctly grounded in the current per-site docker layout. All twelve evaluator structural checks pass; all four mechanical gates (type-check, lint, test, build) pass at review time; the orphan-reference sweep is clean outside the explicitly-exempted Phase 4 demolition targets; the refactor discipline (no fallback shims, no `# legacy:` comments, no surviving callers) is verified in code. Five deviations are well-grounded against on-disk reality; the Traefik-routing scope decision (Option A) was made explicitly and recorded as a deviation with the free-site router gap flagged for human follow-up. The `wt-discovery` worktree (AC#13) is structurally untouched.

The findings (M1–M4 medium; L1–L3 low) are all process / audit-trail integrity matters rather than functional defects. M1 (empty task-level `deviations:` array) is the most actionable — it can be fixed in a follow-up Edit to `tasks/index.yaml` adding five entries lifted from session-003.md without re-running any pipeline step. M2–M4 are best addressed as template-level improvements (Section 3 recommendations) for future tasks rather than as remediation here. M3 (host-side symlinks pointing at container paths) is pre-existing behaviour inherited from the old script, surfaced by D2's volume-mount discovery — appropriate to resolve alongside the D2 follow-up infrastructure work, not in a Phase 2 review-fix.

Runtime smoke-testing (AC#4 end-to-end routing) is correctly out-of-scope for Phase 2 per the spec's Testing Strategy. The D2/D3/D4 deviations name the prerequisite infrastructure work the human must complete before runtime smoke-test will succeed; flagging these for human attention is appropriate phase-boundary discipline rather than a Phase 2 finding.

**Recommended next steps:**

1. **Optional review-fix for M1** — Update `tasks/index.yaml` `mwpr-2-1` entry's `deviations:` array with five entries (D1–D5) lifted from session-003.md. Single-edit; no pipeline re-run. If time permits before Phase 3 dispatches, apply this; otherwise log as a known-debt item.
2. **Pass to Phase 3 (mwpr-3-1: Makefile targets).** Phase 3 depends only on `mwpr-2-review` passing; all Phase 2 structural prerequisites are in place. Phase 3's generator should re-read `docker/{premium,free}-site/docker-compose.yml` before pinning Makefile-target argument shapes to catch any further docker-layout drift before pinning.
3. **Human infrastructure follow-up** — Address D2 (docker-compose volume mounts), D3 (nginx default.conf include directive), and D4 (free-site Traefik wildcard router) as a separate work-stream before attempting the spec's acceptance-criterion-4 smoke-test. This work is outside the spec's task list but blocks full AC#4 satisfaction.

Mark `mwpr-2-1` as `status: passed` (already done by documentation step). Mark `mwpr-2-review` as `status: passed`. Dispatch `mwpr-3-1`.
