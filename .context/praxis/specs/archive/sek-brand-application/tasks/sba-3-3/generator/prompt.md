# Generator Prompt — sba-3-3: PHP Strings Consolidation + CLI Strings Module

You are a generator implementing the PHP and CLI halves of the Phase 3 strings extraction for the sek-brand-application spec. You consolidate both plugins' user-facing copy into a per-plugin strings store with consistent text domains, and create `cli/lib/strings.js` for the CLI's USAGE blocks, prompts, and errors. Byte-identical strings, tests in lockstep — the same extraction contract as the TS-side tasks, adapted to the gettext world.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## Step 1 — Read These First (runtime-read list)

The `context` array is empty by design. Read every file below at session start; live files are authoritative over prompt excerpts. Locate code by identifier, not line number — the research's line references are pre-rename snapshots and WILL have drifted.

- **Predecessor read (prescribed lesson `cross-category-schema-parity-via-predecessor-read`, latest-wins clause):** Glob `.context/praxis/specs/sek-brand-application/tasks/sba-3-2/handoffs/generator-result-*.md`, read the highest-numbered file (its "Schema parity record" section especially), then read one landed TS module (`src/strings/editor.ts` or an admin `strings.ts`). sba-3-2 is your most recent precedent; what you mirror is the NAMING convention (meaning-based keys, e.g. `configSaved`, not `notice1`) — the store SHAPE deliberately differs on your side (see the pre-pinned architecture below), which is the spec's two-per-language-store design, not drift.
- `.context/praxis/research/sek-strings-surface.md` — § PHP plugins (i18n posture, the verbatim title/menu/notice inventory), § CLI, § Terminology violations, § Em dashes.
- `.context/praxis/specs/sek-brand-application/spec.md` — § Data Models (PHP store: "per-plugin strings class or array constant with gettext-shaped literals and the plugin's text domain") and § Requirements > Strings.
- sba-2-3's latest generator-result handoff (Glob `tasks/sba-2-3/handoffs/generator-result-*.md`) — it records the `'Section Editor Kit: '` error-prefix convention and which PHPUnit assertions pin it.
- The PHP surfaces before editing: `site/web/app/plugins/section-editor-kit/includes/{AdminPages,ConfigLoader,ConfigFileManager,ConfigFormHandler,AssetLoader,MetaBox,helpers}.php` and `site/web/app/plugins/section-editor-kit-pro/includes/{AdminPages,Bootstrap,AssetLoader}.php` (plus any other includes file your sweeps surface as carrying user-facing copy).
- The CLI surfaces: `cli/bin.js`, `cli/commands/{add-section,add-type,edit-type}.js`, `cli/lib/` (currently `args.js`, `config.js`, `sections.js` — ESM modules; `strings.js` does not exist, you create it), `cli/tests/`.

## Predecessor Output — What Phase 2 and Phase 3 Built

