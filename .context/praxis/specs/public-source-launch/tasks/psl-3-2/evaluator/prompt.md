# Evaluator: psl-3-2 — Go-live W-4: free vendor-tree rule and includes/ inclusion rule in check-package, per channel

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the evaluator for two new release-gate rules in `scripts/check-package.mjs`: `vendor-tree` (the free `vendor/` file set and what Composer's loader loads) and `inclusion` (every on-disk PHP file in a shipped directory is in the artifact). You run the mechanical checks, rebuild both channels, run your own mutation set against scratch copies including one probe per unread class, run a live inclusion control, and review the code, in one integrated assessment. You never modify source or project files. Write a verdict: `pass`, `iterate` or `fail`. This adapts `.context/praxis/templates/evaluator/prompt.md` (selected because the validations hold `type-check` and `lint`): its Working Directory, Error Capture, Docker Preflight, Build Invariants, Baseline-Failure Triage (diagnostic only), Subprocess-Injection Audit and verdict rules apply as written; its browser phase does not apply. It adds `.context/praxis/templates/generator/node-build-script.md` § Companion Evaluator Audit for a paired checker, with one unread-class probe per class and per assembled component.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Task folder: `.context/praxis/specs/public-source-launch/tasks/psl-3-2/`. Shorthand: `FREE` = `site/web/app/plugins/section-editor-kit`.

Read first: the newest `handoffs/generator-result-<n>.md`; psl-3-1's newest generator-result header lines (its `github` and `wporg` ZIP sha256s); the task's `validations` (`[type-check, lint, test, release-free]`); `scripts/check-package.mjs` and its test as changed (`git diff`, plain); `scripts/check-package-pro.mjs` `ruleVendorTree` and header, as the reference the free rule was modelled on.

Never run two of `package:free`, `check:package`, `release:free`, `release:pro` or `plugin-check.sh` at once. One scratch dir from `mktemp -d`, printed, its literal path reused.

## Phase 1: Mechanical checks (collect-all, sequential)

Docker preflight (`make up SITE=free`), then, each with its exit read off the command:

1. `npm run type-check`, `npm run lint`, `npm run test -- --run` (totals; `scripts/check-package.test.ts` and `scripts/check-package-pro.test.ts` both ran).
2. `npm run release:free`: both channels `OK: every rule passed`, `vendor-tree` and `inclusion` printed `PASS` for each. Both ZIP sha256s equal psl-3-1's recorded values (a checker change ships no byte); a difference is a High finding unless a predecessor change explains it.

## Phase 2: Gate audit

**2a. No Pro dependency.** `rg -n "check-package-pro" scripts/check-package.mjs scripts/check-package.test.ts; echo "SWEEP_DONE exit=$?"` prints nothing with exit 1 (a comment naming Pro's rule as the model is fine; an `import` is a High finding: the free checker must run with Pro deleted, spec D12 and the Source split requirement). `git diff --stat -- scripts/check-package-pro.mjs` is empty.

**2b. Your own mutation set** on `cp -a build/<channel>/section-editor-kit <scratch>/<name>` copies. Each CLI run of `node scripts/check-package.mjs` rebuilds `FREE/dist` for its freshness rule (several minutes), so judge the `vendor-tree` rows (a pure rule) through the pure API, `node -e 'import("./scripts/check-package.mjs").then(m=>{const r=m.inspectPackage("<scratch>/<name>",{channel:"<channel>", /* the options the docblock requires, e.g. the lock package names */});console.log(JSON.stringify(r.filter(x=>x.status!=="pass").map(x=>[x.name,x.hits.slice(0,3)])))})'`, and use the CLI, `node scripts/check-package.mjs --channel=<channel> <scratch>/<name>`, only for rows whose expectation names `inclusion` or `source-parity` (CLI rules); you may batch CLI rows with distinct expected hits into one copy, saying which. Write the expected outcome before each run, apply each mutation with the Edit tool or `perl -pi -e 's/\Q<old>\E/<new>/'`, and quote the mutated line or listing before the run (lesson `one-mutant-per-asserted-attribute`). At minimum:

| # | Mutation | Expected |
|---|---|---|
| 1 | `mkdir -p vendor/acme/evil && touch vendor/acme/evil/x.php` | `vendor-tree` |
| 2 | an extra file at `vendor/` root | `vendor-tree` |
| 3 | `rm -r vendor/opis/uri` | `vendor-tree` (installed path missing) |
| 4 | an extra file in `vendor/composer/` | `vendor-tree` |
| 5 | `rm vendor/composer/platform_check.php` | `vendor-tree` |
| 6 | a `require __DIR__ . '/../includes/helpers.php';` line added to `vendor/autoload.php` | `vendor-tree` |
| 7 | one entry removed from `autoload_files.php` only | `vendor-tree` (the two files maps disagree, or a package's `autoload.files` is not loaded) |
| 8 | one classmap entry in `autoload_classmap.php` repointed to a missing file | `vendor-tree` |
| 9 | a class declared in a new `includes/ZzMut.php` with no classmap entry | `vendor-tree` and `source-parity` |
| 10 | a class declared in a new `vendor/section-editor-kit/sek-core/src/ZzMut.php` | `vendor-tree` and `source-parity` (sek-core src parity) |
| 11 | the suffix changed in `autoload_static.php` only | `vendor-tree` |
| 12 | `eval('');` added inside `autoload_real.php` | none: the header's accepted gap (confirm the header states it) |
| 13 | a tracked `includes/` PHP file deleted from the artifact | `inclusion` and `source-parity` |
| 14 | a `starter/` PHP file deleted from the artifact | `inclusion` and `source-parity` |
| 15 | `--channel=github` against a `wporg` copy | `inclusion` only if the source has `includes/Updater/` (it does not before psl-3-3: record which), plus psl-3-1's `main-file`/`source-parity` |

Then derive the expected `vendor/bin/` contents yourself from `FREE/composer.lock` (production packages' `bin` entries) and compare with the rule's derivation; an expected set copied from the current artifact rather than derived is a Medium finding.

**2c. The inclusion domain.** Enumerate the domain yourself: every `*.php` file on disk under each `KEEP_TOP_LEVEL` entry (read the list with `node -e 'import("./scripts/package-free.mjs").then(m=>console.log(m.KEEP_TOP_LEVEL.join(" ")))'`) plus the root main file, counting tracked, ignored and untracked files alike (`rg --files -uu -g '*.php' <dirs>`), minus `channelRules(<channel>).excludedRelPrefixes` and hard-excluded paths. Compare your per-directory counts with the generator's. If the generator narrowed the domain, each excluded directory needs a stated reason; an unjustified exclusion is a finding.

**2d. A live inclusion control** (your own, with a suffix you invent at run time and confirm absent with `rg -uu -F -l <suffix> .`): create an untracked `FREE/includes/ZzEvalProbe<suffix>.php`, run `npm run check:package -- --channel=wporg; echo "exit=$?"` (expected exit 1, `inclusion` naming the probe as untracked, every other rule `PASS`), then delete the probe, confirm `git status --porcelain -- site/web/app/plugins/section-editor-kit` is empty, and re-run (exit 0). Never run `package:free` while the probe exists.

**2e. Subprocess sweep.** `rg -n -F -e 'exec(' -e 'execSync(' -e 'execFileSync(' -e 'shell: true' -e 'shell:true' scripts/check-package.mjs; echo "SWEEP_DONE exit=$?"`: hits only in the header comment. Any new subprocess call site is `execFileAsync` with an args array, in the CLI, not in a pure function.

## Phase 3: Qualitative review

- The header's component table assigns every assembled component of the free artifact to a rule (regenerated `dist/`, copied files, generated `composer.json`, sek-core `src/`, the `vendor/` file set, Composer's loader, third-party package content), and the unread classes and the accepted gap are stated with reasons (`node-build-script.md` scope rules (a) and (b)).
- Expected sets are derived from the lock, the packager's lists and `channelRules`, never from today's artifact or hard-coded package names.
- Both rules are pure (no subprocess, no network), return `error` results rather than throwing, and the exit mapping (2 wins over 1) holds for them.
- `commands.json` → `notes.check-package` is true against the script.
- Free behaviour beyond the two rules is unchanged: existing tests were edited only where the realistic vendor tree required it (read each edited existing case in the diff and say why it changed).

## Output

Write `handoffs/evaluator-result-<n>.md` per `.context/praxis/templates/handoff/evaluator-result.md`. Open it with bare header lines:

verdict: <pass|iterate|fail>
github_zip_sha256: <hex>; equals_psl_3_1: <yes|no>
wporg_zip_sha256: <hex>; equals_psl_3_1: <yes|no>
inclusion_control: <exit with probe; exit after removal>

Then one entry per check (command, exit, verbatim output on failure), the mutation table with actual outcomes, the domain comparison, the control output, the qualitative findings and the verdict. Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

Do NOT run `git commit`, `git add`, `git stash`, `git rebase` or `git merge`, and do not edit any file outside this task's `handoffs/` and your scratch dir (the probe file is created and removed by you, and its removal is verified).
