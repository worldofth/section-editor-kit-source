# Evaluator: pds-4-2 — `readme.txt`, header metadata and the 1.2.0 bump

You are an evaluator. You run the PHP and `.pot` gates, then audit the new `readme.txt` independently: is every claim true against the free plugin's code, does it meet the wp.org format, does it mention the premium plugin anywhere, does it follow the brand voice, and do the readme, header and constant agree on the version. You never modify source code or project files. Write a verdict: `pass`, `iterate`, or `fail`.

This adapts `.context/praxis/templates/evaluator/prompt.md`. Follow its:

- Search-Tool Discipline (use `rg`; `grep` is aliased), including self-signalling zero-match sweeps (`; echo "SWEEP_DONE exit=$?"`);
- **Docs Truthfulness Audit (product-docs tasks)**, which is the backbone of Phase 3 below;
- Docker Preflight (PHP-Validated Tasks), PHPUnit Dot-Progress vs Named-Test Verification, and Error Capture (redirect to a log and read `$?` off the command, never through a pipe);
- Viewing Generator Changes (plain `git diff` / `git status` on the uncommitted tree);
- Verdict Rules (no baseline-pass exception: lesson `test-failures-never-out-of-scope`), Process Reflection and "What You Do NOT Do".

There is no TypeScript change, so `type-check`, `lint` and `build` are `not-applicable`, and there is no browser phase: the readme has no UI, and its screenshots are pds-4-3's.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. `FREE/` is prose shorthand for `site/web/app/plugins/section-editor-kit/`. Create one scratch dir outside the repo with `mktemp -d` at the start and use its literal path in every later call; it is written `<scratch>` below.

Read the generator handoff (latest `handoffs/generator-result-*.md`) first, then pds-4-1's evaluator handoff (`.context/praxis/specs/plugin-directory-submission/tasks/pds-4-1/handoffs/evaluator-result-*.md`, latest) for the pinned WordPress version. The `validations` are `[php-test, check-pot]`.

## Decided scope (judge the implementation, not the decision)

Five decisions were taken at task creation (2026-10-06): `Contributors: tomhopkins` stays (the wp.org account does not exist yet); the generator chooses up to five voice-conformant tags; the readme carries no docs or marketing URLs until pds-6-1; the DoS FAQ drops the migrations-sweep / `sek_migrations_sweep_chunk_size` paragraph, because that filter exists only in the pro plugin; and WordPress's own feature names ("block theme(s)", "block editor") are exempt from the banned-term list when they name that WordPress feature, while "block" for SEK's sections and "custom" anywhere stay banned. The version bump also requires updating two version-pinning test assertions (below). A decision implemented as decided is not a finding. The migrations paragraph reappearing, in any wording, is a High finding.

## Phase 1: Mechanical checks (collect-all)

After the Docker preflight (`make up SITE=free && make up SITE=premium && make isAccessible SITE=free && make isAccessible SITE=premium`):

```bash
cd /data/projects/wp-component-editor/ && make test > <scratch>/php-test.log 2>&1; echo "exit=$?"
cd /data/projects/wp-component-editor/ && make check-pot > <scratch>/check-pot.log 2>&1; echo "exit=$?"
```

