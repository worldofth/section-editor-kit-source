# Walkthrough Environment & Section-Authoring Reference (ds-5-1)

Static context for the "your first section" live validation and the Core Concepts /
Getting Started prose. Everything here is assembled from `config/commands.json`, the
docs-site project plan (Phase 5), the worked `starterkit-classic` theme, and the
agent-browser reference so you do not have to reassemble it from scattered sources.
Line/path references reflect task-creation-time state — verify against the live files at
runtime (the theme is a committed fixture and may have drifted).

## The free showcase stack (the live validation target)

The getting-started walkthrough is validated against the **free** showcase, which is the
lowest-friction target: `starterkit-classic` is plain PHP with no build step.

- Domain: `free.sek.dev.tom-hopkins.com`
- Admin URL: `https://free.sek.dev.tom-hopkins.com/wp/wp-admin/`
- Login URL: `https://free.sek.dev.tom-hopkins.com/wp/wp-login.php`
- New-page URL: `https://free.sek.dev.tom-hopkins.com/wp/wp-admin/post-new.php?post_type=page`
- Credentials: `admin` / `admin` (from `config/commands.json` `wordpress.free.credentials`)

Bring the stack up **one stack at a time** (avoid the shared-docker race):

```
make up SITE=free              # bring the free stack up
make isAccessible SITE=free    # confirm the site is reachable before browsing
make permalinks SITE=free      # flush rewrite rules (pretty permalinks) after bring-up
make ps SITE=free              # confirm containers; php_cli container is sek_free_php_cli
```

`make permalinks` REQUIRES `SITE=free` here. The Makefile defaults `SITE ?= premium`, so a
bare `make permalinks` flushes rewrite rules on the premium stack — leaving free's
`permalink_structure` unset, which 404s every `/wp-json/` REST call and pretty-permalink
front-end URL the walkthrough exercises. Always pass `SITE=free` for the free-stack flush.

wp-login flow (from `config/commands.json` `browser-testing.wp-login-flow`): navigate to
the login URL, fill username with `admin`, fill password with `admin`, submit, then
navigate to the target admin page.

## Demo content seeding (no WP-CLI wrapper ships)

Demo content ("Fieldwork") is seeded by an **admin button**, not a WP-CLI command. The
seam is `admin_post_sek_import_demo` wired in the free plugin (`AdminPages.php`, wired at
`section-editor-kit.php`). If the showcase page/content is not already seeded, use the
Import-Demo admin button in the SEK admin UI. Confirm whether seeding is needed before
assuming it; the free showcase is usually already seeded.

## The section-authoring contract (what "your first section" teaches)

A section is a `blocks/<handle>.yaml` config + `blocks/<handle>.php` template pair,
registered by adding the handle to a `sections:` list in a post-type config, with the
theme opted in via `.sek.yml`. The worked example that ships in the theme is the **hero**
section — read it as your exemplar and cite it in the walkthrough prose.

### Worked exemplar — `hero.yaml` (config)

`site/web/app/themes/starterkit-classic/blocks/hero.yaml`. The load-bearing shape:

```yaml
label: Hero
handle: hero
templatePath: blocks.hero
category: content
icon: layout
description: Full-bleed split hero — ...
fields:
  - label: Headline
    handle: headline
    type: text
    validation:
      - type: required
        message: Headline is required
  # ... more fields (eyebrow, intro wysiwyg, backdropImage image, primaryCta link,
  #     sectionPadding block-padding, sectionId hidden) ...
```

Key facts to teach: `handle` is the block handle (must match the file basename and the
registration entry); `templatePath` is the dotted path to the PHP template (`blocks.hero`
→ `blocks/hero.php`); each field has a `label`, `handle`, `type`, and optional
`description`, `validation`, and type-specific `options`.

### Worked exemplar — `hero.php` (template)

`site/web/app/themes/starterkit-classic/blocks/hero.php`. Load-bearing render facts to
teach:

