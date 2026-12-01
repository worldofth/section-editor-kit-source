# Code Review: docs-site - Phase 8: Content — Schema Evolution + Reference

## Summary

Phase 8 has one implementation task (ds-8-1) plus this review. ds-8-1 authored ten MDX
content pages in place over ds-2-1's stubs — four under `schema-evolution/`
(`changing-config-safely`, `migration-rules`, `reconciliation-in-depth`, `mass-migration`
[Premium]) and six under `reference/` (`configuration`, `field-types-catalogue`,
`json-schema`, `sek-yml`, `cli`, `rest-endpoints`) — documenting the schema-evolution model
and the consolidated reference against the live React-app / plugin / schema source. The
load-bearing deliverable is `reference/field-types-catalogue.mdx`, which imports and renders
all 43 generated fragments under `docs-site/src/lib/field-reference/_generated/*.mdx`, meeting
the spec acceptance criterion "every field type has a reference page whose options table is
generated from source and included under hand-authored prose" at catalogue scale. ds-8-1 also
advanced AVL row A2 (docs build consumes committed artifacts; freshness owned upstream) from
Pending to Confirmed.

The work is clean. The single mechanical gate (`docs-build`) is green; every independent
verification the phase's review is scoped to run — inventory-independent catalogue completeness,
the prose-only/no-embedded-screenshot sweep, the premium tier-label discipline sweep, the
schema-keyword check, the A2 anchoring audit, and scope containment — passes. No Critical, High,
or Medium findings surfaced. One Low finding concerns register hygiene (an incoming coordination
note ds-8-1's documentation step left un-dispositioned), dispositioned to closure in this review.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| docs-site/src/content/docs/schema-evolution/changing-config-safely.mdx | +97 | PASS |
| docs-site/src/content/docs/schema-evolution/migration-rules.mdx | +115 | PASS |
| docs-site/src/content/docs/schema-evolution/reconciliation-in-depth.mdx | +131 | PASS |
| docs-site/src/content/docs/schema-evolution/mass-migration.mdx | +88 | PASS |
| docs-site/src/content/docs/reference/configuration.mdx | +104 | PASS |
| docs-site/src/content/docs/reference/field-types-catalogue.mdx | +179 | PASS |
| docs-site/src/content/docs/reference/json-schema.mdx | +62 | PASS |
| docs-site/src/content/docs/reference/sek-yml.mdx | +47 | PASS |
| docs-site/src/content/docs/reference/cli.mdx | +103 | PASS |
| docs-site/src/content/docs/reference/rest-endpoints.mdx | +71 | PASS |
| .context/praxis/specs/docs-site/spec.md | +1/-1 (A2 row) | PASS |
| (progress/index.yaml, session-021.md, tasks/index.yaml, ds-8-1 handoffs) | tracking | PASS |

Scope-containment confirmed via `git diff --name-status 01403fe0..HEAD`: only the ten target
pages, `spec.md` (A2 row only), and this phase's tracking/handoff files changed. No diff on
`astro.config.mjs`, `_generated/`, `reference/field-types/select.mdx`, `premium-badge-demo.mdx`,
other parts' pages, or any `src/` React-app source.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| docs-build | PASS | `cd docs-site && npm run build` → exit 0 (re-run by reviewer). 35 pages built, all ten new pages present, catalogue's 43 fragment renders emitted (`emitted 43 field-type fragment(s) from the committed schema`). Two pre-existing warnings (`docs → 404`, sitemap `site` option) predate this phase and reference no file it touched. |
| Catalogue completeness | PASS | `ls _generated/*.mdx` = 43; catalogue `_generated/<type>.mdx` imports = 43; symmetric difference empty; imported-not-rendered set (`comm -23`) empty — every fragment imported AND rendered via `<XOptions />`. Re-run independently by reviewer. This is the acceptance-criterion gate. |
| Prose-only / no embedded screenshots | PASS | `rg -n '!\[\|astro:assets\|\.png' schema-evolution/ reference/` → exit 1 (no matches). Fragment imports / `<Premium />` are the expected mechanism, correctly not flagged. |
| Type-check / Lint / Tests / Build (root) | N/A | No `.ts/.tsx/.php/.mjs` source touched this phase. |
| docs-test | N/A | No generator unit surface added; ds-8-1 CONSUMES the ds-3-1 generator's output rather than modifying the generator. |

## What's Good

- **Inventory-independent completeness discipline held.** The catalogue does not trust a stated
  count: 43 fragments enumerated, imported, and rendered with zero symmetric difference,
  independently re-verified by the generator (post-build `<h3 id>` extraction), the evaluator, and
  this review. No hand-copied option table; the closing note explicitly routes any stale-table fix
  to the schema/generator, never a `_generated/` hand-edit (`schema-generation-invariant` applied).
- **Source-grounded accuracy over staged-context memory.** `spec-assumption-verification` caught a
  live discrepancy the staged context got wrong (`render-content` is `POST` / `\WP_REST_Server::CREATABLE`,
  not the staged `GET`), and re-verified the two facts flagged as drift-prone (`oneOf` union keyword
  live at `section.schema.json:585`; the 43-count) rather than carrying them forward.
- **Premium tier-label discipline clean on the densest premium surface this phase.** `mass-migration.mdx`
  and `rest-endpoints.mdx`'s ~14 premium rows badge product tier only via `Premium.astro` /
  `PremiumAside.astro`. The `manage_options`-vs-`edit_posts` contrast is accurate WordPress-capability
  fact, not licensing prose. No build-flag / feature-flag / `global.yaml`-gating / cross-plugin-wiring /
  licensing exposition anywhere (swept clean).
- **A2 closed on correctly-anchored evidence.** The A2 row cites the two committed artifacts
  (`section.schema.json`, `tokens.generated.css`) being READ without invoking `generate:schema` /
  `generate:tokens` — not the in-build-regenerated `_generated/*.mdx` fragments, and not
  `check:field-reference` as the freshness owner. The prior-phase-review refinement to the AVL
  guidance was honoured.
- **Complement-not-duplicate cross-linking.** `configuration`/`sek-yml`/`cli`/`reconciliation-in-depth`
  consolidate and cross-link their dev-track / concept counterparts rather than re-teaching; all
  internal links are absolute trailing-slash slugs and resolve (docs-build green).

---

## Section 1: Code Findings

Issues found in the code changes, categorized by severity and numbered sequentially. All
severities are equally actionable.

### Critical (C)

None.

### High (H)

None. The two dimensions that would carry High severity this phase — a dropped catalogue
fragment (acceptance-criterion breach) and a premium tier-label leak (gating/flags/cross-plugin/
licensing exposition) — both verified clean.

### Medium (M)

None. All ten pages match their live source on the claims spot-checked (see Appendix A);
`json-schema.mdx` states the union as `oneOf` (not the stale-research `anyOf`); no invented CLI
commands/flags; no mis-tiered REST endpoint; the A2 close is anchored on the correct artifacts;
no stale "32" field-type count appears.

### Low (L)

**L1 — Incoming coordination note `[ds-6-1 → ds-8-1]` left un-dispositioned by ds-8-1's
documentation step.** `progress/session-017.md:88` carries an open note directed at ds-8-1 with
two obligations: (a) deliver the exhaustive field-type reference for every field type, and (b) the
`reference/field-types/select.mdx` disposition (promote/relocate/delete) is "owed at ds-8-1." ds-8-1's
documentation step recorded two NEW open notes (screenshot wiring; unlinked pages) but did not close
or re-carry this incoming note, so the register carried it past the phase un-dispositioned — the exact
gap the coordination-note register exists to prevent. The substance is fine (see disposition below), so
this is register hygiene, not a deliverable defect. Fix is a token flip in the source session file, not a
content change. Dispositioned to closure in this review (see "Open coordination-note disposition" and
Appendix A). Note the ds-6-1 note's parenthetical "NOT a single consolidated 'catalogue' page"
instruction was superseded — the spec's own Phase 8 scope (spec.md:150, 129) names the deliverable "the
generated catalogue," and the ds-8-1 task-author decision (manifest customisations) sanctions the catalogue
shape as the acceptance-criterion mechanism — so (a) is satisfied and the "NOT a catalogue" clause was an
over-strict earlier interpretation, not a live requirement ds-8-1 violated.

**L2 — `json-schema.mdx` cites a bare `43` without the "at the time of writing" qualifier.** Lines
39 ("`oneOf` of 43 variants") and 50 ("43 generated fragments") use a bare count where the
catalogue page correctly writes "43 field types at the time of writing." The number is accurate
(the live count, not the stale README "32") and both mentions cross-link the catalogue, so this is
cosmetic consistency only — not the stale-count Medium the phase focus guards against. Optional: mirror
the catalogue's qualifying phrase.

### Process Observations

#### Common Friction Points

Phase 8 is a single-task phase, so "common across tasks" reduces to the two per-agent reflections;
neither recurred across multiple tasks this phase:
- **Write/Edit's Read-first precondition fires per-file even after a batched Bash `cat`** (generator
  reflection). Having viewed all ten stubs via one `cat`, the generator still had to Read each file
  before its first Write — one extra tool round, no wasted iteration.
