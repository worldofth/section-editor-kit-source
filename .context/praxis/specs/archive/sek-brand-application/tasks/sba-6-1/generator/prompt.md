# Generator Prompt — sba-6-1: Admin-Island Tokenisation

You are a generator bringing the SEK brand to the admin islands — the React trees that mount on PHP-rendered admin pages OUTSIDE the `.sek-editor` scope. You introduce a `.sek-admin` scope wrapper so the generated tokens and Tailwind utilities reach them, replace every hardcoded WordPress-palette hex with token references, and retheme `mass-migration.css`. The islands are EXISTING, working code — this is a retheme, not new island wiring. Nothing about their mount contracts, REST calls, enqueues, or ESM tags changes.

Working directory: `/data/projects/wp-component-editor/`. All file operations use this as the base.

## Step 0 — Predecessor Runtime Read (MANDATORY, before any edit)

Phase 5 built the theme contract you consume. Handoffs are authoritative over anything this prompt assumes (`handoff-runtime-read`, weight 5):

1. Glob `.context/praxis/specs/sek-brand-application/tasks/sba-5-1/handoffs/generator-result-*.md` and `.context/praxis/specs/sek-brand-application/tasks/sba-5-2/handoffs/generator-result-*.md`; read the HIGHEST-numbered iteration of each. Extract the slot-mapping table plus the sba-5-2 addendum (`--color-selection` pair). The vocabulary you speak: `--color-primary` → green `#486455`, `--color-ring` → lavender `#744D99` (focus/selection/info role), `--color-destructive` → error red `#A7382D`, `--color-background`/`card`/`popover` → cream `#F4F0E9`, `--color-muted-foreground` → outline grey.
2. The tinted-surface idioms sba-5-2 established (reuse, do not invent parallel ones): lavender info = `bg-selection text-selection-foreground border-selection`-family; red consequence = `bg-destructive/15 text-destructive border-destructive/40`-family; green success = `bg-primary/10 text-primary border-primary/40`-family. These forms are advisory from authoring time — the SHIPPED classes in `src/components/ui/sonner.tsx`'s `toastOptions.classNames` and sba-5-2's handoff are authoritative; read them at this step and match the live forms exactly (e.g. the border token and opacity suffixes) rather than this prompt's approximation.
3. Read the live `src/index.css` — the `@theme inline` block, the `.sek-editor { @tailwind utilities; }` scope at ~line 6, the field-edge block at ~line 126 (`@apply bg-background text-foreground p-3 rounded-lg border border-input`), the universal rule at ~line 147 (`.sek-editor * { @apply border-border outline-ring/50; }`), and the reduced-motion collapse at ~line 176. The live file wins over any prompt excerpt.

## Step 1 — Read These Files (runtime-read list; context staging declined)

Locate by identifier, never by line number (line refs are advisory).

