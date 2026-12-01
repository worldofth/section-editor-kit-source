# Task Creation Result — ms-8-2

## Task overview

ms-8-2 is the second task of Phase 8 (repo extraction) and the last implementation task of the `marketing-site` spec. It turns `docs-site/` and `marketing-site/` into independent nested git repos, each with one clean-slate initial commit. The monorepo untracks and gitignores both. Each repo has to build, type-check and test from a fresh clone. The plan treats the git operations as orchestrator- or human-owned and the extraction as irreversible. The task therefore prepares and rehearses everything in agent steps, and executes the real extraction only at a human gate inside the pipeline.

Three gaps the plan did not cover were resolved at create-next-tasks with human approval.

- **The starter-kit ZIP.** It is gitignored, and a standalone checkout cannot regenerate it because the themes live in the monorepo. The standalone deploy would therefore 404 on Download (the open `[ms-6-1 → ms-8-2]` note). It is now committed in the nested marketing-site repo.
- **The root `netlify.toml`.** It is docs-site's deploy config (`base = "docs-site"`), and it moves to `docs-site/netlify.toml`.
- **The plan's "add each site's own remote".** Neither remote exists yet, so this becomes optional at the gate.

## Template catalogue patterns referenced

The generator follows `generator/general.md`, using the `self-contained-astro-subpackage` sub-profile for the config edits, plus a custom extraction-preparation section. Nothing in the catalogue covers rehearsing an irreversible git operation. The rehearsal is the generator prompt's backbone:

1. Copy the site into a scratch directory outside the monorepo.
2. `git init`, `add` and `commit` there.
3. Check ignore parity against the monorepo's tracked set. This catches root-only ignore rules (`*.local`, `.vscode/*`, logs) that the nested `.gitignore` does not carry.
4. `git clone`, `npm ci`, and run the gates in the clone.

The evaluator adapts `evaluator/prompt.md`: the Isolated Sub-Package mechanical profile, an independent repeat of the rehearsal, a config-edit audit, and a line-by-line runbook review. The runbook review lists hard-High patterns: `git rm` without `--cached`, a root-level `git add -A`, a forced add, `git clean` or `reset --hard`, a push, or an unconditional remote. The extraction step is a custom main-thread `type: human` script that adapts the one-decision shape of `review/human-decision.md`. The post-extraction verifier is a custom read-only step built on the evaluator structure. Documentation uses `documentation/deviation.md`. Proposed catalogue candidate: a "prepare, rehearse, gate, execute, verify" pattern for irreversible operations, if it recurs.

## Validations rationale

`validations` is the seven subpackage tokens `[docs-build, docs-type-check, docs-test, docs-check-field-reference, marketing-build, marketing-type-check, marketing-test]`, all present in `commands.json`, with no lint tokens because none exist. This corrects the create-tasks default `[build]`, which is root-scoped and `not-applicable` here. These tokens guard the in-place tree. The extraction's real proof is the fresh-clone gate run three times: in the generator's rehearsal, in the evaluator's independent rehearsal, and against the actual nested repos in post-extraction-verify. There is no browser validation, because nothing user-facing changes.

## Prompt design choices

The design goal is to make the irreversible step boring. Everything that can go wrong is tried first in scratch, and the human sees a runbook that has already been rehearsed and reviewed. `agent-git-discipline` is kept and fenced explicitly. Against the monorepo and the site directories, agents run only read-only git. Write-capable git is allowed only inside a `mktemp` directory the agent has asserted is outside the repo. All real git operations run in the orchestrator's main thread at the gate, after an explicit `EXECUTE`. Anything else counts as an abort.

The monorepo commit is left to the normal task-completion commit, so the audit trail stays one commit per task. Because both paths are now ignored, the prompts warn in three places that this commit must not `git add` anything under them (`git add -f` would re-track them). The verifier is read-only and the pipeline header comment forbids looping back to the generator after extraction, because the extraction cannot be re-run: a post-extraction failure becomes a `failed` status with human-owned recovery.

The phase review (fix all) hardened the design in five ways.

- **Rehearsal as a script.** The rehearsal is a reviewed, self-contained script (`handoffs/rehearse-extraction.sh`), not prose steps, because each Bash call is a fresh shell and an unscoped `git init`/`add`/`commit` could otherwise land in the monorepo. Every git command is `git -C`-scoped behind a `realpath` scratch guard and a `--show-toplevel` assertion.
- **Self-contained blocks.** The runbook is made of lettered single-call blocks with no cross-block variables. The orchestrator substitutes `<MONO_SHA>` literally.
- **Root edits only on EXECUTE.** The generator never touches a monorepo-root file. The `.gitignore` append and the root `netlify.toml` removal are runbook block B, run only on `EXECUTE`. An `ABORT` runs block X, which reverts the in-site edits, so an aborted task commits only bookkeeping instead of a half-extracted state.
- **Hard stops before each nested commit.** Blocks D1/D2 stop on a forbidden path, a `phc_` key, or a file count that differs from the rehearsal.
- **Status intent defined at the gate.** The extraction prompt defines the `task_status_intent` for every path. Both failure paths use `failure_count: 3`, so work-next blocks the task instead of auto-retrying a generator against repos that are already extracted. Clarifying questions at the gate are answered without being treated as a decision.

## Concerns and risks

- **Pipeline compatibility.** This is the first work-next task to pair a flat-dialect pipeline with a `type: human` step carrying a `decisions:` map. work-next E.2 documents both the field and the map, but no flat-pipeline task has exercised them yet. The orchestrator should read `extraction/prompt.md` closely.
- **Live docs deploy.** The human did not answer whether a Netlify site currently deploys docs from the monorepo. If one does, it stops tracking docs changes after this commit until it is repointed. That is flagged at the gate, and as an open note owned by the follow-up spec.
- **`npm ci` network access.** Three fresh-clone runs need registry access. All prompts give a `cp -a node_modules` fallback (never a symlink, which would resolve through the monorepo).
- **Search tools after extraction.** Once both directories are gitignored in the monorepo, ripgrep and the editor's search may skip them when run from the monorepo root. That changes how future agents see these sites. ms-8-review is asked to check this and recommend a mitigation if needed.
