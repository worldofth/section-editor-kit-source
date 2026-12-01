# Generator: srf-2-2 — make-pot scripts + committed .pot baseline (both plugins)

You are a generator establishing the i18n extraction pipeline and its baseline for both Section Editor Kit plugins. Your job is to add make-pot tooling (composer scripts + a Makefile target) and to generate and commit the first `.pot` baseline for each plugin from the **current, pre-reshape** code. Working directory: `/data/projects/wp-component-editor/`.

## Why this task exists

Phases 4 and 5 reshape the `Strings` registries from methods-into-arrays, moving 136 translatable literals around without changing a single one. The guard that proves no literal was mangled, dropped, or pulled out of its gettext call is a **byte-identical `.pot` diff**: generate the baseline now from current code, regenerate after each reshape, and diff. For that guard to mean anything, the baseline MUST be captured from the current method-per-string code **before any reshape churn**. This task creates the tooling that produces the `.pot` and commits the baseline. No `.pot`, `.po`, `.mo`, `languages/` directory, or make-pot script exists in either plugin today — all of this is net-new.

## Lesson to apply: schema-generation-invariant

The `.pot` files are **generator-produced committed artefacts guarded by a freshness test** (srf-6-1 will add a `check-pot` freshness check that regenerates and diffs). The discipline: **produce the `.pot` by running make-pot, never by hand-editing it.** Do not open a `.pot` in an editor to "fix a msgid" or tidy a header — if something looks wrong, fix the *source* or the *make-pot invocation* and regenerate. Idempotence is your proof: after committing, run make-pot a second time and confirm the tree is byte-clean (`git status` shows no change to the `.pot`). A `.pot` you cannot regenerate byte-identically is a `.pot` you hand-touched. The one bounded exception is the POT-Creation-Date header line, which `wp i18n make-pot` stamps per run — see "Handling the timestamp header" below; that is a make-pot flag decision, not a hand-edit.

## What to build

### 1. Composer `scripts` block in each plugin

Neither plugin's `composer.json` has a top-level `scripts` block today; `autoload-dev` is the last key in both. Add a `scripts` block (net-new) after `autoload-dev`:

- **Free** — `site/web/app/plugins/section-editor-kit/composer.json`: a `make-pot` script running `wp i18n make-pot . languages/section-editor-kit.pot --domain=section-editor-kit --skip-audit`.
- **Pro** — `site/web/app/plugins/section-editor-kit-pro/composer.json`: a `make-pot` script running `wp i18n make-pot . languages/section-editor-kit-pro.pot --domain=section-editor-kit-pro --skip-audit`.

The `--skip-audit` flag suppresses make-pot's advisory audit (missing translator comments, etc.) so the script's exit status reflects extraction success, not audit nags. **However** — for THIS task you must also run make-pot **once without `--skip-audit`** as a diagnostic (see "Run the audit once" below) to surface any real-codebase audit warnings, per the spec's assumption A6. The committed script keeps `--skip-audit` for repeatable CI-style runs; the one-time audit is a task-execution diagnostic, not part of the committed script.

