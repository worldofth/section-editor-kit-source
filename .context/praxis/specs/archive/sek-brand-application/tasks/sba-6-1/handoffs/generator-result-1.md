# Generator Result — sba-6-1: Admin-Island Tokenisation

## Step 0 — Predecessor runtime read

Read `sba-5-1/handoffs/generator-result-1.md` (only iteration) and both iterations of `sba-5-2` (`generator-result-1.md` for the full hardcoded-colour disposition table + the `--color-selection` addendum; `generator-result-2.md`, the highest-numbered, for the iter-2 destructive-icon/toast-channel fixes) in full before any edit. Cross-verified the vocabulary against the live files:

- `src/index.css`'s `@theme inline` block matched sba-5-1's slot-mapping table exactly, plus sba-5-2's `--color-selection`/`--color-selection-foreground` addendum (`--sek-color-secondary-container` / `--sek-color-on-secondary-container`) — no drift.
- `src/components/ui/sonner.tsx`'s `toastOptions.classNames` matched sba-5-2's description exactly: `info: 'bg-selection! text-selection-foreground! border-selection!'`, `error: 'bg-destructive/15! text-destructive! border-destructive/40!'`, `success: 'bg-primary/10! text-primary! border-primary/40!'`. These shipped forms are what every admin-island lavender/red/green disposition below matches, per the prompt's "SHIPPED classes are authoritative" instruction — not the prompt's own approximated candidates.
- The `.sek-editor { @tailwind utilities; }` scope (line 6), the field-edge block `@apply bg-background text-foreground p-3 rounded-lg border border-input;` (~line 126), the universal `.sek-editor * { @apply border-border outline-ring/50; }` rule, and the reduced-motion collapse block all matched the prompt's line-reference descriptions (mild drift only in line numbers, not content, due to sba-5-2/5-3's interleaving edits since the prompt was authored).
- `rules.json`'s `toast` (`"Info toasts in lavender; error red only for consequence"`), `_global` (`"Compile only semantic and component tokens to Tailwind utilities; primitives stay unreachable"`), and `reconciliation-surfaces` entries were read; no conflict was found against this prompt's own pins or the sba-5-2 shipped forms — every disposition below cites the rule it satisfies.

## What was implemented

### 1. The `.sek-admin` scope

Extended the existing three-part scoping machinery in `src/index.css` rather than emitting a second Tailwind utilities layer:

- **Utilities scope**: `.sek-editor { @tailwind utilities; }` → `.sek-editor, .sek-admin { @tailwind utilities; }`. Verified in the compiled dist CSS (`site/web/app/plugins/section-editor-kit-pro/dist/assets/main-pcXyH2l4.css`) that Tailwind emits the grouped form as `:is(.sek-editor, .sek-admin) .{utility} { ... }` for every utility class — the grouped-selector mechanism compiled cleanly; **no fallback duplicate block was needed.**
- **Universal border/outline rule**: `.sek-editor * { @apply border-border outline-ring/50; }` → `.sek-editor *, .sek-admin * { @apply border-border outline-ring/50; }`. Confirmed in the compiled CSS.
- **Reduced-motion collapse**: the `:not(.animate-spin):not(.animate-pulse):not(.animate-preview-progress)` selector list extended to both scopes (`.sek-editor *:not(...), .sek-admin *:not(...)`); the 1ms floor, zero delay, and loop-exemption `:not()` guards carry over verbatim for `.sek-admin` too. Confirmed compiled.
- **`.sek-admin`'s own minimal base block** (new rule, immediately after the `.sek-editor` field-edge block): `@apply text-foreground; font-family: var(--sek-font-family-body); color-scheme: light; box-sizing: border-box;`. Deliberately excludes background, padding, border, and radius — those are the field-edge treatment, `.sek-editor`-only. Font-size was also deliberately excluded (the prompt names only "font-family var, color-scheme, text-foreground" as appropriate for the minimal base; the 15px `--sek-font-size-sm` body size is a meta-box field-density decision from sba-5-1, not something the admin islands' WP-list-table/form-table density constraints were verified against).
- **Preflight** (`src/css/preflight.css`): **NOT extended to `.sek-admin`** — judgement call, reasoned through rather than assumed. The hazard the prompt named is concrete here: `MassMigrationPage.tsx` renders native WP-styled markup (`<button className="button button-primary">`, `<table className="wp-list-table widefat striped">`) as literal DOM siblings/descendants *inside the same container* that carries `.sek-admin` (`#sek-mass-migration-admin`). Preflight's reset rule `button, input, select, ... { border-radius: 0; background-color: transparent; ... }` would strip WP's own `.button`/`.button-primary` chrome the moment it's scoped under an ancestor with `.sek-admin`, since CSS nesting scopes to *all* descendants, not just island-owned ones. `.sek-editor`'s greenfield React tree has no interspersed WP-styled elements, so this hazard doesn't apply there. Verified live in the browser (see below) that WP's native button/table styling is intact on all four island pages post-change.
- **Class application** (all four island entries): `container.classList.add('sek-admin')` on the PHP-rendered mount div for mass-migration and section-usage-list (100%-React-owned content); `mountPoint.className = 'sek-admin'` on the created `<span>` for global-sections-list and sections-list (island-owned mount point *inside* a WP-owned `<td>`, never the `<td>` itself); all four portal containers switched `className` from `'sek-editor'` to `'sek-admin'`.

