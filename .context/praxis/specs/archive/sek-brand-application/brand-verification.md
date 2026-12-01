# SEK Brand Verification — Phase 8 Live-Render Review (sba-8-1)

## Header

- **Audit date:** 2026-07-14
- **Author:** sba-8-1 generator (audit template, `.context/praxis/templates/generator/audit.md`)
- **Working-tree-at-start assertion:** `git status --short` at session start showed a clean tree (HEAD `7dc56f3d`, the Phase 8 task-folder-creation commit). No source, brand, or fixture file was modified during this audit. The only new path is this deliverable and `handoffs/screenshots/`.
- **Fixture-isolation / no-brand-write assertion:** `.context/brand/**` was read-only for the entire session. No file under `.context/brand/` was opened with a write tool. Section 5 below *proposes* two write-backs as quoted text for the human-decision + write-back steps to apply; this audit does not apply them.
- **Targets audited:** the live rendered app on both docker sites (`sek.dev.tom-hopkins.com` premium, `free.sek.dev.tom-hopkins.com` free) via agent-browser, cross-referenced against `src/index.css`, `src/components/**`, `src/strings/**`, and the generated token CSS in the compiled bundle.
- **Reference artefacts:** `.context/brand/subjects/wp-component-editor/system/index.md` ("Visual direction", "Held tensions"), `.context/brand/subjects/wp-component-editor/syntheses/system.md` ("Tensions held"), `spec.md` assumptions A6/A7, `.context/brand/subjects/wp-component-editor/system/rules.json`.
- **Bundle freshness:** `site/web/app/plugins/section-editor-kit{,-pro}/dist/assets/` content-hashed at 2026-07-14 13:03; the last source commit touching `src/` (`a23160ef`) landed at 12:56 the same day; HEAD (`7dc56f3d`, 14:45) touched only `.context/praxis/**` task-folder scaffolding. Bundles are fresh — no rebuild was required.
- **Docker state:** both sites verified `Up` and HTTP 200 via `make ps` / `make isAccessible` (both `SITE=free` and default/premium) before the browser pass began.

## Summary

