# Evaluator: psl-4-1 — Export manifest and script: fail-closed classification, index-only staging, D12 transforms, dangling-link report

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the evaluator for the first half of the public source export. You run the mechanical checks, re-run the real dry run, reconcile the manifest against the live tree yourself, run your own mutation set against scratch repos, check the stage's contents and transforms by content, and review the code, in one integrated assessment. You never modify source or project files. Write a verdict: `pass`, `iterate` or `fail`. This adapts `.context/praxis/templates/evaluator/prompt.md` (selected because the validations hold `type-check` and `lint`): its Working Directory, Error Capture (redirect to a log and read `$?` off the command), Build Invariants, Baseline-Failure Triage (diagnostic only; a red check is never `pass`-eligible), Bespoke runtime-integration check, Subprocess-Injection Audit and verdict rules apply as written. Its browser phase and Docker preflight do not apply (no `browser` validation; nothing here runs PHP). It adds the four-phase packaging audit of `.context/praxis/templates/generator/node-build-script.md` § Companion Evaluator Audit, adapted: the "artefact" is the staged tree.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Task folder: `.context/praxis/specs/public-source-launch/tasks/psl-4-1/`. The host has no `php`. Create one scratch dir with `mktemp -d`, print it, and use its literal path in every later call; write every growing output to a file before reading it (no pipeline ending in `head`, `rg -q` or `grep -q` under `pipefail`).

Read first: the newest `handoffs/generator-result-<n>.md` (its header lines are claims you re-derive, never inputs you trust); the task's `validations` in `.context/praxis/specs/public-source-launch/tasks/index.yaml` (`[type-check, lint, test, check-prefix]`); `scripts/export-source.mjs`, `scripts/export-source.test.ts` and `scripts/export-source.manifest.yaml` (new, untracked: read them with the Read tool); `git diff` (plain, working tree) for `package.json`, `scripts/check-prefix-sweep.mjs`, its test and `.context/praxis/config/commands.json`; `spec.md` D11 to D15; `.context/praxis/research/public-source-export-inventory.md` §§1-7.

**Never read or print the root `.env` or `site/.env`.** This task's manifest names keys only.

## Phase 1: Mechanical checks (collect-all, sequential)

Each with its exit read off the command and its output in a log:

1. `npm run type-check`, `npm run lint`, `npm run test -- --run` (whole suite; record the totals and that `scripts/export-source.test.ts` and `scripts/check-prefix-sweep.test.ts` ran, with their counts).
2. `npm run check:prefix`: exit 0, last line `clean: 0 hits` (the monorepo has the Pro plugin, so no root is skipped and no skip line prints). `release-source` is **not** in `DOMAIN_ROOTS` in this task (psl-4-2 adds it). Then sweep the task's new untracked files in process, because `check:prefix` reads tracked files only: `node -e 'import("./scripts/check-prefix-sweep.mjs").then(({loadContract,findLineHits})=>{const fs=require("fs");const {rows,rules}=loadContract();for(const f of process.argv.slice(1)){let n=0;fs.readFileSync(f,"utf8").split("\n").forEach(l=>{n+=findLineHits(l,rows,rules).length});console.log(f+": "+n+" hits")}})' scripts/export-source.mjs scripts/export-source.test.ts scripts/export-source.manifest.yaml release-source/README.md` (each `0 hits`).
3. `jq . .context/praxis/config/commands.json > /dev/null; echo "exit=$?"` (0), then `jq -r '.validation["export-source"]' .context/praxis/config/commands.json` prints `npm run export:source -- --dry-run`.

## Phase 2: The staging audit

