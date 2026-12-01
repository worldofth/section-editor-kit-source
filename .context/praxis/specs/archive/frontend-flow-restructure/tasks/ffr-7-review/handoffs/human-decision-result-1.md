# Human Decision Result — Phase 7 review (ffr-7-review)

Recorded from the main-thread human-decision gate. All three gates completed.

## Decision 1 — Code Findings: REQUEST_CHANGES (fix all)

Scope: **fix all** — every severity. This phase's findings are two Low:

- **L1** — Genericisation policy inconsistent across adopter-facing inline-mirror comments in
  `.frameworks/frontend/routes/init/SKILL.md` (Step 3). Files 1/2 (`.astro` placeholder,
  `PlaceholderCard.astro`) genericise spec-internal `ffr-*` / `research §` provenance refs;
  Files 3/6 (`astro.config.mjs`, `generate-playground-nav.mjs`) keep them verbatim. Adopter
  laying down Files 3/6 receives comments citing task IDs / research sections that resolve to
  nothing. Comment-only, non-functional — but resolve to ONE uniform policy.
  **Chosen policy: genericise spec-internal provenance refs out of ALL adopter-facing mirror
  comments** (an adopter's tree has no `ffr-*` IDs). Apply in lockstep across the inline mirror
  in `init/SKILL.md` AND the corresponding real committed source file, so the mirror-parity
  byte contract is preserved (both sides change together). Re-verify parity by extract-and-diff
  after the change.

- **L2** — Stale `tsconfig.node.json` `include` entry `"playground/vite.config.ts"` points at
  the file deleted in ffr-7-1. Previously surfaced-not-resolved (out of ffr-7-1's declared
  scope). The human now explicitly authorises the fix under "fix all": **remove the stale
  `include` entry.** Re-run `tsc -b --noEmit` (must stay exit 0) and `npm run test -- scripts/`
  after the edit.

Verdict: **REQUEST_CHANGES** → routes to review-fix for code remediation.

## Decision 2 — Lessons: Approve

- **Approve** the weight adjustment: raise `inline-embedded-infra-copy-drifts-without-a-seed-directory`
  from weight **2 → 3** in `.context/praxis/lessons/index.yaml`. Rationale accepted (load-bearing
  spine + sole acceptance-gate determinant of the phase; actively caught a real would-be drift).

## Decision 3 — Template Catalogue: Approve (both)

Applied to `.context/praxis/specs/frontend-flow-restructure/tasks/ffr-7-1/generator/mirror-parity-anchors.md`:

1. **Approve** — Add a per-mirror VERBATIM-vs-GENERICISE policy column to the mirror table, plus
   a rule that generator-emitted template-literal text (e.g. an HTML comment inside a generated
   `dist/index.html`) counts as functional output for parity. State ONE uniform adopter-facing
   comment policy (genericise spec-internal refs out of all mirrors) rather than the per-file mix.
2. **Approve** — In the drift-guard reciprocity / `vite.config.ts` DELETE section, when a task
   pre-approves a deletion behind a grep-before-delete preflight, name the known live references
   the grep will surface and pre-decide each one's disposition (co-remove / surface-and-stop),
   rather than framing the grep as expected-clean.

## Routing

- Decision 1 REQUEST_CHANGES → review-fix (code remediation, scope = fix all: L1 + L2).
- Decisions 2 & 3 Approve → review-fix applies the lesson-index weight edit and the two
  template-catalogue edits inline.
- After review-fix → documentation closes out the phase.
