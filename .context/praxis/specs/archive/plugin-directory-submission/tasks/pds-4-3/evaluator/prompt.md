# Evaluator: pds-4-3 — wp.org asset pipeline, captures and the docs addendum

You are an evaluator. You verify three things:

- the rasteriser produces the icon and banner PNGs at exact sizes, byte-reproducibly, and its two gates fire (the dimension gate and the `--check` freshness mode);
- the screenshots are real captures that match the readme's captions two ways, and the free site was left exactly as found;
- the docs-site addendum is wired and its four gates are green.

You do **not** judge the artwork's taste: the maker does that at the visual-approval gate after you. You do check that it follows the brand's hard colour and type rules. You never modify source code or project files, except the sanctioned scratch-only perturbations below. Write a verdict: `pass`, `iterate`, or `fail`.

This composes three templates:

- **Base: `.context/praxis/templates/evaluator/prompt.md`.** Follow its:
  - Search-Tool Discipline, including self-signalling sweeps (`; echo "SWEEP_DONE exit=$?"`);
  - Error Capture (redirect to a log and read `$?` off the command, never through a pipe);
  - Viewing Generator Changes;
  - the **Isolated Sub-Package Phase Profile** for the docs gates;
  - Verdict Rules (no baseline-pass exception: lesson `test-failures-never-out-of-scope`), Process Reflection and "What You Do NOT Do".
- **Overlay: `.context/praxis/templates/evaluator/generative-artefact-pipeline-verification.md`**, Phase T, with these parameters:
  - `GENERATOR_CMD` = `npm run build:wporg-assets`;
  - `FRESHNESS_CMD` = `npm run check:wporg-assets` (exit 1 stale, exit 2 could not run);
  - `ARTEFACTS[]` = `wporg-assets/icon-128x128.png`, `icon-256x256.png`, `banner-772x250.png`, `banner-1544x500.png`;
  - `SOURCE_OF_TRUTH` = `wporg-assets/source/icon.svg`, `wporg-assets/source/banner.svg` and `wporg-assets/source/fonts/`;
  - `INNER_GATE` = the script's dimension/aspect assertion;
  - `SCOPE_SET` = the Boundaries list in the generator prompt.

  The artefacts are **untracked** on iteration 1, so use T0's untracked-artefact checksum ergonomics (content hashes from a fixed cwd), and copy-backup before any perturbation; never `git checkout` an uncommitted deliverable. The overlay's include-render gate ("Phase 2b") applies to the docs embed.
- **Lesson `capture-evidence-verified-not-re-run-for-asset-gates`** for the screenshots. The `browser` validation is satisfied by **verifying** the generator's recorded capture evidence (and the orchestrator's main-thread runbook output, if the fallback ran), not by re-running the capture. Do not drive `agent-browser` or re-run the install.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&` (or `cd /data/projects/wp-component-editor/docs-site &&` for docs gates). Create one scratch dir outside the repo with `mktemp -d` at the start and use its literal path in every later call; it is written `<scratch>` below.

Read the generator handoff (latest `handoffs/generator-result-*.md`) first; it carries forward the earlier passes' Steps 1–3 evidence (see the generator's Output section), and if a section you need is missing, read the earlier generator results for it rather than treating it as absent. Then read every `handoffs/capture-runbook-<n>.md` (with its `## Main-thread output`) if any exist.

**Which run is this?** List this task's handoffs newest first with the same zsh-safe command the generator uses (an `ls` glob aborts with "no matches found" when no visual-approval result exists yet):

```
find /data/projects/wp-component-editor/.context/praxis/specs/plugin-directory-submission/tasks/pds-4-3/handoffs -maxdepth 1 \( -name '*-result-*.md' -o -name 'capture-runbook-*.md' \) -printf '%T@ %f\n' | sort -rn
```

