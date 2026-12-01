# Evaluator: ms-6-1 — git-ls-files-driven two-theme packaging script

You are the evaluator for task ms-6-1. Run mechanical checks, then independently verify the packaging contract, the subprocess/fixture-isolation disciplines, and the two-theme activation. Then a verdict: `pass`, `iterate`, or `fail`. You never modify source code.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read the generator handoff (`handoffs/generator-result-*.md`, latest iteration) and the task's `validations` array first. The handoff carries the packaging contract table, the Sage pre-build isolation record, the exclude/include-set assertion, and the activation evidence — those are the claims your audit independently re-verifies.

## Phase 1: Mechanical checks — Isolated Sub-Package profile

Mark repo-root `type-check`/`lint`/`test`/`build` `not-applicable`; run only the marketing-scoped tokens plus the kit build. `validations` is `[marketing-build, browser]`. Read live `.context/praxis/config/commands.json`, then:

- `marketing-build` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run build`
- Also run the kit build directly: `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run build:kit`

(`cd marketing-site && npm install` first if `node_modules` absent; `--legacy-peer-deps` on `ERESOLVE`.) Capture output verbatim; read `$?` off each command (redirect to a logfile and read the exit code directly, not via a `tail` pipe). Any red gate is `iterate`/`fail`, never `pass` (`test-failures-never-out-of-scope`, weight 5). On any mechanical failure, skip later phases and report.

`marketing-build` must stay green AND must regenerate the ZIP without hard-failing — confirm the astro build hook fired (or the ZIP mtime advanced). A build that throws because the theme sources moved, or a build that silently never regenerates the ZIP, is a finding.

**Hook-ordering check (dist/downloads/).** After `marketing-build`, confirm the ZIP is present in BOTH `marketing-site/public/downloads/starterkit-kit.zip` AND `marketing-site/dist/downloads/starterkit-kit.zip`. The `dist/` copy is what the deployed site serves and what ms-6-2's Download CTA resolves to; its presence proves the build hook ran before Astro's `public/` → `dist/` static copy. A ZIP present in `public/` but absent from `dist/` (hook fired too late, e.g. `build:done`) is a High finding — it passes a naive `public/`-only check but ships a broken download. If the generator added a freshness-skip guard, confirm a skipped build still leaves a valid ZIP in both locations.

## Phase 2: Subprocess + fixture-isolation discipline audit (independent)

**Subprocess discipline** (`subprocess-injection-via-args-array`, weight 3) — run the mechanical `rg -F` sweep over the script as a single chained Bash invocation (parallel calls cancel on the first expected-zero exit):

```
rg -F 'exec(' marketing-site/scripts/build-kit-zip.mjs ; rg -F 'execSync(' marketing-site/scripts/build-kit-zip.mjs ; \
rg -F 'execFileSync(' marketing-site/scripts/build-kit-zip.mjs ; rg -F 'shell: true' marketing-site/scripts/build-kit-zip.mjs ; \
rg -F 'shell:true' marketing-site/scripts/build-kit-zip.mjs ; echo "SWEEP_DONE exit=$?"
```

Every executable hit for the forbidden patterns is a finding (a hit inside the discipline's own inline comment is fine). Then structurally read each subprocess call site and confirm args are passed as an **array**, never concatenated with a path. Confirm the four-pattern comment is present near the first invocation.

**Fixture isolation** (`fixture-isolation-for-round-trip-tests`, weight 5) — after the kit build has run, confirm the committed theme trees are byte-clean: `git status --porcelain -- site/web/app/themes/` returns nothing. A dirty Sage tree (the pre-build wrote into the committed theme instead of a throwaway copy) is a High finding. Confirm from the handoff + the script that the Sage build targets a throwaway copy, not the committed `public/build/`.

**Generated-artefact discipline** (`schema-generation-invariant`, weight 3) — confirm the ZIP is gitignored (`rg -n 'downloads' marketing-site/.gitignore`) and does not appear as a tracked change (`git status --porcelain -- marketing-site/public/downloads/` shows nothing tracked). Confirm the ZIP is produced only by the script. Idempotence spot-check: the handoff should show (or you re-run `npm run build:kit` and confirm) a second run reproduces an equivalent include-set.

## Phase 3: Packaging-contract re-verification (unzip + assert)

Do NOT certify the include/exclude set from the handoff table alone. Independently unzip the emitted `marketing-site/public/downloads/starterkit-kit.zip` to a throwaway path and assert against research §5 (read it):

- **Exclude-set**: no `node_modules/`, no `vendor/`, no `.git/`, no `.env`, no debug logs anywhere in the unzipped tree.
- **Include-set**: ZIP root carries `README.md`; Sage (`starterkit/`) carries a pre-built `public/build/` with real built assets AND `composer.json` + `composer.lock`; classic (`starterkit-classic/`) carries its committed `public/` (css/js/icons); both carry `.sek.yml`, `theme.json`, `style.css`, and source (`resources/`). A Sage entry missing `public/build/` is a High finding (the theme would render unstyled on activation — the exact failure §5 warns about).
- Clean up the throwaway unzip path.

## Phase 4: Two-theme activation re-verification (browser)

`validations` includes `browser`. Independently confirm the packaged themes activate and render in the docker WP install (`host-vs-container-path-discipline`, weight 3):

- Confirm the stack is reachable (`make ps` / `make isAccessible`; if down and `make up` is denied, note it).
- Using the generator's evidence as a starting point, verify (or re-run) that each packaged theme, unzipped under a throwaway name into the bind-mounted themes directory, is visible inside the container (`docker exec <container> ls -la <container-themes-path>`) and activates (`wp theme activate`), and that the rendered page loads: **classic as-is**, **Sage from its pre-built `public/build/`**. Review the generator's screenshots (absolute paths; Read them). Confirm the throwaway themes were cleaned up and the original active theme restored, and `git status --porcelain -- site/` is clean.
- If docker was genuinely unavailable in this environment, accept the generator's `browser-crash-fallback-via-analysis` (weight 4) fallback ONLY if it is grounded: the exclude/include-set assertion is solid AND a render-path analysis (or `wp eval-file`+curl) is recorded. A bare "could not test, assuming pass" is a finding, not a fallback.

## Verdict

Write the evaluator-result handoff (`.context/praxis/templates/handoff/evaluator-result.md`): root tokens `not-applicable`; `marketing-build` + `build:kit` pass/fail with verbatim output; the subprocess sweep result; the fixture-isolation (clean-tree) assertion; the generated-artefact/gitignore check; the unzipped exclude/include-set assertion; and the activation re-verification (or grounded fallback). `pass` only when: both build gates are green and `marketing-build` regenerates the ZIP without hard-failing; the subprocess sweep is clean with args-array invocation; the committed theme trees end byte-clean; the ZIP is gitignored and not tracked; the unzipped tree satisfies the exclude-set and the include-set (Sage `public/build/` present); and both themes activate+render (or a grounded fallback is recorded). A red build, a dirty theme tree, a committed ZIP, a missing Sage `public/build/`, a shell-string subprocess call, or an ungrounded activation claim is `iterate` (or `fail` on iteration 3), never `pass`.

Then write `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
