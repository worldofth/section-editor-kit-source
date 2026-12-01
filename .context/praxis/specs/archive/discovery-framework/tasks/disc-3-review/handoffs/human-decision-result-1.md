# Human Decision Handoff: disc-3-review

- **Timestamp**: 2026-04-24T10:15:00Z
- **Decider**: tomh
- **Review artefact consulted**: `.context/praxis/specs/discovery-framework/reviews/phase-3-review.md`

---

## Decision 1: Code Findings

**Verdict**: `REQUEST_CHANGES`

**Scope**: Fix H1 and H2. Skip M1 (human assessed phrasing is not actually ambiguous in context) and M2 (Phase 5 concern, not Phase 3 scope).

- **H1 — fix**: Nested-fence ambiguity in File 2 `session.md` template (init SKILL.md lines 183–233). Apply the canonical fix: change the outer fence to four backticks (` ```` `) so the inner triple-backtick YAML block is unambiguously nested. Template content is unchanged; only the outer wrapper delimiter changes.
- **H2 — fix**: Prose-only copy directives in init SKILL.md lines 561–573. Add a concrete shell command (`cp -r <source>/* <destination>/`, with the trailing `/*` form to avoid producing a nested `questions/questions/` tree) alongside the existing Source/Destination/Mode description for both copy steps.
- **M1 — skip**: Decider's judgement — "one markdown file per question" phrasing is sufficiently unambiguous in context; not worth the edit.
- **M2 — skip**: `discovery-positioning` entry in routes.md listing 2 of 3 positioning frameworks is out of Phase 3 scope; defer to disc-5-1/disc-5-4 when the positioning skill is authored.

---

## Decision 2: Lessons

**Verdict**: Skip all three candidate lessons.

- **L1 (`nested-fence-in-template-scaffolds`)** — Skip
- **L2 (`prose-only-copy-step-risk`)** — Skip
- **L3 (`runnable-procedure-audit-vs-document-review`)** — Skip

No lesson index changes will be applied during review-fix.

---

## Decision 3: Template Catalogue

**Verdict**: Skip all four template recommendations.

- **T1** (audit.md runnable-procedure dimension) — Skip
- **T2** (fence-disambiguation checklist in skill-implementation.md) — Skip
- **T3** (minimal-scope-edit generator variant) — Skip
- **T4** (context-references.md convention capture) — Skip

No template-catalogue changes will be applied during review-fix.

---

## Routing Summary for review-fix

- Apply two code fixes in `.frameworks/discovery/routes/init/SKILL.md`:
  1. Outer-fence change on File 2 `session.md` template block (H1)
  2. Concrete `cp -r <source>/* <destination>/` command added to both copy steps (H2)
- Do not apply any lesson-index changes
- Do not apply any template-catalogue changes
- Scope discipline: touch only the SKILL.md (plus review-fix's own handoff). Do not modify files outside the H1/H2 lines. Do not expand scope to M1 or M2.
