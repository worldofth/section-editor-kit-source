# Human Decision — wpi-3-review (Phase 3)

This step pauses the pipeline for the human to weigh in on the Phase 3 review. The orchestrator presents the review report findings across three sequential decision points; complete all three before the orchestrator proceeds.

This is a **phase review**, not a closure / full-spec review — the Closure-Phase Sidebar (live-regression closure verification) from the base template is OMITTED. The sidebar gates on `advisory_template: review/full-spec-review.md`; `wpi-3-review` uses `review/phase-review.md`, so the sidebar does not apply. The phase review's live-browser verification happens in Appendix B of the review report itself, not as a closure-time decision.

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step for code.

Use when:
- No critical or high-severity findings exist.
- All findings are minor and can be addressed in future work (e.g., `wpi-review-full` at spec closure).
- The overall quality meets your standards.

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed now (e.g., a sweep miss, kitchen-sink debug-display rewrite, missing assumption A7 update).
- Pattern inconsistencies need correction before they propagate to Phase 4 (Yoast) or Phase 6 (premium shortcode field), both of which consume the `wpce_text_value` filter the helper exposes.
- The review identified issues that would compound in later phases.

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless the user explicitly scopes which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked as `status: failed` in the task index. Human intervention is required before the pipeline can continue.

Use when:
- Helper signature differs at HEAD between `helpers.php` and the Blade call sites (the entire render path is broken).
- A confounder was rewritten and ships broken URLs or broken images on the docker sites.
- A cross-plugin import inversion (`use WCEPro\` in a Sage Blade or in `helpers.php`).
- A trust-model violation (e.g., the kses gate was removed without rationale).

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale.
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, H2, and all mediums").
- `BLOCK` — with a brief explanation of what must be resolved.

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges.

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written.
- **Modify** — apply with modifications (specify what to change).
- **Skip** — do not apply this change.

### Response Format (Decision 2)

List each recommendation by its identifier or short description and your verdict:

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

Phase 3 candidate lesson observations the reviewer may surface:

- The **predecessor-runtime-read protocol with per-emission-site impact** — Phase 3 demonstrates that a cross-task contract handshake (helper signature in `wpi-3-1` → 15 call sites in `wpi-3-2`) creates a single point of failure that the runtime-read discipline catches. If the reviewer recommends a new lesson, assess whether the pattern is general enough to be a standalone lesson or whether it's already covered by `handoff-runtime-read` (weight 5).

- The **mechanical-sweep with stored-shape-confirmation refinement** — the children-typed sites in `content-22.blade.php` lines 22-23 required reading the YAML's children-wrapper definition to classify the inner field shape, per the existing `sweep-table-in-handoff` lesson's refinement. If the reviewer surfaces this as evidence of the refinement being load-bearing, the lesson's weight may warrant a bump from 3 to 4.

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations: new patterns to add, modifications to existing patterns, or deprecations.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written.
- **Modify** — apply with modifications (specify what to change).
- **Skip** — do not apply this change.

### Response Format (Decision 3)

List each recommendation by its identifier or short description and your verdict:

```
T1: Approve
T2: Modify — scope it to X only
T3: Skip
```

If there are no template catalogue recommendations, respond: `No template recommendations — proceeding.`

Phase 3 candidate template observations the reviewer may surface:

- The **mechanical-sweep-with-browser-validation composition** — `wpi-3-2`'s prompt combined `mechanical-sweep.md` (the sweep discipline) with `general.md` (the browser-test surface). If the reviewer recommends codifying this as a catalogue variant, assess whether the pattern will recur (Phase 4's Yoast integration also has a similar sweep + browser-test shape) or whether one-off composition is fine.

- The **per-task-folder static-context briefing pattern** — `wpi-3-1` placed `predecessor-output.md` to explicitly tell the generator "no predecessor surface is consumed"; `wpi-3-2` placed `predecessor-output.md` (with runtime-verification protocol) + `sweep-targets.md` (the frozen inventory). Both shapes were load-bearing per Phase 2's review observation; Phase 3's confirmation may warrant promoting the pattern to a default for tasks with non-trivial predecessor handoffs or sweep deliverables.

---

## After All Three Decisions

Once the human has responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation.
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits.
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates.

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.

If Decision 1 is APPROVE AND Decisions 2 and 3 have no recommendations, the review-fix step is SKIPPED — the documentation step writes the close-out session and the orchestrator commits the review artefacts as the final Phase 3 deliverable.
