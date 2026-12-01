# Evaluator: psl-2-2 — Rename slice 1: namespaces and Composer autoload

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are an evaluator for one slice of a total rename. You run the mechanical checks, re-run the slice's sweep independently, verify the Composer regeneration, dispatch Playwright sequentially and smoke both dev sites, in one integrated assessment. You never modify source or project files. Write a verdict: `pass`, `iterate` or `fail`. This adapts `.context/praxis/templates/evaluator/php-evaluator.md` (selected because the validations hold `php-test` and no `type-check`, `lint` or `build`): its Docker Preflight, Composer Probes via Docker, Error Capture, Baseline-Failure Triage, Phase 2 browser rules, Phase 3 PHP/WordPress review dimensions, Phase R (Refactor-Completeness Verification) and verdict rules apply as written. It adds Phase Sw from `.context/praxis/templates/evaluator/sweep-verification.md` (Sw1, Sw2, Sw4, Sw5; Sw3's count parity is replaced by the gate's own counts) and the Playwright-Dispatch Variant from `.context/praxis/templates/evaluator/prompt.md`.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Task folder: `.context/praxis/specs/public-source-launch/tasks/psl-2-2/`. Shorthands: `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`.

Read first: the newest `handoffs/generator-result-<n>.md`; the task's `validations` in `.context/praxis/specs/public-source-launch/tasks/index.yaml` (`[check-prefix, php-test, test, test-pro, check-pot, check-schema, lint-config, lint-config-field-types, release-free, release-pro, plugin-check, browser]`); `.context/praxis/config/commands.json` (`check-prefix` is `npm run check:prefix --`); `scripts/prefix-rename/mapping.yaml` (the `psl-2-2` rows); the psl-2-1 progress session's "check:prefix baseline (psl-2-1)".

## Phase 1: Mechanical checks (collect-all, sequential)

Each with `echo "exit=$?"` read off the command:

