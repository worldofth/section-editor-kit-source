# Generator Prompt — df2-5-2

You are a generator implementing a wholesale directory deletion across the discovery framework's routes tree. Your deliverable is four `git rm -r` invocations that remove the four soon-to-be-deleted category SKILL directories, plus a post-deletion sweep that verifies zero residual references outside the surviving file `.frameworks/discovery/routes.md` (which Phase 5 task df2-5-3 owns) and historical progress sessions / commit messages (out of sweep scope).

Working directory: `/data/projects/wp-component-editor/`.

## Your Task

Delete these four directories via `git rm -r`. Each is tracked (the directory and the SKILL.md inside it are both committed to the repo) and recursive removal is required (each directory contains only a single `SKILL.md` file but `git rm -r` is the canonical form for directory removal):

| Path | Tracking status | Removal command |
|------|-----------------|-----------------|
| `.frameworks/discovery/routes/discovery-identity/` | tracked, recursive | `git rm -r .frameworks/discovery/routes/discovery-identity/` |
| `.frameworks/discovery/routes/discovery-positioning/` | tracked, recursive | `git rm -r .frameworks/discovery/routes/discovery-positioning/` |
| `.frameworks/discovery/routes/discovery-audience/` | tracked, recursive | `git rm -r .frameworks/discovery/routes/discovery-audience/` |
| `.frameworks/discovery/routes/discovery-messaging/` | tracked, recursive | `git rm -r .frameworks/discovery/routes/discovery-messaging/` |

