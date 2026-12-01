# Code Review: docs-site - Phase 11: Post-Closure Content Polish

## Summary

Phase 11 is a small, DOCS-ONLY polish phase run after the Phase 10 close, comprising two
standard tasks and no product-code / CLI / Astro-integration changes. Its validation surface is
`docs-build` plus recorded agent-browser capture evidence (not `php-test` / `cli-test`).

- **ds-11-1** (docs + manifest) removed the redundant second frontend-render embed
  (`frontend-render-premium-cta`) from `core-concepts/handles-and-blade.mdx`, reworded the
  surrounding prose to carry the identical-output point in words, kept `frontend-render-free-hero`,
  preserved the PNG on disk (still consumed by `render-pipeline.mdx`), and reconciled the manifest
  `consumedBy`.
- **ds-11-2** (docs + seeded captures) added three seeded captures of the premium Mass Migration
  interface in action (scope/operation picker + populated preview diff, per-row Manually-Edit
  actions, apply-all outcome banner) to `schema-evolution/mass-migration.mdx` with explanatory
  prose, grounded in a real seeded scenario enabled by the ds-10-review M1 UsageIndexer fix,
  reconciled the manifest to 29 records, and tore the seeded fixtures + DB state back down.

Both tasks passed on iteration 1. The shipped diff matches each task's brief exactly. All
phase-specific checks (dedupe correctness, four-state capture coverage, non-empty preview,
product-tier discipline, two-part fixture isolation, coordination-note closure) pass on
independent re-verification. One Low finding (register-hygiene: a stale `(open)` coordination-note
token inherited from Phase 10) was surfaced and resolved in-review by flipping the token.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `docs-site/src/content/docs/core-concepts/handles-and-blade.mdx` | +6/-7 | PASS — premium-cta embed + lead-in both removed cleanly (no dangling lead-in); free-hero embed retained; prose makes identical-output point in words |
| `docs-site/src/assets/screenshots/manifest.yaml` | +81/-1 | PASS — premium-cta `consumedBy` reduced to `[defining-sections/render-pipeline]`; 3 new mass-migration records added with full source/path/consumedBy; header total updated to 29 |
| `docs-site/src/content/docs/schema-evolution/mass-migration.mdx` | +21/-0 | PASS — 3 new embeds beside matching prose sections; pre-existing overview embed untouched; each embed carries one prose sentence + premium-tier label |
| `docs-site/src/assets/screenshots/premium-mass-migration-scope-and-preview.png` | new (34K) | PASS — non-empty preview, scope picker + populated diff |
| `docs-site/src/assets/screenshots/premium-mass-migration-per-row-actions.png` | new (39K) | PASS — Manually-Edit inline editor open |
| `docs-site/src/assets/screenshots/premium-mass-migration-apply-all-result.png` | new (37K) | PASS — "Apply All complete. Processed: 1, Failed: 0." banner |
| `.context/praxis/specs/docs-site/progress/session-042.md`, `session-043.md`, indexes, handoffs | new/updated | PASS — audit trail complete |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No TS/source touched (docs-only phase) |
| Lint | N/A | No TS/source touched |
| Tests | N/A | No `php-test` / `cli-test` surface; `browser` gate discharged as VERIFIED capture evidence |
| Build (`docs-build`) | PASS | Re-ran live: exit 0, 32 pages built, 29/29 manifest images optimized. Only the two pre-existing baseline warnings (sitemap `site` option unset; "Entry docs → 404 was not found"), unchanged by this diff. |

## What's Good

