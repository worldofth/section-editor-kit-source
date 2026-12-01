---
title: "First-Run Install Flow: Empty State → Confirm → Install → Render → Remove"
type: flowchart
status: implemented
created: 2026-10-05
updated: 2026-11-25
spec: plugin-directory-submission
tasks: [pds-2-1, pds-2-2, pds-2-3, pds-2-4, pds-2-5, psl-2-6]
changelog:
  - date: 2026-10-05
    reason: "Initial creation by the pds-2-5 documentation step. Captures the Phase 2 first-run install surface end to end: the unconfigured empty state, StarterInstaller::plan(), the hidden sek-starter-install confirmation screen (install and remove modes), the admin_post handlers, DemoImporter with DemoDescriptor::starter(), the classic front-end render through sek-starter-template.php and sek_render_sections(), the preview honouring the assigned page template, and removal. Node names are taken from the code as it stood at pds-2-5."
  - date: 2026-10-05
    reason: "pds-2-review review-fix: the manifest records themeName (the target dir's theme, read back by every screen and notice through StarterInstaller::installedThemeName()) instead of stylesheet, and pagePhp.originalSha1 (uninstall restores page.php only from an intact backup); the blocked branch shows the blockers and manual setup only; the page.php edit is not offered when the active child theme has its own page.php; a no-manifest removal that deletes nothing redirects to starter_remove_nothing."
  - date: 2026-11-25
    reason: "Phase 2 prefix rename: identifiers renamed (psl-2-6). Eight identifier spans in the diagram body moved to their sekeditor forms (the install-screen slug, the render function and the other renamed names); the flowchart structure and every node id are unchanged. The creation entry above keeps the old names as written when it was true. Mermaid render not run (render left to the main thread)."
---

# First-Run Install Flow: Empty State → Confirm → Install → Render → Remove

