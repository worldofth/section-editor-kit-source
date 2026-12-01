# Session 20 — sba-5-4: Field-Edge Treatment

**Task:** sba-5-4 — Field-edge treatment: cream begins inside the postbox (metabox arena), config-editor full-content field (hosted arena), non-default admin colour scheme check

**Phase:** 5 (Core editor retheme)

**Status:** Passed (Iteration 1)

**Type:** Standard documentation

> **Addendum (2026-07-14, sba-8-review review-fix — supersession forward-pointer).** The arena-*differentiated* field-edge account below (metabox-arena border/radius via `#post-body-content .sek-editor`, hosted config-editor arena left flush/borderless) describes the state as sba-5-4 shipped it. Two out-of-pipeline commits authored directly by the repo owner on 2026-07-13 — `4f0d869255` ("frontend fixes") and `baa27734` ("Field-edge border cleanup…") — subsequently **unified** the treatment: the base `.sek-editor` rule now borders *both* arenas identically (uniform hairline border + 4px radius + padding), and the metabox-only ancestor-scoped rule was removed. `baa27734`'s own commit message records this as an intentional, standing decision ("border the hosted arena too rather than leave it flush, revises sba-5-4's flush-hosted-arena intent"), and the maker re-confirmed it at sba-8-1's human-decision gate. Phase 8's `brand-verification.md` Section 3 carries the full live evidence of the unified treatment. This historical record is left as-authored for provenance; read it alongside that supersession, not as a description of the current live CSS.

## Summary

sba-5-4 completes Phase 5's implementation evidence for assumption A2 ("Slot remap + field edge suffices; no structural redesign needed"). The generator delivered a CSS-only field-edge treatment applying padding to all `.sek-editor` instances and a metabox-arena-specific border+radius via ancestor-selector scoping (`#post-body-content .sek-editor`). The evaluator confirmed all mechanical checks passed (test suite 131 files / 2053 tests; PHP test both suites green; browser 6 scenario checkpoints all passed across premium and free sites), verified four-principles compliance against design documentation, and independently re-verified DOM and computed-style assertions for the boundary treatment. No structural redesign was required; the CSS-only solution sufficed.

## Generator Handoff Summary

**Files changed:** `src/index.css` only (two additions: `.sek-editor { @apply p-6; }` padding shared across both arenas, and `#post-body-content .sek-editor { @apply border border-border rounded-lg; }` border+radius for metabox-arena-only).

**Deviation state:** None. The generator reported "None from the task's own design-call latitude." The boundary treatment (hairline border + soft radius via ancestor-selector scoping, CSS-only via DOM structure, no PHP wrapper needed) and the PHP-vs-CSS-only mechanism (CSS entire solution) were both design-call latitude left open by the task prompt and resolved here with reasoning cited. All choices documented in the `.sek-editor` comment block, linking to the four principles and citing measured values (WP postbox gaps, border colour via token, radius from the 0/2/4 band, padding from DialogContent precedent).

**Mount contract:** Confirmed byte-identical — `MetaBox.php` lines 40 (data-post-type/data-field-id) and 77 (sek-editor__root) untouched; no AdminPages.php files touched.

**Sweep results:** 
- Ancestor-chrome styling check (`rg 'postbox\|poststuff'`): clean after reworded comment to avoid substring self-match
- Zero preview assertion (`git diff --stat src/preview/`): empty, confirmed no iframe changes
- Config-editor width-fill (`getBoundingClientRect` live comparison): 1078px on both `.sek-editor` and `.wrap`
- Preview-active width breakout (`getComputedStyle` on premium split view): `none` still fires, field renders at wide-layout full size with border+radius+padding all present simultaneously

**Four-principles verdict (from generator + evaluator independent re-verification):**

