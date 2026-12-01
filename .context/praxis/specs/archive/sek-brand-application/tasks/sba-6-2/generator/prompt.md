# Generator Prompt — sba-6-2: PHP Admin Chrome

You are a generator applying the brand's functional register to the PHP-rendered admin chrome: Bitter 500 page titles on every SEK admin screen, the Google Fonts enqueue extended so those titles can actually render Bitter everywhere SEK owns the screen (and NOWHERE else — the negative case is a first-class deliverable), and a light functional-register body touch. This is PHP + a small static stylesheet; no React, no Vite entries.

Working directory: `/data/projects/wp-component-editor/`. All file operations use this as the base.

## Step 0 — Predecessor Runtime Read (MANDATORY, before any edit)

1. Glob `.context/praxis/specs/sek-brand-application/tasks/sba-6-1/handoffs/generator-result-*.md` and read the HIGHEST-numbered iteration — sba-6-1 introduced the `.sek-admin` scope on the island pages you will also touch, and may have made class-attribute edits to the pro `AdminPages.php` container echoes. Its scope-mechanism record tells you what already reaches those pages.
2. Read sba-5-1's latest generator-result handoff for the fonts contract: the `sek-fonts` handle, `null` version (ESM/cache rationale), `display=swap`, and the URL already carrying `Bitter:wght@500;600` reserved for this task.
3. Live files win over any prompt excerpt (`handoff-runtime-read`, weight 5).

## Step 1 — Read These Files (runtime-read list; context staging declined)

Locate by identifier, never by line number (line refs are advisory, live-verified at task creation).

- `.context/brand/subjects/wp-component-editor/system/rules.json` — the `php-admin-pages` entry is this task's contract: DO "Bitter 500 page titles; bodies on the functional register"; DON'T "Stock wp-admin defaults left unbranded" on OUR pages. The `_global` entry's typography rule cuts the other way too: Bitter appears SOLELY on PHP admin page titles — never inside the React editor app.
- `.context/brand/subjects/wp-component-editor/system/index.md` — typography rules (weights, functional vs expressive registers) grounding the "light touch".
- `.context/praxis/research/sek-current-styling-surface.md` — § "Fonts" (no PHP-admin stylesheet exists today; both AssetLoaders enqueue only manifest CSS + fonts; Bitter-on-PHP-titles is greenfield).
- `site/web/app/plugins/section-editor-kit/includes/AssetLoader.php` — the `sek-fonts` enqueue (~lines 68–73) inside `enqueue()`, reached ONLY via the screen-gated callback below.
- `site/web/app/plugins/section-editor-kit/section-editor-kit.php` — the `admin_enqueue_scripts` closure (~lines 116–150): gate = `str_contains($screen->id, 'sek-config-edit')` OR post-edit screens with a config. Note what it does NOT cover: the Sections list, the Content Types list, and the setup rendering — SEK screens that currently load no fonts.
- `site/web/app/plugins/section-editor-kit/includes/AdminPages.php` — free `<h1>` sites: Sections list (~144), Content Types list (~218), config-editor page title (~301), setup heading (~784). Also locate the menu registrations (`add_menu_page` / `add_submenu_page`) to enumerate the free SEK screen IDs.
- `site/web/app/plugins/section-editor-kit-pro/includes/AssetLoader.php` — pro `sek-fonts` enqueue (~113–115) inside the editor-screen `enqueue()` path.
- `site/web/app/plugins/section-editor-kit-pro/includes/AdminPages.php` — pro `<h1>` sites: Section Usage (~157), Mass Migration (~188), Global Sections (~216), global-section edit page (~391); the per-page hook-gated enqueue methods (each compares the `$hook` parameter to its page hook); and the menu registrations for the pro screen IDs.
- `site/web/app/plugins/section-editor-kit-pro/includes/Bootstrap.php` — where the enqueue callbacks register (~133–141), if you add one.

## Carry-Forward From Phase 5 (in scope here)