- The template receives `$data` (field values keyed by field `handle`) and `$sekAttr`
  (an attribute string the section's root element MUST echo for live-preview targeting):
  `<section ... <?= $sekAttr ?>>`.
- Field values are read defensively: `$data['headline'] ?? ''`.
- Output helpers: `sek_text()` for text/wysiwyg values, `sek_image()` for image
  attachment ids, `icon()` for icon symbol names. `esc_html()` for plain attribute values.
- The template guards `if (! defined('ABSPATH')) { exit; }` at the top.

### Registration site — `main.yaml`

`site/web/app/themes/starterkit-classic/config/post-types/main.yaml`. The section handles
are registered under a nested `tabs → tab → sections` path — this is the exact edit site
for adding a throwaway handle:

```yaml
fields:
  - label: Page Layout
    handle: page_tabs
    type: tabs
    fields:
      - label: Content
        handle: content_tab
        type: tab
        fields:
          - label: Page Sections
            handle: content
            type: sections
            sections:
              - hero
              - feature-highlights
              # ... existing handles ...
              - callout
```

To register a new section, append its handle to that `sections:` list (path
`page_tabs.content_tab.content`). The list is an allowlist scoped to the **active theme**
— only handles whose `blocks/<handle>.yaml` exists in this theme resolve.

`main.yaml` is the post-type config for the **`page`** post type (the file basename maps
to the post-type slug; `main` is the default/fallback config the `page` editor loads). So
when the walkthrough says "open the editor," edit a **Page** (`.../post-new.php?post_type=page`
or an existing demo Page) — that is the editor whose add-section picker reflects this
`sections:` list. Do not go looking for a "main" post type; there isn't one.

### Theme opt-in — `.sek.yml`

`site/web/app/themes/starterkit-classic/.sek.yml`:

```yaml
postTypes: config/post-types
sections: blocks
```

`sections: blocks` points SEK at the `blocks/` directory for section configs;
`postTypes: config/post-types` points at the post-type config directory. `preview: true`
in `main.yaml` enables live preview (free).

### Prerequisites the getting-started prose MUST state

Theme active, `.sek.yml` present, plugin active, post-type configured, docker up +
`make permalinks` flushed, Fieldwork demo seeded. These are the stated prerequisites; the
walkthrough assumes no hidden ones (this is exactly what AVL row A4 tests).

## agent-browser capture / interaction discipline (from commands.json + memory)

- `agent-browser set media reduced-motion` FIRST, once at session start (before any
  navigate/screenshot), and re-confirm after any `agent-browser close`.
- `agent-browser snapshot -i` before interacting; use `@ref` from the snapshot — NEVER
  pass label text to click/fill.
- Screenshots: `agent-browser screenshot --full <ABSOLUTE-output-path>` — the `--full`
  (alias `-f`) flag comes BEFORE the path. NEVER `--full-page` (invalid flag, silent
  failure, no file written). NEVER a repo-relative path (fails silently against the
  browser session cwd). Save under `handoffs/screenshots/` with an absolute path.
- `agent-browser close` before restarting to avoid stale sessions.
- Scope wysiwyg snapshots with `-s '#wp-wysiwyg-{editor-id}-wrap'` to keep the tree small
  enough to avoid strict-mode violations from common labels (Code / Visual / Insert).

## Fixture isolation — the hard revert rule (lesson: fixture-isolation-for-round-trip-tests)

The `starterkit-classic` theme is a **committed shipped fixture**. The walkthrough writes
a throwaway section to disk (the `blocks/<handle>.yaml` + `blocks/<handle>.php` pair and
the `main.yaml` handle registration). This is the browser-path corruption the lesson
guards: reaching a render target that writes to the committed fixture.

Procedure:

1. Author the throwaway section under a clearly-throwaway handle (e.g. `docs-demo`) — a
   handle NOT already in the theme's `blocks/` set. Confirm it is not an existing handle
   before writing.
2. Register it by appending the handle to `main.yaml`'s `page_tabs.content_tab.content`
   `sections:` list.
3. Run the live validation (author values in the editor, confirm it appears in the
   add-section picker and renders on the front end).
4. **Hand-revert every fixture edit** via Read+Edit: delete the throwaway
   `blocks/<handle>.yaml` and `blocks/<handle>.php`, and remove the handle line from
   `main.yaml`. Do NOT rely on `git checkout` — the destructive-git classifier will deny
   it; revert by editing the files back to their prior state by hand.
5. After reverting, confirm `git status --porcelain site/web/app/themes/starterkit-classic/`
   is empty. Record the before/after in `handoffs/validation-evidence.md`.

Do NOT author the throwaway section into an existing shipped block, and do NOT leave the
registration line in `main.yaml`. A lingering edit corrupts the committed fixture in
history — the exact incident the lesson exists to prevent.

## Live-repro tool discipline (lesson: live-user-reproductions-belong-to-agent-browser-not-playwright)

The walkthrough validation is an **agent-browser** job, run in the main conversation
thread. Do NOT author a Playwright spec inside this task to reproduce it — a synthetic
Playwright fixture would drift from the live theme shape and burn iterations on fixture
mechanics. If a regression spec for section authoring is ever wanted, it is a separate
downstream task against a synthetic fixture, not part of ds-5-1.
