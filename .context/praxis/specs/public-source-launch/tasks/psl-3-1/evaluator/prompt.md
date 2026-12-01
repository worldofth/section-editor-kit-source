# Evaluator: psl-3-1 — Channel-aware free packager and check gate (`github`: Update URI + updater dir; `wporg`: neither, no updater code patterns); `build/<channel>/` outputs (P4)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the evaluator for a release-gate change: the free packager and its checker become channel-aware. You run the mechanical checks, re-run both channels' builds, re-prove every parity claim, run your own mutation set against scratch copies, run Plugin Check on the `wporg` build with a planted positive control, and review the code, in one integrated assessment. You never modify source or project files. Write a verdict: `pass`, `iterate` or `fail`. This adapts `.context/praxis/templates/evaluator/prompt.md` (selected because the validations hold `type-check` and `lint`): its Working Directory, Error Capture (redirect to a log and read `$?` off the command), Docker Preflight, Build Invariants (including the negative-control paragraph), Baseline-Failure Triage (diagnostic only; a red check is never `pass`-eligible), Bespoke runtime-integration check, Subprocess-Injection Audit and verdict rules apply as written. Its browser phase does not apply (no `browser` validation). It adds the four-phase packaging audit of `.context/praxis/templates/generator/node-build-script.md` § Companion Evaluator Audit, including one unread-class probe per class the checker's header lists as unread.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Task folder: `.context/praxis/specs/public-source-launch/tasks/psl-3-1/`.

Read first: the newest `handoffs/generator-result-<n>.md` (its header lines are claims you re-derive, never inputs you trust); the task's `validations` in `.context/praxis/specs/public-source-launch/tasks/index.yaml` (`[type-check, lint, test, release-free, release-pro, plugin-check]`); `scripts/package-free.mjs`, `scripts/check-package.mjs` and both test files as changed (`git diff`, plain, for the working tree); the installed `site/web/app/plugins/plugin-check/includes/Checker/Checks/Plugin_Repo/Plugin_Updater_Check.php`.

Never run two of `package:free`, `check:package`, `release:free`, `release:pro` or `plugin-check.sh` at once. Create one scratch dir with `mktemp -d`, print it, and use its literal path in every later call.

## Phase 1: Mechanical checks (collect-all, sequential)

Docker preflight first (`make up SITE=free`, then `make up SITE=premium` for `release:pro`). Each command with its exit read off the command:

1. `npm run type-check`, `npm run lint`, `npm run test -- --run` (whole suite; record the totals and that `scripts/check-package.test.ts`, `scripts/package-free.test.ts` and `scripts/check-package-pro.test.ts` ran).
2. `npm run release:free`: four steps, both channels print `OK: every rule passed`. Record both packager `zip: … sha256` lines.
3. `npm run release:pro`: record the ZIP sha256; it must equal the generator's `p0_pro_zip_sha256` (Pro's packager imports the changed module; equal bytes are the proof its behaviour did not change). Cross-check P0 against the independent record: psl-2-review's review-fix recorded the Pro ZIP sha256 as `c80e25ba…` (`tasks/psl-2-review/handoffs/review-fix-result-1.md:103`), so P0 starts with `c80e25ba` unless a Pro input changed since (`git log --oneline 64fcd909..HEAD -- site/web/app/plugins/section-editor-kit-pro scripts/package-pro.mjs scripts/package-free.mjs pro src public build-profiles vite-plugins vite.config.ts tsconfig.json tsconfig.app.json tsconfig.node.json package.json package-lock.json .gitignore .ignore`, Pro's `PRO_SOURCE_STATUS_PATHS`, `scripts/package-pro.mjs:198-215` at task creation; read the list live).
4. `bash scripts/plugin-check.sh` (no `ARTIFACT`): exit 0 against the new default. Record the `gate:` and `gate result:` lines.

## Phase 2: Packaging audit

**2a. Parity, re-derived.**

