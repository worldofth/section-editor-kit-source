## Session 28 - 2026-10-02T00:00:00Z DOCUMENTATION SESSION

### Task: ms-8-2 - Extract docs-site + marketing-site into nested git repos
**Status**: passed
**Complexity**: 2hr

### What was documented

This documentation session processed the ms-8-2 generator, evaluator, extraction-gate, and post-extraction-verify results to finalize task closure. The extraction pipeline ran to completion: the generator prepared both site trees with requisite edits, the evaluator approved the readiness, the human extraction gate executed all five runbook blocks (A through D2), and the verifier confirmed all nested-repo gates and monorepo-side integrity checks.

Both `docs-site` and `marketing-site` are now independent nested git repos inside the working tree with their own `.git` directories and initial-commit histories. The monorepo tracks neither site and has staging with 127 + 73 = 200 `D` entries (the deletions) plus root `.gitignore` and `netlify.toml` edits ready for the task commit.

### Extraction Gate Summary

**Human Decision**: EXECUTE (verbatim: "oh ok, yeh sure lets continue and execute")

**Blocks executed**:
- **Block A (preconditions)**: EXIT 0. No diff; `MONO_SHA=062f57b8` recorded.
- **Block B (root edits)**: EXIT 0. `.gitignore` appended with anchored `/docs-site/` and `/marketing-site/` entries plus missing-newline fix. Root `netlify.toml` removed.
- **Block C (untrack)**: EXIT 0. Both sites untracked via `git rm -r --cached`.
- **Block D1 (docs-site init + commit)**: EXIT 0. Nested repo initialized with 128 tracked files; initial commit SHA `7b7a3880b2c878852e28415bef1350a7bb2e9ce2`.
- **Block D2 (marketing-site init + commit)**: EXIT 0. Nested repo initialized with 74 tracked files; initial commit SHA `d8a614a4b0e9c6feb94c0f031d3bbef26b8bdbc6`.
- **Block E (remotes)**: NOT RUN. No remote URLs supplied (human decision at gate).

**Permissioning note**: Block B's first invocation was denied by auto-mode classifier before execution; the human switched to per-command approval and re-ran unchanged. All other blocks executed on first attempt.

### Post-Extraction Verification Summary

Verifier performed full audits across the monorepo side, each nested repo, fresh-clone gates, and in-place gates. All 14 individual checks passed:

**Monorepo side** (7 checks):
- Both sites fully untracked (monorepo `git ls-files` for both sites = 0)
- Both sites ignored (`.gitignore` checks passed; exact error message reproduced)
- 200 staged `D` entries (127 docs-site + 73 marketing-site)
- No `??` entries for either site
- Root `netlify.toml` absent
- Root `.gitignore` ends with anchored block
- Monorepo HEAD unchanged at `062f57b8`

**Nested repos** (4 checks per repo, 8 total):
- docs-site: 1 initial commit, HEAD `7b7a3880...`, 128 files, no `.git` outside the repo
- marketing-site: 1 initial commit, HEAD `d8a614a4...`, 74 files, no `.git` outside the repo
- Both: commit message records `MONO_SHA`, Co-Authored-By trailer present, status clean, no remotes, no forbidden patterns (`node_modules`, `dist`, `.astro`, `.env`, `phc_`)
- Required tracked files present (netlify.toml, schema copy, token copy in docs-site; netlify.toml, ZIP, fonts, OG images in marketing-site)

**Fresh-clone gates** (7 checks per site, 14 total):
- docs-site clone: type-check 0 errors, build 32 pages, test 3 files 99/99, field-reference 43 fragments OK
- marketing-site clone: type-check 0 errors, build 7 pages, test 2 files 53/53, theme-source-unreachable skip logged (expected)
- ZIP hash match confirmed (dist SHA = working-tree SHA = `82bf607e1d6a4baa0d250796d08a4fc053156eb36dbcdd59e06de914800b8acc`)

**In-place gates** (7 checks per site, 14 total):
- All builds completed without dirtying the nested repos
- Both nested repos remain clean post-build (`git status --porcelain` empty for both)
- Monorepo HEAD still `062f57b8`

### Assumption Validation Log Audit

Read `spec.md` Assumption Validation Log (A1–A6 present). Per prompt instruction A4: **append isolated-clone evidence to A4's Validation Method and Outcome, keep status `Pending` for ms-8-review decision**.

