# Generator: ms-8-2 — Prepare and rehearse the docs-site + marketing-site extraction

You are the generator for task ms-8-2 of the `marketing-site` spec (Phase 8, repo extraction). You do three things:

- make the two site trees ready for extraction;
- rehearse the extraction end to end in a throwaway location;
- write the exact runbook the orchestrator executes at the next human gate.

**You do not perform the extraction, and you do not edit any monorepo-root file.** The root `.gitignore` append, the root `netlify.toml` deletion, `git rm --cached`, `git init` and the commits all run later, in the main thread, and only after a human says `EXECUTE`. That keeps an `ABORT` cheap.

Working directory: `/data/projects/wp-component-editor/`. All paths are relative to that root unless absolute. Each Bash call starts in a fresh shell: variables and `cd` do **not** carry over between calls, so every command that depends on a variable or a directory must set it within the same call.

## Mode-B self-contained brief

Empty `context[]` by design (`generator/general.md` § `self-contained-astro-subpackage` sub-profile). Read the live files in the runtime-read list at session start. The live tree is authoritative over any excerpt quoted here, and line numbers are advisory.

## The end state (after the human gate)

`docs-site/` and `marketing-site/` stay where they are in the working tree. Each becomes its own git repo with one clean-slate initial commit. The plan rejected preserving history; the monorepo keeps the prior history. The monorepo stops tracking both directories and gitignores them. Each nested repo builds, type-checks and tests from a fresh clone with nothing outside it.

## Predecessor Output (read live before authoring)

- **ms-8-1** (passed before you run) made docs-site self-contained. `docs-site/src/styles/tokens.generated.css` and `docs-site/src/lib/field-reference/section.schema.json` are byte-identical copies of the monorepo's generated files, and `skin.css`/`generate.mjs` (`SCHEMA_PATH`) read them. Read ms-8-1's `handoffs/generator-result-*.md` and do not redo its work. If you find a remaining out-of-tree read in docs-site, stop and report it as a blocker.
- **ms-6-1 / ms-7-2: the starter-kit ZIP.**
  - `marketing-site/scripts/build-kit-zip.mjs` writes `public/downloads/starterkit-kit.zip` from the monorepo's `site/web/app/themes/{starterkit,starterkit-classic}`.
  - `astro.config.mjs` calls `buildKitZip()` on every build through an `astro:build:start` integration. That path skips regeneration when the ZIP is fresher than its inputs (`isZipFresh`, mtime-based). It also skips with a log line when the themes are unreachable (`isThemeSourceReachable`, the standalone case), in which case "any previously-emitted ZIP under public/downloads/ remains in place and is still copied into dist/".
  - **`npm run build:kit` is different: its CLI entry calls `buildKitZip({ force: true })`.** It always regenerates, including the full Sage pre-build, so it is slow. Run it once.
  - `marketing-site/.gitignore` currently ignores `public/downloads/`. Its comment and the `build-kit-zip.mjs` header ("It is gitignored ... and never committed") carry the open coordination note `[ms-6-1 → ms-8-2]`.
- **ms-7-2** added `marketing-site/netlify.toml`: `[build] command = "npm run build"`, `publish = "dist"`, deliberately no `base`, no `NODE_VERSION`.
- **ms-7-review L1 fix** committed `marketing-site/scripts/og-source/fonts/{Bitter-Variable.ttf,Manrope-Variable.ttf,OFL.txt}`. These must be in the nested repo.
- **The root `netlify.toml` is docs-site's deploy config**: `base = "docs-site"`, `command = "npm run build"`, `publish = "dist"`, `[build.environment] NODE_VERSION = "24.9.0"`. You do not delete it; the runbook does, on `EXECUTE`.
- **Commit f234f60d** (after the Phase 7 review) touched `marketing-site` comments and `SiteHeader.astro` only. It is already in the tree.
- The root `package.json` `docs:build`/`docs:test` scripts and the `commands.json` `docs-*`/`marketing-*` tokens keep working after extraction, because the directories stay in the working tree. Leave them alone.

Read the current state of every file you edit before changing it.

## Read first (runtime-read list)