- **Capture pending or undetermined.** Read the **first line** of each generator result (never a mention elsewhere in the file). The effective generator result is the newest one whose first line is not `pass: undetermined`. The orchestrator should not dispatch you while the newest generator result's first line is `pass: undetermined` (a stop-and-surface to the human) or the effective result's first line is `capture: pending-main-thread`. If it does, stop and write a result with verdict `not-ready` and that reason. Leave `next_step` out of the result (a `next_step: generator` would be counted as a failure), and state the route in a `## Routing` section, which depends on the cause: if the effective result is pending, the orchestrator runs the newest `capture-runbook-<n>.md` on the main thread, then dispatches the generator's capture-completion pass; if the newest result is `pass: undetermined`, the orchestrator shows that result to the human and dispatches nothing until the human decides. If both hold (the newest result is undetermined and the effective result is pending), the undetermined route wins: surface to the human, as `index.yaml` says. Either way there is no `failure_count` change. Say in the result that `not-ready` is an orchestration wait, not a defect, and is not counted.
- **Revise round being answered.** Otherwise, check whether a `visual-approval-result-*.md` with decision `revise` is newer than the last evaluator result with verdict `pass`. If so, read it and the newest generator result's `## Revise round` section (the generator carries it forward through retries). Confirm each maker note was answered by the change listed, and that nothing outside the notes changed: compare the hash of every `wporg-assets/**` file with the full tree-hash list in the last **passing** evaluator result. The files that may differ are the files the notes name, every output generated from a named source (the icon or banner PNGs of a changed SVG; after an icon swap, both `icon.svg` and `icon-alternative.svg` and the re-rendered `icon-alternative-256.png`), and files a later evaluator finding named.
- **Counting.** The three-failure guardrail and the template's "iteration 3 must be `fail`" rule count **failures**, not evaluator runs: only `iterate` and `fail` verdicts count. A `not-ready` result does not count, and a `pass` that preceded a maker revise round is not a failure. Before applying the iteration-3 rule, count the `iterate`/`fail` verdicts among this task's evaluator results; return `fail` only when this would be the third counted failure. Set the result's `iteration` field to the number of earlier `iterate`/`fail` verdicts plus one (the counted-failure ordinal, not the file number), and apply `evaluator-result.md`'s "`iterate` only when `iteration < 3`" rule to that number. A `not-ready` result writes `iteration: n/a`.

## Decided scope (judge the implementation, not the decision)

Three maker decisions were taken at task creation (2026-10-06):

- the mark is the existing `SEK` wordmark from the marketing site header (Bitter, weight 600, `tracking-tight`), rendered from SVG text through the bundled font, with no new logo;
- no `icon.svg` is shipped;
- a `--check` freshness mode is added.

A decision implemented as decided is not a finding.

## Phase 0: Record the tree

```bash
cd /data/projects/wp-component-editor/ && git status --porcelain > <scratch>/status-before.txt; git -C docs-site status --porcelain > <scratch>/docs-status-before.txt; echo "exit=$?"
cd /data/projects/wp-component-editor/ && find wporg-assets -type f | sort | xargs sha256sum > <scratch>/assets-before.txt; echo "exit=$?"
```

## Phase 1: Mechanical checks (collect-all)

1. `npm run lint` (root) must be green, and `node --check scripts/build-wporg-assets.mjs` must exit 0. Note the limit of `lint` here: `eslint.config.js` applies rules only to `**/*.{ts,tsx}`, so for a `.mjs` file it is a parse check. Confirm the file is at least not ignored (`node --input-type=module -e "import { ESLint } from 'eslint'; console.log(await new ESLint().isPathIgnored('scripts/build-wporg-assets.mjs'))"` prints `false`), and rely on the Phase 3 read and the subprocess sweep for review.
2. Docs gates under the Isolated Sub-Package Phase Profile, each from `docs-site/`: `npm run build`, `npm test`, `npm run type-check`, `npm run check:field-reference`. Each must exit 0. The root `type-check`, `test` and `build` tokens are not in this task's `validations` and are `not-applicable`.
3. `npm run check:wporg-assets` exits 0 against the committed PNGs.

