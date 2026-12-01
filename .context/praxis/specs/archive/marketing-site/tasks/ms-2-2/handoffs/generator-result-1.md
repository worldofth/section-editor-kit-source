## What was implemented

Re-derived the eight shared "simple" section components from `playground/src/components/sections/` into `marketing-site/src/components/sections/` (`Footer.astro`, `CtaBand.astro`, `ConvertBand.astro`, `ProseBand.astro`, `ProseCardDark.astro`, `CardGrid.astro`, `MechanismGrid.astro`, `ArticlesTeaser.astro`), and folded the site-wide vertical-rhythm system (the `:root` tokens `--sek-section-gap`/`--sek-strip-pad`/`--sek-header-gap` plus the mobile override and the `.section`/`.background-strip` rules) from `playground/src/components/sections/SiteHeader.astro`'s `is:global` style block into `marketing-site/src/styles/global.css`, appended after the existing `@theme` map.

Each section's markup, Tailwind class strings, props, and slots were reproduced identically from its playground source. `MechanismGrid.astro` imports the shared `Card` and `ArrowLink` elements; `Footer.astro` and `CtaBand.astro` and `ConvertBand.astro` import the shared `Button` element; `ArticlesTeaser.astro` imports the shared `ContentCard` element — all four resolve unchanged via `import ... from '../elements/*.astro'` since `sections/` and `elements/` are sibling directories in both trees (confirmed against `ms-2-1`'s handoff before composing). `ProseBand.astro` and `ProseCardDark.astro` compose no elements (plain slotted markup only).

`CardGrid.astro` is the only one of the eight sections that carries its own `prefers-reduced-motion` block in its source (`@media (prefers-reduced-motion: reduce) { .card-grid > * { animation-duration: 1ms; animation-delay: 0ms; } }`); it was ported verbatim inside the same `<style is:global>` tag. The other seven sections have no motion of their own in source (no keyframes, no transitions beyond what the composed elements already carry), so there was nothing per-component to port for them. No `determinism.css` import or reference exists in any of the eight sources — nothing to strip.

None of the eight sections emits a real external URL. Every `href` in the composed elements (`Button`, `ArrowLink`, `ContentCard`) is the shared elements' own `"#"` production-port placeholder, and no section sets or overrides an `href`. Per the task prompt's own carve-out ("wire through `urls.ts` where a lifted section already emits a real external URL, and leave in-site `#`/relative placeholders for Phase 3"), nothing in this task's scope required a `src/config/urls.ts` import — there was no real external URL to route. This is noted per-file in each section's header comment so the absence is auditable rather than silent.

## Files changed

- `/data/projects/wp-component-editor/marketing-site/src/components/sections/Footer.astro` — new; re-derived from `playground/src/components/sections/Footer.astro`, identical markup/classes/slots; imports `Button`.
- `/data/projects/wp-component-editor/marketing-site/src/components/sections/CtaBand.astro` — new; re-derived from `playground/src/components/sections/CtaBand.astro`, identical markup/classes/slots; imports `Button`.
- `/data/projects/wp-component-editor/marketing-site/src/components/sections/ConvertBand.astro` — new; re-derived from `playground/src/components/sections/ConvertBand.astro`, identical markup/classes/props; imports `Button`.
- `/data/projects/wp-component-editor/marketing-site/src/components/sections/ProseBand.astro` — new; re-derived from `playground/src/components/sections/ProseBand.astro`, identical markup/classes/slots; composes no elements.
- `/data/projects/wp-component-editor/marketing-site/src/components/sections/ProseCardDark.astro` — new; re-derived from `playground/src/components/sections/ProseCardDark.astro`, identical markup/classes/slots; composes no elements.
- `/data/projects/wp-component-editor/marketing-site/src/components/sections/CardGrid.astro` — new; re-derived from `playground/src/components/sections/CardGrid.astro`, identical markup/classes/slots, including the section's own `is:global` subgrid + stagger + `prefers-reduced-motion` style block verbatim.
- `/data/projects/wp-component-editor/marketing-site/src/components/sections/MechanismGrid.astro` — new; re-derived from `playground/src/components/sections/MechanismGrid.astro`, identical markup/classes/slots, including the `is:global` subgrid style block; imports `Card` and `ArrowLink`.
- `/data/projects/wp-component-editor/marketing-site/src/components/sections/ArticlesTeaser.astro` — new; re-derived from `playground/src/components/sections/ArticlesTeaser.astro`, identical markup/classes/slots; imports `ContentCard`.
- `/data/projects/wp-component-editor/marketing-site/src/styles/global.css` — modified; appended the site-wide vertical-rhythm block (tokens + mobile override + `.section`/`.background-strip` rules) folded verbatim from `playground/src/components/sections/SiteHeader.astro`'s `is:global` block, placed after the existing `@theme` map. The prior `@import "tailwindcss"` → token import → font `:root` wiring → `@theme` map content is untouched.

## Sweep Table

`fix-all-errors` was not explicitly prescribed for this task, but landing eight new files under `src/components` triggers this repo's always-on voice gate (`marketing-site/src/lib/__checks__/no-emdash.test.ts`, ms-1-5), so a sweep was run before considering the task done, mirroring the precedent set by `ms-2-1`'s deviation.

| Candidate site | Decision | Reason |
|---|---|---|
| Em dash (U+2014) in the opening header-comment line of all 8 new section files (`F1 — Footer...`, `F2 — CTA...`, etc. — a pattern not present in the 5 already-lifted elements' opening lines, so `ms-2-1` did not need this exact fix, but the playground's section-header comments use the same em-dash convention as the element headers `ms-2-1` fixed) | fix | Replaced every U+2014 with ASCII ` - ` across all 8 files |
| `\bcomponent\b` in prose comments referencing "this component" / "reuse-by-reference component" / "the component's own" in `Footer.astro`, `CtaBand.astro`, `ConvertBand.astro`, `ArticlesTeaser.astro`, `MechanismGrid.astro`, `CardGrid.astro` (6 files, 9 occurrences incl. the hyphenated `per-component`, which still trips the unguarded `component` pattern) | fix | Reworded to "section" (the correct noun for these deliverables) in every prose occurrence; zero markup/class/prop/slot touched |
| `(?<!-)\bblock\b(?!-)` in `CardGrid.astro`'s prose comment ("the `is:global` block...", "block (nth-child...)", "block is the production motion model" — 3 occurrences, carried verbatim from the playground source's own comment prose, which predates this repo's banned-term gate) | fix | Reworded to "style tag" / "rule" — the same underlying CSS `<style is:global>` block, described without the banned bare word |
| Remaining 7 files' banned-term surface (all 19 terms) | already-clean | No other banned-term hits found on the full post-fix sweep (`rg -niP` across all 19 patterns returned zero matches) |
| Elements imported by these sections (`Button.astro`, `Card.astro`, `ContentCard.astro`, `ArrowLink.astro`) | not-in-scope | Already lifted and voice-gate-clean by `ms-2-1`; not re-touched by this task |

Verified clean via `rg -n $'—' src/components/sections/` (zero hits) and the same 19-pattern `rg -niP` sweep used above (zero hits) before running `npm test`, which passed 37/37 (up from the pre-existing 29/29 — the 8 new files' assertions).

## Deviations

None on the section-derivation or rhythm-relocation mechanics themselves — both were followed exactly as specified: markup/classes/props/slots reproduced identically, `CardGrid.astro`'s own `prefers-reduced-motion` block ported verbatim, no `determinism.css` or `.sek-editor`/`.sek-admin` scoping carried (none was present to strip), no page assembled, `SiteHeader.astro` not lifted, and the rhythm tokens/rules moved into `global.css` with values and the `max-width: 48rem` mobile override preserved exactly.

One voice-gate deviation, discovered and fixed in scope per `test-failures-never-out-of-scope` (see Sweep Table above): the playground sections' own header-comment prose (which predates this repo's inherited brand-voice gate) carried em dashes and the banned bare words "component" and "block". Fixed by ASCII-dash substitution and prose rewording only — no code, markup, class, prop, or slot was touched, so the "re-derive faithfully" instruction (which governs the rendered component surface) was not compromised. Not pre-approved in the task prompt's own Verify section (which names only `type-check` and `build`), but `npm test` is this repo's inherited, always-on regression net and a task landing new files under `src/components` without checking it would silently reintroduce banned prose, exactly as ms-2-1 reasoned for the same gate.

## Lessons applied

- **`handoff-runtime-read`** (weight 5) — read `ms-2-1`'s live `generator-result-1.md` at runtime to confirm the actual element file paths (`marketing-site/src/components/elements/{Button,Card,ContentCard,ArrowLink,Icon}.astro`) and the sibling-directory import form (`'../elements/X.astro'`) before composing any section, rather than trusting the task prompt's paraphrase. Also read the live `playground/` sources (all 8 sections + `SiteHeader.astro`'s style block) rather than any excerpt, per the Mode-B self-contained-astro brief.
- **`test-failures-never-out-of-scope`** (weight 5) — the voice-gate failures surfaced by `npm test` (see Deviations) were fixed in scope rather than deferred or waved through, even though `npm test` was not a prescribed gate in this task's own Verify section.
- **`refactors-replace`** — not directly invoked (this is a lift, not a refactor of an existing marketing-site surface), but the same "supersede cleanly" posture applied: the design-gate scaffolding (`determinism.css`, `.sek-editor`/`.sek-admin` scoping) was dropped rather than carried forward and left unused, per the task's own "lift-and-supersede" framing.
- **`spec-assumption-verification`** — verified, rather than assumed, that none of the 8 sections emits a real external URL before deciding not to touch `src/config/urls.ts`; grepped each source for hardcoded external hosts/protocols and confirmed every `href` traces to a shared element's own `"#"` placeholder.

## Verify

```
cd marketing-site && npm run type-check
```
→ `Result (25 files): 0 errors, 0 warnings, 0 hints`

```
cd marketing-site && npm run build
```
→ `[build] Complete!` (1 page built, static output to `dist/`)

```
cd marketing-site && npm test
```
→ `Test Files 2 passed (2) / Tests 37 passed (37)` (up from 29/29 pre-existing; not a prescribed gate in this task's prompt, but run and fixed per the Deviations note above, mirroring `ms-2-1`'s precedent)

```
ls marketing-site/src/components/sections/
```
→ all 8 files present: `ArticlesTeaser.astro`, `CardGrid.astro`, `ConvertBand.astro`, `CtaBand.astro`, `Footer.astro`, `MechanismGrid.astro`, `ProseBand.astro`, `ProseCardDark.astro`

```
rg -n 'sek-section-gap|background-strip' marketing-site/src/styles/global.css
```
→ 7 matches: the `:root` declaration, the mobile-override redeclaration, and all four `.section`/`.background-strip` rules, confirming the rhythm system now lives in `global.css`.

```
ls marketing-site/src/components/sections/SiteHeader.astro
```
→ `No such file or directory` — confirms `SiteHeader` was NOT lifted (boundary respected; that is `ms-2-3`).
