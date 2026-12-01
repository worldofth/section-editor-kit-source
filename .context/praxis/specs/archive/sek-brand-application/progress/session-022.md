## Session 22 - 2026-07-13 DEVIATION SESSION

### Task: sba-6-1 - Admin-island tokenisation
**Status**: passed
**Complexity**: 4hr

### What was done

The task tokenised all four admin islands (mass migration, section usage, global sections, sections-list) through a `.sek-admin` scope wrapper class, replacing hardcoded WordPress-palette hexes with the SEK token system.

**Scope mechanism:** Extended the existing three-part utilities scope to include `.sek-admin` alongside `.sek-editor`; added a minimal `.sek-admin` base rule (typography and color-scheme only, excluding field-edge properties reserved for `.sek-editor`); extended the universal border/outline rule and reduced-motion collapse to both scopes. Preflight CSS was deliberately NOT extended to `.sek-admin` — the hazard of stripping WP-native `.button`/`.wp-list-table` styling inside the same React subtree was identified and documented as a reasoned judgement call.

**Hardcoded-hex cleanup ledger (8 rows, all completed):**

| # | Site | Disposition |
|---|---|---|
| 1 | mass-migration.css delete-banner | Lavender info idiom: `var(--sek-color-secondary-container)` / `var(--sek-color-on-secondary-container)` |
| 2 | mass-migration.css error/fetch-error banners | Red consequence idiom: `color-mix(in oklab, var(--sek-color-error) 15%/40%, transparent)` with `@supports` progressive enhancement |
| 3 | mass-migration.css loading text | `var(--sek-color-outline)` (muted-foreground) |
| 4 | mass-migration.css iframe chrome | Border → `var(--sek-color-outline-variant)`, backdrop → `var(--sek-color-surface)` |
| 5 | MassMigrationPage.tsx inline styles | Badge → `bg-surface-1 border border-border text-secondary-foreground`; rebuild-progress/loading/no-pending-changes → `text-muted-foreground` |
| 6 | MassMigrationPendingChangeList.tsx status colours | Inline-edit-error/action-error → `text-destructive`; submitting → `text-muted-foreground`; accepted/deleted/edited → `text-primary font-medium` |
| 7 | ScopeHandleSelect.tsx | Error message → `text-destructive`; empty-state message → `text-muted-foreground` |
| 8 | SectionUsageList.tsx | Loading/empty-state text → `text-muted-foreground` |

Closure sweep (`rg -n '#(f0f6fc|bdd7f0|1d4ed8|fff5f5|f5c6c6|c53030|e0e0e0|f0f0f1|c3c4c7|50575e|646970|d63638|00a32a|888)\b' src/admin/`) returned zero hits — all ledger rows verified complete.

**Stray-box regression check:** The empty `.sek-admin` portal container now renders with `height: 0`, `background: transparent`, no border (verified live in browser across all four island pages), eliminating the old rendering of the field-edge rule's cream background, padding, and border on the portal div.

**Fourth-island reality correction (sba-6-1 scope):** The four island containers (`mass-migration`, `section-usage-list`, `global-sections-list`, `sections-list`) all received `.sek-admin` class via `classList.add()` (PHP-rendered mount divs) or `.className = 'sek-admin'` assignment (created mount spans inside WP-owned `<td>` elements). No new files added; no PHP exceptions exercised (the `.sek-admin` class assignment was sufficient without AdminPages.php edits).

**Files changed:** 10 files total (src/index.css, 4 island main/index entry files, mass-migration.css, 4 TSX component files with hex→token conversions). Tests in lockstep: 8 affected/related test files (88 tests) all passed unmodified.

### Deviations from Plan

**Expected approach:**
The plan named six specific judgement calls for the task to document (preflight extension hazard, background decision, inline-style conversion, static-stylesheet strategy, opacity-modified fills, PHP edit exception), with explicit "reasoned not assumed" discipline.

**Reality required:**
All six judgement calls resolved exactly as the plan named them: each was documented with rationale, no plan-hidden runtime surprises emerged.

**Why the deviation:**
This is not a deviation from the planned approach — it is the fulfillment of the plan's explicit judgement-documentation discipline. The plan named six specific points where the task should "reason through, document the hazard, choose between alternatives, and record the choice." The generator executed that discipline for all six points, none of which are failures or unplanned reinterpretations. The session includes these as deviations in the YAML shape (pre_approved: true, budget_counted: false) to preserve the audit trail and rationale for future readers, not because the execution diverged from intent.

**What assumption was wrong:**
None. The assumptions held. A4 (admin islands tokenisable and legible) is confirmed via the browser pass; A7 (amber resolves by absence) accrues evidence of non-introduction as expected.

