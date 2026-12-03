# Evaluator: psl-5-1 — Docs-site pages for the rename, schema refresh, slug check, docs stratum of check:prefix closed

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the evaluator for the docs-site rename pass. You re-run the docs-site gates and the root gates that read docs-site, re-derive the slug answer, and audit the truth of every changed sentence against shipped code, in one integrated assessment. You never modify source or project files. Write a verdict: `pass`, `iterate` or `fail`. This adapts `.context/praxis/templates/evaluator/prompt.md`: its § Isolated Sub-Package Phase Profile (the docs tokens; root `type-check`, `lint`, `test` and `build` are `not-applicable` once you confirm `docs-site` is in the root `eslint.config.js` `globalIgnores` and the root Vitest `test.exclude`), § Docs Truthfulness Audit, § Error Capture, verdict rules and output format apply as written. Its browser phase does not apply (no `browser` validation).

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Task folder: `.context/praxis/specs/public-source-launch/tasks/psl-5-1/`. `DOCS` = `docs-site`, a nested repo: search it with an explicit path (root `rg` skips it). One scratch dir from `mktemp -d`, printed once, its literal path reused.

Read first: the newest `handoffs/generator-result-<n>.md`; the task's `validations` (`[docs-type-check, docs-test, docs-build, docs-check-field-reference, check-docs-links, check-prefix]`); `git -C docs-site diff --stat` and `git -C docs-site status --porcelain`; `scripts/prefix-rename/mapping.yaml` and `allowlist.yaml`; the voice rulebook at `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md` with `voice.yaml`.

## Phase 1: Mechanical checks (collect-all, sequential)

