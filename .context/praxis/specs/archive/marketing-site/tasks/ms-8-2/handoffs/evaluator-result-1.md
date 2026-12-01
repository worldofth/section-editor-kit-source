# Evaluator Result: ms-8-2 (iteration 1)

next_step: documentation (human extraction gate follows)

```yaml
status:
  typecheck: not-applicable   # repo-root token; Isolated Sub-Package profile (site tokens below)
  lint: not-applicable        # no lint tokens
  test: not-applicable        # repo-root token
  build: not-applicable       # repo-root token
  site_tokens:
    docs-type-check: passed
    docs-build: passed
    docs-test: passed
    docs-check-field-reference: passed
    marketing-type-check: passed
    marketing-build: passed
    marketing-test: passed
  rehearsal_docs-site: passed      # REHEARSAL OK: docs-site
  rehearsal_marketing-site: passed # REHEARSAL OK: marketing-site
  browser: not-applicable
  overall: passed
verdict: pass
iteration: 1
```

## Phase 1: Mechanical checks (each its own call, `cd <site> && npm run <script>; echo EXIT=$?`)

| Token | Command | Exit | Verbatim result lines |
|---|---|---|---|
| docs-type-check | `npm run type-check` | 0 | `Result (14 files):` `- 0 errors` `- 0 warnings` `- 0 hints` |
| docs-build | `npm run build` | 0 | `[WARN] [@astrojs/sitemap] The Sitemap integration requires the \`site\` astro.config option. Skipping.` (pre-existing, noted by ms-8-1) `[build] 32 page(s) built in 1.30s` `[build] Complete!` |
| docs-test | `npm run test` | 0 | `Test Files  3 passed (3)` `Tests  99 passed (99)` |
| docs-check-field-reference | `npm run check:field-reference` | 0 | `Field-type reference fragments are up to date (43 fragment(s)).` |
| marketing-type-check | `npm run type-check` | 0 | `Result (48 files):` `- 0 errors` `- 0 warnings` `- 0 hints` |
| marketing-build | `npm run build` | 0 | `[build-kit-zip] ZIP is fresh (newer than every tracked theme source + README) — skipping regeneration.` `[@astrojs/sitemap] \`sitemap-index.xml\` created at \`dist\`` `[build] 7 page(s) built in 448ms` `[build] Complete!` |
| marketing-test | `npm run test` | 0 | `Test Files  2 passed (2)` `Tests  53 passed (53)` |

Repo-root `type-check`, `lint`, `test`, `build`: not-applicable.

## Phase 2: Rehearsal script review (`handoffs/rehearse-extraction.sh`), read before running

No High findings.
- `set -euo pipefail` present (line 11).
- Scratch guard: `mktemp -d`, `[ -n ] && [ -d ]` check, and `realpath` outside `/data/projects/wp-component-editor` (lines 15-17); `trap rm -rf "$SCRATCH"` registered only after the guard passes.
- Every write-capable git command is `git -C "$R"` (init/add/commit/grep/ls-files) or `git clone "$R" "$C"` into scratch; the only command against the monorepo is `git -C "$REPO" ls-files` (read-only). The clone phase `cd "$C"` before bare `git rev-parse`.
- `rev-parse --show-toplevel` assertion precedes `add`/`commit` (line 25), and again in the clone (line 43).
- Hard stops: forbidden-path `rg` over the nested file list (`node_modules|dist|.astro|.netlify|.env`) and `git grep 'phc_'`.
- `node_modules`: `npm ci` first; fallback is `cp -a` (never a symlink). Fallback not triggered in my runs.

### My independent rehearsal runs (one call per site)

docs-site (scratch `/tmp/tmp.Sw7pOkhTLB`, deleted by trap):
```
--- parity diff (< monorepo only, > nested only)
2a3
> netlify.toml
--- monorepo-tracked file count: 127
--- nested file count: 128
NPM_CI_PATH: registry
type-check: 0 errors, 0 warnings, 0 hints (14 files)
build: 32 page(s) built, Complete!
test: 3 files, 99 passed
check:field-reference: up to date (43 fragment(s))
REHEARSAL OK: docs-site
```
marketing-site (scratch `/tmp/tmp.fHxTHzzHrK`, deleted by trap):
```
--- parity diff (< monorepo only, > nested only)
6a7
> public/downloads/starterkit-kit.zip
--- monorepo-tracked file count: 73
--- nested file count: 74
NPM_CI_PATH: registry
type-check: 0 errors, 0 warnings, 0 hints (48 files)
build: "[build-kit-zip] theme source not reachable at .../clone/site/web/app/themes — skipping regeneration (standalone-extraction guard)"; 7 page(s) built, Complete!
test: 2 files, 53 passed
dist zip sha256:     82bf607e1d6a4baa0d250796d08a4fc053156eb36dbcdd59e06de914800b8acc
monorepo zip sha256: 82bf607e1d6a4baa0d250796d08a4fc053156eb36dbcdd59e06de914800b8acc
ZIP HASH MATCH
REHEARSAL OK: marketing-site
```
Both match the generator's handoff exactly (127/128 and 73/74; only nested-only files are `docs-site/netlify.toml` and the ZIP; no monorepo-only files; no FORBIDDEN PATH / `phc_`). The script prints only the parity diff, not the full nested list, so I confirmed the required nested members from `git ls-files` (monorepo set) plus the zero-monorepo-only diff: `marketing-site/scripts/og-source/fonts/{Bitter-Variable.ttf,Manrope-Variable.ttf,OFL.txt}`, `marketing-site/public/og/{compare,default,home,how-it-works,starter-kit}.png`, the ZIP, `docs-site/netlify.toml`, `docs-site/src/styles/tokens.generated.css` (token copy) and `docs-site/src/lib/field-reference/section.schema.json` (schema copy). No `node_modules/`, `dist/`, `.astro/`, `.netlify/` or `.env` among tracked files (`rg` returned nothing). Post-run: scratch dirs gone, HEAD still `062f57b8`, no `.git` in either site.

