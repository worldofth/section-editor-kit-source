# Generator: srf-6-1 — pot freshness check (check-pot) + confirm both-suite gate

You are a generator adding the final drift-guard for the string-registry reshape and certifying the test gate that has protected it. Your job is to build a `check-pot` freshness check that regenerates both plugins' `.pot` files and fails if they differ from the committed baselines, wire it into the project's validation surfaces, and confirm (no new code) that the default `make test` gate runs both PHPUnit suites. Working directory: `/data/projects/wp-component-editor/`.

## Why this task exists

Phases 2–5 established a byte-identical `.pot` baseline (srf-2-2) and reshaped both `Strings` registries without changing a single translatable literal, gating each reshape on a `.pot` diff. That guard was a *manual, per-task* discipline. This task makes it a **permanent, runnable invariant**: after Phase 6, any future edit that changes, drops, or mangles a translatable literal — or that moves a `__()` call so its `#:` source location shifts — without regenerating the `.pot` must be caught by a single command. `check-pot` is that command. It is the last piece of the spec's testing strategy: the `.pot` freshness check that "guards against future drift" (spec Acceptance Criteria, final bullet).

The second, smaller half is a **confirmation, not new code**: certify that the canonical `make test` gate already runs BOTH the free and premium PHPUnit suites by default, so the reshape's value/render guards have in fact been exercised across both plugins at every phase boundary. (They have — see "Confirm the both-suite gate" below.)

No `check-pot` / `check:pot` / `pot` freshness command exists anywhere today (Makefile, root `package.json`, or `.context/praxis/config/commands.json`) — all of this is net-new. Both `.pot` baselines are already committed at the paths listed below.

## Lesson to apply: schema-generation-invariant

The `.pot` files are generator-produced committed artefacts, and this task builds the freshness test that guards them. The load-bearing discipline: **the freshness check MUST run the exact same generator the artefact was produced by.** The committed `.pot` files were produced by the Makefile `make-pot` target with a specific, non-obvious invocation (`--ignore-domain --exclude=dist --skip-audit`) plus a `POT-Creation-Date` header normalisation. `check-pot` must regenerate through that **identical** invocation and normalisation, or it will regenerate a different `.pot` and either false-pass or false-fail forever.

The safest way to guarantee they cannot drift apart is to **factor the shared generation + normalisation logic so `make-pot` and `check-pot` invoke the same recipe** — `make-pot` writes it to the committed `languages/` path; `check-pot` writes it to a throwaway temp path and diffs. Do not copy-paste the make-pot command into a second place where a future flag change to one silently desyncs the other. Prefer a single shared shell function / parameterised recipe / `$(OUT_DIR)`-style indirection. If a clean factor-out is impractical in Make syntax, at minimum reference the make-pot recipe as the single source of the invocation and add an inline comment at BOTH sites stating they must stay in lockstep — but factoring is strongly preferred and is the point of the lesson.

`check:schema` (`scripts/check-schema-freshness.js`) is the shape to mirror conceptually: it regenerates into a `mkdtemp` directory, normalises, diffs against the committed artefacts, prints which file is stale with the remediation command, exits non-zero on drift, and cleans up the temp dir in a `finally` — **without ever mutating the committed artefact**. Read it for the pattern.

## Lesson to apply: premium-suite-default-test

This lesson's origin was a `Makefile` that gated the premium PHPUnit suite behind an opt-in env var, so three consecutive sessions shipped green while five premium tests silently failed. The invariant: the canonical validation gate must run ALL suites by default.

For THIS task that is a **confirmation, not a fix** — the current `Makefile` `test` target (read it — around the `test:` target) already runs the free suite (`vendor/bin/phpunit`) and then the premium suite (`WP_TESTS_LOAD_SEK_PRO=1 vendor/bin/phpunit --bootstrap tests/bootstrap.php ../section-editor-kit-pro/tests`) unconditionally under the default `SITE ?= premium`. The `WP_TESTS_LOAD_SEK_PRO=1` is set automatically by the Makefile recipe; it is NOT a user-supplied opt-in gate, and the only skip path is the graceful "premium test directory not found" branch (e.g. under `SITE=free`). The pro plugin has no `phpunit.xml` of its own and does not need one — it runs through the free plugin's phpunit binary + `tests/bootstrap.php` pointed at the pro `tests/` directory.

So: **do not add a `phpunit.xml` to the pro plugin, and do not modify the `test` target.** Read the `test` target, confirm the both-suite invocation is present and unconditional-by-default, and DOCUMENT that finding in your handoff (quote the relevant recipe lines). If — and only if — you find the current `test` target actually gates the premium suite behind a user opt-in or omits it, that is an in-scope fix per this lesson; but the expectation from predecessor verification is that it is already correct and this step is pure certification.