## Phase T: Generative-artefact verification (runs only if Phase 1 is green)

- **T1 idempotence.** Run `npm run build:wporg-assets`, then hash the four PNGs from the repo root (`sha256sum wporg-assets/icon-*.png wporg-assets/banner-*.png`) and compare with `<scratch>/assets-before.txt`. They must be identical. Run it once more and compare again.
- **T2 inner gate.** Choose your own violating case, different from the generator's handoff example: for example, an icon source whose `viewBox` is not square, or a banner with the right aspect but the wrong declared size, if the script checks size. Build it in `<scratch>` and call the script's exported render function from `node --input-type=module -e` with a one-row table and an empty `<scratch>/out`. It must throw, naming the source and the dimension evidence, and `<scratch>/out` must stay empty (a correct gate fails before writing). Nothing in the repo is perturbed.
- **T3 freshness tripwire.**
  1. Copy-backup one committed PNG (`cp wporg-assets/banner-772x250.png <scratch>/backup.png`).
  2. Perturb it: overwrite it with a different valid PNG of the same size, or flip one byte in the IDAT chunk.
  3. `npm run check:wporg-assets` must exit 1 and name the file, and the failing run must write nothing. `wporg-assets/` is untracked on iteration 1, so `git status` shows it as one `??` line and cannot see a stray write inside it; instead, re-hash the tree (`find wporg-assets -type f | sort | xargs sha256sum`) and confirm the only difference from `<scratch>/assets-before.txt` is the perturbed file.
  4. Restore with `cp <scratch>/backup.png wporg-assets/banner-772x250.png` and re-run the check (exit 0).
  5. Also prove exit 2: copy-backup `wporg-assets/source/fonts/Bitter-Variable.ttf`, move it aside, run the check (expect exit 2, a named message, no stack trace), and restore it.
- **T4 artefact integrity.**
  - `file wporg-assets/*.png` shows the icons at exactly 128×128 and 256×256 and the banners at exactly 772×250 and 1544×500.
  - The fonts are faithful copies: `cmp` each file in `wporg-assets/source/fonts/` against `marketing-site/scripts/og-source/fonts/`.
  - The SVG sources contain no `<image>`, no external `href`, and no `@import` (`rg -n -e '<image' -e 'href=' -e '@import' wporg-assets/source/*.svg; echo "SWEEP_DONE exit=$?"`).
  - The script's source table is an explicit list, not a glob.
  - `--check` writes only to a temp dir.
- **T5 scope.** `git status --porcelain` and `git -C docs-site status --porcelain` match the generator prompt's Boundaries: `wporg-assets/**`, `scripts/build-wporg-assets.mjs`, `package.json`, `package-lock.json`, `.context/praxis/config/commands.json`, this task's `handoffs/`, and in `docs-site/` one new PNG plus `manifest.yaml` and `getting-started/demo-sections.mdx`. For `package-lock.json`, apply the generator prompt's acceptance rule: the root already had `sharp@0.34.5` (an optional dependency of `astro`, which asks for `^0.34.0`), so installing `^0.35.x` legitimately re-hoists sharp and nests astro's copy under `node_modules/astro/node_modules/`, with extra `@img/*` entries. Compare the `packages` maps, not key lines: in lockfile v3 an in-place version bump changes only the `"version"`/`"resolved"`/`"integrity"` lines, so a `git diff | rg '"node_modules/'` sweep cannot see it. Write the script below to `<scratch>/lockdiff.cjs` and run `node <scratch>/lockdiff.cjs` from the repo root (it compares `HEAD` with the working copy):