### 2. Hardcoded-hex cleanup ledger

Re-ran the broad discovery sweep (`rg -n '#[0-9a-fA-F]{3,6}\b|bg-\[|text-\[' src/admin/`) before touching anything — it returned exactly the eight ledger rows' sites and nothing else (`global-sections-list` and `sections-list` re-confirmed hex-free, both before and after). No straggler rows.

| # | Site | Before | Disposition |
|---|---|---|---|
| 1 | `mass-migration.css` delete-banner | `#f0f6fc`/`#bdd7f0`/`#1d4ed8` | **Lavender info idiom**, plain `var(--sek-*)` CSS (static stylesheet, per prompt Section 3): `background`/`border` → `var(--sek-color-secondary-container)`, `color` → `var(--sek-color-on-secondary-container)`. Matches sonner's shipped `bg-selection! text-selection-foreground! border-selection!` exactly — including the border sharing the *same* token as the fill (sonner's actual shipped form, not a contrast border; documented inline as a deliberate match, not an oversight). |
| 2 | `mass-migration.css` error/fetch-error banners | `#fff5f5`/`#f5c6c6`/`#c53030` | **Red consequence idiom**, `var()` fallback + `@supports (color: color-mix(in oklab, red, red))` progressive enhancement — mirrors Tailwind's own compiled two-layer pattern for `bg-destructive/15` (verified byte-for-byte against the compiled `main-pcXyH2l4.css`). `background`/`border-color` → `color-mix(in oklab, var(--sek-color-error) 15%/40%, transparent)` behind `@supports`, full-opacity `var(--sek-color-error)` as the pre-`@supports` fallback; `color` → `var(--sek-color-error)` (full opacity, matches sonner's `text-destructive!`). |
| 3 | `mass-migration.css` loading text | `#888` | **MUST → muted-foreground**: `var(--sek-color-outline)`. |
| 4 | `mass-migration.css` iframe chrome | border `#e0e0e0`, background `#fff` | Border **MUST → outline-variant**: `var(--sek-color-outline-variant)`. Backdrop **JUDGEMENT → tokenised** to `var(--sek-color-surface)` (cream): the three-arena "zero brand assertion" clause covers content rendered *inside* the iframe document, not the backdrop framing it — the backdrop is our own chrome, and pure white is a banned surface elsewhere in this app (sba-5-2's slider-thumb/GalleryField precedent). |
| 5 | `MassMigrationPage.tsx` inline styles | `#f0f0f1`/`#c3c4c7`/`#50575e` (badge), `#646970` (rebuild progress), `#888`×2 (loading, no-pending-changes) | **MUST → Tailwind utility classNames** (scope now reaches them): badge → `bg-surface-1 border border-border text-secondary-foreground`; rebuild-progress/loading/no-pending-changes → `text-muted-foreground`. Non-colour inline styles (`display`, `borderRadius: 3px`, `padding`, `fontSize`, `marginTop`) left as-is — not named in the ledger, no legibility problem observed in the browser pass. |
| 6 | `MassMigrationPendingChangeList.tsx` status colours | `#d63638`×2, `#00a32a`×3, `#888`×1 | **MUST → Tailwind utility classNames**: inline-edit error + row action-error → `text-destructive`; submitting ("Applying…") → `text-muted-foreground`; accepted/deleted/edited → `text-primary font-medium` (dropped the now-redundant `style={{ fontWeight: 500 }}` in favour of the `font-medium` utility). |
| 7 | `ScopeHandleSelect.tsx` | `#d63638`, `#646970` | **MUST → Tailwind utility classNames**: error message → `text-destructive`; empty-state message → `text-muted-foreground`. |
| 8 | `SectionUsageList.tsx` | `#888`×2 | **MUST → Tailwind utility classNames**: `text-muted-foreground` on both loading and empty-state paragraphs. |

**Closure sweep** (fixed 13-hex pattern from the prompt): `rg -n '#(f0f6fc|bdd7f0|1d4ed8|fff5f5|f5c6c6|c53030|e0e0e0|f0f0f1|c3c4c7|50575e|646970|d63638|00a32a|888)\b' src/admin/` → **exit=1, zero hits** (the ledger's known rows all went to zero; the two sweeps agree, no discrepancy to flag).

### 3. `mass-migration.css` retheme

Kept as a plain static stylesheet imported by the mass-migration entry (enqueue pipeline untouched, per the prompt) — every colour rule now references `var(--sek-color-*)` (resolves because `tokens.generated.css` is `:root`-scoped and already loaded via the main-CSS fallback enqueue, confirmed live in the compiled `massMigrationAdmin-*.css`). Radius (4px, already on-band) and font-size (13px, island-local) literals were **not** retuned — no legibility problem surfaced in the browser pass, so no change was made beyond the ledger's colour rows.

### 4. Tests in lockstep

Checked every affected test file (`MassMigrationPage.test.tsx`, `MassMigrationPendingChangeList.test.tsx`, `MassMigrationPreviewDialog.test.tsx`, `SectionUsageList.test.tsx`, plus `RowActions.test.tsx`, `DeleteWithUsageDialogue.test.tsx`, `UsageListPopup.test.tsx`, `SectionsListUsageButton.test.tsx` for the other three islands) for assertions against the removed hex/style values or the `errCls`/`empCls` className strings changed in `ScopeHandleSelect.tsx`. **None asserted the removed values** — no test file needed updating. All eight ran green post-change (88 tests). No dedicated test file exists for `ScopeHandleSelect.tsx` or any island's `main.tsx`/`index.tsx` entry point (DOM-mounting glue, untested by convention in this codebase).

### Stray-box before/after (Reality Correction #2)

Logged into the premium docker site (`https://sek.dev.tom-hopkins.com/wp/wp-admin/`, `admin`/`admin` — the documented dev credentials from `docker/README.md`) via agent-browser and live-inspected the shared portal container div on the Mass Migration and Sections admin pages:

```json
{"tag":"DIV","className":"sek-admin","bg":"rgba(0, 0, 0, 0)","border":"0px none rgb(28, 28, 24)","padding":"0px","w":1280,"h":0}
```

**After**: `height: 0`, `background: transparent`, `border: none` — the empty portal container renders nothing. **Before** (reasoned from the live `.sek-editor` field-edge rule the portal container used to carry): `.sek-editor { @apply bg-background text-foreground p-3 rounded-lg border border-input; ... }` unconditionally paints a cream background, 12px padding on all sides, and a 1px border onto ANY element with that class — an empty div would render as a ~24px-tall bordered cream strip, appended as the last child of `<body>` (i.e., visually at the very bottom of the page, below the WP footer). Full-page screenshots of Mass Migration, Section Usage, Sections, and Global Sections admin pages (post-fix) show no such strip on any of the four pages.

### `.sek-admin` background judgement (assumption A4)

Resolved as: **no blanket background on `.sek-admin` itself.** Islands keep WP-admin's native white/grey page chrome by default (nothing overrides it). Where an island surface genuinely needs a defined token-driven surface, it opts in at the *component* level, not the scope level — e.g. `MassMigrationPage.tsx`'s last-indexed badge (`bg-surface-1`, ledger row 5) and `UsageListPopup`'s Radix Dialog (`bg-popover`, pre-existing, untouched). Live-verified both read legibly: the badge's tan (`#EBE1D2`) tone against the WP-admin off-white page background, and the dialog's cream card (`#F4F0E9`) as a modal overlay (confirmed by clicking "Usage" on the Sections admin page — screenshot shows a correctly-styled cream dialog with a brand-tokenised outline "Close" button, portalled through the now-`.sek-admin` container with zero regression to the `portal-container-radix` threading contract).

## Files changed

- `/data/projects/wp-component-editor/src/index.css` — grouped `.sek-editor, .sek-admin { @tailwind utilities; }`; new minimal `.sek-admin` base rule (typography only, no field-edge treatment); extended the universal border/outline rule and the reduced-motion collapse to `.sek-admin`.
- `/data/projects/wp-component-editor/src/admin/mass-migration/mass-migration.css` — all four hex rows (1, 2, 3, 4) retokenised to `var(--sek-color-*)` references, with `@supports`/`color-mix()` progressive enhancement for the error banner's opacity-modified fill/border.
- `/data/projects/wp-component-editor/src/admin/mass-migration/main.tsx` — `.sek-admin` on the container + portal container (was `.sek-editor`).
- `/data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPage.tsx` — row 5: badge/rebuild-progress/loading/no-pending-changes hex→Tailwind utility className.
- `/data/projects/wp-component-editor/src/admin/mass-migration/MassMigrationPendingChangeList.tsx` — row 6: inline-edit-error/submitting/accepted/deleted/edited/action-error hex→Tailwind utility className.
- `/data/projects/wp-component-editor/src/admin/mass-migration/ScopeHandleSelect.tsx` — row 7: error/empty message hex→Tailwind utility className.
- `/data/projects/wp-component-editor/src/admin/global-sections-list/index.tsx` — `.sek-admin` on the portal container + each row's mount span (was `.sek-editor`).
- `/data/projects/wp-component-editor/src/admin/section-usage-list/main.tsx` — `.sek-admin` on the container + portal container (was `.sek-editor`).
- `/data/projects/wp-component-editor/src/admin/section-usage-list/SectionUsageList.tsx` — row 8: loading/empty text hex→Tailwind utility className.
- `/data/projects/wp-component-editor/src/admin/sections-list/main.tsx` — `.sek-admin` on the portal container + each row's mount span (was `.sek-editor`).

No PHP file was touched — the class-attribute-only exception for `AdminPages.php` was available but not exercised; `classList.add()` client-side was simpler and sufficient. Flagged for sba-6-2 in Coordination notes below.

## Sweep table

| Candidate site | Decision | Reason |
|---|---|---|
| `rg -n '#[0-9a-fA-F]{3,6}\|bg-\[\|text-\[' src/admin/` (discovery sweep, pre-work) | baseline confirmed | Returned exactly the eight ledger rows' sites; zero stragglers in `global-sections-list`/`sections-list`. |
| `rg -n '#(f0f6fc\|bdd7f0\|1d4ed8\|fff5f5\|f5c6c6\|c53030\|e0e0e0\|f0f0f1\|c3c4c7\|50575e\|646970\|d63638\|00a32a\|888)\b' src/admin/` (closure sweep) | fix confirmed | exit=1, zero hits. |
| `rg -n "className = 'sek-editor'" src/admin/` | fix confirmed | exit=1, zero hits — all four portal containers migrated. |
| `rg -n 'sek-admin' src/admin/ src/index.css` | fix confirmed | exit=0 — scope present in all four entries + index.css. |
| Test files for the four islands (8 files) | no-change-needed | None asserted the removed hex/style values or the `errCls`/`empCls` strings; all 88 tests green unmodified. |
| `AdminPages.php` island-host echo lines | skip | class-attribute-only PHP edit was permitted but not required; `classList.add()` achieves the same result without touching a read-only-this-task file. |
| `src/css/preflight.css` | skip (judgement) | Extending the reset to `.sek-admin` would strip WP-native `.button`/`.wp-list-table` styling co-mingled inside the same React subtree on the mass-migration page — documented as a JUDGEMENT row above, not silently retained. |
| `src/css/wp-overrides.css` unscoped input resets | no-change-needed (pre-existing, observed) | Already reach island pages via the main-CSS fallback enqueue (a pre-existing condition per Reality Correction #3). Browser pass across all four island pages (Mass Migration, Section Usage, Sections, Global Sections) showed no visible degradation of native WP controls beyond what already existed before this task; no change made, no worsening observed. |

## Deviations

1. **Preflight not extended to `.sek-admin`** — judgement call the prompt explicitly left open (not a deviation from an instruction, a resolution of a named judgement row). Rationale and evidence in "What was implemented" §1 and the sweep table above. `pre_approved: true` (prompt-sanctioned judgement), `budget_counted: false`.
2. **No background baked into `.sek-admin`'s base block** — same shape: prompt named this as "learned at the browser, not assumed" (assumption A4); resolved as documented above, confirmed legible live.
3. **TSX hex literals converted to Tailwind utility classNames rather than `style={{ color: 'var(--sek-color-…)' }}`** — the prompt's own stated preference order once the scope reaches these mount roots (verified true — all four islands' React content is a descendant of a `.sek-admin`-classed ancestor). `style` was retained only for non-colour properties (layout, sizing) that had no utility-class equivalent already in play at the same call site.
4. **`mass-migration.css` kept as plain `var()`-referencing CSS**, not migrated into Tailwind utility classNames on the JSX side — this is the prompt's own named alternative for this specific file ("Reference tokens via `var(--sek-color-…)`"), chosen over the utility-migration path because the file is explicitly scoped to stay a static stylesheet (its own enqueue pipeline, not moved into `index.css`).
5. **`color-mix()`/`@supports` progressive-enhancement pattern in `mass-migration.css`** — not named explicitly in the prompt, but required to byte-match sonner's shipped `/15`/`/40` opacity forms in a file outside Tailwind's own compilation pipeline; mirrors Tailwind's own compiled output for the identical utility (`bg-destructive/15`), verified side-by-side against `main-pcXyH2l4.css`. In-scope per the prompt's explicit instruction to "match the live forms exactly (e.g. the border token and opacity suffixes)."
6. **No PHP file touched** — the `AdminPages.php` class-attribute exception was available (per Boundaries) but not needed; `classList.add()` in the JS entries was sufficient and keeps PHP fully read-only this task, consistent with the Boundaries default.

No rules.json conflict was found against this prompt's own pins — `toast` (lavender info / red-consequence-only), `_global` (semantic-tokens-only), and the sba-5-2 shipped forms all matched the dispositions above verbatim.

## Coordination notes

- `src/index.css` is shared with all of Phase 5's tasks (sba-5-1 through sba-5-4). This task's edits are purely additive (new grouped selectors, one new rule block) — no existing Phase-5 rule, slot mapping, or motion value was touched or reordered.
- **Flag for sba-6-2** (PHP admin-page chrome, out of scope here): the four island containers currently receive their `.sek-admin` class via client-side `classList.add()`/`.className =` in the JS entries, not server-side in `AdminPages.php`'s echo lines — the PHP-edit exception named in this task's Boundaries was available but not exercised. If sba-6-2 wants the class present server-side (e.g. to avoid any FOUC before the ESM entry hydrates, or because PHP-rendered chrome around the container needs the same scope), that's an open option for that task to pick up; nothing here blocks it either way.
- No sibling-task deliverable was touched this session.

## Lessons applied

- **`handoff-runtime-read`** (weight 5, mandatory Step 0): read `sba-5-1/handoffs/generator-result-1.md` and both `sba-5-2/handoffs/generator-result-{1,2}.md` iterations in full before any edit; cross-verified the slot-mapping table, the `--color-selection` addendum, and sonner's shipped classNames against the live files — zero drift found, and every colour disposition in this task's ledger cites the live-verified vocabulary rather than the prompt's own approximated candidates.
- **`refactors-replace`** (weight 4): every MUST-row hex literal is deleted outright — no dual old/new colour path, no commented-out hex values, no fallback `.sek-editor` className left alongside the new `.sek-admin` one anywhere in the four island entries.
- **`bundle-rebuild-precondition-for-typescript-regressions`** (weight 5): ran `npm run build:premium` then `npm run build:free` after all source edits landed. Confirmed via content-hash diff that every island's compiled chunk moved (`massMigrationAdmin-CfDQge3A.css` → `massMigrationAdmin-BJriPcAw.css`; `main-CnvtWsUz.css` → `main-pcXyH2l4.css`; `sectionUsageList-*`, `globalSectionsList-*`, `sectionsListUsageButton-*` all rebuilt with fresh hashes) before running the agent-browser verification pass — the browser observations above are against freshly rebuilt bundles, not stale ones.
- **`portal-container-radix`** (weight 2): live-verified, not just code-read — clicked "Usage" on the Sections admin page and confirmed the Radix Dialog rendered correctly styled (cream card, brand-tokenised outline button) through the now-`.sek-admin` portal container, with zero regression to the three-part threading contract across the className swap.
- **`test-failures-never-out-of-scope`** (weight 5): ran `npm run type-check` (clean), `npm run lint` (clean), the eight affected/related island test files directly (88 tests, all green), and the full suite (`npx vitest run`, 131 files / 2053 tests, all green) — nothing was skipped, weakened, or deferred.

## Boundaries confirmation

`npm run build:premium` and `npm run build:free` both completed successfully as the Boundaries-sanctioned smoke check (plus `type-check`/`lint`/full-suite spot-checks beyond the named smoke check, all clean — no red state was passed through). `git status --short` shows exactly the ten files enumerated above, all `M` (modified); no new files, no deletions, no `dist/` artefacts tracked, no PHP file touched. No git staging/commit command was run. No progress entries or task-status updates were written. No sub-agent was spawned. No Playwright spec was authored or modified. The free plugin, `AssetLoader.php`, fonts, and PHP page chrome were not touched.