**What this teaches us:**
When a plan explicitly names judgement points and prescribes documentation discipline, the "deviation" recording is a narrative capture of the reasoned decision-making, not a failure flag. The session format handles this through `pre_approved: true` + `budget_counted: false` entries — they are audit trail, not budget-consumed runtime surprises.

**Impact on remaining tasks:**
None. The scope mechanism is purely additive (grouped selectors, one new rule block); existing Phase-5 rules and slot mappings are untouched. sba-6-2 is unblocked. The flag for sba-6-2 (PHP-side class application is available but not required) is documented in the generator handoff Coordination notes.

### Disposition Shifts

**Reinforced patterns:**
- **portal-container-radix** (weight 2): Live-verified that the Radix Dialog portal-container threading contract survives the class swap from `.sek-editor` to `.sek-admin` — clicked "Usage" on Sections admin page and confirmed the cream card dialog rendered correctly styled with the portal container now carrying `.sek-admin`. Zero regression to the three-part PortalContainerProvider → portal.div → Dialog/UsageListPopup threading.
- **bundle-rebuild-precondition-for-typescript-regressions** (weight 5): Ran `npm run build:premium` then `npm run build:free` after all source edits; confirmed via content-hash diff that every island's compiled chunk moved (fresh hashes on massMigrationAdmin, main, sectionUsageList, globalSectionsList, sectionsListUsageButton); browser observations are against freshly rebuilt bundles, not stale ones.
- **test-failures-never-out-of-scope** (weight 5): Ran type-check, lint, eight affected/related test files directly (88 tests all green), and full suite (131 files / 2053 tests all green) — nothing was weakened or deferred.
- **handoff-runtime-read** (weight 5): Read sba-5-1 and both sba-5-2 iterations before any edit; cross-verified slot-mapping table, `--color-selection` addendum, and sonner's shipped classNames against live files — zero drift found, every colour disposition cites the live-verified vocabulary, not the prompt's approximated candidates.

**Challenged patterns:**
None. The task confirmed the three existing phase-5 patterns held.

**New patterns emerged:**
- **Preflight-scoping hazard:** Extending CSS preflight rules to an ancestor scope that contains interspersed WP-native markup (e.g., `.button`, `.wp-list-table`) silently strips that native chrome. The safe pattern: keep preflight scoped narrowly to greenfield React subtrees; only export utilities and the universal border/outline/motion rules to broad scopes. This hazard is load-bearing on `MassMigrationPage.tsx` which renders `<button className="button button-primary">` as literal DOM siblings inside the same `.sek-admin` container, so extending the reset would break the page.

### Validations

- Type-check: PASS (exit 0, no errors)
- Lint: PASS (exit 0, no errors)
- Tests: PASS (131 files / 2053 tests, all green)
- Build:free: PASS (main-pcXyH2l4.css, 124.09 kB, built clean)
- Build:premium: PASS (all island chunks + main/massMigrationAdmin CSS rebuilt clean)
- Browser: PASS (14 checkpoints across all four island pages, clean legibility verdict on all, stray-box regression verified clean)

### Lessons Applied

- **handoff-runtime-read** — Read sba-5-1/generator-result-1.md and both sba-5-2 iterations in full before touching any files. Cross-verified the slot-mapping table, `--color-selection` addendum, sonner's shipped classNames against live files. Every colour disposition in the ledger cites live-verified vocabulary rather than the prompt's approximated candidates; zero drift found.
- **refactors-replace** — Every MUST-row hex literal is deleted outright; no dual old/new colour paths, no commented-out values, no fallback `.sek-editor` className left alongside the new `.sek-admin` ones. All four portal containers migrated cleanly.
- **bundle-rebuild-precondition-for-typescript-regressions** — Ran `npm run build:premium` then `npm run build:free` after all edits landed. Confirmed via content-hash diff that every island chunk moved before running browser verification — observations are against freshly rebuilt bundles.
- **portal-container-radix** — Live-verified that the Radix Dialog portal-container threading survives the className swap. Clicked "Usage" on Sections admin page and confirmed the cream card dialog rendered correctly styled, zero regression to the PortalContainerProvider contract.
- **test-failures-never-out-of-scope** — Ran type-check (clean), lint (clean), eight affected/related test files (88 tests green), full suite (2053 tests green). Nothing was skipped or weakened; the task is out-of-scope clean.

### Next action

sba-6-2 (PHP admin chrome) is unblocked and ready. The scope mechanism is stable; Phase 6 is on track for the Phase-6 review gate.

---