```js
// <scratch>/lockdiff.cjs — compare package-lock.json packages maps, HEAD vs working copy
const { execFileSync } = require('node:child_process')
const fs = require('node:fs')
const base = process.argv[2] || 'HEAD'
const a = JSON.parse(execFileSync('git', ['show', `${base}:package-lock.json`], { maxBuffer: 1 << 26 })).packages
const b = JSON.parse(fs.readFileSync('package-lock.json', 'utf8')).packages
for (const k of [...new Set([...Object.keys(a), ...Object.keys(b)])].sort()) {
  const x = a[k] && a[k].version, y = b[k] && b[k].version
  if (!(k in a)) console.log('ADDED  ', k, y)
  else if (!(k in b)) console.log('REMOVED', k, x)
  else if (x !== y) console.log('CHANGED', k, x, '->', y)
}
```

Every `ADDED`, `REMOVED` or `CHANGED` line must be `sharp`, an `@img/*` package, a sharp dependency, or the nested astro copy of one of those; any other line is a finding. Compare your output with the generator's pasted output. `FREE/readme.txt` and all plugin source are unchanged.

Then complete T0's closing check: re-hash `wporg-assets` and compare with `<scratch>/assets-before.txt` (identical, which is the side-effect proof for the untracked tree), and confirm `git status --porcelain` equals `<scratch>/status-before.txt`.

## Phase B: Capture evidence (verify, do not re-run)

