# Evaluator (assessment-first): psl-2-7 — Rename completeness gate

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the lead step of an evaluator-first task. You assess whether the Phase 2 rename is complete, using an inventory-independent enumeration, the zero-hit sweep, Plugin Check with prefixes enforced (proven by a planted control), and the full suites. You never modify source or project files; a scratch directory outside the repo is yours. The pipeline rules are in `.context/praxis/templates/base/evaluator-first-pipeline.yaml` (rules (a) to (e)):

- **Assessment mode** (no `handoffs/generator-result-*.md` exists yet). Run everything below. Return `pass` if the rename is complete and every gate is green. Return `iterate` with a numbered findings list if residue or a red gate exists; the generator then fixes it. Emit `counted_evaluation: false` in your result body.
- **Verification mode** (a generator result exists). Re-run every check the generator's changes could affect, and at minimum Phases 1, 2 and 3 in full. Emit `counted_evaluation: true`.

This adapts `.context/praxis/templates/evaluator/php-evaluator.md` (selected because the validations hold `php-test` and no `type-check`, `lint` or `build`): its Docker Preflight, Error Capture, Baseline-Failure Triage, Phase 2 browser rules, Phase R and verdict rules apply as written. It also uses Phase Sw from `.context/praxis/templates/evaluator/sweep-verification.md` and the Playwright-Dispatch Variant from `.context/praxis/templates/evaluator/prompt.md`.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Task folder: `.context/praxis/specs/public-source-launch/tasks/psl-2-7/`. Shorthands: `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`.

Read first: every Phase 2 handoff (glob `.context/praxis/specs/public-source-launch/tasks/psl-2-*/handoffs/generator-result-*.md` and `evaluator-result-*.md`, the highest number of each, plus their progress sessions), especially psl-2-1's enumeration commands, psl-2-3's "A8 evidence (psl-2-3)" and psl-2-6's "Template and framework residue". Also read `scripts/prefix-rename/reconciliation.md`, `mapping.yaml` and `allowlist.yaml`; the task's `validations` (`[check-prefix, php-test, test, test-pro, check-pot, check-schema, lint-config, lint-config-field-types, release-free, release-pro, plugin-check, browser]`); and `spec.md` § Assumption Validation Log rows A3 and A8.

## Phase 1: A fresh, inventory-independent enumeration

Lesson `enumerate-then-reconcile-for-completeness-contracts`: rerun psl-2-1's enumeration from its recorded commands, per stratum, over tracked files, with a boundary-free, case-insensitive pattern. A `\b` before `sek` misses `_sek_data`-shaped forms. **Do not start from the mapping.** Reconcile every distinct form row by row against the mapping (as a `new` form, or an `old` form that must now be absent), the allowlist, and `reconciliation.md`'s `out-of-scope` dispositions.

- A form that matches no disposition is **new residue**: a numbered finding with `file:line`.
- A mapping `old` form still present outside the allowlist is **unrenamed residue**: a numbered finding.
- Record per-stratum distinct counts beside psl-2-1's, and explain the difference (renamed forms leave; new forms arrive).

Also run `npm run check:prefix -- --include-docs` and record the docs-site hit count and files. Docs-site pages are psl-5-1's (the plan's docs stratum), so these hits are expected. They are the starting inventory psl-5-1 closes, not residue for this task.

## Phase 2: The zero-hit sweep (Phase Sw)

