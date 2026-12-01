# Generator Result — sba-5-4: Field-Edge Treatment

## Step 0 — Predecessor runtime read

Read `sba-5-1/handoffs/generator-result-1.md` (only iteration — the slot-mapping table), `sba-5-2/handoffs/generator-result-2.md` (highest iteration — component-level colour remap + the destructive/toast fixes), and `sba-5-3/handoffs/generator-result-1.md` (motion ladder, the `@theme inline` addendum pattern) in full before any edit. Then re-read the live `src/index.css` and `src/css/wp-overrides.css` directly rather than trusting the handoffs' line numbers — confirmed the `@theme inline` block closes at sba-5-3's `--animate-preview-progress` line, the base `.sek-editor { @apply bg-background text-foreground; ... }` rule (sba-5-1's `bg-background` deviation) is unchanged, and the reduced-motion `@media` block (sba-5-3) sits directly above the `@import './css/wp-overrides.css';` line. My edit lands as a new block immediately after the base `.sek-editor` rule — extending, not restructuring, per `refactors-replace`'s established pattern in this file.

## What was implemented

**The problem, confirmed live before any edit.** Screenshotted the free site's metabox arena (`post.php?post=5&action=edit`, "SEK Section Editor Test Page") and the free config-editor arena (`admin.php?page=sek-config-edit&type=section&path=content-22.yaml`) before touching CSS. `.sek-editor` painted the correct cream (`rgb(244, 240, 233)`) per sba-5-1, but had `padding: 0`, `border: none`, `border-radius: 0` — fields touched the container's edges flush (e.g. "Page Layout" text starting at the exact left pixel of the cream area), and the metabox's cream box had zero visual distinction from a bug: it just bled edge-to-edge against the WP title box above and the Yoast SEO postbox below, with no seam.

**The fix — two-part, CSS-only, no PHP changes needed.**

1. **Interior padding (both arenas)**: `.sek-editor`'s base rule gained `p-6` (24px) — the same value `DialogContent` (`src/components/ui/dialog.tsx:65`) already uses for its own functional-tier boxed chrome, so the field's interior rhythm doesn't invent a new spacing value. This alone satisfies "fields don't touch the edge" everywhere `.sek-editor` mounts.

2. **Metabox-only boundary (border + radius)**: a new rule, `#post-body-content .sek-editor { @apply border border-border rounded-lg; }`. `#post-body-content` is a DOM-structural signal unique to classic post-edit screens (WP core emits it around `MetaBox.php`'s `edit_form_after_title` mount point) — verified live via `agent-browser eval` walking `.sek-editor`'s ancestor chain on both arenas:
   - Metabox: `DIV.sek-editor < DIV#post-body-content < DIV#post-body.metabox-holder.columns-2 < DIV#poststuff < FORM#post < DIV.wrap < ...`
   - Config-editor (free `sek-config-edit` and pro `sek-global-sections` edit-page): `DIV.sek-editor < FORM < DIV.wrap < DIV#wpbody-content < ...` — no `#post-body-content` anywhere in the chain.

   Because config-editor pages never match `#post-body-content .sek-editor`, they get the padding only and stay flush/full-bleed — the differentiation the prompt asks for falls out of DOM structure alone, with zero PHP changes and zero new selectors added to `wp-overrides.css`.

   The border+radius declarations are applied **to `.sek-editor` itself** — `#post-body-content` in the selector is a context qualifier (a descendant-combinator ancestor check), not a target of any declaration. No property is ever set on `#post-body-content`, `.postbox`, or `#poststuff`. This is a distinct pattern from the pre-existing `#post-body-content:has(.sek-editor--preview-active) { max-width: none; width: 100%; }` rule in `wp-overrides.css` (which DOES set properties on the ancestor, and predates this task) — mine only ever writes to `.sek-editor`.

**Design rationale, tied to the four principles**, via measurements taken live before choosing values:

- WP's own postbox convention (`.postbox { border: 1px solid #c3c4c7; border-radius: 0; background: #fff; margin: 0 0 20px; }`, confirmed via `getComputedStyle` on the live Yoast SEO metabox) already gives natural vertical spacing above/below `.sek-editor` (measured 31px gap to the title box, 20px gap to Yoast) — WP's own chrome rhythm was doing the whitespace whisper already; I didn't need to add any margin.
- The border colour (`--color-border` → `--sek-color-outline-variant`, "warm hairline" per sba-5-1) and radius (`rounded-lg` → `--sek-radius-sm` → 4px, same value `ComponentCard`'s section-card border+radius and `DialogContent`'s `rounded-lg` already use) reuse the existing "border plus radius groups" shape vocabulary from `rules.json`'s `section-card` entry rather than inventing a new one.
- No shadow. `rules.json`'s `section-card` entry explicitly bans "shadow-heavy elevation," and the field is not an elevated overlay floating above the page — it's the next box in the same stack as the title box and Yoast SEO, distinguished by warmth alone.

### Four-principles verdict

| Principle | How the edge satisfies it |
|---|---|
| **1. The field is quiet; the moments earn their noise.** | The edge treatment is a hairline 1px border + 4px radius — the same visual weight WP's own postbox borders already carry (`1px solid #c3c4c7` vs. my `1px solid #CEC5B6`). Nothing about the boundary competes for attention; it reads as "one more box in the family," not a new loud shape. No shadow, no accent colour on the border. |
| **2. Guide with many hands, whisper with each.** | The boundary is carried by three whispers together, matching the principle's own pass example verbatim ("whitespace plus a slight surface shift plus a small radius"): whitespace (WP's pre-existing 20–31px gaps, unmodified), surface shift (the cream vs. the surrounding white/grey admin canvas, from sba-5-1), and a small radius (4px, from the 0/2/4/pill band). No single channel carries the whole boundary — remove the radius and the border+colour-shift alone would still read as a distinct box; remove the border and the colour-shift+radius would still read distinctly. |
| **3. Warmth is the material, never the coating.** | The warmth is the cream fill itself (sba-5-1's token), not a decorative frame layered on top. The border is a structural seam (a hairline at the exact point cream meets white/grey admin canvas), not an applied "warm-looking" effect — strip the border mentally and the field is still just as warm; the border doesn't manufacture warmth, it just marks where one material ends and the other begins. |
| **4. Leave tolerances — the content moves.** | `p-6` padding is a fixed value but a structural one (matches `DialogContent`'s own tolerance for arbitrary content), not a residual gap; the border+radius box has no fixed height and grows with content exactly as it did before this change (verified: the box in the "no components added" empty state and the four-component premium test page both render correctly at their natural heights — see screenshots). The preview-active width breakout (`max-width: none; width: 100%`) still applies to the boundary box unchanged — confirmed live (see below). |

### Arena table

| Arena | What changed | What was deliberately left |
|---|---|---|
| **Shared metabox** (`MetaBox.php`, post-edit screens) | `.sek-editor` gains `p-6` interior padding (shared rule) plus, scoped via `#post-body-content .sek-editor`, a `border-border` hairline border and `rounded-lg` (4px) radius — reads as one more box among the title box and Yoast SEO postbox, distinguished by warmth. | `.postbox`, `#poststuff`, `#post-body-content` themselves untouched — zero declarations written to any WP admin-chrome selector; verified via `rg -n 'postbox\|poststuff' src/index.css src/css/wp-overrides.css` returning zero hits. The existing `#post-body-content:has(.sek-editor--preview-active)` width-breakout rule in `wp-overrides.css` (pre-existing, sba-1..4 era) is untouched. No margin added — WP's own 20–31px inter-box gaps already do that whitespace work. |
| **Hosted config-editor pages** (free `AdminPages.php::renderEditorPage()`, pro `AdminPages.php::renderGlobalSectionsEditPage()`) | `.sek-editor` gains the same `p-6` interior padding (shared rule, no arena-specific value). | No border, no radius, no shadow added — `.sek-editor` here is never a descendant of `#post-body-content`, so the metabox-only rule never matches; the field stays flush and fills the `.wrap` content column exactly as before (measured live: `.sek-editor`'s rendered width equals `.wrap`'s rendered width, 1078px, byte-for-byte, both before and after this change) — "the editor reads as the page," not a bordered widget floating in the grey admin canvas. |
| **Foreign preview iframe** (`src/preview/`, `PreviewPanel.tsx`'s iframe) | Nothing. | Zero files under `src/preview/` touched (`git diff --stat src/preview/` returns empty). The iframe's own class (`h-full w-full border-0`) is untouched — confirmed via live `agent-browser eval` on the premium site's split preview-active layout. |

### Colour-scheme self-containment result

Tested against the **Midnight** admin colour scheme (Profile → Admin Color Scheme → Midnight) on the free site, then restored to **Default** at the end of the session (confirmed via a final `snapshot` showing the "Default" radio checked).

- **Metabox arena** (`post.php?post=5&action=edit`): under Midnight, WP's own chrome shifted every accent to red/orange (top bar, "Add Page"/"Preview Changes" button outlines, the "Pages" sidebar highlight, "Move to Trash" link colour) — but `.sek-editor`'s cream background, hairline border, and 4px radius rendered **identically** to the Default-scheme screenshot: same `#F4F0E9` fill, same warm `#CEC5B6` border, same padding. Screenshots: `before-metabox-full.png` (Default), `midnight-metabox.png` (Midnight) — side-by-side the field box is pixel-identical; only WP's own surrounding chrome changed colour.
- **Config-editor arena** (`sek-config-edit`): same result — under Midnight, only the "Save Config" button and top bar shifted to red; the cream field, its padding, and its full-width fill were unaffected. Screenshot: `midnight-config-editor.png`.
- **What was fixed to make this pass**: nothing — it passed on the first Midnight check with no iteration needed. This is a direct consequence of `.sek-editor`'s CSS being fully unlayered and self-contained since sba-5-1 (background/text/border all resolve through `--sek-*` token vars, never through any WP admin-color-scheme CSS custom property or inherited `.postbox`/body-class rule) — my border-color and radius declarations are additions to that same already-self-contained rule, not a new inheritance path. I verified this reasoning empirically rather than assuming it: I did not skip the check because the CSS "should" be self-contained; I ran it and confirmed with screenshots before writing this section.

### PHP wrapper changes

None. The metabox/config-editor differentiation is expressed entirely through CSS ancestor-selector scoping (`#post-body-content .sek-editor`) against the DOM structure WordPress core already emits — no modifier class, no structural wrapper, no PHP file touched.

**Mount-contract confirmation** (per the task's mandatory sweep):

```
$ rg -n 'sek-editor__root|data-post-type|data-field-id' site/web/app/plugins/section-editor-kit/includes/MetaBox.php
40:        echo '<div class="sek-editor" data-post-type="' . $postType . '" data-field-id="' . esc_attr($fieldId) . '">';
77:        echo '<div class="sek-editor__root"></div>';
SWEEP_DONE exit=0
```

Byte-identical to pre-task state — `MetaBox.php`, `AdminPages.php` (free), and `AdminPages.php` (pro) were read for context (Step 1) but zero bytes of any of the three were changed. `initSectionEditors()`'s `.sek-editor` detection, the `sek-editor__root` mount node, and the `data-post-type`/`data-field-id` attributes all survive untouched. Confirmed live: the premium site's split preview-active view (screenshot `premium-metabox.png`) shows the React app mounting and rendering normally (Hero Section / Call to Action / Feature Layout / Field Showcase rows, plus a live preview iframe) inside the newly-bordered `.sek-editor` box — the mount pipeline was never at risk since no PHP changed, but this is direct runtime confirmation.

## Files changed

- `/data/projects/wp-component-editor/src/index.css` — `.sek-editor`'s base rule gained `p-6` (24px interior padding, both arenas). A new rule `#post-body-content .sek-editor { @apply border border-border rounded-lg; }` was added immediately after it (metabox-arena-only hairline border + 4px radius), with an explanatory comment documenting the ancestor-selector-as-context-qualifier reasoning and the principle citations. No other line in the file changed — the `@theme inline` block (sba-5-1/5-2/5-3's mapping table + addenda), `.sek-editor * { @apply border-border outline-ring/50; }`, the keyframes, the reduced-motion block, and the `wp-overrides.css` import are all byte-identical to the pre-task state.

No other file was touched. `git status --short` shows exactly `M src/index.css`.

## Sweep table

| Sweep | Command | Result |
|---|---|---|
| Mount contract intact | `rg -n 'sek-editor__root\|data-post-type\|data-field-id' site/.../MetaBox.php` | exit=0, both lines present, byte-identical to pre-task |
| Ancestor-chrome styling check | `rg -n 'postbox\|poststuff' src/index.css src/css/wp-overrides.css` | exit=1, **zero hits** — first pass surfaced 3 self-matches inside this task's own explanatory comment (the English word "postbox" used descriptively, not as a CSS selector); reworded the comment (same self-match discipline sba-5-3 applied to its own `ease-in-out` sweep) so the sweep is unambiguously clean rather than requiring a judgement call to distinguish prose from selectors |
| Zero preview assertion | `git diff --stat src/preview/` | empty — no output, no files touched |
| `.sek-editor` present in exactly 3 PHP emitters (free MetaBox, free AdminPages, pro AdminPages) | `rg -n "class=\"sek-editor\"" site/web/app/plugins --glob '*.php'` | 3 hits, matches the prompt's named files exactly; none touched |
| Config-editor width-fill unchanged | Live `getBoundingClientRect()` comparison, `.sek-editor` vs `.wrap` on `sek-config-edit` | both 1078px wide, byte-identical — confirms "fills the content area" holds both before and after |
| Preview-active width breakout | Live `getComputedStyle(#post-body-content).maxWidth` on premium split-preview view | `none` (breakout still fires); `.sek-editor` computed `border: 1px solid rgb(206, 197, 182)`, `border-radius: 4px`, `padding: 24px` all present in the same wide-layout state |

## Deviations

None from the task's own design-call latitude — the prompt explicitly left the boundary treatment ("a hairline `--color-border` outline, a soft radius from the 0/2/4 band, or a clean flush edge") and the PHP-vs-CSS-only mechanism as open design calls, both resolved here (hairline border + 4px radius, CSS-only via ancestor-selector scoping) with the rationale documented inline in `src/index.css`'s comment and above. No PHP wrapper markup proved necessary — CSS alone reached the differentiation via the pre-existing `#post-body-content` DOM signal, so the "wrapper markup (last resort)" escalation path in the prompt's Work item 3 was not triggered. No new colour/token slot was added — the edge speaks entirely through `--color-border` and the existing radius scale, consuming slots per the "What Stays" contract.

## Coordination notes

None. No sibling task's deliverable file was touched (`git status --short` shows only `src/index.css`). The `@theme inline` block and its sba-5-1/5-2/5-3 addenda were read but not modified — my new rule sits below the block, extending the file, not the token mapping. `src/styles/tokens.generated.css` was consumed read-only (via `--color-border`'s existing indirection), never edited, per `schema-generation-invariant`.

## Lessons applied

- **`bundle-rebuild-precondition-for-typescript-regressions`** (prescribed, weight 5): `npm run build:free && npm run build:premium` were run twice — once immediately after the initial CSS edit (before any browser look) and once after the comment reword that resolved the `postbox`/`poststuff` sweep self-match (a CSS-content change, still rebuilt out of discipline even though comments strip in the minified bundle). Every screenshot in this handoff was taken against a bundle rebuilt after the preceding edit; no stale-bundle browser observation occurred.
- **`live-user-reproductions-belong-to-agent-browser-not-playwright`** (prescribed, weight 4): all verification in this task — the before/after metabox and config-editor screenshots, the Midnight colour-scheme check, the DOM ancestor-chain walks, the preview-active layout check on the premium split view — was performed via `agent-browser` against the live free/premium docker sites. No Playwright spec was authored, modified, or even considered; this task's boundary work is a visual/DOM-structural change with no meaningful unit-test surface, matching the lesson's framing exactly.
- **`handoff-runtime-read`** (universal, weight 5, Step 0 mandatory): read `sba-5-1/handoffs/generator-result-1.md`, `sba-5-2/handoffs/generator-result-2.md` (highest iteration), and `sba-5-3/handoffs/generator-result-1.md` in full before any edit, then cross-verified the live `src/index.css` against all three — confirmed zero drift between the handoffs' claimed final state and the live file, and located my insertion point (immediately after the base `.sek-editor` rule) by reading the live file rather than trusting any handoff's line numbers.
- **`test-failures-never-out-of-scope`** (universal, weight 5): not triggered — this is a CSS-only change (`git status --short` shows only `src/index.css`), so there is no TypeScript/test surface this diff could have broken. Both `npm run build:free` and `npm run build:premium` (the Boundaries-sanctioned smoke check) completed with zero errors both times they were run. Per this task's own Boundaries section ("You do not run the validation suite... your in-loop builds and agent-browser sessions are implementation tooling, not the verdict"), the full `type-check`/`lint`/`test` suite was deliberately not run here — that is the evaluator's job for this task, unlike sba-5-1/5-2/5-3 whose diffs touched `.tsx`/`.test.tsx` files and therefore ran the suite themselves as part of their own scope.

## Boundaries confirmation

`npm run build:free` and `npm run build:premium` both completed successfully (zero errors) as the Boundaries-sanctioned smoke check, run twice (after the initial edit and after the comment reword). `git status --short` shows exactly one modified file: `M src/index.css`. No git staging or commit was performed. No progress-index or task-status entries were written. No sub-agents were dispatched — all implementation and verification (CSS edit, builds, agent-browser sessions, screenshots) was done directly in this generator session. No Playwright spec was authored or modified. The admin colour scheme, changed to Midnight for the self-containment check, was restored to Default before this session ended (confirmed via a final snapshot of the profile page's colour-scheme radio group).
