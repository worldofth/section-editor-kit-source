# Human Decision — bsh-2-review: Phase 2, Free-plugin config-load surfacing

This step pauses the pipeline for human review. The orchestrator runs it in the **main conversation
thread**, not as a subagent — it requires live dialogue. Read the `phase-2-review.md` report, present
its findings across the three sequential decision gates below, and record the human's verdicts in the
human-decision handoff. Complete all three gates before the orchestrator routes.

---

## Decision 1: Code Findings

Present the review report's Section 1 findings, grouped by severity:

- **Critical (C)** — [list, or "None"]
- **High (H)** — [list, or "None"]
- **Medium (M)** — [list, or "None"]
- **Low (L)** — [list, or "None"]

Also surface the Phase 2-specific appendix verdicts inline so the human decides with full context: the
**mirror-fidelity** result (does `ConfigFileManager::addAdminNotice` match the `ConfigLoader`
reference), the **over-surfacing guardrail** result (are all notices `basename`-scoped, no absolute
path), and the **three-site completeness** result (constructor + `listSections` + `listPostTypes` all
surfaced).

### Options

- **APPROVE** — no code issues need fixing; the pipeline skips review-fix and proceeds to documentation
  to record the clean pass.
- **REQUEST_CHANGES** — issues need fixing; the pipeline proceeds to review-fix, then documentation.
  "Fix all" means every severity including Low — do not skip lows as cosmetic unless the human
  explicitly scopes which severities to address.
- **BLOCK** — a Critical must be resolved immediately (e.g. an absolute-path disclosure outside the web
  root, or a notice injecting unescaped markup). The most relevant task (`bsh-2-1`) is marked
  `status: failed`; documentation still runs to record the blocked state.

Reply with `APPROVE` (optional rationale), `REQUEST_CHANGES` (optionally naming findings, e.g.
"REQUEST_CHANGES: fix H1 and all mediums"), or `BLOCK` (with what must be resolved).

---

## Decision 2: Lessons

Present the review report's Section 2 lesson recommendations (new lessons, weight adjustments, summary
rewrites, deprecations, merges):

- [list each recommendation, or "None"]

For each, respond **Approve** / **Modify** (specify) / **Skip**. Format:

```
L1: Approve
L2: Modify — change summary to "..."
```

If there are none, respond: `No lesson recommendations — proceeding.`

---

## Decision 3: Template Catalogue

Present the review report's Section 3 template catalogue recommendations (additions, modifications,
selection-guidance updates):

- [list each recommendation, or "None"]

For each, respond **Approve** / **Modify** (specify) / **Skip**. Format:

```
T1: Approve
T2: Modify — scope to X only
```

If there are none, respond: `No template recommendations — proceeding.`

---

## After all three decisions

The orchestrator routes: Decision 1 REQUEST_CHANGES or BLOCK → review-fix step for code remediation;
Decision 2/3 Approve/Modify entries → review-fix applies the lesson-index and template-catalogue edits
inline. All three feed a single review-fix step. APPROVE or BLOCK skips review-fix and goes straight to
documentation. Record all three verdicts in the human-decision handoff so review-fix and documentation
read the decided scope rather than re-asking.

(Phase 2 reality-tests no spec assumption — there is no A1-style resolution note to clear before the
Decision 1 verdict, unlike the Phase 1 review.)