- **`ls` alias injects ANSI color codes into basename-diff pipelines** (evaluator reflection). The
  first catalogue-import cross-check showed every line as changed due to embedded escape codes; rerun
  with `command ls` produced a clean diff.

#### Effective Patterns

- Large parallel Read/Bash batches for source grounding (`sectionsDataLayer.ts`, the four
  `migrations/*` files, `types/index.ts`, `section.schema.json`, both `RestController.php`) resolved
  cleanly in single multi-call rounds.
- The docs-build succeeded on the first attempt after all ten pages were authored — zero MDX-compile,
  broken-import, or frontmatter-validation failures across 43 catalogue imports plus nine cross-linking
  pages.
- The post-build `<h3 id>` extraction + `ls`-diff reconciliation for catalogue completeness ran as a
  single clean bash pipeline (the correct inventory-independent shape).

#### Prompt Improvement Recommendations

- The content-authoring generator brief could pre-state that Write/Edit's Read-first precondition
  applies per-file even when the file's content was already viewed via Bash `cat` — saves one
  clarifying round on catalogue-style tasks with many pre-viewed target files (generator reflection).
  See Section 3, Recommendation 1.
- The evaluator/review search-tool-discipline note (currently `grep`→`rg` only) could extend to
  coreutils color aliasing: recommend `command ls` (or `\ls`) in any basename-diffing step
  (evaluator reflection). See Section 3, Recommendation 2.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

