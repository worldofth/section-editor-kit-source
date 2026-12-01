# Evaluator: psl-4-2 — Export gates: privacy scan, ignore-rule parity, reproducibility vs 1.0.1; asset-licence audit; publish-mode sync; A2, A6

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the evaluator for the export's three gates and its publish mode. You run the mechanical checks, re-run the full dry run (every gate, including a fresh clone, `npm ci` and the free build), re-prove the `dist/` comparison against the published 1.0.1 asset yourself, run your own mutation set against scratch stages, audit the licence table against the tree, and check the A2 and A6 rows. You never modify source or project files. Write a verdict: `pass`, `iterate` or `fail`. This adapts `.context/praxis/templates/evaluator/prompt.md` (selected because the validations hold `type-check` and `lint`): its Working Directory, Error Capture, Build Invariants (including the negative-control paragraph), Baseline-Failure Triage (diagnostic only), Bespoke runtime-integration check, Subprocess-Injection Audit, **§ Bespoke Executable Phase "Secret checks"** and verdict rules apply as written. Its browser phase and Docker preflight do not apply. It adds `.context/praxis/templates/generator/node-build-script.md` § Companion Evaluator Audit, with one unread-class probe per class the gates' headers list as unread.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Task folder: `.context/praxis/specs/public-source-launch/tasks/psl-4-2/`. The host has no `php`. One scratch dir from `mktemp -d`, printed and reused by its literal path; every growing output to a file before reading it.

Read first: the newest `handoffs/generator-result-<n>.md` (its header lines are claims you re-derive); if its first line is `decision: needed`, read the paragraph, confirm the stop was justified (a real privacy hit, a missing `EXPORT_PRIVACY_VALUES`, a `dist/` difference with its diagnosis, an undeterminable licence), record `verdict: iterate` with the decision as the only finding, and stop. Otherwise read `scripts/export-source.mjs`, its test and manifest, `git diff` for `scripts/check-package-pro.mjs` and its test, `release-source/THIRD-PARTY.md`, `git diff -- .context/praxis/specs/public-source-launch/spec.md`, and the task's `validations` (`[type-check, lint, test, check-prefix, export-source]`).

**Secrets.** Never read or print the root `.env` or `site/.env` in a shell, never put a `.env`-touching command in a Bash call with another check, and never write a value anywhere. The script's in-process scan is the exact-value check; your own sweeps are shape sweeps with self-match-proof patterns and a run-time positive control (`evaluator/prompt.md` § Secret checks).

## Phase 1: Mechanical checks (collect-all, sequential)