## Phase 3: Edits audit

- **No root edits.** `git status --porcelain --untracked-files=all -- . ':(exclude).context'` shows exactly six lines, all under the sites:
  ```
   M marketing-site/.gitignore
   M marketing-site/astro.config.mjs
   M marketing-site/netlify.toml
   M marketing-site/scripts/build-kit-zip.mjs
  ?? docs-site/netlify.toml
  ?? marketing-site/public/downloads/starterkit-kit.zip
  ```
  Root `.gitignore`, root `netlify.toml`, root `package.json`, `commands.json`: no diff against HEAD. `git diff --cached --quiet` exit 0 (nothing staged). Neither site has a `.git`.
- **ZIP.** `marketing-site/.gitignore` no longer ignores `public/downloads/` (`git check-ignore` exit 1 on the ZIP); the comment explains the committed-in-standalone-repo model and the `npm run build:kit` maintenance procedure. The `build-kit-zip.mjs` diff against HEAD is comment lines only ("never committed" sentence replaced); `astro.config.mjs` diff is comment-only. `unzip -l`: 163 entries, `README.md` + `starterkit/` (99) + `starterkit-classic/` (63); no match for `node_modules|vendor|\.env`.
- **Netlify.** `docs-site/netlify.toml`: `command = "npm run build"`, `publish = "dist"`, no `base`, `NODE_VERSION = "24.9.0"`, no IDs/secrets/adapter. `marketing-site/netlify.toml`: gains the same `NODE_VERSION` block, still no `base`, no secrets. Root `netlify.toml` untouched (still `base = "docs-site"`, removed by block B).

## Phase 4: Runbook review (`extraction-runbook.md`)

High findings: none. Checked line by line:
- Every block (A, B, C, D1, D2, E, X) opens with `set -euo pipefail` + `cd /data/projects/wp-component-editor` and uses no cross-block variable (D1/D2 take `<MONO_SHA>` by hand substitution, which is allowed).
- Block A has: both no-`.git` checks, `git diff --cached --quiet`, a literal expected-status `diff` scoped with `':(exclude).context'` (the six expected lines equal the status I observed), plus root-shape guards, and prints `MONO_SHA=$(git rev-parse --short HEAD)`.
- Root edits (`.gitignore` append with a trailing-newline guard, `rm netlify.toml`) appear only in block B.
- Block C: `git rm -r --cached` (with `--cached`), `test -z "$(git ls-files ...)"`, two separate `git check-ignore -q` calls, working-tree-intact checks. Index equals HEAD for the modified tracked files, so `git rm --cached` will not refuse.
- D1/D2: `--show-toplevel` assertion before `add`; forbidden-path, `git grep --cached 'phc_'`, and file-count (128 / 74, matching my rehearsal) hard stops before `commit`; D2 also `--error-unmatch` on the ZIP and `OFL.txt`; commit message carries `<MONO_SHA>`.
- No `git add -A`/`.` at root inside any block, no `git add -f`, no `git clean`, no `git reset --hard`, no `rm -rf`, no `push`.
- Block X exists; its restore list (4 files) plus `rm -f docs-site/netlify.toml` match the generator's changed-file list; the ZIP is deliberately left (pre-existing gitignored output, ignored again once `.gitignore` is restored) and the block asserts that.
- Recovery notes require the human's explicit permission before removing a half-initialised `.git`, and forbid `git clean`/`reset --hard`/`rm -rf` on a site dir.
- Placeholders are only `<MONO_SHA>`, `<CO_AUTHORED_BY>`, `<URL>`; counts filled (128/74).

### Advisory observations (non-blocking, none is a High; for the orchestrator at the gate)

1. Medium: Block E lists two `git remote add origin <URL>` lines with prose "Run only the line(s) for which a URL was given". It is optional and gated by a human-supplied URL, and if run with `<URL>` unsubstituted it aborts (bash treats `<URL>` as a redirect, `set -e` stops it) before adding anything, so no remote can be added unintentionally. The orchestrator should skip E entirely when no URL was supplied, or run only the substituted line(s).
2. Low: the D1/D2 hard stops use `git ls-files | rg -q ...` under `pipefail`. With ~128/74 lines the output fits the pipe buffer, so `SIGPIPE` cannot realistically mask a match; the same checks also ran in the rehearsal script against a file. No action needed.
3. Low: the "End-of-task commit note" mentions root `git add -A`. It is a descriptive note about the normal task commit after B and C have run (sites ignored), not a runbook block, and it explicitly forbids `git add -f` on site paths. Do not run a root `git add -A` before blocks B and C.
4. Info: the block A status `diff` will fail if the orchestrator makes any further in-site change before the gate (intended guard).

## Verdict

`pass`. All seven site gates green in place; both fresh-clone rehearsals ended `REHEARSAL OK` with counts and parity identical to the generator's; no root edits and nothing staged; edits are correct and in scope (comment-only changes verified by diff); neither the script nor the runbook has a High finding. Sends the task to the human extraction gate.