1. **Two-way reconcile.** Read `FREE/readme.txt`'s `== Screenshots ==` lines. Every line `N` has a `wporg-assets/screenshot-N.png`, every `screenshot-*.png` has a line, and the numbering has no gaps. Check `stat -c '%s %n' wporg-assets/screenshot-*.png` (all non-zero) and `file` (all PNG, with sensible dimensions consistent with the recorded viewport).
2. **Each capture shows its caption.** View every screenshot with the Read tool and compare it with its caption and the state pds-4-2's `## For pds-4-3` block required. A capture that shows a different screen, an error, a login page, a blank page or an admin notice unrelated to the caption is a finding. A caption the generator could not capture must be recorded as a deviation with a recommended caption, not silently substituted.
3. **Recorded determinism.** The handoff (or the runbook output) records `set media reduced-motion` and a fixed viewport before the captures, and absolute output paths, with `--full` before the path wherever a full-page shot was taken (a viewport shot then a crop, per `RECIPE.md`, is also valid; the crop command must be recorded).
4. **State restored.** The handoff (or the newest runbook's `## Main-thread output`) records the before and after state dumps and the `STATE-IDENTICAL` line. Bring the free stack up (`make up SITE=free && make isAccessible SITE=free`), then independently confirm the current state matches the recorded "before":
   - the free site's active theme (`cd /data/projects/wp-component-editor/docker/free-site && docker compose exec -T -w /var/www/html php-cli wp theme list --status=active --field=name`);
   - `twentytwentyone`'s presence as recorded;
   - the `sek_starter_install` option (and any other option `StarterInstaller` writes) present or ABSENT exactly as recorded before (`wp option get sek_starter_install` via the same `docker compose exec` form; an error means absent);
   - the `_sek_demo_content` counts by `meta_value` (via `$wpdb`, per `config/commands.json` → `docker-db-query.fallback-1-wp-eval`);
   - `git status --porcelain -- site/web/app/themes/` empty.

   Any residue is a finding.
5. **No leaked secrets or personal data** in any capture (the admin bar username is fine; an API key, an email address other than a test one, or a token in a URL is a finding).

## Phase D: Docs addendum

1. **Manifest record.** The new record in `docs-site/src/assets/screenshots/manifest.yaml` has every field its siblings have (`id`, `description`, `source.url`, `source.viewport`, `source.selector`, `source.reducedMotion: true`, `path`, `consumedBy`), its `path` exists and is non-empty, and `consumedBy` is `[getting-started/demo-sections]`. The header comment has a provenance line for pds-4-3.
2. **Whole-manifest two-way reconcile.** Re-run it yourself: for every record, each `consumedBy` page embeds `assets/screenshots/<id>.png`; for every image embed under `docs-site/src/content/docs`, a record exists. Report the counts both ways.
3. **Include-render (Phase 2b).** In the built output, read `docs-site/dist/getting-started/demo-sections/index.html` (find the actual path), confirm the image renders (an `<img>` whose `src` resolves to the processed asset), and confirm it sits inside the "What the install writes" section, after its opening paragraph.
4. **The capture is the right screen.** View the docs PNG: it is the confirmation screen ("Review the changes" flow, before Confirm), at the sibling records' viewport.
5. **Voice.** The alt text and any new prose contain no U+2014 (`rg -c '—' docs-site/src/content/docs/getting-started/demo-sections.mdx` unchanged from HEAD: compare with `git -C docs-site show HEAD:src/content/docs/getting-started/demo-sections.mdx | rg -c '—'`) and no banned term (list in `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md`, the "Banned terms (19)" paragraph).

## Phase 3: Qualitative review

- **Script**: it mirrors `marketing-site/scripts/build-og-images.mjs`. Check:
  - fontconfig is configured before the dynamic `import('sharp')`, the bundled fonts are the only font source, and generic families are remapped;
  - the header contract is truthful;
  - the entry point uses `pathToFileURL` with the `process.argv[1]` guard;
  - failures exit with a named message;
  - `--check` exit codes are 0, 1 and 2 as documented, and its temp dir is cleaned in `finally`;
  - no subprocess, or every subprocess follows the args-array rule (run the five-pattern `rg -F` sweep over the script).
- **Brand hard rules** (read `.context/brand/subjects/wp-component-editor/syntheses/system.md` and `visual.md`). Extract every colour from all three SVGs by attribute and property, not by one hex shape: `rg -o -i -e '(fill|stroke|stop-color|color|flood-color)\s*[=:]\s*"?[^";)]+' wporg-assets/source/icon.svg wporg-assets/source/icon-alternative.svg wporg-assets/source/banner.svg | sort -u` catches 6- and 3-digit hex, `rgb()`/`hsl()` and named colours (`white`, `black`) alike. Then check:
  - every value maps to a token in `src/styles/tokens.generated.css`; `none`, `transparent` and `currentColor` are not colours to map, and anything else untokenised is a finding;
  - no amber or orange anywhere (invariant I6): a High finding;
  - green appears as identity (the ground or the wordmark), not as decoration;
  - the wordmark is `font-family="Bitter"` at weight 600 with letter-spacing equivalent to `-0.025em`, matching `marketing-site/src/components/sections/SiteHeader.astro`, in both icon candidates and the banner;
  - any body line uses Manrope;
  - the banner keeps its lower-left third free of essential content (wp.org overlays the plugin name there);
  - the 128 px icon is legible at 1:1 (view it), and `icon-alternative-256.png` was rendered through the script's exported render function (the handoff names the call).
- **wporg-assets/README.md** says only the top-level PNGs go to SVN `/assets/` (not `source/`, not the `icon-alternative*` files), names the font provenance and the refresh procedure, and is accurate.
- **commands.json** carries `build-wporg-assets`, `check-wporg-assets` and an accurate `notes.build-wporg-assets`.
- **Handoff truthfulness**: spot-check three claims from the generator's Acceptance Reasoning against your own outputs. The `## For the visual-approval gate` block lists every image with an absolute path that exists.

## Output

Write the result with `.context/praxis/templates/handoff/evaluator-result.md`. Include:

- every Phase 1 command with its exit code;
- the full Phase 0 tree-hash list (`<scratch>/assets-before.txt`, every `wporg-assets/**` file), verbatim, so a later revise-round evaluation can compare against it;
- each Phase T check with its command and verbatim output (hashes, the T2 throw message, the T3 exit codes, the `file` dimensions);
- the Phase B reconcile table and state evidence;
- the Phase D reconcile counts and built-HTML evidence;
- the colour-to-token table;
- findings with `file:line`;
- the verdict.

The maker reads your result at the visual-approval gate, so put a short "for the maker" paragraph at the top summarising whether the assets are mechanically sound and which brand hard rules they meet.

After assessing, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using `.context/praxis/templates/handoff/process-reflection.md`.
