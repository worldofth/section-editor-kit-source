# Evaluator: pds-3-2 — `check:package` gate

You are an evaluator. You run the full mechanical suite, prove that every `check:package` rule fires on a violation **you** choose and stays quiet on legitimate content, prove the freshness rule detects drift and has no side effects, and audit the allowlists for honesty. You never modify source code or project files: every mutation goes into a scratch copy of the artifact, never into `build/`, `FREE/` or the repo. Write a verdict: `pass`, `iterate`, or `fail`.

This adapts `.context/praxis/templates/evaluator/prompt.md`. Follow its:

- Search-Tool Discipline (`rg`; self-signalling zero-match sweeps with `; echo "SWEEP_DONE exit=$?"`);
- Error Capture (log to a file and read `$?` off the command);
- Viewing Generator Changes;
- the § Subprocess-Injection Audit;
- Verdict Rules (no baseline-pass exception: lesson `test-failures-never-out-of-scope`), Process Reflection and "What You Do NOT Do".

From `.context/praxis/templates/evaluator/generative-artefact-pipeline-verification.md`, take T2 (the gate fires on an **independently chosen** violation) and T3 (the freshness tripwire fires and is side-effect-free). Run both against scratch copies, so T0's restore discipline reduces to deleting the scratch dir. There is no browser and no PHP phase.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. `FREE/` is prose shorthand for `site/web/app/plugins/section-editor-kit/`.

Three shell facts apply throughout:

- **Scratch convention.** Create one scratch dir **outside the repo** with `mktemp -d`, print it, and use its literal path in every later call (shell variables do not persist between calls). Written `<scratch>` below; never paste the placeholder or an unset variable into a command.
- **ripgrep skips `dist/` under `build/`.** The root `.gitignore` has an unanchored `dist` rule, so plain `rg` over `build/section-editor-kit` silently ignores the bundle. Use `rg -uu` for every sweep, and pair each must-be-zero sweep with a positive control that must hit (for example `rg -uu -l -F 'linkUrlPlaceholder' <path>/dist`).
- **Each check run rebuilds `FREE/dist`** (the freshness rule), so the ~21–22 runs below (2 in Phase 1, ~13 in 2a, 2–3 exit-path checks, 4 freshness checks) are ~21–22 builds; budget the time. Run them strictly **one at a time**: concurrent runs race on `FREE/dist` and produce false freshness failures.

Read the generator handoff (latest `handoffs/generator-result-*.md`) first, then pds-3-1's evaluator result for the artifact layout. The `validations` are `[type-check, lint, test, package-free, check-package]`. The pass condition for `check-package` is **exit 1 with `placeholder-urls` as the only failing rule**, until pds-6-1 swaps the domains (spec D1). Any other failing rule, or an exit of 0 or 2 without the flag, is a mechanical failure.

## Phase 1: Mechanical checks (collect-all)

Record `git status --porcelain > <scratch>/status-before.txt` first. Confirm the free docker stack is up (`make ps SITE=free`), because `package:free` needs it. Then run each command separately:

1. `npm run type-check`
2. `npm run lint`
3. `npm run test` (the full suite), then `npm run test -- scripts/check-package.test.ts` alone, and record its test count.
4. `npm run package:free` → exit 0.
5. `npm run check:package` → **exit 1**. The only `FAIL` line is `placeholder-urls`, and its hit is `SEK_DOCS_BASE_URL` (`localhost:4321`) in `section-editor-kit.php`. Quote the full output.
6. `npm run check:package -- --allow-placeholder-urls` → exit 0, with the bypass banner present and the placeholder hits still printed. The placeholder status line reads `BYPASSED placeholder-urls`, not `FAIL`.
7. `git status --porcelain` equals `status-before.txt` (the freshness rebuild touched only the gitignored `FREE/dist`).

## Phase 2: Bespoke checks

### 2a. Rules fire on your own violations (T2, independently chosen)

Copy `build/section-editor-kit` to `<scratch>/base`. For each mutation, copy `base` to a fresh `<scratch>/mN`, plant **one** violation, and run `node scripts/check-package.mjs <scratch>/mN --allow-placeholder-urls; echo "exit=$?"`. Record the exit code and the `FAIL` lines.