ds-8-review carries no prescribed lessons of its own. ds-8-1's three prescribed lessons plus the
one applied-as-hard-rule invariant were verified against the git diff and the built content:

- **`spec-assumption-verification` (weight 3) — CONFIRMED.** Prescribed on ds-8-1; progress
  session-021 and the generator handoff report grounding every technical claim against live source.
  Code evidence confirms: `rest-endpoints.mdx:20` documents `POST /render-content/{postId}` (the
  live method, correcting the staged `GET`); `json-schema.mdx:36-46` states `oneOf` (live at
  `section.schema.json:585`, not the stale-research `anyOf`); the 43-count is the live enumeration.
  Effective — the lesson caught a real staged-context error rather than merely being cited.
- **`enumerate-then-reconcile-for-completeness-contracts` (weight 3) — CONFIRMED.** The catalogue's
  "every field type" claim is backed by an inventory-independent enumeration (`ls _generated/` = 43)
  reconciled row-by-row to imports+renders (zero symmetric difference), independently re-run by this
  review. This is the consumption-side application of a lesson previously exercised generation-side
  (ds-3-1) — a clean second context for the same pattern.
- **`test-failures-never-out-of-scope` (weight 5) — CONFIRMED.** docs-build exit 0 (re-run by
  reviewer); the two pre-existing warnings were checked to predate this phase rather than being
  silently passed through as "baseline." No red gate.
- **`schema-generation-invariant` (weight 3, applied hard rule, not in the index array) — CONFIRMED.**
  The catalogue imports fragments and never hand-copies a table or edits `_generated/`
  (`git diff --name-status` shows no `_generated/` change; catalogue closing note at lines 172-173
  routes any stale-table fix to the schema/generator). Correctly NOT added to ds-8-1's index array
  because ds-8-1 consumes rather than generates fragments.

No discrepancies: no lesson was claimed-but-contradicted, no non-prescribed lesson was violated, and
each prescribed lesson is mentioned in the progress session.

### Suggested Actions

- **No new lessons recommended.** The phase surfaced no un-captured pattern. The catalogue-completeness
  discipline, source-grounding discipline, and premium tier-label discipline are all already codified
  (`enumerate-then-reconcile-for-completeness-contracts`, `spec-assumption-verification`, and the
  established Premium-badge convention).
