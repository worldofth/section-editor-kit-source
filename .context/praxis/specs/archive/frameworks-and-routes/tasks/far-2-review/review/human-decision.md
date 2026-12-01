# Human Decision Prompt — Phase 2 Review

Adapted from `.claude/templates/review/human-decision.md`. This step pauses the pipeline for human review. The orchestrator presents the Phase 2 review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

---

## Decision 1: Code Findings

The review report at `.claude/specs/frameworks-and-routes/reviews/phase-2-review.md` contains code findings organised by severity. Review them below, then respond with one of the three options.

**Present findings from Section 1 of the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step for code.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work
- The overall quality meets your standards

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed now
- Pattern inconsistencies need correction before they propagate (particularly relevant here — Phase 2 output feeds Phase 3 routes.md authoring and Phase 8 end-to-end validation)
- The review identified issues that would compound in later phases (a missed path rewrite in Phase 2 surfaces as a runtime failure in Phase 8)

Note: "Fix all" means every severity level — high, medium, AND low. Do not skip low-severity findings unless the user explicitly scopes which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task (likely far-2-1) is marked as `status: failed` in the task index. Human intervention is required before the pipeline can continue.

Use when:
- Missing routes (fewer than 13 destination directories, fewer than 18 total files)
- A rewrite family was systematically missed across multiple routes
- `.claude/skills/` source files were modified (additive-migration rule violated)

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, H2, and all mediums")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report's Section 2 may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges.

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

Specific lesson candidates from Phase 1 review that Phase 2 may reinforce:
- **manifest-scope-as-authoritative** (Phase 1 candidate) — if Phase 2 again trusted per-file enumeration over aggregate counts, the pattern is now validated across two tasks.
- **preserve-byte-identical-or-document-change** (Phase 1 candidate) — if Phase 2's generator again flagged every non-mechanical change rather than silently rewriting, the lesson is ready for promotion.

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 2)

List each recommendation by its identifier or short description:

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review report's Section 3 may contain template catalogue recommendations: new patterns to add, modifications to existing patterns, or deprecations.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

Specific template candidates from Phase 1 review that Phase 2 may reinforce:
- **`evaluator/migration.md`** (Phase 1 Recommendation 1) — Phase 2 uses the same heavy adaptation of `evaluator/prompt.md`. Second confirmation tips the balance toward promoting it to a catalogue variant.
- **Sweep-table handoff variant** (Phase 1 Recommendation 2) — Phase 2's sweep table is a second confirmation of the five-column shape.
- **`file-manifest.md` + `gotchas.md` convention in task-folder schema** (Phase 1 Recommendation 3) — Phase 2 used the same pattern (renamed `route-manifest.md` here; same shape).
- **`--pcre2` in evaluator sample commands** (Phase 1 Recommendation 4) — already baked into Phase 2's evaluator; verify it worked in practice.
- **Read-before-Edit after cp note in `generator/general.md`** (Phase 1 Recommendation 5) — check whether Phase 2's generator hit the same friction and whether the note would have helped.

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 3)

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

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.

For APPROVE decisions with no lesson or template changes, the review-fix step is skipped and the documentation step records the clean pass.