| Principle | Verdict | Evidence |
|---|---|---|
| **1. The field is quiet; the moments earn their noise.** | Satisfied | Hairline 1px border + 4px radius (same visual weight as WP's own postbox 1px borders); no shadow; no accent-colour on border. Reads as one more box in the family, not a new loud shape. |
| **2. Guide with many hands, whisper with each.** | Satisfied | Three independent whisper channels observed live: whitespace (WP's pre-existing 20–31px gaps unmodified), surface shift (cream vs white/grey admin canvas from sba-5-1), small radius (4px from 0/2/4 band). No single channel carries the whole boundary. |
| **3. Warmth is the material, never the coating.** | Satisfied | Warmth is the cream fill itself (sba-5-1 token); border is a structural seam (hairline where cream meets admin canvas), not an applied warm-looking effect. Strip the border mentally and the field is still just as warm; border marks transition, doesn't manufacture warmth. |
| **4. Leave tolerances — the content moves.** | Satisfied | Verified at two genuinely different content states (4-component premium test page ~802px tall, empty "No components added" state ~336–500px tall); both render border+radius+padding correctly at natural height with no clipping or fixed-height issues. Preview-active width breakout still composes with new boundary treatment. |

**Arena table (from generator + evaluator observation):**

| Arena | What changed | What deliberately left |
|---|---|---|
| **Shared metabox** (MetaBox.php, post-edit) | `.sek-editor` gains `p-6` padding (shared) plus `#post-body-content .sek-editor` scoped border/radius (metabox-only hairline + 4px) | `.postbox`, `#poststuff`, `#post-body-content` themselves untouched; existing width-breakout rule unchanged; no margin added (WP's gaps already do that work) |
| **Hosted config-editor pages** (free AdminPages, pro AdminPages) | `.sek-editor` gains `p-6` padding (shared) | No border, no radius; field never matches `#post-body-content` selector, stays flush/full-bleed, fills `.wrap` content column exactly as before |
| **Foreign preview iframe** (src/preview/, PreviewPanel.tsx) | Nothing | Zero files under `src/preview/` touched; iframe class untouched |

**Colour-scheme self-containment (Midnight scheme check):** Tested on premium site (Profile → Admin Color Scheme → Midnight, then restored to Default after verification). Result: `.sek-editor`'s cream background, border, padding, and radius rendered identically between Default and Midnight schemes. Only WP's own chrome (top bar, buttons, sidebar highlights) shifted to red/orange palette. Self-containment passed — the field's CSS is fully unlayered and resolves entirely through `--sek-*` token vars, never through WP admin-color-scheme CSS custom properties or inherited `.postbox` rules. No iteration needed; passed on first Midnight check.

## Evaluator Handoff Summary

**Mechanical results:**
- `npm run test`: 131 files, 2053 tests, all passed, exit 0
- `make test` (Docker pre-flight clean): Free 462 tests / 1401 assertions / 1 skipped; Premium 255 tests / 1358 assertions / OK
- Browser scenarios: all 6 checkpoints passed across premium and free sites
- Overall: passed

**Phase R sweep results (independently verified):**
- Mount contract MetaBox.php: exit 0, byte-identical
- Mount contract AdminPages.php (both): exit 0, both intact
- Zero preview assertion: empty output, no src/preview/ files touched
- Ancestor-chrome styling check: exit 1, zero hits (clean)

**Phase 2 browser verification (6 scenario checkpoints independently re-verified):**

1. **Premium metabox edge** — Computed style: `border: 1px solid rgb(206, 197, 182)`, `border-radius: 4px`, `padding: 24px`, `background-color: rgb(244, 240, 233)`. Reads as one boxed unit between title box and Yoast postbox with visible whitespace and boundary. Screenshots: `premium-01-metabox-full.png`, `premium-02-metabox-boundary-closeup.png`.

2. **Pro admin page edge** — `#sek-global-sections-edit-form < DIV.wrap < DIV#wpbody-content < ...` ancestor chain confirmed; no `#post-body-content` anywhere, so `border: 0px none`, `border-radius: 0px`. `.sek-editor` width (1078px) equals `.wrap` width (1078px) — field genuinely fills content column, "reads as the page." Screenshot: `premium-03-pro-adminpage-edge.png`.

3. **Preview isolation** — `.sek-editor--preview-active` present; `getComputedStyle('#post-body-content').maxWidth === 'none'` (width breakout still fires); iframe interior (`.sek-editor iframe` class `h-full w-full border-0`) has transparent background and zero `sek-editor` string in iframe document — no brand-CSS leakage. Screenshot: `premium-04-preview-isolation.png`.

4. **Midnight colour scheme** — Profile → Admin Color Scheme → Midnight. `.sek-editor` computed style returned identical `border`, `border-radius`, `padding`, `background-color` values as Default scheme, while WP chrome (menu, buttons, admin bar) shifted to Midnight palette. **Restored to Default afterward:** "Default" radio selected, confirmed `admin_color=fresh` via post-save DOM read. Screenshots: `premium-05-midnight-scheme-boundary.png`, `premium-06-scheme-restored-confirmation.png`.

5. **Free metabox edge** — Same test page (post=5) on free site. Computed: `border: 1px solid rgb(206, 197, 182)`, `border-radius: 4px`, `padding: 24px`, `background-color: rgb(244, 240, 233)` — identical to premium, confirming shared `MetaBox.php` class works consistently despite different site chrome/plugin sets. Screenshots: `free-01-metabox-full.png`, `free-02-metabox-boundary-closeup.png`.

6. **Free config-editor pages** — `sek-config-edit` → Edit → `sek-config-edit&type=section&path=content-22.yaml`. `border: 0px none`, `border-radius: 0px`, `.sek-editor` width 1078px === `.wrap` width 1078px — flush and full-content-width, same as premium hosted arena. Screenshot: `free-03-config-editor-edge.png`.

**Phase 3 qualitative code review:** No issues found. Arena discipline confirmed (declarations only on `.sek-editor`, `#post-body-content` used only as ancestor context). Vocabulary confirmed (existing `border-border` token, existing `rounded-lg` = 4px on the 0/2/4 band). Handoff completeness verified (four-principles table specific, arena table matches diff, colour-scheme section names Midnight and describes outcome, mount-contract sweep included despite no PHP changes). Scope containment verified (`git status --short` shows only `src/index.css`).

**Colour-scheme restoration:** Midnight was the sanctioned state change. Restored to Default: Profile → Admin Color Scheme → "Default" radio → Update Profile → confirmed `admin_color=fresh` via DOM read + final screenshot showing Default palette restored. No other state changes (the pro "Add New Global Section" draft from scenario 2 was never saved).

## Lessons Applied

- **`bundle-rebuild-precondition-for-typescript-regressions`** (prescribed, weight 5): `npm run build:free && npm run build:premium` run twice (after initial CSS edit and after comment reword resolving sweep self-match). Every screenshot taken against freshly rebuilt bundle; no stale-bundle observation occurred.

- **`live-user-reproductions-belong-to-agent-browser-not-playwright`** (prescribed, weight 4): All verification (before/after metabox/config-editor screenshots, Midnight scheme check, DOM ancestor-chain walks, preview-active layout) performed via agent-browser against live docker sites. No Playwright spec authored or modified; visual/DOM-structural change has no meaningful unit-test surface, matching the lesson exactly.

- **`handoff-runtime-read`** (universal, weight 5, Step 0 mandatory): Generator read sba-5-1/handoffs/generator-result-1.md, sba-5-2/handoffs/generator-result-2.md (highest iteration), and sba-5-3/handoffs/generator-result-1.md in full before any edit. Cross-verified live `src/index.css` against all three to confirm zero drift and to locate insertion point (immediately after base `.sek-editor` rule) via live file read rather than trusting handoff line numbers.

- **`test-failures-never-out-of-scope`** (universal, weight 5): Not triggered — CSS-only change with no TypeScript/test surface that could break. Both builds (free and premium) completed with zero errors twice each. Per task's Boundaries section, full type-check/lint/test suite deliberately not run here (that is the evaluator's job for CSS-only tasks); in-loop builds and browser sessions are implementation tooling, not the verdict.

## Assumption Validation Log Audit (Step 3a)

**A2: "Slot remap + field edge suffices; no structural redesign needed"** 

**Evidence walk:**
- Generator: Zero structural changes in PHP or component hierarchy. All work CSS-only via `src/index.css` only. Field-edge delivery via `#post-body-content` DOM signal already emitted by WordPress core, requiring zero new PHP wrapper markup or class modifiers. Verified mount contract byte-identical.
- Evaluator: Confirmed four-principles verdicts all "Satisfied" (quiet boundary, multi-channel whisper, warmth is material not coating, tolerances preserved). No structural changes needed anywhere in Phase 5 — sba-5-1 (theme foundation, no layout changes), sba-5-2 (component-level colour remap, no hierarchy changes), sba-5-3 (motion ladder, no layout changes), sba-5-4 (this task, CSS-only boundary treatment, zero structural changes).
- Browser verification: Live render on both sites confirms field edges render correctly at multiple content states (empty, 4-component test page) with no layout instability or content clipping. Ancestor structure unchanged. Preview-active width breakout still fires correctly alongside new boundary treatment.

**Status change:** Pending → Confirmed

**Validated When:** Phase 5 (sba-5-4)

**Validation Method:** Comprehensive browser verification across premium and free sites (6 scenario checkpoints, live `getComputedStyle` / DOM-ancestor `eval` reads); independent re-verification of generator's four-principles audit (all verdicts Satisfied); CSS-only implementation across Phase 5 (sba-5-1 through sba-5-4) with zero PHP or component-hierarchy changes; mount-contract sweep confirming no structural wrapper markup added; scope containment confirmation (`git status --short` shows only `src/index.css`).

**Outcome:** Field-edge treatment (padding + metabox border/radius via ancestor-selector scoping) satisfies all four distilled principles. Slot remap (colour, type, radius, motion) plus field-edge treatment sufficed for brand fidelity — no structural redesign of any component or layout was needed anywhere in Phase 5. All five Phase 5 implementation tasks (sba-5-1 through sba-5-4) passed with browser evidence and clean evaluator verdicts. A2 is load-bearing evidence for the spec's assumption that re-materialisation (not redesign) is sufficient to express the brand.

## Phase Completion

**All Phase 5 implementation tasks are now passed:**
- sba-5-1: Theme foundation — passed
- sba-5-2: Component-level remap — passed  
- sba-5-3: Motion ladder — passed
- sba-5-4: Field-edge treatment — passed

**Next task:** sba-5-review (the phase review task for Phase 5)

Phase 5 complete. The core editor retheme is delivered and verified across both docker sites. All four-principles verdicts are clean. The assumption A2 validation log entry now moves from Pending to Confirmed, releasing Phase 8's audit gate (which depends on A2 confirmation per the spec's "Re-open spec assumptions if" section).

## Deviations from Plan

None. The generator reported "None from the task's own design-call latitude." The prompt explicitly left the boundary treatment mechanism and the PHP-vs-CSS-only approach as open design calls; both were resolved here with rationale documented inline and all choices supported by measured values and cross-principle citations. No divergence from what the task-creation context named or the prompt specified.
