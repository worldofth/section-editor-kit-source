# Session 022: ms-6-2 — Kit README + wire the Download CTA

**Task**: Author kit README (choice + install + manual wp.org prerequisite + demo-importer pointer) + wire Download CTA  
**Status**: passed  
**Timestamp**: 2026-10-01T14:00:00Z  
**Type**: standard

## Summary

Authored the complete `marketing-site/kit/README.md` in place of ms-6-1's placeholder, replacing the `TODO (ms-6-2)` marker with full content covering the two-theme framing, manual SEK-plugin prerequisite, per-theme install steps (Sage with Composer, classic with no build), demo-content importer pointer (verified against live admin code), and MIT vs GPL license split. Wired both "Download the starter kit" CTA buttons (`StarterKitHero.astro`, `ConvertBand.astro`) to the emitted ZIP's public path (`/downloads/starterkit-kit.zip`), replacing the ms-3-3 `#` exemption comments with wiring notes. ZIP was re-injected with the full README via `npm run build`; byte-identical verification confirmed.

## Generator's Approach

**No deviations from plan**. The generator authored the README directly against the task prompt's five research requirements (Sage-vs-classic choice narrative, per-theme install steps, manual wp.org plugin prerequisite, demo-importer pointer, MIT/GPL license distinction), verified each research item against live source (theme trees, admin code), and wired the CTA buttons using the simplest authorized shape (relative ZIP path inlined directly on the `href` attribute, no config export or `Button.astro` modifications). The README stayed a "developer's README" (no marketing copy, no manufactured social proof) per the prompt's constraint. All 19 banned terms + em-dash swept clean (zero hits across all 20 sweeps). The prompt's authorization for optional config threading and `download`-attribute additions was honored by the judgement to use the default (simplest) shape in both cases.

## What Changed

- **`marketing-site/kit/README.md`**: Replaced ms-6-1's `TODO (ms-6-2) - [placeholder text]` with fully authored README covering choice (Sage = Blade/Composer/Vite for existing builders; classic = plain PHP/no-build), Sage install (copy folder, `composer install`, activate; pre-built `public/build/` included), classic install (copy folder, no build dependencies, pre-built CSS/JS included), manual SEK-plugin prerequisite (before you start), demo-content importer pointer (`Config Editor` menu → `Sections` screen → `Demo content` panel → `Import demo content` button, verified against live `AdminPages.php`/`Strings.php`/`DemoImporter.php`), and MIT (kit) vs GPL (plugin, separate, from wp.org) license split.

- **`marketing-site/src/components/sections/StarterKitHero.astro`**: Line 33, set `<Button href="/downloads/starterkit-kit.zip">Download the starter kit</Button>` (was `<Button href="#">...`); replaced ms-3-3's "deferred to ms-6-1" exemption comment with wiring note: "DOWNLOAD HREF (ms-6-2): wired to the emitted kit ZIP's public path".

- **`marketing-site/src/components/sections/ConvertBand.astro`**: Line 30, same `href` wiring and comment update.

**Git status**: exactly three files touched (`kit/README.md`, `StarterKitHero.astro`, `ConvertBand.astro`); gitignored `dist/` and `public/downloads/` outputs do not appear.

## Research § 5 Content Checklist (Completeness Contract)

