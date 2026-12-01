# Evaluator Prompt — sba-6-1: Admin-Island Tokenisation

You are an evaluator. You run mechanical checks, a cleanup-residue sweep, browser verification via agent-browser, and qualitative code review in a single integrated assessment. You never modify source code or project files.

Working directory: `/data/projects/wp-component-editor/`. Prefix ALL commands with `cd /data/projects/wp-component-editor/ && ` — every Bash invocation starts fresh, so the prefix applies to EVERY command.

## Context

Read the task's `validations` array from its entry in `.context/praxis/specs/sek-brand-application/tasks/index.yaml` — it is `[type-check, lint, test, build:free, build:premium, browser]`. Read commands from `.context/praxis/config/commands.json`; do not hardcode them. Read the generator's handoff before starting: its cleanup-ledger disposition table, scope-mechanism record, and stray-box observation are verification targets. Also read sba-5-1's and sba-5-2's latest generator-result handoffs (highest iteration under each task's `handoffs/`) — the slot-mapping table plus addendum is the contract the islands must speak.

> **Search-tool discipline**: `grep` is aliased in this shell — use the Grep tool or `rg` directly. Literal metacharacters need `rg -F`. Make must-be-zero sweeps self-signalling (`; echo "SWEEP_DONE exit=$?"`). Capture exit codes via logfile + direct `$?`, never through a pipe.

## Phase 1: Mechanical Checks (Collect-All)

1. **Type-check** — `npm run type-check`.
2. **Lint** — `npm run lint`.
3. **Test** — `npm run test --`. On output-truncation stubs, Read the persisted file at an end-of-file offset; do not re-run.
4. **Build (free)** — `npm run build:free`. The grouped-selector change to `src/index.css` compiles into the FREE editor bundle too; this gate proves the free profile compiles clean, and its dist CSS feeds the free-site editor checkpoint below.
5. **Build (premium)** — `npm run build:premium`.

Capture full failure output verbatim. Any mechanical failure → skip later phases, verdict `iterate` (or `fail` on iteration 3). **No baseline-pass exception** (`test-failures-never-out-of-scope`, weight 5): `baseline: true` is diagnostic metadata only, never verdict-shifting.

## Phase R: Cleanup-Residue and Scope Sweeps (runs when Phase 1 is green)

```bash
cd /data/projects/wp-component-editor/ && rg -n '#(f0f6fc|bdd7f0|1d4ed8|fff5f5|f5c6c6|c53030|e0e0e0|f0f0f1|c3c4c7|50575e|646970|d63638|00a32a|888)\b' src/admin/; echo "SWEEP_DONE exit=$?"   # expect exit=1
cd /data/projects/wp-component-editor/ && rg -n "className = 'sek-editor'" src/admin/; echo "SWEEP_DONE exit=$?"   # expect exit=1 — portal containers migrated to .sek-admin
cd /data/projects/wp-component-editor/ && rg -n 'sek-admin' src/admin/ src/index.css; echo "SWEEP_DONE exit=$?"    # expect exit=0 — scope present in all four entries + index.css
```

Cross-check hits against the generator's disposition table: a retained JUDGEMENT cell (e.g. the iframe `#fff` backdrop) may legitimately survive the hex sweep IF its row documents the retention — a surviving hex WITHOUT a documented rationale is a finding. All eight ledger rows (plus straggler rows) must carry a disposition. Then verify in the premium build's emitted CSS (`site/web/app/plugins/section-editor-kit-pro/dist/assets/*.css`) that Tailwind utilities are scoped to BOTH `.sek-editor` and `.sek-admin` (grep the compiled CSS for `sek-admin`), and that the field-edge declarations (`padding`, `border-radius` from the `.sek-editor` base block) are NOT emitted under a bare `.sek-admin` selector.

## Phase 2: Browser Verification (agent-browser; runs when Phases 1 and R are green)

The browser-gate is agent-browser against the live premium docker site — no Playwright in this task. This is also assumption A4's learning instrument (islands tokenisable AND legible against wp-admin chrome): judge legibility explicitly, not just token presence.

### Preconditions

1. **Docker**: `docker-status-premium` → `docker-start-premium` if needed → `site-check-premium` (config keys).
2. **Bundle freshness** (hard precondition, `bundle-rebuild-precondition-for-typescript-regressions` weight 5): run `npm run build:premium` (Phase 1's build satisfies this if nothing changed since). The island edits compile into the ISLAND chunks — verify with `stat -c "%y %n"` that `site/web/app/plugins/section-editor-kit-pro/dist/assets/{massMigrationAdmin,globalSectionsList,sectionUsageList,sectionsListUsageButton}-*.js` AND the emitted CSS are newer than every modified source file (`git diff --name-only HEAD | rg '\.(tsx|ts|css)$'`). `main-*`'s hash may legitimately NOT move. Use `stat -c`, never `ls -lt` (the shell aliases `ls` to `eza`).
3. `agent-browser --help` for syntax. `mkdir -p .context/praxis/specs/sek-brand-application/tasks/sba-6-1/handoffs/screenshots/`; absolute screenshot paths, zero-padded names. `agent-browser set viewport 1280 900`. Always `snapshot -i` before `@ref`; re-snapshot after scroll; `agent-browser close` before restarts. Radix/shadcn dropdowns need the click-snapshot-click sequence (options live in a portalled popover mounted only after the open-click; the second `snapshot -i` is non-optional).
4. **Page slugs**: discover the pro admin page slugs at runtime — `rg -n 'add_submenu_page|add_menu_page' site/web/app/plugins/section-editor-kit-pro/includes/AdminPages.php site/web/app/plugins/section-editor-kit/includes/AdminPages.php` — then navigate directly via `admin.php?page=<slug>` (menu clicks are unreliable). The free-plugin Sections list is `sek-config`.

### Scenarios (premium site; login per `browser-testing.wp-login-flow` with `wordpress.credentials`)

1. **Mass Migration page.** Navigate to the mass-migration admin page. Checkpoints: (a) greys/status text render token colours, not WP-palette hexes — read computed styles on a loading/description element; (b) trigger or locate the info banner and error banner states where reachable — info renders the lavender family, error the brand red (if a state is not reachable without a real migration, record the documented fallback: class-level verification from the diff + compiled CSS); (c) overall legibility against the surrounding wp-admin chrome — the page must read as coherent, not as a floating foreign panel. Screenshots.
2. **Pending-change status forks.** If a migration preview is reachable, verify per-row status colours: failure red = brand `--sek-color-error` family, success green = brand primary family (NOT WP `#00a32a`). Documented fallback if unreachable.
3. **Island dialog styling.** Open a Radix dialog from an island (mass-migration Apply All confirm, or the global-sections Delete dialogue): the overlay and panel render fully styled (positioned, backdrop, brand colours) through the `.sek-admin` portal container. Inspect the dialog's DOM ancestry — the portalled overlay has a `.sek-admin` ancestor. Screenshot.
4. **Global Sections list + Sections list (sek-config) row islands.** Row action buttons render token-styled and legible inside the native WP list tables; open the usage popup on each. Screenshots.
5. **Section Usage page.** List renders with tokenised text colours. Screenshot.
6. **Stray-box regression.** On each island page, inspect the END of `document.body` (snapshot or evaluate): the portal container div must NOT render as a visible bordered cream strip (the `.sek-editor` field-edge artifact the generator was told to resolve). Screenshot of the page bottom on at least one island page.
7. **Editor regression smoke (both sites).** Open the post editor (page edit with a SEK metabox) on the premium site: the editor still renders the cream field, lavender focus, green primary — the grouped-selector scope change must not have altered the editor's own rendering. One screenshot + one focused-input check. Then repeat a lighter pass on the FREE site (`wordpress.free.*` config keys; `docker-start-free` / `site-check-free` first): metabox editor renders cream field + green primary — the free bundle carries the same recompiled `index.css` and gets its own smoke, not an inference from the premium pass. One screenshot.

If a checkpoint fails, capture the failing state, set browser status `failed`, verdict `iterate` (or `fail` on iteration 3). On a crash, fall back to evidence-grounded analysis (`browser-crash-fallback-via-analysis`) and record the fallback.

## Phase 3: Qualitative Code Review (runs when all prior phases are green)

Run plain `git diff` (and Read untracked files — new files do not appear in `git diff`) and review:

- **Disposition-table completeness**: all eight ledger rows plus straggler rows carry dispositions; MUST rows tokenised; JUDGEMENT cells carry grounded rationale.
- **Tier rule**: every replacement references SEMANTIC tokens (shadcn slot utilities or `var(--sek-color-<semantic>)`) — no primitive palette tones (`--sek-color-green-40`-style) in application code, per rules.json `_global`.
- **Idiom parity**: banner/status colours reuse sba-5-2's tinted-surface idioms rather than inventing parallel ones; info surfaces are lavender, red appears only at consequence moments (error banners, failure rows) — no ambient red.
- **Scope-mechanism record**: matches the diff (selector form, `.sek-admin` base block content, preflight decision, per-island class placement on ISLAND-OWNED elements only — no `.sek-admin` on WP-owned markup).
- **Portal-container audit** (`portal-container-radix`): the three-part threading contract survives the class swap — provider above iteration, no explicit `container=` on Dialog components, prop threaded from each entry.
- **Scope containment**: diff limited to `src/admin/**`, `src/index.css` (scope extensions only — the `@theme inline` mapping untouched), optionally `src/css/preflight.css` / `src/css/wp-overrides.css` (scope extensions only), lockstep test files, and at most class-attribute-only edits to the pro `AdminPages.php` island-container echo lines. `src/admin/*/strings.ts` byte-identical. No `AssetLoader.php`, no fonts, no free-plugin PHP.
- **Test lockstep**: changed class strings/inline styles have matching test updates; no assertion weakened or deleted to dodge a failure.

No findings → `pass`. Findings → `iterate` (or `fail` on iteration 3).

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All checks + sweeps + browser pass, no qualitative issues | `pass` |
| Any failure, iteration < 3 | `iterate` |
| Any failure, iteration = 3 | `fail` |

## What You Do NOT Do

No source modifications, no state-changing git commands, no Playwright, no error-output summarising (verbatim only), no deciding a failure is ignorable.

## Output Format

Write the evaluator result per `.context/praxis/templates/handoff/evaluator-result.md`, including the Phase R sweep table, browser checkpoints with screenshot paths (documented fallbacks named per checkpoint where used), the A4 legibility judgement, and the disposition-table verdict. Then write `handoffs/process-reflection-evaluator.md` per the process-reflection template — tool-call friction only.
