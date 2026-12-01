# Capture environment — static context for ds-4-2

This file consolidates the docker bring-up, demo-seeding, premium-build, and agent-browser command
surface for the first capture pass. It is assembled from `.context/praxis/config/commands.json`,
`.context/praxis/research/docs-site-research.md` §2–§3, and
`.claude/skills/agent-browser/references/commands.md`. Where this file and those sources disagree, the
live sources win — re-read them if a command fails. Working directory: `/data/projects/wp-component-editor/`.

## The two showcase stacks

Two independent docker stacks under `docker/`, driven by the root Makefile (`SITE ?= premium`):

- **Free showcase** — `starterkit-classic` theme (plain PHP, `render_mode => classic`, precompiled
  assets, NO build). URL: `https://free.sek.dev.tom-hopkins.com`. This is the free-download surface.
- **Premium showcase** — `starterkit` theme (Sage/Blade, needs composer install + a vite build). URL:
  `https://sek.dev.tom-hopkins.com`. Hosts the live showcase at `/starterkit-showcase/`; the editor
  page is **post id 4**. This is where the premium admin surfaces are captured.

Both themes render the same "Fieldwork" demo (the canonical multi-section demo page, title "Fieldwork",
slug `starterkit-showcase`).

Admin credentials are `admin` / `admin` for both sites (see `commands.json` `wordpress.free` /
`wordpress.premium`). Login flow: navigate to the site's `login-url`, fill username + password, submit,
then navigate to the target admin page.

## Bring-up (one stack at a time — avoid the shared-docker race)

```
make up SITE=free          # or: make up SITE=premium
make ps SITE=free          # confirm containers healthy
make isAccessible SITE=free # curls the site URL as a reachability pre-check
make permalinks SITE=free  # flush permalinks (needed on fresh installs, else 404s)
```

Container name convention: `sek_<site>_<service>` (e.g. `sek_premium_php_cli`, `sek_free_php_cli`).
Confirm the current topology with `make ps SITE=<site>` before any `docker exec` — do not hardcode
container names beyond the convention.

**Bring one stack up, capture its shots, bring it down (or leave it), then switch stacks.** Running both
concurrently races the shared docker resources. `make up-all` exists but capture one stack at a time.

### Premium theme build (premium stack only)

The Sage/Blade premium theme must be built before it renders:

```
make composer-theme SITE=premium install
make npm SITE=premium run build
```

The free `starterkit-classic` theme ships precompiled assets — no build step.

## Demo content seeding (the "Fieldwork" page)

Demo content is seeded by `DemoImporter`
(`site/web/app/plugins/section-editor-kit/includes/DemoImporter.php`), which ships in the FREE plugin,
is theme-agnostic and idempotent, resolves/creates the `starterkit-showcase` page (title "Fieldwork"),
and seeds tags/author/13 images/3 posts/1 menu plus the `_sek_data` for the showcase page.

**It is invoked via an admin button, NOT WP-CLI** — there is no CLI wrapper. Seed it through the browser:

1. Log into wp-admin.
2. Navigate to the SEK **Sections** list page (the Config Editor admin menu).
3. Find the Demo Content panel (`AdminPages::renderDemoContentPanel()`) and click the **Import Demo**
   button (`admin_post_sek_import_demo`).
4. The importer is idempotent — if the Fieldwork page already exists, it is a no-op / re-import; check
   `isImported()` state via the panel rather than assuming.

On the premium stack the showcase editor page is already seeded at post id 4 (`/starterkit-showcase/`).

## agent-browser command surface (capture-relevant subset)

The binary is `agent-browser` (space-separated verbs, not a subcommand style).

- **Navigate**: `agent-browser open <url>` (aliases `goto`, `navigate`; auto-prepends `https://`).
- **Determinism — set FIRST, before navigating/interacting**:
  `agent-browser set media reduced-motion` (combinable, e.g. `set media light reduced-motion`).
- **Viewport**: `agent-browser set viewport 1920 1080` (set the manifest's recorded viewport).
- **Snapshot before interacting**: `agent-browser snapshot -i` (interactive elements only; then act on
  `@ref` handles — never pass label text to click/fill). Scope with `agent-browser snapshot -s '#selector'`
  (REQUIRED for wysiwyg/TinyMCE fields — scope to `#wp-wysiwyg-<editor-id>-wrap` to avoid strict-mode
  violations from common labels like Code/Visual/Insert matching multiple elements).
- **Screenshot**: `agent-browser screenshot --full <ABSOLUTE-path>` — the `--full` (alias `-f`) flag
  comes BEFORE the path and enables full-page capture; for a scoped shot omit `--full` and pass a
  selector-scoped capture per the reference. The output path MUST be absolute (a repo-relative path
  fails silently, exit 1, no file written). NEVER use `--full-page` (invalid flag → CSS-parse error, no
  file written). Capture to an absolute path, then move/confirm the file lands at the manifest's recorded
  `path` under `docs-site/src/assets/screenshots/`.
- **Interact**: `agent-browser click @e1`; `agent-browser fill @e2 "text"` (clears then types);
  `agent-browser drag @e1 @e2` (useful for reorder/drag-handle shots); `agent-browser find role button
  click --name "Import Demo"` (semantic locator).
- **Wait**: `agent-browser wait --load networkidle`.
- **Close**: `agent-browser close` — always close before restarting to avoid a stale session.

Screenshots default-save under `/run/user/1000/agent-browser/tmp/screenshots/` when no path is given;
always pass an ABSOLUTE path so the file lands where you intend, then reconcile to the manifest `path`.

## Capture discipline (load-bearing, do not skip)

- `set media reduced-motion` FIRST — motion-gated UI is non-deterministic otherwise (the project's
  determinism rule; humans see motion live, captures must not).
- Absolute output paths only (repo-relative fails silently).
- `snapshot -i` before interacting; `-s` scope for wysiwyg.
- Live-site reproductions are an agent-browser job, NOT Playwright (lesson
  `live-user-reproductions-belong-to-agent-browser-not-playwright`). Author no Playwright spec in this
  task.
