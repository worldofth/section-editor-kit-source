# Human Decision — Phase 7: CLAUDE.md and frameworks/README.md

This step pauses the pipeline for human review. The orchestrator presents the Phase 7 review report findings across three sequential decision points. Complete all three before the orchestrator proceeds.

The Phase 7 review specifically gates entry into Phase 8 (end-to-end validation). Phase 8 wipes `context/praxis/`, re-runs init, exercises a real route end-to-end through the routing chain CLAUDE.md → frameworks/README.md → frameworks/praxis/routes.md → route file, and grep-sweeps the new trees for residual `.claude/...` references. The routing chain Phase 8 traverses is the prose authored here. Decisions here have downstream cost: ambiguous routing prose caught now is one inline edit; the same ambiguity surfacing during Phase 8's end-to-end traversal is a failed iteration that must be diagnosed and re-attempted. A canonical-path violation (e.g., CLAUDE.md moved off `.claude/CLAUDE.md`) caught now is trivial; surfacing later as silent project-instructions context loss across every future session is a much costlier discovery.

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings, or "None"]
- **High** — [list high-severity findings, or "None"]
- **Medium** — [list medium-severity findings, or "None"]
- **Low** — [list low-severity findings, or "None"]

### Options

**APPROVE** — No code issues need fixing. The pipeline continues past the review-fix step for code, and Phase 8 becomes available for execution.

Use when:
- No critical or high-severity findings exist
- All findings are minor and can be addressed in future work
- The two deliverables (`frameworks/README.md`, `.claude/CLAUDE.md`) exist at canonical paths, preserve all required project-specific content, contain a routing protocol that survives the four cold-read traversal cases, and contain no stale `.claude/` path references in scope
- Phase 8 can run end-to-end traversal against the authored chain without first having to remediate Phase 7

**REQUEST_CHANGES** — Issues need fixing. The pipeline continues to the review-fix step for code remediation. Phase 8 entry is blocked until the fixes pass.

Use when:
- High-severity findings exist around CLAUDE.md preservation (dropped Tools section, missed pointer rewrites), routing-protocol clarity (cold-read traversals where the prose left the reader uncertain), or path-pointer correctness (commands.json or specs pointers not rewritten)
- The Acceptance Reasoning in the generator handoff fails the two-pass audit — claims do not hold up under independent re-read
- Sweep-table discipline missed major preservation candidates
- Pattern issues in the README's protocol prose would compound — Phase 8's cold-session test will hit the same ambiguities the cold-read traversal surfaced. Catching them here is one inline edit; catching them via failed Phase 8 traversal forces a re-iteration plus a Phase 8 re-run.

Note: "Fix all" means every severity level — high, medium, and low. Remediation for Phase 7 typically takes the inline-fix path. Prose findings are fixed by editing `frameworks/README.md` or `.claude/CLAUDE.md` directly. Preservation misses are fixed by reading the original file content (use `git show HEAD~N:.claude/CLAUDE.md` for the pre-rewrite CLAUDE.md) and carrying the missing content back. Path-pointer misses are fixed in place.

**BLOCK** — Critical issues must be resolved immediately. The far-7-1 task is marked `status: failed` in the task index. Human intervention is required before the pipeline can continue.

Use when:
- `.claude/CLAUDE.md` was moved off its canonical path — Claude Code auto-loads only `.claude/CLAUDE.md`; a moved file silently degrades every future session
- Either deliverable is missing entirely (Phase 7 has only two outputs; missing one means the phase is structurally incomplete)
- The validation commands pointer was not rewritten and still references `.claude/config/commands.json` — Phase 6 already moved the file, so the unrewritten pointer points at a location that no longer holds the canonical commands.json
- Both routing prose AND preservation discipline are broken — indicates the generator misread the scope manifest and remediation requires re-doing rather than patching
- Touches outside the spec's additive-only surface (modifications to `frameworks/praxis/`, `context/praxis/`, `.claude/lessons/`, `src/`, etc.)

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix H1, H3, M2, and all lows")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges.

Phase 7 is the first phase to author the routing-protocol pivot of the spec. Watch for recommendations around:

- Routing-protocol disambiguation discipline (handle-the-ambiguous-case-explicitly as a reusable lesson for future framework-or-protocol authoring)
- In-place rewrite preservation discipline (sweep-table-driven preservation when a file is rewritten in place rather than copied) — generalises the `sweep-table-in-handoff` lesson to in-place rewrites
- Canonical-path constraints as explicit prompt directives (the CLAUDE.md "must remain at .claude/CLAUDE.md" constraint surfaced as a Gotcha but was not lesson-encoded — should it be?)
- Refinements to `acceptance-criteria` for prose-only deliverables (the two-pass audit for markdown is its own discipline, addressed by `two-pass-acceptance-audit` — does Phase 7 reinforce or refine that lesson?)

**Present lesson recommendations from the review report here:**

- [list each recommendation, or "None"]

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

The review report may contain template catalogue recommendations: new patterns to add, modifications to existing patterns, or deprecations.

Phase 7 used `generator/skill-implementation.md` adapted for routing-protocol authoring (a markdown-only deliverable that is praxis-adjacent infrastructure but not itself a route). The reviewer may surface candidates around:

- A `generator/routing-protocol.md` or `generator/protocol-authoring.md` pattern capturing the cold-read-traversal discipline + in-place rewrite preservation shape, if Phase 7 turned out to be a recurring shape rather than a one-off
- Adjustments to `composition-diagram.md`'s `generator/skill-implementation.md` guidance based on Phase 7 experience (when does skill-implementation.md fit, and when does the prose-pivot shape warrant its own template?)
- Refinements to `evaluator/prompt.md` for prose-only-deliverable tasks (Phase 7 stripped all mechanical checks and replaced with a four-phase audit including cold-read traversal — generalisable?)

**Present template catalogue recommendations from the review report here:**

- [list each recommendation, or "None"]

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

Once the human has responded to all three decision points, the orchestrator routes accordingly:

- **Decision 1 REQUEST_CHANGES or BLOCK** → triggers review-fix step for code remediation
- **Decision 2 Approve/Modify** entries → review-fix applies lesson index edits
- **Decision 3 Approve/Modify** entries → review-fix applies template catalogue updates

All three decisions feed into a single review-fix step. "Fix all" in any decision means every item in that category, regardless of severity or scope.