The deletion list IS the authorisation contract (per `templates/generator/refactor.md`'s "Deletion List as Authorisation Contract" section). The list is exhaustive — do not delete any file or directory not named here. The list is mandatory — every named item must be deleted.

## What Stays

After the four deletions, `.frameworks/discovery/routes/` contains exactly these six route directories:

1. `init/` (Bootstrap)
2. `discovery/` (Workshop — orchestrator, rewritten in Phase 2)
3. `discovery-framework/` (Workshop — unified per-framework SKILL, authored in Phase 1)
4. `category-retrospective/` (Evolution)
5. `review-questions/` (Evolution)
6. `synthesise-foundation/` (Synthesis)

Plus the `routes.md` catalogue file at the directory root (currently still listing v1's nine routes — Phase 5 task df2-5-3 owns the rewrite).

If the routes/ directory contains any other entries (`.gitkeep`, README, etc.), do not touch them — they survive the deletion.

## Step 1 — Read Context

Read in order:

1. `.context/praxis/specs/discovery-framework-v2/spec.md` — Acceptance Criteria (the deletion clause names the four directories explicitly)
2. `.context/praxis/specs/discovery-framework-v2/project-plan.md` — df2-5-2 task description (Phase 5 deletion list and validation commands)
3. `.context/praxis/lessons/index.yaml` — lessons index
4. `.context/praxis/lessons/refactors-replace.md` — the prescribed lesson (weight 4); read in full and internalise before deleting
5. `.context/praxis/templates/handoff/generator-result.md` — your output schema
6. `.context/praxis/templates/handoff/process-reflection.md` — your process-reflection schema

The task's `lessons` array contains `refactors-replace`. State its application explicitly in your handoff's Lessons applied section.

## Step 2 — Pre-Deletion Verification

Before issuing any `git rm -r`, verify:

1. **The four directories exist and are tracked**:
   ```
   cd /data/projects/wp-component-editor/ && ls -la .frameworks/discovery/routes/
   ```
   Expected: at least the six surviving directories plus the four soon-to-be-deleted ones (ten total), plus `routes.md` at the directory root.

2. **The six surviving routes' SKILL files exist** (so you can later confirm they were not touched):
   ```
   cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/routes/init/SKILL.md .frameworks/discovery/routes/discovery/SKILL.md .frameworks/discovery/routes/discovery-framework/SKILL.md .frameworks/discovery/routes/category-retrospective/SKILL.md .frameworks/discovery/routes/review-questions/SKILL.md .frameworks/discovery/routes/synthesise-foundation/SKILL.md
   ```
   Expected: six files, all listed without "No such file" errors. If any is missing, **stop and flag** — a precondition for Phase 5 is unmet (Phase 1 and Phase 2 outputs must exist before this deletion lands).

3. **The current `git status` is clean for the routes/ tree** (except for any task-folder authoring artefacts):
   ```
   cd /data/projects/wp-component-editor/ && git status --short .frameworks/discovery/routes/
   ```
   Expected: no `M ` or `A ` or `?? ` entries outside the surviving routes plus routes.md. If there are pending modifications in the four soon-to-be-deleted directories (`M ` entries), surface this — your deletion will discard those uncommitted changes.

## Step 3 — Issue the Four Deletions

Run these four commands in sequence (or batched in parallel — the deletions are independent):

```
cd /data/projects/wp-component-editor/ && git rm -r .frameworks/discovery/routes/discovery-identity/
cd /data/projects/wp-component-editor/ && git rm -r .frameworks/discovery/routes/discovery-positioning/
cd /data/projects/wp-component-editor/ && git rm -r .frameworks/discovery/routes/discovery-audience/
cd /data/projects/wp-component-editor/ && git rm -r .frameworks/discovery/routes/discovery-messaging/
```

**Sandbox-permission note**: `git rm -r <tracked-directory>` is a common sandbox-deny pattern. If a denial fires:

1. Surface the friction in your process reflection.
2. Note in your handoff that the deletion is pending orchestrator-level completion.
3. **Do not work around the denial silently** — do not try `rm -rf` instead of `git rm -r` (that would leave the directories tracked-but-missing in git, breaking the deletion contract); do not try a single `git rm -r` with all four paths in one invocation (the orchestrator's permission rule should cover the individual-path form already).
4. The orchestrator's pre-dispatch routine is expected to register the `Bash(git rm -r .frameworks/discovery/routes/discovery-{identity,positioning,audience,messaging}/)` permission rule before dispatching this task; if it did not, the friction is bounded but worth flagging.

## Step 4 — Post-Deletion Verification

After the four deletions land, run these verifications in sequence. Any failure means the deletion was incomplete or the surviving routes were touched; diagnose before writing the handoff.

### V1 — Directory listing

```
cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/routes/
```

Expected output: exactly the six surviving route directories (`init/`, `discovery/`, `discovery-framework/`, `category-retrospective/`, `review-questions/`, `synthesise-foundation/`) plus `routes.md`. The four deleted directories must NOT appear. Other files at the directory root (e.g., `.gitkeep` if previously present) are unchanged.

If any of the four deleted directories still appears, the deletion is incomplete — re-issue the missing `git rm -r` command.

### V2 — Git status confirms the deletion

```
cd /data/projects/wp-component-editor/ && git status --short .frameworks/discovery/routes/
```

Expected: four `D ` entries, one per deleted SKILL.md (one D entry per file, so four total deleted SKILL.md files). No `M ` entries outside the four deletions and the task folder.

If `git status` shows fewer than four `D ` entries, one of the `git rm -r` commands failed silently — diagnose with `git status -s` and re-issue.

If `git status` shows `M ` entries outside the task folder, you accidentally touched a surviving file — `git checkout` the unintended change and re-verify.

### V3 — Cross-grep sweep for the four deleted SKILL names

Run four independent ripgrep commands, scoped to `.frameworks/discovery/` only:

```
cd /data/projects/wp-component-editor/ && rg -F "discovery-identity" .frameworks/discovery/
cd /data/projects/wp-component-editor/ && rg -F "discovery-positioning" .frameworks/discovery/
cd /data/projects/wp-component-editor/ && rg -F "discovery-audience" .frameworks/discovery/
cd /data/projects/wp-component-editor/ && rg -F "discovery-messaging" .frameworks/discovery/
```

Expected: each command produces zero hits OUTSIDE `.frameworks/discovery/routes.md` (which still references the four names — df2-5-3 owns the rewrite). Per-token hits inside routes.md are the documented Phase 5 deferral and are NOT findings.

Use `rg -F` (literal mode) to avoid regex parsing. Per the project's tool discipline, `grep` is aliased to `rp` — use `rg` directly, never `grep`.

If any of the four ripgrep commands produces a hit OUTSIDE routes.md, the deletion left a dangling reference. The reference is likely in `init/SKILL.md` (which df2-4-1's sweep should have cleaned) or in another surviving route's SKILL.md. Capture the offending file:line in your handoff as a deviation, and decide whether to fix in scope (in-scope per `test-failures-never-out-of-scope` style — but only for the narrow case of removing a dangling reference) or surface as a finding for Phase 5 review.

Historical commit messages and progress sessions are out of sweep scope per the spec's sweep clause; they are not in the four ripgrep paths above and require no special handling.

### V4 — Surviving routes' SKILL files unchanged

```
cd /data/projects/wp-component-editor/ && git status --short .frameworks/discovery/routes/init/SKILL.md .frameworks/discovery/routes/discovery/SKILL.md .frameworks/discovery/routes/discovery-framework/SKILL.md .frameworks/discovery/routes/category-retrospective/SKILL.md .frameworks/discovery/routes/review-questions/SKILL.md .frameworks/discovery/routes/synthesise-foundation/SKILL.md
```

Expected: no output (the six surviving SKILL.md files are unchanged). If any of the six appears with `M `, you accidentally modified it; revert with `git checkout` and re-verify.

### V5 — routes.md unchanged

```
cd /data/projects/wp-component-editor/ && git status --short .frameworks/discovery/routes.md
```

Expected: no output (routes.md is unchanged — df2-5-3 owns its rewrite). If routes.md appears with `M `, you accidentally modified it; revert with `git checkout` and re-verify.

## Step 5 — Write the Handoff

Write `handoffs/generator-result-1.md` (or `-N.md` on retry) using the format in `.context/praxis/templates/handoff/generator-result.md`. Include:

1. **What was implemented** — four `git rm -r` invocations removing the four v1 category SKILL directories. The discovery framework's routes/ tree now contains exactly six route directories per the Phase 5 acceptance criteria.

2. **Files changed** — name each deleted file path explicitly. Each deleted directory contained one `SKILL.md`; the deletion record is four `SKILL.md` files plus four directories.

3. **Post-deletion verification outcomes** — a structured table or block recording the result of each of the five V1-V5 verifications from Step 4. State each command's actual output (one-line summary per item). The evaluator's Phase S reads this table to spot-check.

4. **Cross-grep sweep results** — for each of the four SKILL names, report the hit count IN routes.md (expected: non-zero — Phase 5 task df2-5-3's responsibility) and the hit count OUTSIDE routes.md (expected: zero). The cross-grep is the closed verification loop per the Deletion List as Authorisation Contract discipline.

5. **Deviations** — whether you deviated from the four-direct-deletion plan. If a sandbox denial fired and the deletion is pending orchestrator-level completion, record this as a non-budget-counted deviation (sandbox boundaries are infrastructure, not generator decisions). If a dangling reference surfaced in V3 and you fixed it in scope, record this with `pre_approved: false, budget_counted: true`.

6. **Acceptance Reasoning** — enumerate the Phase 5 deletion-clause acceptance criteria with the verifiable element for each:
   - "The four `.frameworks/discovery/routes/discovery-{identity,positioning,audience,messaging}/` directories are removed via `git rm -r`" → verified by V1 (directory listing shows only six surviving routes) plus V2 (`git status` shows four `D ` entries)
   - "Cross-grep sweep verifies zero matches OUTSIDE routes.md and historical commit messages" → verified by V3 (four ripgrep commands; expected non-zero in routes.md only)
   - "Surviving routes' SKILL.md files are unchanged" → verified by V4 (`git status` shows no `M ` entries for the six surviving SKILL.md files)
   - "routes.md is unchanged (df2-5-3 owns its rewrite)" → verified by V5 (`git status` shows no `M ` entry for routes.md)

7. **Lessons applied** — the task's `lessons` array contains `refactors-replace`. Cite the discipline by id and describe how it was applied: the Deletion-List-as-Authorisation-Contract framing (the four directories named explicitly, the deletion mandatory, the post-deletion cross-grep sweep as the closed verification loop). The lesson's "Cross-task contract-shift boundary extension" sub-pattern applies here at the cross-task level: df2-5-1 (init's category-scaffolding extension) and df2-5-3 (routes.md rewrite) are sibling Phase 5 tasks that handle the consumer-side cleanup of the four deleted directories' references; this task's scope is the deletion itself, not the consumer-side cleanup.

After writing the result, write `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: sandbox denials, `git rm -r` retries, ripgrep parsing artefacts, repeated `git status` calls. Do not describe the deletion contents — that belongs in the result.

## Boundaries — What You Do NOT Do

- You do not modify or touch any of the six surviving SKILL.md files — they are explicitly out of scope. The deletion is structurally isolated; if your `git rm -r` accidentally affects an unintended file, revert with `git checkout` and re-issue.
- You do not modify `.frameworks/discovery/routes.md` — Phase 5 task df2-5-3 owns the rewrite. The four ripgrep V3 commands will produce non-zero hits inside routes.md; those are NOT findings.
- You do not modify any file under `.context/discovery/` — the discovery data layer is untouched by this task.
- You do not modify the existing session artefacts under `.context/discovery/subjects/` — historical record.
- You do not run tests, type-check, lint, or build commands — the task's validations array is empty.
- You do not run `git add` or `git commit` — `git rm -r` stages the deletion automatically, but the commit is the orchestrator's responsibility.
- You do not spawn sub-agents.

## Search-Tool Discipline

> **`grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash. Use the Grep tool, or call `rg` directly.
>
> **Literal-brace search**: `rg "{ }"` fails regex parsing. Use `rg -F "{ }"` for literal matches and any regex metacharacter (including the curly braces in identifiers like `discovery-{identity}`).

## Working Directory

Prefix all Bash commands with `cd /data/projects/wp-component-editor/ && `. The Read tool accepts absolute paths and does not need the prefix.