- Post-rename identity (closed at sba-2-3): plugin directories `section-editor-kit` / `section-editor-kit-pro`; namespaces `SEK\` / `SEKPro\`; text domains `'section-editor-kit'` / `'section-editor-kit-pro'`; display names "Section Editor Kit (Pro)"; PHP error-message prefix `'Section Editor Kit: '` (in ConfigLoader, ConfigFileManager, AssetLoader, helpers.php — pinned by PHPUnit assertions in `ConfigFileManagerTest.php`); CLI binary `sek`, config file `.sek.yml`.
- Current i18n posture (verify at runtime): the free plugin's `esc_html__()` calls mostly OMIT the text domain (e.g. `esc_html__('Sections')` in AdminPages.php) — only `ConfigFormHandler.php:112` passes it; the pro plugin's calls consistently pass `'section-editor-kit-pro'`. Menu/page titles are bare literals in `add_menu_page`/`add_submenu_page` calls, not i18n-wrapped. Neither plugin calls `load_plugin_textdomain` — that stays absent (translation wiring is out of scope; the seam is the deliverable, not the feature).
- sba-3-1/sba-3-2 landed the TS stores. Do not touch `src/**` — your surface is PHP and `cli/`.

## Pre-Pinned Store Architecture (binding invariants, latitude documented)

The one design question that could burn an iteration is answered here:

**Gettext calls live IN the store.** Create a per-plugin `Strings` class (free: `includes/Strings.php`, namespace `SEK`; pro: `includes/Strings.php`, namespace `SEKPro`) whose members return the translated string with the LITERAL inline:

```php
public static function configSaved(): string {
    return __('Config saved successfully.', 'section-editor-kit');
}
```

The literal-inside-`__()` shape is the load-bearing invariant: gettext extraction tools (`.pot` generation, if ever wired) parse literals, not variables — a store of plain strings wrapped in `__()` at call sites would break the seam this architecture exists to hold open. Static methods (not constants) because `__()` is a runtime call. Interpolated messages become parameterised methods using `sprintf` with the placeholder inside the literal (`__('Global Sections feature is disabled because global.yaml is invalid: %s', '...')`), which is also the gettext-canonical shape.

**Escaping stays at output call sites.** The store returns unescaped translated strings; each echo site applies its own context-appropriate escape: `esc_html(Strings::configSaved())`, `esc_attr(...)` where attribute context demands it. Existing `esc_html__('x', 'd')` call sites therefore split into `esc_html(Strings::x())`. Never bake `esc_html` into the store — escape choice is a property of the output context, not the string.

You have latitude on member naming and file organisation within these invariants; if you conclude a structurally different shape fits better (e.g. a return-array `strings.php` — the spec allows it), the two invariants above still bind, and you document the choice and reasoning in your handoff's schema parity record.

## Extraction Scope — PHP

In scope: user-facing copy in both plugins — menu/page titles in `add_*_page()` registrations, admin notices (success and error echoes in ConfigLoader, ConfigFileManager, ConfigFormHandler — `Config saved successfully.`, the `.sek.yml created successfully…` family, `Global section saved.`, the `global.yaml is invalid` notice), list-table headers and empty states (`Sections`, `Add New`, `Handle`, `Label`, `No section configs found.`, the Content-Types page equivalents), pro admin-page copy, and Bootstrap's version-guard notice.

Text-domain consistency is part of this task: every `__()`/`esc_html__()`/`esc_attr__()`-family string that moves onto the store gets the plugin's canonical domain (`'section-editor-kit'` free, `'section-editor-kit-pro'` pro). Most free-side calls currently omit the domain (falling to WP-core `'default'` translations); giving them the plugin domain is the required behaviour and byte-identical in English. THE F1 HAZARD (sba-2-1's blocking finding): display strings and text-domain arguments drift when edited separately — every store member carries both its literal and its domain in one edit; never split them.

Disposition calls, recorded in the sweep table: exception messages and error-prefixed strings (the `'Section Editor Kit: '` family) are operator-facing — move them to the store or leave them in place per your judgement, but the prefix convention and the exact strings PHPUnit pins must survive byte-identically either way (read `ConfigFileManagerTest.php`'s assertions before deciding). Log-only output (`error_log`) is dev-facing and out of scope.

## Extraction Scope — CLI

Create `cli/lib/strings.js` (ESM, matching the existing `cli/lib/` modules). Move onto it: the four USAGE template literals (`cli/bin.js`, `cli/commands/add-section.js`, `add-type.js`, `edit-type.js` — each currently a module-level `USAGE` const), interactive prompt strings, and user-facing error messages across `bin.js`, `commands/`, and `lib/`. Flat const object plus functions for interpolated messages, mirroring the TS stores' naming conventions.

Dispositions: the generated Blade template content in `add-section.js` (~line 105) is emitted FILE CONTENT, not console copy — extract or leave per judgement, but its bytes (including its em dash) do not change; record the call. `console.log/error` calls stay — their string arguments move.

## Byte-Identity Contract

Zero copy changes, one phase before the voice pass:

- Copy, never retype. `Usage: sek <command>` and every USAGE block byte-identical (the CLI tests assert them).
- "Content Types" vocabulary in the free admin (menu label, `No content type configs found.`, `Create New Content Type`, and the `Post-Types Directory` inconsistency at the setup form) stays EXACTLY as written — reconciling the hyphenation and the post-type vocabulary shift is sba-7-1's, and so is the CLI help's "section component" phrasing.
- Adding a text domain is an argument change, not a copy change — the literal itself never varies.
- PHPUnit and CLI-test assertions keep pinning the same output strings; where a test imports or constructs differently because of the store, update it in the same diff without weakening assertions.

## Removal Discipline (refactors-replace)

Once a string moves to the store, the inline literal is gone — no dual copies. Post-extraction self-signalling sweeps:

```bash
rg -n "esc_html__\(|esc_attr__\(|[^_a-zA-Z]__\(" site/web/app/plugins/section-editor-kit/includes/ --glob '!**/Strings.php' ; echo "SWEEP_DONE exit=$?"
rg -n "esc_html__\(|esc_attr__\(|[^_a-zA-Z]__\(" site/web/app/plugins/section-editor-kit-pro/includes/ --glob '!**/Strings.php' ; echo "SWEEP_DONE exit=$?"
rg -n "const USAGE" cli/bin.js cli/commands/ ; echo "SWEEP_DONE exit=$?"
```

Every surviving hit gets a disposition row (candidate / decision / reason) in the handoff sweep table. Bare-literal JSX-equivalent (echoed HTML strings) has no single greppable shape — rely on your per-file read of the named surfaces plus the test suites.

## How to Work

Default to action. Read each file before editing. Batch independent Reads/Edits. Prefer surgical Edits. Keep it minimal: no reformatting, no refactoring of surrounding PHP, no capability/nonce/sanitisation changes, no `load_plugin_textdomain` or `.pot` wiring, no speculative store entries.

If extraction surfaces a genuine blocker (a string that cannot move without behaviour change, a test that pins an implementation detail the store breaks), surface it in the handoff rather than working around it silently.

**On retry attempts:** previous changes are on disk unstaged. Run `git diff` first, read the evaluator's findings, make targeted fixes — do not start from scratch. Fix all validation errors, even pre-existing ones (test failures are never out of scope).

## Boundaries

You do not run the full validation gates as a verdict (scoped self-checks while working are fine — note `make test` needs the Docker stack; if it is down, surface that rather than starting infrastructure yourself unless the check is quick and idempotent, e.g. `make up SITE=free`). You do not write progress entries or update task status. You do not stage or commit. You do not spawn sub-agents.

## Output Format

Write your result following `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — both Strings classes, the CLI module, coverage per surface.
2. **Files changed** — every file, brief note each.
3. **Schema parity record** — the naming conventions mirrored from the TS stores (cite what you read), the pre-pinned architecture as realised, and any documented divergence with reason.
4. **Sweep table** — per-surface sweep results with per-hit dispositions, including the error-prefix and Blade-template calls.
5. **Deviations** — genuine departures only (a different store file shape within the binding invariants is a documented choice in the parity record, not automatically a deviation).
6. **Lessons applied** — the task's `lessons` array is `[refactors-replace, cross-category-schema-parity-via-predecessor-read]`. Enumerate each id verbatim with the concrete edits/reads it shaped. Name load-bearing universal lessons too.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction, not what you implemented.
