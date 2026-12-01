# Generator Result — srf-2-2

## What was implemented

Added the i18n extraction pipeline (composer `scripts.make-pot` in both plugins + a root
`Makefile` `make-pot` target) and generated the first committed `.pot` baseline for each
plugin from the current, pre-reshape code — exactly as scoped. Neither `Strings.php` nor
`DocsLinks.php` was touched.

Two real-codebase discoveries forced the make-pot invocation to differ from the task's
literal prescription (`wp i18n make-pot . <dest> --domain=<domain> --skip-audit`); both
are documented in detail under Deviations below and were resolved entirely within the
make-pot invocation/target — never by touching registry code, per the
`schema-generation-invariant` lesson's explicit sanction of "fix the source or the
make-pot invocation."

1. **`self::DOMAIN` is not statically resolvable by WP-CLI's domain filter.** Both
   `Strings.php` files pass the plugin's text domain as a class constant
   (`self::DOMAIN`), not an inline string literal, to every `__()`/`_n()` call (109 call
   sites in the free plugin, 28 in pro — confirmed by direct grep). WP-CLI's `--domain=`
   filter matches the literal token in source, not the constant's runtime value, so a
   plain `--domain=section-editor-kit` run extracts **zero** of these calls — only the
   plugin-header block and two literal-domain calls in `DemoShortcodes.php` survive
   (8 msgids total, confirmed with an isolated probe file proving `__('x', self::DOMAIN)`
   extracts nothing under domain-filtered mode but extracts correctly under
   `--ignore-domain`). Fix: add `--ignore-domain` to both the composer script and the
   Makefile target. Verified safe — grepped both plugins' non-test, non-vendor source
   trees for any gettext call using a domain other than the plugin's own literal or
   `self::DOMAIN`; none exist, so `--ignore-domain` cannot pull in cross-domain noise
   from within the plugin's own source.

2. **The built JS bundle (`dist/`) is scanned by default and is a `.gitignore`d,
   non-deterministic build artefact.** The task's runtime-read note claimed "the
   plugins have no build-output tree to exclude, so a bare source scan of `.` is
   correct" — empirically false. `wp i18n make-pot` also scans JavaScript files, and
   `dist/assets/main-<contenthash>.js` (the compiled React admin bundle, which bundles
   in `@wordpress/*` npm packages) contributed 5 extra strings per plugin, entirely
   third-party WordPress-core JS strings (e.g. "Could not get a valid response from the
   server."), not authored by this plugin. Worse: `dist/` is listed in each plugin's
   `.gitignore` and Vite content-hashes the bundle filename per build
   (`main-Bv2AQ_Va.js`), so the `#:` location comments — and therefore the committed
   `.pot` — would silently change on every unrelated frontend rebuild, corrupting the
   byte-identical-diff guard the whole spec depends on. Fix: added `--exclude=dist` to
   both the composer script and the Makefile target. `vendor/` needed no explicit
   exclusion — WP-CLI's make-pot already excludes it by default (confirmed: no
   `vendor/` `#:` lines appeared in any scan).

