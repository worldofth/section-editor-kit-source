```yaml
agent_step: review
predecessor_reads:
  - task_id: "bcf-review-full"
    handoff: "review/prompt.md"
    notes: "Full-spec review prompt with three-section spine + four Phase 999-specific appendices"
  - task_id: "spec-root"
    handoff: ".context/praxis/specs/brand-creation-framework/spec.md"
    notes: "Original specification — required for AC re-affirmation"
  - task_id: "tasks-root"
    handoff: ".context/praxis/specs/brand-creation-framework/tasks/index.yaml"
    notes: "26-task inventory + deviation_tracking block + meta.phases array"
  - task_id: "progress-root"
    handoff: ".context/praxis/specs/brand-creation-framework/progress/index.yaml"
    notes: "24-session progress trail"
  - task_id: "bcf-7-review"
    handoff: "reviews/phase-7-review.md"
    notes: "Phase 7 review's Appendix D AC1-AC13 closure verdicts — the prior surface to re-affirm against"
tool_friction:
  - pattern: "Dispatch SKILL path mismatch with prompt's reference"
    detail: "Prompt referenced `.claude/skills/brand.md` but the actual file is at `.claude/skills/brand/SKILL.md` (the subdirectory + SKILL.md shape, consistent with other dispatch SKILLs like discovery + praxis). Initial Read failed; resolved by Glob-and-inspect to confirm the correct path. The reference appears in the prompt as shorthand; the actual structure is consistent and intentional. No drift between intent and implementation."
    count: 1
  - pattern: "rg pattern with literal regex metacharacters returning false negatives"
    detail: "Searches like `rg 'flowchart\\|swatch'` returned no matches when the actual content was `flowchart LR` and `<div class=\"swatches\">`. Resolved by simplifying patterns to single-term searches. The user's CLAUDE.md note on `rg -F` for literal braces is relevant here too — multi-pattern alternation needs simpler form."
    count: 2
  - pattern: "spec.md exceeded 25k token Read limit on first attempt"
    detail: "spec.md returns 29276 tokens, requiring offset/limit. Resolved by reading enough offset-bound portions to cover the AVL, Acceptance Criteria, Data Models, and Requirements sections. The spec's depth at Phase 999 closure-time scale is appropriate; the Read tool's 25k cap is the actual friction."
    count: 1
clean_runs:
  - "Dual-write sweep: single bash invocation iterating `test -f` over phases 1-7 returned OK for all seven on first attempt."
  - "Portability residue sweep: three rg sweeps (wp-component-editor in .frameworks/brand/, TODO/FIXME/XXX in same tree, dispatch SKILL portability) all returned zero matches on first attempt."
  - "AC1 verification: `rg \"if category|category ==|switch.*category\" .frameworks/brand/routes/brand-framework/SKILL.md` returned only prose descriptions of the auditability discipline (the regex literals themselves quoted in the documentation) — the SKILL body itself carries no branching expressions."
  - "Session artefact YAML appendix Read: both extant session artefacts (brand-architecture-v1, aaker-visual-bridge-v1) carry the full six-key appendix on first read."
  - "Bundle file inventory: nine required files all present at correct paths on first ls."
  - "Foundation-impact + check artefact reads: both files carry the full required section shape on first read."
suggestions:
  - "The full-spec review template should clarify the dispatch SKILL path convention: `.claude/skills/<name>/SKILL.md` (subdirectory + SKILL.md), not `.claude/skills/<name>.md`. The shorthand reference in the prompt was resolvable but added a friction step."
  - "Phase 7's Appendix D was sufficient as the AC re-affirmation source surface — no additional source-reading was required for AC1-AC13 verification beyond running the mechanical checks Phase 7 named. The closure-phase pattern of 're-running the mechanical verifications Phase 7 already specified' is the right shape; the cost is bounded by the number of ACs, not by re-reading the implementation."
  - "The Dual-Write Retroactive Sweep loop was minimal-friction at this spec's scale (7 phases). The bash loop pattern in the prompt is exactly the right shape — single tool call, deterministic output. No improvement needed."
  - "Appendix B's session-artefact YAML schema audit benefits from the spec's data model being explicit in spec.md. The six keys are named in spec.md Data Models; the runner's Element 3 reproduces them; the actual artefacts comply. The schema-source-of-truth chain is short enough to verify without ambiguity."
```