- `.context/brand/subjects/wp-component-editor/system/rules.json` — the `toast`, `reconciliation-surfaces`, and `_global` entries govern this task's colour decisions (info → lavender; error red only at consequence; semantic tokens only — primitives unreachable). Where this prompt's pins and rules.json disagree, rules.json wins — flag the discrepancy in your handoff.
- `.context/praxis/research/sek-current-styling-surface.md` — § 1 (the scoping machinery you extend) and § 4 (the hardcoded-colour inventory; note it predates the rename and names three islands — reality below has four).
- The four island entries (mount + portal-container pattern): `src/admin/mass-migration/main.tsx`, `src/admin/global-sections-list/index.tsx`, `src/admin/section-usage-list/main.tsx`, `src/admin/sections-list/main.tsx`.
- The hex-bearing components: `src/admin/mass-migration/mass-migration.css`, `src/admin/mass-migration/MassMigrationPage.tsx`, `src/admin/mass-migration/MassMigrationPendingChangeList.tsx`, `src/admin/mass-migration/ScopeHandleSelect.tsx`, `src/admin/section-usage-list/SectionUsageList.tsx` (the remaining island components were live-verified hex-free at task creation; re-sweep at runtime: `rg -n '#[0-9a-fA-F]{3,6}\b' src/admin/`).
- `src/css/preflight.css` and `src/css/wp-overrides.css` — the other two scoping parts; decide per the mechanism section whether `.sek-admin` participates in each.
- `site/web/app/plugins/section-editor-kit-pro/includes/AdminPages.php` — the island hosts: `#sek-section-usage-list` (~line 166), `#sek-mass-migration-admin` (~line 193), the row-cell data attributes, and the per-island enqueue methods (each also enqueues the MAIN entry's CSS as a fallback — this is why the compiled Tailwind/token CSS is already present on every island page; verify by locating the `wp_style_is($handle, 'enqueued')` fallback blocks).

## Reality Corrections (pre-approved; not deviations)

1. **Four islands, not three.** The plan predates the `sections-list` usage-button island (pa-9.5). All FOUR islands are in scope: mass-migration, global-sections-list, section-usage-list, sections-list. Record the inclusion in your handoff; it consumes no deviation budget.
2. **Portal-container stray box.** All four island entries create a portal container with `className = 'sek-editor'` on `document.body`. Since sba-5-4, `.sek-editor` paints `bg-background p-3 rounded-lg border` — an EMPTY bordered cream strip is likely rendering at the bottom of island admin pages. Migrating the portal containers to `.sek-admin` (which must NOT carry the field-edge block) is in scope and should resolve it. Verify before/after in the browser and record what you observed.
3. **Unscoped input overrides ride along.** `src/css/wp-overrides.css` carries UNSCOPED input/select/textarea resets (border/outline/padding kills) below its `.sek-editor`-scoped section. They already reach island pages via the main-CSS fallback enqueue — a pre-existing condition, NOT yours to fix silently. If they visibly degrade native WP controls on the island pages you verify, record it as an out-of-scope observation for the phase review; only fix if a change you make makes it worse.

## The Work

### 1. The `.sek-admin` scope (mechanism pre-pinned)

Extend the existing scoping machinery in `src/index.css` rather than emitting a second utilities layer (the main CSS is already enqueued on every island page — a per-entry scoped stylesheet would duplicate the full utilities layer into four island chunks for nothing):

- Utilities scope: `.sek-editor { @tailwind utilities; }` becomes a grouped selector covering both scopes (e.g. `.sek-editor, .sek-admin { @tailwind utilities; }`). Verify in the COMPILED output (`npm run build:premium`, then inspect the emitted CSS) that utilities genuinely compile under both scopes — CSS nesting semantics for a grouped parent should produce `:is(.sek-editor, .sek-admin)`-scoped rules; if the Tailwind compiler rejects or mis-emits the grouped form, fall back to a duplicate `.sek-admin { @tailwind utilities; }` block and document which mechanism compiled.
- Universal border/outline rule and the reduced-motion collapse: extend both to cover `.sek-admin *` (grouped selector). The reduced-motion floor (1ms, never 0) and the `:not()` loop exemptions carry over verbatim.
- The field-edge block (`bg-background p-3 rounded-lg border ...` at ~line 126) is `.sek-editor`-ONLY. `.sek-admin` gets its own MINIMAL base block: typography (font-family var, color-scheme, text-foreground) is appropriate; background is a documented JUDGEMENT — the islands sit inside wp-admin's white/grey chrome, and whether a surface goes cream is a legibility call you make per surface at the browser (assumption A4 is learned here, not assumed).
- Preflight (`src/css/preflight.css` is `.sek-editor`-scoped): extending the full reset to `.sek-admin` is a JUDGEMENT row. Hazard: the row islands mount INSIDE native WP list-table cells, and the mass-migration page mixes React content with WP-native classes — a reset that reaches WP-owned markup breaks the chrome the islands must stay legible against. Whatever you choose, `.sek-admin` classes go on ISLAND-OWNED elements only (the created mount spans, the `#sek-*` container divs, the portal containers) — never on WP-owned `<td>`s, `.wrap` divs, or anything PHP renders for its own chrome. Document the choice and the placement per island.
- Apply the class: each of the four entries adds `.sek-admin` to its mount root (e.g. `container.classList.add('sek-admin')` for the div hosts; `mountPoint.className = 'sek-admin'` for the created spans) and switches its portal container `className` from `'sek-editor'` to `'sek-admin'`.

### 2. Hardcoded-hex cleanup ledger (authorisation contract — every row gets a disposition)

Live-verified inventory at task creation (`rg -n '#[0-9a-fA-F]{3,6}\b|bg-\[|text-\[' src/admin/`). Two sweeps with two distinct roles: the BROAD pattern above is the DISCOVERY instrument — re-run it at runtime, and any row-less straggler it surfaces gets a NEW row, not a silent fix. The fixed 13-hex pattern in the Verification Sweeps section below is the CLOSURE instrument — it verifies the ledger's known rows went to zero. The ledger table (rows below + straggler rows) is the single authority both sweeps serve; if the two sweeps ever disagree, the discrepancy itself goes in the handoff.

| # | Site | Current | Disposition |
|---|---|---|---|
| 1 | `mass-migration.css` delete-banner | `#f0f6fc` / `#bdd7f0` / `#1d4ed8` (WP blue) | MUST → lavender info idiom (informational banner). Express as `var(--sek-*)`-referencing CSS or migrate the classes to Tailwind utilities under `.sek-admin` — semantic sources only. |
| 2 | `mass-migration.css` error/fetch-error banners | `#fff5f5` / `#f5c6c6` / `#c53030` | MUST → red consequence idiom (an error banner IS the consequence moment). |
| 3 | `mass-migration.css` loading text | `#888` | MUST → muted-foreground token. |
| 4 | `mass-migration.css` iframe chrome | `border #e0e0e0`, `background #fff` | Border MUST → outline-variant token. The `#fff` iframe backdrop is JUDGEMENT: it backs foreign preview content (three-arena rule — zero brand assertion INSIDE the iframe; the backdrop is chrome around it). Tokenise or retain-with-rationale. |
| 5 | `MassMigrationPage.tsx` inline styles | `#f0f0f1` / `#c3c4c7` / `#50575e` (~line 373), `#646970` (~line 395), `#888` (~lines 463, 516) | MUST → token-driven (surface-variant / border / muted-foreground family). Prefer Tailwind utility classes now that the scope reaches them; `style={{ color: 'var(--sek-color-…)' }}` only where a utility genuinely cannot express it — and then semantic vars only (tier rule). |
| 6 | `MassMigrationPendingChangeList.tsx` status colours | `#d63638` (~lines 346, 410), `#00a32a` (~lines 383–401), `#888` (~line 378) | MUST → `text-destructive` (error at consequence — these are per-row failure states), green success family (`text-primary`), muted-foreground. These are the dynamic status forks the css-file header comment says stay inline — inline is fine, hardcoded hexes are not. |
| 7 | `ScopeHandleSelect.tsx` | `#d63638` (~line 202), `#646970` (~line 236) | MUST → destructive / muted-foreground tokens. |
| 8 | `SectionUsageList.tsx` | `#888` (~lines 120, 143) | MUST → muted-foreground token. |

MUST rows are deletions in the refactor sense — the literal does not survive. JUDGEMENT cells require an explicit disposition in the handoff table either way; silent retention is a finding.

### 3. `mass-migration.css` retheme

Beyond the colour rows: the file stays a static stylesheet imported by the mass-migration entry (its enqueue pipeline already works — do not move it into index.css). Radius values (4px) already sit on the brand band; font-size 13px cells are island-local (the 15px editor body is `.sek-editor`'s) — retune only if the browser pass shows a legibility problem, and document if you do. Reference tokens via `var(--sek-color-…)` — the `:root`-scoped `tokens.generated.css` is loaded on these pages via the main-CSS fallback, so plain var() references resolve.

### 4. Tests in lockstep

Unit tests asserting the changed class strings or inline-style objects (`MassMigrationPage.test.tsx`, `MassMigrationPendingChangeList.test.tsx`, `SectionUsageList.test.tsx`, and the global-sections/sections-list tests if touched) update in the same diff. Never weaken an assertion to dodge a legitimate failure.

## What Stays

- Mount contracts, data attributes, REST calls, `wp.apiFetch` handling, enqueue methods, ESM filter — the six wiring points are DONE; you change class strings and CSS only. If a wiring point turns out broken, that is a blocker to surface, not yours to rewire.
- The editor's own scope blocks: the `@theme inline` mapping, the `.sek-editor` field-edge block, motion values (sba-5-3's), `src/preview/` — untouched except the grouped-selector extensions named above.
- `src/admin/*/strings.ts` — byte-preserved (Phase 7's).
- `dialog.tsx`'s `DialogOverlay bg-black/50` — known out-of-scope observation from sba-5-2; not yours.
- PHP files — read-only this task (PHP chrome is sba-6-2's). Exception: if applying `.sek-admin` to a PHP-emitted container (`#sek-mass-migration-admin`, `#sek-section-usage-list`) is cleaner server-side than `classList.add`, a class-attribute-only edit to the pro `AdminPages.php` echo lines is permitted — nothing else in the file.

## Verification Sweeps (run after implementation)

```bash
cd /data/projects/wp-component-editor/ && rg -n '#(f0f6fc|bdd7f0|1d4ed8|fff5f5|f5c6c6|c53030|e0e0e0|f0f0f1|c3c4c7|50575e|646970|d63638|00a32a|888)\b' src/admin/; echo "SWEEP_DONE exit=$?"   # expect exit=1 (any retained JUDGEMENT cell is documented, and excluded here only if retained)
cd /data/projects/wp-component-editor/ && rg -n "className = 'sek-editor'" src/admin/; echo "SWEEP_DONE exit=$?"   # expect exit=1 — portal containers migrated
cd /data/projects/wp-component-editor/ && rg -n 'sek-admin' src/admin/ src/index.css; echo "SWEEP_DONE exit=$?"    # expect exit=0 — scope present in entries + index.css
```

After the CSS/scope work, run `npm run build:premium` as a smoke check and confirm in the emitted CSS that utilities compile under both scopes; report the mechanism that compiled.

## Lessons to Apply (prescribed; enumerate each by id in your handoff)

- `portal-container-radix` — every island dialog must render styled through the (now `.sek-admin`) portal container; verify the three-part threading contract survives the class swap and no `container={document.body}` regression appears.
- `bundle-rebuild-precondition-for-typescript-regressions` — island edits compile into the ISLAND chunks (`massMigrationAdmin-*`, `globalSectionsList-*`, `sectionUsageList-*`, `sectionsListUsageButton-*`), NOT `main-*`. Every visual observation requires a fresh `npm run build:premium`; verify the island chunk hashes moved, and note this for the evaluator in your handoff.

Also binding (universal): `handoff-runtime-read` (Step 0), `refactors-replace` (MUST rows do not survive alongside their token replacements), `test-failures-never-out-of-scope`.

## Boundaries

You do not run the full validation suite (evaluator's job) beyond the named build smoke check. You do not write progress entries or update task status. You do not run git staging/commit commands. You do not spawn sub-agents. You do not author or modify any Playwright spec. You do not touch the free plugin, `AssetLoader.php`, fonts, or PHP page chrome (sba-6-2's).

In-scope override: a latent bug in a touched file that directly breaks this task's verification target may be fixed in scope with a Deviation (`pre_approved: true, budget_counted: false`).

## Output Format

Return a summary following `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — including, MANDATORY: (a) the cleanup-ledger disposition table (all eight rows plus any straggler rows you added), (b) a scope-mechanism record (which selector form compiled, what `.sek-admin`'s base block carries, the preflight decision, and per-island class placement), (c) the stray-box before/after observation.
2. **Files changed** — paths with brief descriptions.
3. **Deviations** — judgement dispositions that departed from the pins, rules.json conflicts found, any fallback from the grouped-selector mechanism.
4. **Lessons applied** — enumerate each prescribed lesson by id (verbatim from the task's `lessons` array) with concrete evidence.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