- **F0 == wporg.** The `wporg` ZIP sha256 you just built equals the generator's `f0_zip_sha256`, because the `wporg` channel drops nothing and transforms nothing while no `includes/Updater/` exists. F0 cannot be rebuilt without reverting the scripts (and `git stash` is never used in this repo), so cross-check it against an independent record instead: the last recorded `release:free` sha256 at the pre-task HEAD is `0b9781b81916118a498124010fd73b0c80cef738011bcf91721ae2695a285955` (`tasks/psl-2-review/handoffs/review-fix-result-1.md:103`, after the review-fix's docblock edits). Confirm with `git log --oneline 64fcd909..HEAD -- site/web/app/plugins/section-editor-kit packages scripts/package-free.mjs src public build-profiles vite-plugins vite.config.ts tsconfig.json tsconfig.app.json tsconfig.node.json package.json package-lock.json .gitignore .ignore` (the packager's `SOURCE_STATUS_PATHS`, which is also `operations/release-free.md` Block F's `inputs` list minus the checker files) that no shipped input changed since (any listed commit makes the record stale: say so and rely on the generator's F0 alone). `f0_zip_sha256` equal to that record and to the `wporg` sha is the proof.
- **github versus wporg by content.** Unzip both ZIPs into the scratch dir; `diff -r` shows exactly one differing file, `section-editor-kit/section-editor-kit.php`, and the file diff is exactly one added line equal to `channelRules('github').headerLine` (read it with `node -e 'import("./scripts/package-free.mjs").then(m=>console.log(JSON.stringify(m.channelRules("github"))))'`), directly after the `Requires at least:` line.
- Each ZIP has exactly one top-level folder `section-editor-kit/` (`unzip -Z1 <zip> | cut -d/ -f1 | sort -u`, written to a file first, then read: shell hazard on early-exit readers).
- The tree and the ZIP agree for each channel: `diff -rq <unzipped>/section-editor-kit build/<channel>/section-editor-kit` prints nothing.
- The legacy outputs `build/section-editor-kit/` and `build/section-editor-kit.zip` are gone (the generator deleted them).

**2b. Subprocess and generated-artefact sweep.** The five-pattern sweep over both scripts in one Bash call, with a completion marker: `rg -n -F -e 'exec(' -e 'execSync(' -e 'execFileSync(' -e 'shell: true' -e 'shell:true' scripts/package-free.mjs scripts/check-package.mjs; echo "SWEEP_DONE exit=$?"`. Every hit is inside the header comment. `git status --porcelain --ignored -- build/` shows the outputs as ignored (`!!`), never tracked.

**2c. The CLI contracts.** Each through its own Bash call with the exit code captured, never against the real `build/` for a mutating case:

- `node scripts/package-free.mjs` (no channel), `--channel=svn`, `--channel=github --channel=wporg`, `--channel=github extra`: each exits 1 with one `[package-free] FAILED:` line and builds nothing (check `build/` mtimes before and after, or that no `npm run build:free` output appears).
- `node scripts/check-package.mjs` (no channel) and `--channel=svn <scratch copy>`: each exits 2 with a named message.
- `node scripts/check-package.mjs --channel=wporg build/github/section-editor-kit`: exits 1, and the failing rules are `main-file` (the header) and `source-parity` (the main file differs from the `wporg` expectation); read the failing-rules line and confirm no other rule fired. The reverse (`--channel=github` on the `wporg` tree) exits 1 on the same two rules.

**2d. Your own mutation set** (scratch copies made with `cp -a build/<channel>/section-editor-kit <scratch>/<name>`). Each CLI run of `node scripts/check-package.mjs` rebuilds `FREE/dist` for its freshness rule (`check-package.mjs:878-886`), several minutes per run. So judge rows whose expectation involves only pure rules through the pure API, `node -e 'import("./scripts/check-package.mjs").then(m=>{const r=m.inspectPackage("<scratch>/<name>",{channel:"<channel>"});console.log(JSON.stringify(r.filter(x=>x.status!=="pass").map(x=>[x.name,x.hits.slice(0,3)])))})'` (pass whatever options the generator's `inspectPackage` requires, read from its docblock), and use one CLI run, `node scripts/check-package.mjs --channel=<channel> <scratch>/<name>`, only for rows whose expectation names `source-parity` (a CLI rule); you may batch several source-parity mutations into one copy when their expected hits are distinct lines, and say which rows were batched. Apply each mutation with the Edit tool or `perl -pi -e 's/\Q<old>\E/<new>/'`, quote the mutated line with `rg -n -F` before the run, and write the expected outcome next to it before you run it (lesson `one-mutant-per-asserted-attribute`). Build every pattern string at run time with `printf` so this prompt's text is not itself a fixture. At minimum:

| # | Channel | Mutation | Expected |
|---|---|---|---|
| 1 | wporg | an `Update URI:` line in the main header | `main-file`, `source-parity` |
| 2 | wporg | a new `includes/Updater/Probe.php` | `updater`, `source-parity` |
| 3 | wporg | each of the eleven installed patterns, one per run, in a new `includes/` PHP file (eleven runs; for each `#…#i` pattern, use a mixed-case value) | `updater`, `source-parity` |
| 4 | wporg | one pattern in a PHP file under third-party `vendor/` (for example `vendor/symfony/yaml/Probe.php`) | `updater` only (source-parity skips vendor/) |
| 5 | wporg | a PHP file named `…/plugin-update-checker.php` | `updater`, `source-parity` |
| 6 | wporg | one pattern in a non-PHP shipped file (`readme.txt`) | `source-parity` only; `updater` passes because Plugin Check reads PHP only: confirm the header states this unread class |
| 7 | github | the header line deleted | `main-file`, `source-parity` |
| 8 | github | the header line's URL changed | `main-file`, `source-parity` |
| 9 | github | the header line duplicated | `main-file`, `source-parity` |
| 10 | github | the header line moved above `Requires PHP:` | `source-parity` (and `main-file` only if the rule pins the position; record which) |
| 11 | github | one pattern in an `includes/` PHP file | `source-parity` only (no scan for `github`) |

Then the `requiredPaths` mechanism: the real `github` list is empty in this task, so prove the mechanism the way the generator's tests do (a test-only override or a scratch `channelRules`-shaped option through the pure API, run with `node -e` against a scratch tree): a missing required path fails `updater`. If the only proof is the generator's own test, re-run that one test by name and state that you relied on it.

A mutation whose actual outcome differs from the expected one is a finding: either the rule over- or under-fires, or the header's co-firing notes are wrong.

**2e. The patterns against the installed source.** Extract the regexes from `Plugin_Updater_Check.php` (`look_for_update_uri_header`, `look_for_updater_file`, `look_for_plugin_updaters`, `look_for_updater_routines`; line numbers were `:111-145`, `:155-176`, `:188-197` and `:233-237` at task creation) and compare them one by one, with their case flags, against the checker's exported list. A missing pattern, an extra one, or a changed flag is a High finding. Record the Plugin Check version from `site/composer.json` require-dev.

**2f. Consumers.** Re-run the consumer enumeration yourself: `rg -n --hidden -e 'build/section-editor-kit($|[^-])' -g '!node_modules' -g '!.context/praxis/specs/**' -g '!.context/praxis/research/**' -g '!.context/praxis/lessons/**' . > <scratch>/legacy.txt` (the anchored pattern matches the free legacy path only, never Pro's `build/section-editor-kit-pro…` or a channel path such as `build/github/section-editor-kit`, so every hit is a reader still on the legacy free path). Each hit must be in the generator's table with a disposition: an `operations/` line routed to psl-3-4, a diagram line routed to the documentation step, a template line routed to psl-3-review, a historical record, or a test's own scratch-fixture layout (`scripts/assemble-release-mirror.test.ts:69`). A production script, a `commands.json` note or `validation` value, the `Makefile` help text or `release-mirror/README.md` still naming the legacy path is a High finding. Then confirm the new paths where a literal hit is required: `rg -n -e 'build/(github|wporg)/section-editor-kit' scripts/plugin-check.sh scripts/assemble-release-mirror.mjs .context/praxis/config/commands.json` hits in each file (the `plugin-check.sh` default, the assembler's edited header comments, the notes). In `scripts/package-free.mjs` and `scripts/check-package.mjs`, quote the expression that builds `build/<channel>/section-editor-kit` (a literal, a template string or `join(…, 'build', channel, …)`) and the unit test that asserts each channel's default directory; a literal is not required there. `package.json` and the `Makefile` help text need no path but must use the channel form: `release:free` chains four invocations, each with `--channel=github` or `--channel=wporg`, while `package:free` and `check:package` stay channel-free entry points (`node scripts/package-free.mjs`, `node scripts/check-package.mjs`), because the caller supplies the required channel after `--` and a second `--channel` is a named failure; the help text names `npm run release:free` or the `wporg` channel, and `commands.json` → `validation.package-free` and `validation.check-package` carry `--channel=wporg`.

## Phase 3: Plugin Check on the `wporg` build, with a planted positive control

`bash scripts/plugin-check.sh` judges what it is given; prove the default is the `wporg` build and that the gate catches an updater.

1. **Control run.** `cp -a build/wporg/section-editor-kit <scratch>/pcp-control`, insert ` * Update URI: https://github.com/worldofth/section-editor-kit` after `Requires at least:` in the copy's main file (quote it), then `ARTIFACT=<scratch>/pcp-control bash scripts/plugin-check.sh; echo "exit=$?"`. Expected: exit 1, and `build/pcp-report.json` carries a `plugin_updater_detected` ERROR in `A_repo`. Read the report with `jq` and quote the item.
2. **Real run** (the control overwrote the report): `bash scripts/plugin-check.sh; echo "exit=$?"`. Expected: exit 0. Read every pass in `build/pcp-report.json` (A, A_repo, V, V_repo, K, K_repo) and count items by `type` and `code`. The gate's counts (plugin_repo ERRORs in A_repo, under `vendor/section-editor-kit/` in V_repo, under `src/` in K_repo; the script's header) are 0, apart from the known `inlined_react_dom` false positive if present. The ungated counts equal Phase 2's baseline (`tasks/psl-2-review/handoffs/review-fix-result-1.md:104`: A 0/0, A_repo 0/0, V 477/14, V_repo 477/14, K 3/0, K_repo 3/0 ERRORs/WARNINGs; V's ERRORs are third-party `vendor/`, K's are the stub header); a difference is a finding to explain. Phase 2 watch points (`reviews/phase-2-review.md` A3 limits; psl-2-7 decision-1): A and A_repo carry no first-party prefix item; V and V_repo carry the one accepted `InvalidPrefixPassed` "sekeditor/theme" WARNING (`includes/AdminPages.php:1`) and no other first-party `PrefixAllGlobals` item (first-party = not under `vendor/` unless under `vendor/section-editor-kit/`); no `plugin_updater_detected` and no `update_modification_detected` item anywhere. Compare the counts with the generator's; an unexplained difference is a finding.

## Phase 4: Qualitative review

- **One source of channel truth.** The packager, the checker and both tests read `channelRules`; no second copy of the header line, the excluded prefix or the pattern list exists (`rg -n -F 'Update URI' scripts/` and read every hit).
- **Fail closed.** A missing or unknown channel never falls back to a default in either CLI or in `inspectPackage`.
- **The kept-set filter runs before staging**, so the `wporg` classmap is built from a tree without `includes/Updater/` (read the order in `packageFree()`).
- **The header transform** refuses ambiguous docblocks and changes no other byte.
- **Exports and signatures** Pro and `check-free-source.mjs` import are unchanged (compare `git diff` of the export lines against the import blocks in `scripts/check-package-pro.mjs`, `scripts/package-pro.mjs`, `scripts/pro-test-build.mjs`, `scripts/check-free-source.mjs`), and the locked source texts in `scripts/package-free.test.ts` still hold (the test passing proves it).
- **Headers.** Both script headers state the channel contract; `check-package.mjs`'s header lists the `updater` rule's scope, its unread class (non-PHP files) with the reason, and the new co-firing pairs your mutation set observed.
- **`commands.json`** notes are true against the scripts (key names unchanged), and `scripts/plugin-check.sh`'s header names the new default and the `github` caveat.
- **The forward reference** (`requiredPaths` empty for `github` until psl-3-4) is stated in the code comment and in a `For psl-3-4:` line in the handoff.

## Output

Write `handoffs/evaluator-result-<n>.md` per `.context/praxis/templates/handoff/evaluator-result.md`. Open it with bare header lines:

verdict: <pass|iterate|fail>
wporg_zip_sha256: <hex>
github_zip_sha256: <hex>
f0_equals_wporg: <yes|no; method>
pro_zip_sha256: <hex>; equals_p0: <yes|no>
plugin_check_control: <exit; plugin_updater_detected in A_repo: yes|no>
plugin_check_real: <exit; gate result line>

Then one entry per check (command, exit, verbatim output on failure), the parity outputs, the mutation table with actual outcomes, the pattern comparison, the consumer sweep, the Plugin Check pass counts, the qualitative findings and the verdict. Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

Do NOT run `git commit`, `git add`, `git stash`, `git rebase` or `git merge`, and do not edit any file outside this task's `handoffs/` and your scratch dir.