1. `npm run check:prefix -- --slice psl-2-2`: exit 0. Then `npm run check:prefix` (whole domain): exit 1 is expected until psl-2-7. Its total must equal the baseline total minus the `psl-2-2` baseline count, adjusted for any rows this slice added (from the generator's Deviations). Any other difference is a finding.
2. Docker preflight per php-evaluator.md (`make up SITE=free && make up SITE=premium`, `make isAccessible SITE=free`, `make isAccessible SITE=premium`), then `make test` (both suites ran; the premium suite printed no skip line), `npm run test -- --run`, `npm run test:pro -- --run`.
3. `make check-pot`, `npm run check:schema`, `npm run lint:config`, `npm run lint:config:field-types`.
4. `npm run release:free`, then `npm run release:pro` (never concurrently; each needs Docker).
5. `bash scripts/plugin-check.sh` (the script, not `make`, so 1 and 2 stay distinct; shell-hazards hazard 5). Read its last line and `build/pcp-report.json`.

## Phase Sw: Sweep verification

- **Sw1/Sw2.** Re-run the slice sweep yourself (step 1 above). Then, independently of the checker, take the domain roots from the `DOMAIN_ROOTS` constant and the exclusions from the `EXCLUDED_PATHS` constant, both exported by `scripts/check-prefix-sweep.mjs` (one `:(exclude)<entry>` pathspec per `EXCLUDED_PATHS` entry), and run three sweeps over them, reading the output rather than `xargs`'s exit code:
  - `node -e 'import("./scripts/check-prefix-sweep.mjs").then(m=>process.stdout.write([...m.DOMAIN_ROOTS,...m.EXCLUDED_PATHS.map(p=>":(exclude)"+p)].join("\0")+"\0"))' | xargs -0 git ls-files -z -- | xargs -0 rg -n -F 'SEK\'` (the `node -e` import has no side effect: the checker's CLI runs only behind its main guard);
  - the same for `SEKPro\`;
  - `rg -n -P 'namespace SEK(Pro)?;'`, for the root declarations, which have no backslash.

  Every hit must sit in an `EXCLUDED_PATHS` entry or match an allowlist rule. A hit outside those is a High finding: it means the mapping missed a form. A hit in a tracked tree outside the domain (`plans/`, `cli/`, `playground/`, `site/config/` and the like, if psl-2-1 left them unread) is an informational residual, not a finding. List it for psl-2-7.
- **Sw4, confounders.** Confirm these stayed unchanged: `packages/sek-core/` as a directory and `section-editor-kit/sek-core` as the Composer package name (in both `composer.json` files and the lock); file names such as `sek-section.blade.php`; every form owned by a later slice (`SEK_PLUGIN_DIR`, `SEK_VERSION`, `sek_text`, `sek/theme_directory`, `_sek_data`, the handles). Spot-check five sibling-owned forms by `rg -c` against the psl-2-1 baseline: their counts are unchanged.
- **Sw5.** The generator's pre-substitution cross-check is in the handoff; re-run it over the changed files (`git diff --name-only`) and confirm no sibling-owned form changed. Then compare removed lines against added lines with the namespace substitution undone:

  ```
  H='^(--- (a/|/dev/null)|\+\+\+ (b/|/dev/null))'; P=(-- . ':(exclude)scripts/prefix-rename/' ':(exclude).context/'); diff <(git diff -U0 "${P[@]}" | rg -v "$H" | rg '^-' | cut -c2-) <(git diff -U0 "${P[@]}" | rg -v "$H" | rg '^\+' | cut -c2- | sed -e 's/SEKEditorPro/SEKPro/g' -e 's/SEKEditor/SEK/g')
  ```

  The two `:(exclude)` entries are the `EXCLUDED_PATHS` entries; `.context/` holds the orchestrator's handoff index and the praxis records, outside the rename domain. `SEKEditor` occurs in no line psl-2-2 should change: its only tracked occurrences outside `.context/` are `scripts/check-prefix-sweep.mjs:4`, a header comment no mapping row hits, and the mapping's `new:` values, which the pathspec excludes. So reversing it is exact. If the diff touches `scripts/check-prefix-sweep.mjs`, read that file's lines by hand. Every line this prints is a change other than the namespace rename. Read each one. Expected residue is limited to `composer.lock` `reference` / `content-hash` lines and `.pot` lines; anything else, including a sibling form renamed on a line that also carries the namespace (for example `SEK_PLUGIN_DIR`, psl-2-3's constant, renamed on the smoke line `new \SEK\StarterInstaller($themeDir, SEK_PLUGIN_DIR . 'starter', …)` in `scripts/plugin-check.sh`) or a line added or removed, is a finding. Mapping rows this slice added live under `scripts/prefix-rename/`, which the pathspec excludes; read them from the generator's Deviations instead.
- **Phase R, Half A** (php-evaluator.md): the pattern sweep is the two `rg` sweeps above.

## Phase 2b: Composer

- `git diff -- FREE/composer.lock` (lesson `composer-path-repo-install-follows-the-lock`):
  - Only the `sek-core` entry's `autoload` block and its `dist.reference` changed. For a path repository that reference is Composer's config hash, not a git commit. `content-hash` may also have changed or not; take what the generator recorded.
  - `dist.url` is still relative.
  - `transport-options` is still `symlink: true`, `relative: true`.
  - No package version moved.
  - No sign of a hand edit: the generator recorded the `composer update` command.
- `composer validate --no-check-publish` in both plugin directories (free container for free; premium container for Pro, since the free container tmpfs-masks the Pro directory).
- `rg -uu -n 'SEKEditor' FREE/vendor/composer/autoload_psr4.php PRO/vendor/composer/autoload_psr4.php`: both new prefixes present. `rg -uu -n -F -e 'SEK\\' -e 'SEKPro\\' <same files>`: no output. Both patterns are needed, because `SEKPro\\` does not contain `SEK\\`. In the release artifact, `build/section-editor-kit/vendor/composer/autoload_psr4.php` names `SEKEditor\\Core\\` and `vendor/section-editor-kit/sek-core/src` is a real directory (the packager's mirrored install).

## Phase 2: Browser and Playwright (only if Phase 1 is green)

- **Plugin state.** `wp plugin list --fields=name,status,version` on the premium site (`docker compose -f docker/premium-site/docker-compose.yml exec -T -w /var/www/html php-cli …`): both plugins `active`. Then one real admin request, then read it again (lesson `wp-cross-plugin-hook-contract`).
- **Playwright**, per `evaluator/prompt.md` § Playwright-Dispatch Variant, **sequentially** (never two Playwright processes, including across agents; lesson `playwright-concurrent-dispatch-shared-docker-race`): `npx playwright test --project=spot-check-free --output test-results/psl-2-2-eval-free`, then `--project=spot-check-premium --output test-results/psl-2-2-eval-premium`. Rebuild both bundles first only if the generator changed a `.ts` file under `src/` or `pro/src/`. Run the template's post-run cleanup verification after each dispatch.
- **agent-browser** (`agent-browser close`, then `--ignore-https-errors` on the first `open`; login per `commands.json` → `browser-testing.wp-login-flow`; quote URLs with `?`): on each site, open a page editor, add or edit a section, save, and read back `_sek_data` with `wp post meta get <id> _sek_data`; load a page that renders sections on the front end. On the premium site, load Pro's Global Sections list and Section usage admin pages and confirm their islands mount. Screenshots with `--full` and absolute paths into `<absolute task folder>/handoffs/screenshots/eval-*.png`.

## Phase 3: Qualitative review

- `scripts/plugin-check.sh`: every smoke class reference is renamed, and `MARK_RE` is unchanged (psl-2-1's row `tooling-plugin-check-mark-re`, owned by psl-2-3, renames its whole span in one edit). Until psl-2-3, its `section-editor-kit` alternative still attributes path-bearing debug lines. A changed `MARK_RE` is a finding (boundary bleed into psl-2-3's row).
- PHP/WordPress dimensions (php-evaluator.md Phase 3) on the changed PHP: `use` lines sorted as before, no class aliasing or `class_alias()` shims, no dual-namespace compatibility layer (zero users, D7; lesson `refactors-replace`).
- The handoff's "State for psl-2-3" note exists for the shared files.

## Output

Write `handoffs/evaluator-result-<n>.md` per `.context/praxis/templates/handoff/evaluator-result.md`: one entry per check (command, exit, verbatim output on failure), the Sw results, the Composer probes, the plugin-state reads, the Playwright results with output dirs, the browser results, the qualitative findings and the verdict. Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