1. `npm run type-check`, `npm run lint`, `npm run test -- --run` (whole suite; record totals and that `scripts/export-source.test.ts` and `scripts/check-package-pro.test.ts` ran).
2. `npm run check:prefix` (exit 0, `clean: 0 hits`); `release-source` is now in `DOMAIN_ROOTS` and in the free-only optional-roots list (read both constants). Sweep the untracked `release-source/THIRD-PARTY.md` in process: `node -e 'import("./scripts/check-prefix-sweep.mjs").then(({loadContract,findLineHits})=>{const fs=require("fs");const {rows,rules}=loadContract();for(const f of process.argv.slice(1)){let n=0;fs.readFileSync(f,"utf8").split("\n").forEach(l=>{n+=findLineHits(l,rows,rules).length});console.log(f+": "+n+" hits")}})' release-source/THIRD-PARTY.md` (`0 hits`).
3. `npm run export:source -- --dry-run --keep-stage > <scratch>/dry.log 2>&1; echo "exit=$?"` with a Bash timeout of at least 1200000 ms (the `export-source` token plus `--keep-stage`). Exit 0. Record every `key: value` line.
4. **The suites in a free-only clone with this task's sweep edit** (from step 3's `clone_dir:`): `cp -a` it to a new scratch path, overlay the working-tree `scripts/check-prefix-sweep.mjs` and its test (the generator's Step 5b list), commit the overlay with a throwaway identity under the fenced exception, then `npm run test -- --run` and `npm run check:prefix`: each exit 0, the one skip line naming `release-source` with the Pro and operations roots; totals recorded.

## Phase 2: The gates, re-derived

**2a. Reproduce the generator's values.** `files:`, `tree:`, `git_tree:`, `tracked:`, `executables:`, `dist_files:` and `dist_equal: yes` equal the generator's header lines; a second dry run gives the same `files:`, `tree:` and `git_tree:`. A difference is a finding unless a tracked byte changed between runs (name it).

**2b. Reproducibility, independently.** Do not trust the script's comparison alone:

- Download `https://github.com/worldofth/section-editor-kit/releases/download/1.0.1/section-editor-kit.zip` yourself (`curl -sSL -o <scratch>/ref.zip …`, first hop and final status recorded per lesson `live-checks-read-served-bytes`), `sha256sum` it: `5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842`.
- In the kept clone (`clone_dir:`), take `site/web/app/plugins/section-editor-kit/dist`, copy it to scratch, delete `*.map`, `vite.svg` and `sprites/test-icons.svg`, strip source-map comment lines from `.js` and `.css` with a Node one-liner that imports `SOURCE_MAP_COMMENT_LINE` from `scripts/package-free.mjs`, unzip the reference's `section-editor-kit/dist/` into scratch, and `diff -rq` the two: no output, exit 0. Count the files on each side.
- **Negative control** (`evaluator/prompt.md` § Build Invariants, negative-control paragraph): change one byte of one file in your scratch copy of the fresh `dist/` and show the script's exported compare function (or `diff -rq`) reports that path; then confirm the real clone is untouched.
- The header and handoff state that only `dist/` is compared, why the ZIP is not (psl-3-review M1 at HEAD) and why `wporg` has no reference; the channel is read from the manifest and validated through `channelRules`.

**2c. Ignore parity, independently.** In the kept stage (it is a git repo after the gate's commit), run `git -C <stage> -c core.excludesFile=/dev/null check-ignore -q --no-index <probe>; echo "$? <probe>"` over the generator's probe list, and the same in the monorepo root (the global-ignore override keeps the host's own ignore file out of both sides). Every must-be-ignored probe exits 0 in the stage; every control exits 1; each probe's stage verdict equals the monorepo's except `docs-site/…` and `marketing-site/…`. `git -C <stage> ls-files -ci --exclude-standard` is empty; `git -C <stage> status --porcelain --ignored` has no `!!` line. Add two probes of your own the generator did not list, chosen from the root `.gitignore` (for example `yarn-error.log`, `pnpm-debug.log.1`), and judge them the same way.

**2d. The privacy scan's domain and output.**

- The script's header lists the scanned classes, the inflated containers (ZIP entries, recursively; PNG `zTXt` and compressed `iTXt`) and the unread classes with reasons, including text rendered into image pixels. Enumerate the stage's file classes yourself (`find <stage> -type f -name '*.*' | sed 's/.*\.//' | sort | uniq -c | sort -rn`, to a file) and check every compressed-container class present is either inflated or justified.
- The dry-run log prints key names and counts only. Shape sweep over the log and this task's folder (self-match-proof patterns, control built at run time):

```
T="$(mktemp -d)"
printf 'ghp%s\ngithub%s\nx@tom%shopkins.example\nsk%s\n' '_PLANTEDcontrol0001' '_pat_PLANTED' '-' '_live_PLANTEDcontrol0001' > "$T/control.md"
rg -c -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e '@tom[-]hopkins' -e 'sk[_]live_' "$T/control.md"; echo "control exit=$?"
rg -n -e 'ghp_[A-Za-z0-9]' -e 'github[_]pat_' -e '@tom[-]hopkins' -e 'sk[_]live_' <scratch>/dry.log .context/praxis/specs/public-source-launch/tasks/psl-4-2/ release-source/ scripts/export-source.manifest.yaml; echo "SWEEP_DONE exit=$?"
rm -rf "$T"
```

  The control prints `4`; the sweep prints nothing with exit 1. A hit is `fail` (name file and line only, never quote it).

**2e. Your own mutation set** on copies of the kept stage (`cp -a <stage> <scratch>/m<n>`) and scratch env files you write under your scratch dir with run-time values (never the real `.env` files), driving the script's exported functions through `node -e 'import("./scripts/export-source.mjs").then(…)'` with the env paths passed as options (read the exports and options first). Quote each mutation and write its expected outcome before the run (lesson `one-mutant-per-asserted-attribute`):

| # | Mutation | Expected |
|---|---|---|
| 1 | a run-time value planted in a text file and passed as a scan value | privacy fails; key and path printed; value absent from output |
| 2 | the same value inside a new deflated entry of a copy of `tests/e2e/shared/fixtures/sample-failure.zip` in the stage copy | caught, path and entry named |
| 3 | the same value in a `zTXt` chunk of a copy of a staged PNG | caught |
| 4 | the value as a file name | caught |
| 5 | an env file lacking `EXPORT_PRIVACY_VALUES` | could-not-run naming the key |
| 6 | a `site/.env`-shaped file with an extra key in neither list | could-not-run naming the key |
| 7 | a scan value of 7 characters | could-not-run naming the key |
| 8 | the stage copy's `.gitignore` without its `.env` rule | ignore parity fails naming `.env` |
| 9 | the stage copy's `.gitignore` with `/docs-site/` restored | the nested-site control fails |
| 10 | one byte changed in a copy of the fresh `dist/` | `dist/` comparison fails naming the path |
| 11 | a `.map` file left in a copy of the fresh `dist/` | fails (or is stripped, if the strip runs inside the compare: record which and whether it matches `package-free.mjs`) |
| 12 | publish mode with a scratch working copy inside the repo path | refused |
| 12b | `--privacy-scan <scratch dir>` over a copy holding a run-time planted value (passed as an option or a scratch env file) | exit 1, key and path named, value absent |
| 13 | publish mode into a scratch clone with a stale extra file | the file is removed, `.git/` untouched (`HEAD` and `refs` unchanged), `wc_tree` equals `tree` (only if the publish mode can run on a committed tree; otherwise rely on the generator's test, re-run it by name, and say so) |

**2f. `readEnvValue` and the Pro checker.** `readEnvSecretValue` is a wrapper with unchanged behaviour (its tests pass; `git diff scripts/check-package-pro.mjs` changes nothing else). `npm run release:pro` is not required (the Pro packager does not import the changed function; confirm with `rg -n 'readEnvSecretValue|readEnvValue' scripts/`).

**2g. The licence audit.** Enumerate the stage's binary and third-party classes yourself and compare with the generator's table and `release-source/THIRD-PARTY.md`: each class present appears with a source and a licence; open two cited licence files in the tree and one upstream citation (its quoted sentence, fetched if reachable) and confirm they say what the table says; any `exclude` reclassification is in the manifest with a reason and the asset is absent from the stage. `rg -n '\x{2014}' release-source/THIRD-PARTY.md; echo "exit=$?"` (exit 1). `THIRD-PARTY.md` is in the stage as a derived file, byte-equal to `git show :release-source/THIRD-PARTY.md` once committed (before the commit it is untracked: confirm the dry run's derived-source warning names it, or that the generator recorded why not).

**2h. Subprocess sweep.** `rg -n -F -e 'exec(' -e 'execSync(' -e 'execFileSync(' -e 'shell: true' -e 'shell:true' scripts/export-source.mjs; echo "SWEEP_DONE exit=$?"`: hits only in the header comment.

## Phase 3: AVL and qualitative review

- **A2 and A6** in `spec.md`: only those rows changed; A2 `Confirmed` with a Validation Method whose every cited line exists in the dry-run output you reproduced and an Outcome stating the scope (`dist/` only; the ZIP at HEAD differs by the unreleased M1 fix; `update.json` not compared); A6 `Confirmed` or `Refined` matching the audit. A5 still `Pending`. A status its evidence does not support is a finding.
- **Gate order and fail-closed behaviour**: classify → stage → transforms → privacy → ignore parity → reproducibility → (publish) sync; any failure stops before the working copy is touched; the publish mode refuses staged-but-uncommitted bytes in any repo's index and an untracked derived source, and only warns (paths named) on working-tree-only changes to tracked files, so the pipeline's own tracked `handoffs/index.yaml` edits never block it; `git config user.email` is not scanned and fails closed unless it is a `users.noreply.github.com` address; `FREEMIUS_PRO_SECRET_KEY` absent fails closed; the `--privacy-scan <dir>` mode exists, is read-only, and shares the scan's value sources and rules.
- **No value leaves the process**: read every `console.*`, thrown message and returned object in the privacy code path.
- **The input-set statement** for the reproducibility gate is in the handoff and true (the CSS input is pinned to `src/`; the clone holds every file the build reads).
- **Headers and `commands.json` note** state the gates, their scopes, unread classes and the publish mode.
- **Forward references**: `For psl-4-3:` (`THIRD-PARTY.md`, the kept clone) and `For psl-4-4:` (the rehearsal values, `git_tree`, the publish-mode CLI) exist.

## Phase 4: Nothing else changed

Delete every kept stage and clone (paths the script printed, `realpath` under `/tmp`). `git status --porcelain` lists only the generator's intended files and this task's `handoffs/`; both nested repos clean; HEAD unchanged.

## Output

Write `handoffs/evaluator-result-<n>.md` per `.context/praxis/templates/handoff/evaluator-result.md`. Open it with bare header lines:

verdict: <pass|iterate|fail>
export_files: <n>
export_tree: <hex>
export_git_tree: <hex>
reference_zip_sha256: <hex>
dist_equal_independent: <yes|no: paths>
ignore_parity_independent: <all as expected | failures: …>
privacy_output_clean: <yes|no>
mutations: <passed n / total n>
clone_suites: <overlaid paths n; test exit and totals; check:prefix exit and skip line>
avl: <A2 …; A6 …; A5 Pending>

Then one entry per check (command, exit, verbatim output on failure), the comparison and mutation tables, the licence audit check, the findings (blocking first) and the verdict. Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

Do NOT run `git commit`, `git add`, `git stash`, `git rebase`, `git merge`, `git checkout` or `git restore` against the monorepo or a nested repo, and do not edit any file outside this task's `handoffs/` and your scratch dir.