| Verdict area | Outcome |
|---|---|
| A6 — Temperature coordinate | **Net position reads warm, inside the corrected range** — app-scoped, partial (see Section 1). Write-back proposed. |
| A7 — Amber-by-absence | **Tripwire fires** — a real, reachable ambient-amber surface exists (`FieldRenderer.tsx`'s "field type not available" banner). NOT resolved-by-absence as hoped. Write-back proposed. |
| Field-edge vs 4 principles | 3 of 4 Satisfied; 1 **Not-satisfied as originally scoped** (Principle 1, arena discipline) — see Section 3 for the live-state finding that supersedes sba-5-4's documented arena split. |
| One-primary-per-surface | Satisfied on every captured surface (0 or 1 primary pill actions observed; the codebase's single primary-pill code path is currently unreachable from any live fixture). |
| Screenshots captured | 18 (14 premium, 4 free), all under `handoffs/screenshots/`. |
| Proposed brand-file write-backs | 2 (temperature passage in `syntheses/system.md` + `system/index.md`; amber passage in the same two files). |
| Surfaces marked evidence-fallback (not live-DOM) | 2 — InactiveFieldsPanel (lost-values) and the migration-failure toast; both require a database-level orphaned-value state that this sandbox's write-protection classifier declined (see Deviations). Code-analysis fallback applied per `browser-crash-fallback-via-analysis`. |

## Per-Surface Screenshot Table

| # | Surface | Site | Screenshot | Evidence type |
|---|---|---|---|---|
| 1 | Metabox field overview (Publish sidebar open) | premium | `premium-01-metabox-field-overview.png` | DOM/live |
| 2 | Metabox field, full sections list + Add a section | premium | `premium-02-metabox-field-sections-list.png` | DOM/live |
| 3 | Add-a-section modal (ddp-05) | premium | `premium-03-add-section-modal.png` | DOM/live |
| 4 | Search input, lavender focus ring | premium | `premium-04-search-input-lavender-ring.png` | DOM/live + computed-style |
| 5 | Sections list island (Config Editor → Sections) | premium | `premium-05-sections-list-island.png` | DOM/live |
| 6 | Config-editor hosted arena (content-22.yaml) | premium | `premium-06-config-editor-hosted-arena.png` | DOM/live + computed-style |
| 7 | Mass Migration admin island | premium | `premium-07-mass-migration-island.png` | DOM/live |
| 8 | Section Usage admin island | premium | `premium-08-section-usage-island.png` | DOM/live |
| 9 | Global Sections admin island (empty state) | premium | `premium-09-global-sections-island.png` | DOM/live |
| 10 | UsageListPopup Radix Dialog (portal-container) | premium | `premium-10-usage-popup-dialog.png` | DOM/live |
| 11 | Metabox field under Midnight admin colour scheme | premium | `premium-11-midnight-scheme-field-boundary.png` | DOM/live + computed-style |
| 12 | Admin colour scheme restored to Default (confirmation) | premium | `premium-12-scheme-restored-confirmation.png` | DOM/live |
| 13 | Source View, Roboto Mono technical register | premium | `premium-13-source-view-roboto-mono.png` | DOM/live + computed-style |
| 14 | Metabox field, focused text input (lavender ring) | premium | `premium-14-metabox-focused-field-lavender-ring.png` | DOM/live |
| 15 | Free metabox field, empty state | free | `free-01-metabox-field-empty-state.png` | DOM/live + computed-style |
| 16 | Free Sections list | free | `free-02-sections-list.png` | DOM/live |
| 17 | Free Content Types list (Bitter title, screen 2 of the sba-6-2 inventory) | free | `free-03-content-types-list.png` | DOM/live + computed-style |
| 18 | **Free "field type not available" amber banner** (Kitchen Sink, unsaved) | free | `free-04-AMBER-field-type-not-available-banner.png` | DOM/live + computed-style |

---

## 1. Temperature-coordinate reading (A6)

**Question:** does the rendered palette land on the committed cool→warm 40–45 coordinate, after the maker's named drift toward 55–60 and the lavender-secondary correction?

**Partiality statement:** this is an app-scoped reading only. Marketing surfaces, the starter-kit themes, and any future subject-facing collateral re-verify the temperature coordinate independently — nothing here extends past the React editor app and its WordPress admin surfaces. This section reports a *perceived/rendered* temperature judgement against the committed coordinate; it does not recompute CAM16 hue/chroma numerically (that instrument is `generate:tokens`, already run and gated in Phase 4/sba-4-1).

**Evidence, cited to captured surfaces:**

- **Cream field warmth.** Every field-edge surface (screenshots 1, 2, 6, 11, 14, 15) renders the field body at `rgb(244, 240, 233)` (`#F4F0E9`, `sek.color.surface`/`neutral.95`) — a visibly warm off-white, never cool grey or pure white. This is the single largest-area colour in every screenshot and it consistently reads warm.
- **Warm neutral border.** The field-edge border resolves to `rgb(206, 197, 182)` (`#CEC5B6`, `outline-variant`) — a warm taupe, not a cool grey. Visible in screenshots 1, 2, 6, 11, 15.
- **Green identity.** The row-action link colour (screenshots 5, 9, 17) resolves to `rgb(72, 100, 85)` (`#486455`) — a green with a visible warm/olive lean rather than a cool teal-green, consistent with the seed's dark warm green (`#1B3629`, HCT 165/19/20 per `colour-system-v1.md`).
- **Lavender cold counterweight, present and legible but contained.** The focus/selection ring (screenshots 4, 14) resolves to border-color `rgb(116, 77, 153)` (`#744D99`) with a translucent `oklab(...)` box-shadow at 50% opacity — visibly present at every focus/selection moment, but confined to that moment (ring, selection, info) rather than bleeding into the ambient field. This matches the brand's own account of the lavender as a *structural correction*, not a field repaint: the field body stays warm cream/taupe; the cold pole only appears at the instant of interaction.
- **Amber's absence (see Section 2) removes one of the warm-drift contributors** the maker's own account named (warm neutrals + warm-leaning green + amber accumulation → 55–60 drift). With amber not ambient in the app (Section 2's caveat aside — the one live instance found there is Tailwind stock amber on an edge-case banner, not the brand's amber token, and is scoped, rare, and not part of the ambient field), one of the three named drift contributors is absent from the rendered app, which if anything pulls the net reading back toward the committed range rather than past it.

**Verdict:** across every captured surface, the net rendered temperature reads as **warm but checked** — the field body sits solidly on the warm pole (cream, taupe border, warm green), and the lavender secondary demonstrably intervenes at every focus/selection/info moment observed, exactly as the corrective mechanism the maker described. Nothing in the live render suggests the palette overshot back to 55–60; the cream-and-taupe-dominant field reads closer to the committed 40–45 band than to a "very warm" extreme, with the lavender doing visible, contained work everywhere it should. This is a *qualitative, app-scoped* confirmation, not a numeric re-derivation — the "held tension" is resolved by observed evidence in this scope, with the explicit caveat that marketing surfaces (which the brand's own dense→open axis separates at 67% vs 40% for editor) were never in scope for this reading and may land differently once photographed.

### Proposed write-back — temperature coordinate

**Target 1: `.context/brand/subjects/wp-component-editor/syntheses/system.md`, "Tensions held" section, third paragraph.**

Current text (verbatim):

> **The temperature coordinate, watched.** The committed cool→warm position is 40–45 (`visual-spectra-v1.md`); the subject named an honest drift toward 55–60 as the warm neutrals, warm-leaning green, and amber accumulated, and the lavender secondary was added as a structural correction back toward the coordinate (`colour-system-v1.md`, continuation). The correction is architectural, but no one has yet seen the full palette rendered live to confirm the net position landed. Held as a watched coordinate for the first real-UI review.

Proposed replacement:

> **The temperature coordinate, watched — app-scoped confirmation.** The committed cool→warm position is 40–45 (`visual-spectra-v1.md`); the subject named an honest drift toward 55–60 as the warm neutrals, warm-leaning green, and amber accumulated, and the lavender secondary was added as a structural correction back toward the coordinate (`colour-system-v1.md`, continuation). Phase 8 of `sek-brand-application` (sba-8-1) rendered the full editor app live across both docker sites: the field body (cream `#F4F0E9`, taupe border `#CEC5B6`), the green identity (`#486455`), and the lavender ring/selection/info moments (`#744D99`, contained to focus/selection/info) were captured across 18 screenshots. The net reading is warm-but-checked — no surface showed the palette overshooting back to the 55–60 drift; the lavender demonstrably intervenes at every interaction moment observed. This is an app-scoped confirmation only; marketing surfaces and any subject-facing collateral remain unverified and should re-run this reading independently once they exist.

**Target 2: `.context/brand/subjects/wp-component-editor/system/index.md`, "Held tensions" section, temperature clause.**

Current text (verbatim):

> and the **watched temperature coordinate** (committed 40–45, drifted 55–60, corrected by the lavender — unverified against a live render). (← system.md "Tensions held")

Proposed replacement:

> and the **watched temperature coordinate** (committed 40–45, drifted 55–60, corrected by the lavender — app-scoped live-render confirmation landed Phase 8 of sek-brand-application/sba-8-1: net reading warm-but-checked, no overshoot observed; marketing surfaces still unverified). (← system.md "Tensions held")

---

## 2. Amber-by-absence check (A7)

**Question:** does amber (the tertiary reserve, `#77592A` family) appear ambient anywhere in the app? I6 bans ambient amber/orange; the tertiary is meant to be a contained reserve moment only.

**Static-layer check (code + compiled CSS):**

- `tokens.generated.css` and the compiled bundle CSS (`site/web/app/plugins/section-editor-kit-pro/dist/assets/main-B2CewA7y.css:470-473`, byte-identical in the free bundle) declare `--sek-color-tertiary: #77592a` and its container/on- pairs as part of the full token layer — this is expected and inert; declaring a CSS custom property is not the same as consuming it.
- `rg -n "tertiary" src -g '*.tsx' -g '*.ts' -g '*.css'` returns **zero** application-code hits outside `tokens.generated.css` itself. No component, utility class, or inline style references `bg-tertiary`, `text-tertiary`, `border-tertiary`, or `var(--sek-color-tertiary)` anywhere in `src/`. This confirms the brand's own semantic tertiary token is unconsumed — consistent with the sba-5-2/sba-6-1 evidence already accrued (0 amber-token usages in either phase's ledger).

**Live-render check — and the finding:**

`rg -n "amber" src -g '*.tsx' -g '*.ts'` surfaces one hit that the token-only grep above misses entirely, because it does not use the brand's semantic token at all:

```
src/components/fields/FieldRenderer.tsx:382:
  <div className="rounded-md border border-amber-500 bg-amber-50 p-3 text-sm text-amber-800">
    {fieldsStrings.fieldTypeNotAvailable(config.type)}
  </div>
```

This branch renders whenever `FieldRenderer` is asked to render a field whose `config.type` is in `ALL_KNOWN_FIELD_TYPES` (a real, schema-known field type) but is **not compiled into the current build's field-component registry** (`EAGER_FIELD_COMPONENTS` / `LAZY_FIELD_COMPONENTS`), i.e. a field type disabled by the active `build-profiles/*.yaml` feature-flag group. The free build (`build-profiles/free.yaml`) disables `wordpress-relational`, `google-maps`, `compound-fields-premium`, `global-sections`, and `wordpress-shortcodes` — so any free-site page whose content references an `oembed`, `address`, `map`, `location`, `post-object`, `taxonomy`, `user`, `menu`, `global-section`, or `shortcode` field type hits this exact branch.

**This is live-reachable, not a hypothetical.** Live reproduction: on the free site, adding the repo's own "Kitchen Sink" fixture section (`content-22`'s sibling, a real shipped fixture designed to exercise every field type) to the test page (client-side only, never saved — see Deviations) rendered **four** simultaneous amber banners in the DOM (`oembed`, `address`, `map`, `location`), one of which is captured in `free-04-AMBER-field-type-not-available-banner.png`. Computed style: `background-color: oklch(0.987 0.022 95.277)` (Tailwind's stock `amber-50`), `border-color: oklch(0.769 0.188 70.08)` (`amber-500`), `color: oklch(0.473 0.137 46.201)` (`amber-800`) — an unambiguous warm amber/orange banner, rendered inline in the ordinary content-editing flow (not an error state reached only via developer tools or a broken build).

This is **not** the brand's tertiary token (`#77592A` family) — it is Tailwind's default amber palette, reached by the FieldRenderer's own literal Tailwind utility classes, entirely independent of the token layer. But per I6's own framing ("ambient amber anywhere means the scoping was wrong"), the tripwire's test is the rendered colour appearing ambiently, not which token authored it. A user who adds a Kitchen-Sink-style section (or any real content type disabled in their build tier) to a free-tier page sees a warm amber/orange notice sitting inline in their content flow, in a context that is neither an error-boundary crash (that's `text-destructive`, a separate red branch two lines below) nor an edge case reached only through misconfiguration — it is the expected, designed behaviour for "this field type isn't in your build," which is a common state for free-tier users evaluating a section authored for premium.

**Verdict: tripwire fires.** A7 does **not** resolve by absence at the whole-app level. It resolves by absence at the *token-consumption* level (zero uses of the brand's own tertiary/amber token) but not at the *rendered-colour* level (a real, reachable, non-error banner renders amber/orange). This is a finding, not a "no evidence accrued" continuation of the Phase 5/6 pattern — Phase 5/6 correctly reported zero *token* usage; this task's live render is the first pass to actually walk a disabled-field-type code path, and it surfaces the gap those phases could not see from static analysis alone.

### Proposed write-back — amber

**Target 1: `.context/brand/subjects/wp-component-editor/syntheses/system.md`, "Tensions held" section, second paragraph.**

Current text (verbatim):

> **Amber against the warmth ceiling.** The tertiary is amber (`#77592A` family, `colour-system-v1.md`) while I6 holds that accents never reach amber/orange territory (`fixed-vs-variable-decomposition-v1.md`, inherited into every System session's global rules per `components-and-rules-v1.md`). The reconciliation is a scoping, not a resolution: the ceiling governs the field and ambient accents; the tertiary is a contained reserve moment, mostly expressive-mode (`colour-system-v1.md`, continuation section). If any surface ever shows ambient amber, I6 fires and the scoping was wrong. Held with that tripwire explicit.

Proposed replacement:

> **Amber against the warmth ceiling — tripwire fired, app-scoped.** The tertiary is amber (`#77592A` family, `colour-system-v1.md`) while I6 holds that accents never reach amber/orange territory (`fixed-vs-variable-decomposition-v1.md`, inherited into every System session's global rules per `components-and-rules-v1.md`). Phase 8 of `sek-brand-application` (sba-8-1) confirmed zero consumption of the brand's own semantic tertiary token anywhere in the app (`rg` returns no `bg-tertiary`/`var(--sek-color-tertiary)` usage outside the generated token declaration), but a live-render pass surfaced a separate, unrelated amber surface: `FieldRenderer.tsx`'s "field type not available in this build" notice uses Tailwind's stock `amber-500`/`amber-50`/`amber-800` utilities, independent of the token layer, and is reachable whenever a page references a field type disabled by the active build profile (reproduced live on the free site with four simultaneous instances via the shipped Kitchen Sink fixture). I6's tripwire fires on this surface: it is ambient amber, not a contained tertiary-reserve moment. The tertiary token itself remains unconsumed and the scoping intent (contained reserve, not field/ambient) is not violated by the token — but the app is not amber-clean at the rendered-colour level. Recommend routing a remediation task to retone this specific banner onto a non-amber semantic surface (e.g. the same `outline`/`muted-foreground` idiom used elsewhere for "unavailable/disabled" states) before re-closing this tension.

**Target 2: `.context/brand/subjects/wp-component-editor/system/index.md`, "Held tensions" section, amber clause.**

Current text (verbatim):

> **amber against the warmth ceiling** (the tertiary is amber while I6 bans amber accents — scoped to field/ambient vs contained reserve, with the tripwire that ambient amber anywhere means the scoping was wrong);

Proposed replacement:

> **amber against the warmth ceiling** (the tertiary is amber while I6 bans amber accents — scoped to field/ambient vs contained reserve; Phase 8 live-render (sek-brand-application/sba-8-1) confirmed zero tertiary-token consumption but found one unrelated ambient-amber surface via Tailwind stock utilities in `FieldRenderer.tsx`'s "field type not available" notice, reachable on free-tier builds — the tripwire fired; a remediation task is recommended before this tension re-closes);

---

## 3. Field-edge verdict against the four distilled principles

**Important live-state finding before the verdicts:** sba-5-4 (Phase 5, `session-020.md`) documented an arena-differentiated field edge — border + radius applied only inside the metabox arena via the ancestor selector `#post-body-content .sek-editor`, with the hosted config-editor arena receiving padding only (flush, full-bleed, no border, no radius) — and recorded that treatment as satisfying all four principles.

**That is no longer the live state — via two commits, not one, both outside the praxis pipeline and both authored directly by the repo owner (`tomh`) on 2026-07-13.** Commit `4f0d869255d532a5f7e9f3af4dcd09afc2c20bfd` ("frontend fixes", 12:56) rewrote the base `.sek-editor` rule in `src/index.css`: padding dropped from `p-6` (24px) to `p-3` (12px), and `rounded-lg border border-input` moved onto the **unscoped base rule** — meaning both arenas now receive the border and radius, not just the metabox — and it also added `.sek-editor label + p` / `.sek-editor label:not(:has(+ p))` spacing rules and a `#titlediv ~ .sek-editor { margin-top: 8px }` rule not present in sba-5-4's account. This commit did **not** touch the sba-5-4 "ADDENDUM" comment block or the `#post-body-content .sek-editor` ancestor-scoped rule — both were still present in `src/index.css` immediately after it landed (`git show 4f0d869255:src/index.css`). A second, later commit that same day — `baa27734d1aac4707384fb208135fd440dbe3a92` ("chore - Field-edge border cleanup, frontend-framework research, resume spec", 14:30, ~90 minutes after the first) — removed the now-redundant `#post-body-content .sek-editor` rule and its orphaned ADDENDUM comment. Critically, `baa27734`'s own commit message documents this removal as an **intentional, already-made decision**, not an inadvertent drift: *"remove redundant #post-body-content .sek-editor rule (and its orphaned ADDENDUM comment); the base .sek-editor rule now borders both arenas identically, matching the live decision to border the hosted arena too rather than leave it flush (revises sba-5-4's flush-hosted-arena intent)."*

Live computed-style confirms this on **every** surface checked: metabox (premium `post=5`, free `post=5`) and config-editor (premium `content-22.yaml`, free `content-22.yaml`) all return identical `border: 1px solid rgb(206, 197, 182)`, `border-radius: 4px`, `padding: 12px`, `background-color: rgb(244, 240, 233)`. The config-editor field still fills its `.wrap` width exactly (1078px = 1078px, both sites) — the width-fill behaviour sba-5-4 documented is intact — but it is no longer flush/borderless; it now carries the same hairline border and radius as the metabox.

This is recorded here as the grounding fact for the principle verdicts below, and flagged again in Out-of-scope observations — it is a code-level drift outside this audit's no-fix mandate, but it directly changes what the four-principles reading below is measured against. Per `baa27734`'s own commit message, it is also **not an open question awaiting the maker's decision** — the repo owner already made and documented the arena-unification decision; see Out-of-scope observation #1 for the corrected maker-facing framing.

| Principle | Verdict | Evidence |
|---|---|---|
| **1. The field is quiet, the moments earn their noise.** | **Not-satisfied as originally scoped — Satisfied under the new uniform treatment, on its own terms.** The metabox reading itself is still quiet (hairline 1px border matching WP's own postbox border weight, 4px radius, no shadow, no accent colour) — screenshots 1, 2, 11, 14. But the config-editor arena picking up the *same* border+radius is a scope change from what sba-5-4 verified and the spec's own three-arena model names ("hosted config-editor pages: the field fills the content area" — spec.md Decision 9). Judged purely on "does this specific boundary read as quiet, not loud" — yes, on both arenas (screenshot 6 shows the same restrained hairline in the hosted arena). Judged against "does the implementation match what was documented and reviewed as satisfying the principle" — no, the arena differentiation that sba-5-4's review approved no longer exists in the live app. |
| **2. Guide with many hands, whisper with each.** | **Satisfied.** Multiple independent whisper channels remain observable: whitespace (WP's own postbox gaps unchanged), surface shift (cream vs. white/grey admin canvas — screenshots 1, 15), small radius (4px, unchanged from the 0/2/4 band), and now a *consistent* hairline border across both arenas (previously only one arena). No single channel carries the whole boundary; if anything the uniform treatment adds a fifth: consistency itself as a (subtle) signal. |
| **3. Warmth is the material, never the coating.** | **Satisfied.** The border in both arenas is the structural seam colour (`#CEC5B6`, warm taupe, not an applied "warm-looking" effect) — warmth still lives in the cream fill (`#F4F0E9`), which is untouched by this drift. Padding reduction (24px→12px) does not affect this principle's Material-vs-coating test. |
| **4. Leave tolerances — the content moves.** | **Satisfied.** Verified live at multiple content states: metabox with 4+ sections (screenshot 2), metabox with zero sections on free (screenshot 15, "No sections added yet"), config-editor with a deep nested field tree (screenshot 6, scrolled to Migrations). All render border+radius+padding correctly at natural height with no clipping. |

**Net verdict on this section: 3 Satisfied, 1 Not-satisfied-as-scoped.** The visual quality of the current uniform treatment is defensible on the principles' own terms (a consistent quiet boundary is still quiet), but it is a **different design decision** than the one sba-5-4 documented and the Phase 5 review approved, made outside the praxis pipeline, and it silently narrows the three-arena sovereignty model the spec names as an architectural decision (spec.md Decision 9: "hosted config-editor pages (the field fills the content area)" — no border was part of that arena's contract). This audit does not fix it (no-fix discipline); it is recorded as a finding for the maker's attention, distinct from the two brand-file write-backs above, because it is a **code** drift, not a **brand-file** uncertainty — see Out-of-scope observations.

---

## 4. One-primary-per-surface audit

Per `rules.json` line 73: *"Pill radius on the primary action; one primary per surface"* — Logic tags V1/I2. The codebase implements this as a single Button variant contract (`src/components/ui/button.tsx:16`): `variant="default"` is the only variant carrying `rounded-full bg-primary` (the pill-primary signature); every other variant (`outline`, `secondary`, `ghost`, `destructive`, `link`) uses the base `rounded-md`.

**Audit method:** grepped every `<Button` usage across `src/components/**` and `src/admin/**` for its `variant` prop.

**Findings:**

- Every `<Button>` call site found across the editor and admin-island surfaces explicitly sets a non-`default` variant (`outline`, `ghost`, `secondary`, `destructive`) — `AddComponentButton.tsx` (the metabox/config-editor "Add a section" trigger), `InsertionPoint.tsx`, `ComponentHeader.tsx`, `ComponentCard.tsx`, `ClipboardCard.tsx`, `GreyedOutTab.tsx`, `EditorToolbar.tsx`, `CategoryFilter.tsx`, `ComponentList.tsx`, `InactiveFieldsPanel.tsx`, `UsageListPopup.tsx`, `DeleteWithUsageDialogue.tsx`.
- **One exception exists:** `ComponentSelectorModal.tsx:311-317` — the multi-select "Done ({N} selected)" button omits the `variant` prop, so it resolves to `default` (pill-primary green). It renders only when `mode="multi-select"`, which is set by exactly one consumer: `SectionPickerField.tsx:203` (field type `section-picker`).
- **This code path is not reachable from any live fixture on either docker site.** `rg -rl "section-picker"` across both sites' theme YAML section/block definitions returns no hits — no shipped fixture currently uses the `section-picker` field type, so this pill-primary button was not observed live in this audit. Verified by code read, not live DOM.
- Native WordPress-chrome buttons (the "Save Config" submit input, the "Update" Publish-box button, "Rebuild Index") are unthemed by design (the three-arena model's PHP-form-submit boundary) and are excluded from this audit — they are WP's own primary buttons, not the app's.

**Verdict:** across every surface actually rendered in this pass (metabox field, add-section modal, config-editor, all four admin islands, the Usage popup dialog), **zero or one** pill-primary actions were observed on screen simultaneously — never more than one. The rule is trivially and cleanly satisfied on all captured surfaces. The one code path capable of violating it in principle (the SectionPickerField multi-select Done button, which is itself a single primary by construction — there is no sibling primary rendered alongside it in that component) was confirmed via source read to be correctly scoped (`variant` omitted only in that one call site, guarded by a mode prop with exactly one consumer) but was not exercised live because no fixture currently uses that field type.

---

## 5. Proposed brand-file write-backs

Two tensions, four target passages (two per tension — the synthesis file and the index mirror). Both proposed edits are quoted in full in Sections 1 and 2 above; summarised here as the write-back step's instruction set:

| # | Target file | Section | Change type | Rationale |
|---|---|---|---|---|
| 1 | `.context/brand/subjects/wp-component-editor/syntheses/system.md` | "Tensions held" — temperature paragraph | Replace | App-scoped live-render confirmation landed; net reading warm-but-checked, no overshoot; caveat marketing surfaces unverified. |
| 2 | `.context/brand/subjects/wp-component-editor/system/index.md` | "Held tensions" — temperature clause | Replace | Mirror of #1 in the compact index form. |
| 3 | `.context/brand/subjects/wp-component-editor/syntheses/system.md` | "Tensions held" — amber paragraph | Replace | Tripwire fired: zero tertiary-token consumption confirmed, but a real ambient-amber surface (Tailwind stock utilities, `FieldRenderer.tsx:382`) found and reproduced live; recommend a remediation task before re-closing. |
| 4 | `.context/brand/subjects/wp-component-editor/system/index.md` | "Held tensions" — amber clause | Replace | Mirror of #3 in the compact index form. |

No write-back is proposed for the field-edge/four-principles finding (Section 3) or the one-primary audit (Section 4) — neither is a brand-file uncertainty in the spec's "What We Don't Know" sense; the field-edge finding is a code-level drift (see Out-of-scope observations) and the one-primary audit is a clean confirmation with no brand-file claim to revise.

---

## Out-of-scope observations

1. **Field-edge arena-differentiation drift (code, not brand-file) — decision already made and documented by the repo owner; the maker's ask is to confirm-and-update-docs, not to choose between two live options.** Two commits, both outside the praxis pipeline and both authored directly by the repo owner (`tomh`), landed ~90 minutes apart on 2026-07-13: `4f0d869255d532a5f7e9f3af4dcd09afc2c20bfd` ("frontend fixes", 12:56) rewrote the base `.sek-editor` rule's padding/border/radius (`p-6` → `p-3 rounded-lg border border-input`, moved onto the unscoped base rule so both arenas inherit it) and added new label/margin spacing rules; `baa27734d1aac4707384fb208135fd440dbe3a92` ("chore - Field-edge border cleanup, frontend-framework research, resume spec", 14:30) then removed the now-redundant `#post-body-content .sek-editor` ancestor-scoped rule and its orphaned sba-5-4 ADDENDUM comment. This is a real, live, reproducible drift from the last reviewed state (Section 3 above has the full live evidence). It is not a brand-file uncertainty — it is application code (`src/index.css`) diverging from the sba-5-4-documented / Phase-5-review-approved implementation. But it is **not an open decision awaiting the maker** — `baa27734`'s own commit message documents the unification as intentional: *"the base .sek-editor rule now borders both arenas identically, matching the live decision to border the hosted arena too rather than leave it flush (revises sba-5-4's flush-hosted-arena intent)."* The maker-facing ask is therefore: **confirm this already-made decision should also update sba-5-4's historical documentation** — `session-020.md`'s arena-differentiated account, and the Phase 5 review's approval of that account, both now describe a state the repo owner has since superseded — not "decide which treatment to keep." This audit does not apply that documentation update (no-fix discipline; also outside this task's brand-file-only write scope).

2. **Ambient-amber remediation — recommended by this audit, since completed.** The Section 2 finding (`FieldRenderer.tsx:382`) is a small, well-scoped fix (retone one `<div>`'s Tailwind classes to a non-amber semantic idiom) that this audit did not apply. **Reconciled post-fix:** the sba-8-review human gate decided REQUEST_CHANGES on this item (maker direction: "only SEK colours, not Tailwind colours") and the review-fix step retoned `FieldRenderer.tsx:382` off the Tailwind `amber-500`/`amber-50`/`amber-800` utilities onto the SEK semantic muted idiom (`border` / `bg-muted/50` / `text-muted-foreground`, the same "unavailable/disabled" treatment used elsewhere, e.g. `WysiwygField.tsx`). A7 is relabelled Challenged → Refined and the app is now amber-clean at the rendered-colour level as well as the token-consumption level.

3. **Two surfaces required a database-level orphaned-value state that this audit's sandbox declined to create (see Deviations).** InactiveFieldsPanel (lost-values recovery UI) and the migration-failure toast were not exercised live. Both are marked evidence-fallback below via code citation, per `browser-crash-fallback-via-analysis` applied by analogy (the surface is not literally crashed, but is equally unreachable within this audit's write constraints). A human-paired or differently-permissioned session could complete this by injecting an orphaned field key into a disposable test page's `_sek_data` meta via WP-CLI, screenshotting, then reverting.

   - **InactiveFieldsPanel** (`src/components/InactiveFieldsPanel.tsx`): renders per-field rows for values present in `_sek_data` but absent from the section's current field schema, computed once at `reconcileFields()` load-time (`src/lib/sectionsDataLayer.ts:71-198`) — not re-triggered by in-browser Source View edits (confirmed: injecting an orphan key via a direct textarea value replacement + switching Visual↔Source did not surface a lost-values row, because reconciliation only runs against server-loaded data at mount, not against ad hoc client-side JSON edits). This is expressive tier per `system/index.md` "Component rules" (caregiver moments). Not captured live.
   - **Migration-failure toast** (`src/hooks/useMigrationFailureDrain.ts`): drains a pre-mount sync buffer to sonner toasts post-mount when a declarative migration rule fails to apply. Requires a post with a migration-triggering config state; not exercised live.

4. **Hand-forwarded Phase 7 observations (surfaced per sba-7-2's explicit forward, not resolved here):**
   - The config-editor save validator's `cannotSaveAlert` **genuinely blocks** form submission via `event.preventDefault()` (`src/components/SaveValidator.tsx:60-62`) — confirmed live in this audit: clearing a required field's label and submitting via the "Save Config" button left the page un-navigated, un-reloaded, with no "Updated" success notice, and the underlying `content-22.yaml` fixture unchanged on disk. The copy (`validationStrings.cannotSaveAlert`, `src/strings/validation.ts:28-31`) is truthfulness-pinned per the sba-7-2 comment: *"Cannot save: every section needs a label and a handle to work as a config.\n\n{details}\n\nAdd the missing values, then save again."* This is not a finding — it is a confirmation that the Phase 7 truthfulness pin holds live.
   - The `scopeHandleErrorMessage` register judgement call (named in sba-7-2's Deviations) was not independently re-examined here — outside this task's scope. Surfaced again for the maker per the original hand-forward.

## Git Status Confirmation

`git status --short` at the close of this audit (corrected in iteration 2 — iteration 1 quoted an incorrect nested path for the deliverable; the actual, designated path is one directory level up from the task folder):

```
?? .context/praxis/specs/sek-brand-application/brand-verification.md
?? .context/praxis/specs/sek-brand-application/tasks/sba-8-1/handoffs/generator-result-1.md
?? .context/praxis/specs/sek-brand-application/tasks/sba-8-1/handoffs/generator-result-2.md
?? .context/praxis/specs/sek-brand-application/tasks/sba-8-1/handoffs/evaluator-result-1.md
?? .context/praxis/specs/sek-brand-application/tasks/sba-8-1/handoffs/process-reflection-generator.md
?? .context/praxis/specs/sek-brand-application/tasks/sba-8-1/handoffs/process-reflection-evaluator.md
?? .context/praxis/specs/sek-brand-application/tasks/sba-8-1/handoffs/screenshots/
 M .context/praxis/specs/sek-brand-application/tasks/sba-8-1/handoffs/index.yaml
```

(The deliverable lives at the top-level spec path `.context/praxis/specs/sek-brand-application/brand-verification.md`, matching this task's designated output path — not nested under `tasks/sba-8-1/`. The generator-result/evaluator-result/process-reflection files and the `handoffs/index.yaml` registration edit are expected and allowed task-folder artefacts, per this and the prior iteration's Output Format.)

`.context/brand/**` — confirmed byte-identical to HEAD: no file under that path was opened with a write tool this session; `git status --short -- .context/brand/` returns empty.

No fixture, source, or config file outside the task folder was modified. The one browser-side mutation performed during this audit (a client-side "Kitchen Sink" section add on the free site's test page, used to reproduce the amber banner, and a client-side Source View JSON edit on the premium site used in the InactiveFieldsPanel reproduction attempt) was never saved — both pages were reloaded from the server afterward and confirmed to show their pre-audit state (`free` post 5: "No sections added yet"; premium post 5: unaffected, its `Text` field's Label restored before navigating away). `docker exec ... wp post meta get 5 _sek_data` confirms the free site's post 5 meta is still absent (never written), and `git status --short` shows no site-tree or fixture changes.