- **Clean dedupe with no orphaning (ds-11-1).** The embed and its lead-in sentence were removed
  together — no dangling "and a further-down section…" fragment — and the reworded paragraph now
  states the identical-output thesis in prose ("the difference between the two theme kinds is the
  template code shown in the PHP/Blade tabs above, not the rendered result — so one rendered
  example is enough"). The PNG was preserved on disk and its sole remaining consumer
  (`render-pipeline.mdx`) verified live before the `consumedBy` edit landed.
- **Genuinely non-empty, source-grounded captures (ds-11-2).** All three shots show a real
  `mass-migration-test` row (`heading → title`, "Legacy heading value", move), not an empty
  placeholder. The generator proved the pre-migration `_sek_data` shape, the auto-populated
  usage-index row (M1 fix in action), and the post-apply migrated shape via three independent
  `wp eval` reads recorded verbatim in the capture-evidence log.
- **Two-part fixture isolation held under a false start.** The wrong-theme false start (sage vs.
  active starterkit) was diagnosed via `wp theme list`, reverted *before* the correct seeding
  began, and both attempts' on-disk fixtures + the seeded post + the usage-index row were torn
  down. `git status --porcelain -- site/ docker/ tests/e2e/fixtures/` re-run live: empty.
- **Reconcile-derived totals, not re-counts.** Both tasks derived their completeness figures from
  script-driven two-way reconciles (ds-9.5-review T1 discipline); the "29 records" header matches
  an independent `rg -c '^  - id:'` count.
- **Product-tier discipline clean on a premium surface.** Every new description/prose sentence
  names only what the image shows + "a premium-download feature"; no gating/build-flag/licensing
  exposition — the recurring ds-4-2/ds-6-1/ds-10-3 leak did not recur.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1 — Stale `(open)` coordination-note token inherited from Phase 10 (register hygiene).**
The `[ds-10-5]` UsageIndexer zero-rows note at `progress/session-038.md:42` was documented as
REMEDIATED by phase-10-review (`session-041.md:107,111`, "Now REMEDIATED in this review-fix
wave"), but the source token was never flipped from `(open)` to `(closed: ...)`. Per the
phase-review template's coordination-note-closure procedure, a resolved-in-phase note must have
its token flipped (option a); leaving it `(open)` means the Phase 11 sweep re-surfaces a note that
is in fact resolved. ds-11-2 then *exercised* that fix live (editor save auto-populated the
usage-index row, confirmed via `wp eval` before capture), making the resolution demonstrable.
**Disposition: RESOLVED IN-REVIEW** — this review flipped the token to
`(closed: phase-11-review)` with a rationale recording both the Phase-10 fix and the ds-11-2
live confirmation. No further action owed. Recorded as a finding so the Phase-10-origin
register-hygiene miss is visible in the audit trail (and to motivate template Recommendation 2).

### Process Observations

#### Common Friction Points

- **Wrong-theme false start (ds-11-2).** Both the generator and the documentation reflections cite
  the same friction: the task prompt cited the sage-theme Blade file
  (`site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php`) as the reusable
  template, which reads as an implicit "seed here" pointer, but `sage` is inactive on the live
  premium showcase (`starterkit` is active). The generator registered the throwaway section in
  sage first, saw it not appear in the live add-section picker, diagnosed via `wp theme list`, and
  re-seeded against starterkit. Self-corrected pre-capture with clean revert; recorded as a
  pre-approved, budget-uncounted deviation. This is a single-task friction, not a cross-task
  pattern (ds-11-1 had none), but it motivates template Recommendation 1.

#### Effective Patterns

- **Independent script-driven manifest reconcile** ran clean on the first pass for both tasks
  (ds-11-1 row-by-row two-way table; ds-11-2 site-wide 0-problems cross-check).
- **Verify-don't-re-run capture evidence** (ds-11-2): every agent-browser/wp-eval command recorded
  verbatim with observed output, letting the evaluator and this review verify by reading.
- **Source-of-truth activation check** turned a potential wrong-scenario capture into a caught
  assumption failure before any deliverable was produced.

#### Prompt Improvement Recommendations

See Section 3 Recommendation 1 (RECIPE.md / capture-brief theme-activation preflight) — the single
actionable prompt change, cited to the ds-11-2 generator and documentation reflections.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**ds-11-1** — prescribed `[enumerate-then-reconcile-for-completeness-contracts,
spec-assumption-verification, test-failures-never-out-of-scope]`:
- `enumerate-then-reconcile` (w3): APPLIED, code-confirmed. The generator ran inventory-independent
  `rg` enumeration of both shots' embeds before and after the edit and reconciled every embed to a
  `consumedBy` entry in a row-by-row table; the reconciliation landed in the durable artifact
  (`manifest.yaml`), matching the shipped diff.
- `spec-assumption-verification` (w3): APPLIED, code-confirmed. The "PNG survives because
  render-pipeline still embeds it" claim was verified against the live `render-pipeline.mdx` (line
  80 embed confirmed) before dropping the `handles-and-blade` `consumedBy` entry. Reality matched;
  no correction needed — the discipline ran and confirmed.
- `test-failures-never-out-of-scope` (w5): APPLIED. `docs-build` run to green completion before
  done; independently re-confirmed green in this review.

**ds-11-2** — prescribed nine lessons `[capture-evidence-verified-not-re-run-for-asset-gates,
live-user-reproductions-belong-to-agent-browser-not-playwright, fixture-isolation-for-round-trip-tests,
enumerate-then-reconcile-for-completeness-contracts, spec-assumption-verification,
test-failures-never-out-of-scope, config-enablement, handoff-runtime-read, agent-git-discipline]`:
- All nine APPLIED and code/evidence-confirmed. Notably: `spec-assumption-verification` +
  `config-enablement` jointly surfaced and corrected the wrong-theme false start
  (the "coordinate must resolve to the runtime handle the verification step drives" clause is
  exactly what failed on attempt 1); `fixture-isolation` covered BOTH the false-start and correct
  fixtures with a verified-empty final git status + explicit DB teardown; `handoff-runtime-read`
  grounded the M1-fix citation by reading the ds-10-review handoffs at runtime;
  `enumerate-then-reconcile` derived the 29-record total from the reconcile script (not a
  re-count). No self-report contradicted by the diff.

No lesson was prescribed-but-unmentioned, and no non-prescribed lesson was violated. The
`spec-assumption-verification` + `config-enablement` pairing was demonstrably effective — it
prevented a wrong-scenario capture from shipping.

### Suggested Actions

- **No new lessons recommended.** The wrong-theme friction is already covered by the existing
  `spec-assumption-verification` and `config-enablement` lessons (both prescribed and both fired
  correctly). The residual gap is a task-authoring/recipe gap, not a missing behavioural lesson —
  it belongs in Section 3 (template), not here.
- **No weight adjustments.** All applied lessons are at appropriate weights;
  `fixture-isolation-for-round-trip-tests` (w5), `test-failures-never-out-of-scope` (w5), and
  `handoff-runtime-read` (w5) each did load-bearing work this phase and warrant no change.
- **No deprecations or merges.**

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**ds-11-1** (task-creation-result present):
- **Prompt effectiveness**: High. The generator produced exactly what the task-creation reasoning
  intended — a single-page dedupe that keeps the identical-output point in prose, preserves the
  PNG, and reconciles the manifest — on iteration 1 with zero deviations.
- **Prompt issues**: None. The blunt "do NOT delete the PNG" instruction correctly pre-empted the
  natural misreading of "remove the image" as "delete the asset."
- **Template usage**: `generator/general.md` reshaped as a dedupe brief (modelling ds-10-2),
  `evaluator/prompt.md` Isolated Sub-Package Profile + manifest reconcile audit,
  `documentation/deviation.md`. Selection matched task shape exactly.
- **Validations accuracy**: `[docs-build]` correct and sufficient — Starlight validates internal
  links/image paths at build, catching a botched embed removal. No browser gate needed (no
  captures). Evaluator verdict (build passed) matched independent re-run.

**ds-11-2** (task-creation-result present):
- **Prompt effectiveness**: High on the hardest requirement — the prompt refused to let the agent
  invent a scenario, pointed at the exact e2e artifacts + the M1 fix, and elevated
  `config-enablement` with a "verify Preview returns rows before capturing" gate. The generator
  produced non-empty captures of all four states on iteration 1.
- **Prompt issues**: One real gap — the prompt cited the sage-theme Blade file as reusable context
  without naming the active seeding theme or requiring a theme-activation preflight, which caused
  the wrong-theme false start (see Recommendation 1). Mitigated by the generator's lesson
  discipline, but a preflight would have avoided the wasted attempt entirely.
- **Template usage**: `generator/general.md` combining ds-10-5 (capture) + ds-10-3 (seed-on-showcase)
  disciplines, `evaluator/prompt-markdown-with-browser-roadtest.md` PNG-asset "VERIFY, do-not-re-run"
  adaptation, `documentation/deviation.md`. Selection matched the seeded-capture task shape.
- **Validations accuracy**: `[docs-build, browser]` correct. The evaluator independently verified
  four-state completeness, non-empty preview (via source reads + wp-eval inspection), two-way
  reconcile, product-tier anti-grep, and two-part fixture isolation — the validations caught what
  they should and none were too loose.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ds-11-1 | `templates/base/standard-pipeline.yaml` (general.md / prompt.md / deviation.md) | 4 | None — clean iteration-1 pass, no structural deviation |
| ds-11-2 | `templates/base/standard-pipeline.yaml` (general.md / prompt-markdown-with-browser-roadtest.md / deviation.md) | 7 | One pre-approved, budget-uncounted execution deviation (wrong-theme false start, self-corrected pre-capture); no structural template deviation |

### Pattern Observations

- **Customisation candidates**: None. Two tasks, both single-task customisation shapes; the
  `general.md`-reshaped-as-content-brief pattern is now well-worn across Phase 10 and Phase 11 but
  each reshape is task-specific, not a recurring identical customisation warranting a new variant.
- **Context removal candidates**: None. Both tasks used empty `context[]` with in-prompt
  runtime-read lists (deliberate — live files better read fresh than snapshotted); nothing unused
  to remove.
- **Optional step candidates**: None. No pipeline step was skipped in either task.
- **Handoff format candidates**: None. All handoffs parsed cleanly by downstream steps; the
  capture-evidence "verify-by-reading" format worked as intended for the PNG-asset evaluator.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `docs-site/src/assets/screenshots/RECIPE.md` § "Seeding premium Section-Usage /
  Mass-Migration data for a capture" (the seeding section ds-10-review added), with an optional
  echo in `.context/praxis/templates/generator/general.md` § capture/seed-brief guidance.
- **Change**: Add a one-line preflight: "Before registering any throwaway section config on the
  live showcase, confirm the ACTIVE theme via `wp theme list` — repo theme directory names (and
  `WP_DEFAULT_THEME`) do not indicate activation state; on the premium showcase `starterkit` is
  active, `sage` is inactive despite carrying the committed Blade templates."
- **Evidence**: ds-11-2 generator + documentation reflections both report the wrong-theme false
  start (registered against inactive `sage`, section didn't appear in the live picker, re-seeded
  against `starterkit`). The task prompt's citation of the sage Blade file read as an implicit
  "seed here" pointer.
- **Rationale**: A future premium-showcase seeding task would otherwise re-derive this at the cost
  of a wasted register/revert cycle. The preflight is a single verifiable command that removes the
  ambiguity at the source.

**Recommendation 2** (priority: low)
- **Template**: `.context/praxis/templates/documentation/deviation.md` § coordination-note register
  (and correspondingly `.context/praxis/templates/review/phase-review.md` § "Open coordination-note
  sweep" option (a)).
- **Change**: When a phase review or review-fix documents a coordination note as REMEDIATED/resolved,
  the same wave MUST flip the source token to `(closed: phase-N-review)` in-place — add an explicit
  "flip-the-token" checklist item so a note recorded as resolved cannot ship with an `(open)` token.
- **Evidence**: phase-10-review (`session-041.md:107,111`) documented the M1 UsageIndexer note as
  REMEDIATED but left `session-038.md:42` reading `(open)`; the Phase 11 sweep re-surfaced it as a
  stale-open note (finding L1). This mirrors the same class of miss the phase-9-review review-fix
  had to clean up (session-024 L1, three genuinely-closed notes still carrying open tokens).
- **Rationale**: Closing the token in the same wave that resolves the note prevents resolved notes
  from being re-swept every subsequent phase and keeps exactly one live token per still-deferred
  item.

---

## Phase 11-Specific Analyses

### Appendix 1 — Redundant-Image Dedupe Correctness (ds-11-1)

Verified against the shipped diff and live files:

- **premium-cta embed + lead-in both removed, no dangling lead-in** — CONFIRMED. The diff removes
  both `![…premium, Sage/Blade showcase…](…/frontend-render-premium-cta.png)` and its preceding
  "And a further-down section rendered live on the premium, Sage/Blade showcase:" lead-in; no
  orphaned lead-in remains.
- **free-hero still embedded** — CONFIRMED. `handles-and-blade.mdx:98` still embeds
  `frontend-render-free-hero.png`.
- **Prose makes the identical-output point in words** — CONFIRMED. Reworded to "…produce
  byte-identical frontend output… The difference between the two theme kinds is the template code
  shown in the PHP/Blade tabs above, not the rendered result — so one rendered example is enough…"
- **PNG NOT deleted, still embedded by render-pipeline.mdx** — CONFIRMED. `ls -l` shows
  `frontend-render-premium-cta.png` present (1.1M, unchanged mtime); `render-pipeline.mdx:80` still
  embeds it.
- **Manifest is a clean two-way index** — CONFIRMED. `frontend-render-premium-cta.consumedBy` is
  exactly `[defining-sections/render-pipeline]` (the `handles-and-blade` entry removed);
  `frontend-render-free-hero.consumedBy` unchanged (`[core-concepts/sections-and-fields,
  core-concepts/handles-and-blade]`); site-wide `rg` enumeration of both shots shows every embed
  maps to a `consumedBy` row and vice versa. No orphaned record.

**Verdict: PASS.** No finding.

### Appendix 2 — Mass Migration Captures + Product-Tier Discipline (ds-11-2)

Verified independently (including visual inspection of all three PNGs):

- **All four UI states covered by present non-zero shots, wired two-way with prose** — CONFIRMED.
  Shot 1 (`scope-and-preview`, 34K) shows the scope/operation picker (Section/Post Type tabs,
  section-handle selector filled to `mass-migration-test`, Preview Migrations button) AND the
  populated preview diff (Post/Rule/Current Value/Shape/Actions/Status table, one real pending row).
  Shot 2 (`per-row-actions`, 39K) shows the Manually-Edit inline editor open ("Docs Manually Edited
  Value" typed, Submit/Cancel) with Accept/Delete Value/Preview visible. Shot 3
  (`apply-all-result`, 37K) shows "Apply All complete. Processed: 1, Failed: 0." All three embedded
  in `mass-migration.mdx` (lines 49/78/95), each in `consumedBy: [schema-evolution/mass-migration]`.
- **Overview shot retained** — CONFIRMED. `premium-mass-migration-admin` still embedded (line 23),
  untouched.
- **Preview demonstrably NON-EMPTY, real targets** — CONFIRMED by visual inspection: the shots
  render a real row ("SEK Docs Mass Migration Demo", `heading → title`, "Legacy heading value",
  move), not an empty placeholder — grounded in the seeded scenario + the ds-10-review M1
  UsageIndexer fix (three independent wp-eval reads in the evidence log corroborate).
- **Manifest a clean two-way index** — CONFIRMED. 29 records (`rg -c '^  - id:'` = 29), header
  total updated to 29, `docs-build` optimized 29/29 images; site-wide reconcile 0 problems.
- **Product-tier anti-grep clean** — CONFIRMED. `rg -i` for
  feature-flag/build-flag/licens/unlock/gating/entitlement/paywall over the mdx and the manifest
  diff: zero hits. Descriptions/prose name only what the image shows + "a premium-download feature".
- **Completeness total derived from reconcile sum, not re-counted in prose** — CONFIRMED
  (ds-9.5-review T1). The 29 figure is the reconcile script's `len(captures)`, matching the
  independent count.

**Verdict: PASS.** No finding.

### Appendix 3 — Fixture Isolation (ds-11-2)

Both parts of the two-part contract verified:

- **On-disk fixtures reverted** — CONFIRMED. `git status --porcelain -- site/ docker/
  tests/e2e/fixtures/` re-run live in this review: empty. Both the false-start (`sage`) and correct
  (`starterkit`) theme YAML/Blade/main.yaml edits reverted; committed e2e fixtures untouched.
- **Seeded DB state hard-deleted** — CONFIRMED via the recorded evidence (git status does not cover
  DB state, so this is checked separately): post 26 hard-deleted (`wp post delete 26 --force` →
  "Deleted post 26"), usage-index row deleted (`$wpdb->delete` → "deleted rows: 1"), both
  re-confirmed gone (`wp post exists`, follow-up `SELECT` → `array(0){}`). No leftover temp PNGs
  (`find … -iname "tmp-*"` empty). Docker premium stack brought down (`make down`, no `-v`, so the
  data volume and pre-existing seed content are untouched).

**Verdict: PASS.** No finding. (The wrong-theme false start was reverted *before* the correct
seeding began — the isolation discipline held under a mid-task correction, which is the stronger
demonstration.)

### Appendix 4 — Coordination-Note Closure (cross-cutting)

`rg -n 'COORDINATION-NOTE \(open\)'` across `progress/` surfaced three live tokens at sweep time;
dispositioned to closure as follows:

1. **`[ds-9-1 → domain-binding]` (session-023:179)** — astro.config `site` unset. **Re-carried
   explicitly (option c).** Confirmed still valid: the `docs-build` I re-ran emits the
   `@astrojs/sitemap … requires the site astro.config option. Skipping` warning, so `site` remains
   unset. Legitimately deferred — domain-binding belongs to the not-yet-run closure work (Phase 999
   `ds-review-full` + `ds-final`). No regression; re-carried unchanged.
2. **`[ds-10-5]` UsageIndexer zero-rows (session-038:42)** — the M1 note. **Resolved; token flipped
   in-review (option a).** The fix landed at ds-10-review (the `__kind`-agnostic
   `collectSectionArrays()` rewrite); phase-10-review documented it REMEDIATED but left the token
   `(open)`; ds-11-2 then exercised the fix live (editor-save auto-populated the usage-index row).
   This review flipped the token to `(closed: phase-11-review)` with a rationale recording both the
   Phase-10 fix and the ds-11-2 live confirmation. Surfaced as finding L1 for audit visibility.
3. **`[ds-10-5]` free-showcase deprecation-banner (session-038:44)** — cosmetic PHP/WP-core notice
   already cropped out of the committed `config-editor-*` images. **Re-carried explicitly (option
   c).** Phase 11 touches no config-editor page; the shipped images are clean, so nothing is owed
   for the deliverable. Deferred to Phase 999 for a final "close (no fix owed — images clean)"
   disposition. No regression.

No earlier note silently regressed. No note this phase opened remains un-dispositioned (ds-11-1
opened none; ds-11-2's single deviation was a self-corrected false start, not a deferred
cross-scope note).

**Verdict: PASS** (one register-hygiene token flip applied; finding L1).

---

## Recommendation: APPROVE

Phase 11 is a clean, well-scoped docs-only polish phase. Both tasks landed exactly what their
briefs specified, passed on iteration 1, and survive independent re-verification on every
phase-specific axis: the dedupe removed the redundant embed without orphaning the PNG or leaving a
dangling lead-in; the Mass Migration captures show all four UI states with a genuinely non-empty,
source-grounded preview and clean product-tier discipline; two-part fixture isolation held even
under a mid-task wrong-theme correction; and `docs-build` re-runs green (32 pages, 29/29 images).

The only finding is a Low register-hygiene issue — a coordination-note token that Phase 10's
review left `(open)` after documenting the note as remediated — which this review resolved in-place
by flipping the token, and which is now doubly-closed by ds-11-2's live exercise of the fix. Two
low-priority template recommendations (a theme-activation preflight in RECIPE.md; a flip-the-token
checklist item in the coordination-note register) would prevent the two minor friction points from
recurring, but neither blocks the phase.

No Critical, High, or Medium findings. No changes required before proceeding. Recommend APPROVE and
advance to Phase 999 (`ds-review-full` full-spec review + `ds-final` closure), carrying the two
explicitly re-carried coordination notes (domain-binding; free-showcase deprecation-banner) into
that final sweep.
