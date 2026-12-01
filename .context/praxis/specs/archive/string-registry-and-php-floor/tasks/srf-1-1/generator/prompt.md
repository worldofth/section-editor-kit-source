# Generator: srf-1-1 — Version-floor headers + readme.txt (both plugins); reconcile stale free Version

You are a generator implementing the compatibility floor for the Section Editor Kit plugins. Your job is to declare a PHP/WordPress version floor in both plugin main files, add a standard `readme.txt` to each plugin, and reconcile the free plugin's stale `Version` header — all header/config/text edits, no runtime logic. Working directory: `/data/projects/wp-component-editor/`.

## Why this task exists

The shipped code already uses PHP 8.0+ language features (constructor promotion, `match`, union return types) but declares **no** `Requires PHP` header, so a site on PHP 7.4 can activate the plugin through the normal WordPress zip/admin install and immediately fatal. `composer.json` pins `>=8.2`, but composer constraints only gate Composer installs, not admin installs. Declaring `Requires PHP: 8.2` (and `Requires at least: 6.7`) in the plugin headers closes that gap gracefully — WordPress core's `validate_plugin_requirements()` blocks activation with a readable message instead of a fatal. This is an independent must-fix; it does not depend on the registry-reshape work in later phases.

## What to do

There are three edits plus two new files. Read each target file with the Read tool before editing it.

### 1. Free plugin main file — `site/web/app/plugins/section-editor-kit/section-editor-kit.php`

The header is a WordPress plugin header block (a `/** ... */` comment at the top with `Key: value` lines). Two changes inside that block:

- **Add the two core version-floor headers** immediately after the `Text Domain: section-editor-kit` line:
  ```
   * Requires PHP:      8.2
   * Requires at least: 6.7
  ```
  Match the surrounding lines' ` * ` comment-continuation prefix and the alignment style already used in the block.
- **Reconcile the stale `Version` header**: change `Version:     1.0.0` to `Version:     1.1.0` so the header agrees with the `SEK_VERSION` constant (defined as `'1.1.0'` further down the file). Preserve the existing whitespace/alignment after `Version:`.

Locate both sites by their `Text Domain:` / `Version:` / `define('SEK_VERSION', ...)` markers, not by hardcoded line numbers.

### 2. Pro plugin main file — `site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php`

- **Add the two core version-floor headers** immediately after the `Text Domain: section-editor-kit-pro` line, matching the block's ` * ` prefix and the wider `Key:` alignment this file uses:
  ```
   * Requires PHP:       8.2
   * Requires at least:  6.7
  ```
- **Add a one-line distinguishing comment** so a future reader does not conflate the two real WP-core headers you just added with the plugin's existing **custom, non-core** headers `SEK requires at least:` and `SEK tested up to:` (these are documentary; WP core ignores them). Place a short comment line inside the header block that makes the distinction explicit — for example, a ` * ` comment line noting that `Requires PHP` / `Requires at least` are core headers enforced by WordPress at activation, whereas the `SEK ...` headers are custom and documentary. Keep it to one line and keep it inside the header comment block.

Do **not** change the pro plugin's `Version: 1.0.0` header: it already agrees with `SEK_PRO_VERSION = '1.0.0'`. Only the free plugin's `Version` was stale.

### 3. New file — `site/web/app/plugins/section-editor-kit/readme.txt`

Author a standard WordPress-plugin `readme.txt` header block (the developer.wordpress.org readme.txt standard — there is no in-repo precedent, so this is net-new). Include at minimum a plugin-name title line, `Requires at least: 6.7`, `Requires PHP: 8.2`, `Tested up to:` (a current WordPress version — `6.7` is acceptable), `Stable tag: 1.1.0` (agreeing with the reconciled free `Version` and `SEK_VERSION`), `License: GPL-2.0-or-later`, `License URI: https://www.gnu.org/licenses/gpl-2.0.html`, and a short description matching the plugin's existing `Description:` header. A minimal but valid readme header is the goal — do not invent changelog history or FAQ content beyond a short `== Description ==` section.

### 4. New file — `site/web/app/plugins/section-editor-kit-pro/readme.txt`

Same standard readme.txt shape for the pro plugin, with `Stable tag: 1.0.0` (agreeing with the pro `Version` / `SEK_PRO_VERSION`), the same `Requires at least: 6.7` / `Requires PHP: 8.2` / `Tested up to:` floor, and a description matching the pro plugin's `Description:` header.

## Runtime-read list

Read these before editing. Line numbers are advisory — locate each edit site by its structural marker.

- `site/web/app/plugins/section-editor-kit/section-editor-kit.php` — the free header block (locate `Text Domain:` and `Version:`) and the `define('SEK_VERSION', '1.1.0')` constant that `Version` must agree with.
- `site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php` — the pro header block (locate `Text Domain:`, the existing `SEK requires at least:` / `SEK tested up to:` custom headers, and `SEK_PRO_VERSION`).
- `.context/praxis/research/string-and-value-registry-management-research.md` — **reference only.** The floor decision (why 8.2, why graceful gating) and the double-gate resolution (the new `Requires PHP` core header and the pro plugin's existing runtime `SEK_PRO_REQUIRES_SEK_VERSION` gate are orthogonal — one enforced by WP core at activation, the other at `plugins_loaded` runtime — so they cannot conflict or double-gate) are summarised in this prompt. Read the file only if you need the full derivation before writing the distinguishing comment or the readme copy.

## Boundaries

- Header, comment, and readme text only. Do **not** touch any PHP runtime logic, hooks, class bodies, or constants other than the free `Version` header line.
- Do **not** create a `languages/` directory or any `.pot` file — that is Phase 2's work, not this task.
- Keep the edits minimal and surgical. Do not reformat the surrounding header blocks beyond the lines you are adding or changing.

## Verification before you hand off

- The free header shows `Version: 1.1.0`, `Requires PHP: 8.2`, `Requires at least: 6.7`, and these agree with `SEK_VERSION` and the free `readme.txt` `Stable tag`.
- The pro header shows `Requires PHP: 8.2`, `Requires at least: 6.7`, an unchanged `Version: 1.0.0`, and a one-line comment distinguishing the core headers from the custom `SEK ...` headers; the pro `readme.txt` `Stable tag` is `1.0.0`.
- Both new `readme.txt` files exist at the two plugin roots and parse as standard readme headers.
- Note in your handoff that `tests/DocsLinksTest.php` already asserts `SEK_VERSION === '1.1.0'`, so the free `Version` reconciliation does not require any test change; run a quick `rg -n "SEK_VERSION" site/web/app/plugins/section-editor-kit/tests/DocsLinksTest.php` to confirm the assertion is on the constant (unaffected by the header edit), not the header.

## Output

After completing all edits, write your result using the generator-result handoff format defined in `.context/praxis/templates/handoff/generator-result.md`. Record every file changed or created, and note the "static context declined" decision for the two plugin main files (canonical project files read at runtime rather than staged as snapshots).

After the implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
