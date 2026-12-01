# Post-Extraction Verify Result: ms-8-2 (iteration 1)

```yaml
status:
  typecheck: not-applicable   # repo-root token; site tokens below
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  site_tokens:
    docs-type-check: passed
    docs-build: passed
    docs-test: passed
    docs-check-field-reference: passed
    marketing-type-check: passed
    marketing-build: passed
    marketing-test: passed
  monorepo_side: passed
  nested_repos: passed
  fresh_clone_docs-site: passed      # npm ci via registry
  fresh_clone_marketing-site: passed # npm ci via registry
  in_place_clean_after_build: passed
  browser: not-applicable
  overall: passed
verdict: pass
iteration: 1
```

No fix was made and no git write command was run in the monorepo or the nested repos. The only write-capable git command was `git clone` from each nested repo into a `mktemp -d` directory outside the monorepo (`/tmp/tmp.fyBGEWNvq8`, asserted outside the repo, `--show-toplevel` asserted in each clone, deleted afterwards and confirmed gone).

Inputs: `MONO_SHA=062f57b8`, docs-site `7b7a3880b2c878852e28415bef1350a7bb2e9ce2` (128 files), marketing-site `d8a614a4b0e9c6feb94c0f031d3bbef26b8bdbc6` (74 files). Blocks A, B, C, D1, D2 ran; E not run (no URLs).

## Monorepo side

| Check | Result |
|---|---|
| `git ls-files docs-site marketing-site` is empty | PASS: `wc -l` = `0` |
| `git check-ignore -v docs-site/package.json` | PASS: `.gitignore:55:/docs-site/	docs-site/package.json` (exit 0) |
| `git check-ignore -v marketing-site/package.json` | PASS: `.gitignore:56:/marketing-site/	marketing-site/package.json` (exit 0) |
| Staged `D` entries for both sites | PASS: 127 `D  docs-site/...` and 73 `D  marketing-site/...` (equals the monorepo-tracked counts 127 / 73 from the rehearsal) |
| No `??` for either site | PASS (see status below) |
| Root `netlify.toml` absent | PASS: `"netlify.toml": No such file or directory` |
| Root `.gitignore` ends with anchored block | PASS (see tail below; `git diff .gitignore` shows only the added block plus the missing-newline fix on the last pre-existing line) |
| Monorepo HEAD unchanged | PASS: `062f57b8` |

`git status --porcelain` with the 200 staged site deletions filtered out (`rg -v '^D  (docs-site|marketing-site)/'`):

```
 M .context/praxis/specs/marketing-site/tasks/ms-8-2/handoffs/index.yaml
 M .gitignore
 D netlify.toml
?? .context/praxis/specs/marketing-site/tasks/ms-8-2/handoffs/evaluator-result-1.md
?? .context/praxis/specs/marketing-site/tasks/ms-8-2/handoffs/extraction-result-1.md
?? .context/praxis/specs/marketing-site/tasks/ms-8-2/handoffs/extraction-runbook.md
?? .context/praxis/specs/marketing-site/tasks/ms-8-2/handoffs/generator-result-1.md
?? .context/praxis/specs/marketing-site/tasks/ms-8-2/handoffs/process-reflection-evaluator.md
?? .context/praxis/specs/marketing-site/tasks/ms-8-2/handoffs/process-reflection-generator.md
?? .context/praxis/specs/marketing-site/tasks/ms-8-2/handoffs/rehearse-extraction.sh
```

