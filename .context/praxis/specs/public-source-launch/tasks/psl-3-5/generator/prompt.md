# Generator: psl-3-5 — Version 1.0.1 (free header, constant, readme, changelog, docs changelog), Pro minimum to 1.0.1, Tested up to checked against WordPress 7.2, .pot regenerated

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are a generator moving the free plugin to version 1.0.1 and Pro's minimum free version to 1.0.1, so psl-3-6 can release it. Follow `.context/praxis/templates/generator/general.md`: § How to Work (including the Docker preflight before `make test`), § Boundaries (the release-gate exception: a version change can break a running dev site, so you run the gates yourself, sequentially, and record them in a `## Gates` section) and § Output Format. The evaluator re-runs everything. The surfaces and the edit order are the release runbook's own: **`operations/release-free.md` Block B** (`:61-118`) lists every surface and its check, and **Block C** (`:120-136`) regenerates the translation templates. Use those blocks as your procedure and their fences as your proof; do not invent a parallel list.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Spec path: `.context/praxis/specs/public-source-launch`. Shorthands: `FREE` = `site/web/app/plugins/section-editor-kit`, `PRO` = `site/web/app/plugins/section-editor-kit-pro`, `DOCS` = `docs-site` (a nested repo).

## Why this task exists

Spec D7: "The rename ships as free 1.0.1." D2: Pro "is renamed and kept green on its suites, its `REQUIRES_SEK_VERSION` moves to 1.0.1, and it is not released". The constant is named `SEKEDITORP_REQUIRES_SEKEDITOR_VERSION` since psl-2-3 (`PRO/section-editor-kit-pro.php:94`); the spec and plan use the older name. Pro's own `Version:`, `SEKEDITORP_VERSION` and `Stable tag` stay `1.0.0` (Block B item 4: they belong to `release-pro.md`, and Pro is not released).

## Predecessor output: read live before you plan

Glob each predecessor's newest `handoffs/generator-result-*.md` under `.context/praxis/specs/public-source-launch/tasks/<id>/` and its progress session (lesson `handoff-runtime-read`). Quote each one's Deviations section in your handoff and say how it changes your work.