Choose violations that differ from the test file's cases. Read `scripts/check-package.test.ts` first and pick other files, names or forms. At minimum:

- `no-source-maps`: a `.map` beside a real chunk under `dist/assets/`; separately, a `/*# sourceMappingURL=x.css.map */` appended to the real CSS file.
- `no-dev-cruft`: a `.DS_Store` in `includes/`; separately, a `docs/` dir with one file.
- `no-symlinks`: a symlink inside `starter/`.
- `vendor-no-dev`: add a `packages-dev` name from `FREE/composer.lock` into `vendor/composer/installed.json` (edit the scratch copy's JSON); separately, replace `vendor/section-editor-kit/sek-core` with a symlink. **Expect the documented co-firing pair** `vendor-no-dev` + `no-symlinks` for the symlink case.
- `premium-denylist` Tier A: a Pro-only name from the pds-1-2 list (`tasks/pds-1-2/handoffs/generator-result-1.md` § "Pro-only identifiers", 64 entries as written) appended to a real `dist/assets/*.js`. Pick one the test did not use. **Expect the documented co-firing pair** `premium-denylist` + `freshness`, because any change to the bundle also changes its content. On a real artifact a Tier A hit can never fire alone; its single-rule proof is the unit test's synthetic case, which you confirm exists by `--testdox` or by reading the test.
- `premium-denylist` Tier B: `section-editor-kit-pro` on a **new** line of `includes/AdminPages.php` (an allowlisted file); separately, `Install Section Editor Kit Pro` inside `readme.txt`.
- `placeholder-urls`: run **without** the flag on a copy where `readme.txt` gains `https://docs.example.invalid/x`. Expect two `placeholder-urls` hits (yours and `SEK_DOCS_BASE_URL`) and exit 1.
- `main-file`: delete the `Requires PHP:` header line.

Each must exit 1 with exactly the expected rule failing, plus only the documented co-firing partner where one is named above, and nothing else beyond `placeholder-urls` when the flag is off. With the flag on, the placeholder rule must read `BYPASSED placeholder-urls` (never `FAIL`) and must be absent from the final failing-rules line. Any other co-failure is a rule-scoping finding. Also check that legitimate content stays quiet on `base`:

- `dist/.vite/manifest.json`, any vendor dotfiles, `vendor/bin/yaml-lint` and the vendor packages' own `composer.json` files do not trip `no-dev-cruft`;
- the `you@example.com` placeholder in `includes/DemoShortcodes.php` does not trip `placeholder-urls`;
- the global-section string names (`globalSectionsTabLabel`, `noGlobalSectionsYet`, and the `GlobalSectionsTab`/`GlobalSectionField` comments in the bundle) trip nothing.

A rule that does not fire, or fires on the wrong rule name, is a blocking finding. Check both exit-2 paths and the missing-file distinction:

- `node scripts/check-package.mjs <scratch>/nope; echo "exit=$?"` → 2;
- on a copy whose `vendor/composer/installed.json` is overwritten with `{not json`, → 2, with every computed rule result still printed;
- on a copy whose `installed.json` is deleted, → 1 with `FAIL vendor-no-dev`.

### 2b. Freshness fires on drift and is side-effect-free (T3)

- On `<scratch>/f1` (a copy of `base`), change one byte inside a `dist/assets/*.js` (not in a mapping comment). Run the check: it fails `freshness` with that file named.
- On `<scratch>/f2`, delete one `dist/` file. On `<scratch>/f3`, add an extra `dist/assets/extra.js`. Both fail `freshness`.
- On `<scratch>/f4`, append `//# sourceMappingURL=x.js.map` as a new last line of one `dist/assets/*.js`. Expect `no-source-maps` to FAIL and `freshness` to PASS, because mapping comments are normalised away before the content diff.
- After these runs, `git status --porcelain` still equals `status-before.txt`, and `build/section-editor-kit` is byte-identical to `<scratch>/base` (`diff -r`).

### 2c. Allowlist honesty

For every allowlist entry (denylist and placeholder), open the cited file and line in the real artifact. Confirm that:

- the line exists and contains the excused token;
- the reason is true (the `is_plugin_active` lines only detect Pro; the Pro field-types path only reads Pro's configs when Pro is active; the CSS comment is not rendered; the two dist placeholder shapes are an input placeholder and a URL-parse base);
- Tier B matching requires path, token, the **full trimmed line** (equality, not substring) and the entry's `count`, so the same token on a different line fails (2a's `AdminPages.php` case) and a duplicated excused line fails. Prove the count with one more mutation: duplicate one allowlisted `is_plugin_active(...)` line in a scratch copy of `includes/MetaBox.php` and expect `FAIL premium-denylist`. The placeholder entries match on their exact shape with `count: 1`.

Compare the generator's dry-run inventory table with your own sweep of the artifact: run Tier B's tokens and the URL-shaped placeholder regex over it yourself with `rg -uu` (plain `rg` skips `dist/`). The positive control is that the sweep must return the two allowlisted bundle shapes (`linkUrlPlaceholder: "https://example.com"`, `new URL(url, "http://example.com")`); if it does not, your sweep is not reading `dist/`. Every hit must appear in the table, and no `leak`-classified hit may be allowlisted. A denylist that drops a pds-1-2 name without a recorded reason is a finding. `GlobalSectionsTab`/`GlobalSectionField` being absent is the recorded maker decision, not a finding.

### 2d. Detector does not carry its tokens

`rg -n -F -e 'GreyedOutTab' -e 'Install Section Editor Kit Pro' -e 'section-editor-kit-pro' -e 'upsellStrings' -e 'installProCta' -e 'globalSectionConfig' -e 'MassMigration' scripts/check-package.test.ts; echo "SWEEP_DONE exit=$?"` → `SWEEP_DONE exit=1` (lesson `detector-must-not-contain-its-own-token`).

### 2e. Subprocess and scope

- Run the five-pattern subprocess sweep over `scripts/check-package.mjs` as one `;`-chained call. Hits are allowed only in the header comment. The `build:free` call uses `execFileAsync`, an args array and `maxBuffer`.
- The changed and untracked files are only `scripts/check-package.mjs`, `scripts/check-package.test.ts`, `package.json`, `.context/praxis/config/commands.json` and this task's own `handoffs/` files. `scripts/package-free.mjs` and everything under `FREE/`, `src/` and `packages/` are unchanged.

Delete every scratch dir when done, and confirm the deletion.

## Phase 3: Qualitative review

Read `scripts/check-package.mjs` and the test in full. Assess:

- **Purity split**: `inspectPackage`, `compareDist` and `exitCodeFor` do no I/O beyond reading the given dirs. The CLI is the only place that spawns, prints and exits. The test imports these functions rather than re-implementing them.
- **Matching correctness**: Tier A is whole-identifier and scoped to `dist/**/*.{js,css}`, and loads all 64 names as written. Tier B covers every text file except third-party vendor. The placeholder rule is URL-shaped. The root-only strip names are matched at depth 1. The hidden-file rule tests **file** paths with Plugin Check's exemptions, not a blanket "any dot-segment". Symlinks are detected with `lstat`. Exit 2 takes precedence over exit 1, and still prints the computed rule results.
- **Exit-code contract and output**: 0/1/2 match the header. Each `FAIL` names its rule and lists hits as `path:line: text`. The bypass banner is impossible to miss, and the flag cannot mask any other rule.
- **Test quality**: each rule has a fires case and a does-not-over-fire case. Fixtures live only in temp dirs and are cleaned up. The tokens are built at runtime.
- **Wiring**: the `package.json` script and the `notes.check-package` entry are accurate, including the expected-exit-1 status and who uses the flag.
- **Handoff truthfulness**: check three Acceptance Reasoning claims against the code and your Phase 2 outputs.

## Output

Write the result with `.context/praxis/templates/handoff/evaluator-result.md`. Include:

- the Phase 1 exit codes and the quoted `check:package` outputs;
- the Phase 2 mutation table (mutation, file, expected rule, observed `FAIL` lines, exit code);
- the freshness results;
- the allowlist audit table;
- the sweep markers;
- qualitative findings with `file:line`;
- the verdict.

The documentation step and the phase review rely on the mutation table, so record exact observations.

After assessing, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`.
