# ftc-6-review — Human Decision Prompt

Phase 6 of the `field-type-coverage-audit` spec ("Close Global-Section YAML Gap") is complete and the review report is at `.context/praxis/specs/field-type-coverage-audit/reviews/phase-6-review.md`. The orchestrator now pauses the pipeline for three sequential decision points. Complete all three before the pipeline proceeds.

---

## Decision 1: Code Findings

The review report contains code findings organised by severity. The phase's substantive deliverable is a single new YAML file at `site/web/app/plugins/wp-component-editor-pro/configs/field-types/global-section.yaml`. Phase 6-specific concerns documented in Appendix A: schema-validation closure, directory-placement (highest-severity dimension — a free-side leak replicates exactly the bug the spec exists to close), FieldTypeConfig schema conformance, common-fields-block parity with shortcode.yaml, canonical-category compliance, AC #7 closure, coverage-table forward-reference verification.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings from Section 1, or "None"]
- **High** — [list high-severity findings from Section 1, or "None"]
- **Medium** — [list medium-severity findings from Section 1, or "None"]
- **Low** — [list low-severity findings from Section 1, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step for code.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed later (e.g., in Phase 10's audit closure)
- The overall quality meets your standards

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation.

Use when:
- High-severity findings exist that should be addressed now
- Pattern inconsistencies need correction before they propagate to Phase 8's kitchen-sink work (the global-section field will be exercised by ftc-8-2)
- The review identified issues that would compound in later phases

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless you explicitly scope which severities to address.

**BLOCK** — Critical issues must be resolved immediately. `ftc-6-1` is marked as `status: failed` in the task index. Human intervention is required before the pipeline can continue.

Use when:
- A free-directory leak (Audit A.2 failure) was reported — the global-section YAML was mistakenly placed in the free plugin's directory, replicating exactly the bug the spec exists to close.
- AC #7 is UNMET on both halves (file missing or picker not surfacing) — the deliverable did not land.
- Schema-validation gate failed and the issue is more than a one-line fix.

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix all mediums and lows")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges. ftc-6-1's `lessons` array prescribed `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4). The review's Section 2 audits whether this lesson was correctly applied (no Playwright spec authored; agent-browser used for the premium-picker verification).

**Present lesson recommendations from the review report here:**

- [list each recommendation from Section 2's Suggested Actions, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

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

The review report may contain template catalogue recommendations. Phase 6's expected Section 3 candidate is the `add-field-type-yaml.md` drift — the variant is described in the composition diagram (lines 142–156) but does not exist as a file on disk; ftc-6-1's task author inlined the variant's content into general.md as a workaround. Resolution paths: (a) author the missing variant, (b) remove the variant's description from the composition diagram.

**Present template catalogue recommendations from the review report here:**

- [list each recommendation from Section 3's Specific Recommendations, or "None"]

For each recommendation, respond with one of:
- **Approve** — apply this change to the catalogue as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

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

Once you respond to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation. The review-fix subagent reads this human-decision handoff and honours the scope (which findings to fix, which to skip). It does NOT re-ask which findings to address.
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits.
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates (e.g., authoring the `add-field-type-yaml.md` variant or removing its composition-diagram description).
- **Decision 1 APPROVE + Decision 2/3 all-skipped** → review-fix is skipped entirely; documentation step runs to close out Phase 6 and update `tasks/index.yaml`.

All three decisions feed into a single review-fix dispatch. "Fix all" in any decision means every item in that category, regardless of severity or scope.

---

## Closure-Phase Sidebar

This sidebar does NOT apply to ftc-6-review. This is a per-phase review, not a closure-phase / full-spec review. Phase 6's deliverable is a single new YAML file with no live-site reproduction component; the agent-browser verification ran during ftc-6-1's evaluator step against the live premium docker site as the canonical browser-gate, and the review's Appendix A.6 records the outcome. No deferred live verification remains to be resolved here.