- **psl-3-1 to psl-3-4**: the two channel builds, the two new gate rules, the updater (`FREE/includes/Updater/GitHubUpdater.php`, `SEKEDITOR_PLUGIN_FILE`), `update.json` generation inside `release:free` (it cross-checks the main-file `Version:` against the readme's `Stable tag` and newest changelog heading, so all three must move together), and psl-3-4's edits to `operations/release-free.md` (read the chapter as it is now, not as quoted here).
- **psl-3-4a**: the Yoast bridge fix and its one-sentence changelog line, carried in a `[psl-3-4a → psl-3-5]` coordination note: `rg -n '^COORDINATION-NOTE \(open\): \[[^]]*→ psl-3-5' .context/praxis/specs/public-source-launch/progress/`.

Read the current state of every file before changing it; locate by identifier.

## Read first (runtime-read list)

- `operations/release-free.md` Blocks A to C in full (the surfaces list, the edit order in item 3, the check fence, `make test`, Block C's `make make-pot` / `make check-pot` and its expected diff).
- The surfaces as they stand at task creation (re-read live): `FREE/section-editor-kit.php` (`Version: 1.0.0` at `:6`, `define('SEKEDITOR_VERSION', '1.0.0')` at `:25`); `FREE/readme.txt` (`Stable tag: 1.0.0` at `:7`, `Tested up to: 7.1` at `:5`, `== Changelog ==` with one entry `= 1.0.0 =` "The first public release." at `:119`); `FREE/tests/DocsLinksTest.php` (`test_sekeditor_version_is_1_0_0`, asserting at `:126`); `PRO/section-editor-kit-pro.php` (`SEK requires at least: 1.0.0` `:17`, `SEK tested up to: 1.0.0` `:18`, `SEKEDITORP_REQUIRES_SEKEDITOR_VERSION` `:94`); `PRO/tests/VersionGateTest.php` (`:24` asserts `SEKEDITOR_VERSION`, `:29` the minimum; its docblock at `:7` names the 1.0.0 release); `DOCS/src/content/docs/changelog.mdx` (one `## 1.0.0 (current)` entry; its intro says the page "has one entry" until the first post-1.0.0 update).
- `.context/praxis/lessons/wp-cross-plugin-hook-contract.md`, the edit-order facet (the fifth piece): Pro's priority-20 guard calls `deactivate_plugins()` and persists it in the dev database on the first request that sees free below Pro's minimum.
- `.context/praxis/config/commands.json` → `docker-db-query` (`which-database`, `backup-before-write`), for any database read.

## What to do

### 1. Before any edit: the state read

On the premium site: `docker compose -f docker/premium-site/docker-compose.yml exec -T php-cli wp plugin list --fields=name,status,version --path=/var/www/html/web/wp` (or the `commands.json` form). Record both plugins `active 1.0.0`. This is the last dev-site request until step 3.

### 2. The edits, in the safe order, with no dev-site request in between

Raising both, so the free version moves first (Block B item 3; lesson `wp-cross-plugin-hook-contract`): every saved state must satisfy `SEKEDITOR_VERSION >= SEKEDITORP_REQUIRES_SEKEDITOR_VERSION`. Make no browser load, `curl`, `make isAccessible` or WP-CLI call that boots WordPress between the first and the last edit.

1. Free: `Version:` and `SEKEDITOR_VERSION` to `1.0.1`; `readme.txt` `Stable tag:` to `1.0.1` and a new `= 1.0.1 =` entry at the top of `== Changelog ==`; `DocsLinksTest.php` assertion value and method name (`test_sekeditor_version_is_1_0_1`).
2. Pro: `SEK requires at least:` and `SEK tested up to:` to `1.0.1`, `SEKEDITORP_REQUIRES_SEKEDITOR_VERSION` to `1.0.1`; `VersionGateTest.php` both assertions (and its docblock sentence, if it states the version as current).

**The changelog entry** (`readme.txt`, and the same facts in the docs page). Short, user-facing, true in both channels (the readme ships in the `github` and the `wporg` build alike, so describe the updater as "copies installed from the GitHub release", never as something every copy has). It covers: the rename of the plugin's PHP functions, hooks, constants, options, meta keys, REST routes and handles from `sek` to `sekeditor` (themes that call `sek()` or `sek_render_sections()` must call `sekeditor()` and `sekeditor_render_sections()`; there is no compatibility layer, spec D7); copies installed from the GitHub release now find later updates through WordPress (from 1.0.1 on; a 1.0.0 copy is updated once by hand); and the Yoast fix, in psl-3-4a's sentence. Decide whether an `== Upgrade Notice ==` section is warranted for the rename (Block B item 1 says add one only when the release needs it); record the decision and the reason. Keep the readme's voice.

### 3. After the edits: the state read and one real request

`wp plugin list` on the premium site again: both `active`, free `1.0.1`. Then one real request, the front page, `curl -sk -o /dev/null -w '%{http_code}\n' https://sek.dev.tom-hopkins.com/` (the host is `commands.json` → `wordpress.premium.domain`; `-k` because the dev certificate may be expired), and the list once more. Pro still active is the proof the order held; PHPUnit cannot see this failure (its bootstrap loads the plugins itself).

### 4. `Tested up to`

WordPress 7.2 is scheduled for 2026-12-08 (spec What We Know). Read the current release at run time: `curl -sS https://api.wordpress.org/core/version-check/1.7/` written to a file, then `jq -r '.offers[0].current'` on it; record the date you read it and the value.

- **The latest is still 7.1.x:** keep `Tested up to: 7.1`, and write a `For psl-6-4 (follow-up.md):` line saying the successor spec's submission check re-reads it (spec Acceptance Criteria: `follow-up.md` records the hand-offs, including "the `Tested up to` check at submission"; psl-6-4 writes `follow-up.md`).
- **The latest is 7.2 or later:** both suites must pass against it before the line moves. In a scratch check, not committed: bump `roots/wordpress` in `site/composer.json` (`:41`, pinned `7.1.2`) inside the container, install, run `make test`, having first copied `site/composer.json` and `site/composer.lock` to your scratch dir before the bump; then restore in three steps: copy the two files back from the scratch dir (a plain file copy, no git write) and confirm `git diff --quiet -- site/composer.json site/composer.lock` exits 0; reinstall core from the restored lock inside the container (the core files live in the gitignored `site/web/wp`, `wordpress-install-dir`, so restoring the two files alone leaves 7.2 installed for both dev sites and for `scripts/plugin-check.sh`'s pinned-version read); and prove `sed -n 19p site/web/wp/wp-includes/version.php` reads `$wp_version = '7.1.2';`. UNPROBED: the reinstall command; run `composer install` in the free php-cli container (`docker compose -f docker/free-site/docker-compose.yml exec -T -w /var/www/html php-cli composer install --no-interaction`) and confirm by the `version.php` read, not by the command's exit alone. If the maker has approved a committed dev-stack bump, follow that instead. Only on green set `Tested up to: 7.2`. A red suite is a stop with `decision: needed`, after the restore.

`bash scripts/plugin-check.sh` also records the pinned and the latest WordPress versions in `build/pcp-report.json` and prints a loud line when the latest major.minor is newer than `Tested up to`; read it.

### 5. The docs-site changelog (a nested repo)

Edit `DOCS/src/content/docs/changelog.mdx` per Block B item 5: a `## 1.0.1 (current)` entry above `1.0.0`, the `(current)` marker moved off `1.0.0`, and the intro sentence that says the page has one entry rewritten (this is the first release after 1.0.0). Run `cd docs-site && npm run build` and `cd docs-site && npm test` to prove it builds. The docs site is deployed later (psl-5-3); the docs-site commit is the orchestrator's (`git -C docs-site …`). The docs pages that describe the renamed API are psl-5-1's, not yours.

### 6. Translation templates (Block C)

`make make-pot`, then `make check-pot` (both `… is up to date.` lines), and `git diff --stat -- FREE/languages PRO/languages`: for a version-only header change, one `Project-Id-Version` line in the free `.pot`; any other change is explained in the handoff (psl-3-3's updater adds no translatable string; if a predecessor added one, the regenerated `.pot` carries it, which is correct, lesson `schema-generation-invariant`: regenerate, never hand-edit).

## Gates you run yourself (sequential)

1. The Block B check fence, written to a scratch file with `<VERSION>` replaced by `1.0.1`, run with `bash <file>`: exit 0, and its printed lines (`Version header: 1.0.1`, `SEKEDITOR_VERSION: 1.0.1`, `Stable tag: 1.0.1`, `newest changelog entry: 1.0.1`, `SEKEDITORP_REQUIRES_SEKEDITOR_VERSION: 1.0.1`, and the readme's three requirement lines) quoted.
2. Docker preflight, then `make test` (both suites; no premium skip line).
3. `make check-pot`.
4. `npm run release:free`: every step exits 0; `build/github/update.json`'s `version` is `1.0.1` and its `package` ends `/releases/download/1.0.1/section-editor-kit.zip`. Record the two ZIP sha256s and the `update.json` sha256.
5. `bash scripts/plugin-check.sh`: exit 0; the A3 watch points unchanged (A and A_repo no first-party prefix item; V and V_repo only the accepted "sekeditor/theme" WARNING); the WordPress version lines quoted.
6. **The version sweep**: `rg -n '1\.0\.0' site/web/app/plugins/section-editor-kit site/web/app/plugins/section-editor-kit-pro -g '!vendor/**' -g '!dist/**'` (plan validation). Disposition every hit in a table `path:line | text | disposition`: moved to 1.0.1; stays (Pro's own version, `release-pro.md`'s; a historical changelog entry; a test fixture URL such as `ScriptModuleTagTest.php`'s `?ver=1.0.0`, which is arbitrary sample data; a code comment's example; a third-party lock range); or a defect you then fix.
7. `git status --porcelain` and `git -C docs-site status --porcelain`: only the surfaces above, the regenerated `.pot`(s), and this task's `handoffs/`.

## Boundaries

- Files you may change: the free main file, `readme.txt`, `DocsLinksTest.php`; Pro's main file (the two headers and the minimum constant only) and `VersionGateTest.php`; the two `.pot` files (regenerated only); `docs-site/src/content/docs/changelog.mdx`; this task's `handoffs/`. Not `operations/` (Block B is followed, not rewritten; a fault you find in it goes in a `For psl-3-6:` line so the run records it as a chapter correction), not the scripts, not `site/composer.json` beyond the uncommitted scratch check.
- Do NOT run `git commit`, `git add`, `git stash`, `git rebase` or `git merge`, in the monorepo or in docs-site. The orchestrator owns all git operations. No sub-agents. Never run two of `package:free`, `check:package`, `release:free` or `plugin-check.sh` at once.

## Lessons to apply

The task's `lessons` array is `[wp-cross-plugin-hook-contract, schema-generation-invariant, premium-suite-default-test]`. Read each detail file. In this task: free first, then Pro's minimum, no dev-site request in between, `wp plugin list` before and after plus one real request; the `.pot` files regenerated by `make make-pot`, never edited; `make test` runs both suites and the premium totals are recorded (a single free count is not evidence).

## Output

Write `handoffs/generator-result-<n>.md` per `.context/praxis/templates/handoff/generator-result.md`. Open it with bare header lines:

version: 1.0.1
pro_minimum: 1.0.1
plugin_list_before: <free …; pro …>
plugin_list_after: <free …; pro …>
real_request: <status>
tested_up_to: <7.1 | 7.2>; latest_wp_read: <version> on <YYYY-MM-DD>
github_zip_sha256: <hex>
wporg_zip_sha256: <hex>
update_json_sha256: <hex>

Then: predecessor Deviations quoted with their effect; every edit (file, before, after); the changelog entry and the Upgrade Notice decision; the docs-site change and its build and test output; the `.pot` diff stat; the version-sweep table; the `## Gates` section; `For psl-3-6:` and `For psl-6-4 (follow-up.md):` lines; a Deviations section per `handoff/generator-result.md` § Deviations (each entry with `pre_approved` and `budget_counted`); Lessons applied, each lesson id verbatim with the concrete step that applied it.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
