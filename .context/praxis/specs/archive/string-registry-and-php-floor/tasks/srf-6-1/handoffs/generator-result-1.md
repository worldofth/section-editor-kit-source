# Generator Result — srf-6-1

## What was implemented

Added the final drift-guard for the string-registry reshape: a `check-pot` Makefile target that regenerates both plugins' `.pot` files into a throwaway temp directory and byte-diffs them against the committed `languages/*.pot` baselines, failing loudly (and naming the stale file + remediation command) on any drift. Wired it into `.context/praxis/config/commands.json` and added an optional `check:pot` npm delegation. Also certified — with no code change — that the `Makefile` `test` target already runs both the free and premium PHPUnit suites unconditionally by default.

The load-bearing design decision is how `check-pot` shares its generation invocation with `make-pot` (schema-generation-invariant lesson). Rather than duplicating the `wp i18n make-pot ... && sed -i ...` recipe inside a second Makefile target (the exact anti-pattern the lesson warns against), I extracted the shared logic into a new script, **`site/web/app/plugins/section-editor-kit/bin/generate-pot.sh`**, which both `make-pot` and `check-pot` invoke identically:

```
bin/generate-pot.sh <plugin-dir> <domain> <out-file>
```

The script runs `wp i18n make-pot . <out-file> --domain=<domain> --ignore-domain --exclude=dist --skip-audit` (cd'd into `<plugin-dir>`) followed by the identical `sed` rewrite of the `POT-Creation-Date` header to `1970-01-01T00:00:00+00:00`. `make-pot` calls it with the committed `languages/*.pot` path as `<out-file>`; `check-pot` calls it with a `mktemp -d` temp path. This is a **true single source of the invocation** — a future flag change only needs to happen in one place, and both targets pick it up automatically. I placed the script in the free plugin's existing `bin/` directory (which already holds `bin/install-wp-tests.sh`, a precedent for container-visible dev-tooling scripts) rather than at the repo root's `scripts/` directory, because only `site/` is bind-mounted into the php-cli container (`../../site:/var/www/html` in `docker/premium-site/docker-compose.yml`) — a repo-root `scripts/generate-pot.sh` would not be visible inside the container where `wp i18n make-pot` must run. This also sidesteps fragile Make `define`/`$$`-escaping gymnastics for sharing a shell function across two Make recipe bodies embedded in `docker compose exec bash -c '...'` strings.

`check-pot` diffs both plugins independently (tracking staleness in a `STALE` shell variable) so a single run reports the status of both `.pot` files rather than short-circuiting on the first failure, then exits with `STALE` (0 or 1) at the end. It mirrors `make-pot`'s existing guard for the pro plugin's presence (`if [ -f .../section-editor-kit-pro/composer.json ]`), printing a skip message rather than failing when the pro plugin isn't mounted (i.e., under `SITE=free`). Cleanup of the `mktemp -d` temp directory is via `trap "rm -rf ..." EXIT`, mirroring `check-schema-freshness.js`'s `finally` block.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/bin/generate-pot.sh` — **New.** Shared `.pot` generation + `POT-Creation-Date` normalisation script, parameterised by `<plugin-dir> <domain> <out-file>`. Single source of the extraction invocation for both `make-pot` and `check-pot`. Marked executable (`chmod +x`).
- `/data/projects/wp-component-editor/Makefile` — Rewrote the `make-pot` target's recipe to call `bash bin/generate-pot.sh ...` instead of inlining `wp i18n make-pot` + `sed` twice; added a `check-pot` target directly after it (regenerate-to-temp → diff → report-stale-with-remediation → exit non-zero → `trap`-cleanup). Neither target's help-comment style nor the `SITE`/`COMPOSE_DIR` parameterisation changed.
- `/data/projects/wp-component-editor/.context/praxis/config/commands.json` — Added `"check-pot": "make check-pot"` to the `validation` block, alongside `check-schema`/`check-tokens`/`check-design-contract`. Verified the file still parses as valid JSON (`python3 -c "import json; json.load(...)"`).
- `/data/projects/wp-component-editor/package.json` — Added the optional `"check:pot": "make check-pot"` script, a pure delegation placed alongside the `check:schema`/`check:tokens`/`check:design-contract` family. I judged this worth adding (not noise): it costs one line, keeps `check-pot` discoverable via `npm run` the same way its siblings are, and is a straight delegation with no reimplementation risk. Verified `npm run check:pot` runs and passes.

## Sweep Table

Not applicable — `fix-all-errors` was not prescribed and this task did not bundle multiple independent findings with a shared root cause. (One design decision — script location — is documented above rather than as a sweep table, since it was a single up-front choice, not a multi-candidate sweep.)

## Deviations

None from the prescribed approach. One implementation detail not fully specified by the prompt: the prompt left the exact factoring mechanism open ("a shared shell function / parameterised recipe / `$(OUT_DIR)`-style indirection... If a clean factor-out is impractical in Make syntax, at minimum reference the make-pot recipe... with an inline comment"). I chose a **shared script file** (`bin/generate-pot.sh`) over a Make `define`/`endef` macro embedded via `$(VAR)` expansion into both recipe bodies. Rationale: the `define` approach requires careful `$$`-escaping of the function's positional parameters (`$$1`, `$$2`, `$$3`) to survive Make's variable-expansion pass before reaching the shell, layered inside an already-quoted `docker compose exec ... bash -c '...'` string — fragile and hard to review. A script file is a true single source (edit once, both targets pick it up), requires no escaping gymnastics, and has a direct precedent in the same plugin (`bin/install-wp-tests.sh`). This satisfies the lesson's preferred outcome (a real single source, not just a lockstep comment) via a different mechanism than the ones enumerated in the prompt.

## Coordination notes

None — this task did not touch any sibling task's deliverable, and introduces no new interface assumption other than the `bin/generate-pot.sh` contract now shared internally by `make-pot`/`check-pot` (both owned by this same task).

**Re-carried open coordination note** (per the prompt's explicit instruction to re-carry, not resolve): the `versionGuardNotice` missing-`translators:`-comment `make-pot`-audit warning at `section-editor-kit-pro/includes/Strings.php` remains open and unresolved. It surfaced during `srf-2-2` (the `.pot`-baseline task) as a `wp i18n make-pot` audit warning and is explicitly owned by a dedicated later i18n-polish task. I did not touch `Strings.php`, add a `/* translators: */` comment, or otherwise change `.pot` bytes — doing so was out of scope per this task's Boundaries section (it would perturb the very baseline `check-pot` now guards). `git diff -- '*.pot'` is empty at handoff time, confirming no `.pot` bytes moved during this task.

## Verification evidence

**Passing path** — `make check-pot` on the clean, committed tree:
```
Plugin file detected.
Success: POT file successfully generated.
[make check-pot] section-editor-kit: languages/section-editor-kit.pot is up to date.
Plugin file detected.
Success: POT file successfully generated.
[make check-pot] section-editor-kit-pro: languages/section-editor-kit-pro.pot is up to date.
```
Exit code confirmed `0` via `make check-pot > logfile 2>&1; echo $?`.

**Failing path** — probe + non-zero exit + revert (no committed baseline mutated):
1. Wrote a throwaway probe file `site/web/app/plugins/section-editor-kit/sek-6-1-drift-probe.php` (uncommitted scratch file, never staged) containing `__("sek-6-1 drift probe", "section-editor-kit");`.
2. Ran `make check-pot`; output:
   ```
   [make check-pot] STALE: section-editor-kit/languages/section-editor-kit.pot does not match a fresh regeneration. Run "make make-pot" and commit the regenerated .pot.
   [make check-pot] section-editor-kit-pro: languages/section-editor-kit-pro.pot is up to date.
   make: *** [Makefile:138: check-pot] Error 1
   ```
   Confirmed the guard correctly (a) named the stale plugin, (b) printed the remediation command, (c) left the unaffected pro plugin's up-to-date report intact, (d) propagated a non-zero exit (Make reports `Error 1`, matching the script's internal `exit $STALE` = 1).
3. Deleted the probe file (`rm site/.../sek-6-1-drift-probe.php`) — it was never committed, so no `git checkout`/revert was needed, only deletion.
4. Re-ran `make check-pot`; confirmed both plugins reported "up to date" again and exit code `0`.
5. Ran `git status --short` and `git diff --stat -- '*.pot'` after the full probe/revert cycle: the `.pot` files show **zero** diff from HEAD; only the intended deliverable files (`Makefile`, `commands.json`, `package.json`, new `bin/generate-pot.sh`) appear in `git status`.

**`git diff -- '*.pot'` is empty** at every checkpoint in this handoff (passing-path run, failing-path run, and after revert) — confirmed by direct command output above. The committed `.pot` baselines were never written by `check-pot` at any point; only files under a `mktemp -d` temp directory (cleaned up via `trap ... EXIT`) were ever generated by the guard itself.

**Both-suite gate confirmation** (no new code — per the premium-suite-default-test lesson, this is pure certification): read the `Makefile` `test` target (lines 101–117 pre-edit; unchanged by this task). The recipe is:
```makefile
test: ## Run PHPUnit tests for BOTH free + premium suites (auto-installs WP test suite if missing)
	@cd $(COMPOSE_DIR) && docker compose exec -T --user root php-cli bash -c \
		'if [ ! -f /tmp/wordpress-tests-lib/includes/functions.php ]; then \
			echo "[make test] WordPress test suite not found, installing..."; \
			cd /var/www/html/web/app/plugins/section-editor-kit && bash bin/install-wp-tests.sh wordpress_test root mysql8 mysql latest; \
			chown -R 1000:1000 /tmp/wordpress-tests-lib; \
		fi'
	cd $(COMPOSE_DIR) && docker compose exec -T php-cli bash -c \
		'cd /var/www/html/web/app/plugins/section-editor-kit && \
		echo "[make test] Running free-plugin suite..." && \
		vendor/bin/phpunit && \
		echo "[make test] Running premium-plugin suite..." && \
		if [ -d "../section-editor-kit-pro/tests" ]; then \
			WP_TESTS_LOAD_SEK_PRO=1 vendor/bin/phpunit --bootstrap tests/bootstrap.php ../section-editor-kit-pro/tests; \
		else \
			echo "[make test] Premium test directory not found — skipping premium suite."; \
		fi'
```
Confirmed: `vendor/bin/phpunit` (free suite) runs unconditionally via a plain `&&` chain, then the premium suite runs unconditionally under the default `SITE ?= premium` (line 1) as long as `../section-editor-kit-pro/tests` exists on disk (it does, under the premium compose topology that bind-mounts both plugins) — `WP_TESTS_LOAD_SEK_PRO=1` is set by the recipe itself, not by any external opt-in the invoking user or CI must supply. The only skip path is the graceful "premium test directory not found" branch, which fires only under `SITE=free` (where the pro plugin isn't bind-mounted at all), not as a user-toggleable gate on the default `SITE=premium` path. This matches the lesson's expectation exactly — **no fix was needed; the target was already correct.** Left the `test` target byte-unchanged.

Ran `make test` end-to-end: free suite — 606 tests, 3188 assertions, 1 pre-existing skip (unrelated to this task); premium suite — 281 tests, 1538 assertions, all passing. Confirmed exit code `0` via a separate un-piped run (`make test > logfile 2>&1; echo $?` → `0`).

## Lessons applied

- **schema-generation-invariant** — Applied directly: `check-pot` regenerates through the exact same invocation `make-pot` uses, factored into a single shared script (`bin/generate-pot.sh`) rather than a second copy-pasted invocation site. Verified this is genuinely shared (not just commented-lockstep) by confirming the passing path produces byte-identical `.pot` files on the first attempt — no invocation/normalisation mismatch had to be debugged, which is the failure mode the lesson warns is "the most likely failure mode" when the recipe isn't truly shared.
- **premium-suite-default-test** — Applied as a pure confirmation per the prompt's explicit framing. Read the `test` target, quoted the relevant recipe lines above, and confirmed both suites run unconditionally by default. Made no changes to the target, no `phpunit.xml` was added to the pro plugin.

## Boundaries respected

- Did not modify `Strings.php`, `DocsLinks.php`, `ArrayRegistry`, any registry call site, or any test file.
- Did not regenerate or hand-edit the committed `.pot` baselines — `git diff -- '*.pot'` is empty at handoff time (confirmed above).
- Did not touch the `versionGuardNotice` i18n-polish coordination note — re-carried above, not resolved.
- Did not add a `phpunit.xml` to the pro plugin; did not modify the `test` target (it was already correct).
- Did not hardcode container names, credentials, or domains — `check-pot` uses the same `$(SITE)`/`$(COMPOSE_DIR)` parameterisation and `docker compose exec -T php-cli` mechanism as every other Makefile target.