(`wp i18n make-pot . <dest>` is the precedent shape from the Sage theme's `translate:pot` script — read `site/web/app/themes/sage/package.json`. Sage uses `--include=`; you do not need `--include` here — the plugins have no build-output tree to exclude, so a bare source scan of `.` is correct.)

### 2. A root Makefile `make-pot` target

There is no i18n/pot target in the Makefile today. Add one that runs make-pot for BOTH plugins **inside the php-cli container** (WP-CLI lives only in the container — WP-CLI 2.12.0, proven working in the container by the spec-time verification). Mirror the in-container-exec shape of the existing `test` target (read `Makefile` around the `test:` target):

- The `test` target uses `cd $(COMPOSE_DIR) && docker compose exec -T php-cli bash -c '...'`, addressing the compose **service name `php-cli`** (not the raw container name), with `$(COMPOSE_DIR)` = `docker/$(SITE)-site`. Use that exact mechanism.
- Inside the container, the free plugin is at `/var/www/html/web/app/plugins/section-editor-kit` and the pro plugin at `/var/www/html/web/app/plugins/section-editor-kit-pro`. These paths are **bind-mounted to the host**, so writing `languages/<domain>.pot` inside the container lands the file on the host at `site/web/app/plugins/<plugin>/languages/<domain>.pot` — which is what gets committed. (This is the host-vs-container path relationship: run in the container, the artefact appears on the host via the mount.)
- The target should `cd` into each plugin dir in turn and run the same `wp i18n make-pot . languages/<domain>.pot --domain=<domain> --skip-audit` command (or invoke each plugin's `composer run-script make-pot` if composer is available in the container — either is acceptable; prefer whichever mirrors the repo's conventions most cleanly, and state your choice in the handoff).
- Name the target `make-pot` (or `pot` — pick one and be consistent between the Makefile target and any documentation; `make-pot` matches the composer script name). Add a `##`-style help comment matching the other targets' style.

Create the `languages/` directory in each plugin as part of generation (make-pot will need the parent dir to exist; create it if make-pot does not).

### 3. The committed `.pot` baselines

Run your new target (or the make-pot commands directly, in-container) to generate:

- `site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot`
- `site/web/app/plugins/section-editor-kit-pro/languages/section-editor-kit-pro.pot`

These are the committed baseline. Generate them from the **current** code (do not touch `Strings.php` / `DocsLinks.php` first).

## Running it — sequence

1. Add the two composer `scripts` blocks and the Makefile target.
2. Ensure the stack is up (`make ps`; `make up SITE=free`; `make up SITE=premium` as needed — make-pot runs in the php-cli container).
3. **Run the audit once** (diagnostic): run `wp i18n make-pot` for each plugin **without** `--skip-audit` (in-container) and capture the audit output. This surfaces real-codebase warnings (missing translator comments, ambiguous `_x` contexts, plural-form edge cases) that the synthetic spec-time probes could not reveal — this is exactly the open question assumption A6 was written to resolve. Record the audit output verbatim in your handoff. If warnings appear, they do NOT fail this task (the reshape preserves literals byte-for-byte regardless), but they ARE a finding to report and likely a **deviation** to record (the plan anticipated this as the most probable deviation source for Phase 2). Do not silently suppress them.
4. Generate the committed baselines with the `--skip-audit` script/target.
5. **Verify idempotence**: run generation a second time and confirm `git status` shows no change to the `.pot` files (modulo the timestamp header — see below). A non-idempotent `.pot` means something is non-deterministic in the invocation; investigate before handing off.

### Handling the timestamp header

`wp i18n make-pot` stamps a `POT-Creation-Date:` header line per run, which would break byte-identical idempotence and the future `.pot`-diff guard. Resolve this deterministically and document your choice in the handoff.

**The primary path is target-level normalisation** — after make-pot generates the `.pot`, normalise the volatile header in the same make-pot target/script (strip or pin the `POT-Creation-Date:` line to a fixed value). This MUST live inside the reusable make-pot target, not as a one-off manual step, because srf-6-1's freshness check regenerates through this same target and must apply the identical normalisation to compare byte-identical. (Do not go hunting for a `wp i18n make-pot` flag to suppress the date — current WP-CLI has no reliable native flag for this; a post-generation normalisation step in the target is the dependable mechanism. If your installed WP-CLI genuinely exposes such a flag and it works, that is acceptable too, but treat normalisation-in-the-target as the default.)

Whichever mechanism you use, it must live in the reusable target so both this baseline and every future regeneration pass through it, and the invariant srf-6-1's freshness check depends on is: **two runs over the same source produce byte-identical committed `.pot` content.** State exactly how you achieved it — this is load-bearing for the freshness check and the reshape-phase diffs.

## Runtime-read list

Read these before writing. Line numbers advisory; locate by structural marker.

- `site/web/app/plugins/section-editor-kit/composer.json` — confirm `autoload-dev` is the last key; the `scripts` block goes after it. Domain is `section-editor-kit`.
- `site/web/app/plugins/section-editor-kit-pro/composer.json` — same; domain is `section-editor-kit-pro`.
- `site/web/app/themes/sage/package.json` — the `wp i18n make-pot . <dest.pot> ...` precedent (the `translate:pot` script).
- `Makefile` — the `test:` target as the in-container-exec pattern (`cd $(COMPOSE_DIR) && docker compose exec -T php-cli bash -c '...'`, `$(COMPOSE_DIR)`, `$(SITE)`); also the top-of-file `SITE`/`COMPOSE_DIR`/`CONTAINER_PREFIX` variables.
- `.context/praxis/research/string-registry-spec-time-verification.md` — **reference.** The container/WP-CLI mechanics already proven (make-pot runs in `sek_premium_php_cli`, WP-CLI 2.12.0; array+closure and `_n()` extraction confirmed). Read for the exact working invocation if the make-pot run needs debugging.

## Boundaries

- Add tooling and generate the baselines only. Do **not** modify `Strings.php`, `DocsLinks.php`, or any registry code — the reshape is Phases 3–5. The whole point is to baseline the CURRENT code.
- Do **not** hand-edit any `.pot` file. Produce it by running make-pot. (schema-generation-invariant.)
- Do **not** add `.po`/`.mo` files or translation catalogs — only the `.pot` template baselines.
- Do **not** hardcode container names, credentials, or domain names in the Makefile target beyond what the existing targets already parameterise (`$(SITE)`, `$(COMPOSE_DIR)`); mirror the `test` target's parameterisation.

## Verification before you hand off

- Both `composer.json` files carry a valid `scripts.make-pot` entry after `autoload-dev` (the JSON still parses — `composer validate` in-container if available, or a `node -e`/`jq` parse).
- The Makefile `make-pot`/`pot` target exists, mirrors the `test` target's in-container-exec shape, and runs both plugins.
- Both `.pot` files exist at the two `languages/` paths, carry the correct `--domain` header, contain the expected msgid populations (free ≈108, pro ≈28), and include the `_n()` plural entries as `msgid` + `msgid_plural` pairs (the free demo-content plurals — grep the free `.pot` for `msgid_plural`).
- Idempotence confirmed: a second generation leaves the committed `.pot` content byte-identical (`git status` clean for the `.pot` files after the second run).
- The one-time audit output (no `--skip-audit`) is captured verbatim in the handoff, with any warnings called out.

## Output

After completing the work, write your result using the generator-result handoff format defined in `.context/praxis/templates/handoff/generator-result.md`. Record every file created/modified, the exact make-pot invocation used, how you achieved timestamp-deterministic idempotence, the msgid counts observed, and the full audit output. If the audit surfaced warnings, describe them and flag whether they should be recorded as a deviation (they almost certainly should — this is the anticipated Phase 2 deviation).

After the implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