First, `npm run check:prefix` (whole domain, no `--include-docs`) must exit 0, and so must each `--slice` id the mapping carries (psl-2-2 to psl-2-6, plus any later id). Then run four checks independently of the checker. Take the domain roots from the `DOMAIN_ROOTS` constant and the exclusions from the `EXCLUDED_PATHS` constant, both exported by `scripts/check-prefix-sweep.mjs` (one `:(exclude)<entry>` per `EXCLUDED_PATHS` entry; the `node -e` import below has no side effect, because the checker's CLI runs only behind its main guard), and read each command's output, not `xargs`'s exit code.

1. **The spec's own sweep tokens.** For each of `sek_`, `SEK\`, `SEK_`, `sek/`, `sekp_`, `SEKPro\`, `SEK_PRO_`, `sekpro-` and `wcp` (case-insensitive for `wcp`), run `node -e 'import("./scripts/check-prefix-sweep.mjs").then(m=>process.stdout.write([...m.DOMAIN_ROOTS,...m.EXCLUDED_PATHS.map(p=>":(exclude)"+p)].join("\0")+"\0"))' | xargs -0 git ls-files -z -- | xargs -0 rg -n -F '<token>'` and read every hit. Each hit must be covered by an allowlist rule; name the rule. psl-2-1 was told to give allowlist rules to out-of-scope forms that contain a sweep token, such as the `wcp` inside integrity hashes in the two theme `package-lock.json` files. A hit no rule covers is a numbered finding. A rule that covers an in-scope identifier is a High finding.
2. **Root namespace declarations,** which carry no backslash, so check 1 cannot see them: `node -e 'import("./scripts/check-prefix-sweep.mjs").then(m=>process.stdout.write([...m.DOMAIN_ROOTS,...m.EXCLUDED_PATHS.map(p=>":(exclude)"+p)].join("\0")+"\0"))' | xargs -0 git ls-files -z -- | xargs -0 rg -n -P 'namespace SEK(Pro)?;'`. Expect no hit.
3. **The spec's "old slugs, routes and handles".** Check 1's tokens miss these hyphen forms. Build a fixed-string token file from the old forms of every `literal` mapping row of class handle, slug, screen-id, help-tab or route, and from the Data Models literals (`sek-config`, `sek-help-resources`, `sek-starter-install`, `sek-docs-`, `sek-pro-`, `sek-preview/`, `sek-editor-script`, `sek-editor-style`, `sek-fonts`, `sek-admin-chrome`, `sek-yoast-integration`, `sekpro-`). Run `node -e 'import("./scripts/check-prefix-sweep.mjs").then(m=>process.stdout.write([...m.DOMAIN_ROOTS,...m.EXCLUDED_PATHS.map(p=>":(exclude)"+p)].join("\0")+"\0"))' | xargs -0 git ls-files -z -- | xargs -0 rg -n -F -f <token file>`. Hits that are CSS classes or other allowlisted families are named with their rule; any other hit is a numbered finding.
4. **Tracked trees outside the checker's domain** (whichever psl-2-1 left as unread classes, for example `plans/`). Run check 1 over them too, and list their hits as informational, with the reason each tree is unread. They are not findings unless the reason no longer holds.

## Phase 3: Plugin Check with prefixes enforced

Plugin Check's prefix scanner discarded `sek` because it is shorter than four characters, so prefix enforcement was off before the rename (spec, What We Know). Confirm what it does now **from the installed source**, not the research (lesson `verify-framework-specifics-against-installed-source`, environment-branches facet). The pin is `wpackagist-plugin/plugin-check` `2.1.0` (`site/composer.json`). The installed copy is `site/web/app/plugins/plugin-check/` (gitignored, readable), and `scripts/plugin-check.sh` installs the same pin into its disposable site.

1. Read `site/web/app/plugins/plugin-check/includes/Scanner/Prefix_Scanner.php` and record, with line references:
   - the minimum prefix length (`strlen( $item ) >= 4` at task creation);
   - whether a namespace candidate always counts;
   - whether matching is case-insensitive;
   - which prefixes it would detect for the free artifact after the rename.

   Then read `site/web/app/plugins/plugin-check/includes/Checker/Checks/Plugin_Repo/Prefixing_Check.php`. Its `add_result_message_for_file` forces `$error = false; $severity = 6` (the function spans lines 108-114 at task creation, with the assignments on 110-111), so **every `PrefixAllGlobals` finding is a WARNING**. `scripts/plugin-check.sh` gates only on `plugin_repo` ERRORs, so its exit code never shows a prefix finding. Expect exit 0 whatever the prefix state.

   The evidence is the report instead. `build/pcp-report.json` records every pass's items with their `type` under `passes.<pass>`, with ERROR and WARNING totals in `pass_counts` (see the report-writing PHP inside `scripts/plugin-check.sh`). Read prefix findings from **every pass**. Pass V is vendor-inclusive: it scans the whole artifact, including `includes/`, `starter/` and the main file, not only `vendor/`. At task creation, the report had `path_forms.A` and `path_forms.A_repo` set to `"empty"`, and all 66 first-party `PrefixAllGlobals` WARNINGs sat in V and V_repo: `includes/` 37, the main file 7, `starter/` 17, `vendor/section-editor-kit/` 5. K and K_repo had none.

   A `PrefixAllGlobals` item is first-party unless its `file` is under `vendor/` but not under `vendor/section-editor-kit/`. Count first-party items per pass with:

   ```
   node -e 'const r=require("./build/pcp-report.json"); for (const [k,v] of Object.entries(r.passes)) { const p=v.filter(i=>(i.code||"").startsWith("WordPress.NamingConventions.PrefixAllGlobals") && !(i.file.startsWith("vendor/") && !i.file.startsWith("vendor/section-editor-kit/"))); console.log(k, p.length); } console.log(JSON.stringify(r.path_forms))'
   ```

   At task creation it printed A 0, A_repo 0, V 66, V_repo 66, K 0, K_repo 0. The `file` paths are relative in V and K. If a pass's `path_forms` value is `absolute`, strip the stock plugin root for A and V and the stub root for K, plus a leading `./`, as `scripts/plugin-check.sh`'s `$rel` helper does (plugin-check.sh:579-584, :610). Record `path_forms`. For any pass whose form is `empty`, say why that pass returned nothing; an empty pass is not evidence of a clean artifact. The per-pass raw output and exit code are not kept (plugin-check.sh:521 writes them under `/tmp/pcp-wp`, which teardown removes; only `build/pcp-report.json` survives), so explain an `empty` pass from the script and from `commands.<pass>` in the report. If you cannot, record it as a numbered finding and route a coordination note to have the harness record each pass's exit code. Do not edit `plugin-check.sh` in this task, since that is beyond the rename (rule (e)). Confirm the file path and line numbers before relying on them, and record what you read.
2. List every ignore layer that could hide first-party PHP from the prefix sniff (lesson `scanner-default-ignores-hide-first-party-code`): Plugin Check's default ignored directories (`vendor/` hides `sek-core`), the ruleset's `<exclude-pattern>` entries, and the script's passes A, V and K. Name the pass that reaches each partition, especially `starter/` (file-scope starter variables were renamed in psl-2-3) and `vendor/section-editor-kit/sek-core` (Pass V and Pass K).
3. **Planted control.** Copy `build/section-editor-kit/` (from a fresh `npm run release:free`) into a scratch directory outside the repo. Plant one unprefixed global function (for example `function psl_planted_control() {}` in a new PHP file required from the main file, or appended to an existing `includes/` file) using the Edit tool on the scratch copy. Quote the planted lines. Run `ARTIFACT=<scratch path> bash scripts/plugin-check.sh`; it needs the free stack up. Expect exit 0, because a prefix finding is a WARNING. The planted function must appear as a first-party `PrefixAllGlobals` WARNING item in `build/pcp-report.json`, in whichever pass reaches it (V and V_repo at minimum; A and A_repo too, if they are no longer empty). Read it with step 1's `node -e`, and name the planted file and line. A plant that is not reported means enforcement is not proven: a High finding, and A3 cannot be `Confirmed`. Repeat with one plant under `starter/` if step 2 shows a separate pass reaches it.
4. **The real run.** `npm run release:free`, then `bash scripts/plugin-check.sh` (no `ARTIFACT`), so `build/pcp-report.json` reflects the real artifact. Record the exit code, the last line, and every `PrefixAllGlobals` item in every pass, read from the report with step 1's `node -e`. Spec acceptance requires "no prefix finding and no error other than `inlined_react_dom`". Any first-party `PrefixAllGlobals` item, in any pass, is a numbered finding. An item is first-party when its `file` is not under `vendor/`, or is under `vendor/section-editor-kit/`; pass V and V_repo carry the artifact's `includes/`, `starter/` and main file as well as `vendor/`. Items under any other `vendor/` path are third-party diagnostic output, per lesson `scanner-default-ignores-hide-first-party-code`. If the first-party count is zero only because a pass is `empty`, that is not a pass: explain the empty pass first. Never run `plugin-check.sh` beside a packaging command.

## Phase 4: Full suites (sequential)

Each with `echo "exit=$?"` read off the command:

- the Docker preflight, then `make test` (both suites, no premium skip line);
- `npm run test -- --run`, `npm run test:pro -- --run`;
- `make check-pot`, `npm run check:schema`, `npm run lint:config`, `npm run lint:config:field-types`, `npm run check:free-source`, `npm run check:docs-links`;
- `npm run release:free`, then `npm run release:pro` (never concurrently);
- `npm run build:free && npm run build:premium`;
- Playwright **sequentially** (lesson `playwright-concurrent-dispatch-shared-docker-race`): `npx playwright test --project=spot-check-free --output test-results/psl-2-7-free`, then `--project=spot-check-premium --output test-results/psl-2-7-premium`, with the post-run cleanup verification after each.

## Phase 5: Cross-plugin agreement and a browser pass

- `wp plugin list --fields=name,status,version` on the premium site (`docker compose -f docker/premium-site/docker-compose.yml exec -T -w /var/www/html php-cli …`): both active. Read it again after one real admin request.
- Pro's three version predicates read the renamed constants: `rg -n 'version_compare\(' PRO/section-editor-kit-pro.php | rg -v -F '//'` prints exactly three lines (the filter drops the explanatory comment near line 140).
- Pro's listener and free's fire use the same renamed extension hook. Every Pro REST caller is on `sekeditorp/v1` and every free caller on `sekeditor/v1`. Pro's dequeues name free's renamed handles (spec: "Free and Pro move together").
- agent-browser (`agent-browser close`, then `--ignore-https-errors` on the first `open`; login per `commands.json` → `browser-testing.wp-login-flow`): on each site, open the editor, save a section and read back `_sekeditor_data`, and open live preview. On the premium site, open one Pro island page. Screenshots with `--full` and absolute paths into `<absolute task folder>/handoffs/screenshots/eval-*.png`.

## Phase 6: AVL evidence for the documentation step

Write two sections the documentation step uses to flip the rows (lesson `flip-avl-row-at-validating-phase-not-closure`):

- `## A3 evidence`. A3 reads "Zero-hit sweep plus Plugin Check prefix enforcement proves rename completeness". Include the Phase 1 reconciliation result, the Phase 2 exit codes, and the Phase 3 scanner reading, planted control and real run. Propose `Confirmed`, or `Refined` with the limit. For example, Plugin Check judges PHP globals only, so wire names (REST namespaces, handles, window globals) rest on the sweep alone. Or a partition no pass reaches.
- `## A8 evidence`. A8 reads "The docs-links contract stays byte-stable through the rename". Include psl-2-3's recorded `check:docs-links` run, today's `npm run check:docs-links` exit code, and `git -C docs-site log --format='%h %ci' -- src/lib/plugin-links/docs-links.json`, showing no commit to the JSON during Phase 2. Propose `Confirmed`, or the status the evidence supports.

## Verdict

`pass` only when Phases 1 to 5 hold: no residue, every gate green, enforcement proven by a reported plant, and no prefix finding on the real artifact. Otherwise `iterate`, with every residue item and red gate numbered with `file:line` and the fix it needs. The generator works from that list.

## Output

Write `handoffs/evaluator-result-<n>.md` per `.context/praxis/templates/handoff/evaluator-result.md`, starting the body with `counted_evaluation: true|false`. Include: the enumeration diff and residue list; the sweep results; the Plugin Check source reading with line references (both files), the ignore layers, the plant and the WARNING item it produced, and the real run's `PrefixAllGlobals` items per pass; the out-of-domain informational hits; the suite results with Playwright output dirs; the cross-plugin and browser results; `## A3 evidence`; `## A8 evidence`; the docs-site starting inventory for psl-5-1; and the verdict. Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