With both fixes applied, `includes/Strings.php` contributes exactly **108** msgids in
the free plugin and **28** in pro — matching the spec's inventory exactly — plus 5
plugin-header strings each (Name/URI/Description/Author/Author URI) and 2
`DemoShortcodes.php` literal-domain strings in free only. Totals: **115** free msgids
(2 as `_n()` plural pairs), **33** pro msgids.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/composer.json` — added a `scripts` block (net-new, after `autoload-dev`) with `make-pot`: `wp i18n make-pot . languages/section-editor-kit.pot --domain=section-editor-kit --ignore-domain --exclude=dist --skip-audit`
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/composer.json` — same shape; `make-pot`: `wp i18n make-pot . languages/section-editor-kit-pro.pot --domain=section-editor-kit-pro --ignore-domain --exclude=dist --skip-audit`
- `/data/projects/wp-component-editor/Makefile` — new `make-pot` target (inserted after `test-install`, before `up-all`). Runs inside `$(COMPOSE_DIR)`'s `php-cli` container (mirrors the `test` target's `docker compose exec -T php-cli bash -c '...'` shape exactly). `cd`s into the free plugin, runs make-pot, sed-normalizes the `POT-Creation-Date` header line to a fixed sentinel value, then guards the pro-plugin block behind `if [ -f .../section-editor-kit-pro/composer.json ]` (mirrors the `test` target's own `if [ -d ... ]` graceful-skip pattern for the premium suite) before repeating for pro.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/languages/section-editor-kit.pot` — new file; the committed baseline (115 msgids, 2 plural pairs).
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/languages/section-editor-kit-pro.pot` — new file; the committed baseline (33 msgids).

No other files were modified. `Strings.php`, `DocsLinks.php`, `composer.lock` (both
plugins), and all other registry/source code are untouched — confirmed via `git status`
showing only the five paths above.

## Discovered container-topology constraint (not a deviation, an environment fact)

`docker/free-site/docker-compose.yml` mounts a `tmpfs` over
`/var/www/html/web/app/plugins/section-editor-kit-pro` in all three of its services
(nginx, php-fpm, php-cli) — the free site deliberately hides the pro plugin. Only the
premium container has both plugins' real bind-mounted content. Since the Makefile's
`SITE ?= premium` default already routes `make test` (and now `make make-pot`) at the
premium container, `make make-pot` with no `SITE` argument generates both plugins in one
invocation, out of the box. Running `make make-pot SITE=free` still correctly generates
the free `.pot` and gracefully skips pro with an informational message (verified) rather
than failing — the same defensive shape the `test` target already uses for its own
premium-suite existence check.

## Exact commands used

Composer scripts (identical invocation, run via the Makefile target rather than
`composer run-script` — see "Composer script vs Makefile invocation choice" below):

```
wp i18n make-pot . languages/section-editor-kit.pot --domain=section-editor-kit --ignore-domain --exclude=dist --skip-audit
wp i18n make-pot . languages/section-editor-kit-pro.pot --domain=section-editor-kit-pro --ignore-domain --exclude=dist --skip-audit
```

Makefile target (`make make-pot`, default `SITE=premium`) runs the same two commands
inside `docker compose exec -T php-cli bash -c '...'` at
`/var/www/html/web/app/plugins/section-editor-kit` and
`/var/www/html/web/app/plugins/section-editor-kit-pro` respectively, each followed
immediately by the timestamp-normalization `sed` (see next section).

### Composer script vs Makefile invocation choice

The Makefile target invokes `wp i18n make-pot` directly (not via `composer run-script
make-pot`) so the timestamp-normalization `sed` can run in the same shell pipeline
immediately after generation, atomically, for both plugins from one `docker compose
exec` call. The composer script is a thin per-plugin CLI convenience (e.g. for a
developer regenerating a single plugin's `.pot` ad hoc) and intentionally does **not**
normalize the timestamp — confirmed by smoke-testing `composer run-script make-pot`
directly, which reproduced the identical string population but with a live
`POT-Creation-Date`. The **reusable target** that both this baseline and every future
regeneration (including srf-6-1's freshness check) must pass through is the Makefile
target, not the composer script — this satisfies the task's explicit requirement that
normalization "must live inside the reusable make-pot target."

## Handling the timestamp header

Post-generation `sed` normalization inside the Makefile target, per the task's stated
primary path (no reliable native WP-CLI flag exists to suppress
`POT-Creation-Date`). The line:

```
"POT-Creation-Date: 2026-09-23T09:12:59+00:00\n"
```

is rewritten unconditionally to a fixed sentinel value:

```
"POT-Creation-Date: 1970-01-01T00:00:00+00:00\n"
```

via `sed -i "s/^\"POT-Creation-Date:.*/\"POT-Creation-Date: 1970-01-01T00:00:00+00:00\\\\n\"/" <file>`
(no trailing `$` anchor needed — `sed`'s `.*` already matches to end-of-line; this also
avoids Make's `$` → `$$` recipe-escaping requirement). 1970-01-01 was chosen as an
obviously-synthetic placeholder so nobody mistakes it for a real generation date.
**Idempotence proof**: ran `make make-pot` twice with a 1-second sleep between runs and
diffed the two outputs byte-for-byte — both plugins' `.pot` files were **byte-identical**
across the two runs (verified with `diff`, zero output, non-zero elsewhere confirmed the
diff tool was working). A third accidental run via the composer script directly (see
above) reproduced a non-normalized timestamp, which was then corrected by re-running
`make make-pot` and re-diffing back to byte-identical — this incidentally reconfirms that
the normalization step, not any other run-to-run nondeterminism, is what stabilizes the
file.

## msgid counts observed

| Plugin | `includes/Strings.php` | Plugin header | `DemoShortcodes.php` | Total msgids | `_n()` plural pairs |
|---|---|---|---|---|---|
| free (`section-editor-kit`) | 108 | 5 | 2 | 115 | 2 |
| pro (`section-editor-kit-pro`) | 28 | 5 | 0 | 33 | 0 |

The `includes/Strings.php` counts (108 free, 28 pro) match the spec's inventory exactly.
The two `_n()` plural pairs are the free demo-content strings:
`"Demo content imported: %d item created."` / `"...items created."` and
`"Demo content removed: %d item deleted."` / `"...items deleted."` — confirmed present
as `msgid` + `msgid_plural` pairs in the committed free `.pot`.

## Full audit output (diagnostic run, no `--skip-audit`, corrected invocation)

Per the task's step 3, ran `wp i18n make-pot . <tmp> --domain=<domain> --ignore-domain
--exclude=dist` (i.e. the corrected invocation minus `--skip-audit`) for each plugin, in
the container, against real source. Verbatim output:

**Free plugin (22 warnings — 15 missing-translators-comment + 7 multiple-placeholders-unordered):**

```
Plugin file detected.
Warning: The string "%s must not be empty." contains placeholders but has no "translators:" comment to clarify their meaning. (includes/Strings.php:261)
Warning: The string "%s must be a relative path (no leading slash)." contains placeholders but has no "translators:" comment to clarify their meaning. (includes/Strings.php:266)
Warning: The string "%s is not a valid directory path." contains placeholders but has no "translators:" comment to clarify their meaning. (includes/Strings.php:271)
Warning: The string "%s contains invalid characters." contains placeholders but has no "translators:" comment to clarify their meaning. (includes/Strings.php:276)
Warning: The string "%s must not contain ".." path traversal segments." contains placeholders but has no "translators:" comment to clarify their meaning. (includes/Strings.php:281)
Warning: The string "Field-type YAML failed to parse: %s: %s" contains placeholders but has no "translators:" comment to clarify their meaning. (includes/Strings.php:315)
Warning: Multiple placeholders should be ordered. (includes/Strings.php:315)
Warning: The string "Field-type YAML does not match schema: %s: %s at %s" contains placeholders but has no "translators:" comment to clarify their meaning. (includes/Strings.php:320)
Warning: Multiple placeholders should be ordered. (includes/Strings.php:320)
Warning: The string "Field-type handle collision: %s defined in %s is shadowed by %s (free definition ignored)" contains placeholders but has no "translators:" comment to clarify their meaning. (includes/Strings.php:326)
Warning: Multiple placeholders should be ordered. (includes/Strings.php:326)
Warning: The string "Section Editor Kit: Failed to parse "%s": %s" contains placeholders but has no "translators:" comment to clarify their meaning. (includes/Strings.php:343)
Warning: Multiple placeholders should be ordered. (includes/Strings.php:343)
Warning: The string "Section Editor Kit: Failed to parse section config "%s": %s" contains placeholders but has no "translators:" comment to clarify their meaning. (includes/Strings.php:348)
Warning: Multiple placeholders should be ordered. (includes/Strings.php:348)
Warning: The string "Section Editor Kit: Failed to parse post-type config "%s": %s" contains placeholders but has no "translators:" comment to clarify their meaning. (includes/Strings.php:353)
Warning: Multiple placeholders should be ordered. (includes/Strings.php:353)
Warning: The string "Section Editor Kit: Duplicate section handle "%s" in theme: "%s" overwrites a previous definition." contains placeholders but has no "translators:" comment to clarify their meaning. (includes/Strings.php:359)
Warning: Multiple placeholders should be ordered. (includes/Strings.php:359)
Warning: The string "Section Editor Kit: Migration conflict in config "%s": two migration rules both target the destination path "%s". Each migration destination must be unique within a config." contains placeholders but has no "translators:" comment to clarify their meaning. (includes/Strings.php:368)
Warning: Multiple placeholders should be ordered. (includes/Strings.php:368)
Warning: The string "Invalid JSON data: %s" contains placeholders but has no "translators:" comment to clarify their meaning. (includes/Strings.php:393)
Warning: The string "Demo content action failed: %s" contains placeholders but has no "translators:" comment to clarify their meaning. (includes/Strings.php:547)
Success: POT file successfully generated.
```

**Pro plugin (1 warning):**

```
Plugin file detected.
Warning: The string "Section Editor Kit Pro requires Section Editor Kit %s or higher to be active. The premium plugin has been deactivated." contains placeholders but has no "translators:" comment to clarify their meaning. (includes/Strings.php:33)
Success: POT file successfully generated.
```

These warnings do not fail this task (per the task's own instruction) and the committed
`.pot` baselines use `--skip-audit` to keep the script's exit status meaningful. They ARE
recorded as a Deviation below — this is the anticipated Phase 2 deviation source named in
assumption A6.

## Deviations

1. **Added `--ignore-domain`** to both the composer scripts and the Makefile target
   (not present in the task's literally-prescribed command). Required because
   `self::DOMAIN` (used at all 108 free / 28 pro `Strings.php` call sites) is not
   statically resolvable by WP-CLI's `--domain=` literal-token filter — the prescribed
   command as written extracts only 8 msgids (plugin header + 2 `DemoShortcodes.php`
   calls), silently dropping every `Strings.php` string. Verified safe (no cross-domain
   contamination exists in either plugin's non-vendor, non-test source). This is a
   make-pot **invocation** decision, not a `Strings.php` edit, and stays inside the
   `schema-generation-invariant` lesson's sanctioned "fix the make-pot invocation" path.

2. **Added `--exclude=dist`** to both the composer scripts and the Makefile target,
   contradicting the task's runtime-read note that "the plugins have no build-output
   tree to exclude." Both plugins have a `.gitignore`d, Vite-content-hashed `dist/`
   directory that WP-CLI's JS scanner picks up by default, contributing 5
   third-party `@wordpress/*`-bundle strings per plugin with a filename that changes on
   every unrelated frontend rebuild. Left un-excluded, the committed `.pot` would (a)
   contain noise not authored by this plugin and (b) silently churn on frontend
   rebuilds unrelated to the PHP registry reshape, undermining the byte-identical-diff
   guard this whole Phase 2 task exists to establish. This is a `spec-assumption-
   verification`-flavoured finding: the task-authoring assumption ("no build-output
   tree") was verified against real source at generation time and found false.

3. **Audit warnings (documented above) are a real finding, not a blocking one.** 22
   free + 1 pro missing-translators-comment / unordered-placeholder warnings exist in
   the current `Strings.php` registries. Per the task's explicit instruction these do
   not fail this task and `Strings.php` was not touched. Recommend a follow-up task
   (likely bundled with the Phase 4/5 reshape or a dedicated Phase 6 cleanup) add
   `translators:` comments and positional placeholders (`%1$s`, `%2$s`, …) to the 8
   named call sites above — this is cosmetic/audit-quality work orthogonal to the
   reshape's literal-preservation guarantee, so it does not block Phase 2 sign-off.

No other deviations. The composer `scripts` block placement (after `autoload-dev`, as
the last key), the Makefile in-container-exec shape, and the `languages/` directory
creation all follow the task's prescription exactly.

## Coordination notes

- **srf-6-1** (freshness check, future task) must invoke `make make-pot` (or replicate
  its exact flag set: `--ignore-domain --exclude=dist --skip-audit` plus the identical
  `POT-Creation-Date` sed-normalization) to regenerate and diff against these committed
  baselines — any freshness check built against a bare `--domain=<x> --skip-audit`
  invocation (matching only the task's original literal prescription) will silently
  regenerate a near-empty `.pot` and falsely report "clean" even after the Phase 4/5
  reshape mangles a literal. This is load-bearing: srf-6-1 must runtime-read this
  handoff or the Makefile target itself, not just the task's original prompt text.
- **Phases 4–5 (the reshape)** should preserve the `self::DOMAIN` (or equivalent) domain
  reference style in whatever shape they land on (array-returning functions / closures)
  — the extraction pipeline built here already accounts for it via `--ignore-domain` and
  does not require the reshape to switch to inline literal domains. If the reshape *does*
  ever move to inline literal domain strings, that is compatible too (already proven
  extraction-safe under `--ignore-domain`) but not required.
- **DocsLinks.php** was confirmed (via grep) to contain zero `__()`/`_e()`/gettext calls
  — it returns plain URL strings, not translatable content — so it contributes 0 msgids
  to either baseline. Phase 3 (DocsLinks reshape) will not need to touch the `.pot`
  pipeline built here.

## Lessons applied

- **`schema-generation-invariant`**: Both `.pot` baselines were produced exclusively by
  running the make-pot target (twice, to prove idempotence) — never hand-edited. When
  the initial invocation's output looked wrong (8 msgids instead of ~108), the fix was
  applied to the make-pot invocation (`--ignore-domain`, `--exclude=dist`), never to the
  `.pot` file itself or to `Strings.php`.
- **`spec-assumption-verification`**: The task's runtime-read claim "the plugins have no
  build-output tree to exclude" was verified against the real plugin directory tree
  (found `dist/`, gitignored, content-hashed) rather than trusted, and the invocation was
  corrected before the baseline was committed.
- **`test-failures-never-out-of-scope`**: Ran the full `make test` gate (both suites)
  after all changes — free 600 tests / 1911 assertions / 1 skipped, pro 281 tests / 1382
  assertions, 0 failures — confirming the composer.json `scripts` block additions and
  Makefile target introduced no regressions.
- **`out-of-scope-validation`**: The `self::DOMAIN` extraction failure could have been
  treated as an out-of-scope blocker requiring a paused hand-off to a human decision
  (since it touches the spec's core premise). Instead, per
  `discovery-first-scope-expansion-vs-phase-boundary-deferral`, it was fixed in scope
  because the fix lives entirely inside this task's own deliverable (the make-pot
  invocation) and does not require touching `Strings.php` or any boundary the task
  forbids — no scope expansion was actually needed, just a corrected invocation.
- **`handoff-runtime-read`**: Read `srf-2-1`'s `progress/session-004.md` and the spec's
  research file (`string-registry-spec-time-verification.md`) at runtime rather than
  assuming; the research file's smoke-tests used literal-domain probes only and did not
  cover the `self::DOMAIN` class-constant pattern, which is why this was not caught at
  spec-creation time.

## Validation summary

- `composer validate --no-check-all`: valid for both plugins (in-container).
- `node -e "JSON.parse(...)"`: valid for both `composer.json` files.
- `make test`: free 600 tests / 1911 assertions / 1 skipped (baseline-consistent with
  srf-2-1); pro 281 tests / 1382 assertions, 0 failures. No regressions.
- Idempotence: two `make make-pot` runs (1s apart) produced byte-identical `.pot` files
  for both plugins (`diff` returned zero output both times).
- `git status --short` after all work: only `Makefile`, both `composer.json` files
  (modified), and both `languages/` directories (untracked, new) appear — no
  `Strings.php`, `DocsLinks.php`, `composer.lock`, or other source files touched.