| Requirement | Satisfied where |
|---|---|
| Sage-vs-classic choice narrative | "Pick a theme" section: Sage = Blade + Composer-managed deps + Vite; classic = plain PHP, no Composer, no build; neither is "better"; explicitly framed as "pick the one that matches how you already build" |
| Per-theme install steps, accurate to actual activation | "Install: `starterkit`" (copy → `composer install` → activate; `public/build/` ships pre-built, no `npm` needed to run); "Install: `starterkit-classic`" (copy → activate; `public/css`/`public/js` pre-built, no Composer, no build) — verified against live theme trees (both themes' `functions.php`/`package.json`/`style.css`/`.sek.yml`) |
| Manual wp.org plugin prerequisite | "Before you start: install the SEK plugin" section up front (before theme-picking); states plainly kit is non-functional without the plugin installed and active separately |
| Demo-content importer pointer | "See the sections with real content" section; names exact admin path (`Config Editor` menu → `Sections` screen → `Demo content` panel → `Import demo content` button); verified against `AdminPages.php` `registerMenu()`/`renderDemoContentPanel()` and `Strings.php` label strings (not invented); notes demo images live in plugin, not kit |
| MIT (kit) vs GPL (plugin) license, kept distinct | "License" section; kit is MIT (open for client work, keep notice), plugin is separate GPL download from wp.org; kit does not bundle or install plugin |

**Completeness verdict**: All five research items present and verified against live source. No item invented or deferred.

## Banned-Term + Em-Dash Sweep (Enumerate-Then-Reconcile)

Ran the full inventory-independent 19-stem banned-term sweep plus one em-dash sweep (20 passes total, each independent via `rg`). Every sweep returned zero hits; all 20 dispositions are **Verified-absent**. README was authored directly against the brand terminology bank + do/don't pairs rather than written-first-then-swept, which is why the sweep landed at zero rather than surfacing reword candidates — but the sweep was run in full per the completeness-contract discipline.

| Stem | Hits | Disposition |
|---|---|---|
| solution | 0 | Verified-absent |
| page builder | 0 | Verified-absent |
| component | 0 | Verified-absent |
| block | 0 | Verified-absent |
| custom | 0 | Verified-absent |
| content type | 0 | Verified-absent |
| seamless | 0 | Verified-absent |
| frictionless | 0 | Verified-absent |
| effortless | 0 | Verified-absent |
| easy | 0 | Verified-absent |
| simple | 0 | Verified-absent |
| powerful | 0 | Verified-absent |
| robust | 0 | Verified-absent |
| disrupt | 0 | Verified-absent |
| revolutionary | 0 | Verified-absent |
| game-changing | 0 | Verified-absent |
| innovative | 0 | Verified-absent |
| smart | 0 | Verified-absent |
| clever | 0 | Verified-absent |
| em dash (U+2014) | 0 | Verified-absent (three-beat punctuation rendered as ASCII ` - `, colons, parentheses per brand convention; matches `StarterKitHero.astro`'s own copy style) |

## CTA Wiring Verification

- Both anchors read live via `agent-browser eval` on `npm run preview` server (port 4321): `href="/downloads/starterkit-kit.zip"` on both sites.
- ZIP confirmed present and genuinely fetchable: `curl http://localhost:4321/downloads/starterkit-kit.zip` → HTTP 200, 247303 bytes.
- Ms-3-3 "deferred to ms-6-1" exemption comments fully replaced with wiring notes (no stale "deferred" language survives).
- ZIP re-injected with full README via `npm run build` and `build-kit-zip` hook; `diff <(unzip -p public/downloads/starterkit-kit.zip README.md) kit/README.md` → exit 0 (byte-identical).

## Coordination Notes (Carry-Forward)

**ms-6-1 ZIP-regeneration carry-forward (open)**: The generated ZIP is gitignored in the monorepo and must be committed into / regenerated in the extracted marketing-site repo at Phase 8 (ms-8-2). Confirmed still relevant — this session confirmed the ZIP carries the full README and is bitwise reproducible. Remains open pending Phase 8 extraction.

**ms-4-1 plugin-vs-kit framing (addressed)**: The README honors the ms-4-1 carry-forward note: kit is MIT (developer resource, can be used in client work), plugin is separately distributed via wp.org under GPL. The README explicitly states "This kit does not bundle the plugin and does not install it for you" and frames the plugin as a separate manual wp.org download prerequisite. Disposed as addressed by this phase's README content.

**wp.org URL manual-swap coordination note**: The README's literal `https://wordpress-org.example.invalid` matches `urls.ts`'s `wpOrgUrl` fallback exactly. The URL is a placeholder-literal pair (README is static Markdown; cannot consume config at build time). The README names this explicitly ("This URL is a placeholder — swap it for the real WordPress.org listing once the plugin is published there."), so the swap is visible to whoever does it. Remains open as a manual-swap coordination point pending Phase 8 wp.org publication workflow.

## Lessons Applied

- **enumerate-then-reconcile-for-completeness-contracts** (weight 3): Ran all 20 banned-term/em-dash sweeps as independent `rg`/`grep` passes (not a single combined pass, and not skipped on "felt clean" instinct); reconciled all 20 in the table above, all landing at Verified-absent.

- **handoff-runtime-read** (weight 5): Read every file in the task's runtime-read list live before editing — ms-6-1's generator handoff (exact ZIP/README paths), both theme trees' `functions.php`/`package.json`/`.sek.yml`/`style.css`, live `DemoImporter.php`/`AdminPages.php`/`Strings.php` (to get admin paths right, not invent them), live `voice.yaml`/`voice-rulebook.md`, live `StarterKitHero.astro`/`ConvertBand.astro`/`Button.astro`.

- **test-failures-never-out-of-scope** (weight 5): `marketing-type-check`, `marketing-test` (voice gate), and `marketing-build` all confirmed green post-edit; browser CTA check run to completion (not skipped) with full teardown.

- **live-user-reproductions-belong-to-agent-browser-not-playwright**: CTA-resolves check was run directly via `agent-browser` against `npm run preview` server, not drafted as Playwright spec.

## Assumption Validation Log Audit

No Assumption Validation Log in `marketing-site/spec.md` — this phase adds documentation prose + CTA wiring; it validates no assumption. A1 (pre-built Sage renders on activation) is ms-6-1's row. AVL remains unchanged.

## Diagrams

None — the task specifies `diagrams: []`. The Download CTA → emitted ZIP integration wiring is now complete; no existing diagram documents this arc, and none was authored this phase.

## Verification Summary

- `marketing-type-check`: 42 files, 0 errors / 0 warnings / 0 hints.
- `marketing-test`: 2 files, 52 tests, all passed (voice gate green; `Button.astro` call-site edits scanned).
- `marketing-build`: succeeded; README injected into ZIP; pre-built theme trees confirmed byte-clean.
- Browser: both CTA anchors confirmed `href="/downloads/starterkit-kit.zip"` via `agent-browser eval`; ZIP confirmed fetchable at `/downloads/starterkit-kit.zip` (HTTP 200, 247 KB).
- `git status --porcelain`: three expected files; gitignored outputs absent.

## Deviations

**None**. Generator followed the task prompt's default shape throughout: README authored to every research §5 requirement, register kept to developer prose (no marketing copy), CTA wiring used the simplest authorized shape (relative ZIP path inlined directly, no config export, no `Button.astro` modifications).