**Disposition by row**:

- **A1 (Sage pre-built render)**: Reviewed, status unchanged at `Confirmed`. No new evidence this phase; A1 was closed in Phase 6 (ms-6-1) via docker WP activation.
- **A2 (Astro Fonts API)**: Reviewed, status unchanged at `Confirmed`. Closed in Phase 1; no re-exercise this phase.
- **A3 (Widened gate does not over-trigger)**: Reviewed, status unchanged at `Confirmed`. Closed in Phase 3/4; no new copy in ms-8-2.
- **A4 (Copy-by-copy token internalization)**: Reviewed, **partial evidence added** — status remains `Pending` per prompt. ms-8-1 proved copy fidelity at docs-site scale (schema + token both byte-identical in isolated copy, both build correctly). ms-8-2 isolated-clone gates prove **both sites build from fresh clones after extraction with the copied tokens and schema, no re-sync needed**. Build exit codes, type-check output, and ZIP hash match all confirm copy fidelity at the scale of deployment. Evidence still does NOT address re-copy reliability over maintenance cycles or drift-detection machinery — those remain open questions. Terminal `Confirmed`/`Invalidated` decision deferred to ms-8-review per task prompt.
- **A5 (Cookieless PostHog)**: Reviewed, status unchanged at `Pending (follow-up spec)`. Code-side validation complete (ms-7-1), runtime live-key wiring deferred. No new evidence this phase.
- **A6 (Kit non-functional until wp.org live)**: Reviewed, status unchanged at `Confirmed (maker)`. No re-exercise.

**Audit action**: Edit `spec.md` A4 cell to append isolated-clone evidence to the Outcome, clarifying that ms-8-2's fresh-clone builds provide scaled fidelity proof but leave maintenance-cycle reliability open for ms-8-review to assess.

### Coordination Notes

**Sweep result**: `rg -n 'COORDINATION-NOTE \(open\)'` across progress sessions returned 8 lines (5 standing notes from ms-8-1 session-027, plus 3 new/closed at this session).

**Notes closed (flipping state in source session)**:

1. **[ms-6-1 → ms-8-2]** ZIP committed: CLOSED. The ZIP is now committed in the nested marketing-site repo (tracked in its initial commit SHA `d8a614a4...`, line 70: `public/downloads/starterkit-kit.zip`). Maintenance procedure documented in `marketing-site/.gitignore` comment. Flip token to `(closed: ms-8-2)` in session-021.md.

2. **[ms-8-1 → ms-8-2]** Root netlify.toml: CLOSED. Moved to `docs-site/netlify.toml` (verified present and tracked in nested docs-site repo). Root file removed in Block B. Flip token to `(closed: ms-8-2)` in session-027.md.

**Notes re-carried (unchanged, no new evidence)**:

COORDINATION-NOTE (closed: re-carried to go-live by phase-4-review, from ms-7-1): [ms-7-1] analytics-posture code-side cookieless config reconciled against Privacy Notice in ms-7-1; live key + runtime data wiring still owned by follow-up spec (deferred: live-key wiring requires account provisioning and cross-infrastructure coordination, outside ms-7-1 scope). (re-carried at go-live phase-4-review L5 as `[ms-7-1, re-carried → gl-6-5 + gl-8-3]` in the go-live progress register: gl-6-5 creates the PostHog project and sets the key, and gl-8-3 verifies the events live)

COORDINATION-NOTE (closed: merged into the session-030 closure token): [ms-7-2] marketing-site netlify.toml and sitemap `site` are deploy-ready with no live wiring; domain configuration (buy domain, set DNS, wire Netlify) deferred to follow-up spec (deferred: live-infrastructure coordination outside ms-7-2 scope).

COORDINATION-NOTE (closed: go-live gl-4-5, from ms-6-2): [ms-6-2, re-carried → plugin-directory-submission] starter-kit README mentions manual wp.org plugin prerequisite via placeholder URL (`https://wordpress.org/plugins/`); live wp.org plugin directory URL swap deferred (deferred: wp.org plugin submission and directory listing outside marketing-site spec; owner corrected to plugin-directory-submission spec because kit README URL-swap is a blocking prerequisite for that launch sequence). (inbound pointer recorded in plugin-directory-submission/spec.md) (closed by go-live gl-4-5: the kit README swapped the placeholder for the GitHub release asset URL)

