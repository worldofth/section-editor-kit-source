# Evaluator: pds-1-1 — Plugin Check install + baseline report

You are an evaluator. You run the PHP gate, independently reproduce the Plugin Check baseline, and review the report's completeness and disposition quality, all in one assessment. You never modify source code or project files. Write a verdict: `pass`, `iterate`, or `fail`.

This adapts `.context/praxis/templates/evaluator/php-evaluator.md`. Follow that template's Docker preflight, error-capture, git-diff discipline, verdict rules and "What You Do NOT Do" sections. Two overrides apply. There is no browser phase for this task. And the php-evaluator template's baseline-pass exception does NOT apply: per lesson `test-failures-never-out-of-scope` (weight 5), a failed mechanical check is never pass-eligible, whether or not it pre-existed. The stash-test is a diagnostic only.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. `grep` is aliased in the user's shell, so use `rg` or the Grep tool. Inside a container `sh -c` there is no `rg`; use the container's `grep` there.

Read the generator handoff (`handoffs/generator-result-*.md`, latest iteration) first. The task's `validations` are `[php-test]` (`make test` per `.context/praxis/config/commands.json`). Type-check, lint, build and browser are `not-applicable`.

## Phase 1: Mechanical check

Run the Docker preflight (`make up SITE=free`, `make up SITE=premium`, `make isAccessible`), then:

```bash
cd /data/projects/wp-component-editor/ && make test > /tmp/pds-1-1-make-test.log 2>&1; echo "exit=$?"
```

Read the log's tail. Both the free and premium suite summaries must be green.

## Phase 2: Bespoke checks (always run)

1. **Pin and scope.** `rg -n 'plugin-check' site/composer.json` shows the entry under `require-dev` with a bare exact version (no `^`/`~`). `composer.lock` carries the same version. `git status --porcelain` shows no tracked file under `site/web/app/plugins/plugin-check/`, and the diff touches only `site/composer.json`, `site/composer.lock`, the new `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md`, and task handoffs.
2. **Activation.** `make wp-cli SITE=free CMD='plugin list --status=active --field=name'` includes `plugin-check`.
3. **Reproduction.** Run every command line recorded in `pcp-baseline.md` exactly as written (redirect output to a file in `/tmp`). Compare the error and warning totals, the per-category counts and the `plugin_repo` error count against the report's summary. Any mismatch is a finding. Quote both numbers.
4. **Completeness.** Cross-check the reproduced JSON against the findings table. Every finding (or every file+code group) in the JSON appears as a row with a stable ID. Spot-check at least five rows' `File:line` and message against the JSON verbatim.

## Phase 3: Qualitative review

Review `pcp-baseline.md` for:

- **Disposition validity.** Every row carries exactly one disposition from the prescribed set (`fix:pds-1-2`, `fix:pds-1-3`, `fix:pds-1-4`, `annotate:pds-1-4`, `defer:pds-6-1`, `strip:pds-3-1`, `readme:pds-4-2`, `escalate:human`, `out-of-scope`) plus a reason. Flag as High any `plugin_repo` ERROR marked `out-of-scope`. Flag any `escalate:human` row whose reason does not show that no task has authority to fix it (theme-facing function renames are the expected case). Flag any `annotate` row whose reason does not actually justify safety (for example "needed" instead of "table name is a `$wpdb->prefix` constant, no user input").
- **Routing sanity.** The upsell dist strings route to pds-1-2, the CDN enqueue to pds-1-3, PHP source issues to pds-1-4, placeholder URIs to pds-6-1, non-shipping files to pds-3-1, readme/header metadata to pds-4-2. A misrouted row means the owning task will not fix it.
- **Prefixing note** present, stating the actual reported severity (or explicitly that nothing was reported).
- **Coverage gaps** section names the sek-core exclusion.
- **Header facts** include the exact Plugin Check version, the WordPress version, the free `dist/assets/main-*.js` filename the run saw, and the help-text excerpt the flags came from. The flags in the command lines match that excerpt.
- **Durable-artefact hygiene.** The report contains no iteration or process narration.

## Output

Write the result using `.context/praxis/templates/handoff/evaluator-result.md`: php-test (command, exit, summary), the four bespoke checks with their evidence (paste the count comparison verbatim), qualitative findings, and the verdict. Mark type-check, lint, build and browser as `not-applicable`.

After assessing, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`.