- **No weight adjustments.** All three prescribed lessons applied successfully once each this
  single-task phase — insufficient recurrence this phase alone to justify a bump, and each is already
  at an appropriate established/fundamental weight.
- **No summary rewrites, deprecations, or merges.** The prescribed summaries guided implementation
  accurately (the generator's application narrative maps cleanly onto each summary).

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**ds-8-1** (the only implementation task; `task-creation-result.md` reviewed):

- **Prompt effectiveness.** The generator produced exactly what the task-creation reasoning intended:
  ten pages authored in place at the exact stub slugs with two-key frontmatter preserved, the catalogue
  as the load-bearing completeness page using ds-3-2's include recipe, prose-only, premium-badged, and
  A2 closed on real evidence. No misinterpretation.
- **Prompt issues.** No generator struggle was traceable to prompt ambiguity. The two friction points
  (Write Read-first precondition; `ls` color alias) are tooling artifacts, not prompt defects.
- **Template catalogue usage.** `generator/general.md` adapted as a content-authoring brief (same base
  as ds-5-1/6-1/7-1), `evaluator/prompt.md` stripped to one mechanical gate + catalogue-completeness +
  domain-tuned qualitative review, `documentation/deviation.md` for the AVL touchpoint. All three fit
  the task shape; the AVL-A2 guidance refinement (carried from a prior phase-review M1 finding) landed
  correctly — the A2 close is anchored on the two committed artifacts, not the regenerated fragments.
- **Validations accuracy.** `validations: [docs-build]` is correct and complete: the evaluator's
  catalogue-completeness and prose-only sweeps caught what they should (both re-run clean here), and
  the type-check/lint/test/docs-test N/A markings carry a one-line rationale each rather than being
  silently dropped.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ds-8-1 | templates/base/standard-pipeline.yaml | 13 (content-brief adaptation of general.md; scope + out-of-scope pins; catalogue as load-bearing completeness page; prose-only; evaluator stripped to docs-build + completeness + qualitative; documentation/deviation.md for A2; static-context source-anchor file) | None structural — generator/evaluator/documentation handoffs all matched expected format; all prescribed checks ran |
| ds-8-review | templates/base/review-pipeline.yaml (review → human-decision → review-fix → documentation) | phase-review.md adapted with Phase-8 focus + Appendix A; human-decision/review-fix/documentation tuned to Phase 8 | (this review) |

### Pattern Observations

Phase 8 is a single implementation task, so the 2+-task recurrence thresholds for
customisation/context-removal/optional-step/handoff-format candidates cannot trigger within the
phase. Cross-phase, ds-8-1 is the fourth clean application of the `generator/general.md`-as-content-brief
adaptation (ds-5-1, ds-6-1, ds-7-1, ds-8-1) — a stable, repeatedly-fitting pattern rather than a
customisation candidate. No context file staged for ds-8-1 went unused (the source-anchor file was
consumed for grounding). No pipeline step was skipped. No handoff format caused downstream problems.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `templates/generator/general.md` § the build/authoring-discipline guidance (the section
  instructing build-before-done for content tasks)
- **Change**: Add a one-line note that Write/Edit's Read-first precondition applies per-file even when
  the target file's content was already viewed via a batched Bash `cat`/Read of many files.
- **Evidence**: ds-8-1's generator reflection reported re-Reading all ten stubs in one batched round
  before the first Write despite having `cat`-viewed them; one extra tool round.
- **Rationale**: Catalogue-style tasks that pre-view many target files hit this every time; pre-stating
  it removes a predictable clarifying round.

**Recommendation 2** (priority: low)
- **Template**: `templates/review/phase-review.md` § `### Search-Tool Discipline` (and the parallel note
  in `templates/evaluator/prompt.md` if present)
- **Change**: Extend the existing `grep`→`rg` aliasing note to coreutils color aliasing — recommend
  `command ls` (or `\ls`) in any basename-diffing pipeline, since an aliased `ls --color` injects ANSI
  escapes that make a byte-identical `diff` show every line as changed.
- **Evidence**: ds-8-1's evaluator reflection lost its first catalogue-import cross-check to this exact
  alias artifact and had to rerun with `command ls`. The same alias class already burned prior sessions
  via `grep` (per the project's CLAUDE.md note).
- **Rationale**: The catalogue-completeness check is the load-bearing gate for this and any future
  fragment-consumer phase; a defensive `command ls` note prevents a wasted verification round.

---

## Phase 8-Specific Analyses

### Appendix A — Reference-Completeness & Schema-Evolution Accuracy Verification

| Contract | Present? | Evidence — file / citation | Verdict |
|----------|----------|----------------------------|---------|
| Catalogue completeness (enumerate + reconcile) | Yes | `ls _generated/*.mdx` = 43; catalogue `_generated/<type>.mdx` imports = 43; `diff` of sorted sets empty (zero symmetric difference); `comm -23` imported-vs-rendered empty → all 43 rendered via `<XOptions />`. Re-run independently by reviewer. | PASS |
| `changing-config-safely.mdx` grounded | Yes | vs `reconcileFields`/`reconcileSections` (`src/lib/sectionsDataLayer.ts`): handle-based match, reorder/label-rename safe, handle-change/removal → `lostValues`, `templatePath` re-point, the `type`-change scalar-fallback nuance (`currentValue ?? ''`), and the resolved-empty-section-list-preserved branch — all match. | PASS |
| `migration-rules.mdx` grounded | Yes | vs `migrations/{path,pathOptions,runner}.ts` + `migrateSections.ts`: dotted-path scheme (integer array segments), post-reconciliation per-instance run order, recursive tree descent (not a flat list). Confirmed by evaluator against `src/main.tsx` ordering; consistent with the diff. | PASS |
| `reconciliation-in-depth.mdx` grounded | Yes | vs `sectionsDataLayer.ts` + reconciliation-flow diagram: two entry points, discriminator descent, `sections`-preserves-orphan-stub vs `children`-drops-orphan asymmetry, `flattenSectionToLostValues`. Goes deeper than and cross-links `core-concepts/reconciliation.mdx` (no wholesale duplication). | PASS |
| `mass-migration.mdx` grounded + Premium | Yes | vs `src/admin/mass-migration/*` + premium `RestController.php`: preview (`GET /migrations/preview`) → per-row actions (all → `POST /migrations/apply`) → Apply All (`POST /migrations/apply-all`); `manage_options` gate. Tier-badged via `<Premium />`/`<PremiumAside>` only. | PASS |
| `configuration.mdx` grounded | Yes | vs `src/types/index.ts`: `SectionConfig`, `BaseFieldConfig`, `PageTypeConfig`, `PostTypeConfig`, `FieldTypeConfig`, `MigrationRule` shapes match; cross-links `defining-sections/config-and-yaml.mdx` rather than re-teaching. | PASS |
| `json-schema.mdx` — union keyword | Yes | Stated as `oneOf` (lines 36-46), matching live `section.schema.json:585` for `SectionConfigField`; the file's unrelated `anyOf` occurrences correctly not conflated. Generation chain + `check:schema` freshness stated correctly. | PASS |
| `sek-yml.mdx` grounded | Yes | vs three live `.sek.yml` (`starterkit-classic`, `starterkit`, `sage`): keys `postTypes`/`sections`, values match; `resolveConfig()` throw-if-missing documented as "None" (accurate to `cli/lib/config.js`) rather than an invented default. | PASS |
| `cli.mdx` grounded | Yes | vs `cli/commands/*.js` + `cli/bin.js`: exactly `add-section`, `add-type`, `edit-type`; no invented flags. | PASS |
| `rest-endpoints.mdx` grounded + tiering | Yes | vs both `RestController.php`: free rows (clipboard, `render-content` POST, `shortcodes/registered`) unbadged; ~14 premium rows badged `<Premium />`; `render-content` GET→POST correction verified; research §2 free-route corrections hold. No mis-tiered endpoint. | PASS |
| Premium tier-label (no gating/flags/cross-plugin/licensing) | Yes | `rg` for `game-chang\|cutting-edge\|...` = 0; `^#+.*<Premium` (badge-in-heading) = 0; gating/flag/license sweep hit only (i) `changing-config-safely.mdx:86` "an unwired `global.yaml`" — a config-resolution-failure EXAMPLE, not tier-gating exposition; (ii) `reference/field-types/select.mdx:90-91` — the OUT-OF-SCOPE unlinked page, unedited by ds-8-1. No leak. | PASS |
| Schema keyword is `oneOf` not `anyOf` | Yes | As above — `json-schema.mdx` states `oneOf`. | PASS |
| AVL A2 disposition | Yes | `spec.md` A2 row: Pending → Confirmed, Phase 8 (ds-8-1). Evidence anchored on committed `section.schema.json` + `tokens.generated.css` READ without `generate:schema`/`generate:tokens`; does NOT rest on the in-build-regenerated `_generated/*.mdx` fragments and does NOT name `check:field-reference` as the freshness owner. `git diff -- spec.md` shows exactly the A2 row changed. Correctly-anchored real close. | PASS |
| Scope containment | Yes | `git diff --name-status 01403fe0..HEAD`: only the ten pages, `spec.md` (A2 row), and tracking/handoff files. No change to `astro.config.mjs`, `_generated/`, `reference/field-types/select.mdx`, `premium-badge-demo.mdx`, other parts' pages, or any `src/`. | PASS |
| MDX-comment hazard | Yes | `rg '\{/\*'` across both directories → exit 1 (no live `{/* */}` outside code fences). | PASS |

**Open coordination-note disposition** (base-template step 9):

- `[ds-6-1 → ds-8-1]` (session-017.md:88) — **(a) Resolved-in-phase.** The exhaustive field-type
  reference was delivered as the catalogue (43/43 imported+rendered); the note's "NOT a catalogue"
  parenthetical was superseded by the spec's own "generated catalogue" framing (spec.md:129, 150) and
  the ds-8-1 task-author decision. The note's select.mdx "owed at ds-8-1" clause was superseded by
  ds-8-1's explicit out-of-scope-leave-untouched instruction and correctly re-carried to ds-9-1. The
  note was not flipped closed by ds-8-1's documentation step (raised as **L1**); recommend the
  review-fix/documentation step flip its token to `(closed: phase-8-review)` in session-017.md.
- `[ds-8-1 → ds-9-1] Screenshot wiring deferred` (session-021.md:79) — **(c) Re-carry explicitly.**
  Correct: Schema-Evolution + Reference pages are prose-only per the established convention; shot wiring
  is ds-9-1's top-up. Remains open, owned by ds-9-1.
- `[ds-8-1 → ds-9-1] Unlinked pages` (session-021.md:80) — **(c) Re-carry explicitly.** Correct: ds-8-1
  did not author/wire/edit `reference/field-types/select.mdx` or `premium-badge-demo.mdx` (confirmed by
  `git diff --name-status`); their promote/relocate/delete disposition remains ds-9-1's. Remains open,
  owned by ds-9-1.
- `[ds-4-2]` deferred-shots / usage-index-data-gap / PHP-deprecation-banner (session-013.md:56,62,68) and
  `[ds-7-1 → ds-9-1]` editor-track wiring + `editor-inactive-fields-panel` (session-019.md:60) —
  **(c) Re-carry explicitly.** Pre-existing, owned by ds-9-1, unrelated to Phase 8 content; ds-8-1
  correctly did not treat them as Phase-8 gaps. Remain open, owned by ds-9-1.

---

## Recommendation: APPROVE

Phase 8's deliverable is accurate, complete, tier-clean, and scope-contained. The single
mechanical gate (docs-build) is green (re-run), and every phase-specific verification passes on
independent re-run: the field-types catalogue imports AND renders all 43 generated fragments with
zero symmetric difference (the acceptance-criterion gate), the pages match their live source on
every claim spot-checked, `json-schema.mdx` states the correct `oneOf` union keyword, the premium
tier-label discipline holds with no gating/flag/cross-plugin/licensing leak on the densest premium
surface in the docs, the A2 close is anchored on the two committed read-not-regenerated artifacts,
and no out-of-scope file was touched. All three prescribed lessons plus the applied
`schema-generation-invariant` hard rule are confirmed in the code evidence.

The only finding is a Low register-hygiene item (L1): ds-8-1's documentation step left the incoming
`[ds-6-1 → ds-8-1]` coordination note un-dispositioned. Its substance was fully satisfied (catalogue
delivered; select.mdx correctly re-carried to ds-9-1), so this is a token flip, not a content change,
and is dispositioned to closure in this review. L2 (a bare "43" without the "at the time of writing"
qualifier on `json-schema.mdx`) is cosmetic. Neither blocks approval; both can be addressed by a
lightweight review-fix or folded into the ds-9-1 consistency sweep, at the human's discretion.