**New note emitted**:

COORDINATION-NOTE (closed: merged into the session-030 closure token): [ms-8-2 → live-wiring follow-up spec] Both nested repos now live inside the monorepo working tree as independent `.git` directories. Any continuous deployment (e.g., Netlify) currently wired to the monorepo branches must be repointed to the nested repos, and persistent remotes or hosting for both repos must be provisioned (deferred: remote provisioning and CD wiring requires account-level decisions and DNS coordination, outside this task's scope; owner is the live-wiring follow-up spec).

**Sweep verification**: `rg -n 'COORDINATION-NOTE \(open\)'` in session-028.md returned 4 lines, matching the 4 open notes carried (3 re-carried + 1 new).

### Deviations Recorded

**Deviation 1: Committed starter-kit ZIP**
- **Description**: `marketing-site/.gitignore` no longer ignores `public/downloads/`, and the ZIP is committed into the nested marketing-site repo. Comments rewritten to describe the committed-in-standalone-repo model and the maintenance procedure (run `npm run build:kit` in the monorepo working tree, then commit the regenerated ZIP in the marketing-site repo).
- **Pre-approved**: true (Decision 2, create-next-tasks)
- **Budget-counted**: true
- **Rationale**: Justified by Phase 8's repo-extraction boundary — a standalone marketing-site checkout cannot reach the monorepo themes. The ZIP must be present and committed for the nested repo to be self-contained. Maintenance procedure is explicit.

**Deviation 2: Netlify config move to docs-site**
- **Description**: Created `docs-site/netlify.toml` with standalone config (`[build] command = "npm run build"`, `publish = "dist"`, no `base`, `[build.environment] NODE_VERSION = "24.9.0"`). Appended same `NODE_VERSION` block to `marketing-site/netlify.toml`. Root `netlify.toml` removed at extraction (Block B).
- **Pre-approved**: true (Decision 3, create-next-tasks)
- **Budget-counted**: true
- **Rationale**: Extraction boundary: each nested repo must carry its own deploy config. docs-site previously referenced the root config; extraction makes it self-contained. marketing-site was already at the site root; NODE_VERSION added for parity.

**Deviation 3: NODE_VERSION to marketing-site**
- **Description**: `[build.environment] NODE_VERSION = "24.9.0"` appended to `marketing-site/netlify.toml` (docs-site matches).
- **Pre-approved**: true
- **Budget-counted**: false (folded into Deviation 2's count; same netlify.toml edit operation)

**Deviation 4: Remotes deferred**
- **Description**: Block E (remotes) not executed — no URLs supplied at the gate. Both nested repos have empty `git remote -v` output.
- **Pre-approved**: true (Decision 4, create-next-tasks)
- **Budget_counted**: false
- **Rationale**: Remotes are optional at extraction time; live provisioning is a follow-up spec responsibility. No partial effect from block E since it was not run.

**Deviation 5: Extended pipeline with extraction gate**
- **Description**: Task pipeline includes in-pipeline extraction gate (rehearsal script, evaluator review, human EXECUTE/ABORT choice) plus a post-extraction-verify step, distinct from typical generator→evaluator→documentation flow.
- **Pre-approved**: true (Decision 5, create-next-tasks)
- **Budget_counted**: false
- **Rationale**: Extraction's irreversibility and dual-phase complexity (generator prepares, human+orchestrator execute) justified the pipeline extension. Rehearsal script proved both sites build in isolation before the live extraction; verifier confirmed the extraction's integrity post-execution.

**Deviation 6: Root edits deferred to runbook**
- **Description**: No root `.gitignore` or `netlify.toml` edits were made during generator/evaluator phases. All root mutations (`.gitignore` append, `netlify.toml` deletion) happened at extraction time in the runbook (Block B), under explicit human approval and orchestrator control.
- **Pre-approved**: true (generator discipline enforced per task prompt)
- **Budget_counted**: false
- **Rationale**: Root mutations are irreversible; deferring them to the orchestrator's runbook execution preserves the ability to abort (Block A guards) and keeps the working tree clean during preparation phases.

**Deviation 7: No nested .gitignore additions forced**
- **Description**: Parity check (comparing monorepo-tracked files to nested extraction) identified no file asymmetries requiring new nested `.gitignore` entries. Only nested-specific files (netlify.toml, schema copy, token copy, ZIP, fonts, OG images) differed between the monorepo's pre-untrack tree and the nested initial commits.
- **Correction (ms-8-review M1)**: an earlier wording here said these files were "correctly ignored by the nested repos' inherited `.gitignore` files". That was wrong: git never reads a parent repo's `.gitignore`, so the nested repos inherit nothing. The parity check compared only the currently-tracked file sets, so it could not detect lost ignore-rule coverage for files that do not exist yet (`.env.*`, `*.local`, `*.log`, `logs/`, `.vscode/`, `.idea/`, `*.sw?`, `test-results/`, `dist-ssr/`). ms-8-review review-fix added those rules to both nested `.gitignore` files.
- **Pre-approved**: false
- **Budget_counted**: false (transparency note; no additional entries forced)

Meta-level deviation tracking: Will increment `meta.deviation_tracking.current_count` from 17 to 19 (Deviations 1 and 2 add 2 budget-counted items; Deviation 3 is folded into Deviation 2 and not separately counted). Task `ms-8-2` will be added to `tasks_with_deviations`.

### Lessons Applied

**agent-git-discipline**: All write-capable git operations (`init`, `add`, `commit`) in the generator's rehearsal script were scoped to scratch-path clones with `--show-toplevel` assertion guards. Read-only git (`status`, `ls-files`, `diff`, `rev-parse`) ran against the monorepo and site directories. Extraction gate and verifier also isolated all mutations to nested repos or scratch, leaving the monorepo HEAD and index state under orchestrator control until the task commit.

**schema-generation-invariant**: The extracted tree structure (docs-site's internalized schema + token, marketing-site's committed ZIP) was not hand-edited. The ZIP was regenerated exactly once with `npm run build:kit` (EXIT 0, Sage 70 + 7 pre-built tracked, classic 50, 241.5 KB), verified byte-identical against the committed version, and inspected with `unzip -l` for forbidden patterns.

**handoff-runtime-read**: Generator read live `.gitignore` structure, `netlify.toml` content, and build-script headers before proposing edits. Evaluator read actual monorepo-tracked counts (`git ls-files | wc -l`), parity outputs, and runbook block syntax. Verifier read live nested-repo initial commits and fresh-clone build outputs. No assumptions were made about file content or directory structure.

**test-failures-never-out-of-scope**: All 7 in-place gates (both sites, each running type-check/build/test/check-field-reference) passed. Both fresh-clone gates (14 individual checks across the 2 nested repos) passed. Verifier confirmed no dirty state post-build in either nested repo.

### Task Status Updates

**Status**: passed
**Failure count**: 0 (no failures during task)
**Last failure reason**: (cleared)
**Current phase**: remains 8 (Phase 8 closure sequence continues to ms-8-review)

### Next Task Computation

After ms-8-2 passes, both its dependencies (ms-8-1 and ms-7-1 and ms-7-2) are satisfied. Task `ms-8-review` depends on ms-8-1 and ms-8-2. Both are now `passed`, so `ms-8-review` becomes executable and is the next task.

### Process Reflection

The documentation step required careful multi-phase synthesis: the generator prepared the sites with four discrete edits, the evaluator approved readiness through mechanical checks and manual runbook review, a human gate made the irreversible execution decision, and the verifier performed 14 discrete audit checks across monorepo/nested/clone/in-place dimensions. Stitching these into a coherent record required close attention to the prompt's specific requirements (pre-approved deviations, coordination-note closures, A4's partial-evidence disposition).

Two friction points: (1) Block B's permissioning denial required human switching out of auto mode; this is a documented edge case and did not block the run. (2) The coordination-note re-carry for the wp.org URL required correcting the owner from `[ms-6-2]` to `[ms-6-2, re-carried → plugin-directory-submission]`, since the kit README URL-swap is a blocking prerequisite for that spec's launch, not ms-8-2's responsibility.

The isolated-clone verification of both sites proves self-containment at the point of deployment; the decision to confirm A4's status as `Pending` (not overclaim to `Confirmed` on clone evidence alone) aligns with the template's "partial-evidence third disposition" guidance — evidence is grounded and scaled, but re-copy reliability and drift detection over maintenance remain open questions for phase review.

