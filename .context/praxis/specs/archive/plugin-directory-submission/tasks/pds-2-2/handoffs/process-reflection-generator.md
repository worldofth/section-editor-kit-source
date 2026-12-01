# Process reflection: pds-2-2 generator

```yaml
agent_step: generator
predecessor_reads:
  - task_id: "pds-2-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Confirmed that ConfigLoader's optional filename arg landed and that StarterSourceRenderTest forces classic via the filter, so it holds across the flip; no other overlap with pds-2-2's files."
tool_friction:
  - pattern: "Baseline probe via git stash -u"
    detail: "To tell pre-existing Playwright failures from flip regressions I needed a HEAD baseline. `git stash push -u` saved the stash but aborted the worktree reset partway: it could not remove root-owned empty docker/{mysql,nginx,php}/* bind-mount dirs. That left tracked edits in place and removed only the untracked TemplateTagTest.php. I recovered by reverse-applying a pre-saved `git diff` patch, running the baseline, re-applying the patch, restoring the test file from a scratch backup (both verified byte-identical with diff), and dropping the stash. A plain `git diff > patch; git apply -R patch` from the start would have avoided the stash entirely."
    count: 1
  - pattern: "Truncated template read"
    detail: "`cat` of refactor.md plus general.md in one Bash call overflowed the output cap and hit the zsh `=====` separator hazard (exit 1). I re-read section ranges by heading line numbers instead."
    count: 1
  - pattern: "Playwright red that is environment-caused"
    detail: "Both spot-check projects were red after the change. Root-causing took a HEAD baseline (2 runs), a premium debug.log read (view('single') fatal in starterkit), a temporary Sage activation on both sites (2 runs), then a restore and final runs (2 more). Nine sequential Playwright runs in total, about 8 minutes."
    count: 1
clean_runs:
  - "Python heredoc replace-with-assert edits across the PHP sources and tests: every anchor matched on the first attempt."
  - "make test green first time with all 19 new or renamed tests; Pass S unchanged at 4 rows on the first run."
  - "Live `wp eval 'echo \\SEK\\SectionRenderer::renderMode();'` probe confirmed the opt-in filters on real sites without a browser."
suggestions:
  - "Generator/evaluator prompts that gate on Playwright spot-check projects should state the expected active theme per Docker site, and include a preflight (`wp theme list --status=active`) plus the known environment-caused failures. The current sites (free=starterkit-classic, premium=starterkit) make 1 free and 3 premium spot-checks red independently of the diff, and the e2e suite was built against Sage."
  - "For a 'is this red pre-existing?' baseline, prescribe `git diff > <scratch>/x.patch && git apply -R <scratch>/x.patch` (re-apply with `git apply`, back up untracked files separately), never `git stash -u`: root-owned untracked docker dirs make the stash's worktree reset abort partway."
```

## Iteration 2

```yaml
agent_step: generator
predecessor_reads:
  - task_id: "pds-2-2"
    handoff: "handoffs/generator-result-1.md"
    notes: "Iteration-1 handoff (Playwright blocker diagnosis) plus the iteration-1 process reflection. Both load-bearing: the blocker diagnosis named the two root causes this iteration fixes, and the reflection's git-stash caution was followed (no stash used)."
tool_friction:
  - pattern: "git mv stages the rename"
    detail: "`git mv` of the Sage-theme mass-migration fixture staged both paths in the index. I unstaged them straight away with `git restore --staged`, so the commit step sees an unstaged delete plus an untracked file. A plain `mv` would have avoided touching the index."
    count: 1
  - pattern: "Live parity probe needed two re-tries"
    detail: "The Blade-vs-classic parity probe via `wp eval-file` failed twice. First, the php-cli container has no /var/www/e2e-fixtures mount (only php-fpm has it). Second, the e2e mu-plugin is not loaded outside a Playwright run, so neither the view location nor `sek/theme_directory` was wired. The probe worked once it called `app('view')->addLocation()` and the filter itself, run in the php-fpm container."
    count: 2
  - pattern: "No host PHP for lint"
    detail: "`php -l` is not on the host PATH. Linted in the php-fpm container via `docker exec` instead."
    count: 1
clean_runs:
  - "Both Playwright projects went green on the first sequential run after the fixes, with themes as configured; no theme switch was needed."
  - "make test, check-pot, both builds and Pass S were green first time; Pass S stayed at the same 4 rows."
  - "The premium debug.log stack trace pinpointed the Acorn view() → Factory::file() fall-through at once, which made the plugin-side root cause clear without browser debugging."
suggestions:
  - "When an e2e fixture template is added, the e2e conventions doc and the generator template should require both twins: `tests/e2e/fixtures/views/blocks/<name>.blade.php` (Sage mode) and `tests/e2e/fixtures/blocks/<name>.php` (classic mode). The free site runs classic and premium runs Sage, so a Blade-only fixture is red on free."
  - "For a live render probe against e2e fixtures, document that the php-fpm container (not php-cli) has the /var/www/e2e-fixtures mount, and that the mu-plugin's wiring is inactive outside Playwright runs, so the probe must call addLocation() and the `sek/theme_directory` filter itself."
  - "Prompts that move a tracked file should say to use plain `mv`, not `git mv`, so a no-commit generator never touches the index."
```
