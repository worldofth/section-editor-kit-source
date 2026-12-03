# Evaluator: psl-5-2 — "Source on GitHub" links on both sites, go-live L-1 (*.netlify.app 301 redirects, purge workflow actions @v5)

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the evaluator for the source links, the platform-host redirect files and the purge workflow bump. You re-run both sites' gates and the root docs sweep, re-prove the new tests with your own mutants, and review the change against `operations/launch.md` Block B's precondition, in one integrated assessment. You never modify source or project files. Write a verdict: `pass`, `iterate` or `fail`. This adapts `.context/praxis/templates/evaluator/prompt.md`: its § Isolated Sub-Package Phase Profile (applied to both `marketing-site` and `docs-site`; root `type-check`, `lint`, `test` and `build` are `not-applicable` once you confirm both sub-packages sit in the root `eslint.config.js` `globalIgnores` and the root Vitest `test.exclude`), § Build Invariants (committed artefact freshness, for the kit ZIP), § Error Capture, verdict rules and output format apply as written. Its browser phase does not apply (no `browser` validation; the live hosts are psl-5-3's).

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Task folder: `.context/praxis/specs/public-source-launch/tasks/psl-5-2/`. Both sites are nested repos: search each with an explicit path. One scratch dir from `mktemp -d`, printed once, its literal path reused.

Read first: the newest `handoffs/generator-result-<n>.md`; the task's `validations` (`[marketing-type-check, marketing-test, marketing-build, docs-type-check, docs-test, docs-build, check-prefix]`); `git -C marketing-site diff`, `git -C docs-site diff` and both `status --porcelain` listings (new `_redirects` files are untracked); `/data/projects/wp-component-editor/operations/launch.md` Block B "What must be true first" and its precondition script.

## Phase 1: Mechanical checks (collect-all, sequential)

1. `cd marketing-site && npm run type-check`; `cd marketing-site && NO_COLOR=1 npm run test` (totals; the voice gate and the purge-workflow test included); `cd marketing-site && npm run build`.
2. `cd docs-site && npm run type-check`; `cd docs-site && NO_COLOR=1 npm test`; `cd docs-site && npm run build`.
3. `npm run check:prefix -- --include-docs; echo "exit=$?"`: `clean: 0 hits`, exit 0.
4. After the runs, each site's `git status --porcelain` equals the generator's change set. The kit ZIP is fresh by content: `KIT_ZIP_OUT_DIR="$tmp/kit" npm run build:kit` inside `marketing-site`, then `sha256sum "$tmp/kit/starterkit-kit.zip" marketing-site/public/downloads/starterkit-kit.zip` equal (never prove it by overwriting the committed file). docs-site's `_generated/*.mdx` unchanged.

## Phase 2: Facts re-derived

- **Redirect files.** `cmp marketing-site/public/_redirects marketing-site/dist/_redirects` and the docs pair: exit 0. Each file's first rule line equals `launch.md` Block B's host rule for that site character for character (extract it from the chapter with `rg -o`, compare with `rg -xF`). Marketing has no other rule line. Docs may also hold slug lines psl-5-1 added for a changed route (its record says whether it did): those lines are byte-identical to psl-5-1's committed file (`git -C docs-site show HEAD:public/_redirects`, if it exists) and come after the host rule; any other rule line is a finding. Comments start with `#`.
- **Workflow.** `rg -n 'uses:' marketing-site/.github/workflows/purge-form-submissions.yml` shows only `@v5` for the two actions; the rest of the file is unchanged (`git -C marketing-site diff -U0 -- .github/workflows/purge-form-submissions.yml` touches only those two lines). Re-check each `with:` input the workflow passes against the published v5 `action.yml` (`gh` is not installed here: `curl -sS -o "$tmp/checkout-v5.yml" -w '%{http_code}\n' https://raw.githubusercontent.com/actions/checkout/v5/action.yml`, the same for `actions/setup-node`; 200 each); a removed input is a High finding. Run the two workflow lines of the Block B precondition script locally and quote them.
- **The link target.** `curl -sS -o /dev/null -w '%{http_code}\n' https://github.com/worldofth/section-editor-kit-source` (record it). The URL in both config constants equals the `[psl-4-4 → psl-5-2]` note's URL; no link points at a commit.
- **Every built page carries the link in its footer.** Walk every `.html` under each `dist/` (404 included), strip comments, extract the footer region (marketing: `<footer`…`</footer>`; docs: the `aria-label="Section Editor Kit sites"` nav), and count the source-link anchors in it: 1 per page. Record pages walked per site.
- **The plugin-link guard still guards.** Read the marketing "points every plugin download link at the GitHub release asset, and drops none" test after the change: `pluginAnchors` excludes exactly the source-repo URL by whole-`href` equality, its filter regex is otherwise unchanged (`git -C marketing-site diff -U0 -- src/lib/__checks__/built-output.test.ts`), and the release-asset assertion is unchanged. A looser exclusion (a regex, a substring, a host) is a High finding. The new tests hold the expected source URL as a literal, not an import of the constant.
- **Analytics premise.** Read `marketing-site/src/lib/analytics/index.ts` and `docs-site/src/lib/analytics/index.ts`: the listener compares the clicked host with `pluginHost`, so a source-link click fires `outbound_plugin_click`; no analytics file or `privacy.astro` changed (`git -C marketing-site diff --name-only`). The generator's `For psl-5-review:` line states this.

## Phase 3: Mutants (independent)

On `cp -a` scratch copies of each site (with a real `node_modules` copy), apply your own mutants with literal-safe edits (the Edit tool on the copy, or `perl` with `\Q…\E`), quote each mutated line before the run, and run only `src/lib/__checks__/built-output.test.ts` in the copy (it rebuilds first). At least: href changed in the Footer component; href changed in the config constant instead (the tests hold a literal, so this must trip too); label changed; link moved from the footer into the page body; on marketing, the footer href set to `https://github.com/worldofth/section-editor-kit` (the plugin repo: the plugin-link guard must trip); `301!` changed to `302`; redirect host changed; for docs, a `FOOTER_HREFS` link (for example Privacy) moved out of the nav. Record `mutant | file:line | tripped assertion`. A mutant that passes is a finding against the test (lesson `one-mutant-per-asserted-attribute`).

## Phase 4: Qualitative review

- Each config constant has a true comment; the marketing Footer's header comment no longer says the section has no external URL.
- The link reads as its siblings do (same classes, sentence case); no banned term (`voice-rulebook.md`).
- No header social link was added to docs-site, and the generator's Starlight reading cites installed source.
- Edit scope: only the Boundaries' files changed in either site; the monorepo lists only this task's `handoffs/`.

## Output

Write `handoffs/evaluator-result-<n>.md` per `.context/praxis/templates/handoff/evaluator-result.md`. Open it with bare header lines:

verdict: <pass|iterate|fail>
mkt_gates: <type-check exit; test totals; build exit>
docs_gates: <type-check exit; test totals; build exit>
check_prefix_docs: <line; exit>
kit_zip_fresh: <yes|no; both sha256s>
redirects_cmp: <mkt exit; docs exit>
footer_link_pages: <mkt n/n; docs n/n>
mutants: <n run; n tripped>

Then one entry per check (command, exit, verbatim output on failure), the mutant table, the findings and the verdict. Any finding for a later task goes in a `For <task-id>:` line. Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

Do NOT run `git commit`, `git add`, `git stash`, `git rebase`, `git merge` or `git push` in any repo, and do not edit any file outside this task's `handoffs/` and your scratch dir.
