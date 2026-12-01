# Human Decision Prompt: disc-3-review

This step pauses the pipeline for human review of Phase 3. The orchestrator presents the review report's findings across three sequential decision points. The human must respond to each before the orchestrator proceeds. All three decisions feed a single review-fix step.

The script below is the template the orchestrator fills in from the review report at `reviews/phase-3-review.md`. Placeholders like `[...]` are for the orchestrator to populate from the review report at dispatch time, not for the human to edit.

---

## Decision 1: Code Findings

The review report contains Phase 3 code findings organised by severity. The Phase 3-specific focus areas (F1-F6) from the review prompt produce findings that map to these severity buckets.

**Findings from the review report:**

- **Critical** — [list critical findings, typically no-fix-discipline violations or init producing a broken tree; or "None"]
- **High** — [list high-severity findings: portability leaks, framework-count errors, trigger-phrase divergence, Acceptance Reasoning drift; or "None"]
- **Medium** — [list medium-severity findings: prose drift, missing sentinels, assumption-log gaps; or "None"]
- **Low** — [list low-severity findings: typos, nitpicks, cosmetic inconsistencies; or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline proceeds past review-fix for code; Phase 3 is accepted as-is.

Use when:
- No critical or high findings exist
- All findings are minor and can be addressed in future phases
- The Phase 3 surface (init route, audit deliverable, routes.md update) is production-grade

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to review-fix for code remediation.

Use when:
- High findings exist (portability leak, framework-count error, trigger-phrase divergence, Acceptance Reasoning drift that survives re-read)
- Pattern inconsistencies would propagate if uncorrected into Phase 4 (when the first category skill is authored and will consume the init-produced `.context/discovery/` tree)
- The review identified drift between the init SKILL.md and the spec's Data Models section

Note: "Fix all" in this gate means every severity — High, Medium, AND Low. Do not skip low-severity findings unless you explicitly scope which to address. The `review-fix-all-scope` lesson applies here.

**BLOCK** — Critical issues must be resolved immediately. Phase 3 cannot advance. The most relevant task is marked `status: failed` in the task index.

Use when:
- A no-fix-discipline violation means the working tree has drift not surfaced in the review
- init's Step 3 produces a scaffold that cascades critical errors into Phase 4
- The 13-framework registry silently became 12 (Option B was implemented despite Option A being decided)

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to fix (e.g., "REQUEST_CHANGES: fix H1, H2, H3 and all mediums")
- `BLOCK` — with explanation of what must be resolved

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons observed during Phase 3, weight adjustments (e.g., `three-layered-portability-discipline` applied cleanly for a fourth task — promote from 3 to 4?), summary rewrites, deprecations, or merges.

**Lesson recommendations from the review report:**

- [list each recommendation with rationale from the report, or "None"]

For each recommendation, respond with:
- **Approve** — apply this change as written
- **Modify** — apply with modifications (specify what to change)
- **Skip** — do not apply this change

### Response Format (Decision 2)

```
L1: Approve
L2: Modify — change weight to 4 instead of 5
L3: Skip
```

If there are no lesson recommendations, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

The review report may contain template-catalogue recommendations: new patterns observed (e.g., "predecessor-deliverable honesty-check" seen in disc-3-3), modifications to existing patterns (e.g., "`audit-procedure-template.md` should state the tmp-path vs live-simulation trade-off more explicitly"), or deprecations.

**Template-catalogue recommendations from the review report:**

- [list each recommendation, or "None"]

For each recommendation, respond with:
- **Approve** — apply this change as written
- **Modify** — apply with modifications
- **Skip** — do not apply

### Response Format (Decision 3)

```
T1: Approve
T2: Modify — scope the note to live-simulation only
T3: Skip
```

If there are no template recommendations, respond: `No template recommendations — proceeding.`

---

## After All Three Decisions

Once the human has responded to all three, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES** → review-fix runs, applying the scoped code fixes plus all approved Decision 2 and Decision 3 changes inline
- **Decision 1 APPROVE** → review-fix is skipped; if Decision 2 or Decision 3 has Approve/Modify entries, review-fix still runs for those inline edits
- **Decision 1 BLOCK** → the task is marked failed; Phase 3 does not advance until the blocker is resolved

The review-fix step reads both the review report AND the human-decision handoff. It must honour the scoping recorded in the human-decision handoff rather than re-asking for scope at runtime (there is a known semantic drift in the review-fix template where it assumes it handles scoping itself; this task's review-fix prompt compensates explicitly).
