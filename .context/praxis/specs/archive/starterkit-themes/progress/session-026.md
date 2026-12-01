# Progress Session 26 — skt-5-review (review-fix)

Task: skt-5-review
Phase: 5 (Sage/Blade starter kit)
Status: passed
Type: review-fix
Timestamp: 2026-09-02T16:30:00Z

## Summary

Applied the human-approved remediations from the Phase 5 review (REQUEST_CHANGES,
"fix all"). All four code/spec/config findings (M1, M2, M3, L1), the new lesson
(Decision 2), and all three template-catalogue edits (Decision 3) landed inline —
mechanical edits, no task-creation path, no browser re-gate needed. M2 and Template
Rec 3 are the same fix, applied once.

## Fixes Applied

### M3 — hero.blade.php max-w-6xl → max-w-[72rem]
`site/web/app/themes/fieldwork/resources/views/blocks/hero.blade.php` (content-grid
`<div>`): `max-w-6xl` (does not compile under Relume's overridden `theme.maxWidth`)
→ `max-w-[72rem]` (the compiling arbitrary value the other eleven templates use).
Rebuilt the theme (`npm run build` in the fieldwork theme dir); verified
`max-width:72rem` is present and `max-w-6xl` is absent in `public/build/assets/app-*.css`.

### L1 — callout.yaml stale "cta-1" → "cta"
`site/web/app/themes/fieldwork/resources/views/blocks/callout.yaml` line 6 top-level
`description`: "an embedded cta-1 heading/body" → "an embedded cta heading/body".
Field-level description, blade header comment, and vocabulary doc were already correct.

### M1 — spec.md Assumption Validation Log
`.context/praxis/specs/starterkit-themes/spec.md` AVL rows updated to match the A1/A2
column shape:
- **A4 → Confirmed** (Phase 5, skt-5-6): network-free `sek_static_map()`, live
  `<script src>` enumeration (no Maps SDK), rendered-HTML grep for
  `maps.googleapis|google.maps|AIza…` → zero.
- **A8 → Confirmed (with remediation)** (Phase 5, skt-5-6): three-field set
  `sections`+`shortcode`+`link`, no `global-section`; Add-CTA reachable after the
  iter-2 `cta-1`→`cta` fix (ConfigLoader theme-scoping remediation).
- **A3 → Partially advanced — Phase 5 (Sage side)**; full closure deferred to Phase 6
  (parity is a two-theme property).
- **A6 → Partially advanced — Phase 5 (Sage side)**; full closure deferred to Phase 6
  (dual-engine mirror).

### M2 / Template Rec 3 — lint:config scans every theme (same fix, once)
- `scripts/lint-config.js`: now accepts one OR MORE positional directories (loops over
  each, aggregates the pass/fail summary), so a shell glob expands to every theme owning
  that tree. Phase 6's future classic theme is scanned automatically — no further script
  edit needed.
- `package.json` `lint:config`: `themes/sage/...` → `themes/*/resources/views/blocks`
  (section schema) and `themes/*/config/post-types` (post-type schema).
- `.context/praxis/config/commands.json` `lint-config` entry is a passthrough
  (`npm run lint:config`) — already reflects the updated behavior, no edit required.
- Verified: `npm run lint:config` now scans fieldwork's 13 block YAMLs + `main.yaml`
  (post-type) alongside sage; 24 blocks + 4 post-types, 0 failures.

## Lesson Authored (Decision 2)

New standalone lesson `cross-theme-section-embedding-scoped-to-active-theme`
(weight 2, category architecture) written to
`.context/praxis/lessons/cross-theme-section-embedding-scoped-to-active-theme.md` and
registered in `lessons/index.yaml` (total_lessons 74 → 75). Captures: ConfigLoader
discovers sections only under `get_template_directory()`; a `sections:`/`children:`
restriction to a handle in a different theme resolves to `[]` and the Add-section
control silently returns `null`. Evidence: skt-5-6 generator-result-2 + session-025.
Directly reusable for Phase 6's callout.

## Template-Catalogue Edits (Decision 3)

- **Rec 1 (high)** — `.context/praxis/templates/generator/general.md`: added a directive
  (in the predecessor/stored-shape-verification guidance) to verify a
  `sections:`/`children:` handle restriction resolves under the active theme (trace to
  `ConfigLoader::getSection()`) before assuming reachability; references the new lesson.
- **Rec 2 (medium)** — `.context/praxis/lessons/sweep-table-in-handoff.md`: pinned the
  canonical table header as a literal
  `| Loop / access pattern | Candidate shape | Source-of-truth checked | Decision | Reason |`
  with an instruction to reproduce it verbatim (header drifted across skt-5-3/4/5/6).
- **Rec 3** — same as M2 (applied once).

No files added/renamed/removed under `templates/` (general.md and
sweep-table-in-handoff.md were edited; the new lesson lives under `lessons/`), so
`templates/composition-diagram.md` needs no update.

## Validations

- Build (fieldwork theme `npm run build`): PASS — `max-width:72rem` present,
  `max-w-6xl` absent in built `app-*.css`.
- lint:config (`npm run lint:config`): PASS — 24 block YAMLs (13 fieldwork + 11 sage) +
  4 post-type YAMLs (1 fieldwork + 3 sage), 0 failed.

## Boundary

No edits under `site/web/app/themes/sage/` or any plugin source. Edits confined to:
the fieldwork theme (hero.blade.php, callout.yaml + its rebuilt `public/build/`), the
repo-root tooling (`scripts/lint-config.js`, `package.json`), the spec (`spec.md`), and
praxis metadata (lessons + generator template).

## Lessons Applied

`review-fix-all-scope` — the human directed "fix all"; every finding across all
severities was remediated, none passed through as out-of-scope.

## Status

Task: PASSED (review-fix)
Recommend a re-review of the four edits (mechanical); after confirmation the phase is
APPROVE-ready.

## Next action

- Orchestrator commits.
- Re-review the review-fix edits, then advance Phase 5 → APPROVE and proceed to Phase 6.