## What to build

### 1. The `check-pot` freshness check

Add a `check-pot` target to the root `Makefile`, placed alongside the existing `make-pot` target, that:

- Regenerates BOTH plugins' `.pot` files into a **throwaway temp location** (a `mktemp -d` inside the container, or a per-plugin temp file), NOT into the committed `languages/` path. The committed baselines must never be written by this target.
- Uses the **identical** extraction invocation and header normalisation as `make-pot`: `wp i18n make-pot . <tmp>.pot --domain=<domain> --ignore-domain --exclude=dist --skip-audit` followed by the same `sed` rewrite of `POT-Creation-Date:` to `1970-01-01T00:00:00+00:00`. (This is why factoring the shared recipe matters — see the schema-generation-invariant section.)
- Diffs each regenerated temp `.pot` against its committed baseline. On ANY difference, print which `.pot` is stale plus the remediation command (`Run 'make make-pot' and commit the regenerated .pot.`) and exit non-zero. On no difference for both, print an "up to date" line and exit zero.
- Runs in the php-cli container using the same mechanism as `make-pot` / `test` (`cd $(COMPOSE_DIR) && docker compose exec -T php-cli bash -c '...'`, addressing the compose service `php-cli`, parameterised via `$(SITE)`/`$(COMPOSE_DIR)`). Default `SITE ?= premium` is the only container with both plugins bind-mounted; mirror `make-pot`'s guard for the pro plugin's presence (if the pro plugin is not mounted under the current `SITE`, skip its check with a clear message rather than failing spuriously — mirror the `make-pot` target's existing `if [ -f .../section-editor-kit-pro/composer.json ]` guard).
- Carries a `##`-style help comment matching the other targets' style.

The comparison should be a straight byte diff of the two normalised `.pot` files (e.g. `diff -q` / `cmp`). Because both sides pass through the identical `--ignore-domain --exclude=dist --skip-audit` invocation and the identical `POT-Creation-Date` normalisation, a clean tree regenerates byte-identically (srf-2-2 proved make-pot idempotent modulo that one timestamp line). A byte diff is therefore the correct, strictest freshness signal — it catches literal changes AND `#:` source-location drift, which is exactly the "future string drift" the guard exists to catch. Do NOT weaken this to a msgid-set-only comparison: the reshape-phase guards used set-identity because reshapes legitimately relocate literals (churning `#:` lines), but a *freshness* check compares current committed source against the current committed `.pot` with no reshape in between, so byte-identity (post-normalisation) is both achievable and desirable here.

### 2. Wire `check-pot` into the validation command set

Add a `check-pot` entry to `.context/praxis/config/commands.json` under the `validation` block (alongside `check-schema`, `check-tokens`, `check-design-contract`), mapping to the invocation that runs the guard — `make check-pot`. Keep the JSON valid (it must still parse).

Optionally, if it mirrors the repo's conventions cleanly, add a thin root `package.json` `check:pot` script that shells to `make check-pot`, so `check-pot` sits in the same family as `check:schema`/`check:tokens` at the npm layer. This is OPTIONAL — the `.pot` generation is Docker/WP-CLI-bound (unlike the node-based schema/token generators), so the Makefile target is the true home and the npm wrapper is only sugar. If you add it, keep it a pure delegation (`"check:pot": "make check-pot"`); if you judge it adds noise, omit it and say so in the handoff. Do NOT reimplement `.pot` generation in Node — that would create exactly the drift the schema-generation-invariant lesson warns against.

### 3. Confirm the both-suite gate (no new code)

Read the `Makefile` `test` target. Confirm it runs both suites unconditionally by default (see the premium-suite-default-test section above). Document the finding in your handoff, quoting the relevant recipe lines. Do not modify the target unless it is actually gating the premium suite out by default.

## Running it — sequence

1. Read the `make-pot` and `test` targets in the `Makefile` (authoritative — the plan's line numbers are advisory) and `scripts/check-schema-freshness.js` for the freshness-check shape.
2. Add the `check-pot` target (factoring the shared generation recipe with `make-pot`), the `commands.json` entry, and the optional `package.json` script.
3. Ensure the stack is up (`make ps`; `make up SITE=premium` as needed — the guard runs in the php-cli container).
4. **Verify the passing path**: run `make check-pot` against the clean, committed tree. It MUST exit zero and report both `.pot` files up to date. If it reports drift on a clean tree, your invocation or normalisation does not match `make-pot`'s — fix that before handing off (this is the most likely failure mode; it means the shared recipe was not truly shared).
5. **Verify the failing path**: prove the guard actually catches drift. Do this WITHOUT mutating a committed baseline — e.g. temporarily append a throwaway `__('sek-6-1 drift probe', 'section-editor-kit')` call to a scratch PHP file under the free plugin (or temporarily edit a comment above an existing `__()` so a `#:` line shifts), run `make check-pot`, confirm it exits non-zero and names the stale `.pot`, then **revert the probe** and confirm `make check-pot` is green again. Record the probe, the non-zero exit, and the revert in your handoff. Never leave a probe or a regenerated baseline behind; the committed `.pot` files must be byte-unchanged from HEAD when you finish.
6. Run `make test` and confirm both suites run green (the guard adds no PHP source, so no test outcome should move).

## Runtime-read list

Read these before writing. Line numbers advisory; locate by structural marker.

- `Makefile` — the `make-pot` target (the authoritative invocation + `POT-Creation-Date` normalisation your `check-pot` must share) AND the `test` target (the both-suite gate to confirm). Also the top-of-file `SITE`/`COMPOSE_DIR` variables and the in-container-exec pattern.
- `scripts/check-schema-freshness.js` — the freshness-check pattern to mirror conceptually: regenerate-to-tempdir → normalise → diff-against-committed → print-stale-with-remediation → non-zero-exit → cleanup-in-`finally`, never mutating the committed artefact.
- `.context/praxis/config/commands.json` — the `validation` block; add `check-pot` alongside `check-schema`/`check-tokens`/`check-design-contract`. Confirm `php-test` → `make test`.
- `package.json` (repo root) — the `check:schema`/`check:tokens` script family, if you add the optional `check:pot` wrapper.
- `site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot` and `site/web/app/plugins/section-editor-kit-pro/languages/section-editor-kit-pro.pot` — the committed baselines `check-pot` diffs against (do not edit; read only to understand the artefact shape).

## Boundaries

- Add the `check-pot` guard, its wiring, and the both-suite confirmation only. Do **not** modify `Strings.php`, `DocsLinks.php`, the `ArrayRegistry` trait, any registry call site, or any test.
- Do **not** regenerate or hand-edit the committed `.pot` baselines. `check-pot` reads them; it never writes them. When you finish, `git diff -- '*.pot'` must be empty.
- Do **not** do i18n polish. The open coordination note (the `versionGuardNotice` missing-translators-comment make-pot audit warning at `section-editor-kit-pro/includes/Strings.php`) is owned by a dedicated later i18n-polish task; folding in a `/* translators: */` comment or reordering placeholders would change `.pot` bytes and is explicitly out of scope here. Re-carry it, do not resolve it.
- Do **not** add a `phpunit.xml` to the pro plugin or modify the `test` target (unless it genuinely gates the premium suite out by default, which predecessor verification says it does not).
- Do **not** hardcode container names, credentials, or domains beyond what the existing targets parameterise (`$(SITE)`, `$(COMPOSE_DIR)`); mirror `make-pot`.

## Verification before you hand off

- `make check-pot` exits zero on the clean committed tree and reports both `.pot` files up to date.
- `make check-pot` exits non-zero and names the stale `.pot` when a literal/location drift is introduced (probe demonstrated and then reverted; committed `.pot` files byte-unchanged from HEAD afterwards).
- The `check-pot` target regenerates to a temp path and never writes the committed `languages/*.pot` (confirm `git diff -- '*.pot'` is empty after all runs).
- The `check-pot` generation invocation is provably the same as `make-pot`'s (factored/shared, or lockstep-commented) — `--ignore-domain --exclude=dist --skip-audit` + the `POT-Creation-Date` → `1970-01-01T00:00:00+00:00` normalisation.
- `.context/praxis/config/commands.json` carries a valid `check-pot` entry and still parses.
- The `Makefile` `test` target is confirmed to run both suites unconditionally by default; the finding (with quoted recipe lines) is in the handoff.
- `make test` is green with both suites run.

## Output

After completing the work, write your result using the generator-result handoff format defined in `.context/praxis/templates/handoff/generator-result.md`. Record every file created/modified, the exact `check-pot` invocation and how you guaranteed it shares `make-pot`'s recipe (factored vs lockstep-commented, with the reasoning), the passing-path and failing-path evidence (probe + non-zero exit + revert), confirmation the committed `.pot` files are byte-unchanged, and the both-suite gate confirmation with quoted recipe lines. Re-carry the open `versionGuardNotice` i18n-polish coordination note.

After the implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