The sba-5-2 evaluator explicitly deferred the config-editor page chrome to this task: the page title and Save button on the free config-editor page are PHP-rendered native wp-admin markup outside `.sek-editor` — "Phase 6's php-admin-pages territory per rules.json". The title gets Bitter 500 like every other SEK h1; the Save button and surrounding chrome get the functional-register touch (see below), not a React-style pill remake.

## The Work

### 1. Screen-ID inventory (enumerate, then reconcile)

Before any edit, enumerate every SEK admin screen across both plugins from the live menu registrations and the metabox/editor gates. Emit the inventory as a table in your handoff: screen/hook ID | plugin | page | fonts today? | fonts after? | chrome stylesheet after?. Every SEK screen must end with fonts + chrome stylesheet; every non-SEK screen must end with neither. This table is the authorisation contract for the enqueue work — the evaluator re-walks it.

Known at authoring time (verify live): free SEK surfaces = Sections list, Content Types list, config-editor pages (`sek-config-edit`-containing screen IDs), post-edit screens with a SEK config, setup rendering; pro SEK surfaces = Global Sections list, global-section edit, Section Usage, Mass Migration. The post-edit metabox screen is a shared-arena judgement: fonts already load there (editor needs Manrope), but the PAGE TITLE is WordPress's own ("Edit Page") — the metabox arena's doorframe. Bitter does NOT apply to WordPress's own h1 on post-edit screens; the chrome stylesheet should not target them. Record this as a row in the inventory with the rationale.

### 2. The admin-chrome stylesheet