This diagram captures how the free plugin lets a user with an unconfigured classic theme install two self-contained demo sections and a demo page, see them render on the front end and in the live preview, and remove everything again. It spans five tasks: pds-2-1 bundled the `starter/` tree, pds-2-2 made classic rendering the default and added `sekeditor_render_sections()`, pds-2-3 added `StarterInstaller` (the codebase's only `WP_Filesystem` writer), pds-2-4 parameterised `DemoImporter` with `DemoDescriptor`, and pds-2-5 wired the admin screens and handlers.

Two constraints shape the flow. Nothing is written until the user confirms a screen that itemises every change. And every handler outcome ends in a redirect, because the bootstrap `ConfigLoader` is built before the handler runs and cannot see config files written during the same request.

## Install: empty state to configured Sections page

```mermaid
flowchart TD
    EMPTY["Sections page, unconfigured theme<br/>AdminPages::renderEmptyState()<br/><em>Install demo sections card<br/>(only when an installer is injected)</em>"]
    KEPT["Kept-files state<br/><em>manifest matches theme,<br/>pageId(starter) = 0</em><br/>card links to remove mode"]
    SCREEN["Hidden screen sekeditor-starter-install<br/>AdminPages::renderStarterInstallPage()"]
    PLAN["StarterInstaller::plan()<br/><em>items, pagePhpEditOffered, blockers</em>"]
    BLOCKED["Blocked branch<br/>blocker reasons from Strings only,<br/>no intro, no item list, no Confirm"]
    CREATE["renderCreateConfigForm()<br/>+ manual setup line + docs link<br/><em>existing create-config path</em>"]
    CONFIRM["Confirmation screen<br/>intro names targetThemeName(),<br/>itemised plan list,<br/>unchecked page.php box only if offered,<br/>Confirm + Cancel"]
    POST["POST action=sekeditor_install_starter<br/><em>nonce + manage_options</em>"]
    HANDLER["DemoContentHandler::handleInstallStarter()<br/><em>catches Throwable</em>"]
    INSTALL["StarterInstaller::install(editPagePhp)"]
    WRITES["WP_Filesystem writes<br/><em>starter/sek.yml to theme .sek.yml,<br/>sections/, post-types/,<br/>sek-starter-template.php</em>"]
    PAGEPHP["optional: page.php.sek-backup<br/>+ guarded page.php edit"]
    MANIFEST["manifest option sekeditor_starter_install<br/><em>themeName, files + sha1, createdDirs,<br/>pagePhp (originalSha1, editedSha1)</em>"]
    IMPORT["DemoImporter::import(DemoDescriptor::starter())<br/><em>bundled ConfigLoader(starter, 'sek.yml')<br/>page + hero image, _wp_page_template meta,<br/>marker value 'starter'</em>"]
    RECORD["StarterInstaller::recordPageId(pageId)<br/><em>display-only</em>"]
    ROLLBACK["rollBackStarterInstall()<br/><em>remove(starter) then uninstall()</em>"]
    REDIRECT["redirectWithNotice()<br/>starter_installed / starter_install_error<br/><em>fresh request so ConfigLoader<br/>sees the new .sek.yml</em>"]
    CONFIGURED["Configured Sections page<br/>Demo sections panel: View / Remove<br/><em>showcase Import hidden while isInstalled()</em>"]

    EMPTY -->|"Review the changes"| SCREEN
    EMPTY -.->|"kept-files state"| KEPT
    SCREEN --> PLAN
    PLAN -->|"blockers non-empty<br/>(read-only dir, block theme,<br/>already-installed, ...)"| BLOCKED
    BLOCKED --> CREATE
    PLAN -->|"no blockers"| CONFIRM
    CONFIRM -->|"Confirm and install"| POST
    POST --> HANDLER
    HANDLER --> INSTALL
    INSTALL --> WRITES
    WRITES --> PAGEPHP
    PAGEPHP --> MANIFEST
    INSTALL -->|"ok: false<br/>(errors, failed)"| REDIRECT
    MANIFEST -->|"ok: true"| IMPORT
    IMPORT -->|"page created"| RECORD
    IMPORT -->|"throws, or no page id"| ROLLBACK
    ROLLBACK --> REDIRECT
    RECORD --> REDIRECT
    REDIRECT --> CONFIGURED

    classDef admin fill:#f0f4ff,stroke:#3b82f6,stroke-width:2px,color:#1e3a5f
    classDef service fill:#ecfdf5,stroke:#059669,stroke-width:2px,color:#064e3b
    classDef gate fill:#fff7ed,stroke:#ea580c,stroke-width:2px,color:#9a3412
    classDef state fill:#fef9c3,stroke:#ca8a04,stroke-width:1px,color:#713f12

    class EMPTY,KEPT,SCREEN,CONFIRM,CREATE,CONFIGURED admin
    class PLAN,INSTALL,WRITES,PAGEPHP,IMPORT,RECORD,HANDLER,POST,REDIRECT service
    class BLOCKED,ROLLBACK gate
    class MANIFEST state
```

## Render, preview and removal

```mermaid
flowchart TD
    subgraph front ["Front end"]
        direction TB
        REQ["GET /sek-starter-demo/"]
        TPL["theme/sek-starter-template.php<br/><em>_wp_page_template meta on the demo page</em>"]
        TAG["sekeditor_render_sections()<br/><em>includes/helpers.php</em>"]
        RP["SectionRenderService::renderPage(postId)<br/><em>classic default render mode</em>"]
        OUT["div data-sek-sections<br/>sek-starter-hero + sek-starter-features<br/><em>'' when no sections, so theme falls back to the_content()</em>"]
        REQ --> TPL --> TAG --> RP --> OUT
    end

    subgraph preview ["Editor live preview"]
        direction TB
        PREQ["POST /sekeditor-preview/{id}/full<br/>then /fragments"]
        PC["PreviewController::renderClassicTemplate()<br/><em>candidates: assigned slug, page.php,<br/>singular.php, index.php</em>"]
        PSAME["same template as the live page<br/><em>sekeditor_render_sections() in preview context:<br/>empty wrapper kept, section ids in markup</em>"]
        PFRAG["fragment swap keyed by section id<br/><em>no iframe reload</em>"]
        PREQ --> PC --> PSAME --> PFRAG
    end

    subgraph removal ["Removal"]
        direction TB
        RSCREEN["sekeditor-starter-install mode=remove<br/><em>itemises manifest: files, dirs, page.php restore, demo page</em>"]
        RPOST["POST action=sekeditor_remove_starter<br/><em>nonce + manage_options</em>"]
        UNINST["StarterInstaller::uninstall()<br/><em>hash-checked deletes (edited files kept),<br/>page.php restored only from a backup<br/>matching originalSha1,<br/>empty created dirs removed, manifest deleted</em>"]
        MISMATCH["theme-mismatch or filesystem-init-failed<br/><em>stop: nothing removed,<br/>notice names recorded theme</em>"]
        RM["DemoImporter::remove(DemoDescriptor::starter())<br/><em>demo page + attachment by marker 'starter',<br/>runs even when files were kept</em>"]
        RREDIR["redirectWithNotice()<br/>starter_removed (kept files listed)"]
        RNOTHING["redirectWithNotice()<br/>starter_remove_nothing<br/><em>no manifest and remove() deleted nothing</em>"]
        RSCREEN -->|"Confirm and remove"| RPOST
        RPOST --> UNINST
        UNINST -->|"theme-mismatch /<br/>filesystem-init-failed"| MISMATCH
        UNINST -->|"ok, or not-installed<br/>(orphan cleanup)"| RM
        RM --> RREDIR
        RM -.->|"not-installed and<br/>nothing deleted"| RNOTHING
    end

    classDef php fill:#f0f4ff,stroke:#3b82f6,stroke-width:2px,color:#1e3a5f
    classDef rest fill:#fdf2f8,stroke:#db2777,stroke-width:2px,color:#831843
    classDef gate fill:#fff7ed,stroke:#ea580c,stroke-width:2px,color:#9a3412
    class REQ,TPL,TAG,RP,OUT,RSCREEN,RPOST,UNINST,RM,RREDIR,RNOTHING php
    class PREQ,PC,PSAME,PFRAG rest
    class MISMATCH gate
```

### Key Points

- **plan() is the single source of truth for what the user sees.** The confirmation screen renders `plan()['items']` verbatim, and `blockers` decide between the Confirm form and the blocked branch. The blocked branch never shows Confirm; it falls back to the pre-existing create-config form so read-only hosts (`filesystem-method`, `DISALLOW_FILE_MODS`), block themes, existing target files and an existing install all degrade to manual setup.
- **The `page.php` edit is opt-in and conditional.** `pagePhpEditOffered` is true only when token-level detection finds exactly one safe `the_content()` call, and never when the active theme is a child theme with its own `page.php` (WordPress would render pages from the child's file, so editing the parent's would have no effect). The checkbox renders unchecked and only when offered. On `twentytwentyone` it was not offered; the edit is proven only in PHPUnit (pds-2-3 and pds-2-5 handler tests).
- **Theme writes use `WP_Filesystem` only, and `sek.yml` becomes `.sek.yml`.** The bundled source is `starter/sek.yml`; `install()` maps it to the dotfile the theme-side `ConfigLoader` reads. The manifest records sha1 per file so `uninstall()` deletes only files the user has not edited.
- **Two config sources, one importer.** `DemoDescriptor::starter()` carries a plugin-owned `ConfigLoader(starter, 'sek.yml')`, so the demo page can be imported against the bundled config in the same request that wrote the theme files. The page itself is then served by the theme's `.sek.yml` on the next request.
- **Redirect after every outcome.** The bootstrap `ConfigLoader` was constructed before the handler ran and caches the unconfigured state, so each handler ends in `redirectWithNotice()`. Live, the post-install redirect landed on a configured Sections page.
- **Install is atomic across both halves.** If the import throws or yields no existing page, `rollBackStarterInstall()` runs `remove(starter)` then `uninstall()`; leftovers are reported in the error notice rather than hidden.
- **The default render invocation is additive.** `sek-starter-template.php` calls `sekeditor_render_sections()`; no existing theme file is touched unless the optional `page.php` edit is ticked. `renderPage()` returns `''` when there is nothing to render (so a theme can fall back to `the_content()`) and the empty wrapper in preview so the preview client has a container.
- **Preview honours the assigned template.** `PreviewController::renderClassicTemplate()` prepends the page's `get_page_template_slug()` to the candidate list (after a safe-slug check), so the live preview shows the same template the front end uses.
- **One theme name everywhere.** The files go into the target dir (`sekeditor/theme_directory`, the parent theme under a child theme). `install()` records that dir's theme name as `themeName`; the install intro uses `targetThemeName()` and the remove screen, the already-installed blocker and the mismatch notice all read `installedThemeName()`.
- **Removal is scoped and reversible.** `uninstall()` is hash-checked and restores `page.php` from `page.php.sek-backup` only while the backup still matches the `originalSha1` recorded at install; `remove(starter)` deletes only entities carrying marker value `'starter'`, so the showcase demo and any user page are untouched. A theme mismatch or filesystem failure stops the handler before anything is removed. While an install exists the showcase Import form is hidden, because the starter took the demo-page slot.

### Related

- `wordpress-integration-bridge.md` models the separate WordPress-plugin integration boundary; the preview REST routes shown above are the same render primitive family it describes.