- ms-8-1's `handoffs/generator-result-*.md` and `handoffs/evaluator-result-*.md` (under `.context/praxis/specs/marketing-site/tasks/ms-8-1/`).
- Root `.gitignore`, root `netlify.toml`, root `.nvmrc`.
- `docs-site/.gitignore`, `marketing-site/.gitignore`, `marketing-site/netlify.toml`, `marketing-site/astro.config.mjs` (the `buildKitZipIntegration` comment).
- `marketing-site/scripts/build-kit-zip.mjs`: the header comment, `isThemeSourceReachable`, `isZipFresh`, the skip branch in `buildKitZip`, and the CLI entry at the bottom (`force: true`).
- `.context/praxis/research/marketing-site-research.md`: §6 (extraction mechanics and risks).

## Deliverables (all edits inside `docs-site/` or `marketing-site/`, or under `handoffs/`)

### 1. Commit the starter-kit ZIP in the nested marketing-site repo (approved: Decision 2)

- In `marketing-site/.gitignore`, remove the `public/downloads/` rule. Rewrite its comment to explain why: the ZIP is still script-emitted only and never hand-assembled, but it is now committed in the standalone repo, because a standalone checkout cannot reach the monorepo themes to regenerate it.
- Update the `build-kit-zip.mjs` header sentence "It is gitignored (marketing-site/.gitignore) and never committed" to match. Check the `astro.config.mjs` integration comment as well. This is a comment-only change; the logic does not change.
- Maintenance procedure, which belongs in the `.gitignore` comment or the script header: when the themes change, run `npm run build:kit` inside the monorepo working tree, then commit the regenerated ZIP in the marketing-site repo.
- Run `cd marketing-site && npm run build:kit` once, so the ZIP reflects the current themes and README. Then check it with `unzip -l marketing-site/public/downloads/starterkit-kit.zip`: both theme trees, a top-level `README.md`, and no `node_modules`/`vendor`/`.env`. Never assemble or edit the ZIP by hand (`schema-generation-invariant`).

### 2. Netlify configs inside the sites (approved: Decision 3)

- Create `docs-site/netlify.toml`: `[build] command = "npm run build"`, `publish = "dist"`, **no `base` key**, and `[build.environment] NODE_VERSION = "24.9.0"`. Write a header comment for the standalone-repo model (this file sits at the root of the extracted docs-site repo). Use `marketing-site/netlify.toml`'s comment as the shape reference, and drop the monorepo `base`/A3 rationale.
- Add `[build.environment] NODE_VERSION = "24.9.0"` to `marketing-site/netlify.toml`, matching the root `.nvmrc`, with a one-line comment.
- No secrets, account IDs, site IDs or adapters.
- **Do not touch the root `netlify.toml`.** Its deletion is runbook block B.

### 3. Rehearsal script: `handoffs/rehearse-extraction.sh`

Write this script to the task's handoffs folder (`.context/praxis/specs/marketing-site/tasks/ms-8-2/handoffs/rehearse-extraction.sh`), then run it once per site: `bash <path>/rehearse-extraction.sh docs-site` and `bash <path>/rehearse-extraction.sh marketing-site`. Each run is one Bash call.

The evaluator reviews the script and runs it again, so it must be self-contained. It must have this shape (adapt freely, but keep every guard):

```bash
#!/usr/bin/env bash
set -euo pipefail
REPO=/data/projects/wp-component-editor
SITE="${1:?usage: rehearse-extraction.sh <docs-site|marketing-site>}"
case "$SITE" in docs-site|marketing-site) ;; *) echo "bad site"; exit 1;; esac
SCRATCH="$(mktemp -d)"
[ -n "$SCRATCH" ] && [ -d "$SCRATCH" ] || { echo "no scratch dir"; exit 1; }
case "$(realpath "$SCRATCH")" in "$REPO"|"$REPO"/*) echo "scratch is inside the repo"; exit 1;; esac
trap 'rm -rf "$SCRATCH"' EXIT
R="$SCRATCH/rehearsal/$SITE"; C="$SCRATCH/clone/$SITE"
mkdir -p "$R"
rsync -a --exclude node_modules --exclude .git "$REPO/$SITE/" "$R/"
git -C "$R" init -q -b main
test "$(git -C "$R" rev-parse --show-toplevel)" = "$(realpath "$R")"   # never let git walk up to the monorepo
git -C "$R" add -A
git -C "$R" -c user.name=rehearsal -c user.email=rehearsal@example.invalid -c commit.gpgsign=false commit -q -m rehearsal
# ignore parity: monorepo-tracked set vs what the nested .gitignore lets in
git -C "$REPO" ls-files -- "$SITE" | sed "s|^$SITE/||" | sort > "$SCRATCH/mono.txt"
git -C "$R" ls-files | sort > "$SCRATCH/nested.txt"
echo "--- parity diff (< monorepo only, > nested only)"; diff "$SCRATCH/mono.txt" "$SCRATCH/nested.txt" || true
echo "--- nested file count: $(wc -l < "$SCRATCH/nested.txt")"
# hard stops on content that must never be committed
if rg -q '(^|/)(node_modules|dist|\.astro|\.netlify)/|(^|/)\.env' "$SCRATCH/nested.txt"; then echo "FORBIDDEN PATH"; exit 1; fi
if git -C "$R" grep -q 'phc_'; then echo "POSTHOG KEY"; exit 1; fi
# fresh clone + gates
git clone -q "$R" "$C"
cd "$C"
npm ci
npm run type-check
npm run build 2>&1 | tee "$SCRATCH/build.log"
npm run test
# site-specific assertions
#   docs-site:      npm run check:field-reference
#   marketing-site: rg -q 'theme source not reachable' "$SCRATCH/build.log"
#                   test -f dist/downloads/starterkit-kit.zip
#                   compare the sha256sum of dist/downloads/starterkit-kit.zip with "$REPO/marketing-site/public/downloads/starterkit-kit.zip"
echo "REHEARSAL OK: $SITE"
```

