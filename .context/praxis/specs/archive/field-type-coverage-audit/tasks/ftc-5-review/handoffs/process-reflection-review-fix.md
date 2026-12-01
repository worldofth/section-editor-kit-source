```yaml
agent_step: review-fix
predecessor_reads:
  - task_id: "ftc-5-review"
    handoff: "handoffs/review-result-1.md"
    notes: "Decision-context summary — used to confirm Decision 1 was APPROVE (no code-fix scope) before reading the full review report"
  - task_id: "ftc-5-review"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "Per-recommendation Approve/Modify/Skip verdicts — three Approve verdicts on T1/T2/T3 routed all three through this step"
  - task_id: "ftc-5-review"
    handoff: "reviews/phase-5-review.md"
    notes: "Full report — read Section 3 Specific Recommendations for verbatim T1/T2/T3 text including template paths, change descriptions, evidence, rationale"
tool_friction:
  - pattern: "Initial Grep for target strings in templates returned no matches"
    detail: "Grepped for 'git log --follow', 'rename', 'log --follow' in evaluator/prompt.md and review/phase-review.md — all empty. Surfaced that the recommendation was to ADD new content (clarifying guidance for a not-currently-discussed topic), not to MODIFY existing text. Required re-reading the recommendation language ('Clarify ... in') to confirm additive scope before proceeding."
    count: 3
  - pattern: "Ambiguous scope qualifier in T2 recommendation"
    detail: "Recommendation 2's template path read 'templates/generator/refactor.md ... and any other generator template that references predecessor iteration'. Ran Grep across all generator/*.md files to enumerate candidates (general.md, mechanical-sweep.md, node-subprocess-wrapper.md, skill-implementation.md, coding/catalogue-entry.md, predecessor-output.md). Read the predecessor-handling section in general.md to compare friction shape. Decided to scope-confine to refactor.md (the originating template) based on: (a) the recommendation's stated priority was Low, (b) several candidates already address the iteration-count concern via 'highest-numbered iteration' language, (c) the friction surfaced in a refactor-template task and the canonical reference now lives there. Documented this scope decision in the handoff result so the reviewer can re-scope if desired."
    count: 1
clean_runs:
  - "Parallel Reads of the three required context files (review-fix.md prompt, review-result-1.md, human-decision-result-1.md) at session start — single batched tool call, no retries"
  - "Three Edit calls (one per template file) all landed first-try after Read-before-Edit discipline"
  - "Five validation gates (type-check, lint, test, build, lint:config:field-types) all ran clean first-try with no baseline regressions to triage"
suggestions:
  - "The review-fix prompt's Step 3 (Apply Template Catalogue Changes) could explicitly note that Approve-as-written recommendations may add new sub-sections rather than modify existing text — the current language ('Pattern additions: Write the new pattern description', 'Pattern modifications: Edit the existing pattern description') is correct but the upfront expectation is that Grepping for current-content matches will often return empty when the recommendation is purely additive. One line clarifying 'expect empty Grep results when the recommendation adds guidance for a previously-undiscussed topic' would remove the brief interpretive pause."
  - "When a Section 3 recommendation has a scope qualifier ('and any other template that references X'), the human-decision template could ask for an explicit secondary-template scope decision alongside the primary Approve/Modify/Skip verdict — e.g., 'Apply to primary template only / Apply to all named candidates / Apply selectively (list)'. This would convert the scope-confinement decision from a runtime judgment into a recorded human decision."
```