1. `cd docs-site && npm run type-check`; `cd docs-site && NO_COLOR=1 npm test` (totals; the voice gate included); `cd docs-site && npm run build` (page count); `cd docs-site && npm run check:field-reference`. Exit 0 each.
2. `npm run check:docs-links`: exit 0, `docs-links.json is up to date`.
3. The docs stratum, before the commit (the generator's step 7 explains why the full gate cannot pass yet). `npm run check:prefix -- --include-docs; echo "exit=$?"`: `exit=2` with exactly one error line, on stderr, `[check-prefix] could not run: cannot read docs-site/src/lib/field-reference/_generated/global-section.mdx: ENOENT…` (the deleted, unstaged fragment that `git -C docs-site ls-files` still lists); npm's two `>` header lines and blank lines are expected; any other line (a hit, another file) or another exit is a finding. Then re-run the generator's in-process stratum script yourself (copy it from the handoff, read it first: it must mirror `runCheck`'s loop in `scripts/check-prefix-sweep.mjs` and differ only by keeping `docs-site/` entries that exist): `docs hits 0`. Positive control, in the same script run: call `findLineHits('<?php echo sek_render_sections(); ?>', rows, rules)` on that planted line, built at run time, and print its hit count (1 or more, or the script's zero proves nothing); confirm the generator quoted the same script's baseline output (`docs hits 73 files 16` at task creation). `npm run check:prefix; echo "exit=$?"`: exit 0.
4. `NO_COLOR=1 npx vitest run scripts/check-prefix-sweep.test.ts`: green.
5. After the runs, `git -C docs-site status --porcelain` equals the generator's listed change set (the docs build and `npm test` rewrite `_generated/*.mdx`: any difference from before your runs is a finding; the committed fragments must be fresh).

## Phase 2: Facts re-derived

- **Schema copy.** `cmp docs-site/src/lib/field-reference/section.schema.json site/web/app/plugins/section-editor-kit/schemas/section.schema.json; echo "exit=$?"`: 0. `_generated/global-section.mdx` is deleted (`git -C docs-site status --porcelain -- src/lib/field-reference/_generated/`), and no other fragment changed unless the generator explains why.
- **No orphan consumer.** `rg -n 'global-section\.mdx|GlobalSectionOptions' docs-site/src` prints nothing (both former consumers, `reference/field-types-catalogue.mdx` and `defining-sections/global-sections-authoring.mdx`, are fixed); `rg -n '#global-section' docs-site/src` prints nothing; the catalogue's new `global-section` entry carries `<Premium />` and links `defining-sections/global-sections-authoring`; the authoring page's paragraph after the removed element is still true; the catalogue's frontmatter `description` is true.
- **The test still guards the tier label.** Read the replacement test in `generate.test.ts`. Prove it with one scratch mutant per asserted attribute (lesson `one-mutant-per-asserted-attribute`): on a `cp -a` copy of `docs-site` (with a real `node_modules` copy), (a) make `renderFragment` drop the `**Premium**` label and (b) if the test also asserts the real schema has no `global-section` fragment, re-add the arm to the copy's schema; quote each mutated line, run only `generate.test.ts` in the copy, and record which assertion each mutant tripped. A mutant that passes is a finding. The `generate.mjs` comment about `PREMIUM_ALLOWLIST` is true as now written.
- **Slugs.** Rebuild route lists yourself: from a build of `HEAD` of docs-site in a scratch worktree-free copy (`git -C docs-site archive HEAD | tar -x -C "$tmp/head"`, then copy `node_modules` in and build there) and from the working tree's build, `find dist -name index.html | sed 's#^dist##; s#index\.html$##' | sort` each, and `diff`. Expected `exit=0`; a changed route without a `/<old>/ /<new>/ 301` line in `docs-site/public/_redirects` (and `cmp`-equal in `dist/_redirects`) is a High finding; an Astro `redirects` entry is not a redirect here (with no adapter it emits a meta refresh with no status code). Record the result as the spec open question's answer.
- **Sweep reconciliation.** Every hit in the generator's `prefix-before` list is either renamed (the new name present at that place) or justified; list any hit renamed to a name the mapping does not give.

## Phase 3: Truthfulness audit (the load-bearing review)

Run § Docs Truthfulness Audit over every changed `.mdx` (`git -C docs-site diff --name-only -- '*.mdx'`) and the two screenshot text files:

- **Each renamed identifier exists where its mapping row says** (lesson `trace-docs-claims-per-execution-path` facet (a)). Sample independently, not from the generator's table: write the extraction to a scratch file and list every distinct new name in the diff with `git -C docs-site diff -U0 -- . ':!src/lib/field-reference/_generated' | rg '^\+' | rg -o -e '(?:\b|_)sekeditorp?(?:[_/][A-Za-z0-9_/-]+|\(\))' -e '\bSEKEDITORP?_[A-Z_]+' -e '\bSEKEditor(?:Pro)?\\[A-Za-z]+' -e '\b(?:starterkit_classic|starterkit|sage)_image\w*' | sort -u` (it matches `_sekeditor_data`, `sekeditor()` and `SEKEditorPro\…` as well as the plain forms). Cross-check coverage: the number of distinct mapping rows in the generator's `prefix-before` list (the bracketed row ids) is accounted for by your names; a row with no matching new name is a finding. For each name, find its definition: `rg -n` in `site/web/app/plugins/section-editor-kit` for free-row names, `site/web/app/plugins/section-editor-kit-pro` for Pro-row names, the theme `helpers.php` for image helpers; REST routes via `register_rest_route`. A name with no definition is a High finding. The prefix follows the mapping row, not the page: a Pro page may name a free-owned name such as `_sekeditor_data`. For REST routes only, a route a Pro page documents must be one Pro registers, and the reverse; a mismatch is a High finding.
- **Quoted source equals shipped source.** The `demo-sections.mdx` quote of `PAGE_PHP_REPLACEMENT` equals the live constant in `FREE/includes/StarterInstaller.php` (compare the text; whitespace-normalised).
- **The download page is true along the reader's steps** (facet (d)): a 1.0.1+ GitHub-release copy sees updates on WordPress's Updates and Plugins screens via `update_plugins_github.com` and "View details" via `plugins_api` (cite `GitHubUpdater.php` lines); a 1.0.0 copy is updated once by hand; any stated timing equals a constant in the updater; no sentence claims the wp.org build updates from GitHub.
- **Behaviour sentences touched by the rename** are true today (the generator's behaviour rows, re-checked against executing lines, not docblocks).
- **Discipline 4 leak grep and Discipline 5 voice grep** over every changed `.mdx`, re-run by you; the em-dash check by codepoint (`rg -c '\x{2014}'`), never a pasted glyph.
- **Screenshot manifest:** `git -C docs-site diff -U0 -- src/assets/screenshots/manifest.yaml` changes no `id`, `path` or `consumedBy` line.
- **Edit scope:** only the files the generator's Boundaries allow changed, in either repo (`git status --porcelain` shows only this task's `handoffs/`). The changelog's 1.0.1 and 1.0.0 entries are unchanged (`git -C docs-site diff -- src/content/docs/changelog.mdx` empty).

## Output

Write `handoffs/evaluator-result-<n>.md` per `.context/praxis/templates/handoff/evaluator-result.md`. Open it with bare header lines:

verdict: <pass|iterate|fail>
docs_gates: <type-check exit; test totals; build pages; check:field-reference exit>
check_docs_links: <exit>
check_prefix_docs_gate: <exit 2; the one cannot-read line>
check_prefix_docs_inprocess: <docs hits 0 files 0>
check_prefix_root: <exit>
schema_cmp: <exit>
routes_diff_exit: <0|1>
mutants: <n run; n tripped>
names_traced: <n distinct names; n defined in the documented plugin>

Then one entry per check (command, exit, verbatim output on failure), the independent name table, the mutant table, the qualitative findings and the verdict. Any finding for a later task goes in a `For <task-id>:` line. Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

Do NOT run `git commit`, `git add`, `git stash`, `git rebase` or `git merge` in either repo, and do not edit any file outside this task's `handoffs/` and your scratch dir.
