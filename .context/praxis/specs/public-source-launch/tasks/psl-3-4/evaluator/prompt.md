# Evaluator: psl-3-4 — update.json generation chained into release:free (shared fixture with the updater's PHPUnit) and the release-free runbook update for channels and update.json

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the evaluator for three changes: a Node script that writes `build/github/update.json` inside `release:free`; the `github` channel's new required updater path; and edits to the release runbook and three other `operations/` chapters for two channels and two release assets. You run the mechanical checks, re-run the release, re-prove determinism and two-validator parity, check the generated file against the PHP updater itself, and review the chapters against the block contract, in one integrated assessment. You never modify source or project files. Write a verdict: `pass`, `iterate` or `fail`. This adapts `.context/praxis/templates/evaluator/prompt.md` (selected because the validations hold `type-check` and `lint`): its Working Directory, Error Capture, Docker Preflight, PHPUnit `--testdox` verification, Build Invariants, Baseline-Failure Triage (diagnostic only), Subprocess-Injection Audit and verdict rules apply as written; its browser phase does not apply. For the chapter edits, apply the runbook-chapter checks of `.context/praxis/templates/evaluator/prompt-markdown-only.md` Phase Rb (Runbook-Chapter Checks: heading-named extraction, `bash -n`, opening-line, cross-block-state and `curl -g` checks, command truth both ways, the irreversible-verb sweep, never executing a whole extracted block) to the edited blocks only.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Task folder: `.context/praxis/specs/public-source-launch/tasks/psl-3-4/`. Shorthand: `FREE` = `site/web/app/plugins/section-editor-kit`.

Read first: the newest `handoffs/generator-result-<n>.md`; the task's `validations` (`[type-check, lint, test, php-test, release-free]`); `scripts/build-update-json.mjs` and its test; `git diff` of `scripts/package-free.mjs`, `package.json`, `.context/praxis/config/commands.json` and the four chapters; psl-3-3's `GitHubUpdater.php` validator and `FREE/tests/fixtures/update-json/cases.json`; `operations/README.md` (the block contract).

Never run two of `package:free`, `check:package`, `release:free` or `plugin-check.sh` at once. One scratch dir from `mktemp -d`, printed, its literal path reused.

## Phase 1: Mechanical checks (collect-all, sequential)

1. `npm run type-check`, `npm run lint`, `npm run test -- --run` (totals; `scripts/build-update-json.test.ts` ran).
2. Docker preflight (`make up SITE=free && make up SITE=premium`), `make test` (both suites), then `--testdox` on `tests/Updater/GitHubUpdaterTest.php` alone: every fixture case ran by name.
3. `npm run release:free`: every step exits 0; `build/github/update.json` exists. Record the two ZIP sha256s (equal to psl-3-3's recorded values unless an input changed since; explain any difference) and the `update.json` sha256.

## Phase 2: The generated file

- **Content.** `jq .` the file: every Data Models field present, in the documented order; `version` equals the main file's `Version:` and the readme's `Stable tag` and newest changelog heading; `package` is `https://github.com/worldofth/section-editor-kit/releases/download/<version>/section-editor-kit.zip` (no `v`); `sha256` equals `sha256sum build/github/section-editor-kit.zip`; `requires_php`, `requires`, `tested` equal the header and readme values; `sections` are HTML converted from the readme.
- **Determinism.** `npm run build:update-json` twice more; three equal sha256s. `last_updated` equals the committer date of `git log -1 --format=%cI -- site/web/app/plugins/section-editor-kit` in the documented format, and `rg -n 'Date\.now|new Date\(\)' scripts/build-update-json.mjs; echo "SWEEP_DONE exit=$?"` finds no wall-clock read on the output path (read each hit).
- **Core parses `last_updated`.** Confirm in `site/web/wp/wp-admin/includes/plugin-install.php` how `install_plugin_information()` reads `last_updated`, and run that parse on the value in the container (`wp eval 'var_dump(strtotime("<value>"));'` through `docker compose -f docker/free-site/docker-compose.yml exec -T php-cli … --path=/var/www/html/web/wp`, or the `commands.json` → `wp-eval-bootstrap-globals` form): not `false`.
- **The PHP updater accepts it.** Copy `build/github/update.json` into the free php-cli container and run psl-3-3's validator on it through a `wp eval-file` script (the generator's gate 5; re-run it yourself, then remove both temporary files from the container): valid.
- **Two-validator parity.** For every case in `cases.json`, the JS port's reason code equals the fixture's `expect`, and so does the PHP validator's (the two test runs prove it; confirm both ran every case). Then one extra case of your own, built at run time in scratch (a `package` on `github.com` with path `/worldofth/section-editor-kit/releases/download/` but a different file name, or a version with build metadata): run both validators on it directly and compare; a disagreement is a High finding.
- **Fail-closed refusals**, each against a scratch copy, never the real `build/`: the `wporg` tree passed as input (no `Update URI` line); a readme whose `Stable tag` differs from the header; a missing ZIP. Each exits 1 with an `[update-json] FAILED:` line. If the CLI takes no input path, drive the exported core with `node -e` against scratch trees instead and say so.
- **Subprocess sweep.** `rg -n -F -e 'exec(' -e 'execSync(' -e 'execFileSync(' -e 'shell: true' -e 'shell:true' scripts/build-update-json.mjs; echo "SWEEP_DONE exit=$?"`: hits only in the header comment.

