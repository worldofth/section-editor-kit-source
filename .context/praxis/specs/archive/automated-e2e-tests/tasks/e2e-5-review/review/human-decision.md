# Human Decision Prompt: e2e-5-review — Phase 5 (Triage Summariser)

This step pauses the pipeline for human review. The orchestrator reads the review report at `.context/praxis/specs/automated-e2e-tests/reviews/phase-5-review.md` and presents findings across three sequential decision points. Complete all three before the orchestrator proceeds.

This adapts `.context/praxis/templates/review/human-decision.md`. The three-gate structure (Decisions 1–3 mapped to Sections 1–3) is preserved verbatim. Phase-5 framing is added at the top to orient the human; do not collapse the three gates into one.

---

## Phase 5 Framing

Phase 5 makes the route's contract executable: the wrapper (e2e-5-1) implements the seven-section JSON report from a Playwright trace.zip; the SKILL.md update (e2e-5-2) wires the wrapper into the route's dispatch flow and adds three concrete worked examples to the scope-change-vs-regression heuristic. The cross-task coordination concerns to expect in Decision 1's findings:

- **Cross-source schema parity** — the seven section keys (`header`, `failed_step`, `recent_actions`, `console`, `network`, `screenshots`, `dom_snippet`) must agree byte-for-byte across FOUR sources: spec.md Data Models, run-e2e SKILL.md Triage Summariser Report Shape (and the new Process section), the TriageReport TypeScript interface, and the Vitest test assertions. Phase 5's four-source application is the most demanding parity instance the spec exercises (28 parity points). Drift is Critical because `cross-source-schema-parity` is weight-5 fundamental.
- **Subprocess injection safety** — the wrapper invokes `pwtrace` with a runtime-supplied `tracePath`. `child_process.exec`, `execSync`, and `spawn(..., { shell: true })` are all forbidden; only `execFile` (or `execFileAsync`) with arguments passed as an array is acceptable. A break here is Critical (shell-injection vector).
- **Fixture redaction** — `tests/e2e/shared/fixtures/sample-failure.zip` is committed to git history forever. A leaked credential, session cookie, or PII inside the trace is potentially Critical depending on what leaked.
- **5-second budget measurement quality** — the spec's acceptance criterion is mechanical (5 seconds via `Date.now()` delta). A test that only sets a Vitest timeout (decorative) does not measure the budget; this is Medium (the test passes but doesn't prove the criterion).
- **Heuristic-example discrimination** — e2e-5-2's three worked examples must be discriminating enough that a fresh agent classifies an unseen failure correctly. Generic placeholder examples teach nothing and are Medium findings (the `acceptance-criteria` lesson is the rationale).

Decisions 2 and 3 are equally important and must NOT be skipped. Phase 5's two-task scope across TypeScript-subprocess + markdown-route-wiring is rich enough that the absence of any Section 2/3 recommendation is itself a finding worth investigating — if the review report's Section 2 or 3 reads "No recommendations", confirm by inspection whether you agree.

---

## Decision 1: Code Findings

The review report contains code findings organized by severity. Review them below, then respond with one of the three options.

**Present findings from the review report here, grouped by severity:**

- **Critical** — [list critical findings from the report's Section 1 + Phase-5-Specific Analyses, or "None"]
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
- Pattern inconsistencies need correction before they propagate (e.g., cross-source schema parity drift, subprocess-injection vectors)
- The review identified issues that would compound in later phases (e.g., a fixture redaction gap landing credentials in git history)

Note: "Fix all" means every severity level — high, medium, and low. Do not skip low-severity findings unless the user explicitly scopes which severities to address.

**BLOCK** — Critical issues must be resolved immediately. The most relevant task is marked as `status: failed` in the task index. Human intervention is required before the pipeline can continue.

Use when:
- A subprocess-injection vector is present (e.g., `child_process.exec` with concatenated `tracePath`)
- A credential or session token is leaked in `tests/e2e/shared/fixtures/sample-failure.zip`
- Schema-parity drift is severe enough that the route's runtime contract is broken (the SKILL.md and the TS interface disagree on a section key)

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optionally with a brief rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix C1 and all highs")
- `BLOCK` — with a brief explanation of what must be resolved

---

## Decision 2: Lessons

The review report may contain lesson recommendations: new lessons to add, weight adjustments to existing lessons, summary rewrites, deprecations, or merges.

**Present lesson recommendations from the review report here:**

- [list each recommendation from the report's Section 2, or "None"]

Phase 5 candidate lesson areas (illustrative — confirm against the review's Section 2):
- New lesson: `subprocess-injection-via-args-array` — capture the execFile + args-array discipline if Phase 5 surfaced it cleanly. Generalises beyond Playwright wrappers to any Node CLI invocation in this codebase.
- New lesson: `committed-binary-fixture-redaction-discipline` — capture the unzip + grep + reduction protocol for any test fixture committed as binary (Playwright traces, screenshot baselines, recorded HAR files).
- Sharpened summary: `cross-source-schema-parity` — Phase 5's four-source application is novel; the summary could mention N-source parity audit explicitly so future readers see the lesson scales beyond two-source cases.
- Weight adjustment: `acceptance-criteria` (currently weight 4) — Phase 5's two-task application of the lesson (5-second budget mechanical verification + Acceptance Reasoning enumeration in both tasks) demonstrates the lesson is now fundamental; consider weight 5.

For each recommendation, respond with one of:
- `ACCEPT` — apply the change in review-fix
- `REJECT` — do not apply (with brief rationale)
- `MODIFY: <new shape>` — apply with the modified shape

If the report's Section 2 reads "No recommendations", confirm by inspection whether you agree (Phase 5's TypeScript-subprocess + markdown-route-wiring scope is rich — the absence of any recommendation may indicate the review missed signal).

---

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations.

**Present template recommendations from the review report here:**

- [list each recommendation from the report's Section 3, or "None"]

Phase 5 candidate catalogue areas (illustrative — confirm against the review's Section 3):
- New template: `generator/node-subprocess-wrapper.md` — a variant of `general.md` capturing the execFile + args-array + maxBuffer + version-pin-comment discipline that future Node CLI wrappers in this codebase will need.
- New template: `generator/praxis-route-update.md` — a variant of `skill-implementation.md` capturing the sections-touch-discipline (explicit TOUCH / NOT TOUCH enumeration) for tasks that edit existing SKILL.md files rather than authoring new ones.
- Evaluator addition: a Subprocess-Injection Audit phase block in `evaluator/prompt.md` that any future task touching child-process invocation references.
- Evaluator addition: a Multi-Source Schema Parity Audit block in `evaluator/prompt-markdown-only.md` Phase A for tasks whose deliverable's identifiers must agree across 3+ sources.

For each recommendation, respond with one of:
- `ACCEPT` — apply the change in review-fix
- `REJECT` — do not apply (with brief rationale)
- `MODIFY: <new shape>` — apply with the modified shape

---

## After All Three Decisions

Write the human-decision handoff to `handoffs/human-decision-result.md` capturing all three decisions verbatim. The orchestrator reads this handoff to determine routing:

- All three `APPROVE` (or APPROVE-with-notes) → skip review-fix → run documentation
- Any `REQUEST_CHANGES` or `ACCEPT` (lessons/catalogue) → run review-fix with the scoped findings → run documentation
- Any `BLOCK` → halt the pipeline; mark the relevant task `status: failed`; require human intervention before resuming

The review-fix subagent MUST honour the human-decision handoff's scope rather than re-asking the human. If the handoff says "fix C1, H1, H2", the subagent fixes exactly those — no scope creep, no re-scoping.