**2a. The real dry run, re-run.** `npm run export:source -- --dry-run --keep-stage > <scratch>/run1.log 2>&1; echo "exit=$?"`. Exit 0, `unclassified: 0`, the dirty-tree WARNING (the task's edits are uncommitted), and exactly one `derived source not tracked yet` warning, for `release-source/README.md` (untracked until the orchestrator commits it; any other is a finding). Every `key: value` line equals the generator's header line of the same meaning; then run it again: `files:` and `tree:` identical (determinism). A difference between your run and the generator's is a finding unless a tracked byte changed between the runs (say which).

**2b. Your own reconciliation, independent of the manifest** (lesson `enumerate-then-reconcile-for-completeness-contracts`). Enumerate the tracked set yourself (`git ls-files`, `git -C docs-site ls-files`, `git -C marketing-site ls-files`, to files) and list the distinct top-level entries and second-level directories with counts. For each, classify it from D12 and the inventory **before** reading the manifest's answer, then compare with the stage (present or absent) and with the generator's reconciliation table. Every entry where your class and the stage disagree is a finding (High when an excluded D12 item is in the stage; Medium when an included item is missing). Check by name at least: `pro/`, `operations/`, `.context/jobs/`, `.frameworks/jobs/`, `.claude/skills/jobs/`, `plans/jobs/`, the Pro plugin, the six Pro scripts, `tests/e2e/premium/`, the premium fixtures, `docker/premium-site/`, the go-live, jobs and premium-architecture spec folders and their research files, the two excluded diagrams, `release-pipeline.md` (included), the two discovery files, the five `baseline/git-stat-recent.txt` files, the inventory, the export tooling, `release-source/`, the monorepo `README.md` (excluded; replaced by the derived one), `scripts/prefix-rename/` (included), `.context/praxis/specs/public-source-launch/` (included), both nested sites (included, including their dot files). Judge the four flagged e2e fixtures against the generator's recorded evidence by re-running its reference search.

**2c. Secrets and personal files never reach the stage.** Over the kept stage: `find <stage> \( -name .env -o -name '.env.*' -o -path '*/playwright/.auth/*' -o -path '*/test-results/*' -o -name node_modules -o -path '*/build/*' \) > <scratch>/forbidden.txt; wc -l < <scratch>/forbidden.txt` (0, except tracked example files such as `site/.env.example`, which you list by name and judge), and `find <stage> -name .git` (none).

**2d. Index-only staging, proven on the real tree without editing it.** Pick one tracked file the generator did not touch and that is clean, confirm its staged bytes equal `git show :<path>` (`cmp`); and confirm a file the task modified in the working tree (`package.json`) is staged with its **index** bytes, not the working-tree bytes (`cmp` against `git show :package.json`, and `cmp` against the working-tree file must differ).

**2e. The transforms, by content.** For each derived file, `diff` the staged file against `git show :<source>` and judge the diff: `completed.yaml` loses exactly the three entries (`jobs`, `go-live`, `premium-architecture-and-section-tools`) and nothing else, and still parses (`node -e` with `js-yaml`); the exported `.gitignore` loses exactly the `/docs-site/` and `/marketing-site/` rules and their comment block, and keeps `.env`, `*.local`, `playwright/.auth/`, `test-results/`, `/build/`, `node_modules`, `dist`, the log rules, `plans/jobs/untracked/*` and `.context/jobs/subjects/` (the spec requirement keeps rules that hide personal files; the generator records the plan departure as a pre-approved deviation); `.claude/CLAUDE.md` and `.frameworks/README.md` lose only the jobs text: the `diff` against `git show :<path>` shows only the `/jobs <route> [args]` mention (CLAUDE.md) and only the `### jobs` section, heading through its trailing blank line (README), removed, and `rg -n -i -e '^### jobs' -e 'jobs/routes\.md' -e '/jobs ' <staged file>` exits 1 for each (a bare word search would hit the discovery section's "jobs-to-be-done", which stays); `LICENSE` is byte-equal to `git show :site/web/app/plugins/section-editor-kit/LICENSE`; `README.md` is absent in this run (the untracked-source warning) and its transform is proven by the generator's scratch test (re-run that test by name and say you relied on it).

**2e2. Tracked-but-ignored paths.** `git -c core.excludesFile=/dev/null ls-files -ci --exclude-standard` in the monorepo and with `-C docs-site` and `-C marketing-site` (each to a file): every path listed is classified `exclude` with a reason or explained in the generator's record (`site/web/app/themes/.gitkeep` at task creation), and none is in the stage.

**2e3. The free-only tolerance and the clone check.** Read the change to `scripts/check-prefix-sweep.mjs`, its test and `scripts/prefix-rename/allowlist.yaml`: the optional roots are exactly `pro`, the Pro plugin and `operations`; the skip happens only when the Pro plugin main file is absent and only for those roots; any other missing root still exits 2; one skip line, naming the roots; the anchor test skips only absent excluded-class files and the root-`README.md` anchor moved to an included file in content-anchor form. Then repeat the generator's Step 5.7 yourself in your kept stage, after 2d's index-only proof: the same overlay (the working-tree bytes of every `include`-classified path `git diff --name-only` lists, and `README.md` from the working-tree `release-source/README.md`; compare your overlaid list with the generator's; a difference limited to tracked bookkeeping under `.context/praxis/specs/public-source-launch/`, such as this task's `handoffs/index.yaml`, is expected, not a finding), then a throwaway repo under the fenced exception (`git -C <stage> init`, LOCAL throwaway identity, `commit.gpgsign false`, `--show-toplevel` asserted, `add -A`, `commit`; `status --porcelain --ignored` holds no `!!`; `npm ci`, `npm run check:prefix`, `npm run test -- --run`): both exit 0, the skip line printed, totals recorded. A red test in the clone is a finding.

**2f. The dangling-link report.** `build/export-source/dangling-links.txt` exists, is not inside the stage, and its totals equal the printed ones. Spot-check three reported references by opening the referring file at the reported line and confirming the target is an excluded path, and one included-path link that must not be reported.

**2g. Subprocess and generated-output sweep.** `rg -n -F -e 'exec(' -e 'execSync(' -e 'execFileSync(' -e 'shell: true' -e 'shell:true' scripts/export-source.mjs; echo "SWEEP_DONE exit=$?"`: every hit is inside the header comment. `git status --porcelain --ignored -- build/export-source` shows the report as ignored (`!!`).

**2h. Your own mutation set**, in scratch git repos you create under your scratch dir (write-capable git only there, `git -C <scratch>/…` on every call; the fenced rehearsal exception of lesson `agent-git-discipline`). Drive the pure classifier and the CLI through `node -e 'import("./scripts/export-source.mjs").then(…)'` or through the test helpers, whichever the module exposes; read its exports first. Write the expected outcome next to each mutation before you run it, and quote the mutated line (lesson `one-mutant-per-asserted-attribute`). At minimum:

| # | Mutation | Expected |
|---|---|---|
| 1 | a new tracked path no rule matches | exit 1 before any staged file; the path is listed |
| 2 | two unclassified paths in different top-level entries | both listed (not only the first) |
| 3 | a path two rules match | exit 1, both rule ids named |
| 4 | a tracked dot file inside an included directory (for example `<dir>/.github/x.md`) | classified as the header's dot rule says |
| 5 | a working-tree edit after `git add` | the stage holds the indexed bytes |
| 6 | an untracked file and a gitignored file on disk | absent from the stage |
| 7 | `completed.yaml` without one of the three entries | the named transform failure |
| 8 | `.frameworks/README.md` with the jobs heading twice | the named transform failure |
| 9 | a stage path inside the scratch "repo" (if the CLI takes an override) or the pure `assertOutsideRepo` | refused |
| 10 | the real manifest: classify `pro/src/main.tsx`, `operations/README.md`, `scripts/export-source.mjs`, `release-source/README.md`, `README.md`, `src/main.tsx`, `docs-site/.gitignore`, `.context/praxis/diagrams/architecture/release-pipeline.md` | exclude, exclude, exclude, exclude, exclude, include, include, include |

A mutation whose outcome differs from the expectation is a finding.

## Phase 3: Qualitative review

- **One classification, fail closed.** Exactly-one-rule semantics; unclassified and doubly matched paths stop before any write; the CLI prints every offending path. The manifest names keys and paths, never values (`rg -n -i 'password|secret|key' scripts/export-source.manifest.yaml` and read every hit: key names only).
- **The manifest's reasons** are specific (a D12 ruling, an inventory row, a plan decision), not "excluded".
- **The `privacy` section** names the root `.env` keys `EXPORT_PRIVACY_VALUES` and `FREEMIUS_PRO_SECRET_KEY`, the nine `site/.env` keys to scan, the five not scanned with reasons, `git config user.email` under `not_scanned` with its noreply reason and a `users.noreply.github.com` guard, and the minimum length 8 (the maker's task-creation decisions); the `reproducibility` section names `github`, `1.0.1`, the asset URL and sha256 `5c5346f7…a61842`.
- **Dot-path behaviour** is stated in the header and pinned by tests; no new dependency in `package.json` (`git diff package.json` shows only the `export:source` script).
- **Transforms located by content**, each failing closed on a missing or duplicated anchor; no line-number anchor in the code.
- **Headers** state the CLI, the exit codes, the index-only staging, the dirty-tree warning, `--keep-stage`, the report path and what psl-4-2 adds.
- **`commands.json`** note and token are true against the script.
- **Forward references** (`For psl-4-2:`, `For psl-4-3:`) exist in the handoff; the `SITE=free` README instruction is routed to psl-4-3.

## Phase 4: Nothing else changed

Delete the stage directories you kept (paths the script printed, confirmed under `/tmp` with `realpath`). `git status --porcelain` lists only the generator's intended files and this task's `handoffs/`; both nested repos are clean; `git rev-parse HEAD` is unchanged from your start.

## Output

Write `handoffs/evaluator-result-<n>.md` per `.context/praxis/templates/handoff/evaluator-result.md`. Open it with bare header lines:

verdict: <pass|iterate|fail>
export_files: <n>
export_tree: <hex>
reproduces_generator: <yes|no: …>
deterministic: <yes|no>
unclassified: <n>
reconciliation_disagreements: <n>
mutations: <passed n / total n>
free_only_clone: <overlaid paths n; check:prefix exit; test exit and totals; !! lines 0>

Then one entry per check (command, exit, verbatim output on failure), your reconciliation table, the transform diffs, the mutation table with actual outcomes, the qualitative findings (blocking first) and the verdict. Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

Do NOT run `git commit`, `git add`, `git stash`, `git rebase`, `git merge`, `git checkout` or `git restore` against the monorepo or a nested repo, and do not edit any file outside this task's `handoffs/` and your scratch dir.
