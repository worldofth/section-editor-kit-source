# skt-5-review — Review-Fix Result (handoff)

**Outcome: all approved remediations applied inline. Re-review recommended (mechanical edits).**

Scope honored per the human-decision handoff (not re-asked): Decision 1 REQUEST_CHANGES
(fix all — M1/M2/M3/L1); Decision 2 APPROVE the new lesson; Decision 3 APPROVE all three
template-catalogue recs. M2 and Template Rec 3 are the same fix — applied once.

## Decision 1 — Code / spec / config findings

### M3 — hero content grid renders full-bleed (max-w-6xl non-compile)
- **File**: `site/web/app/themes/fieldwork/resources/views/blocks/hero.blade.php`
- **Change**: content-grid `<div>` class `max-w-6xl` → `max-w-[72rem]` (the compiling
  arbitrary value the other eleven templates use; `max-w-6xl` is invalid under Relume's
  overridden `theme.maxWidth`).
- **Verification**: ran `npm run build` in the fieldwork theme dir (PASS). In the built
  `public/build/assets/app-*.css`: `max-width:72rem` present (1 hit); `max-w-6xl` absent
  (rg exit 1, 0 hits).

### L1 — callout.yaml stale top-level "cta-1"
- **File**: `site/web/app/themes/fieldwork/resources/views/blocks/callout.yaml` line 6
- **Change**: "an embedded cta-1 heading/body" → "an embedded cta heading/body". (The
  field-level description, blade header comment, and vocabulary doc were already correct.)

### M1 — spec.md Assumption Validation Log
- **File**: `.context/praxis/specs/starterkit-themes/spec.md` (AVL table)
- **Change**: rewrote rows A3/A4/A6/A8 to match the A1/A2 column shape
  (Initial Status / Current Status / Validated When / Validation Method / Outcome):
  - **A4 → Confirmed** (Phase 5, skt-5-6) — network-free `sek_static_map()`; live
    `<script src>` enumeration (no Maps SDK); rendered-HTML grep
    `maps.googleapis|google.maps|AIza…` → 0.
  - **A8 → Confirmed (with remediation)** (Phase 5, skt-5-6) — three-field set
    `sections`+`shortcode`+`link`, no `global-section`; Add-CTA reachable after the
    iter-2 `cta-1`→`cta` fix (ConfigLoader theme-scoping remediation, theme-local `cta`).
  - **A3 → Partially advanced — Phase 5 (Sage side)**, Current Status stays Pending;
    full closure deferred to Phase 6 (parity is a two-theme property).
  - **A6 → Partially advanced — Phase 5 (Sage side)**, Current Status stays Pending;
    full closure deferred to Phase 6 (dual-engine mirror). Notes the L1 drift was caught
    by review, not an automated check.

### M2 / Template Rec 3 — lint:config coverage gap (same fix, applied once)
- **Files**:
  - `scripts/lint-config.js` — now accepts one OR MORE positional directories: it filters
    all non-flag args, loops over each dir, and aggregates one pass/fail summary (prints a
    `# <dir>` header when >1). Single-dir callers (`lint:config:field-types`) unchanged in
    behavior. A shell glob therefore expands to every theme owning that tree — Phase 6's
    future classic theme is scanned automatically with no further script edit.
  - `package.json` `lint:config` — `themes/sage/resources/views/blocks` →
    `themes/*/resources/views/blocks` (section schema); `themes/sage/config/post-types` →
    `themes/*/config/post-types` (post-type schema).
  - `.context/praxis/config/commands.json` — `lint-config` entry is a passthrough
    (`npm run lint:config`), so it already reflects the updated behavior; no edit required.
- **Verification**: `npm run lint:config` (PASS) now scans **fieldwork's 13 block YAMLs +
  `main.yaml` post-type** alongside sage — 24 block YAMLs (13 fieldwork + 11 sage) and
  4 post-type YAMLs (1 fieldwork + 3 sage), **0 failed**. (The `twentytwentyfive` default
  theme has no blocks/post-types dirs, so the glob correctly does not match it.)

## Decision 2 — New lesson (standalone, weight 2, architecture)

- **Files**:
  - `.context/praxis/lessons/cross-theme-section-embedding-scoped-to-active-theme.md`
    (new; authored from `templates/lesson-detail.md`).
  - `.context/praxis/lessons/index.yaml` — appended the entry (id, weight 2, category
    architecture, one-line summary, file) and incremented `total_lessons` 74 → 75.
- **Content**: ConfigLoader discovers sections only under `get_template_directory()`; a
  `sections:`/`children:` field restricted to a handle owned by a different theme resolves
  to `[]` and the editor's Add-section control silently returns `null` (no error, no log,
  no compile signal). Verify a restriction resolves under the active theme (trace to
  `ConfigLoader::getSection()`) before assuming reachability. Evidence: skt-5-6
  generator-result-2 + session-025. Reusable for Phase 6's callout.

## Decision 3 — Template-catalogue edits

- **Rec 1 (high)** — `.context/praxis/templates/generator/general.md`: added a bolded
  directive in the predecessor / stored-shape-verification guidance ("Verify a
  `sections:`/`children:` handle restriction resolves under the active theme") — trace to
  `ConfigLoader::getSection()` before assuming reachability; a cross-theme restriction
  resolves to `[]` and the Add-section control silently never renders; author a
  theme-local section if the target lives elsewhere. References the new lesson id.
- **Rec 2 (medium)** — `.context/praxis/lessons/sweep-table-in-handoff.md`: added a
  "Canonical table header (pinned — use verbatim)" paragraph pinning the literal
  `| Loop / access pattern | Candidate shape | Source-of-truth checked | Decision | Reason |`
  and instructing the generator (and any prompt prescribing the lesson) to reproduce it
  verbatim; notes the header drifted across skt-5-3/4/5/6.
- **Rec 3** — identical to M2; applied once (not double-applied).

## composition-diagram check

No file was added/renamed/removed under `templates/` — `general.md` and
`sweep-table-in-handoff.md` were edited in place, and the new lesson lives under
`lessons/`. Therefore `templates/composition-diagram.md` needs no update.

## Boundary

No edits under `site/web/app/themes/sage/` or any plugin source. No git commit performed
(the orchestrator commits). Edits confined to: the fieldwork theme (hero.blade.php,
callout.yaml, rebuilt `public/build/`), repo-root tooling (`scripts/lint-config.js`,
`package.json`), the spec (`spec.md`), and praxis metadata (lessons index + detail file,
generator template, sweep-table lesson, progress session/index).

## Verification command outputs (summary)

- `npm run build` (fieldwork theme): PASS — bundle emitted; `max-width:72rem` present,
  `max-w-6xl` absent in `app-*.css`.
- `npm run lint:config`: PASS — 24 block YAMLs + 4 post-type YAMLs across sage +
  fieldwork, 0 failed.

## Progress

Recorded `type: review-fix` session-026 (`progress/session-026.md`) and registered it in
`progress/index.yaml` (total_sessions/last_session 25 → 26).

## Recommendation

Re-review the four mechanical edits (M1/M2/M3/L1) + metadata; after confirmation the
phase is APPROVE-ready and can advance to Phase 6.
