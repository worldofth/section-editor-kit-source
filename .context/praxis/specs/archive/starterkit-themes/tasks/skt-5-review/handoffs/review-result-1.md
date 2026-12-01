# skt-5-review — Phase 5 Review Result (handoff)

**Recommendation: REQUEST_CHANGES**

Full report: `.context/praxis/specs/starterkit-themes/reviews/phase-5-review.md` (three-section spine + Appendices A/B/C). This handoff summarizes; the report is authoritative.

## Recommendation rationale

Phase 5 (the Fieldwork Sage/Blade theme, six tasks, all passed) is sound where it matters most — the twelve-template parity contract is complete, stored-shape access correctness (the phase's dominant risk, and the Phase 6 mirror surface) is clean and provably grounded in the React field-component sources, A4/A8 closed Confirmed with live evidence, boundary containment holds, and the php-test regression guard kept both plugin suites green. **No Critical or High findings.** REQUEST_CHANGES (not APPROVE) because three of four findings propagate into or persist past Phase 6, and all four are one-to-few-line mechanical fixes — one light review-fix pass closes them. No template re-authoring or browser re-gate needed.

## Findings by severity

- **Critical: 0**
- **High: 0**
- **Medium: 3**
  - **M1** — `spec.md` AVL rows A3/A4/A6/A8 still read `Pending` with empty columns; A4/A8 closed Confirmed and A3/A6 advanced this phase but spec.md was never touched in any Phase 5 commit. Fix: edit the four AVL rows. (Load-bearing instance: A8, its designated crucible, left Pending.)
  - **M2** — `npm run lint:config` hardcodes `themes/sage/`, never scans `themes/fieldwork/blocks`; every skt-5-2…5-6 `validations:[lint-config]` ran against sage, not the YAMLs it authored. Coverage-only (all 13 fieldwork YAMLs pass when linted directly — reproduced), but Phase 6 inherits it. Fix: extend the scan target.
  - **M3** — `hero.blade.php:34` `max-w-6xl` does not compile under the Relume-overridden `theme.maxWidth` (absent from built CSS — verified); the exemplar hero renders full-bleed. Known skt-5-2 carry-forward. Fix: `→ max-w-[72rem]`.
- **Low: 1**
  - **L1** — `callout.yaml:6` top-level description still says "cta-1" (stale after the iter-2 cta-1→cta correction; field-level desc, blade comment, and vocab doc are correct). Known carry-forward. Fix: one word.

## A3 / A4 / A6 / A8 disposition

- **A4 — CONFIRMED (grounded).** `sek_static_map()` network-free inline card; zero `googleapis`/`google.maps`/key in the render path; evaluator enumerated `<script src>` (no Maps SDK) and grepped rendered HTML (`maps.googleapis|google.maps|AIza…{35}` → 0). Not overclaimed. **But not written into the spec.md AVL row (M1).**
- **A8 — CONFIRMED (with remediation).** Three-field set `sections`+`shortcode`+`link`, no `global-section` (grep hits are exclusion doc-prose only); embedded `cta` copy renders, shortcode expands via `do_shortcode()`; Add-CTA reachable live after the iter-2 `cta-1`→`cta` fix (ConfigLoader scopes discovery to the active theme — sage's `cta-1` was unreachable from fieldwork). Redesign latitude not needed; field set held. **AVL row still Pending (M1) — the load-bearing instance.**
- **A3 — Partially advanced (Sage side).** Parity is a two-theme property; can't close until Phase 6's classic mirror. **AVL row still Pending (M1).**
- **A6 — Partially advanced (Sage side).** All twelve header comments terse, ordered, accurate; held under first multi-template exercise. **AVL row still Pending (M1).**

## Verification highlights (independently re-run, not trusted from evaluators)

- Stored-shape access: independently confirmed `RepeaterField.tsx` strips only `_id` (rows flat) and `ChildrenField.tsx`/`SectionsField.tsx` are `values`-nested; team/callout/faq/pricing/related-articles accesses all correct.
- `$sekAttr`: exactly one raw echo on the root `<section>` of all 13 blocks.
- `global-section`: zero field usage in callout (doc-prose exclusion mentions only).
- Boundary: zero edits under `themes/sage/` or any plugin; all work under `themes/fieldwork/` + pre-approved `site/.gitignore` + the spec's own vocabulary doc.
- Icon reconciliation: 12-symbol manifest ↔ 12 sprite symbols exact; `map-pin` present; uncurated demo names degrade to `''` via the `icon()` helper (no dangling `<use>`).
- lint:config gap and hero `max-w-6xl` non-compile both reproduced directly.
- php-test both suites green (free 514/0-fail, premium 257/0-fail) — first-hand from skt-5-1 evaluator handoff.
- Sweep tables present in all four prescribed generator handoffs (`sweep-table-in-handoff` applied and effective; header-format drift noted → Section 3 Rec 2).

## Coordination notes (all re-carried, none resolved in-phase)

- skt-5-2 `useSvgSprite.tsx` picker 404 (plugin-scoped) — re-carry.
- skt-5-2 picker option-list vs render-manifest mismatch — re-carry.
- skt-5-4 kitchen-sink `ksSwitch` naive truthy check (sage fixture) — re-carry.
- skt-3-3 classic `page.php` `wp_footer()` — re-carry to skt-6-1.
- Anticipated skt-5-5 vocab-doc note: none raised (session-024 = "None").

## Lesson & template recommendations (see report Sections 2 & 3)

- New lesson candidate (or fold into `spec-assumption-verification`): cross-theme section-embedding is scoped to the active theme — a `sections:` restriction to another theme's handle silently yields `[]` and the Add-section control never renders (bit skt-5-6 iter-1; Phase 6 inherits).
- Rec 1 (high): general.md — trace `sections:` restrictions to `ConfigLoader::getSection()` before assuming reachability.
- Rec 2 (medium): pin the `sweep-table-in-handoff` canonical table header (drifted across 5-3/5-4/5-5/5-6).
- Rec 3 (medium): extend `lint:config`/`commands.json` to scan every theme's `blocks/` (M2 fix).
- A "theme-authoring / Blade-section" evaluator variant with TS checks pre-stripped would remove the identical customisation block repeated in all 6 tasks (recurs in Phase 6).

## Route to review-fix

Four edits, mechanical: M3 (`hero.blade.php` max-w), L1 (`callout.yaml` wording), M1 (`spec.md` AVL rows), M2 (`lint:config` scan path). After review-fix + re-review confirms them, the phase is APPROVE-ready.