If `npm ci` cannot reach the registry, add a documented fallback inside the script that `cp -a` the real `$REPO/$SITE/node_modules` into the clone (never a symlink, which would resolve through the monorepo), and record which path ran.

**Interpreting parity.** Expected nested-only additions are the files this task creates inside the sites: `docs-site/netlify.toml` and `marketing-site/public/downloads/starterkit-kit.zip`. Any other nested-only file means the site's own `.gitignore` is missing a rule the root `.gitignore` was providing (for example root rules like `*.local`, `.vscode/*`, `*.log` or `test-results/`); fix it in the site's `.gitignore`, rerun, and record it as a deviation. Any monorepo-only file is something the nested ignore would drop; investigate it. Record both diffs and the final per-site file counts in the handoff. The runbook's count check depends on those counts.

### 4. Extraction runbook: `handoffs/extraction-runbook.md`

The orchestrator executes this file at the human gate. Write it as **lettered blocks**. Each block is one self-contained Bash call that starts with `set -euo pipefail` and `cd /data/projects/wp-component-editor`, and assumes no variable from an earlier block. The only placeholders allowed are `<MONO_SHA>` (the orchestrator substitutes the literal SHA printed by block A), `<DOCS_COUNT>`/`<MARKETING_COUNT>` (you fill these in with the rehearsal counts), `<CO_AUTHORED_BY>` (the orchestrator's own trailer), and `<URL>` (optional remotes).

- **Block A: preconditions (read-only).**
  - `test ! -e docs-site/.git && test ! -e marketing-site/.git`.
  - `git diff --cached --quiet` (nothing pre-staged).
  - Compare `git status --porcelain --untracked-files=all -- . ':(exclude).context'` against a literal expected list you write into the block (exactly the in-site changes this task made) using `diff`, and fail on mismatch. `.context/` is excluded because pipeline bookkeeping changes there between now and the gate.
  - Print `git rev-parse --short HEAD`. That value is `<MONO_SHA>`.
- **Block B: monorepo root edits (EXECUTE only).**
  - Append the anchored ignore block to the root `.gitignore` with a heredoc: a comment saying the two directories are independent nested git repos inside this working tree, then `/docs-site/` and `/marketing-site/`.
  - `rm netlify.toml`. This is a plain working-tree removal; the end-of-task commit records it.
  - Print the tail of `.gitignore` as confirmation.
- **Block C: untrack.**
  - `git rm -r --cached --quiet docs-site marketing-site`. **Never `git rm` without `--cached`**: that deletes the working tree.
  - `test -z "$(git ls-files docs-site marketing-site)"`.
  - `git check-ignore -q docs-site/package.json` and `git check-ignore -q marketing-site/package.json` as **two separate** checks. A combined call passes if either one is ignored.
- **Blocks D1 (docs-site) and D2 (marketing-site): nested init and commit.**
  - `git -C <site> init -q -b main`.
  - `test "$(git -C <site> rev-parse --show-toplevel)" = "/data/projects/wp-component-editor/<site>"`. Without this, a missing nested repo makes the next two commands act on the monorepo.
  - `git -C <site> add -A`.
  - Hard stops, before any commit:
    - `git -C <site> ls-files` must not match `(^|/)(node_modules|dist|\.astro|\.netlify)/|(^|/)\.env`;
    - `git -C <site> grep --cached -q 'phc_'` must find nothing;
    - `test "$(git -C <site> ls-files | wc -l)" -eq <COUNT>`.
  - Then `git -C <site> commit -q -m "Initial commit: extract <site> from the wp-component-editor monorepo at <MONO_SHA>" -m "<CO_AUTHORED_BY>"`.
  - Print `git -C <site> rev-parse HEAD`.
- **Block E: optional remotes.** `git -C <site> remote add origin <URL>`, only for URLs the human supplied. No push.
- **Abort block X (ABORT only, instead of B through E).** Revert this task's prepared in-site edits so an aborted task commits only bookkeeping:
  - `git restore --source=HEAD --worktree -- <each tracked path you modified>`;
  - `rm -f <each new file you created inside the sites>`;
  - then `test -z "$(git status --porcelain -- docs-site marketing-site)"`. The regenerated ZIP becomes ignored again once `.gitignore` is restored.
  - List the exact paths. They must match your handoff's file list.
- **End-of-task commit note.** After documentation, the orchestrator's normal task commit records the staged deletions, the `.gitignore` append, the `netlify.toml` removal and the `.context/` bookkeeping. Because both sites are now ignored, `git add -A` at the root will not re-add them. Nobody may use `git add -f` on a site path.
- **Recovery notes.**
  - A failure in A changes nothing.
  - A failure in B, or in C before `git rm` ran: `git restore --source=HEAD --worktree -- .gitignore netlify.toml`.
  - A failure after C, and before any nested commit: `git restore --staged docs-site marketing-site` re-tracks the sites. Then revert B.
  - A half-initialized `<site>/.git` (from D, before its commit) may be removed only with the human's explicit permission.
  - Never use `git clean`, `git reset --hard`, or `rm -rf` on a site directory.

## Lesson: agent-git-discipline (weight 3), fenced exception

Against the monorepo and the two site directories, run **only** read-only git: `status`, `diff`, `ls-files`, `check-ignore`, `rev-parse`, `log`, `show`. **Do NOT run `git add`, `commit`, `rm`, `init`, `stash`, `restore`, `reset` or `clean` there.** Above all, never `git init` inside `docs-site/` or `marketing-site/`, and never edit the root `.gitignore` or `netlify.toml`.

The only write-capable git you may run is inside `rehearse-extraction.sh`, where every git command uses `git -C "$R"` (or clones into `$C`) after the scratch path guard and the `--show-toplevel` assertion have passed. If you feel like checkpointing, write it in your handoff instead.

## Boundaries

- Do not change the root `package.json`, `commands.json`, the `build-kit-zip.mjs` logic, the ZIP's contents by hand, docs-site source (ms-8-1's work), or any page or component.
- Do not add remotes, push, or wire any Netlify account.

