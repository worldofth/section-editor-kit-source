# Human Decision — Phase 4 Review

This step pauses the pipeline for human review of the Phase 4 review report. The orchestrator presents the review report's findings across three sequential decision points. Complete all three before the orchestrator proceeds.

The orchestrator runs this step in the main conversation thread (not a subagent) because it requires live dialogue with the human. The orchestrator reads the review report at `.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-4-review.md`, fills in the placeholder content below from the report's three sections and five appendices, and presents the resulting prompt to the human.

---

## Decision 1: Code Findings

The Phase 4 review report contains code findings organised by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings from Section 1, or "None"]
- **High** — [list high-severity findings from Section 1, or "None"]
- **Medium** — [list medium-severity findings from Section 1, or "None"]
- **Low** — [list low-severity findings from Section 1, or "None"]

Additionally, present the Phase 4-specific appendix outcomes:

- **Appendix A (Five-Touchpoint Completeness Audit)** — [summarise the five touchpoint rows: all PASS / mixed / which FAIL items and at what file:line]
- **Appendix B (AdminPages.php Two-Branch Parity Audit)** — [summarise the four parity items: all ✓ / mixed / which ✗ items and what they imply]
- **Appendix C (Wrapper-Component Correctness Audit)** — [summarise the six wrapper items: all ✓ / mixed / which ✗ items and the severity classification]
- **Appendix D (Playwright Multi-Layer-and-Fixture-Isolation Audit)** — [summarise per-scenario Layer 1/2/3 + cloned-fixture + dnd-kit locator rows; Y/N per item with severity; cleanup invariants]
- **Appendix E (Schema Freshness Audit)** — [generate:schema produced zero diff (Y/N); check:schema passed (Y/N); post-processor modified (Y/N + documented?); severity of any drift]

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step for code.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work
- The overall quality meets your standards
- All five Phase 4 appendices are all PASS / ✓ (especially Appendix A five-touchpoint, Appendix B two-branch parity, and Appendix E schema freshness — those are the core invariants)

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed now
- Any appendix has a FAIL / ✗ item that is in-scope to fix (e.g., a missing touchpoint, asymmetric AdminPages wiring, a Playwright spec missing a Layer 2 readback, stale committed schemas)
- Pattern inconsistencies need correction before they propagate to Phase 5 (which consumes the editor's saved YAML through `ConfigLoader`) and Phase 6 (which surfaces the migration rules through the mass-migration admin UI)

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless the user explicitly scopes which severities to address (`review-fix-all-scope` lesson, weight 5).

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked as `status: failed` in the task index. Human intervention is required before the pipeline can continue.

Use when:
- Critical findings undermine the spec's core invariants:
  - A missing five-touchpoint registration (the `'migration-path'` field type fails at runtime).
  - Asymmetric AdminPages.php wiring (migrations editable on one config path but not the other — the exact ifm-1-4 failure mode replicated on the React side).
  - Schema drift (committed schemas do not match what `generate:schema` would produce — silent until the next type change exposes it).
  - The bundle was not rebuilt before the Playwright dispatch (the test pass verdict is unreliable; weight-5 lesson).
- Data loss risks (e.g., the editor accepts a `migrations` array shape that ConfigTransformer cannot round-trip, silently dropping rules on save).

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix C1, H1, H2, all mediums; Appendix B item 3")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The Phase 4 review report may contain lesson recommendations in Section 2.

**Present lesson recommendations from the review report here:**

- [list each recommendation from Section 2, or "None — Section 2 records 'No new lessons recommended' with rationale"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

Likely candidates for Phase 4:
- New lesson on "five-touchpoint registration with wrapper-component bridge" (generalised from ifm-4-2's MigrationPathField wrapping PathPickerDropdown). Decide whether this is a new lesson or a clarification to `templates/generator/react-component.md`'s existing five-touchpoint checklist.
- Weight adjustment for `schema-generation-invariant` (cited as load-bearing across ifm-1-1, ifm-4-2, and future spec phases; promotion from 1 → 2?).
- Weight adjustment for `portal-container-radix` (touched directly by ifm-4-2's wrapper-component decision; promotion from 2 → 3 if Phase 4 evidence shows the discipline is recurringly load-bearing?).
- New lesson on "two-branch wiring parity" — abstracting the ifm-1-4 PHP fix and ifm-4-2 React fix into a generalised "additive editor-config changes must land in BOTH section AND content-type branches" rule.

### Response Format (Decision 2)

List each recommendation by its identifier or short description and your verdict:

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The Phase 4 review report may contain template catalogue recommendations in Section 3.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation from Section 3, or "None — Section 3 records 'No template catalogue changes recommended'"]

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

Likely candidates for Phase 4:
- Promoting `generator/predecessor-output.md` static-context shape from "pattern observation" to "standard recommendation" in the composition diagram (now stable across five tasks: ifm-2-1, ifm-3-1, ifm-3-2, ifm-4-1, ifm-4-2).
- The two-static-context shape (`predecessor-output.md` + `integration-sites.md`) introduced by ifm-4-2 — was it load-bearing? Worth codifying as a "complex integration task" template pattern?
- Adding a "five-touchpoint enumeration" callout to `templates/generator/react-component.md` that the create-tasks skill explicitly copies into every prompt whose task introduces a new field type (so the discipline is in the prompt body, not relying on the agent to read the template).
- Standard-pipeline template addition: a mandatory `build:free` / `build:premium` step before any `browser` validation, codifying `bundle-rebuild-precondition-for-typescript-regressions` at the pipeline level.

### Response Format (Decision 3)

List each recommendation by its identifier or short description and your verdict:

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If there are no template catalogue recommendations, respond: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates

All three decisions feed into a single review-fix step. The combined human-decision handoff is written to `handoffs/human-decision-result.md` and consumed by `review-fix.md`.

If Decision 1 is `APPROVE` AND Decisions 2 and 3 have no Approve/Modify entries, the review-fix step is skipped and the documentation step runs immediately to close the review.