Everything is the expected set: `.gitignore` and `netlify.toml` changes plus `.context/` bookkeeping. Note for the orchestrator: the `netlify.toml` removal is an unstaged ` D` (block B used `rm`, block C only untracked the sites), and `.gitignore` is an unstaged ` M`. The end-of-task commit must stage them (the runbook's note already says it records both). The `??` entries are all `.context/` handoff files, none under either site. Earlier ` M .gitignore`/`D docs-site/...` entries in the session-start snapshot are consistent with this.

`.gitignore` tail:

```
playground/public/icons/
playground/src/generated/

# docs-site/ and marketing-site/ are independent nested git repos inside this
# working tree (each has its own .git and its own history). The monorepo no
# longer tracks them; anchored so no other path is matched.
/docs-site/
/marketing-site/
```

## Each nested repo

| Check | docs-site | marketing-site |
|---|---|---|
| `rev-list --count HEAD` | `1` | `1` |
| HEAD matches extraction result | `7b7a3880b2c878852e28415bef1350a7bb2e9ce2` yes | `d8a614a4b0e9c6feb94c0f031d3bbef26b8bdbc6` yes |
| Commit message records `MONO_SHA` | `Initial commit: extract docs-site from the wp-component-editor monorepo at 062f57b8` | `Initial commit: extract marketing-site from the wp-component-editor monorepo at 062f57b8` |
| Trailer | `Co-Authored-By: Claude Opus 5.5 (1M context) <noreply@anthropic.com>` | same |
| `status --porcelain` | empty | empty |
| `remote -v` | empty (no URL supplied, matches) | empty |
| `ls-files` has no `node_modules/`, `dist/`, `.astro/`, `.env` | none (rg empty) | none (rg empty) |
| `git grep -n 'phc_'` | no output, exit 1 | no output, exit 1 |
| File count | 128 (matches gate) | 74 (matches gate) |

Required tracked files (`git ls-files <paths>` output):

docs-site:
```
netlify.toml
src/lib/field-reference/section.schema.json
src/styles/tokens.generated.css
```
marketing-site:
```
netlify.toml
public/downloads/starterkit-kit.zip
public/og/compare.png
public/og/default.png
public/og/home.png
public/og/how-it-works.png
public/og/starter-kit.png
scripts/og-source/fonts/Bitter-Variable.ttf
scripts/og-source/fonts/Manrope-Variable.ttf
scripts/og-source/fonts/OFL.txt
```

## Fresh-clone gates

Clones at the nested HEADs (`7b7a3880...`, `d8a614a4...`). `npm ci` path: **registry** for both (NPM_CI_EXIT=0 each; the `cp -a` fallback was not needed).

docs-site (each `npm run <script>`, exit read directly):

| Script | Exit | Verbatim result |
|---|---|---|
| type-check | 0 | `Result (14 files):` `- 0 errors` `- 0 warnings` `- 0 hints` |
| build | 0 | `[WARN] [@astrojs/sitemap] The Sitemap integration requires the \`site\` astro.config option. Skipping.` (pre-existing, noted by ms-8-1) `[build] 32 page(s) built in 1.88s` `[build] Complete!` |
| test | 0 | `Test Files  3 passed (3)` `Tests  99 passed (99)` |
| check:field-reference | 0 | `Field-type reference fragments are up to date (43 fragment(s)).` |

marketing-site:

| Script | Exit | Verbatim result |
|---|---|---|
| type-check | 0 | `Result (48 files):` `- 0 errors` `- 0 warnings` `- 0 hints` |
| build | 0 | `[@astrojs/sitemap] \`sitemap-index.xml\` created at \`dist\`` `[build] 7 page(s) built in 1.46s` `[build] Complete!` |
| test | 0 | `Test Files  2 passed (2)` `Tests  53 passed (53)` |

Themes-unreachable skip logged (marketing-site clone build):

```
[build-kit-zip] theme source not reachable at /tmp/tmp.fyBGEWNvq8/site/web/app/themes — skipping regeneration (standalone-extraction guard). Any previously-emitted ZIP under public/downloads/ remains in place and is still copied into dist/ by the static-asset copy.
```

ZIP hash (clone `dist/` vs working-tree `marketing-site/public/downloads/`):

```
82bf607e1d6a4baa0d250796d08a4fc053156eb36dbcdd59e06de914800b8acc  dist/downloads/starterkit-kit.zip
82bf607e1d6a4baa0d250796d08a4fc053156eb36dbcdd59e06de914800b8acc  /data/projects/wp-component-editor/marketing-site/public/downloads/starterkit-kit.zip
```

Clone `git status --porcelain` after the marketing build was empty (the build did not dirty the clone). The hash also equals the one the generator and evaluator recorded. Scratch directory deleted; `ls -d` reports it gone.

## In place (one call per token, working tree)

| Token | Exit | Verbatim result |
|---|---|---|
| docs-type-check | 0 | `Result (14 files):` `- 0 errors` `- 0 warnings` `- 0 hints` |
| docs-build | 0 | `[WARN] [@astrojs/sitemap] ... requires the \`site\` astro.config option. Skipping.` `[build] 32 page(s) built in 1.30s` `[build] Complete!` |
| docs-test | 0 | `Test Files  3 passed (3)` `Tests  99 passed (99)` |
| docs-check-field-reference | 0 | `Field-type reference fragments are up to date (43 fragment(s)).` |
| marketing-type-check | 0 | `Result (48 files):` `- 0 errors` `- 0 warnings` `- 0 hints` |
| marketing-build | 0 | `[build-kit-zip] ZIP is fresh (newer than every tracked theme source + README) — skipping regeneration. /data/projects/wp-component-editor/marketing-site/public/downloads/starterkit-kit.zip` `[build] 7 page(s) built in 438ms` `[build] Complete!` |
| marketing-test | 0 | `Test Files  2 passed (2)` `Tests  53 passed (53)` |

After all seven builds (`git -C <site> status --porcelain`, plus HEAD):

```
== docs-site status
(end)                 # empty
7b7a3880b2c878852e28415bef1350a7bb2e9ce2
== marketing-site status
(end)                 # empty
d8a614a4b0e9c6feb94c0f031d3bbef26b8bdbc6
```

The builds did not dirty either nested repo (ZIP and field-reference fragments not regenerated). Monorepo HEAD still `062f57b8`.

## Findings

None blocking. Informational only:

1. The root `netlify.toml` deletion and `.gitignore` edit are unstaged working-tree changes (` D`, ` M`), not staged. This is how blocks B and C leave them and the task commit must include them (stage by explicit path or root `git add -A`, which will not re-add the ignored sites). Never `git add -f` a site path.
2. docs-site build still logs the pre-existing sitemap `site` option WARN (not an error; flagged by ms-8-1).
3. The committed ZIP is a snapshot (2026-10-02 10:36); refresh with `npm run build:kit` in the monorepo working tree when themes change and commit it in the marketing-site repo.

## Verdict

`pass`. Every monorepo-side check, nested-repo check, fresh-clone gate and in-place gate holds, and the in-place builds leave both nested repos clean.