## Phase 3: The required updater path

`node -e 'import("./scripts/package-free.mjs").then(m=>console.log(JSON.stringify(m.channelRules("github").requiredPaths)))'` lists `includes/Updater/GitHubUpdater.php`; the `wporg` list is unchanged. Re-run the live control on your own scratch copy: the `github` tree without the updater file fails `check:package --channel=github` with exit 1, and `updater` is among the failing rules. The real `github` build passes (Phase 1).

## Phase 4: The chapters

- **Coverage.** `rg -n -e 'build/section-editor-kit($|[^-])' operations/`: the anchored pattern matches the free legacy path and never Pro's paths or a channel path, so every hit is a free reader still on the legacy path, and the only acceptable ones are lines the generator dispositioned as historical record (`release-wporg-svn.md:549`, a dated measurement). Then `rg -n -e 'build/(github|wporg)/section-editor-kit' operations/` shows the channel paths in every edited block. Compare the edited chapters with psl-3-1's consumer table rows routed to psl-3-4: every row is handled. `rg -n -F 'specs/go-live/' operations/release-free.md` prints nothing (the archive moved); the same stale path in other chapters (`launch.md`, `release-pro.md`, `accounts.md`) is outside this task's scope and must appear in the generator's `For psl-3-review:` line, not as edits.
- **Block contract on every edited fence** (Phase Rb): starts with `set -euo pipefail` and an absolute `cd`; no variable from another block; hard stops as `if …; then echo …; exit 1; fi`; literal placeholders, each listed in the chapter's placeholder table with its source; no pipeline ending in an early-exit reader on a writer whose output can grow (`rg -n '\|\s*(head|rg -q|grep -q)' operations/release-free.md` and judge each hit; lesson `pipefail-early-exit-reader`).
- **Block F** extracts each channel's sha256 unambiguously (read the fence: the old "first `sha256` line" logic would now pick the wrong one if the order changed), records both ZIPs and `update.json`, and its `inputs` list includes `scripts/build-update-json.mjs`.
- **Block G** judges `build/wporg/section-editor-kit`.
- **Block I** reads `build/github/` everywhere, including its sha check and its `diff -rq` against the unzipped ZIP.
- **Block N** attaches exactly two assets by exact name and checks both digests before Publish.
- **Block P** checks `releases/latest/download/update.json` (status chain, first hop and final status), its sha256, its `version`, its `package` URL's chain and served sha256, and its `sha256` field, writing each body to a file before reading it.
- **Syntax and a local stand-in, never a whole block.** Extract each edited fence by its block heading and run `bash -n` on it (Phase Rb). Do not execute a whole extracted block: Phase 1 already ran `release:free`, which is Block F's build, and Block P's targets do not exist until psl-3-6 publishes. Instead, run Block P's `update.json` checks (parse, `version`, `sha256` field against the ZIP) against `build/github/update.json` as a local stand-in, written to a scratch file with the placeholders replaced, and say that the live URL checks are proven only at psl-3-6.
- **Frontmatter.** Every chapter whose blocks changed lists those letters in `unrun_blocks`, and `status:` is unchanged; the Chapters table in `operations/README.md` copies each edited chapter's status and unrun blocks exactly.
- **Other chapters.** `release-pro.md` names one free build and says why; `release-wporg-svn.md` uses the `wporg` build and the `wporg` placeholder throughout; `README.md:27` names `build/github/`.

## Phase 5: Qualitative review

- The script reads the finished artifact and builds nothing; its fields come from the artifact (header, readme, ZIP), never from the source tree, except `last_updated`, whose source is documented.
- The JS validator is a faithful port: the same rules, the same reason codes, the same anchors (exact host equality, path prefix, anchored semver).
- `commands.json` has the new token and notes, true against the script; `notes.release-free` names the five steps.
- The chapter prose stays in the chapter's voice, says only what the two channels and the new asset change, and introduces no claim about GitHub behaviour that a block does not check.

## Output

Write `handoffs/evaluator-result-<n>.md` per `.context/praxis/templates/handoff/evaluator-result.md`. Open it with bare header lines:

verdict: <pass|iterate|fail>
github_zip_sha256: <hex>
wporg_zip_sha256: <hex>
update_json_sha256: <hex>; deterministic: <yes|no>
php_validator_on_output: <valid | reason>
parity: <all cases agree | disagreements: …>
required_path_control: <exit; failing rules>

Then one entry per check (command, exit, verbatim output on failure), the generated file, the parity results, the chapter checks block by block, the qualitative findings and the verdict. Write a process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.

Do NOT run `git commit`, `git add`, `git stash`, `git rebase` or `git merge`, and do not edit any file outside this task's `handoffs/` and your scratch dir.
