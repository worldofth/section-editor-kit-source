# Human Decision Result — Phase 5 Review

Timestamp: 2026-04-24T14:47:17Z

## Decision 1: Code Findings — REQUEST_CHANGES

Fix all: M1, M2, L1, L2.

- **M1** — `routes.md` Workshop-section parentheticals: update positioning, audience, messaging to explicitly enumerate all three frameworks per route (parallel the existing discovery-identity pattern).
  - Line 25 (positioning): "(April Dunford positioning, three-word brief, jobs-to-be-done)"
  - Line 27 (audience): "(ideal client, empathy map, customer-experience journey)"
  - Line 29 (messaging): "(StoryBrand, value proposition, three-word brief voice)"
- **M2** — Prescribed appendix-key parity grep pattern fix. The `^\s*(key):` form does not match the prose-bullet format in SKILL.md files. Replace in the disc-5-* evaluator prompts (and this review's Priority 1 check, and any future session-skill evaluator template) with an unanchored prose-bullet-format pattern, e.g. `` `(questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers)` `` — or a two-step pattern handling both YAML-block and prose-bullet shapes.
- **L1** — Update evaluator Phase S "nine H2 headings" to "eight H2 headings" and enumerate: Philosophy / Context Loading on Startup / Pre-init Refusal / Phase-Gated Session Flow / The Four-Element Contract / Per-Framework Facilitator Notes / Boundaries / What This Route Does NOT Do.
- **L2** — Narrow the stale-reference grep (approach b): match only sibling-category framework ids that should not appear (not the category's own frameworks, not cross-recruitment targets). Alternatively (approach a) document exemption list explicitly per target category.

## Decision 2: Lessons — APPROVE

- **L-rec-1** — Promote `cross-source-schema-parity` from weight 2 to weight 3 in `.context/praxis/lessons/index.yaml`. Update the lesson detail file's Validation paragraph to cite Phase 5 as the second round of validating evidence.

## Decision 3: Template Catalogue — APPROVE all

- **T-rec-1** — Replace the `^\s*(key):` pattern with a prose-bullet-format pattern in disc-5-* evaluator prompts (and any session-skill evaluator template).
- **T-rec-2** — Update "nine H2 headings" to "eight H2 headings" with enumeration.
- **T-rec-3** — Narrow the stale-reference grep (approach b) or exempt cross-recruitment frameworks (approach a) — pick whichever best matches implementation context (approach b is preferred per review rationale).
- **T-rec-4** — Add a note to `.context/praxis/templates/generator/session-skill.md`: for third-and-later siblings, pattern-source reads (create-spec, pause) are optional because the canonical sibling absorbs them.
- **T-rec-5** — Add a routes.md-update evaluator check: parenthetical framework lists must match SKILL.md frontmatter counts/names.

## Instruction to review-fix

Apply all code fixes (M1, M2, L1, L2), the lesson weight promotion, and all five template-catalogue changes. Use whatever consolidation makes sense where code and template fixes overlap (e.g., M2/T-rec-1, L1/T-rec-2, L2/T-rec-3 are the same underlying change).
