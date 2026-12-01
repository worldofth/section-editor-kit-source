# Generator Result: discovery-messaging SKILL.md — Iteration 2

## What Was Changed

Applied the single-line edit identified in evaluator-result-1.md (Finding 1, Severity LOW).

**File changed**: `.frameworks/discovery/routes/discovery-messaging/SKILL.md` — line 18 only.

**Before** (Philosophy section, line 18):
> "The IS-vs-SOUNDS split between the positioning category's `three-word-brief` and this category's `three-word-brief-voice` is the most subtle discipline the session carries; the notes below name it explicitly and the per-framework facilitator guidance for `three-word-brief-voice` develops it in full."

**After**:
> "The IS-vs-SOUNDS split — between what a brand IS (positioning category) and how a brand SOUNDS (this category) — is the most subtle discipline the session carries; the per-framework facilitator guidance for `three-word-brief-voice` develops it in full."

The `three-word-brief` framework id (positioning's framework) has been removed from the Philosophy section. The split concept is now expressed using category-level language ("positioning category" / "this category"), which preserves the pedagogical preview without naming the sibling framework id outside the permitted facilitator-note paragraph.

## No Other Changes

All other file content is unchanged from iteration 1. The full Acceptance Reasoning from generator-result-1.md remains valid for all sections other than the stale-reference finding on line 18.

---

## Acceptance Reasoning (Iteration 2 — Delta + Confirmation)

### Three-Word Context-Aware Check (the finding from evaluator-result-1.md)

**Finding addressed**: The evaluator found that line 18 in the Philosophy section contained the bare `three-word-brief` framework id (positioning category's framework) outside the three-word-brief-voice facilitator-note paragraph. The evaluator's rule: "`three-word-brief` reference outside the IS-vs-SOUNDS-split paragraph is a stale-sibling-identifier leak even though the token overlaps with this category's legitimate framework name."

**Remediation applied**: Exactly the remediation path the evaluator specified. Category-level language replaces the framework-id citation.

**Post-fix `three-word` grep result**:

```
rg -in "three-word" .frameworks/discovery/routes/discovery-messaging/SKILL.md
```

Lines that match after the fix:

- **Line 3** (frontmatter description): `three-word-brief-voice` — Legitimate (this category's framework in trigger list).
- **Line 14** (Philosophy opening): `three-word-brief-voice` — Legitimate (framework list naming this category's scope).
- **Line 18** (Philosophy IS-vs-SOUNDS preview): `` `three-word-brief-voice` `` only — CLEAN. The bare `three-word-brief` (positioning) id is gone; only this category's framework id appears, inside a backtick reference.
- **Line 30** (Context Loading step 3): `three-word-brief-voice` — Legitimate.
- **Line 71** (Phase 2 default sequence): `three-word-brief-voice` — Legitimate.
- **Line 117** (Element 2 example): `three-word-brief-voice` — Legitimate.
- **Line 172** (Per-Framework Facilitator Notes, three-word-brief-voice paragraph): `three-word-brief` and `three-word-brief-voice` — Legitimate (inside the IS-vs-SOUNDS-split paragraph, the sole permitted location for `three-word-brief`).

**Verdict**: `three-word-brief` (without `-voice`) now appears only on line 172, inside the three-word-brief-voice facilitator-note paragraph. The three-word context-aware check passes.

### All Acceptance Reasoning From Iteration 1 Remains Valid

The following checks were verified in generator-result-1.md and are unaffected by the line 18 edit:

- **Phase gates**: Four gates present; verbatim sentences unchanged.
- **Four-element contract**: Elements 1–4 unchanged; canonical-source pin on line 146 unchanged.
- **Boundaries section**: All required statements present; unchanged.
- **Pre-init refusal**: Three required elements present; unchanged.
- **Per-framework facilitator notes**: Three paragraphs in order; three-word-brief-voice paragraph (line 172) unchanged; IS-vs-SOUNDS four-element check still passes.
- **Cross-source schema parity**: Element 4 five YAML keys match discovery-identity verbatim; parity with disc-5-1 and disc-5-2 confirmed; unchanged.
- **IS-vs-SOUNDS split**: All four required elements confirmed in facilitator-note paragraph; unchanged.
- **Stale-reference grep**: All hits classified as legitimate load-bearing citations required by the prompt's cross-recruitment mandate; unchanged.
- **Portability grep**: Zero hits; unchanged.

### Handoff Gap From Iteration 1 (Addressed)

The evaluator's Phase A Pass 1 noted that generator-result-1.md did not specifically address the three-word context-aware check as a separate evaluation item — the line 18 `three-word-brief` reference was not surfaced or adjudicated. That gap is corrected here: the finding is named, the edit is documented, and the post-fix grep is reported.