Both must exit 0, with the runtime-notice check applied to the `make test` log. **Version tests.** `FREE/tests/DocsLinksTest.php` and `site/web/app/plugins/section-editor-kit-pro/tests/VersionGateTest.php` assert `SEK_VERSION`; both must now assert `'1.2.0'`, and the free method is renamed `test_sek_version_is_1_2_0`. `SEK_PRO_REQUIRES_SEK_VERSION` and its assertion stay `'1.1.0'` (a minimum-version gate; plan decision D6(b)). Confirm both version tests ran with `--testdox`, one file per invocation (the pro file needs the cross-dir bootstrap shape in this template's § PHPUnit Dot-Progress vs Named-Test Verification).

**`.pot` audit.** `git diff site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot`: `Project-Id-Version` reads `Section Editor Kit 1.2.0`, and the `Description of the plugin` msgid equals the new header `Description:`. Compare the msgid sets: `diff <(git show HEAD:site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot | rg '^msgid' | sort) <(rg '^msgid' site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot | sort)` shows only the Description change. `git diff --stat` shows no change to `section-editor-kit-pro/languages/`. The `.pot` was regenerated, not hand-edited: `make check-pot` green is the proof (lesson `schema-generation-invariant`).

## Phase 2: Format, metadata and release-gate checks

Run each and record the output verbatim:

1. **Version agreement.** `rg -n -e 'Stable tag' -e 'Version:' -e 'SEK_VERSION' site/web/app/plugins/section-editor-kit/readme.txt site/web/app/plugins/section-editor-kit/section-editor-kit.php` shows `1.2.0` three times. `Requires at least: 6.7` and `Requires PHP: 8.2` appear in both files with the same values. `Tested up to` equals the major.minor of the version pds-4-1's evaluator confirmed (and `make wp-cli SITE=free CMD='core version'` still reports that version).
2. **Header block.** The readme opens with `=== Section Editor Kit ===`, then `Contributors`, `Tags`, `Requires at least`, `Tested up to`, `Requires PHP`, `Stable tag`, `License`, `License URI`, a blank line and the short description. Count the tags (at most 5) and the short description's characters, read from the file so an apostrophe cannot break the quoting (`sed -n '<N>p' site/web/app/plugins/section-editor-kit/readme.txt | tr -d '\n' | wc -m`, at most 150, no markup).
3. **Plugin Check readme checks.** Find the readme check's slug from the installed tool (`make wp-cli SITE=free CMD='plugin list-checks'`), and run Plugin Check restricted to it in the `pcp-baseline.md` § 2 command shape with `--checks=<slug>`. It must report no readme finding. Then run Pass S verbatim from `.context/praxis/specs/plugin-directory-submission/pcp-baseline.md` § 2 and slice from the first `[{`: the rows must be exactly B004, B005 and B044. B043 (`outdated_tested_upto_header`) must be gone; if it is still there, the `Tested up to` value is wrong.
4. **Zero Pro mention.** Read `TIER_B_TOKENS` from `scripts/check-package.mjs` and sweep the readme for each (`rg -n -i -F -e … site/web/app/plugins/section-editor-kit/readme.txt; echo "SWEEP_DONE exit=$?"`, expect `exit=1`). Then run a broader sweep with `-e 'pro' -e 'premium' -e 'upgrade' -e 'migration' -e 'global section' -e 'chunk'` and read every hit: any reference to a premium product or feature is a High finding. Positive control: `rg -c -F 'Section Editor Kit' site/web/app/plugins/section-editor-kit/readme.txt` hits.
5. **Placeholder URLs and links.** `rg -n -e 'localhost' -e 'example\.(com|invalid)' site/web/app/plugins/section-editor-kit/readme.txt; echo "SWEEP_DONE exit=$?"` gives `exit=1`. List every URL in the readme (`rg -o 'https?://[^ )>\]]+' …`), and `curl -sI` each one: each must return 2xx or 3xx. No docs-site or marketing-site URL is present (decided scope).
6. **Release gate.** `npm run package:free`, then `npm run check:package`: it exits 1, with `placeholder-urls` the only failing rule, and that rule's only hit is `SEK_DOCS_BASE_URL` in `section-editor-kit.php`. Then `npm run check:package -- --allow-placeholder-urls` exits 0. Never run two checks at once (each rebuilds `FREE/dist`). Confirm the artifact's `readme.txt` is the new one: `cmp build/section-editor-kit/readme.txt site/web/app/plugins/section-editor-kit/readme.txt`.
7. **Scope.** `git diff --stat` touches only `FREE/readme.txt`, `FREE/section-editor-kit.php` (the `Version` and `Description` header lines and `SEK_VERSION`; read the diff and confirm `Plugin URI` and `SEK_DOCS_BASE_URL` are unchanged), `FREE/languages/section-editor-kit.pot`, the two version assertions in `FREE/tests/DocsLinksTest.php` and `site/web/app/plugins/section-editor-kit-pro/tests/VersionGateTest.php` (read both diffs: only the `SEK_VERSION` assertion and the method name change; `SEK_PRO_REQUIRES_SEK_VERSION` is untouched), and this task's `handoffs/` files.

## Phase 3: Docs truthfulness audit

Apply the template's Docs Truthfulness Audit to the readme as a whole, not only to the generator's table:

- **Rebuild the claim list yourself.** Read the readme and list every factual claim (what the plugin does, what the demo install writes and creates, when it degrades and why, how removal works, the render-mode default and the `sek/render_mode` filter, the FAQ bounds, the changelog entries, the external-service behaviour). Compare your list with the generator's truthfulness table. A claim missing from the table is checked by you.
- **Cite executing code, per path.** For each claim, find the statement in `FREE/` that produces the behaviour. A row whose only source is a docblock, the docs site or the plan is UNVERIFIED. For the demo install's "what it writes" list, compare it item by item with `StarterInstaller::plan()` and the files under `FREE/starter/` (both directions: no item listed that is not written, no written item left out). For the degradation claims, check every blocker path (read-only theme dir, `DISALLOW_FILE_MODS`, block theme, filesystem method not `direct`).
- **FAQ bounds.** Every per-request bound named in "Does the plugin rate-limit requests?" has an executing `file:line` in the free plugin (for example `ClipboardRepository.php`'s `MAX_ENTRIES_PER_USER` and `LIMIT` queries). `rg -n 'sek_migrations_sweep_chunk_size' site/web/app/plugins/section-editor-kit -g '!tests/**'; echo "SWEEP_DONE exit=$?"` still gives `exit=1`.
- **External services completeness.** Re-run the outbound-call sweep yourself: `rg -n -e 'wp_remote_' -e 'https://' -e 'http://' site/web/app/plugins/section-editor-kit/includes site/web/app/plugins/section-editor-kit/section-editor-kit.php` and the free bundle's sources (`src/`, restricted to field groups `build-profiles/free.yaml` enables). Classify every hit. Every real service call is disclosed; the Google Maps disclosure states when it loads (only with a saved key, in the editor; confirm against `src/components/maps/GoogleMapsProvider.tsx` and whether any front-end path loads Maps), what is sent, and links Google's terms and privacy pages.
- **Screenshots contract.** Every caption names a screen that exists in the free plugin after a demo install. Check each route the generator's `## For pds-4-3` block names (the admin page slug is registered, or the screen is the demo page's editor or front end). The block lists the same number of shots as the readme, with captions identical to the readme's lines.
- **Voice.** Read the banned-term list from `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md` (§ Terminology bank, the "Banned terms (19)" paragraph) and `voice.yaml`. `rg -c '—' site/web/app/plugins/section-editor-kit/readme.txt` prints nothing. Sweep the banned terms and classify each hit. Exempt hits are identifiers in backticks and decided scope's WordPress feature names ("block theme(s)", "block editor" naming the WordPress feature); "block" used for SEK's sections, or "custom" anywhere, is a finding. Check the hard rules: serial commas, sentence-case FAQ questions, `WordPress` and `SEK` casing, identifiers in backticks. The standard readme section names are exempt from sentence case. Tags are judged against the banned list too.
- **Audience sweep.** The `classic` default render mode affects Sage/Blade theme authors. The readme (Upgrade Notice or FAQ) states or points to the `sek/render_mode` opt-in, with the filter name and the `'sage'` value matching `SectionRenderer.php`.

A FALSE or UNVERIFIED claim that a wp.org reviewer or user would read is a finding, and its severity follows its consequence: a wrong install or data claim, an undisclosed service or a Pro mention is High; an imprecise but harmless phrasing is Low.

## Phase 4: Qualitative review

- The readme reads as a listing for a site owner: what it is, who it is for, how to try it. It is not a copy of the docs site, and it is not marketing copy (no superlatives).
- The tags describe the plugin in terms a user would search for, with no banned term. Judge each of the generator's reasons, and record your read for the Phase 4 review's tag sign-off.
- The changelog and upgrade notice are sourced (the handoff names the source for each entry).
- **Handoff truthfulness**: spot-check three claims from the generator's Acceptance Reasoning against your own outputs.

## Output

Write the result with `.context/praxis/templates/handoff/evaluator-result.md`. Include every Phase 1 and Phase 2 command with its exit code and verbatim output (the version-agreement lines, the Plugin Check readme output and Pass S rows, the sweep markers, the `check:package` lines), your claim list with a TRUE / FALSE / UNVERIFIED verdict and the executing `file:line` per row, the external-service classification, findings with `file:line`, and the verdict.

After assessing, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`.