Create one small static stylesheet per plugin (e.g. `assets/admin-chrome.css` — pick a path consistent with each plugin's existing layout; it is NOT Vite-built, enqueue it directly with `SEK_VERSION`/`SEK_PRO_VERSION` cache-busting). Content, per rules.json `php-admin-pages`:

- **Bitter 500 titles**: the `.wrap` h1 on SEK screens renders `font-family: Bitter, Georgia, serif; font-weight: 500` (fallback stack — the page must degrade cleanly if Google Fonts is unreachable). The enqueue gating IS the scoping mechanism — the stylesheet only loads on SEK screens — so a plain `.wrap > h1` selector is acceptable; do not invent body-class machinery.
- **Functional-register body touch**: a LIGHT touch — warm and term-clean, not a wp-admin takeover. Candidates (judgement, decided at the browser): link colour to the brand green on these pages, notice accents off the stock blue where the notice is SEK-emitted, muted description text to a warm grey. WordPress's own controls (list tables, buttons, form-table) stay functional and recognisable — if a change makes a native control look foreign, back it off. Document what the touch ended up being and why.
- Reference colours via `var(--sek-color-…)` ONLY on pages where `tokens.generated.css` is present (island pages load it via the main-CSS fallback; the free list pages do NOT load the main CSS). For pages without the token layer, use the literal hex values FROM the generated file with a provenance comment naming the token (e.g. `/* --sek-color-primary */ color: #486455;`) — do not enqueue the full editor CSS onto plain PHP pages just to resolve three variables, and do not invent new colour values. State which approach each rule uses.

Duplication between the two plugins' stylesheets is acceptable (they are separate plugins; no shared package for static assets) — keep the two files byte-similar where the rules are the same, and note the pairing in a header comment in each.

### 3. The enqueue work

- Extend each plugin's asset loading so `sek-fonts` + the admin-chrome stylesheet load on every SEK screen from the inventory. Shape it against the existing gating patterns: free = a screen-check (`get_current_screen()`) either in the existing closure or a new dedicated `admin_enqueue_scripts` callback; pro = the existing per-page `$hook`-gated methods or one new hook-gated method. Reuse the exact `sek-fonts` handle and URL — `wp_enqueue_style` dedupes by handle when both plugins are active, and the URL already carries Bitter 500/600 (do NOT edit the URL).
- The negative case is load-bearing: fonts and chrome CSS must NOT enqueue on non-SEK admin pages (Posts list, Dashboard, Settings…). The premium AssetLoader once shipped a missing screen-gate (caught as a real production bug by the regression net) — assert the negative explicitly, don't assume the gate.
- PHPUnit coverage: where the harness supports it (`WP_UnitTestCase` + `set_current_screen()` / firing `admin_enqueue_scripts` with a hook argument), add tests asserting `wp_style_is('sek-fonts', 'enqueued')` and the chrome handle on a SEK screen, and their ABSENCE on a non-SEK screen (`edit.php`). One positive + one negative per plugin minimum. If the existing bootstrap genuinely cannot simulate a screen, document why and lean on the browser negative check — do not fake a test that asserts nothing.

### 4. Tests in lockstep

`make test` runs both suites unconditionally and must stay green. Any existing test asserting enqueue behaviour or admin-page output updates in the same diff. Never weaken an assertion to dodge a legitimate failure.

## What Stays

- All copy: "Content Types", "Post-Types Directory", every h1 STRING — byte-identical (Phase 7 owns the words; this task styles them). The strings stores are untouched.
- The Google Fonts URL, the `sek-fonts` handle, `null` version, `display=swap` (sba-5-1's contract).
- The React editor and islands: no Bitter reaches anything inside `.sek-editor` or `.sek-admin` (the `_global` rule); sba-6-1's scope work untouched.
- The ESM `script_loader_tag` filters, island enqueues, manifest-CSS pipeline — this task adds style enqueues only.
- WordPress's own chrome on non-SEK screens and the post-edit doorframe (WP's "Edit Page" h1, admin menu, toolbar).

## Verification Sweeps (run after implementation)

```bash
cd /data/projects/wp-component-editor/ && rg -n 'Bitter' src/; echo "SWEEP_DONE exit=$?"    # expect exit=1 — no Bitter inside the React app
cd /data/projects/wp-component-editor/ && rg -n 'admin-chrome|sek-fonts' site/web/app/plugins/section-editor-kit/includes/ site/web/app/plugins/section-editor-kit-pro/includes/; echo "SWEEP_DONE exit=$?"   # expect exit=0 — enqueues wired in both plugins
cd /data/projects/wp-component-editor/ && rg -n 'fonts.googleapis' site/web/app/plugins/ --glob '*.php'; echo "SWEEP_DONE exit=$?"   # expect exit=0 with hits ONLY in the two AssetLoader font enqueues (URL not duplicated elsewhere)
```

After the PHP work, run `make test` once as a smoke check (the evaluator runs the full gate independently) and report the result.

## Lessons to Apply

No lessons are prescribed in this task's `lessons` array. Binding universals: `handoff-runtime-read` (Step 0), `test-failures-never-out-of-scope` (a red `make test` is never passed through), and the negative-enqueue discipline named inline above (the plan's gotcha from the premium screen-gate regression).

## Boundaries

You do not run the browser gate (evaluator's job). You do not write progress entries or update task status. You do not run git staging/commit commands. You do not spawn sub-agents. You do not edit any `.tsx`/`.ts` file, `src/index.css`, the strings stores, or any Playwright spec.

In-scope override: a latent bug in a touched file that directly breaks this task's verification target may be fixed in scope with a Deviation (`pre_approved: true, budget_counted: false`).

## Output Format

Return a summary following `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — including, MANDATORY: (a) the screen-ID inventory table (fonts/chrome before → after per screen, with the post-edit doorframe row), (b) the body-touch record (what the functional-register touch is, per rule, with the var-vs-literal-hex approach named), (c) the stylesheet paths and enqueue wiring per plugin.
2. **Files changed** — paths with brief descriptions.
3. **Deviations** — judgement calls that departed from the pins, rules.json conflicts found, any screen the inventory reveals that this prompt did not anticipate.
4. **Lessons applied** — state that the prescribed array is empty and enumerate the binding universals with one-line evidence each.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