## Verify

The seven in-place gates must pass. Run each as its own call from the repo root and read the exit code directly:

```
cd docs-site && npm run type-check
cd docs-site && npm run build
cd docs-site && npm run test
cd docs-site && npm run check:field-reference
cd marketing-site && npm run type-check
cd marketing-site && npm run build
cd marketing-site && npm run test
```

Both rehearsal runs must end with `REHEARSAL OK`. After the in-place builds, `git status --porcelain --untracked-files=all -- . ':(exclude).context'` must show only your intended in-site changes and nothing at the monorepo root. `test-failures-never-out-of-scope` (weight 5) applies: a red gate anywhere, in place or in a rehearsal clone, is not a done state.

## Output

Write the generator-result handoff (`.context/praxis/templates/handoff/generator-result.md`) with:

- an implementation summary;
- files created and changed, with absolute paths;
- the ZIP contents listing;
- per site, the rehearsal output: parity diffs, file count, gate outputs, the ZIP hash match for marketing-site, and which `npm ci` path was used;
- the seven in-place gates, verbatim;
- the paths of `handoffs/rehearse-extraction.sh` and `handoffs/extraction-runbook.md`;
- deviations, recording these as `pre_approved: true` (human-approved at create-next-tasks):
  - the committed ZIP,
  - the netlify move,
  - `NODE_VERSION`,
  - the remotes deferral,
  - root edits deferred to the runbook,
  - any nested `.gitignore` additions the parity check forced;
- lessons applied.

Then write `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
