# Human Decision — skt-5-review (Phase 5 review)

Timestamp: 2026-09-02T16:00:14Z
Decider: human (Tom), via orchestrator main-thread gate

## Decision 1 — Code Findings: REQUEST_CHANGES (fix all)

The human directed "fix all issues" — every finding across all severities is to be
remediated by the review-fix step:

- **M1** — Update spec.md Assumption Validation Log: A4 → Confirmed, A8 → Confirmed
  (with remediation), A3/A6 → Partially advanced (Phase 5, Sage side), each with the
  skt-5-6 evidence, mirroring the A1/A2 row shape.
- **M2** — Extend `scripts/lint-config.js` / `package.json` `lint:config` (and the
  `.context/praxis/config/commands.json` lint-config entry) to scan every theme's
  `resources/views/blocks` + `config/post-types` (sage AND fieldwork), closing the
  coverage gap before Phase 6 inherits it. (Same substance as Template Rec 3.)
- **M3** — `hero.blade.php:34` `max-w-6xl` → `max-w-[72rem]` (compiles under the
  Relume-overridden maxWidth scale; fixes the exemplar hero rendering full-bleed).
- **L1** — `callout.yaml:6` top-level description "cta-1" → "cta" (stale after the
  iter-2 embed-target fix).

Routing: REQUEST_CHANGES → the review-fix step runs.

## Decision 2 — Lessons: APPROVE

Approve the new lesson candidate: **"cross-theme section-embedding is scoped to the
active theme"** — ConfigLoader discovers sections only under `get_template_directory()`;
a `sections:`/`children:` restriction to a handle in a different theme resolves to `[]`
and the Add-section control silently renders nothing. Author it as a standalone lesson
(weight 2, category `architecture`). Reusable for Phase 6's callout.

No weight changes, deprecations, or merges.

## Decision 3 — Template Catalogue: APPROVE all three

- **Rec 1 (high)** — Add the `ConfigLoader`-scoping / trace-the-restriction directive to
  `templates/generator/general.md` (and task-creation reasoning for `sections`/`children`-
  restriction tasks).
- **Rec 2 (medium)** — Pin the canonical `sweep-table-in-handoff` table header as a literal
  in `lessons/sweep-table-in-handoff.md` and prescribing generator prompts.
- **Rec 3 (medium)** — Make `lint:config` scan every theme's blocks + post-types
  (`commands.json` + `package.json`). Overlaps M2's fix — do once, satisfies both.

## Consolidated routing for review-fix

review-fix applies: M1, M2, M3, L1 (deliverable + spec + config edits) + the new lesson
(Decision 2) + the three template-catalogue edits (Decision 3). Note M2 and Rec 3 are the
same fix — apply once. Then documentation records the phase-review pass and advances to Phase 6.
