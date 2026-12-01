# Human Decision — rsh-4-review: Phase 4 (File-path hardening)

This step pauses the pipeline for human review. It runs in the main conversation thread, not a subagent. Adapts `.context/praxis/templates/review/human-decision.md` — present the review report's findings across three sequential decision gates and collect a verdict on each before the orchestrator routes onward. Read the review report at `.context/praxis/specs/rest-security-hardening/reviews/phase-4-review.md` and fill the placeholders below from it.

---

## Decision 1: Code Findings

Present the review's code findings grouped by severity (fill from the report):

- **Critical** — [list, or "None"]
- **High** — [list, or "None"]
- **Medium** — [list, or "None"]
- **Low** — [list, or "None"]

Also surface the **Phase 4-Specific Analyses** verdict prominently — this is the phase's acceptance evidence:

- **File-Path Hardening Coverage Matrix**: confirm each surface is hardened AND pinned by a test — the Sage `view()` gate (hardened `isAllowedPath` rejects `..`/leading-slash/null-byte and covers BOTH callers: the `render-content` walker AND `PreviewController::renderFragments`), the classic branch is NOT regressed, and `ConfigFileManager` `writeFile`/`duplicateFile`/`renameFile` reject non-`.yaml`/`.yml`. Call out any single-caller render fix, a classic-branch regression, an over-tight whitelist that rejects a legitimate YAML path, or a surface with no pinning test.
- **A6 resolution**: confirm rsh-4-1's documentation flipped A6 to `Confirmed` (Sage traversal was reachable) or `Refined` (pure defense-in-depth), or recorded why it stays Pending. A stale A6 row where the evidence bears on it is a reason to note a Medium.
- Note the **reuse-not-rebuild** verdict (no redundant second `view()` seam) and the **both-suites-green** verdict.

### Options

- **APPROVE** — no code issues need fixing; proceed to documentation and record the clean pass. Phase 4 is a phase boundary — approving advances the spec to Phase 5.
- **REQUEST_CHANGES** — issues need fixing; proceed to review-fix, then documentation. "Fix all" means every severity (high, medium, AND low) unless you explicitly scope which to address.
- **BLOCK** — a critical issue (e.g. a silent React change violating A5, or a broken classic-render path); the most relevant task is marked `status: failed` and human intervention is required.

Reply `APPROVE` (optional rationale), `REQUEST_CHANGES` (optionally naming findings, e.g. "fix H1 and all mediums"), or `BLOCK` (with what must be resolved).

---

## Decision 2: Lessons

Present the report's Section 2 lesson recommendations (new lessons, weight adjustments, summary rewrites, deprecations, merges), or "None". Phase 4 is a plausible source of a lesson around harden-the-shared-gate-not-the-caller for cross-branch path confinement, or promotion of `protected-seam-for-untestable-global-helper` if this task is the second PHP-service test task to reach for (and reuse) the `callView` seam. Weigh any proposal on its merits. For each, reply Approve / Modify (say what) / Skip. If none: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the report's Section 3 template catalogue recommendations, or "None". For each, reply Approve / Modify (say what) / Skip. If none: `No template recommendations — proceeding.`

---

## After all three decisions

The orchestrator routes: Decision 1 REQUEST_CHANGES/BLOCK → review-fix for code (BLOCK also marks the task failed); Decision 2/3 Approve/Modify entries → review-fix applies the lesson-index and template-catalogue edits inline. All three feed one review-fix step. On APPROVE with no lesson/template changes, review-fix is skipped and the documentation step records the clean pass and advances the phase. Record the decisions in the human-decision handoff so review-fix and documentation honour the recorded scope.
